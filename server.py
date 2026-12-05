"""Lėkštė 4.0 weekly server: localhost dashboard and truthful source scanning.

Start: pip install -r requirements.txt && python server.py
The weekly scheduler runs only while this Python process is running. For an
unattended hosted deployment, use the included GitHub Actions cron workflow.
"""
import json
import logging
import os
import threading
from datetime import datetime, timedelta, time as dtime
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo
from scraper import scan_sources

ROOT=Path(__file__).parent
CACHE=ROOT/'offers.json'
TIMEZONE=ZoneInfo('Europe/Vilnius')
CHECK_HOUR=8
RETRY_HOURS=6
LOG=logging.getLogger('lekste')
logging.basicConfig(level=logging.INFO,format='%(asctime)s %(levelname)s %(message)s')

def now_local():return datetime.now(TIMEZONE)
def date_time(s):
    try:return datetime.fromisoformat(s) if s else None
    except (ValueError,TypeError):return None

def current_week_start(now):
    return (now-timedelta(days=now.weekday())).replace(hour=CHECK_HOUR,minute=0,second=0,microsecond=0)

def initial_data():
    return {'version':4,'checked':None,'attempted':None,'offers':[],
            'stores':{'iki':{'state':'netikrinta'},'lidl':{'state':'netikrinta'}},
            'status':'Pirmas akcijų patikrinimas dar neatliktas.','method':'Oficialūs savaitiniai PDF/HTML leidiniai ir vieši akcijų puslapiai'}

def read_cache():
    try:
        data=json.loads(CACHE.read_text(encoding='utf-8'))
        if data.get('version') != 4:return initial_data()
        return data
    except (OSError,ValueError,TypeError):return initial_data()

def save_cache(data):
    draft=CACHE.with_suffix('.json.tmp')
    draft.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
    draft.replace(CACHE)

def active_offers(data,now=None):
    today=(now or now_local()).date().isoformat()
    return [o for o in data.get('offers',[]) if o.get('verified') is True and
            o.get('validFrom') and o.get('validTo') and o['validFrom']<=today<=o['validTo']]

class Manager:
    def __init__(self,scanner=scan_sources,nowfn=now_local):
        self.scanner=scanner; self.nowfn=nowfn;self.lock=threading.RLock()
        self.data=read_cache();self.running=False

    def due(self,now):
        weekly=current_week_start(now)
        checked=date_time(self.data.get('checked'))
        attempted=date_time(self.data.get('attempted'))
        if checked and checked.tzinfo is None:checked=checked.replace(tzinfo=TIMEZONE)
        if attempted and attempted.tzinfo is None:attempted=attempted.replace(tzinfo=TIMEZONE)
        # If never scanned, do it at launch even before Monday 8:00.
        source_failed=any(x.get('state')=='klaida' for x in self.data.get('stores',{}).values())
        needs_run=not checked or (now>=weekly and checked<weekly) or source_failed
        return bool(needs_run and (not attempted or now-attempted>=timedelta(hours=RETRY_HOURS)))

    def trigger(self,manual=False):
        with self.lock:
            if self.running:return False
            if not manual and not self.due(self.nowfn()):return False
            if manual:
                last=date_time(self.data.get('attempted'))
                if last and last.tzinfo is None:last=last.replace(tzinfo=TIMEZONE)
                if last and self.nowfn()-last<timedelta(seconds=30):return False
            self.running=True
            self.data['attempted']=self.nowfn().isoformat(timespec='seconds')
            save_cache(self.data)
        threading.Thread(target=self._worker,daemon=True,name='lekste-scraper').start()
        return True

    def _worker(self):
        try:
            offers,stores=self.scanner()
            with self.lock:
                before=self.data.get('offers',[])
                # Preserve unexpired deals from unavailable sources only while valid.
                okstores={s for s,v in stores.items() if v.get('pagesFetched',0)>0}
                retain=[o for o in active_offers({'offers':before},self.nowfn()) if o.get('store') not in okstores]
                combined={ (o['store'],o['name'],o['validTo']):o for o in retain+offers }
                self.data['offers']=list(combined.values())
                self.data['stores']=stores
                # Scanning a source successfully (even 0 offers) is recorded, never claim a store succeeded when blocked.
                if okstores:self.data['checked']=self.nowfn().isoformat(timespec='seconds')
                if okstores=={'iki','lidl'}:
                    self.data['status']='Šaltiniai patikrinti. Pateikiami tik pasiūlymai su patikrinama kaina ir datomis.'
                elif okstores:self.data['status']='Dalinis atnaujinimas: vieno tinklo puslapiai nepasiekiami arba neturi patikimų datų.'
                else:self.data['status']='Nepavyko pasiekti parduotuvių. Naujos akcijos nepatvirtintos.'
                save_cache(self.data)
        except Exception as exc:
            LOG.exception('Scanning failed')
            with self.lock:
                self.data['status']='Nuskaitymo klaida: '+str(exc)[:120]
                save_cache(self.data)
        finally:
            with self.lock:self.running=False

    def payload(self):
        with self.lock:
            out=dict(self.data)
            out['offers']=active_offers(self.data,self.nowfn())
            out['running']=self.running
            out['scheduler']='Kas pirmadienį po 08:00 Lietuvos laiku, jei serveris paleistas; grįžus į programėlę patikrinama, ar savaitė pasikeitė.'
            out['lastAttempted']=self.data.get('attempted')
            return out

def scheduler(manager):
    # Wakes periodically, retries failed scans, and recovers after server restarts.
    while True:
        try: manager.trigger()
        except Exception:LOG.exception('Scheduler error')
        threading.Event().wait(60)

class Handler(SimpleHTTPRequestHandler):
    manager=None
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def send_json(self,code,content):
        data=json.dumps(content,ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers();self.wfile.write(data)
    def do_GET(self):
        path=urlsplit(self.path).path
        if path in ('/api/offers','/api/status'):
            self.manager.trigger()
            return self.send_json(200,self.manager.payload())
        if path=='/offers.json':return self.send_json(200,self.manager.payload())
        return super().do_GET()
    def do_POST(self):
        if urlsplit(self.path).path!='/api/sync':return self.send_json(404,{'error':'Nerasta'})
        # Refuse cross-origin, opportunistic remote requests; localhost deployment only.
        origin=self.headers.get('Origin','')
        hostname=self.headers.get('Host','').split(':',1)[0].lower()
        if origin and urlsplit(origin).hostname != hostname:return self.send_json(403,{'error':'Kilmė netinkama'})
        started=self.manager.trigger(manual=True)
        return self.send_json(202,self.manager.payload() | {'started':started})

if __name__=='__main__':
    manager=Manager()
    Handler.manager=manager
    threading.Thread(target=scheduler,args=(manager,),daemon=True).start()
    bind=os.environ.get('HOST','127.0.0.1')
    port=int(os.environ.get('PORT','8765'))
    print(f'Lėkštė 4: http://{bind}:{port} (akcijos atnaujinamos serveryje)')
    ThreadingHTTPServer((bind,port),Handler).serve_forever()

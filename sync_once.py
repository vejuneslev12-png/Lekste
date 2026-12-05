"""Scheduled static-host sync, run on GitHub Actions every Monday."""
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo
import json
from scraper import scan_sources

OUT=Path(__file__).with_name('offers.json')
now=datetime.now(ZoneInfo('Europe/Vilnius'))
try:
    previous=json.loads(OUT.read_text(encoding='utf-8'))
except (OSError,ValueError):
    previous={}
try:
    offers,stores=scan_sources()
    successful={store for store,v in stores.items() if v.get('pagesFetched',0)>0 and v.get('offersFound',0)>0}
    today=now.date().isoformat()
    retained=[x for x in previous.get('offers',[]) if x.get('store') not in successful and x.get('validFrom','9')<=today<=x.get('validTo','0')]
    content={'version':4,'checked':now.isoformat(timespec='seconds') if successful else previous.get('checked'),
             'attempted':now.isoformat(timespec='seconds'),
             'offers':offers+retained,'stores':stores,
             'method':'Oficialūs savaitiniai PDF/HTML leidiniai ir vieši akcijų puslapiai',
             'status':('Nuskaityta '+', '.join(sorted(successful)) if successful else 'Nuskaityti nepavyko; seni pasiūlymai nerodomi pasibaigus galiojimui.')}
except Exception as exc:
    content={'version':4,'checked':previous.get('checked'),'attempted':now.isoformat(timespec='seconds'),
             'offers':[x for x in previous.get('offers',[]) if x.get('validFrom','9')<=now.date().isoformat()<=x.get('validTo','0')],
             'stores':previous.get('stores',{}),'status':'Tinklo klaida: '+str(exc)[:150],
             'method':'Oficialūs savaitiniai PDF/HTML leidiniai ir vieši akcijų puslapiai'}
OUT.write_text(json.dumps(content,ensure_ascii=False,indent=2),encoding='utf-8')
print(content['status'],'pasiūlymų:',len(content['offers']))

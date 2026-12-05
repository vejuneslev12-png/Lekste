import sys, tempfile
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server

def test_weekly_schedule_and_result_persistence(tmp_path,monkeypatch):
    monkeypatch.setattr(server,'CACHE',tmp_path/'offers.json')
    date=datetime(2026,12,7,9,0,tzinfo=ZoneInfo('Europe/Vilnius'))
    from concurrent.futures import ThreadPoolExecutor
    called=[]
    def scan():
        called.append(True)
        return ([{'store':'iki','product':'cabbage','name':'Kopūstas','price':.79,'unitQty':1000,
            'validFrom':'2026-12-07','validTo':'2026-12-13','source':'https://iki.lt/akcijos/','verified':True}],
            {'iki':{'state':'gerai','pagesFetched':1,'offersFound':1,'errors':[]},'lidl':{'state':'nerasta','pagesFetched':1,'offersFound':0,'errors':[]}})
    manager=server.Manager(scanner=scan,nowfn=lambda:date)
    assert manager.trigger()
    import time
    for _ in range(100):
        if not manager.running: break
        time.sleep(.01)
    assert len(manager.payload()['offers'])==1
    assert manager.trigger() is False
    assert server.CACHE.exists()
    assert server.read_cache()['offers'][0]['price']==.79

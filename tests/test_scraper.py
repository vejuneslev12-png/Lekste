import json
from datetime import date
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from scraper import parse_iki,parse_lidl,parse_date_range,parse_price_label,scan_sources

def test_iki_listing_with_price_and_dates():
    html='''<html><body><main><article class="card">
    <img alt="- 24 % 2 49 3 29" src="promo.png"/>
    <a href="/akcijos/sviezia-mesa-ir-jos-gaminiai/atsaldyta-kiaulienos-mente/">Atšaldyta kiaulienos mentė be kaulų 1 kg Galioja: 11.30 - 12.06</a>
    </article><article class="card"><img alt="SUPER KAINA 0 23"/>
    <a href="/akcijos/vaisiai-ir-darzoves/sveriamos-bulves-clever/">Sveriamos bulvės CLEVER 1 kg Galioja: 11.30 - 12.06</a></article>
    <article><img alt="SUPER KAINA 0 89"/><p>Kopūstai 1 kg Galioja: 12.07 - 12.13</p></article>
    </main></body></html>'''
    offers=parse_iki(html,'https://iki.lt/akcijos/savaites-akcijos/',date(2026,12,5))
    assert len(offers)==2,offers
    pork=next(x for x in offers if x['product']=='pork')
    assert pork['price']==2.49 and pork['unitQty']==1000 and pork['validTo']=='2026-12-06'
    assert any(o['product']=='potato' and o['price']==.23 for o in offers)

def test_iki_excludes_percent_only_and_future():
    s='''<article><img alt="- 30 %"/><p>Šviežia vištiena 1 kg Galioja: 11.30 - 12.06</p></article>'''
    assert parse_iki(s,'https://iki.lt/akcijos/savaites-akcijos/',date(2026,12,5))==[]
    assert parse_date_range('Galioja: 12.29 - 01.04',date(2026,12,30))==(date(2026,12,29),date(2027,1,4))

def test_lidl_jsonld_only_when_dates():
    obj={'@context':'https://schema.org','@type':'Product','name':'Šviežia vištiena 1 kg',
         'offers':{'@type':'Offer','price':'3.19','validFrom':'2026-12-01','priceValidUntil':'2026-12-07'}}
    good=f'<script type="application/ld+json">{json.dumps(obj)}</script>'
    offers=parse_lidl(good,'https://www.lidl.lt/c/store/svarbiausios-sios-savaites-akcijos/a10023711',date(2026,12,5))
    assert len(offers)==1 and offers[0]['product']=='chicken' and offers[0]['unitQty']==1000
    obj['offers'].pop('priceValidUntil')
    assert parse_lidl(f'<script type="application/ld+json">{json.dumps(obj)}</script>','https://www.lidl.lt',date(2026,12,5))==[]

def test_partial_network_failure_not_fake():
    def get(url):
        if 'iki.lt' in url:return '<article><img alt="TIK 1 49"><p>Kopūstai 1 kg Galioja: 11.30 - 12.06</p></article>'
        raise OSError('blocked')
    offers,stores=scan_sources(fetcher=get,today=date(2026,12,5),urls={'iki':['https://iki.lt/a'],'lidl':['https://www.lidl.lt/a']})
    assert len(offers)==1 and stores['lidl']['state']=='klaida'

def test_lidl_public_card_reads_only_current_offer():
    from scraper import parse_lidl_public_offers
    from datetime import date
    html='''<div class="product-card"><img aria-label="Švieži kopūstai, skirtas 1.49 EUR"/>
    <div>Švieži kopūstai</div><div>1,49€</div><div>1 kg</div><div>12 03 - 12 06</div></div>
    <div class="product-card"><img aria-label="Šviežia vištienos filė, skirtas 5.89 EUR"/>
    <div>5,89€</div><div>1 kg</div><div>12 07 - 12 09</div></div>'''
    rows=parse_lidl_public_offers(html,'https://www.lidl.lt/c/store/svarbiausios-sios-savaites-akcijos/a10023711',date(2026,12,5))
    assert len(rows)==1 and rows[0]['product']=='cabbage' and rows[0]['price']==1.49
    assert rows[0]['unitQty']==1000 and rows[0]['validTo']=='2026-12-06'

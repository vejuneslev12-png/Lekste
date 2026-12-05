"""Conservative public-offer extraction for IKI and Lidl Lithuania.

The adapters never guess a price or expiry. Both websites can change structure or
block automated requests, so zero offers and source errors are valid outcomes.
No store credentials, private Lidl+ access or undocumented APIs.
"""
import json
import re
import time
from datetime import datetime, date, timedelta
from typing import Optional
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

IKI_URLS = [
    'https://iki.lt/akcijos/savaites-akcijos/',
    'https://iki.lt/akcijos/sviezia-mesa-ir-jos-gaminiai/',
    'https://iki.lt/akcijos/vaisiai-ir-darzoves/',
    'https://iki.lt/akcijos/pieno-gaminiai-ir-kiausiniai/',
    'https://iki.lt/akcijos/savaitgalio-akcijos/',
]
LIDL_URLS = [
    'https://www.lidl.lt/c/store/svarbiausios-sios-savaites-akcijos/a10023711',
    'https://www.lidl.lt/h/vaisiai-ir-darzoves/h10071012',
    'https://www.lidl.lt/h/mesa-ir-paukstiena/h10095752',
]
HEADERS = {'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
           'Accept-Language':'lt-LT,lt;q=0.9,en;q=0.5', 'Accept':'text/html,application/xhtml+xml'}
MAX_BODY = 3_000_000

# Product mappings only assign a catalogue key; no offer becomes a basket price
# without EXACT match to the catalogue pack size.
PRODUCT_MATCHERS = [
    ('pork', r'kiaulienos\s+ment[ėe]'),
    ('chicken', r'(?:vi[šs]tien(?:a|os)|vi[šs][čc]iuk[ųu])'),
    ('mince', r'(?:far[šs]as|malta\s+m[ėe]sa)'),
    ('tomato', r'pomidor'),
    ('cabbage', r'(?:kop[ūu]st(?:as|ai|o|us)|baltag[ūu][žz])'),
    ('potato', r'bulv(?:[ėe]s|i[ųu]|[ėe]|[ėe]ms)'),
    ('carrot', r'mork(?:os|a|[ųu])'),
    ('onion', r'svog[ūu]n'),
    ('cucumber', r'agurk'),
    ('eggs', r'kiau[šs]in'),
    ('cottage', r'var[šs]k'),
    ('milk', r'\bpienas\b'),
    ('yogurt', r'jogurt'),
    ('apples', r'obuol'),
    ('lentils', r'l[ęe]n[šs]'),
    ('rice', r'ry[žz]'),
    ('pasta', r'makaron'),
]
MEAT_OR_VEG = {'pork','chicken','mince','cabbage','potato','carrot','onion','cucumber'}

def get_html(url: str) -> str:
    if urlsplit(url).scheme != 'https' or urlsplit(url).hostname not in {'iki.lt','www.lidl.lt','lidl.lt'}:
        raise ValueError('Nepatikimas šaltinio domenas')
    request=Request(url,headers=HEADERS)
    with urlopen(request,timeout=12) as res:
        if res.status != 200: raise OSError(f'HTTP {res.status}')
        data = res.read(MAX_BODY + 1)
    if len(data) > MAX_BODY: raise ValueError('Puslapis per didelis')
    return data.decode('utf-8','replace')

def parse_date_range(text: str, today: date) -> Optional[tuple]:
    m = re.search(r'Galioja\s*:?\s*(\d{1,2})\.(\d{1,2})\s*[-–—]\s*(\d{1,2})\.(\d{1,2})', text, re.I)
    if not m: return None
    x,y,z,w=map(int,m.groups())
    candidates=[]
    # IKI commonly displays mm.dd (11.30–12.06); retain dd.mm support too.
    for first_month,first_day,last_month,last_day in [(x,y,z,w),(y,x,w,z)]:
        try:
            start=date(today.year,first_month,first_day)
            end=date(today.year,last_month,last_day)
            if end<start:
                end=date(today.year+1,last_month,last_day)
            if start>today + timedelta(days=180):
                start=start.replace(year=start.year-1)
                end=end.replace(year=end.year-1)
            # Ignore implausibly long promotions for this weekly scanner.
            if (end-start).days>35:continue
            distance=0 if start<=today<=end else min(abs((start-today).days),abs((end-today).days))
            candidates.append((distance,start,end))
        except ValueError:
            continue
    if not candidates:return None
    candidates.sort(key=lambda t:t[0])
    return candidates[0][1],candidates[0][2]

def parse_price_label(s: str) -> Optional[float]:
    s=re.sub(r'\s+',' ',s).strip()
    # Discount percent followed by two prices: the first is the promotional price
    m=re.search(r'(?:SUPER\s*KAINA|TIK|(?:-\s*\d{1,2}\s*%)|KAINA)\s*(\d{1,2})\s+(\d{2})\b',s,re.I)
    if not m: m=re.search(r'(\d{1,2})[,.](\d{2})\s*(?:eur|€)',s,re.I)
    if not m: return None
    price = int(m.group(1))+int(m.group(2))/100
    return round(price,2) if 0.05 <= price <= 90 else None

def detect_qty(s: str,key: str):
    if key=='eggs':
        m=re.search(r'\b(\d{1,2})\s*(?:vnt\.?|vienet[ųu])',s,re.I)
        return int(m.group(1)) if m else None
    m=re.search(r'(?<!\d)(\d+(?:[,.]\d+)?)\s*(kg|g|ml|l)\b',s,re.I)
    if m:
        n=float(m.group(1).replace(',','.')); unit=m.group(2).lower()
        return round(n*(1000 if unit in ('kg','l') else 1))
    if re.search(r'sveriam',s,re.I): return 1000
    return None

def key_for(name):
    for key,pat in PRODUCT_MATCHERS:
        if re.search(pat,name,re.I):return key
    return None

def choose_smallest_card(el):
    """Find smallest parent containing one product's date, name and promo label."""
    for a in [el]+list(el.parents)[:6]:
        if not getattr(a,'get_text',None):continue
        t=a.get_text(' ',strip=True)
        if not (22 <= len(t) <= 520):continue
        if len(re.findall(r'Galioja\s*:',t,re.I)) > 1: continue
        # alt text often carries the promotional price that is absent from DOM text
        alts=' '.join(img.get('alt','') for img in a.select('img[alt]'))
        if parse_price_label(t+' '+alts) is not None:
            return a
    return None

def parse_iki(html: str, url: str, today: date):
    soup=BeautifulSoup(html,'html.parser')
    found=[];seen=set()
    for tag in soup.find_all(string=re.compile(r'Galioja\s*:',re.I)):
        card=choose_smallest_card(tag.parent)
        if not card:continue
        text=' '.join(card.stripped_strings)
        period=parse_date_range(text,today)
        if not period or not(period[0] <= today <= period[1]):continue
        alts=' '.join(img.get('alt','') for img in card.select('img[alt]'))
        price=parse_price_label(alts+' '+text) or parse_price_label(text+' '+alts)
        if price is None:continue
        before=text.split('Galioja:',1)[0].strip()
        before=re.sub(r'^(?:SUPER\s*KAINA|TIK|KAINA|[-–]\s*\d+\s*%|\d+\s+\d+\s*)+','',before,flags=re.I).strip()
        # If containing visual price, strip common leading prices, but keep package size near end
        before=re.sub(r'^(?:\d{1,2}\s+\d{2}\s*){1,2}','',before)
        name=before[:150].strip(' -–,')
        # Sometimes source card lists name in an <a>, not plain stripped text
        if len(name)<5 or not key_for(name):
            aa=[x.get_text(' ',strip=True) for x in card.select('a[href]') if key_for(x.get_text(' ',strip=True))]
            if aa: name=sorted(aa,key=len)[-1][:150].split('Galioja:')[0].strip()
        key=key_for(name)
        if not key: continue
        qty=detect_qty(name,key)
        links=[urljoin(url,a.get('href','')) for a in card.select('a[href]')]
        offer_url=next((x for x in links if x.startswith('https://iki.lt/akcijos/') and x.rstrip('/') != url.rstrip('/')),url)
        condition=('IKI kortelė / programėlė' if 'tik su IKI kortele' in soup.get_text(' ',strip=True) else '')
        row={'store':'iki','product':key,'name':name,'price':price,'unitQty':qty,
             'validFrom':period[0].isoformat(),'validTo':period[1].isoformat(),
             'source':offer_url,'conditions':condition,'verified':True}
        signature=(row['store'],row['name'],row['price'],row['validTo'])
        if signature not in seen:seen.add(signature);found.append(row)
    return found

def flatten_json(obj):
    if isinstance(obj,dict):
        yield obj
        for x in obj.values(): yield from flatten_json(x)
    elif isinstance(obj,list):
        for x in obj: yield from flatten_json(x)

def parse_lidl(html: str, url: str, today: date):
    soup=BeautifulSoup(html,'html.parser');found=[];seen=set()
    for s in soup.find_all('script'):
        contents=s.string or s.get_text() or ''
        if not contents.strip():continue
        objs=[]
        if s.get('type')=='application/ld+json':
            try: objs=list(flatten_json(json.loads(contents)))
            except (ValueError,TypeError):pass
        for o in objs:
            if not isinstance(o,dict):continue
            typ=o.get('@type',[])
            if isinstance(typ,str):typ=[typ]
            if 'Product' not in typ:continue
            name=str(o.get('name') or '')[:150];key=key_for(name)
            offer=o.get('offers',{})
            if isinstance(offer,list): offer=offer[0] if offer else {}
            if not key or not isinstance(offer,dict):continue
            try:price=float(str(offer.get('price','')).replace(',','.'))
            except ValueError:continue
            start=offer.get('validFrom') or offer.get('availabilityStarts')
            end=offer.get('priceValidUntil') or offer.get('validThrough') or offer.get('availabilityEnds')
            if not start or not end:continue
            try: a,b=date.fromisoformat(str(start)[:10]),date.fromisoformat(str(end)[:10])
            except ValueError:continue
            if not(a<=today<=b) or not(.05<=price<=90):continue
            qty=detect_qty(name,key)
            link=str(o.get('url') or url)
            if urlsplit(link).hostname not in {'lidl.lt','www.lidl.lt'}:link=url
            iden=(name,price,b.isoformat())
            if iden in seen:continue
            seen.add(iden)
            found.append({'store':'lidl','product':key,'name':name,'price':price,'unitQty':qty,
                          'validFrom':a.isoformat(),'validTo':b.isoformat(),
                          'source':link,'conditions':'','verified':True})
    # When Lidl publishes only client-rendered data without explicit dates, avoid guessing
    # the dates and prices or applying an unverified discount.
    return found

def parse_lidl_public_offers(html: str, url: str, today:date):
    """Use public Lidl product cards with explicit label, pack and dates.

    Never assume that the site scrape date equals the promotion's validity date.
    Card must expose a concrete price, product, pack size and date range in ONE
    small DOM ancestor. Thus a price from a neighboring card is not borrowed.
    """
    from html import unescape
    soup=BeautifulSoup(html, 'html.parser')
    found=[];seen=set()
    today=today or date.today()
    for tag in soup.select('[aria-label], [title]'):
        raw=unescape(tag.get('aria-label') or tag.get('title') or '').strip()
        m=re.search(r'^(.{5,155}?),\s*(?:skirtas|kaina)\s*(\d{1,2})[.,](\d{2})\s*(?:EUR|€)',raw,re.I)
        if not m:continue
        name=m.group(1).strip();key=key_for(name)
        if not key:continue
        price=round(int(m.group(2))+int(m.group(3))/100,2)
        if not .05 <= price <= 90:continue
        # All three values must be inside the smallest eligible product card.
        for p in [tag]+list(tag.parents)[:9]:
            if not getattr(p,'get_text',None):continue
            tx=p.get_text(' ',strip=True)
            if not 20 <= len(tx) <= 740:continue
            date_match=re.search(r'(?<!\d)(\d{1,2})\s*[./ ]\s*(\d{1,2})\s*[-–—]\s*(\d{1,2})\s*[./ ]\s*(\d{1,2})(?!\d)',tx)
            if not date_match:continue
            mm,dd,mm2,dd2=map(int,date_match.groups())
            try:
                start=date(today.year,mm,dd);end=date(today.year,mm2,dd2)
                if end<start:end=end.replace(year=end.year+1)
                if start>today+timedelta(days=180):start=start.replace(year=start.year-1);end=end.replace(year=end.year-1)
            except ValueError:continue
            if not (start<=today<=end and (end-start).days<=28):continue
            if len(re.findall(r'(?<!\d)\d{1,2}\s*[./ ]\s*\d{1,2}\s*[-–—]\s*\d{1,2}\s*[./ ]\s*\d{1,2}(?!\d)',tx))>1:continue
            qty=detect_qty(name,key) or detect_qty(tx,key)
            # one-piece fruit/veg packs are non-comparable with kg prices
            if qty is None:continue
            ident=(name,price,qty,start,end)
            if ident in seen:break
            seen.add(ident)
            found.append({'store':'lidl','product':key,'name':name,'price':price,'unitQty':qty,
                         'validFrom':start.isoformat(),'validTo':end.isoformat(),
                         'source':url,'conditions':('Tik su Lidl Plus' if re.search(r'Su\s+Lidl\s+Plus',tx,re.I) else ''),
                         'verified':True,'extraction':'Lidl oficialaus puslapio produkto kortelė'})
            break
    return found


def render_lidl_catalog(url: str) -> str:
    """Optional render of Lidl's client-side leaflet. GitHub Actions installs Chromium.

    This is a fallback for public pages, not an access-control bypass.
    """
    import os
    if os.environ.get('LEKSTE_BROWSER_SCAN','') != '1':
        raise RuntimeError('Dinaminis atvaizdavimas neįjungtas')
    if urlsplit(url).hostname not in {'www.lidl.lt','lidl.lt'} or not url.startswith('https://'):
        raise ValueError('Neleistinas domenas')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,args=['--disable-dev-shm-usage','--no-sandbox'])
        try:
            page=browser.new_page(locale='lt-LT',viewport={'width':1365,'height':900})
            page.goto(url,wait_until='domcontentloaded',timeout=30000)
            page.wait_for_timeout(2000)
            for i in range(3):
                page.evaluate('window.scrollTo(0, document.body.scrollHeight * '+str((i+1)/3)+')')
                page.wait_for_timeout(700)
            return page.content()
        finally:
            browser.close()


def parse_lidl_catalog_cards(html: str, url: str, today:date, validity):
    """Product-label extraction when Lidl catalog exposes names and prices in DOM.

    Never infer a price from a generic page headline. Weekly validity is grounded
    in the publication's dated official URL, not inferred from crawl time.
    """
    from html import unescape
    soup=BeautifulSoup(html,'html.parser')
    a,b=validity
    if not (a<=today<=b):return []
    seen=set();rows=[]
    for tag in soup.select('[aria-label], [title]'):
        val=unescape(tag.get('aria-label') or tag.get('title') or '').strip()
        m=re.search(r'^(.{6,140}?),\s*(?:skirtas|kaina)\s*(\d{1,2})[.,](\d{2})\s*(?:EUR|€)',val,re.I)
        if not m:continue
        name=m.group(1).strip();key=key_for(name)
        if not key:continue
        price=int(m.group(2))+int(m.group(3))/100
        if not (.05<=price<=90):continue
        qty=detect_qty(name,key)
        parent=tag.parent
        if qty is None and parent is not None:
            # A package amount may be a separate caption in the same tiny card.
            small=parent.get_text(' ',strip=True)
            if len(small)<240:qty=detect_qty(small,key)
        signature=(name,price,qty)
        if signature in seen:continue
        seen.add(signature)
        rows.append({'store':'lidl','product':key,'name':name,'price':round(price,2),
                     'unitQty':qty,'validFrom':a.isoformat(),'validTo':b.isoformat(),
                     'source':url,'conditions':'','verified':True,
                     'extraction':'Lidl leidinio HTML produkto kortelė'})
    return rows


def scan_sources(fetcher=get_html, today=None, urls=None, pdf_fetcher=None):
    """Run weekly HTML + PDF leaflet extraction; no fabricated promotion data.

    urls override intentionally disables automatic leaflet discovery to support
    deterministic tests/custom sources.
    """
    from leaflets import (IKI_LEAFLET_PAGE,LIDL_LEAFLET_PAGE,discover_iki_pdf,
                          discover_lidl_catalogs,discover_pdf_links,fetch_pdf,parse_offers_pdf)
    today=today or date.today()
    do_discovery=urls is None
    urls=urls or {'iki':IKI_URLS,'lidl':LIDL_URLS}
    pdf_fetcher=pdf_fetcher or fetch_pdf
    offers=[];stores={}
    for store,items in urls.items():
        errors=[];n_pages=0;n_offers=0;pdf_count=0;catalog_count=0
        scan_urls=list(items)
        if do_discovery:
            directory_url=IKI_LEAFLET_PAGE if store=='iki' else LIDL_LEAFLET_PAGE
            try:
                directory=fetcher(directory_url);n_pages+=1
                if store=='iki':
                    leaflet=discover_iki_pdf(directory,today)
                    if leaflet:
                        pdf_url,validity=leaflet
                        try:
                            data=pdf_fetcher(pdf_url)
                            parsed,stats=parse_offers_pdf(data,store,pdf_url,validity,today,key_for)
                            offers.extend(parsed);n_offers+=len(parsed);pdf_count+=1
                            if stats['textPages']==0:
                                errors.append('IKI PDF yra vaizdinis / neturi skaitomo teksto; neatliktas OCR')
                        except Exception as ex:
                            errors.append(f'Leidinio PDF: {type(ex).__name__}: {str(ex)[:95]}')
                else:
                    catalogs=discover_lidl_catalogs(directory,today)
                    for cat_url,validity in catalogs[:2]:
                        try:
                            cat_html=fetcher(cat_url);n_pages+=1;catalog_count+=1
                            cards=parse_lidl_catalog_cards(cat_html,cat_url,today,validity)
                            cards+=parse_lidl(cat_html,cat_url,today)
                            cards+=parse_lidl_public_offers(cat_html,cat_url,today)
                            if not cards:
                                try:
                                    dynamic_html=render_lidl_catalog(cat_url)
                                    cards=parse_lidl_catalog_cards(dynamic_html,cat_url,today,validity)
                                    cards+=parse_lidl(dynamic_html,cat_url,today)
                                    cards+=parse_lidl_public_offers(dynamic_html,cat_url,today)
                                    cat_html=dynamic_html
                                except Exception as exc:
                                    errors.append(f'Lidl dinaminis leidinys: {type(exc).__name__}: {str(exc)[:65]}')
                            offers.extend(cards);n_offers+=len(cards)
                            for pdf_url in discover_pdf_links(cat_html,cat_url):
                                try:
                                    data=pdf_fetcher(pdf_url)
                                    parsed,stats=parse_offers_pdf(data,store,pdf_url,validity,today,key_for)
                                    offers.extend(parsed);n_offers+=len(parsed);pdf_count+=1
                                except Exception as ex:
                                    errors.append(f'Lidl PDF: {type(ex).__name__}: {str(ex)[:90]}')
                        except Exception as ex:
                            errors.append(f'Lidl leidinys: {type(ex).__name__}: {str(ex)[:90]}')
            except Exception as ex:
                errors.append(f'Leidinių puslapis: {type(ex).__name__}: {str(ex)[:90]}')
        for url in scan_urls:
            try:
                html=fetcher(url)
                parsed=(parse_iki(html,url,today) if store=='iki' else parse_lidl(html,url,today)+parse_lidl_public_offers(html,url,today))
                if store=='lidl' and not parsed and do_discovery and url==LIDL_URLS[0]:
                    try:
                        dynamic_html=render_lidl_catalog(url)
                        parsed=parse_lidl(dynamic_html,url,today)+parse_lidl_public_offers(dynamic_html,url,today)
                    except Exception as ex:
                        errors.append('Lidl atvaizdavimas: '+str(ex)[:90])
                offers+=parsed;n_offers+=len(parsed);n_pages+=1
            except Exception as ex:
                errors.append(f'{url}: {type(ex).__name__}: {str(ex)[:90]}')
        stores[store]={'pagesFetched':n_pages,'offersFound':n_offers,'errors':errors,
                       'pdfRead':pdf_count,'catalogsRead':catalog_count,
                       'state':('klaida' if not n_pages else 'gerai' if n_offers else 'nerasta')}
    dedup={}
    for row in offers:
        key=(row['store'],row['name'],row['price'],row['validTo'])
        dedup[key]=row
    offers=sorted(dedup.values(),key=lambda x:(x['product'] not in MEAT_OR_VEG,x['store'],x['name']))
    return offers,stores

"""Weekly Lithuanian grocery leaflet discovery and conservative PDF extraction.

Official public publications only; a detected product without a securely paired
price stays out of offers. No OCR, price invention, personal loyalty coupons,
or bypassing access controls. Returns the same offer schema as scraper.py.
"""
from __future__ import annotations

from datetime import date, timedelta
from dataclasses import dataclass
import re
from urllib.parse import urljoin, urlsplit
from bs4 import BeautifulSoup

IKI_LEAFLET_PAGE = 'https://iki.lt/leidiniai/'
LIDL_LEAFLET_PAGE = 'https://www.lidl.lt/c/kainu-leidiniai/s10020254'
MAX_PDF_BYTES = 60 * 1024 * 1024
MAX_PAGES = 85
ALLOWED_PDF_DOMAINS = {'iki.lt', 'www.iki.lt', 'lidl.lt', 'www.lidl.lt'}


def _valid(url):
    p = urlsplit(url)
    return p.scheme == 'https' and p.hostname in ALLOWED_PDF_DOMAINS and not p.username and not p.password


def _dates(text, today):
    """2026 11 30 - 2026 12 06 or 2026.11.30–2026.12.06."""
    m = re.search(r'(20\d\d)[.\-/\s]+(\d{1,2})[.\-/\s]+(\d{1,2})\s*[-–—]\s*(20\d\d)[.\-/\s]+(\d{1,2})[.\-/\s]+(\d{1,2})', text)
    if m:
        try:
            y1,m1,d1,y2,m2,d2 = map(int,m.groups())
            a,b = date(y1,m1,d1),date(y2,m2,d2)
            if 0 <= (b-a).days <= 35:return a,b
        except ValueError:pass
    return None


def discover_iki_pdf(html, today:date, url=IKI_LEAFLET_PAGE):
    """Find PDF link under currently valid weekly IKI leaflet card (not local flyer)."""
    soup=BeautifulSoup(html, 'html.parser')
    candidates=[]
    for link in soup.select('a[href]'):
        href=urljoin(url,link.get('href',''))
        if not (_valid(href) and re.search(r'\.pdf(?:\?|$)',href,re.I)):continue
        # Get the smallest container with a title and publication validity period.
        for parent in [link]+list(link.parents)[:6]:
            t=parent.get_text(' ',strip=True)
            if len(t)>1700:continue
            rng=_dates(t,today)
            if rng and rng[0] <= today <= rng[1]:
                is_general=bool(re.search(r'(Kain[ųu] leidinys|IKI SAVAIT[ĖE]L[ĖE]|IKI\s+Nr[._\s])',t,re.I))
                candidates.append((int(is_general),rng[0],href,rng))
                break
    candidates.sort(key=lambda x:(x[0],x[1]),reverse=True)
    return (candidates[0][2],candidates[0][3]) if candidates else None


def discover_lidl_catalogs(html,today:date,url=LIDL_LEAFLET_PAGE):
    """Find official weekly FOOD catalogs, preferably for the active week."""
    soup=BeautifulSoup(html,'html.parser')
    result=[]
    for link in soup.select('a[href]'):
        href=urljoin(url,link.get('href',''))
        if not _valid(href):continue
        label=link.get_text(' ',strip=True)+' '+(link.get('aria-label') or '')
        m=re.search(r'/leidinys/maisto-prekiu-pasiulymai-(20\d{6})-kw\d+',href,re.I)
        if not m:continue
        try:start=date.fromisoformat(m.group(1)[:4]+'-'+m.group(1)[4:6]+'-'+m.group(1)[6:])
        except ValueError:continue
        end=start+timedelta(days=6)
        if start<=today<=end and href not in [x[0] for x in result]:result.append((href,(start,end)))
    return result


def discover_pdf_links(html,url):
    """If a Lidl catalog exposes a downloadable PDF, use it; otherwise HTML cards."""
    soup=BeautifulSoup(html,'html.parser')
    links=[]
    for el in soup.select('a[href],iframe[src],embed[src],object[data]'):
        u=urljoin(url,el.get('href') or el.get('src') or el.get('data') or '')
        if _valid(u) and re.search(r'\.pdf(?:\?|$)',u,re.I) and u not in links:links.append(u)
    # Absolute PDF URLs sometimes appear in inline scripts, but never trust third-party hosts.
    for m in re.finditer(r'https:\\?/\\?/[^\s"\']+?\.pdf(?:\?[^\s"\']+)?',html,re.I):
        u=m.group(0).replace('\\/','/')
        if _valid(u) and u not in links:links.append(u)
    return links[:3]


def fetch_pdf(url, fetcher=None):
    """Bounded HTTP fetch, using same-origin host restriction (incl. redirects)."""
    if not _valid(url):raise ValueError('Neleistinas PDF domenas')
    if fetcher is not None:
        b=fetcher(url)
    else:
        from urllib.request import Request, urlopen
        from scraper import HEADERS
        req=Request(url,headers={**HEADERS, 'Accept':'application/pdf,*/*;q=0.8'})
        with urlopen(req,timeout=22) as response:
            if not _valid(response.geturl()):raise ValueError('PDF nukreiptas už oficialaus domeno')
            b=response.read(MAX_PDF_BYTES+1)
    if len(b)>MAX_PDF_BYTES:raise ValueError('PDF didesnis nei leidžiama')
    if not b.startswith(b'%PDF-'):raise ValueError('Nuoroda negrąžino PDF failo')
    return b


@dataclass
class TextLine:
    text:str
    x0:float
    y0:float
    x1:float
    y1:float


def parse_pdf_lines(lines,store,source,valid_from,valid_to,page_num,valid_date,product_key_fn):
    """No guesses: only one unambiguous product/price pair in a compact print region."""
    from scraper import parse_price_label,detect_qty
    if not (valid_from<=valid_date<=valid_to):return []
    product_lines=[(i,l,product_key_fn(l.text)) for i,l in enumerate(lines) if product_key_fn(l.text)]
    out=[]
    for i,prod,key in product_lines:
        name=prod.text.strip()
        if len(name)>165 or len(name)<5 or re.search(r'nuolaidos|akcij[ųo] leidinys',name,re.I):continue
        # Close only in physical layout, not merely adjacent in extracted text.
        # Comparing x center distances rejects price text from another column.
        candidates=[]
        for j,li in enumerate(lines):
            cy=(prod.y0+prod.y1)/2;py=(li.y0+li.y1)/2
            if abs(py-cy)>76:continue
            x_overlap=max(0,min(prod.x1,li.x1)-max(prod.x0,li.x0))
            center=abs((prod.x0+prod.x1)/2-(li.x0+li.x1)/2)
            if li is not prod and center>105 and x_overlap<4:continue
            # A neighbor product name means the price association is ambiguous.
            if j != i and product_key_fn(li.text):continue
            # '0,79 €' only; never mistake isolated discounts or package mass for price.
            p=parse_price_label(li.text)
            if p is None:continue
            distance=(abs(py-cy)+center*.25)
            candidates.append((distance,p,li))
        if not candidates:continue
        candidates.sort(key=lambda x:x[0])
        closest=candidates[0]
        # Two distinct prices equally close = could be regular and reduced; refuse.
        distinct={round(k[1],2) for k in candidates if k[0] <= closest[0]+22}
        if len(distinct)>1:continue
        price=closest[1]
        qty=detect_qty(name,key)
        # Find unit line close to product when the item name spans two print lines.
        if qty is None:
            for li in lines:
                if li is prod or product_key_fn(li.text):continue
                if abs(li.y0-prod.y0)<25 and abs(li.x0-prod.x0)<50:
                    qty=detect_qty(li.text,key)
                    if qty is not None:break
        if qty is None:continue  # no unknown package size promoted into basket
        out.append({'store':store,'product':key,'name':name,'price':price,'unitQty':qty,
            'validFrom':valid_from.isoformat(),'validTo':valid_to.isoformat(),
            'source':source+'#page='+str(page_num),'conditions':'',
            'verified':True,'extraction':'PDF text/layout'})
    return out


def parse_offers_pdf(pdf_bytes,store,source,validity,today,product_key_fn):
    """Extract text geometry from a public leaflet; image-only pages yield no offers."""
    import fitz
    a,b=validity
    if not a<=today<=b:return [],{'pages':0,'textPages':0}
    doc=fitz.open(stream=pdf_bytes,filetype='pdf')
    result=[];text_pages=0
    try:
        if doc.page_count>MAX_PAGES:raise ValueError('Leidinyje per daug puslapių')
        for i,page in enumerate(doc):
            lines=[]
            for block in page.get_text('dict').get('blocks',[]):
                if 'lines' not in block:continue
                for ln in block['lines']:
                    spans=[s for s in ln['spans'] if s.get('text','').strip()]
                    if not spans:continue
                    t=' '.join(s['text'] for s in spans).strip()
                    x0,y0,x1,y1=ln['bbox']
                    if t:lines.append(TextLine(t,x0,y0,x1,y1))
            if len(lines)>3:text_pages+=1
            result.extend(parse_pdf_lines(lines,store,source,a,b,i+1,today,product_key_fn))
        unique={(x['name'],x['price'],x['unitQty']):x for x in result}
        return list(unique.values()),{'pages':doc.page_count,'textPages':text_pages}
    finally:doc.close()

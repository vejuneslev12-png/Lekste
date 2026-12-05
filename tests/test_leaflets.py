from datetime import date
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import fitz
from leaflets import discover_iki_pdf,discover_lidl_catalogs,parse_offers_pdf
from scraper import key_for,parse_lidl_catalog_cards,scan_sources

TODAY=date(2026,12,5)
IKI_PDF='https://iki.lt/wp-content/uploads/2026/12/02/IKI-Nr_49-2026-11-30-12-06-d-koreguotas.pdf'

def sample_iki():
    return f'''<html><body><article><h2>IKI Kainų leidinys Nr. 49</h2><p>Pasiūlymai galioja 2026 11 30 - 2026 12 06</p><a href="{IKI_PDF}">ATSIŲSTI LEIDINĮ</a></article><article><h2>IKI Kainų leidinys Nr. 48</h2><p>Pasiūlymai galioja 2026 11 23 - 2026 11 29</p><a href="https://iki.lt/old.pdf">PDF</a></article></body></html>'''

def mock_pdf():
    doc=fitz.open();page=doc.new_page(width=595,height=840)
    font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';page.insert_font(fontname='dej',fontfile=font)
    page.insert_text((60,65),'Savaitės akcijos',fontname='dej',fontsize=18)
    page.insert_text((60,110),'Švieži kopūstai 1 kg',fontname='dej',fontsize=10)
    page.insert_text((60,137),'0,79 €',fontname='dej',fontsize=12)
    page.insert_text((310,110),'Atšaldyta kiaulienos mentė 1 kg',fontname='dej',fontsize=9)
    page.insert_text((310,137),'2,49 €',fontname='dej',fontsize=12)
    b=doc.tobytes();doc.close();return b

def test_iki_pdf_discovery_active_week_only():
    url,validity=discover_iki_pdf(sample_iki(),TODAY)
    assert url==IKI_PDF
    assert validity==(date(2026,11,30),date(2026,12,6))
    assert discover_iki_pdf(sample_iki(),date(2026,12,8)) is None

def test_pdf_price_and_product_pairs_not_crossed():
    rows,meta=parse_offers_pdf(mock_pdf(),'iki',IKI_PDF,(date(2026,11,30),date(2026,12,6)),TODAY,key_for)
    by={x['product']:x for x in rows}
    assert len(rows)==2,rows
    assert by['cabbage']['price']==.79
    assert by['pork']['price']==2.49
    assert by['cabbage']['source'].endswith('#page=1')
    assert meta['textPages']==1

def test_pdf_expired_no_promo():
    rows,_=parse_offers_pdf(mock_pdf(),'iki',IKI_PDF,(date(2026,11,30),date(2026,12,6)),date(2026,12,7),key_for)
    assert rows==[]

def test_lidl_catalog_link_and_visible_price_card():
    url='https://www.lidl.lt/l/lt/leidinys/maisto-prekiu-pasiulymai-20261130-kw49-pr/ar/0?lf=HHZ'
    listing=f'<a href="{url}">MAISTO PREKIŲ PASIŪLYMAI Nuo lapkričio 30 d.</a>'
    found=discover_lidl_catalogs(listing,TODAY)
    assert found==[(url,(date(2026,11,30),date(2026,12,6)))]
    html='''<div class="product-card"><strong aria-label="Atšaldyta kiaulienos mentė 1 kg, skirtas 2.49 EUR"></strong></div>'''
    rows=parse_lidl_catalog_cards(html,url,TODAY,found[0][1]);assert len(rows)==1
    assert rows[0]['product']=='pork' and rows[0]['unitQty']==1000 and rows[0]['price']==2.49

def test_full_scan_uses_pdf_plus_lidl_html():
    cat='https://www.lidl.lt/l/lt/leidinys/maisto-prekiu-pasiulymai-20261130-kw49-pr/ar/0?lf=HHZ'
    def fetch(url):
        if url=='https://iki.lt/leidiniai/':return sample_iki()
        if url=='https://www.lidl.lt/c/kainu-leidiniai/s10020254':return f'<a href="{cat}">Maisto prekių pasiūlymai</a>'
        if url==cat:return '<div><span aria-label="Atšaldyta kiaulienos mentė 1 kg, skirtas 2.49 EUR"></span></div>'
        return ''
    rows,stores=scan_sources(fetcher=fetch,pdf_fetcher=lambda u:mock_pdf(),today=TODAY)
    assert stores['iki']['pdfRead']==1 and stores['lidl']['catalogsRead']==1
    assert any(o['store']=='iki' and o['product']=='cabbage' for o in rows)
    assert any(o['store']=='lidl' and o['product']=='pork' for o in rows)

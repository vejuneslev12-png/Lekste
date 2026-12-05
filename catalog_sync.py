"""Build static recipe catalogue from matching TheMealDB records.

This never synthesizes recipe text, changes photos or claims missing entries.
The static app works with the existing curated recipes if the API is offline.
For public app-store distribution consult TheMealDB's license/production key terms.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
import json, os, string, sys, time

OUT = Path(__file__).with_name('catalog.json')
KEY = os.environ.get('MEALDB_API_KEY', '1')
BASE = f'https://www.themealdb.com/api/json/v1/{KEY}/search.php?f='


def fetch_letter(letter, fetch=None):
    url=BASE+letter
    if fetch is not None:
        return fetch(url)
    last=None
    for retry in range(3):
        try:
            request=Request(url, headers={'User-Agent':'LeksteMealPlanner/8.0 (personal learning project)', 'Accept':'application/json'})
            with urlopen(request,timeout=24) as response:
                if response.status != 200:raise ValueError(f'HTTP {response.status}')
                content=response.read(2_000_001)
            if len(content)>2_000_000:raise ValueError('Per didelis JSON failas')
            return json.loads(content)
        except Exception as ex:
            last=ex
            time.sleep(.6*(retry+1))
    raise RuntimeError(f'{letter}: {last}')


def acceptable(m):
    if not isinstance(m,dict):return False
    if str(m.get('strCategory','')).lower()=='dessert':return False
    if not all(m.get(k) for k in ('idMeal','strMeal','strMealThumb','strInstructions')):return False
    if len((m.get('strInstructions') or '').strip())<80:return False
    return sum(bool((m.get(f'strIngredient{i}') or '').strip()) for i in range(1,21)) >=4


def collect(fetch=fetch_letter):
    meals={};successful=0;failures=[]
    with ThreadPoolExecutor(max_workers=4) as executor:
        futures={executor.submit(fetch,letter):letter for letter in string.ascii_lowercase}
        for future in as_completed(futures):
            letter=futures[future]
            try:
                result=future.result()
                if not isinstance(result,dict) or not isinstance(result.get('meals'),(list,type(None))):raise ValueError('Nepatikimas API formatas')
                successful+=1
                for m in result.get('meals') or []:
                    if acceptable(m):meals[str(m['idMeal'])]=m
            except Exception as ex:failures.append(f'{letter}: {str(ex)[:90]}')
    return list(meals.values()), successful, failures


def main():
    print('TheMealDB: tikrinami tikri receptai...',flush=True)
    recipes, successes, errors=collect()
    if successes<18 or len(recipes)<300:
        # Never destroy the last complete valid archive after a temporary outage.
        if OUT.exists():
            try:
                old=json.loads(OUT.read_text(encoding='utf-8'))
                if len(old.get('meals',[]))>=300:
                    print(f'Atnaujinimas nepavyko ({len(recipes)} receptai, {successes} raidės); paliktas paskutinis pilnas katalogas')
                    return
            except Exception:pass
        OUT.write_text(json.dumps({'version':8,'checked':datetime.now(timezone.utc).isoformat(),'source':'TheMealDB','meals':[], 'status':f'API nepasiekiama / nepakanka įrašų: {len(recipes)} receptai, {successes}/26 sėkmingų raidžių', 'errors':errors[:8]},ensure_ascii=False),encoding='utf-8')
        print('Katalogas neparengtas; aplikacija rodys vietinius receptus',flush=True)
        return
    OUT.write_text(json.dumps({'version':8,'checked':datetime.now(timezone.utc).isoformat(),'source':'TheMealDB','meals':recipes,'status':f'{len(recipes)} tikrų receptų; {successes}/26 raidžių'},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('Parengti',len(recipes),'unikalūs tikri receptai',flush=True)


if __name__=='__main__':main()

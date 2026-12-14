"""Run from repository root. Source cache and audit trail stay outside Pages."""
import sys, os
import concurrent.futures, hashlib, json, re, time, requests
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from urllib.robotparser import RobotFileParser
from datetime import date

cache = Path.home()/'.smart-fit-research'
stock = Path('assets/stock.json')
output = Path('assets/specs.json')
hosts = {'products.geappliances.com','www.geappliances.com','www.lg.com','www.cafeappliances.com','www.whirlpool.com','images.salsify.com','media.us.lg.com'}
agent = 'SmartFitCatalog/1.0'
rules, last = {}, {}
def key(model):
    return re.sub('[^A-Z0-9]', '', model.upper())

def saleable(row):
    return float(row.get('quantity',1))>0 and row.get('inStock') is not False and str(row.get('status','')).lower() not in ('sold','out of stock','no')

categories={'Refrigerator','Washer','Dryer','Dishwasher','Gas Range','Electric Range','WashTower','Washer/Dryer','Microwave','Laundry Pedestal','Ice Maker Kit'}

def requested(row):
    # Staff requests contain no URLs, free text, private customer or stock fields.
    model=str(row.get('model','')).strip().upper()
    if (row.get('brand') not in ('GE','LG','GE Profile') or row.get('type') not in categories
            or not re.fullmatch('[A-Z0-9][A-Z0-9-]{3,29}',model) or not re.search('[0-9]',model)):
        raise ValueError('Check the exact model, brand and category.')
    return dict(model=model,brand=row['brand'],type=row['type'],requested=True)

def inventory():
    models = {}
    for row in json.loads(stock.read_text('utf8'))['models']:
        if not saleable(row): continue
        for part in row.get('components') or [row]:
            if saleable(part):
                models[key(part['model'])] = dict(brand=row['brand'], **{k:part.get(k) for k in ('model','type','productUrl')})
    queued=cache/'requests.json'
    jobs=json.loads(queued.read_text('utf8')) if queued.exists() else []
    if os.getenv('FIT_MODEL'):
        jobs.append(dict(model=os.environ['FIT_MODEL'],brand=os.getenv('FIT_BRAND'),type=os.getenv('FIT_CATEGORY')))
    for row in jobs:
        item=requested(row)
        models.setdefault(key(item['model']),item)
    if '--new' in sys.argv and output.exists():
        existing=json.loads(output.read_text('utf8'))
        return {m:r for m,r in models.items() if m not in existing or (
            existing[m].get('verification_status')!='verified' and not existing[m].get('manual')
            and not existing[m].get('conflicts'))}
    return models

def request(url, host, robots=False):
    for attempt in range(3):
        delay = 1 if robots else max(1,rules[host].crawl_delay(agent) or 1)
        time.sleep(max(0,last.get(host,0)+delay-time.monotonic()))
        last[host] = time.monotonic()
        try:
            res = requests.get(url,headers={'User-Agent':agent},timeout=12,allow_redirects=False)
            if res.status_code not in (500,502,503,504): return res
        except requests.RequestException:
            if attempt==2: raise
        time.sleep(2**attempt)
    raise ValueError('Server unavailable')

def fetch(url, hops=0):
    host = urlsplit(url).netloc
    if host not in hosts or not url.startswith('https://') or hops>5: raise ValueError('Restricted URL')
    path = cache/hashlib.sha256(url.encode()).hexdigest()
    if path.exists() and time.time()-path.stat().st_mtime<30*86400: return path.read_bytes()
    if host not in rules:
        res = request('https://'+host+'/robots.txt',host,True)
        if res.status_code not in (200,404): raise ValueError('robots unavailable')
        rule = RobotFileParser()
        rule.parse(res.text.splitlines() if res.ok else [])
        rules[host] = rule
    if not rules[host].can_fetch(agent,url): raise ValueError('Disallowed')
    res = request(url,host)
    if res.is_redirect: data = fetch(urljoin(url,res.headers['Location']),hops+1)
    else:
        res.raise_for_status()
        data = res.content
    path.write_bytes(data)
    return data

def source(model,row):
    if row.get('productUrl'): return row['productUrl']
    if row['brand'].startswith('GE'): return 'https://products.geappliances.com/appliance/gea-specs/'+model+'/support'
    if row['brand']=='LG': return 'https://www.lg.com/us/support/product/lg-'+model
    return ''

def product(model,url):
    if '/support' not in url: return url
    page = fetch(url).decode(errors='ignore')
    match = re.search(r'https://www.geappliances.com/appliance/[^"]+-'+model+r'(?=")',page,re.I)
    if match: return match[0]
    match = re.search(r'/us/[a-z-]+/lg-'+model+r'(?:-[a-z0-9-]+)?(?=")',page,re.I)
    return urljoin(url,match[0]) if match else url

def collect(group):
    for model,url in group:
        try:
            data = fetch(product(model,url))
            print(model,len(data),flush=True)
        except Exception as err:
            with (cache/'errors.log').open('a') as f: print(date.today(),model,err,file=f)
            print(model,type(err).__name__,flush=True)

def run(rows=None):
    cache.mkdir(exist_ok=True)
    groups = {}
    reviews=json.loads(Path('tools/reviewed.json').read_text('utf8'))
    for model,row in (inventory() if rows is None else rows).items():
        if model in reviews: continue
        url = source(model,row)
        groups.setdefault(urlsplit(url).netloc,[]).append((model,url))
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        list(pool.map(collect,groups.values()))

if __name__=='__main__': run()
"""Build a public catalog. Omitted fields are unknown. 'na' means not applicable."""
import json, re, hashlib
from datetime import date
from fractions import Fraction
from research import inventory, cache, product, fetch, output, key, run, source, hosts
from pathlib import Path
from urllib.parse import urlsplit

axes = ['width','height','depth']
fields = dict(zip(['overall '+x for x in axes], axes))
fields.update({'cutout '+x+' (in)':'installation_opening_'+x for x in axes})
fields.update({
    'height to top of hinge':'height_to_top_of_hinge','height to top of door hinge':'height_to_top_of_hinge',
    'height to top of case':'height_to_top_of_case','overall depth with handle':'depth_with_handles',
    'depth with handles':'depth_with_handles','depth without handles':'depth_without_handles',
    'depth without handle':'depth_without_handles','depth without door':'depth_without_doors',
    'case depth without door':'depth_without_doors','depth with door open 90°':'depth_with_door_open_90',
    'width w/door open 90 degrees incl. handle':'width_with_door_open_90',
    'width (door open 90˚ with handle)':'width_with_door_open_90',
    'height needed for lid to raise 90 degrees':'lid_open_height',
    'top air clearances':'top_clearance','back air clearances':'rear_clearance',
    'door edge clearance with handle':'wall_clearance','width':'width','height':'height','depth':'depth'
})
extra = 'front_clearance installation_url requires_elbows level_height alternates alternate_url bucket_dimensions capacity stackable compatible_stacking_kit fuel_type electrical_requirements vent_type vent_clearance installation_constraints side_clearance_left side_clearance_right counter_depth door_style water_connection load style stacked_height'.split()
allowed = set(fields.values()) | set(extra)
def inches(raw):
    text = str(raw).lower().strip().replace('\\"','').strip('" ')
    text=text.strip("'")
    if text.startswith('.'): text='0'+text
    found = re.fullmatch(r'(\d+(?:\.\d+)?(?:[ -]\d+/\d+|/\d+)?)\s*(inches|in|cm|mm)?',text)
    if not found: return None
    n = sum(Fraction(p) for p in found[1].replace('-',' ').split())
    return round(float(n)/{'cm':2.54,'mm':25.4}.get(found[2],1),6)

def structured(data,model):
    if isinstance(data,list):
        for item in data: yield from structured(item,model)
    if not isinstance(data,dict): return
    yield from structured(data.get('@graph'),model)
    if data.get('@type')!='Product' or key(str(data.get('model') or data.get('sku') or ''))!=model: return
    for axis in axes:
        field=data.get(axis)
        if isinstance(field,dict) and field.get('unitCode') in ('INH','CMT','MMT'):
            yield axis,str(field.get('value'))+{'INH':'in','CMT':'cm','MMT':'mm'}[field['unitCode']]

def extract(data,model):
    if data.startswith(b'%PDF'):
        yield from pdf_fields(pdf_pages(data),model)
        return
    html=data.decode(errors='ignore')
    title=re.search('<title>(.*?)</title>',html,re.S|re.I)
    if title and re.search(r'\b'+model+r'\b',title[1],re.I): yield 'title',title[1]
    elif '"sku":"'+model+'"' not in html or '/lg-'+model.lower()+'-' not in html.lower(): return
    unescaped=html.replace('\\"','"')
    for block in unescaped.split('"custom_fields":[')[1:]:
        body,_,tail=block.partition('}]')
        if not tail.startswith(',"sku":"'+model+'"'): continue
        for label,value in re.findall(r'"name":"Spec_[^_"]+_([^"]+)","value":"([^"]+)"',body):
            yield label,value
        break
    for value,label in re.findall(r'"attributeOrder":\d+,"description":"(.{0,160}?)","term":"([^"]+)"',html):
        yield label,value
    for script in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>',html,re.S):
        try: yield from structured(json.loads(script),model)
        except ValueError: pass

def parse(data,m):
    evidence,values,conflicts={},{},set()
    def put(field,value):
        if value is None: return
        if field in values and values[field]!=value: conflicts.add(field)
        values[field]=value
        evidence[field]=[label,raw]
    for label,raw in extract(data,m):
        k=label.lower()
        if k in fields: put(fields[k],inches(raw))
        if k in ('capacity','total capacity (cubic feet)','total capacity (cu.ft.)') and re.match(r'^[\d.]+\s*cu',raw,re.I):
            put('capacity',float(raw.split(' ')[0].lower().split('cu')[0]))
        if k in ('dimensions (wxhxd)','dimensions (w case x h top of hinge x d with handles)','product (wxhxd)','product dimensions (in) (w x h x d)','clearances (wxhxd)'):
            parts=re.split(r'\s*x\s*',raw.split(' (')[0])
            if len(parts)==3:
                for axis,val in zip(axes,parts): put(('installation_opening_' if k.startswith('clear') else '')+axis,inches(val))
        if k=='installation clearance':
            for side,n in re.findall(r'(Sides?|Top|Back)\s*([\d ./]+)',raw,re.I):
                if side.lower().startswith('side'): sides=inches(n)
                else: put('rear_clearance' if side.lower()=='back' else 'top_clearance',inches(n))
        if k=='side air clearances': sides=inches(raw)
        if k in ('side air clearances','installation clearance') and 'sides' in locals():
            for side in ('left','right'): put('side_clearance_'+side,sides)
        if k in ('optional stacking kit','stacking kit') and re.fullmatch('[A-Z0-9-]{5,20}',raw):
            put('stackable','yes')
            put('compatible_stacking_kit',raw)
        if k=='exhaust options' and 'Rear' in raw: put('vent_type','vented')
        if k=='vent type' and raw.lower() in ('vented','ventless'): put('vent_type',raw.lower())
        if k in ('washer electrical requirements','dryer electrical requirements','electrical requirements') and 'electrical_requirements' not in values:
            put('electrical_requirements',raw)
        if k=='volts/hertz/amps' and 'electrical_requirements' not in values: put('electrical_requirements',raw)
        if k=='product type' and 'oven' in raw.lower():
            if 'slide-in' in raw.lower(): put('style','slide-in')
            if 'free-standing' in raw.lower() or 'freestanding' in raw.lower(): put('style','freestanding')
        if k in ('title','fuel type','style','configuration'):
            for field,options in {'fuel_type':['electric','gas'],'style':['slide-in','freestanding'],'load':['top load','front load'],'door_style':['french door','side by side','top freezer','bottom freezer']}.items():
                for option in options:
                    if re.search(r'\b'+option.replace('-',' '),raw.lower().replace('-',' ').replace('free standing','freestanding')): put(field,option)
            if 'counter-depth' in raw.lower(): put('counter_depth','yes')
        if k in ('standard depth','counter depth') and raw=='Yes': put('counter_depth','yes' if k=='counter depth' else 'no')
    for axis,other in [('height','height_to_top_of_hinge'),('depth','depth_with_handles')]:
        if axis not in values and other in values:
            values[axis]=values[other]
            evidence[axis]=evidence[other]
    for field in conflicts: values.pop(field,None)
    return values,evidence,sorted(conflicts)

def build(rows):
    today=date.today().isoformat()
    db=json.loads(output.read_text('utf8')) if output.exists() else {}
    manual=json.loads(Path('tools/reviewed.json').read_text('utf8'))
    for m,row in rows.items():
        old=db.get(m,{})
        review=manual.get(m)
        if old.get('manual') and not review: continue
        url=source(m,row)
        values,evidence,conflicts={},{},[]
        if review:
            url=review['url']
            values={k:v for k,v in review.items() if k in allowed}
            evidence={k:[review['section'],v] for k,v in values.items()}
            if 'installation_url' in review and not review['installation_url'].startswith('https://'):
                raise ValueError('Installation source must use HTTPS')
        else:
            try:
                url=product(m,url)
                data=fetch(url)
                values,evidence,conflicts=parse(data,m)
                if row.get('requested'):
                    title=re.search(r'<title>(.*?)</title>',data.decode(errors='ignore'),re.I|re.S)
                    name=title[1].lower().replace('-', ' ') if title else ''
                    kind=row['type'].lower()
                    words={'gas range':'range','electric range':'range','washer/dryer':'combo','laundry pedestal':'pedestal','ice maker kit':'ice maker'}
                    if not re.search(r'\b'+re.escape(words.get(kind,kind))+r'\b',name):
                        conflicts.append('appliance_category')
                    if kind.endswith(' range') and values.get('fuel_type')!=kind.split()[0]:
                        conflicts.append('fuel_type')
            except Exception as err:
                print(m,type(err).__name__)
                if old: continue
        if not review and old:
            if old.get('installation_url') and old.get('source_url')==url:
                for field in ('installation_url','side_clearance_left','side_clearance_right','top_clearance','rear_clearance','front_clearance','installation_opening_height'):
                    if field in old and field not in values: values[field]=old[field]
            conflicts=sorted(set(conflicts+old.get('conflicts',[])))
            conflicts+= [k for k in sorted(allowed) if k in old and k in values and old[k]!=values[k] and k!='electrical_requirements' and k not in conflicts]
        ok=not conflicts and all(isinstance(values.get(x),(float,int)) and 0<values[x]<200 for x in axes)
        if urlsplit(url).netloc not in hosts and not review: url=''
        if not url.startswith('https://') or '?' in url and not urlsplit(url).query.startswith('region_id='):
            url=url.split('?')[0] if url.startswith('https://') else ''
        ok=ok and bool(url)
        entry=dict(model_number=row['model'],normalized_model_number=m,brand=row['brand'] if row['brand'] in ('GE','LG','GE Profile') else None,
                   appliance_category=row['type'],appliance_subcategory=values.get('style') or values.get('load') or values.get('door_style'),
                   source_url=url,source_type=review.get('type','manufacturer') if review else 'manufacturer',
                   verification_status='verified' if ok else 'needs_verification',manual=bool(review),conflicts=conflicts,
                   verified_at=today if ok else None,last_updated=today,**values)
        record=dict(entry,evidence=evidence)
        digest=hashlib.sha256(json.dumps(record,sort_keys=True).encode()).hexdigest()
        (cache/(m+'-'+digest+'.json')).write_text(json.dumps(record,ensure_ascii=False),encoding='utf8')
        if all(entry[k]==old.get(k) for k in entry if k not in ('verified_at','last_updated')) and old.keys()==entry.keys(): continue
        db[m]=entry
    output.write_text(json.dumps(db,indent=1,sort_keys=True,ensure_ascii=False)+'\n',encoding='utf8')
    print('Pending:',[m for m in rows if db[m]['verification_status']!='verified'])

def documents(m,url):
    html=fetch(url).decode(errors='ignore').replace('\\"','"')
    for block in html.split('"custom_fields":[')[1:]:
        body,_,tail=block.partition('}]')
        if not tail.startswith(',"sku":"'+m+'"'): continue
        for kind,link in re.findall(r'"Documents_\d+_(Installation Instructions|Quick Specs)","value":"(https://[^"]+\.pdf)"',body):
            yield kind,link
        break
    for link in set(re.findall(r'https://www.lg.com/us/support/products/documents/[^" ?<>]+\.pdf',html)):
        if m in link.upper(): yield 'Spec Sheet',link

def pdf_pages(data):
    import pypdfium2 as pdf
    with pdf.PdfDocument(data) as doc:
        for page in doc:
            text=page.get_textpage()
            yield text.get_text_bounded().replace('\r','')
            text.close()
            page.close()

def pdf_fields(pages,model):
    for text in pages:
        if not re.search(r'\b'+model+r'\b',text,re.I): continue
        for label,value in re.findall(r'(?im)^(overall (?:width|height|depth))[ \t]*:?[ \t]*([\d ./]+(?:in|mm|cm|"))[ \t]*$',text):
            yield label,value

def install_fields(entry,text):
    """Only accept complete, unambiguous passages linked by the exact SKU."""
    prose=' '.join(text.replace('\u201d','"').split())
    kind=entry['appliance_category']
    if kind=='Washer':
        if re.search(r'0" either side, 2" front, 3" rear\. Vertical space from floor to overhead shelving, cabinets, ceiling, etc\. = 60"',prose):
            return dict(side_clearance_left=0,side_clearance_right=0,front_clearance=2,rear_clearance=3,installation_opening_height=60)
        if 'Rear = 0"*' in prose and 'Sides = 0"' in prose:
            return dict(side_clearance_left=0,side_clearance_right=0)
    if kind in ('Dryer','Washer/Dryer','WashTower'):
        match=re.search(r'0" either side 0" rear ([01])" front ([01])" top',prose)
        if match:
            return dict(side_clearance_left=0,side_clearance_right=0,front_clearance=int(match[1]),rear_clearance=0,top_clearance=int(match[2]))
        if '0" (0 cm) either side* 0" (0 cm) front 0" (0 cm) rear 0" (0 cm) top' in prose:
            return dict(side_clearance_left=0,side_clearance_right=0,front_clearance=0,rear_clearance=0,top_clearance=0)
    return {}

def supplements(rows):
    db=json.loads(output.read_text('utf8'))
    for m in rows:
        entry=db[m]
        if entry.get('manual') or not entry.get('source_url'): continue
        try:
            links=sorted(documents(m,entry['source_url']))
        except Exception as err:
            print(m,type(err).__name__)
            continue
        for kind,url in links:
            try:
                data=fetch(url)
                audit=cache/(m+'-'+hashlib.sha256(data).hexdigest()+'.txt')
                if not audit.exists():
                    pages=list(pdf_pages(data))
                    audit.write_text(url+'\n'+kind+'\n'+'\n\f'.join(pages),encoding='utf8')
                candidates,proof,conflicts={},{},[]
                text=audit.read_text('utf8')
                if kind=='Installation Instructions':
                    additions=install_fields(entry,text)
                    if additions:
                        entry['installation_url']=url
                        for field,value in additions.items():
                            entry[field]=value
                            proof[field]=['Minimum clearances',value]
                for label,raw in pdf_fields(text.split('\f'),m):
                    field=fields[label.lower()]
                    value=inches(raw)
                    if value is None: continue
                    if field in candidates and candidates[field]!=value: conflicts.append(field)
                    candidates[field]=value
                    proof[field]=[label,raw]
                for field,value in candidates.items():
                    if field in entry and entry[field]!=value: conflicts.append(field)
                if conflicts:
                    entry['verification_status']='needs_verification'
                    entry['verified_at']=None
                    entry['conflicts']=sorted(set(entry['conflicts']+conflicts))
                if proof:
                    audit.with_suffix('.json').write_text(json.dumps(dict(url=url,fields=proof,conflicts=conflicts)))
            except Exception as err:
                with (cache/'errors.log').open('a') as f: print(m,url,err,file=f)
    output.write_text(json.dumps(db,indent=1,sort_keys=True,ensure_ascii=False)+'\n',encoding='utf8')

if __name__=='__main__':
    rows=inventory()
    run(rows)
    build(rows)
    supplements(rows)
export const axes = ['width','height','depth'];
export const key = value => String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g,'');
export const category = type => / Range$/.test(type) ? 'Range' : type;
export function inches(input) {
    const text = String(input ?? '').trim().replace(/["″]$/,'').trim();
    if (!text) return null;
    const match = /^(?:(\d+)[ -])?(\d+)\/(\d+)$/.exec(text);
    const n = match && +match[2] < +match[3] && +match[2] > 0
        ? Number(match[1] || 0) + match[2]/match[3]
        : /^(?:\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
    if (!Number.isFinite(n) || n < 0 || n > 1000) throw new RangeError('Invalid measurement');
    return n;
}
const known = Number.isFinite;
const sum = (...values) => values.every(known) ? values.reduce((a,b)=>a+b) : null;
const max = (...values) => Math.max(...values.filter(known)) || null;
export function listings(rows,db) {
    const available = row => (row.quantity ?? 1)>0 && row.inStock!==false && !/^(sold|out of stock|no)$/i.test(row.status);
    return rows.filter(available).flatMap(row => (row.components || [row]).filter(available).map(item=>{
        const spec = db[key(item.model)];
        return {...item,spec:spec?.appliance_category===item.type ? spec : undefined};
    }));
}
// A shallow overhead cabinet may end behind the doors and hinge covers.
// Never override a manufacturer-specified minimum opening.
function refrigeratorProfile(s,p){
    if(s.appliance_category!=='Refrigerator'||known(s.installation_opening_height)) return null;
    const front=max(s.height,s.height_to_top_of_hinge);
    const body=s.height_to_top_of_case;
    if(!known(body)||body<=0||body>=front) return null;
    const underCabinet=sum(body,s.top_clearance);
    const covered=sum(front,s.top_clearance);
    const conditional=known(p.height)&&known(underCabinet)&&known(covered)&&p.height<covered&&p.height>=underCabinet&&p.hinges==null;
    return {body,front,underCabinet,covered,conditional};
}
export function required(s,p={}) {
    const type=category(s.appliance_category);
    const builtIn=['Range','Dishwasher'].includes(type);
    const height=p.stackable==='yes' ? s.stacked_height : max(s.height,s.height_to_top_of_hinge);
    const profile=refrigeratorProfile(s,p);
    const depth=max(s.depth,s.depth_with_handles);
    const rear=['Dryer','WashTower','Washer/Dryer'].includes(type) && s.vent_type!=='ventless'
        ? (known(s.vent_clearance) && known(s.rear_clearance) ? max(s.vent_clearance,s.rear_clearance) : null)
        : s.rear_clearance;
    const hoseSpace=s.requires_elbows && p.elbows!=='yes' ? null : rear;
    const base={
        width:sum(s.width,s.side_clearance_left,s.side_clearance_right),
        height:profile&&p.hinges!=='yes'?profile.underCabinet:sum(height,s.top_clearance),
        depth:'front_clearance' in s?sum(depth,hoseSpace,s.front_clearance):sum(depth,hoseSpace),
        cabinet:sum(s.depth_without_doors,s.rear_clearance),
        swing:sum(s.depth_with_door_open_90,s.rear_clearance),
        spread:s.width_with_door_open_90, wall:s.wall_clearance,
        lid:s.lid_open_height, vent:s.vent_clearance
    };
    for (const axis of axes) {
        const opening=s['installation_opening_'+axis];
        if (builtIn || known(opening)) base[axis]=opening;
        if(type==='Microwave' && axis==='depth' && known(opening)) base.depth=max(depth,opening);
    }
    if (p.stackable==='yes') {
        const stack=sum(s.stacked_height,s.top_clearance);
        base.height=known(stack)?Math.max(stack,base.height??stack):null;
    }
    return base;
}
export const options=['fuel_type','style','load','vent_type','stackable','counter_depth','door_style','water_connection'];
// Compare both published configurations. A discrepancy must never decide a sale.
function alternate(s){
    const alt={...s,...s.alternates};
    if (s.alternates.height!=null) {
        alt.height_to_top_of_hinge=alt.height;
        if (s.appliance_category==='Dryer') alt.installation_opening_height=Math.max(alt.height,s.installation_opening_height);
    }
    if (s.alternates.depth!=null) alt.depth_with_handles=alt.depth;
    return alt;
}
export function match(spec,p={}){
    const primary=evaluate(spec,p);
    if(!spec?.alternates || spec.verification_status!=='verified') return primary;
    const other=evaluate(alternate(spec),p);
    for(const field of Object.keys(primary.req)){
        const a=primary.req[field],b=other.req[field];
        if(!known(a)||!known(b)||a===b) continue;
        primary.req[field]=Math.max(a,b);
        if(!known(p[field])) continue;
        primary.left[field]=p[field]-primary.req[field];
        if(p[field]>=Math.min(a,b)&&primary.left[field]<0){
            primary.fail=primary.fail.filter(k=>k!==field);
            primary.unknown.push(field);
        }
    }
    if(primary.profile && other.profile && known(p.height) && p.hinges==null){
        const a=primary.profile,b=other.profile;
        if((p.height<a.covered)!==(p.height<b.covered) || (p.height<a.front)!==(p.height<b.front)){
            primary.unknown.push('hinges');
        }
        if(b.conditional && !a.conditional) primary.profile=b;
    }
    if(primary.fail.length) primary.status='no';
    else if(primary.unknown.length) primary.status='verify';
    else if(other.status==='tight') primary.status='tight';
    return primary;
}
function evaluate(spec,p) {
    const s=spec || {};
    const req=required(s,p);
    const left={}, fail=[], unknown=[], missing=[];
    if(s.verification_status!=='verified'||!axes.every(k=>known(s[k])&&s[k]>0)) return {status:'verify',fail,unknown:['model'],left,req:{}};
    const type=category(s.appliance_category);
    const profile=refrigeratorProfile(s,p);
    if(profile?.conditional && p.height<profile.front) unknown.push('hinges');
    for(const [field,value] of Object.entries(req)){
        if(field==='vent' && s.vent_type==='ventless') continue;
        if(!known(p[field])) {
            if(axes.includes(field)) missing.push(field);
            continue;
        }
        // Body dimensions can disprove a fit even when installation data is missing.
        const lower=field==='height'&&profile&&p.hinges!=='yes'?profile.body:
            axes.includes(field) && !['Range','Dishwasher'].includes(type) ? s[field] : null;
        if(known(value)) left[field]=p[field]-value;
        else unknown.push(field);
        if(left[field]<0 || (known(lower) && lower>p[field])) fail.push(field);
    }
    for(const field of options) {
        if(!p[field]) continue;
        if(!s[field] || s[field]==='na') unknown.push(field);
        else if(s[field]!==p[field]) fail.push(field);
    }
    if(type==='Dryer' && p.stackable==='yes' && !known(s.stacked_height)) unknown.push('height');
    if(s.requires_elbows && known(p.depth) && p.elbows!=='yes') unknown.push('elbows');
    if(s.level_height && known(p.height) && p.height<s.level_height && p.stackable!=='yes') unknown.push('level');
    if(s.stacked_height && p.stackable==='yes') unknown.push('pair');
    if(type==='Washer' && s.load==='top load' && p.lid==null) missing.push('lid');
    if(['Dryer','WashTower'].includes(type) && s.vent_type!=='ventless' && p.vent==null) missing.push('vent');
    if(['Range','Dryer'].includes(type) && !p.fuel_type) missing.push('fuel_type');
    if(type==='Refrigerator' && known(p.height) && !known(s.height_to_top_of_hinge)) unknown.push('height');
    if(type==='Microwave' && known(s.depth_with_handles) && Math.abs(s.depth_with_handles-s.depth)>4) unknown.push('depth');
    if(p.stackable==='yes' && !s.compatible_stacking_kit) unknown.push('stackable');
    if(s.installation_constraints && s.installation_constraints!=='na') unknown.push('installation');
    const tight=profile?.conditional||Object.values(left).some(n=>n<0.5);
    const status=fail.length?'no':unknown.length?'verify':missing.length?'partial':tight?'tight':'fits';
    return {status,profile,fail,unknown:[...new Set(unknown)],missing,left,req};
}
// Prefer rolling straight in. Only use the narrower side when width won't pass.
export function rollingClearance(s,p){
    const gap=Math.min(p.door,p.hall,p.narrow??Infinity);
    const sideways=gap<s.width;
    const size=sideways?max(s.depth,s.depth_with_handles,s.alternates?.depth):s.width;
    const remaining=gap-size;
    return {sideways,remaining,tight:remaining>=0 && remaining<0.5};
}
export function delivery(s,p){
    if(s?.bucket_dimensions) return 'team';
    const primary=passage(s,p);
    return s?.alternates && primary!==passage(alternate(s),p)?'team':primary;
}
function passage(s,p){
    if(!s || s.verification_status!=='verified' || !axes.every(k=>known(s[k])&&s[k]>0) || p.turns!=='no' ||
        ![p.door,p.high,p.hall].every(n=>known(n)&&n>0)) return 'team';
    const gap=Math.min(p.door,p.hall,p.narrow??Infinity);
    // Upright refrigerators roll through at their overall height. Cabinet
    // ventilation and handling margins for other appliances are separate.
    const fridge=s.appliance_category==='Refrigerator';
    const transportHeight=fridge?max(s.height,s.height_to_top_of_hinge):s.height;
    if(transportHeight>p.high) return 'blocked';
    if(!fridge && p.high-transportHeight<0.5) return 'team';
    const full=Math.min(s.width,max(s.depth,s.depth_with_handles));
    if(fridge ? gap>=full : gap>=full+0.5) return 'straight';
    if(gap>=full) return 'team';
    if(known(s.depth_without_handles) && gap>=s.depth_without_handles+0.5) return 'handles';
    if(known(s.depth_without_doors)) {
        if(gap>=s.depth_without_doors+0.5) return 'doors';
        if(gap<s.depth_without_doors) return 'blocked';
    }
    return 'team';
}
export function rank(items,p,order,old) {
    const groups=['fits','tight','partial','verify','no'];
    const price=i=>i.salePrice>0?Number(i.salePrice):Infinity;
    const score=i=>{
        const s=i.spec || {};
        const distance=old ? axes.reduce((n,k)=>n+Math.abs((s[k]??999)-old[k]),0) : 0;
        return (p.brand && i.brand===p.brand?10:0) + (p.budget && price(i)<=p.budget?15:0)
            + Math.min(5,...Object.values(i.result.left)) + (s.capacity||0)/10 - distance*3;
    };
    return items.sort((a,b)=>Number(a.result.status==='no')-Number(b.result.status==='no')
        || (order==='price'?price(a)-price(b):order==='capacity'?(b.spec?.capacity||0)-(a.spec?.capacity||0):0)
        || groups.indexOf(a.result.status)-groups.indexOf(b.result.status)
        || score(b)-score(a) || price(a)-price(b) || a.model.localeCompare(b.model));
}

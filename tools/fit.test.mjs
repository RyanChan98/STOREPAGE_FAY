import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inches,key,listings,match,delivery,rank,rollingClearance} from '../js/fit/engine.js';
const read=name=>JSON.parse(readFileSync(new URL('../assets/'+name+'.json',import.meta.url)));
const db=read('specs'),s=db.GFE28GYNFS;
const p={width:37,height:73,depth:39};
test('fractions, decimals, blanks, invalid inputs',()=>{
    for(const v of ['35 3/4','35.75','35-3/4"']) assert.equal(inches(v),35.75);
    assert.equal(inches(''),null);
    assert.equal(inches(0),0);
    for(const v of ['3/0','-1','2/2','NaN','1e2','35 ft']) assert.throws(()=>inches(v));
});
test('stock joins exact normalized models and drops sold units',()=>{
    const row={model:'gfe-28gynfs',type:'Refrigerator'};
    const units=listings([row,row,{...row,quantity:0},{...row,status:'sold'}],db);
    assert.equal(units.length,2);
    assert.equal(units[0].spec,s);
    assert.equal(units[1].spec,s);
    assert.equal(db[key(row.model+'X')],undefined);
    const live=listings(read('stock').models,db);
    assert.ok(live.every(i=>i.spec));
});
test('manufacturer allowances, hinge and handle, exact boundary',()=>{
    assert.equal(match(s,p).status,'fits');
    assert.equal(match(s,{width:36}).status,'partial');
    assert.equal(match(s,{...p,width:36}).status,'tight');
    for(const field of [{width:35.999},{depth:38},{height:69.99},{spread:42},{swing:50}])
        assert.equal(match(s,{...p,...field}).status,'no');
    assert.equal(match({...s,rear_clearance:null},p).status,'verify');
    assert.equal(match({...s,rear_clearance:0},p).status,'fits');
    assert.equal(match(undefined,p).status,'verify');
});
test('cutouts, stacking, fuel and lids',()=>{
    assert.equal(match(db.GDF510PGRWW,{width:23.9}).status,'no');
    assert.equal(match(db.GTW325ASWWW,{lid:53}).status,'no');
    assert.equal(match(db.WM4000HWA,{...p,stackable:'yes'}).status,'verify');
    assert.equal(match(db.GFD55ESSNWW,{fuel_type:'gas'}).status,'no');
    assert.equal(match(db.GFD55ESSNWW,{fuel_type:'electric'}).status,'partial');
});
test('upright path needs more than one measurement',()=>{
    const check=door=>delivery(s,{door,high:80,hall:42,turns:'no'});
    assert.equal(delivery(s,{door:40}),'team');
    assert.equal(check(38),'straight');
    assert.equal(check(35.5),'handles');
    assert.equal(check(33),'doors');
    assert.equal(check(29),'blocked');
    assert.equal(delivery(s,{door:37,high:80,hall:42,turns:'yes'}),'team');
});
test('hard exclusions precede price',()=>{
    const items=[{result:match(s,{width:25}),salePrice:1},{result:match(s,p),salePrice:500}];
    assert.equal(rank(items,p,'price')[0].salePrice,500);
});

test('published data distinguishes installation from body dimensions',()=>{
    const washer=db.GTW325ASWWW;
    assert.equal(match(washer,{width:29,height:61,depth:31,lid:56}).status,'no');
    assert.equal(match(washer,{width:29,height:61,depth:33,lid:56}).status,'fits');
    assert.equal(match({...washer,front_clearance:null},{depth:33}).status,'verify');
    assert.equal(match({...s,width:null},p).status,'verify');
    assert.equal(delivery({...s,height:null},{door:38,hall:40,high:80,turns:'no'}),'team');
    for(const [k,spec] of Object.entries(db)){
        assert.equal(k,key(spec.model_number));
        if(spec.verification_status==='verified'){
            assert.ok(spec.source_url.startsWith('https://'));
            assert.ok(!spec.conflicts.length);
            assert.ok(['width','height','depth'].every(axis=>spec[axis]>0));
        }
    }
});

test('competing dimensions cannot decide a borderline installation or move',()=>{
    const fridge=db.LRFXC2606S;
    assert.equal(match(fridge,{...p,depth:34}).status,'verify');
    assert.equal(match(fridge,{...p,depth:33}).status,'no');
    assert.equal(match(fridge,p).status,'fits');
    assert.equal(match(db.LF30S8210S,{...p,height:71.3}).status,'verify');
    assert.equal(delivery(fridge,{door:32,hall:40,high:80,turns:'no'}),'team');
    assert.equal(delivery(fridge,{door:32.25,hall:40,high:80,turns:'no'}),'straight');
    assert.equal(match(db.LK60C,p).status,'verify');
    assert.equal(delivery(db.LK60C,{door:36,hall:40,high:80,turns:'no'}),'team');
});
test('rear vent, stacked height and replacement-only models',()=>{
    const dryer=db.DLEX8900B;
    const opening={width:32,height:42,depth:38,vent:6,fuel_type:'electric'};
    assert.equal(match(dryer,opening).status,'fits');
    assert.equal(match(dryer,{...opening,vent:4}).status,'no');
    assert.equal(match(dryer,{...opening,stackable:'yes'}).status,'verify');
    assert.equal(match({...dryer,stacked_height:80,top_clearance:1},{...opening,stackable:'yes'}).status,'no');
    const rows=listings([{model:'GFE28GYNFS',type:'Refrigerator'}],db);
    assert.ok(db.GFE28GSKSS);
    assert.deepEqual(rows.map(r=>r.model),['GFE28GYNFS']);
});

test('zero rear space requires an explicit elbow hose selection',()=>{
    const washer=db.GFW550SSNWW;
    const space={width:30,height:42,depth:34};
    assert.equal(match(washer,space).status,'verify');
    assert.equal(match(washer,{...space,elbows:'no'}).status,'verify');
    assert.equal(match(washer,{...space,elbows:'yes'}).status,'fits');
    assert.equal(match(washer,{...space,elbows:'yes',height:40}).status,'verify');
    assert.equal(match(washer,{...space,stackable:'yes',height:79}).status,'no');
    assert.equal(match(washer,{...space,stackable:'yes',height:81,elbows:'yes'}).status,'verify');
    assert.equal(match(db.PFQ97HSPVDS,{...space,height:50,elbows:'yes',vent_type:'ventless',vent:0}).status,'fits');
    assert.equal(match(db.PFQ97HSPVRS,{...space,height:50,vent_type:'vented'}).status,'no');
});

test('a shallow cabinet only covers the refrigerator case',()=>{
    const fridge={...s,height:69.75,height_to_top_of_hinge:69.75,height_to_top_of_case:69,top_clearance:1};
    const opening={...p,height:70};
    const r=match(fridge,opening);
    assert.equal(r.req.height,70);
    assert.equal(r.left.height,0);
    assert.equal(r.status,'tight');
    assert.equal(r.profile.conditional,true);
    assert.equal(match(fridge,{height:70}).status,'partial');
    assert.equal(match(fridge,{...opening,hinges:'yes'}).status,'no');
    assert.equal(match(fridge,{...opening,height:69.99}).status,'no');
    assert.equal(match(fridge,{...opening,width:35}).status,'no');
    assert.equal(match({...fridge,installation_opening_height:71},opening).status,'no');
    assert.equal(match(s,opening).status,'verify');
    assert.equal(match(s,{...opening,hinges:'no'}).status,'tight');
    assert.equal(match(s,{...opening,hinges:'yes'}).status,'no');
    assert.equal(delivery(s,{door:40,high:70,hall:42,turns:'no'}),'blocked');
});

test('rolling refrigerators use actual upright height without an added margin',()=>{
    const fridge=db.LHFS28XBS;
    const path={door:38,hall:40,high:70,turns:'no'};
    assert.equal(delivery(fridge,path),'straight');
    assert.equal(delivery(fridge,{...path,high:69.75}),'straight');
    assert.equal(delivery(fridge,{...path,high:69.749}),'blocked');
    assert.equal(delivery({...fridge,height_to_top_of_hinge:70.125},path),'blocked');
    assert.equal(delivery(fridge,{...path,turns:'yes'}),'team');
    assert.equal(delivery(db.GFW550SSNWW,{...path,high:40}),'team');
});

test('refrigerator width uses actual clearance at the narrowest opening',()=>{
    const path={door:36,hall:42,high:80,turns:'no'};
    assert.equal(s.width,35.75);
    assert.equal(delivery(s,path),'straight');
    assert.deepEqual(rollingClearance(s,path),{sideways:false,remaining:0.25,tight:true});
    assert.equal(delivery(s,{...path,hall:35.75}),'straight');
    assert.equal(rollingClearance(s,{...path,hall:35.75}).remaining,0);
    assert.equal(rollingClearance(s,{...path,door:36.25}).tight,false);
    assert.equal(delivery(s,{...path,narrow:35.74}),'handles');
    assert.equal(delivery(s,{...path,turns:'yes'}),'team');
    assert.equal(delivery(db.GFW550SSNWW,{...path,door:28.25}),'team');
    assert.equal(match(s,{width:35.75}).status,'no');
});

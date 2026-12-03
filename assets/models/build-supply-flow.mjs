// Rebuild with: node assets/models/build-supply-flow.mjs
import * as T from '../../vendor/three.module.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const scene = new T.Group();
scene.name = 'Open-box refrigerator journey';
const paint = (color, metalness = 0, roughness = 0.65) => new T.MeshStandardMaterial({ color, metalness, roughness });
const steel = paint(0xd1d8df, .9, .27), trim = paint(0x333a40, .5, .35), rubber = paint(0x25282a, .02, .92);
const white = paint(0xe9e9de), slate = paint(0x606c71,.26), blue = paint(0x3a494c,.4,.5);
const orange = paint(0xbb713d,.45,.36), kraft = paint(0xb9855c,.01,.95), tape = paint(0xe2bf81,.08,.38);
const storeBlue = paint(0x174e84,.58,.27), mint = paint(0xb4f7d6), asphalt = paint(0x34383c,0,.98);
const glass=paint(0x203740,.68,.12), chrome=paint(0xb5c0c5,.85,.22), lamp=paint(0xffe9c9);
lamp.emissive.setHex(0xffdfad);mint.emissive.setHex(0x528b70);
const cube = new T.BoxGeometry(1, 1, 1);
function group(parent, name, x = 0, y = 0, z = 0) {
    const obj = new T.Group(); obj.name = name; obj.position.set(x,y,z); parent.add(obj); return obj;
}
function mesh(parent, name, geometry, material, x, y, z) {
    const obj = new T.Mesh(geometry,material); obj.name=name; obj.position.set(x,y,z); parent.add(obj); return obj;
}
function box(parent, name, x,y,z, w,h,d, mat) {
    const obj=mesh(parent,name,cube,mat,x,y,z); obj.scale.set(w,h,d); return obj;
}
function bar(parent,name,a,b,r,material) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b), diff=end.clone().sub(start);
    const obj=mesh(parent,name,new T.CylinderGeometry(r,r,diff.length(),12),material,0,0,0);
    obj.position.copy(start).lerp(end,.5);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize()); return obj;
}
function panel(parent,name,x,y,z,w,h,d,material) {
    const shape=new T.Shape(), r=.035, a=w/2-r,b=h/2-r;
    shape.moveTo(-a,-b); shape.lineTo(a,-b); shape.lineTo(a,b); shape.lineTo(-a,b); shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3});
    return mesh(parent,name,geo,material,x,y,z);
}
// Unit-grid sign lettering. Bézier strokes stay sharp in the exported model at any zoom.
const lettering={
    A:'M0 0 L2 6 L4 0 M.7 2 L3.3 2', B:'M0 0 L0 6 L2.2 6 Q4 6 4 4.55 Q4 3.2 2.2 3.2 L0 3.2 M2.2 3.2 Q4.3 3.2 4.3 1.6 Q4.3 0 2.2 0 L0 0',
    C:'M4.1 5.25 Q3.45 6.1 2.3 6.1 Q0 6.1 0 3 Q0 -.1 2.3 -.1 Q3.5 -.1 4.2 .9',
    D:'M0 0 L0 6 L1.7 6 Q4.4 6 4.4 3 Q4.4 0 1.7 0 L0 0', E:'M3.9 6 L0 6 L0 0 L4 0 M0 3.1 L3.3 3.1',
    F:'M3.9 6 L0 6 L0 0 M0 3.1 L3.3 3.1', G:'M4.15 5.2 Q3.4 6.1 2.3 6.1 Q0 6.1 0 3 Q0 -.1 2.4 -.1 Q3.7 -.1 4.3 .7 L4.3 2.8 L2.45 2.8',
    H:'M0 0 L0 6 M4 0 L4 6 M0 3 L4 3', I:'M0 0 L0 6', K:'M0 0 L0 6 M4 6 L0 2.4 M1.55 3.75 L4.25 0',
    L:'M0 6 L0 0 L3.85 0', M:'M0 0 L0 6 L2.6 2 L5.2 6 L5.2 0', N:'M0 0 L0 6 L4.25 0 L4.25 6',
    O:'M2.2 6.1 Q4.5 6.1 4.5 3 Q4.5 -.1 2.2 -.1 Q0 -.1 0 3 Q0 6.1 2.2 6.1',
    P:'M0 0 L0 6 L2.25 6 Q4.2 6 4.2 4.2 Q4.2 2.55 2.25 2.55 L0 2.55',
    R:'M0 0 L0 6 L2.25 6 Q4.2 6 4.2 4.25 Q4.2 2.65 2.2 2.65 L0 2.65 M2 2.65 L4.35 0',
    S:'M3.85 5.32 Q3.15 6.1 2 6.1 Q0 6.1 0 4.55 Q0 3.55 2.1 3 Q4.05 2.5 4.05 1.4 Q4.05 -.1 2 -.1 Q.7 -.1 -.15 .88',
    T:'M0 6 L4.5 6 M2.25 6 L2.25 0', U:'M0 6 L0 2 Q0 -.1 2.1 -.1 Q4.2 -.1 4.2 2 L4.2 6',
    V:'M0 6 L2.2 0 L4.4 6', W:'M0 6 L1.35 0 L3 4.6 L4.65 0 L6 6', X:'M0 6 L4.3 0 M4.3 6 L0 0',
    Y:'M0 6 L2.2 3 L4.4 6 M2.2 3 L2.2 0', '1':'M0 4.8 L1.6 6 L1.6 0',
    '4':'M3.2 0 L3.2 6 L-.05 1.85 L4.5 1.85',
    '0':'M2.05 6.1 Q4.1 6.1 4.1 3 Q4.1 -.1 2.05 -.1 Q0 -.1 0 3 Q0 6.1 2.05 6.1',
    '%':'M.4 0 L4.5 6 M.95 6 Q2 6 2 4.85 Q2 3.7 .95 3.7 Q0 3.7 0 4.85 Q0 6 .95 6 M4.1 2.3 Q5.12 2.3 5.12 1.15 Q5.12 0 4.1 0 Q3.1 0 3.1 1.15 Q3.1 2.3 4.1 2.3'
};
function strokes(letter){
    const parts=letter.match(/[MLQ]|-?(?:\d*\.)?\d+/g);
    const paths=[];let path;
    for(let i=0;i<parts.length;){
        const op=parts[i++],x=Number(parts[i++]),y=Number(parts[i++]);
        if(op==='M'){path=new T.Path();paths.push(path);path.moveTo(x,y);}
        else if(op==='L')path.lineTo(x,y);
        else path.quadraticCurveTo(x,y,Number(parts[i++]),Number(parts[i++]));
    }
    return paths.map(p=>p.getPoints(8));
}
function sign(parent,word,x,y,z,size,material){
    const coords=[],indices=[];let cursor=0;
    const radius=word==='PASS'?.45:.36;
    for(const letter of word){
        if(letter===' '){cursor+=2.1;continue;}
        let width=0;
        for(const points of strokes(lettering[letter])){
            const closed=points[0].distanceTo(points.at(-1))<.0001;
            const start=coords.length/3;
            points.forEach((p,i)=>{
                const before=points[i-1]??(closed?points.at(-2):p);
                const after=points[i+1]??(closed?points[1]:p);
                const a=p.clone().sub(before).normalize(),b=after.clone().sub(p).normalize();
                const tangent=a.clone().add(b).normalize();
                const offset=new T.Vector2(-tangent.y,tangent.x).multiplyScalar(radius/Math.max(.55,tangent.dot(b.lengthSq()?b:a)));
                coords.push(cursor+p.x+offset.x,p.y+offset.y,0,cursor+p.x-offset.x,p.y-offset.y,0);
                width=Math.max(width,p.x);
                if(i){const k=start+2*i;indices.push(k-2,k-1,k,k,k-1,k+1);}
            });
        }
        cursor+=width+1.65;
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(indices);
    geo.computeBoundingBox();const center=geo.boundingBox.getCenter(new T.Vector3());
    geo.translate(-center.x,-center.y,0);geo.computeVertexNormals();
    mesh(parent,word,geo,material,x,y,z).scale.setScalar(size);
}

// The public sales floor shares a wall with the retailer's receiving dock.
const originOffset=-20;
const retailCampus=group(scene,'Regional appliance retail center',originOffset,0,0);
const store=group(retailCampus,'Big-box appliance superstore',-10.05,0,-.65);
box(store,'Retail floor',0,.13,-.64,7.12,.26,3.05,white);
box(store,'Illuminated display wall',0,1.87,-2,7.08,3.24,.12,white);
box(store,'Superstore fascia',0,3.91,-.23,7.25,.9,2.3,storeBlue);
sign(store,'APPLIANCE SUPERSTORE',0,3.94,.94,.053,white);
box(store,'Entrance canopy',0,3.33,.79,7.32,.16,.79,orange);
const shopWindow=paint(0xb1cfd9,.14,.22);shopWindow.transparent=true;shopWindow.opacity=.14;
for(const x of [-2.85,-1.85,1.85,2.85]){
    box(store,'Showroom display plinth',x,.32,-.25,.9,.13,.89,slate);
    const washer=Math.abs(x)>2;
    const h=washer?1.06:1.83;
    panel(store,'Floor display appliance',x,.38+h/2,-.55,.77,h,.56,white);
    if(washer){
        mesh(store,'Showroom washer porthole',new T.TorusGeometry(.236,.045,8,28),chrome,x,.88,.07);
        bar(store,'Showroom washer glass',[x,.88,.034],[x,.88,.058],.209,glass);
    }else{
        box(store,'Display door seam',x,1.49,.055,.021,1.29,.022,trim);
        box(store,'Display freezer seam',x,.79,.055,.72,.021,.022,trim);
    }
}
for(const x of [-2.27,2.27])box(store,'Display glazing',x,1.76,.67,2.45,2.99,.026,shopWindow);
for(const x of [-3.48,-1.09,0,1.09,3.48])box(store,'Shopfront mullion',x,1.79,.69,.065,3.08,.084,trim);
for(const x of [-.54,.54]){
    box(store,'Sliding entrance glazing',x,1.47,.69,.99,2.42,.028,shopWindow);
    box(store,'Entrance safety rail',x,1.24,.725,.99,.057,.034,chrome);
}
box(store,'Automatic entrance header',0,2.74,.69,2.15,.115,.14,trim);
for(const x of [-.60,.60])box(store,'Pedestrian crossing',-10.05+x,.014,1.57,.29,.019,1.25,tape);
const masonry=paint(0x846e60,.03,.96), roofing=paint(0x535f64,.46,.56);
const factoryGlass=paint(0x617f83,.52,.19), concrete=paint(0xb1aaa0,.02,.87);
const anodized=paint(0x403c39,.65,.34), sandstone=paint(0xd1b893,.05,.69);
const warmStrip=paint(0xffe6b8,.08,.31);warmStrip.emissive.setRGB(1,.62,.29);
const yard=group(scene,'Freight yard and warehouse buildings');
box(yard,'Yard apron',0,-.29,-2,39,.46,20,asphalt);
// A continuous retail frontage with a dedicated loading annex and a striped customer lot.
box(store,'Deep retail hall',-3.5,2.25,-4.3,15,4.5,4.4,slate);
box(store,'Sales hall parapet',-3.5,4.53,-3.24,15.2,.28,6.8,white);
box(store,'West showroom wing',-7.48,.13,-.65,7.86,.26,3.05,white);
box(store,'West wing sign band',-7.48,3.91,-.23,7.85,.9,2.3,storeBlue);
box(store,'Bronze parapet cap',-3.75,4.42,.78,15.26,.09,.45,anodized);
box(store,'Canopy shadow reveal',-3.75,3.42,1.03,15.24,.09,.18,anodized);
box(store,'Warm canopy edge',-3.75,3.29,1.17,15.05,.024,.035,warmStrip);
for(const x of [-11.32,-3.69,3.51]){
    box(store,'Stone entrance pier',x,1.76,.36,.26,3.19,.74,sandstone);
    for(let y=.74;y<3.2;y+=.64)box(store,'Recessed stone joint',x,y,.738,.26,.012,.016,anodized);
}
for(let i=0;i<12;i++)box(store,'Entrance soffit blade',-.96+i*.175,3.18,1.0,.063,.13,1.26,anodized);
box(store,'Vestibule header light',0,2.68,.78,2.04,.032,.036,warmStrip);
sign(store,'HOME AND LAUNDRY',-7.48,3.91,.94,.065,white);
box(store,'Continuous canopy',-7.48,3.33,.79,7.85,.16,.79,orange);
for (let i=0;i<6;i++){
    const x=-10.83+i*1.33;
    box(store,'Curtain wall frame',x-.61,1.77,.69,.065,3.1,.085,trim);
    box(store,'Department window',x,1.76,.67,1.26,3.01,.027,shopWindow);
    const height=i%2===0?1.08:1.89;
    panel(store,'Appliance aisle display',x,.27+height/2,-.36,.86,height,.56,white);
    if(i%2===0)mesh(store,'Washer display door',new T.TorusGeometry(.265,.055,8,28),glass,x,.82,.25);
    else box(store,'Display handle',x+.29,1.48,.245,.043,.61,.056,chrome);
    box(store,'Ceiling strip light',x,3.2,-.44,.94,.045,.13,lamp);
}
for(const x of [-10.5,-7.85,-5.19,-2.8,2.75]){
    const ticket=group(store,'Appliance display price card',x,.62,.51);
    box(ticket,'Price card holder',0,-.18,0,.032,.36,.025,chrome);
    box(ticket,'Price card stock',0,.026,0,.32,.20,.014,white);
    box(ticket,'Retail price band',0,.092,.013,.31,.046,.012,orange);
    for(let j=0;j<3;j++)box(ticket,'Ticket type',-.025,.04-j*.033,.014,.20-j*.037,.013,.008,slate);
}
for(const x of [-10.8,-7.5,-4.3,-.95,.95,3.3]){
    box(store,'Facade pilaster',x,1.77,.75,.12,3.07,.17,roofing);
    box(store,'Canopy downlight',x,3.23,1,.18,.035,.18,lamp);
}
for(let i=0;i<7;i++)box(store,'Retail crosswalk',-1.2+i*.4,.012,2,.2,.018,2.25,white);
for(let i=0;i<8;i++)box(store,'Customer parking stripe',-11+i*1.45,.012,5.3,.055,.018,2.65,white);
// Extruded side profiles give the parked vehicles sloped glazing, bumpers and a continuous beltline.
function carProfile(car,name,outline,width,material){
    const shape=new T.Shape(outline.map(([z,y])=>new T.Vector2(-z,y)));
    const geometry=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelThickness:.038,bevelSize:.038,bevelSegments:3});
    geometry.rotateY(Math.PI/2);
    return mesh(car,name,geometry,material,-width/2,0,0);
}
for(const [x,color] of [[-10.2,storeBlue],[-7.28,white],[-4.37,slate]]){
    const car=group(store,'Parked customer vehicle',x,0,5.3);
    carProfile(car,'Vehicle body',[[-1.09,.23],[-1.09,.40],[-.91,.54],[-.62,.56],[.56,.53],[.98,.45],[1.12,.36],[1.11,.21]],.92,color);
    carProfile(car,'Cabin glass',[[-.72,.52],[-.46,.80],[-.30,.86],[.18,.85],[.52,.55]],.79,glass);
    box(car,'Roof panel',0,.863,-.08,.77,.04,.48,color);
    for(const side of [-1,1]){
        box(car,'Window pillar',side*.424,.69,-.13,.035,.32,.049,color);
        box(car,'Headlight',side*.32,.377,1.095,.21,.065,.05,lamp);
        box(car,'Red tail light',side*.34,.39,-1.105,.19,.08,.03,orange);
    }
    box(car,'Lower grille',0,.29,1.13,.49,.078,.025,trim);
    for(const dx of [-.48,.48])for(const z of [-.62,.68])
        bar(car,'Customer car tire',[dx-.05,.22,z],[dx+.05,.22,z],.205,rubber);
}
box(retailCampus,'Retail parking apron',-11,-.15,2,22,.29,12,asphalt);
for(let x=-40;x<=14;x+=1.8)box(yard,'Road edge paint',x,.012,3.59,.9,.012,.055,tape);
box(yard,'Freight route asphalt',-13,-.19,1.7,56,.37,4.6,asphalt);
for(const x of [-17,-11,-5]){
    box(yard,'Lamp plinth',x,.25,-2.1,.39,.5,.39,concrete);
    bar(yard,'Street light mast',[x,.5,-2.1],[x,4.12,-2.1],.057,roofing);
    bar(yard,'Outreach bracket',[x,4.04,-2.1],[x,4.28,-1.31],.04,roofing);
    box(yard,'Road lantern',x,4.26,-1.15,.24,.085,.52,lamp);
}
// Stepped warehouse volumes with north-light sawtooth roofs behind the loading docks.
// A planted street edge and a layered pine belt keep the retail and freight districts in one landscape.
const grass=paint(0x5f6750,0,.99), bark=paint(0x685547,0,.96), leaves=paint(0xffffff,0,.96);
const landscape=group(scene,'Piedmont industrial landscape');
box(landscape,'Continuous ground',-5,-.43,-5,166,.49,125,grass);
box(landscape,'Service street',-10,-.185,2.1,112,.08,8.65,asphalt);
box(landscape,'Access road',-9,-.17,-14,112,.095,3.4,asphalt);
for(const [x,z,length] of [[-31,7.18,20],[-11,4.42,17],[10,4.42,15]]){
    box(landscape,'Street curb',x,-.05,z,length,.22,.14,concrete);
    box(landscape,'Sidewalk',x,-.085,z+.71,length,.24,1.3,concrete);
    for(let dx=1;dx<length;dx+=1.6)box(landscape,'Sidewalk joint',x-length/2+dx,.038,z+.71,.014,.005,1.28,slate);
}
// Deterministic geometry and vertex tones are also present in the offline model.
let seed=3717;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function pineCrown(){
    const positions=[],colors=[],indices=[],segments=9;
    const dark=new T.Color(0x263c35),light=new T.Color(0x76835a),tone=new T.Color();
    // Each bough ends in an asymmetric needle cluster. Gaps between branches expose the trunk and sky.
    for(let tier=0;tier<7;tier++){
        const level=tier/6,count=tier===6?3:4,startAngle=random()*Math.PI*2;
        for(let k=0;k<count;k++){
            const a=startAngle+(k+random()*.42)*2*Math.PI/count;
            const length=(.105+.108*Math.sin((.12+level*.82)*Math.PI))*(.75+.40*random())*(1-level*.54);
            const height=.43+level*.52+random()*.054,origin=positions.length/3;
            const crownHeight=.066+random()*.061;
            const spread=.08+length*.42;
            const rim=Array.from({length:segments},()=>.64+random()*.55);
            for(const [dy,w] of [[-.56,.08],[-.35,.71],[0,1],[.50,.81],[.85,.45],[1,.035]]){
                for(let i=0;i<segments;i++){
                    const angle=i*2*Math.PI/segments,r=rim[i]*w;
                    const along=length*(.66+r*Math.cos(angle)),across=spread*r*Math.sin(angle);
                    positions.push(Math.cos(a)*along-Math.sin(a)*across,
                        height+dy*crownHeight+.12*along+.020*(random()-.5),
                        Math.sin(a)*along+Math.cos(a)*across);
                    tone.copy(dark).lerp(light,.16+.29*(dy+.56)+random()*.21+.09*level);
                    colors.push(tone.r,tone.g,tone.b);
                }
            }
            for(let row=0;row<5;row++)for(let i=0;i<segments;i++){
                const a=origin+row*segments+i,b=origin+row*segments+(i+1)%segments;
                indices.push(a,a+segments,b,b,a+segments,b+segments);
            }
        }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();return g;
}
const crowns=Array.from({length:3},pineCrown),pineStem=new T.CylinderGeometry(.013,.029,.83,7);
for(const [depth,count] of [[-29,48],[-18,37]]){
    for(let i=0;i<count;i++){
        const x=-60+i*114/count+random()*1.4,z=depth-random()*4.3,h=3.7+random()*4.8;
        const tree=mesh(landscape,'Longleaf pine',crowns[i%3],leaves,x,-.18,z);
        tree.scale.set(h*(.77+random()*.25),h,h);tree.rotation.y=random()*Math.PI*2;
        mesh(landscape,'Pine trunk',pineStem,bark,x,h*.415-.18,z).scale.setScalar(h);
    }
}
const tower=group(landscape,'Municipal water tower',-17,0,-18.4);
const tankProfile=[[.03,6.5],[.46,6.58],[1.25,6.94],[1.63,7.36],[1.63,8.12],[1.48,8.39],[.85,8.69],[.04,8.85]];
mesh(tower,'Welded reservoir',new T.LatheGeometry(tankProfile.map(([r,y])=>new T.Vector2(r,y)),40),concrete,0,0,0);
for(let i=0;i<4;i++){
    const a=Math.PI*(.25+i*.5),b=a+Math.PI/2;
    bar(tower,'Reservoir leg',[1.37*Math.cos(a),0,1.37*Math.sin(a)],[Math.cos(a),7.07,Math.sin(a)],.085,roofing);
    bar(tower,'Tower cross brace',[1.27*Math.cos(a),1.42,1.27*Math.sin(a)],[1.08*Math.cos(b),5.94,1.08*Math.sin(b)],.027,roofing);
}
mesh(tower,'Tank service ring',new T.TorusGeometry(1.66,.044,8,44),roofing,0,7.46,0).rotation.x=Math.PI/2;
const roofSection=new T.Shape();
roofSection.moveTo(-2.2,0);roofSection.lineTo(2.2,0);roofSection.lineTo(2.2,1.12);roofSection.closePath();
const roofGeo=new T.ExtrudeGeometry(roofSection,{depth:4.8,bevelEnabled:false});
for(const [x,z,height] of [[-10,-8.3,4.8],[-5.57,-8.3,4.8],[-1.14,-8.3,4.8],[3.55,-9.5,4.3],[7.98,-12.5,4.3]]){
    box(yard,'Warehouse block',x,height/2-.08,z+2.4,4.4,height,4.8,masonry);
    mesh(yard,'Sawtooth roof',roofGeo,roofing,x,height-.08,z);
    box(yard,'Clerestory ribbon',x,height-.77,z+4.82,4.19,.87,.08,factoryGlass);
    for(const dx of [-1.6,-.8,0,.8,1.6])box(yard,'Steel glazing bar',x+dx,height-.77,z+4.88,.046,.88,.035,trim);
    box(yard,'Cast sill',x,height-1.23,z+4.88,4.33,.09,.16,concrete);
}
for(const [x,z,h] of [[-8.4,-3.42,4.68],[.48,-3.42,4.68],[9.8,-7.62,4.18]]){
    bar(yard,'Rainwater downpipe',[x,.02,z],[x,h,z],.064,roofing);
}
for(const x of [-7.4,1.4,10.2]){
    box(yard,'Rooftop air handler',x,5.25,-6.4,1.35,.79,1.1,roofing);
    for(let i=0;i<5;i++)box(yard,'Air intake grille',x,4.99+i*.105,-5.835,1.02,.035,.048,trim);
}
box(scene,'Foundation',0,-.24,.35,14,.44,5.7,trim);
box(scene,'Freight lane',0,.015,1.72,13.85,.07,2.7,asphalt);
for(let x=-6;x<=6;x++) box(scene,'Lane marking',x,.055,2.86,.52,.012,.05,tape);
for(const [x,title,accent] of [[-4.15,'RECEIVING',orange],[4.1,'APPLIANCES 4 LESS',storeBlue]]){
    const dock=title==='RECEIVING'?retailCampus:scene;
    box(dock,title+' dock',x,.46,-1.02,4.8,.92,3.08,slate);
    box(dock,'Safety edge',x,.87,.54,4.8,.09,.07,tape);
    box(dock,'Workshop back wall',x,2.46,-2.5,4.8,3.07,.11,blue);
    for(let i=-2;i<=2;i+=.4)box(dock,'Wall seam',x+i,2.5,-2.425,.024,2.8,.025,slate);
    box(dock,'Bay lintel',x,3.89,-2.39,4.88,.48,.26,accent);
    box(dock,'Recessed canopy',x,3.63,-2.17,4.81,.065,.64,trim);
    box(dock,'Linear work light',x,3.592,-1.95,4.47,.019,.075,lamp);
    const shutterX=x-.87;
    box(dock,'Sectional door recess',shutterX,2.19,-2.4,2.54,2.54,.19,rubber);
    for(let j=0;j<9;j++)box(dock,'Sectional door slat',shutterX,1.09+j*.279,-2.279,2.34,.26,.081,roofing);
    for(const dx of [-.72,0,.72])box(dock,'Dock door vision panel',shutterX+dx,2.76,-2.229,.55,.14,.025,glass);
    for(const dx of [-1.25,1.25])box(dock,'Vertical door guide',shutterX+dx,2.2,-2.22,.075,2.57,.16,chrome);
    for(const dx of [-2.08,2.08]){
        if(title==='APPLIANCES 4 LESS' && dx>0)continue; // Open transfer aisle to the sales floor.
        bar(dock,'Safety bollard',[x+dx,.93,.16],[x+dx,1.57,.16],.067,orange);
        bar(dock,'Bollard collar',[x+dx,1.38,.16],[x+dx,1.47,.16],.069,tape);
    }
    for(const dx of [-1.7,1.7]){
        box(dock,'Loading dock buffer',x+dx,.62,.57,.44,.43,.12,rubber);
        for(const dy of [-.1,0,.1])box(dock,'Rubber rib',x+dx,.62+dy,.644,.38,.034,.03,trim);
    }
    sign(dock,title,x,3.91,-2.25,title==='RECEIVING'?.048:.043,white);
}
// Reserve stock is visible behind the unit at the retailer.
for(const xx of [-6.22,-4.86])box(retailCampus,'Rack upright',xx,1.86,-1.33,.08,1.87,.78,trim);
for(const y of [1.04,1.92,2.78]){
    box(retailCampus,'Stock shelf',-5.54,y,-1.33,1.48,.08,.82,orange);
    for(const dx of [-.34,.34]){
        box(retailCampus,'Stock carton',-5.54+dx,y+.31,-1.33,.59,.54,.65,kraft);
        box(retailCampus,'Packing tape',-5.54+dx,y+.31,-.999,.09,.54,.014,tape);
    }
}
const bench=group(scene,'Electrical test bench',5.62,.92,-.68);
for(const x of [-.59,.59])for(const z of [-.26,.26])box(bench,'Bench leg',x,.43,z,.08,.86,.08,trim);
box(bench,'Worktop',0,.88,0,1.43,.1,.78,white);
box(bench,'Meter case',0,1.18,-.08,.86,.52,.24,trim);
box(bench,'Meter display',0,1.2,.05,.7,.32,.02,storeBlue);
sign(bench,'TEST',0,1.2,.066,.024,white);
box(bench,'Instrument shelf',0,.4,-.04,1.24,.045,.55,slate);
for(const x of [-.50,.50]){
    bar(bench,'Outlet collar',[x,.97,.13],[x,.97,.158],.045,chrome);
    bar(bench,'Meter socket',[x,.97,.158],[x,.97,.166],.027,rubber);
}
box(bench,'Service drawer',0,.72,.04,1.18,.21,.56,roofing);
box(bench,'Drawer grip',0,.75,.343,.31,.032,.06,chrome);

const truck=group(scene,'Retail delivery flatbed',-3.5+originOffset,0,1.62);
box(truck,'Chassis',.33,.43,0,3.62,.21,1.27,trim);
box(truck,'Load deck',-.16,.83,0,2.65,.18,1.85,slate);
box(truck,'Bed edge',-.16,.8,.94,2.67,.1,.045,tape);
panel(truck,'Cab body',1.65,.99,-.76,1.15,.69,1.51,storeBlue);
const ivory=paint(0xe2d6b9,.28,.33), lens=paint(0xef8734,.12,.28);
const truckGlass=paint(0x7296a3,.15,.12);
truckGlass.transparent=true;truckGlass.opacity=.38;truckGlass.side=T.DoubleSide;
panel(truck,'Ivory cab roof',1.48,1.94,-.75,.84,.085,1.5,ivory);
box(truck,'Rear cabin panel',1.12,1.6,0,.075,.58,1.46,storeBlue);
box(truck,'Dashboard',1.92,1.36,0,.35,.095,1.4,trim);
for(const z of [-.39,.39]){
    panel(truck,'Seat back',1.32,1.48,z-.185,.11,.37,.37,rubber);
    panel(truck,'Headrest',1.32,1.72,z-.115,.09,.13,.23,trim);
}
const steering=mesh(truck,'Steering wheel',new T.TorusGeometry(.124,.014,8,30),rubber,1.79,1.45,.4);
steering.rotation.y=Math.PI*.5;steering.rotation.x=-.36;
const pane=new T.Shape();
pane.moveTo(1.2,1.38);pane.lineTo(2.05,1.38);pane.lineTo(1.78,1.83);pane.lineTo(1.2,1.83);pane.closePath();
for(const s of [-1,1]){
    const windowGeo=new T.ShapeGeometry(pane);
    if(s<0)windowGeo.setIndex([...windowGeo.index.array].reverse());
    mesh(truck,'Side glazing',windowGeo,truckGlass,0,0,s*.737);
    bar(truck,'Windscreen pillar',[2.15,1.32,s*.715],[1.82,1.9,s*.715],.035,ivory);
    box(truck,'Rear pillar',1.16,1.61,s*.704,.078,.6,.07,ivory);
    box(truck,'Window sill',1.58,1.32,s*.745,.98,.047,.035,ivory);
    box(truck,'Passenger step',1.25,.53,s*.81,.55,.075,.2,chrome);
    for(let i=0;i<3;i++)box(truck,'Step grip',1.08+i*.15,.573,s*.82,.067,.013,.13,rubber);
    box(truck,'Bed rub rail',-.17,.905,s*.92,2.6,.065,.06,chrome);
    for(const dx of [-1.22,-.55,.12,.79])box(truck,'Amber reflector',dx,.8,s*.961,.18,.048,.019,lens);
    bar(truck,'Mirror bracket',[1.93,1.37,s*.73],[1.93,1.45,s*.94],.024,trim);
    panel(truck,'Side mirror',1.93,1.53,s*.94,.12,.24,.05,trim);
}
const windshield=mesh(truck,'Windscreen',new T.PlaneGeometry(1.4,.65),truckGlass,1.99,1.615,0);
windshield.rotation.order='ZYX';windshield.rotation.y=Math.PI/2;windshield.rotation.z=.52;
for(const z of [-.33,.33]){
    bar(truck,'Wiper arm',[2.15,1.37,z+.17],[2.095,1.46,z-.12],.011,trim);
    bar(truck,'Wiper blade',[2.106,1.443,z-.26],[2.084,1.48,z+.17],.014,rubber);
}
panel(truck,'Bumper',1.73,.69,-.82,1.07,.14,1.63,trim);
for(const z of [-.59,.59]){
    box(truck,'Headlight housing',2.239,1.035,z,.046,.175,.302,trim);
    box(truck,'Headlight lens',2.269,1.055,z,.022,.068,.255,lamp);
    box(truck,'Turn indicator',2.269,.986,z,.022,.032,.255,lens);
    box(truck,'Rear lamp',-1.508,.73,z,.036,.11,.21,paint(0xb6372b,.14,.34));
}
box(truck,'Fuel tank',.27,.44,.62,.68,.33,.39,chrome);
for(const dx of [.04,.48])box(truck,'Fuel tank strap',dx,.443,.626,.055,.34,.4,trim);
for(const y of [.86,.92,.98,1.04])box(truck,'Radiator slat',2.239,y,0,.045,.022,.65,chrome);
box(truck,'Door handle',1.43,1.17,.8,.17,.05,.04,trim);
const wheels=[];
const tireGeo=new T.LatheGeometry([[.175,-.105],[.25,-.127],[.304,-.118],[.334,-.088],[.342,-.055],[.342,.055],[.334,.088],[.304,.118],[.25,.127],[.175,.105]].map(([x,y])=>new T.Vector2(x,y)),48);
tireGeo.rotateX(Math.PI/2);
const alloyRing=new T.TorusGeometry(.176,.017,8,44);
const treadGeo=new T.TorusGeometry(.337,.006,5,48);
for(const x of [-.96,1.66])for(const z of [-.77,.77]){
    const wheel=group(truck,'Rolling wheel '+wheels.length,x,.39,z);wheels.push(wheel);
    mesh(wheel,'Pneumatic tire',tireGeo,rubber,0,0,0);
    const side=Math.sign(z);
    bar(wheel,'Wheel hub',[0,0,-.105],[0,0,.105],.176,slate);
    mesh(wheel,'Machined bead',alloyRing,chrome,0,0,side*.108);
    for(const dz of [-.049,0,.049])mesh(wheel,'Circumferential tread',treadGeo,trim,0,0,dz);
    bar(wheel,'Axle cap',[0,0,side*.108],[0,0,side*.132],.063,chrome);
    for(let i=0;i<6;i++){
        const a=i*Math.PI/3,bx=.099*Math.cos(a),by=.099*Math.sin(a);
        bar(wheel,'Lug nut',[bx,by,side*.105],[bx,by,side*.127],.018,chrome);
    }
    box(truck,'Wheel splash flap',x-.37,.35,z,.035,.43,.28,rubber);
}

const load=group(scene,'Tracked pallet and refrigerator',-3.5+originOffset,.92,1.62);
for(const x of [-.53,0,.53])box(load,'Pallet skid',x,.06,0,.16,.12,1.35,kraft);
for(let i=0;i<5;i++)box(load,'Pallet slat',0,.145,-.54+i*.27,1.46,.07,.22,tape);
const unit=group(load,'Unbranded French door refrigerator',0,.18,0);
panel(unit,'Insulated cabinet',0,1.06,-.52,1.12,2.08,.91,slate);
// Right side skin has a real shallow concavity with continuous surface normals.
const skin=new T.PlaneGeometry(.92,2,40,70);
skin.rotateY(Math.PI/2);
const p=skin.attributes.position;
const dentDelta=new Float32Array(p.count*3);
for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=p.getZ(i);
    const d=Math.exp(-(((y-.27)/.105)**2+((z-.19+(y-.27)*.65)/.19)**2));
    p.setX(i,.58);
    dentDelta[i*3]=-.019*d;
}
function deformableSurface(geometry,delta){
    const deformed=geometry.clone(),positions=deformed.attributes.position;
    for(let i=0;i<delta.length;i++)positions.array[i]+=delta[i];
    deformed.computeVertexNormals();
    const normals=geometry.attributes.normal.array;
    const normalDelta=deformed.attributes.normal.array.map((n,i)=>n-normals[i]);
    geometry.morphTargetsRelative=true;
    geometry.morphAttributes.position=[new T.BufferAttribute(delta,3)];
    geometry.morphAttributes.normal=[new T.BufferAttribute(normalDelta,3)];
    deformed.dispose();
}
deformableSurface(skin,dentDelta);
const sideSkin=mesh(unit,'Transit dent on right side',skin,steel,0,1.06,-.045);
for(const x of [-.287,.287]){
    const door=panel(unit,'French door',x,1.38,.425,.56,1.38,.09,steel);
    // Slight crown in a stamped steel face rolls the softbox reflection across its width.
    const {normal,position}=door.geometry.attributes;
    for(let i=0;i<normal.count;i++){
        if(normal.getZ(i)<.95)continue;
        const n=new T.Vector3(position.getX(i)*.30,position.getY(i)*.033,1).normalize();
        normal.setXYZ(i,n.x,n.y,n.z);
    }
    const hx=Math.sign(x)*.09;
    bar(unit,'Door pull',[hx,.98,.62],[hx,1.71,.62],.027,chrome);
    for(const y of [.99,1.7])bar(unit,'Handle mount',[hx,y,.54],[hx,y,.62],.023,trim);
}
panel(unit,'Freezer drawer',0,.345,.425,1.13,.61,.09,steel);
const smoked=paint(0x19262b,.43,.16);
panel(unit,'Inset dispenser surround',-.305,1.41,.517,.315,.438,.014,trim);
panel(unit,'Recessed dispenser well',-.305,1.398,.545,.265,.334,.007,smoked);
box(unit,'Dispenser spout',-.30,1.501,.568,.043,.081,.046,chrome);
box(unit,'Drip tray',-.305,1.243,.568,.249,.018,.059,steel);
for(let i=0;i<7;i++)box(unit,'Drip tray slot',-.395+i*.03,1.254,.575,.012,.004,.032,rubber);
for(const x of [-.47,.47])box(unit,'Hinge cover',x,2.087,.32,.146,.055,.24,trim);
bar(unit,'Freezer pull',[-.41,.51,.61],[.41,.51,.61],.027,chrome);
for(const x of [-.4,.4])bar(unit,'Drawer mount',[x,.51,.54],[x,.51,.61],.023,trim);
box(unit,'Toe grille',0,.045,.53,1.01,.08,.04,rubber);
for(let j=0;j<3;j++)box(unit,'Kickplate louvre',0,.025+.021*j,.556,.94,.008,.01,trim);
const packing=group(load,'Opened shipping carton',0,.18,0);
box(packing,'Rear carton wall',0,1.1,-.65,1.34,2.2,.045,kraft);
box(packing,'Left carton wall',-.65,1.1,0,.045,2.2,1.32,kraft);
const lid=group(packing,'Carton lid hinge',-.65,2.2,0);
box(lid,'Carton lid',.66,0,0,1.32,.04,1.32,kraft);
box(lid,'Top packing tape',.66,.023,0,.078,.008,1.32,tape);
box(packing,'Torn front lip',0,.19,.67,1.34,.38,.04,kraft);
const openBoxLabel=group(packing,'Open box classification');
sign(openBoxLabel,'OPEN BOX',0,.2,.696,.025,trim);
const frontCover=group(packing,'Front carton flap',-.65,.34,.676);
box(frontCover,'Front shipping panel',.65,.91,0,1.3,1.82,.035,kraft);
box(frontCover,'Packing seam',.65,.91,.022,.075,1.82,.012,tape);
box(frontCover,'Freight label stock',.95,1.37,.025,.30,.39,.006,white);
for(let i=0;i<13;i++)box(frontCover,'Shipment barcode',.831+i*.019,1.32,.030,.006+(i%3)*.003,.12,.002,trim);
for(const [y,w] of [[1.50,.19],[1.46,.14],[1.42,.22]])box(frontCover,'Waybill print',.82+w/2,y,.030,w,.011,.002,trim);
for(const x of [.19,.285]){
    box(frontCover,'Upright handling mark',x,.32,.025,.014,.15,.005,trim);
    for(const s of [-1,1])box(frontCover,'This side up arrow',x+s*.019,.366,.025,.012,.062,.005,trim).rotation.z=s*.68;
}
const rightCover=group(packing,'Side carton flap',.642,.005,0);
const cardboard=new T.PlaneGeometry(1.32,2.17,40,56);cardboard.rotateY(Math.PI/2);
const crushed=new Float32Array(cardboard.attributes.position.count*3);
for(let i=0;i<cardboard.attributes.position.count;i++){
    const y=cardboard.attributes.position.getY(i)-.24,z=cardboard.attributes.position.getZ(i)-.15;
    crushed[i*3]=-.067*Math.exp(-((y/.18)**2+((z+y*.5)/.23)**2));
}
deformableSurface(cardboard,crushed);
const boxSkin=mesh(rightCover,'Carton crush at guard contact',cardboard,kraft,0,1.085,0);
// The end of this fixed guard meets the moving package at the same height as the dent.
box(retailCampus,'Unloading guard upright',-2.49,1.69,.15,.14,1.54,.15,orange);
box(retailCampus,'Unloading guard end',-2.64,2.43,.15,.30,.15,.15,tape);
box(retailCampus,'Rubber impact nose',-2.804,2.43,.15,.057,.123,.14,rubber);
// Forks slide between the pallet runners. The jack withdraws after unloading.
const jack=group(load,'Receiving pallet jack');
for(const x of [-.265,.265])box(jack,'Fork blade',x,.07,0,.145,.07,1.33,orange);
box(jack,'Pump housing',0,.14,-.76,.66,.23,.25,orange);
bar(jack,'Jack drawbar',[0,.18,-.8],[0,.87,-1.13],.036,trim);
bar(jack,'Jack grip',[-.17,.87,-1.13],[.17,.87,-1.13],.045,rubber);
const tag=group(unit,'Inspection tag',.31,1.71,.57);
box(tag,'Tag backing',0,0,0,.32,.22,.018,tape);
for(let i=0;i<9;i++)box(tag,'Serial barcode',-.105+i*.026,0,.013,i%3===0?.019:.01,.102,.006,trim);
const pass=group(bench,'All function checks passed');
box(pass,'Pass screen',0,1.2,.08,.72,.33,.018,storeBlue);
sign(pass,'PASS',0,1.2,.094,.025,mint);
const testBoard=group(scene,'Refrigerator test results',5.08,2.81,-2.04);
box(testBoard,'Test board frame',0,0,0,2.57,1.28,.12,trim);
sign(testBoard,'FUNCTION TEST',0,.44,.07,.029,white);
const checks=['POWER','CONTROLS','COOLING'].map((name,i)=>{
    const y=.16-i*.265;
    sign(testBoard,name,-.39,y,.072,.032,white);
    const result=group(testBoard,name+' confirmed',.83,y,.075);
    sign(result,'OK',0,0,0,.034,mint);
    return {result,completedAt:25+i*1.2};
});
const passAt=checks.at(-1).completedAt+.65;
const originalMark=paint(0xffffff,0,.78);
function brandPlate(parent,x,y,z,width){
    const plane=new T.PlaneGeometry(width,width*100/605);
    const uv=plane.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
    mesh(parent,'Original Appliances 4 Less logo',plane,originalMark,x,y,z);
}
// Both trailer curtains open at the docks; the same pallet rides inside the closed rig.
const pickup=-3.5+originOffset, receiving=3.45, lane=1.62;
const semi=group(scene,'Direct freight articulated truck',pickup+13.52,0,lane);
const graphite=paint(0x30343e,.53,.36),ivoryCab=paint(0xe1d9cd,.48,.3);
box(semi,'Trailer loading bed',-1.52,.82,0,8.4,.20,2.08,graphite);
box(semi,'Insulated trailer roof',-1.52,3.65,0,8.4,.12,2.12,white);
for(const x of [-5.67,2.63])box(semi,'Trailer bulkhead',x,2.24,0,.10,2.72,2.08,graphite);
const curtains=[-1,1].map(side=>{
    const shutter=group(semi,'Retracting freight curtain',-1.52,3.59,side*1.048);
    const cloth=new T.PlaneGeometry(8.26,2.65,96,12);
    const p=cloth.attributes.position;
    for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),sag=Math.max(0,1-(y/1.325)**2);
        p.setZ(i,.014+sag*(.015*Math.cos(x*8.1+y*.29)+.007*Math.cos(x*15.7-y*.54)));
    }
    cloth.computeVertexNormals();
    mesh(shutter,'Tensioned curtain fabric',cloth,graphite,0,-1.33,0).rotation.y=side===1?0:Math.PI;
    for(let i=0;i<11;i++)box(shutter,'Curtain buckle',-3.91+i*.78,-2.49,side*.031,.044,.16,.035,chrome);
    for(const y of [-.08,-2.63])box(shutter,'Curtain rail',0,y,side*.028,8.29,.047,.032,chrome);
    if(side===1)brandPlate(shutter,0,-1.3,.04,3.85);
    return shutter;
});
for(const s of [-1,1]){
    for(let i=0;i<13;i++)box(semi,'Reflective trailer tape',-5.39+i*.64,.849,s*1.052,.31,.047,.014,i%2?white:orange);
    bar(semi,'Landing gear post',[-2.95,.40,s*.66],[-2.95,.78,s*.66],.069,trim);
    box(semi,'Landing shoe',-2.95,.36,s*.66,.32,.06,.23,slate);
    bar(semi,'Polished fuel tank',[3.17,.61,s*.71],[4.03,.61,s*.71],.25,chrome);
    for(const x of [3.31,3.86])bar(semi,'Tank retaining band',[x,.61,s*.71],[x+.04,.61,s*.71],.259,trim);
    for(const x of [-4.03,2.59])box(semi,'Flexible mud flap',x-.47,.375,s*.9,.045,.57,.41,rubber);
}
box(semi,'Tractor chassis',3.62,.65,0,3.96,.31,1.7,trim);
const cabOutline=new T.Shape();
cabOutline.moveTo(2.78,.87);cabOutline.lineTo(2.78,3.08);cabOutline.quadraticCurveTo(3.51,3.1,3.97,2.71);
cabOutline.lineTo(4.31,2.48);cabOutline.lineTo(4.82,1.75);cabOutline.lineTo(5.58,1.55);
cabOutline.quadraticCurveTo(5.73,1.48,5.73,1.18);cabOutline.lineTo(5.73,.87);cabOutline.closePath();
mesh(semi,'Sculpted long-haul cab',new T.ExtrudeGeometry(cabOutline,{depth:1.76,bevelThickness:.075,bevelSize:.055,bevelSegments:4}),ivoryCab,0,0,-.88);
const sideGlass=new T.Shape();sideGlass.moveTo(3.89,1.84);sideGlass.lineTo(3.89,2.43);sideGlass.lineTo(4.27,2.40);
sideGlass.lineTo(4.67,1.84);sideGlass.closePath();
for(const s of [-1,1]){
    const window=mesh(semi,'Driver glazing',new T.ShapeGeometry(sideGlass),smoked,0,0,s*.966);
    if(s<0)window.geometry.scale(1,1,-1).setIndex([...window.geometry.index.array].reverse());
    for(const [a,b] of [[[3.81,2.45],[3.81,1.12]],[[3.81,1.12],[4.51,1.12]],[[4.51,1.12],[4.70,1.76]]])
        bar(semi,'Pressed door seam',[...a,s*.964],[...b,s*.964],.012,anodized);
    for(let i=0;i<5;i++)box(semi,'Sleeper louvre',3.16+i*.059,2.03,s*.985,.021,.157,.02,trim);
    box(semi,'Door sill',4.14,1.65,s*.964,.84,.035,.02,chrome);
    box(semi,'Sleeper vent',3.28,2.03,s*.963,.34,.21,.028,glass);
    box(semi,'Driver handle',3.92,1.62,s*.985,.13,.045,.034,trim);
    bar(semi,'Mirror arm',[4.48,1.79,s*.93],[4.45,1.94,s*1.14],.024,chrome);
    panel(semi,'Mirror head',4.45,1.99,s*1.14,.10,.23,.06,trim);
    box(semi,'Fairing and step',3.75,.70,s*.76,1.91,.32,.43,ivoryCab);
    box(semi,'Step tread',4.18,.89,s*.93,.71,.035,.23,trim);
}
const shield=box(semi,'Windshield',4.613,2.13,0,.035,.72,1.65,glass);shield.rotation.z=.62;
for(const s of [-1,1])bar(semi,'Windshield wiper',[4.80,1.92,s*.69],[4.62,2.13,s*.21],.015,trim);
box(semi,'Front bumper',5.77,.74,0,.18,.23,1.84,chrome);
for(const s of [-1,1])box(semi,'Running light',5.72,1.12,s*.71,.05,.16,.24,lamp);
for(const y of [1.03,1.14,1.25,1.36])box(semi,'Radiator trim',5.74,y,0,.05,.034,.95,chrome);
const semiHubs=[];
for(const x of [-5,-4.04,1.64,2.60,5.13])for(const s of [-1,1]){
    const wheel=mesh(semi,'Highway tire',tireGeo,rubber,x,.49,s*.93);
    wheel.scale.setScalar(1.45);
    const hub=group(semi,'Rotating lug assembly',x,.49,s*1.133);
    semiHubs.push(hub);
    for(let i=0;i<6;i++)box(hub,'Wheel lug',.158*Math.cos(i*Math.PI/3),.158*Math.sin(i*Math.PI/3),0,.042,.042,.027,chrome);
    bar(semi,'Highway wheel rim',[x,.49,s*.99],[x,.49,s*1.115],.248,slate);
    mesh(semi,'Rim ring',alloyRing,chrome,x,.49,s*1.12).scale.setScalar(1.32);
}
const showroom=group(scene,'Appliances 4 Less showroom',12.09,.92,-.45);
const timber=paint(0xc0966e,.03,.63);
const limestone=paint(0xc9c4b6,.02,.8);
box(showroom,'Gallery foundation',0,-.55,-2.06,11.4,.74,6.3,slate);
box(showroom,'Sales floor',0,-.09,-2.06,11.4,.18,6.3,limestone);
for(let i=0;i<5;i++)box(showroom,'Floor expansion joint',-3.8+i*1.9,.001,-2.06,.012,.003,6.29,slate);
box(scene,'Transfer aisle',5.08,.88,.74,3.45,.08,1.42,slate);
box(showroom,'Gallery wall',0,2.16,-5.08,11.4,4.32,.21,white);
box(showroom,'Gallery ceiling',0,4.41,-3.78,11.55,.17,2.79,limestone);
box(showroom,'Roof edge trim',0,4.43,-2.37,11.60,.16,.075,anodized);
box(showroom,'Stone fascia',0,-.49,1.085,11.4,.60,.046,limestone);
box(showroom,'Floor shadow gap',0,-.166,1.106,11.4,.052,.023,anodized);
// Two fitted wall bays give the gallery depth around the freestanding sale unit.
for(const x of [-3.05,3.15]){
    box(showroom,'Display alcove backing',x,1.34,-4.86,2.72,2.48,.16,timber);
    box(showroom,'Alcove hood',x,2.60,-4.62,2.88,.14,.73,anodized);
    box(showroom,'Under-cabinet diffuser',x,2.52,-4.30,2.64,.028,.056,warmStrip);
    for(const dx of [-1.38,1.38])box(showroom,'Display bay stile',x+dx,1.33,-4.62,.082,2.56,.68,anodized);
}
box(showroom,'Service console',-3.04,.52,-4.39,2.58,.95,.71,storeBlue);
box(showroom,'Honed stone counter',-3.04,1.025,-4.36,2.68,.075,.81,limestone);
for(const x of [-3.88,-3.04,-2.20])box(showroom,'Cabinet face',x,.53,-4.014,.807,.85,.029,anodized);
box(showroom,'Gallery perimeter reveal',0,.105,-4.91,11.05,.14,.06,anodized);
box(showroom,'Fascia',0,3.7,-4.92,11.44,.95,.14,storeBlue);
brandPlate(showroom,0,3.72,-4.83,5.25);
sign(showroom,'SHOWROOM',0,2.85,-4.95,.051,trim);
for(const side of [-1,1]){
    for(let i=0;i<7;i++)box(showroom,'Oak acoustic fin',side*(4.52+i*.17),1.62,-4.91,.09,3.24,.16,timber);
    box(showroom,'Lighting rail',side*3.8,3.46,-3.5,2.66,.085,.2,trim);
    box(showroom,'Diffuser',side*3.8,3.41,-3.5,2.51,.025,.15,lamp);
    for(const dx of [-.94,.94])box(showroom,'Rail bracket',side*3.8+dx,3.46,-4.18,.046,.055,1.38,trim);
}
// A second display bay and a glazed end wall give the room a visible walking aisle.
box(showroom,'Laundry display riser',3.18,.065,-3.78,2.65,.13,1.37,timber);
for(const x of [2.6,3.74]){
    panel(showroom,'Laundry display cabinet',x,.83,-4.22,1.02,1.38,.81,white);
    box(showroom,'Control fascia',x,1.35,-3.36,.91,.15,.05,trim);
    bar(showroom,'Cycle selector',[x-.22,1.35,-3.33],[x-.22,1.35,-3.29],.056,chrome);
    box(showroom,'Cycle display',x+.22,1.35,-3.328,.19,.063,.014,smoked);
    const ring=new T.TorusGeometry(.305,.042,10,40);
    mesh(showroom,'Laundry door bezel',ring,chrome,x,.78,-3.34);
    bar(showroom,'Laundry door glass',[x,.78,-3.39],[x,.78,-3.35],.28,glass);
    mesh(showroom,'Porthole inner seal',new T.TorusGeometry(.249,.014,8,36),rubber,x,.78,-3.33);
}
// Curved, folded foliage catches the display lighting along its central veins.
const planter=paint(0xb5aa95,0,.72),foliage=paint(0x506745,.03,.53);
const blade=new T.PlaneGeometry(1,1,2,9),bp=blade.attributes.position;
for(let i=0;i<bp.count;i++){
    const u=bp.getY(i)+.5,v=bp.getX(i)*2;
    bp.setXYZ(i,v*(.005+.089*Math.sin(Math.PI*u)**.74),.97*u-.25*u**3,.44*u*u-.037*Math.abs(v)*Math.sin(u*Math.PI));
}
blade.computeVertexNormals();foliage.side=T.DoubleSide;
const potShape=[[.01,0],[.24,.012],[.33,.55],[.33,.60],[.30,.61],[.30,.56],[.02,.55]];
const pot=new T.LatheGeometry(potShape.map(([r,y])=>new T.Vector2(r,y)),32);
for(const [x,z,size] of [[-4.85,-2.64,1.15],[4.89,-1.93,1]]){
    const plant=group(showroom,'Gallery planter',x,0,z);plant.scale.setScalar(size);
    mesh(plant,'Ceramic planter',pot,planter,0,0,0);
    for(let i=0;i<19;i++){
        const leaf=mesh(plant,'Gallery foliage',blade,foliage,0,.55,0);
        leaf.rotation.order='YXZ';leaf.rotation.y=i*2.39996;leaf.rotation.x=(i%5)*.14;
        leaf.scale.setScalar(.73+(i%7)*.094);
    }
}
for(const z of [-4.85,-3.35,-1.85,-.35])box(showroom,'Window mullion',5.65,1.7,z,.08,3.4,.07,trim);
for(const z of [-4.1,-2.6,-1.1])box(showroom,'End wall glazing',5.65,1.7,z,.025,3.38,1.47,shopWindow);
box(showroom,'Display platform',-.84,.069,-.66,2.04,.138,1.83,trim);
const priceTag=group(showroom,'Cosmetic dent showroom ticket',1.07,1.47,-.57);
box(priceTag,'Ticket stand',0,-.78,-.04,.055,1.4,.055,chrome);
box(priceTag,'Stand foot',0,-1.435,-.04,.68,.07,.44,trim);
box(priceTag,'Showroom ticket',0,.13,0,2.17,1.66,.06,storeBlue);
sign(priceTag,'THIS UNIT',0,.75,.038,.024,white);
sign(priceTag,'PASS',0,.32,.04,.098,white);
sign(priceTag,'FUNCTION TESTED',0,-.12,.04,.023,white);
sign(priceTag,'COSMETIC DENT',0,-.47,.04,.024,tape);
const warranty=group(priceTag,'One year manufacturer warranty plaque',0,-.84,0);
box(warranty,'Coverage placard',0,0,0,2.17,.25,.06,trim);
sign(warranty,'1 YR FACTORY WARRANTY',0,0,.038,.018,white);
const cable=group(scene,'Power test connection',3.7,1.2,-.6);
bar(cable,'Power lead',[0,0,0],[.48,-.15,-.26],.025,rubber);
bar(cable,'Power lead',[.48,-.15,-.26],[1.31,.67,-.28],.025,rubber);

// The same serialized unit moves from the receiving bay to the truck to inspection.
const tracks=[];
function key(node,path,times,values){tracks.push({node,path,times,values});}
// Only the unboxed unit moves onto the sales floor. Its original carton and pallet stay at intake.
const transferBay=group(scene,'Showroom handling equipment',receiving,.92,-.45);
const dolly=group(transferBay,'Showroom transfer dolly');
for(const z of [-.32,.32]){
    box(dolly,'Low lifting toe',-.02,-.018,z,1.06,.034,.115,chrome);
    bar(dolly,'Upright handle',[-.62,-.03,z],[-.72,1.28,z],.034,orange);
    bar(dolly,'Dolly wheel',[-.68,-.066,z-.055],[-.68,-.066,z+.055],.107,rubber);
}
bar(dolly,'Push grip',[-.72,1.28,-.32],[-.72,1.28,.32],.048,rubber);
const transferTimes=[29.8,30.15,31.1,31.5,33.15,33.55,34.35,34.7];
const transferPath=[[0,.18,0],[0,.22,0],[0,.22,1.13],[.7,.22,1.13],
    [7.15,.22,1.13],[7.8,.22,1.13],[7.8,.22,-.66],[7.8,.138,-.66]];
key(unit,'translation',[0,...transferTimes,39],[[0,.18,0],...transferPath,transferPath.at(-1)]);
key(dolly,'translation',[0,28.45,...transferTimes,35.7,39],
    [[-1.84,.18,.12],[-1.84,.18,.12],...transferPath,[6.52,.138,-.66],[5.7,.138,.35]]);
const haulTimes=Array.from({length:17},(_,i)=>16+i/4);
const haulX=haulTimes.map(t=>T.MathUtils.lerp(pickup,receiving,T.MathUtils.smootherstep(t,16,20)));
const ride=haulX.map(x=>[x,.92,lane]);
key(load,'translation',[-5,-3,-1,0,2.8,4.32,4.6,4.78,5.15,6.2,11.4,14.4,...haulTimes,20.95,22.85,39],
    [[pickup-9,.92,lane],[pickup-4,.92,lane],[pickup-.5,.92,lane],[pickup,.92,lane],[pickup,.92,lane],[pickup-.08,.92,.29],[pickup+.11,.92,.02],[pickup+.04,.94,.07],
    [pickup,.92,.05],[pickup,.92,-.45],[pickup,.92,-.45],[pickup,.92,lane],...ride,
    [receiving,.92,lane],[receiving,.92,-.45],[receiving,.92,-.45]]);
const freightTimes=[0,8,9,10.8,11.3,...haulTimes,23.4,24.2,25.9,27.4,39];
const freightX=[pickup+12,pickup+12,pickup+9.5,pickup+.58,pickup,...haulX,receiving,receiving+2,receiving+12,receiving+23,receiving+23];
key(semi,'translation',freightTimes,freightX.map(x=>[x+1.52,0,lane]));
for(const curtain of curtains){
    key(curtain,'scale',[0,10.4,11.38,14.45,15.8,20,20.9,22.9,23.4,39],
        [1,1,.035,.035,1,1,.035,.035,1,1].map(y=>[1,y,1]));
}
const inboundTimes=[-5,-3,-1,0,6.25,7.05,8.4,10,39];
const inboundX=[pickup-9,pickup-4,pickup-.5,pickup,pickup,pickup-1,pickup-7,pickup-16,pickup-16];
key(truck,'translation',inboundTimes,inboundX.map(x=>[x,0,lane]));
function spinWheels(parts,times,positions,radius){
    const wheelTimes=[times[0]],rotations=[[0,0,0,1]];
    for(let i=1;i<positions.length;i++){
        const distance=positions[i]-positions[i-1], steps=Math.max(1,Math.ceil(Math.abs(distance)/radius));
        for(let k=1;k<=steps;k++){
            const angle=-(positions[i-1]+distance*k/steps-positions[0])/radius;
            wheelTimes.push(T.MathUtils.lerp(times[i-1],times[i],k/steps));
            rotations.push([0,0,Math.sin(angle/2),Math.cos(angle/2)]);
        }
    }
    for(const wheel of parts)key(wheel,'rotation',wheelTimes,rotations);
}
spinWheels(wheels,inboundTimes,inboundX,.34);
spinWheels(semiHubs,freightTimes,freightX,.49);
for(const body of [unit,packing]){
    const impactTimes=[0,4.32,4.52,4.64,4.86,5.14,5.36,39];
    key(body,'rotation',impactTimes,[0,0,-.028,-.053,.029,-.008,0,0].map(a=>[0,0,Math.sin(a/2),Math.cos(a/2)]));
}
for(const surface of [sideSkin,boxSkin])key(surface,'weights',[0,4.46,4.60,27],[[0],[0],[1],[1]]);
key(jack,'translation',[0,6.2,7.4,10.3,11.4,22.85,24,39],
    [[0,0,0],[0,0,0],[0,0,-1.26],[0,0,-1.26],[0,0,0],[0,0,0],[0,0,-1.26],[0,0,-1.26]]);
function swing(node,axis,radians){
    const rotation=new T.Quaternion().setFromAxisAngle(axis,radians).toArray();
    key(node,'rotation',[0,6.4,7.8,27],[[0,0,0,1],[0,0,0,1],rotation,rotation]);
    key(node,'scale',[0,7.85,8.4,27],[[1,1,1],[1,1,1],[.0001,.0001,.0001],[.0001,.0001,.0001]]);
}
swing(frontCover,new T.Vector3(0,1,0),-1.9);
swing(rightCover,new T.Vector3(0,0,1),-1.24);
swing(lid,new T.Vector3(0,0,1),2.48);
openBoxLabel.scale.setScalar(.0001);
key(openBoxLabel,'scale',[0,8.3,8.6,27],[[.0001,.0001,.0001],[.0001,.0001,.0001],[1,1,1],[1,1,1]]);
key(packing,'translation',[0,22.85,23.5,27],[[0,.18,0],[0,.18,0],[-1.05,.18,-.48],[-1.05,.18,-.48]]);
for(const [node,start] of [...checks.map(c=>[c.result,c.completedAt]),[pass,passAt],[warranty,34.7],[priceTag,34.85]]){
    node.scale.setScalar(0);
    key(node,'scale',[0,start,start+.18,39],[[0,0,0],[0,0,0],[1,1,1],[1,1,1]]);
}
cable.scale.setScalar(0);
key(cable,'scale',[0,23.5,23.85,29.45,29.8,39],[[0,0,0],[0,0,0],[1,1,1],[1,1,1],[0,0,0],[0,0,0]]);

// Pack standard glTF 2.0 indexed triangle meshes and animation buffers into a single binary.
const doc={asset:{version:'2.0',generator:'Three.js • Appliances 4 Less supply flow'},scene:0,scenes:[{nodes:[0]}],
    nodes:[],meshes:[],materials:[],bufferViews:[],accessors:[],buffers:[],animations:[]};
const chunks=[], nodes=new Map(), geometries=new Map(), materials=new Map(), meshes=new Map(); let offset=0;
// Tileable surface finishes, embedded as PNGs so the downloaded model is self-contained.
function pngChunk(name, data){
    const type=Buffer.from(name), bytes=Buffer.alloc(data.length+12);
    bytes.writeUInt32BE(data.length);type.copy(bytes,4);data.copy(bytes,8);
    let crc=0xffffffff;
    for(const value of bytes.subarray(4,-4)){
        crc^=value;
        for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    bytes.writeUInt32BE((crc^0xffffffff)>>>0,bytes.length-4);return bytes;
}
doc.images=[];doc.textures=[];doc.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];
function finish(name,pixel){
    const size=128,raw=Buffer.alloc(size*(1+3*size)),header=Buffer.alloc(13);
    header.writeUInt32BE(size);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
    let seed=2026;
    const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let y=0;y<size;y++){
        const grain=noise();
        for(let x=0;x<size;x++){
            const rgb=pixel(grain,noise(),x,y);
            raw.set(rgb.map(Math.round),y*(size*3+1)+1+x*3);
        }
    }
    const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),pngChunk('IHDR',header),pngChunk('IDAT',deflateSync(raw)),pngChunk('IEND',Buffer.alloc(0))]);
    const view=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:png.length})-1;
    const pad=(4-png.length%4)%4;chunks.push(png,Buffer.alloc(pad));offset+=png.length+pad;
    const source=doc.images.push({name,mimeType:'image/png',bufferView:view})-1;
    return {index:doc.textures.push({sampler:0,source})-1};
}
const brush=finish('Satin steel micrograin',(row,n)=>[255,204+row*35+n*12,255]);
const markBytes=readFileSync(new URL('appliances-4-less-original.png',import.meta.url));
const markView=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:markBytes.length})-1;
const markPad=(4-markBytes.length%4)%4;chunks.push(markBytes,Buffer.alloc(markPad));offset+=markBytes.length+markPad;
const markImage=doc.images.push({name:'Original store artwork',mimeType:'image/png',bufferView:markView})-1;
const markTexture={index:doc.textures.push({sampler:0,source:markImage})-1};
const paper=finish('Kraft paper fibres',(row,n)=>{const v=213+row*11+n*30;return [v,v,v];});
const pavement=finish('Fine road aggregate',(_row,n)=>{const v=177+n*78;return [v,v,v];});
const oak=finish('Quarter-sawn oak',(_row,n,x,y)=>{
    const grain=Math.sin(x*.91+Math.sin(y*Math.PI/64)*.8+Math.sin(x*Math.PI/16)*1.1);
    const r=231+grain*12+n*8;return [r,r*.964,r*.912];
});
const terrazzo=finish('Honed gallery limestone',(_row,n)=>{const v=234+n*17-(n>.972?25:0);return [v,v*.99,v*.976];});
const brick=finish('Running bond warehouse masonry',(_row,n,x,y)=>{
    const course=Math.floor(y/4),joint=(x+(course%2)*6)%12;
    if(y%4===0||joint===0)return [181+n*13,184+n*13,181+n*13];
    const patina=Math.sin(course*3+Math.floor((x+(course%2)*6)/12)*9)*12;
    return [213+n*20+patina,195+n*21+patina,180+n*19+patina];
});
function accessor(data,type,extents=false){
    const bytes=Buffer.from(data.buffer,data.byteOffset,data.byteLength), pad=(4-bytes.length%4)%4;
    const view=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length})-1;
    chunks.push(bytes,Buffer.alloc(pad));offset+=bytes.length+pad;
    const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[type], item={bufferView:view,componentType:data instanceof Float32Array?5126:data instanceof Uint32Array?5125:5123,count:data.length/width,type};
    if(extents){
        item.min=Array(width).fill(Infinity);item.max=Array(width).fill(-Infinity);
        data.forEach((v,i)=>{const k=i%width;item.min[k]=Math.min(item.min[k],v);item.max[k]=Math.max(item.max[k],v);});
    }
    return doc.accessors.push(item)-1;
}
// Set the repeat distance in model units so large slabs never stretch a single tile.
const tileSize=new Map([[asphalt,1.6],[timber,.85],[limestone,1.2],[masonry,4.3]]);
const tiledBoxes=new Map();
function surfaceGeometry(obj){
    const tile=tileSize.get(obj.material);
    if(!tile||obj.geometry!==cube)return obj.geometry;
    const {x,y,z}=obj.scale,key=[tile,x,y,z].join('/');
    if(tiledBoxes.has(key))return tiledBoxes.get(key);
    const g=cube.clone(),uv=g.attributes.uv,n=g.attributes.normal;
    for(let i=0;i<uv.count;i++){
        const across=Math.abs(n.getX(i))>.5?z:x,up=Math.abs(n.getY(i))>.5?z:y;
        uv.setXY(i,uv.getX(i)*across/tile,uv.getY(i)*up/tile);
    }
    tiledBoxes.set(key,g);return g;
}
function exportMesh(obj){
    const g=surfaceGeometry(obj),m=obj.material,id=g.uuid+m.uuid;
    if(meshes.has(id))return meshes.get(id);
    if(!geometries.has(g)){
        const prim={attributes:{POSITION:accessor(g.attributes.position.array,'VEC3',true),NORMAL:accessor(g.attributes.normal.array,'VEC3')}};
        if(g.attributes.uv)prim.attributes.TEXCOORD_0=accessor(g.attributes.uv.array,'VEC2');
        if(g.attributes.color)prim.attributes.COLOR_0=accessor(g.attributes.color.array,'VEC3');
        if(g.morphAttributes.position)prim.targets=[{
            POSITION:accessor(g.morphAttributes.position[0].array,'VEC3',true),
            NORMAL:accessor(g.morphAttributes.normal[0].array,'VEC3')
        }];
        if(g.index)prim.indices=accessor(g.index.array,'SCALAR');geometries.set(g,prim);
    }
    if(!materials.has(m)){
        const surface={baseColorFactor:[...m.color.toArray(),m.opacity],metallicFactor:m.metalness,roughnessFactor:m.roughness};
        if(m===steel)surface.metallicRoughnessTexture=brush;
        if(m===kraft)surface.baseColorTexture=paper;
        if(m===asphalt)surface.baseColorTexture=pavement;
        if(m===masonry)surface.baseColorTexture=brick;
        if(m===timber)surface.baseColorTexture=oak;
        if(m===limestone)surface.baseColorTexture=terrazzo;
        if(m===originalMark)surface.baseColorTexture=markTexture;
        const spec={pbrMetallicRoughness:surface,emissiveFactor:m.emissive.toArray()};
        if(m.transparent)Object.assign(spec,{alphaMode:'BLEND',doubleSided:true});
        if(m.side===T.DoubleSide)spec.doubleSided=true;
        materials.set(m,doc.materials.push(spec)-1);
    }
    const idx=doc.meshes.push({primitives:[{...geometries.get(g),material:materials.get(m)}]})-1;meshes.set(id,idx);return idx;
}
function visit(obj){
    const node={name:obj.name,translation:obj.position.toArray(),rotation:obj.quaternion.toArray(),scale:obj.scale.toArray()};
    const id=doc.nodes.push(node)-1;nodes.set(obj,id);
    if(obj.isMesh)node.mesh=exportMesh(obj);
    if(obj.children.length)node.children=obj.children.map(visit);
    return id;
}
visit(scene);
const clip={name:'Receiving to showroom',samplers:[],channels:[]};
for(const {node,path,times,values} of tracks){
    const shape=path==='rotation'?'VEC4':path==='weights'?'SCALAR':'VEC3';
    const sampler=clip.samplers.push({input:accessor(Float32Array.from(times.map(t=>t+5)),'SCALAR',true),output:accessor(Float32Array.from(values.flat()),shape),interpolation:'LINEAR'})-1;
    clip.channels.push({sampler,target:{node:nodes.get(node),path}});
}
doc.animations.push(clip);doc.buffers.push({byteLength:offset});
const json=Buffer.from(JSON.stringify(doc)), jsonPad=Buffer.alloc((4-json.length%4)%4,32);
const header=Buffer.alloc(20),binHeader=Buffer.alloc(8), jsonLength=json.length+jsonPad.length;
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+jsonLength+offset,8);header.writeUInt32LE(jsonLength,12);header.write('JSON',16);
binHeader.writeUInt32LE(offset);binHeader.write('BIN\0',4);
writeFileSync(new URL('open-box-journey.glb',import.meta.url),Buffer.concat([header,json,jsonPad,binHeader,...chunks]));

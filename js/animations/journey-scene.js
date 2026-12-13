import * as T from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';

import { JOURNEY_START, PLAZA_START, PLAZA_END } from './journey-chapters.js';
import { createPlaza } from './plaza.js';
import { createShowroom } from './showroom.js';

// A single cutout of overlapping leaf sprays, curved across each branch tip.
// Generate it once so the same leaves are visible on forward and reverse scroll.
function leafMaterial() {
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=256;
    const ctx=sheet.getContext('2d');
    let seed=12061;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
    for(let i=0;i<44;i++){
        const angle=i*2.4, r=91*Math.sqrt(random());
        const x=128+Math.cos(angle)*r, y=132+Math.sin(angle)*r*.92;
        const light=195+random()*34+(125-y)*.3;
        for(let j=0;j<21;j++){
            const a=random()*Math.PI*2, d=32*Math.sqrt(random());
            const v=Math.min(255,light+random()*44-13);
            ctx.fillStyle='rgb('+v+','+v+','+v+')';
            ctx.beginPath();
            ctx.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,4+random()*6,2.5+random()*4,a+.5,0,Math.PI*2);
            ctx.fill();
        }
    }
    const map=new T.CanvasTexture(sheet);
    map.colorSpace=T.SRGBColorSpace;
    return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.32,alphaToCoverage:true,emissive:0x16392e});
}

// Keep the retail origin unbranded. Its neutral glass facade distinguishes it from the A4L plaza.
function dressRetailEntrance(model) {
    const hall=model.getObjectByName('Big-box_appliance_superstore');
    const dock=model.getObjectByName('Regional_appliance_retail_center');
    const flap=model.getObjectByName('Front_carton_flap');
    const face=new T.PlaneGeometry();
    function artwork(width,height,draw) {
        const sheet=document.createElement('canvas');
        sheet.width=width;sheet.height=height;
        draw(sheet.getContext('2d'),width,height);
        const map=new T.CanvasTexture(sheet);
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
    }
    function panel(parent,mat,x,y,z,w,h) {
        const surface=new T.Mesh(face,mat);
        surface.position.set(x,y,z);
        surface.scale.set(w,h,1);
        parent.add(surface);
        return surface;
    }
    function lettering(text,color){
        return artwork(1024,208,(c,w,h)=>{
            c.font='bold 164px Arial';
            c.textAlign='center';c.textBaseline='middle';
            c.fillStyle=color;
            c.fillText(text,w/2,h*.52,w*.96);
        });
    }
    for(const name of ['HOME_AND_LAUNDRY','APPLIANCE_SUPERSTORE','RECEIVING']){
        model.getObjectByName(name)?.removeFromParent();
    }
    panel(hall,lettering('Appliances','#203e59'),0,3.94,1.005,4.21,.85);
    panel(dock,lettering('Receiving','#f6faff'),-4.15,3.9,-2.25,2.14,.429);
    const glass=artwork(768,512,(c,w,h)=>{
        const sky=c.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,'#152c46e6');sky.addColorStop(.4,'#6490aea6');
        sky.addColorStop(.66,'#273e5487');sky.addColorStop(1,'#172b3caa');
        c.fillStyle=sky;c.fillRect(0,0,w,h);
        c.fillStyle='#284a572a';c.fillRect(0,255,w,66);
        c.transform(1,0,-.4,1,0,0);
        c.fillStyle='#f1fcff1f';
        for(const x of [95,315,416,852])c.fillRect(x,0,x%2?64:19,h);
    });
    for(const item of [...hall.children]){
        if(!/^(Department_window|Display_glazing|Sliding_entrance_glazing)(_|$)/.test(item.name))continue;
        const {x,y,z}=item.position;
        panel(hall,glass,x,y,z+.018,item.scale.x,item.scale.y);
    }
    // Print the contents on the carton itself so the drawing folds away with the shipping panel.
    const diagram=artwork(320,576,(c,w,h)=>{
        c.lineJoin='round';c.lineCap='round';
        c.strokeStyle='#65472f';c.fillStyle=c.strokeStyle;c.lineWidth=9;
        c.strokeRect(30,36,260,478);
        c.beginPath();
        for(const [x,y,u,v] of [[160,36,160,374],[30,374,290,374],[138,143,138,276],
            [182,143,182,276],[77,405,243,405],[57,522,78,522],[242,522,263,522]]){
            c.moveTo(x,y);c.lineTo(u,v);
        }
        c.stroke();c.strokeRect(62,156,47,69);
    });
    panel(flap,diagram,.292,1.048,.022,.479,.862);

    // Ground the parked cars and keep the flatbed shadow on its own moving frame.
    const shade=artwork(128,128,c=>{
        const fade=c.createRadialGradient(64,64,14,64,64,64);
        fade.addColorStop(0,'#112032d4');fade.addColorStop(.65,'#17273d69');fade.addColorStop(1,'#1e293b00');
        c.fillStyle=fade;c.fillRect(0,0,128,128);
    });
    const delivery=model.getObjectByName('Retail_delivery_flatbed');
    panel(delivery,shade,.29,.034,0,5.36,2.95).rotation.x=-Math.PI/2;
    const metal=new T.MeshStandardMaterial({color:0xabbac5,metalness:.53,roughness:.38});
    const lamps=new T.MeshStandardMaterial({color:0xe9f1fb,roughness:.28});
    const grille=new T.MeshStandardMaterial({color:0x243446});
    const hub=new T.CylinderGeometry(.131,.131,.018,16).rotateZ(Math.PI/2);
    const strip=new T.BoxGeometry(1,1,1);
    for(const car of hall.children.filter(n=>n.name.startsWith('Parked_customer_vehicle'))){
        panel(car,shade,0,.031,0,2.05,3.4).rotation.x=-Math.PI/2;
        for(const side of [-1,1]){
            for(const z of [-.62,.68]){
                const rim=new T.Mesh(hub,metal);
                rim.position.set(.535*side,.22,z);car.add(rim);
            }
            const lamp=new T.Mesh(strip,lamps);
            lamp.position.set(side*.32,.39,1.15);lamp.scale.set(.23,.072,.045);car.add(lamp);
        }
        const bumper=new T.Mesh(strip,grille);
        bumper.position.set(0,.295,1.159);bumper.scale.set(.52,.117,.04);car.add(bumper);
    }
}

function addStreetscape(scene,model,truck) {
    const block=new T.BoxGeometry(), wood=new T.CylinderGeometry(.56,1,1,6);
    const foliage=new T.PlaneGeometry(2,2,2,2);
    const points=foliage.attributes.position;
    for(let i=0;i<points.count;i++){
        const x=points.getX(i),y=points.getY(i);
        points.setZ(i,.18*(1-x*x-y*y));
    }
    foliage.computeVertexNormals();
    const leaves=leafMaterial();
    const batches=new Map([[block,[]],[wood,[]],[foliage,[]]]);
    const pose=new T.Object3D();
    function place(shape,color,x,y,z,w,h,d,turn=0,lean=0) {
        pose.position.set(x,y,z);
        // Limit edge-on sprays along the street camera rail.
        if(shape===foliage) pose.rotation.set(-.35-.32*Math.sin(3*turn),.81*Math.sin(turn),lean,'YXZ');
        else pose.rotation.set(0,turn,lean,'YXZ');
        pose.scale.set(w,h,d);
        pose.updateMatrix();
        batches.get(shape).push([pose.matrix.clone(),new T.Color(color)]);
    }
    const box=(...args)=>place(block,...args);
    const greens=[0x286654,0x42835e,0x629952,0x90b959,0x4b895c];
    function branch(start,end,radius){
        const axis=end.clone().sub(start);
        pose.position.lerpVectors(start,end,.5);
        pose.scale.set(radius,axis.length()*1.05,radius);
        pose.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,axis.normalize());
        pose.updateMatrix();
        batches.get(wood).push([pose.matrix.clone(),new T.Color(0x594637)]);
    }
    function tree(x,z,s,phase) {
        const point=(dx,y,dz)=>new T.Vector3(x+dx*s,y*s,z+dz*s);
        const base=point(0,-.12,0), fork=point(.085*Math.cos(x),1.32,0);
        const tip=point(.17*Math.sin(x),3.36,.06);
        branch(base,fork,.105*s);
        branch(fork,tip,.071*s);
        const broad=1+.16*Math.sin(x*4);
        const shade=new T.Color(0x286555);
        const sunlight=new T.Color([0xa0cb72,0x78c693,0xb8d96d,0x83c3ab][phase%4]);
        for(let i=0;i<12;i++) {
            const a=phase+x+i*2.4, t=i/12;
            const reach=broad*(.82+.17*Math.sin(i*3.7+x))*Math.sqrt(1-Math.pow(2*t-1,4))+.08;
            const y=2.1+1.42*t+.12*Math.sin(i*2+x);
            const joint=point(Math.cos(a)*reach*.68,y-.33,Math.sin(a)*reach*.68);
            branch(fork.clone().lerp(tip,t*.82),joint,(.044-.019*t)*s);
            for(let k=-1;k<=1;k++){
                const yaw=a+k*.49;
                const end=point(Math.cos(yaw)*reach,y+.13*k,Math.sin(yaw)*reach);
                branch(joint,end,.017*s);
                for(let j=0;j<3;j++){
                    const spin=yaw+j*2.1;
                    const r=s*(.39+.083*Math.sin(4*i+j+k));
                    const tint=shade.clone().lerp(sunlight,.12+.58*t+.13*j-.12*Math.cos(spin));
                    place(foliage,tint,end.x+.37*r*Math.cos(spin),end.y+(j-1)*.42*r,
                        end.z+.37*r*Math.sin(spin),r*1.25,r*.96,r,spin,.65*Math.sin(spin));
                }
            }
        }
    }
    // Retain the original tree line positions, with lighter, layered distant crowns.
    const landscape=model.getObjectByName('Piedmont_industrial_landscape');
    for(const pine of [...(landscape?.children ?? [])]){
        if(!/^Longleaf_pine(_[0-9]+)?$/.test(pine.name))continue;
        const {x,y,z}=pine.position, h=pine.scale.y;
        for(let i=0;i<19;i++){
            const a=x+i*2.4,t=i/19,r=h*(.19-.08*t);
            place(foliage,greens[i<7?0:i<14?1:2],x+Math.cos(a)*r*.61,y+h*(.53+.43*t),
                z+Math.sin(a)*r*.61,r*1.32,r*1.43,r,a*.3,.23*Math.sin(a));
        }
        pine.removeFromParent();
    }
    tree(-40.94,.88,.86,2);
    tree(-34.15,-10.3,1.97,1);
    tree(-30.26,-10.7,1.85,3);
    for(const [i,x] of [-10,-5.57,-1.14,3.55,7.98].entries()) {
        const z=[-3.5,-3.5,-3.5,-4.7,-7.7][i], y=i<3?4:3.5;
        // Recessed bays with projecting sills, end piers and thin metal coping.
        for(const side of [-1,1]) box(0xacc2d2,x+side*2.12,(y+.57)/2,z+.08,.15,y+.57,.22);
        box(0x214368,x,y-.57,z+.11,4.22,.15,.24);
        box(0xf0f5f7,x,y+.52,z+.14,4.4,.09,.38);
        box(0xacc6d3,x,y+.04,z+.08,4.16,.036,.08);
        box(0x688295,x,.23,z+.05,4.2,.46,.12);
        for(let k=0;k<3;k++) box(0x496780,x-1.3+k*1.3,y-1.05,z+.045,.72,.055,.11);
        const top=i<3?4.72:4.22;
        place(block,0xe0eaf0,x,top+.52,z+.02,4.55,.068,.16,0,.234);
    }
    // Low-rise offices across the access road, behind the distribution buildings.
    for(const [i,x] of [-26,-18,-10,-3,5,13,22].entries()) {
        const floors=[3,5,4,6,4,5,3][i], h=floors*1.55, z=-19-(i%3)*1.6;
        box(i%2?0x9cb3ca:0xc6ced1,x,h/2,z,6.6,h,4);
        box(0xe6edf2,x,h,z,6.8,.16,4.2);
        box(0x8499ac,x+.9,h+.34,z,2,.6,1.6);
        for(let f=0;f<floors;f++) {
            box(0x365773,x,f*1.55+.88,z+2.03,6,.92,.08);
            box(0x728da3,x,f*1.55+1.2,z+2.08,6,.25,.035);
        }
        for(let k=-3;k<=3;k++) box(0xc3d0d9,x+k*.8,h/2,z+2.12,.084,h,.15);
    }
    for(const [i,x] of [-11.9,-7.95,-3.56,1.34].entries()) {
        box(0xa4adb0,x,.095,-2.82,1.78,.3,.94);
        box(0x413b30,x,.25,-2.82,1.65,.03,.83);
        tree(x,-2.82,[1.31,1.17,1.38,1.03][i],i);
        for(let k=0;k<6;k++) place(foliage,greens[k%5],x-.7+k*.28,.37,-2.57,.26,.23,.25,k);
    }
    for(let i=0;i<13;i++) tree(-26+i*3.65,-10.75,1.38+.38*Math.sin(i*7),i);
    // Storefront planters follow the piers, leaving the sliding doors and crossing clear.
    for(const x of [-40.85,-37.55,-33.74,-26.75]) {
        box(0x607487,x,.17,.54,1.08,.34,.45);
        box(0xd6dfe4,x,.34,.54,1.13,.065,.49);
        box(0x403a35,x,.375,.54,1.04,.022,.4);
        for(let i=0;i<11;i++) {
            const a=i*2.4;
            place(foliage,greens[i%5],x+.38*Math.cos(a),.54+.11*Math.cos(a),.54+.12*Math.sin(a),
                .15,.27+.12*Math.cos(a),.12,a,-.38);
        }
    }
    for(const x of [-39.3,-34.6,-28.5]) {
        box(0xa4b4c0,x,4.76,-4.8,1.66,.51,1.12);
        box(0xeff5f9,x,5.03,-4.8,1.72,.08,1.18);
        for(let i=0;i<4;i++) box(0x425970,x,4.63+i*.088,-4.23,1.38,.042,.04);
    }
    box(0x506372,-33.78,4.39,.51,15.23,.075,.15);
    box(0xe5ebef,-33.78,4.53,.51,15.23,.065,.16);
    for(let i=0;i<7;i++)box(0xafbdc7,-33.78,3.54+i*.12,.286,15.04,.012,.026);
    for(let i=0;i<7;i++){
        box(0xafb7ba,-40.325+1.45*i,.07,3.99,.89,.14,.12);
    }
    for(let k=0;k<15;k++) box(0x61798c,-40.9+k*.205,3.925,.31,.072,.88,.105);
    // Window displays echo the washer doors and steel handles in the final aisle.
    for(const x of [-40.88,-38.22,-35.56,-32.9,-27.2]){
        const z=x>-34?.11:.32;
        box(0x22374d,x,1.224,z,.708,.132,.053);
        box(0xc0ced9,x-.21,1.224,z+.039,.176,.061,.031);
        place(wood,0xdfe8ed,x+.013,1.224,z+.05,.045,.063,.045,0,Math.PI/2);
        for(let k=0;k<3;k++)box(0xa5cad7,x+.139+k*.062,1.226,z+.03,.035,.015,.017);
    }
    for(const x of [-39.55,-36.89,-34.23,-31.9,-28.2]){
        const z=x>-34?.115:.29;
        box(0x334357,x,1.49,z,.018,1.19,.054);
        box(0x334357,x,.89,z,.793,.019,.05);
        for(const d of [-.068,.068])box(0x718396,x+d,1.5,z+.05,.032,.594,.041);
    }
    // The freight lane passes a masonry corner building between the two loading bays.
    for(const [x,floors,brick] of [[-19.54,3,0x995642],[-14.76,4,0xb07755]]) {
        const h=floors*1.67+.34;
        box(brick,x,h/2,-6.95,4.72,h,6.2);
        box(0x583e35,x,h,-6.95,4.84,.18,6.35);
        box(0xf1d4ae,x,h+.12,-6.95,4.91,.09,6.42);
        box(0x756762,x+.7,h+.45,-7.6,1.6,.61,1.36);
        for(let i=0;i<3;i++){
            const center=x+1.49*(i-1);
            for(let f=0;f<floors;f++){
                const y=.9+1.67*f;
                box(0x312f34,center,y,-3.82,1.21,1.26,.1);
                box(0x426175,center,y,-3.755,1.08,1.12,.04);
                box(0xa4bec8,center,y+.4,-3.723,1.08,.29,.025);
                box(0x2f4047,center,y,-3.69,.043,1.16,.05);
                box(0x2f4047,center,y+.23,-3.69,1.12,.05,.05);
                box(0xe4c4a6,center,y-.63,-3.75,1.32,.09,.28);
            }
        }
        box(0x244750,x,1.64,-3.46,4.32,.13,.87);
        for(const offset of [-1.46,0,1.46]) tree(x+offset,-2.69,offset===0?.72:.91,floors);
    }
    // White portal and cobalt returns frame the A4L entrance without covering the logo.
    for(const x of [6.59,17.59]) {
        box(0x104a96,x,3.02,-3.24,.24,4.34,.46);
        box(0xf6fbff,x,3.02,-2.98,.16,4.34,.1);
        box(0x104a96,x,5.26,-2.45,.26,.2,6.4);
    }
    box(0x0c3775,12.09,5.28,.49,11.72,.16,.84);
    box(0xf9fbff,12.09,5.18,.87,11.72,.06,.14);
    for(const side of [-1,1]) {
        box(0x679251,side*10.8,-.065,6.37,16.4,.15,1.16);
        box(0xc3cbd0,side*10.8,.015,5.83,16.4,.09,.1);
        for(let i=0;i<73;i++) {
            const x=side*(2.92+i*.217), wave=Math.sin(i*.64+side);
            const z=6.33+.13*Math.cos(i*2.4);
            place(foliage,greens[i%3],x,.065,z,.37,.26+.075*wave,.34,i);
            place(foliage,greens[2+i%3],x,.09+.054*wave,z-.19,
                .28,.21+.053*Math.sin(i*4),.14,.6*wave,.24*wave);
        }
    }
    const material=new T.MeshStandardMaterial({roughness:.85});
    function flush(target) {
      for(const [geometry,parts] of batches) {
        // Cull entire street sections when the camera moves inside the showroom.
        const sections=new Map();
        for(const item of parts){
            const [matrix]=item;
            const key=geometry===block?0:Math.floor(matrix.elements[12]/16);
            if(!sections.has(key)) sections.set(key,[]);
            sections.get(key).push(item);
        }
        for(const items of sections.values()){
            const mesh=new T.InstancedMesh(geometry,geometry===foliage?leaves:material,items.length);
            items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
            mesh.castShadow=mesh.receiveShadow=true;
            target.add(mesh);
        }
        parts.length=0;
      }
    }
    flush(scene);
    const plaza=createPlaza(model,truck,{tree,bed(x,z){
        for(let i=0;i<14;i++){
            const spin=i*2.4;
            place(foliage,greens[i%5],x+.53*Math.cos(spin),.42,z+.18*Math.sin(spin),
                .31,.22+.13*Math.sin(spin),.22,spin,.43*Math.cos(spin));
        }
    }});
    flush(plaza.root);
    return plaza;
}

export async function loadJourneyScene({canvas,frame,marker}) {
    const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.1,110);
    const sunDirection=new T.Vector3(-.48,.86,-.35).normalize();
    // Bake the skydome once. World-space cloud sampling stays seamless as the camera orbits.
    function afternoonSky(){
        const width=1024,height=512,canvas=document.createElement('canvas');
        canvas.width=width;canvas.height=height;
        const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(width,height);
        const grid=new Float32Array(128*128);let state=894621;
        for(let i=0;i<grid.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;grid[i]=state/4294967296;}
        const lerp=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep;
        function noise(x,z){
            const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i,0,1),v=smooth(z-j,0,1);
            const a=(j&127)*128,b=((j+1)&127)*128,left=i&127,right=(i+1)&127;
            return lerp(lerp(grid[a+left],grid[a+right],u),lerp(grid[b+left],grid[b+right],u),v);
        }
        const xs=[],zs=[];
        for(let i=0;i<width;i++){
            const azimuth=((i+.5)/width-.5)*Math.PI*2;
            xs.push(Math.cos(azimuth));zs.push(Math.sin(azimuth));
        }
        for(let j=0;j<height;j++){
            const latitude=(.5-(j+.5)/height)*Math.PI,y=Math.sin(latitude),r=Math.cos(latitude);
            const elevation=Math.max(0,y),blue=Math.pow(elevation,.58);
            for(let i=0;i<width;i++){
                const x=xs[i]*r,z=zs[i]*r,alignment=x*sunDirection.x+y*sunDirection.y+z*sunDirection.z;
                const glow=Math.exp(-Math.max(0,1-alignment)*7),disc=smooth(alignment,.99979,.99996);
                const cx=x/(elevation+.17)*2.7,cz=z/(elevation+.17)*4.5;
                const vapor=.53*noise(cx,cz)+.27*noise(cx*2.1,cz*2.1)+.14*noise(cx*4.3,cz*4.3)+.06*noise(cx*9.1,cz*9.1);
                const cloud=smooth(vapor,.47,.72)*smooth(y,-.015,.14)*(.58+.28*glow);
                const light=smooth(vapor,.53,.71);
                const k=(j*width+i)*4;
                pixels.data[k]=lerp(lerp(213,91,blue)+44*glow,185+49*light+19*glow,cloud)+65*disc;
                pixels.data[k+1]=lerp(lerp(222,143,blue)+32*glow,181+32*light+12*glow,cloud)+65*disc;
                pixels.data[k+2]=lerp(lerp(234,191,blue)+12*glow,180+29*light,cloud)+67*disc;
                pixels.data[k+3]=255;
            }
        }
        ctx.putImageData(pixels,0,0);
        const texture=new T.CanvasTexture(canvas);
        texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace;
        return texture;
    }
    scene.background=afternoonSky();scene.fog=new T.FogExp2(0xdbeaf8,.018);
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
    // Large studio cards give the doors broad reflections and a narrow line across the dent.
    const studio=new T.Scene();studio.background=new T.Color(.14,.16,.19);
    function softbox(x,y,z,w,h,color,intensity){
        const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide});mat.color.multiplyScalar(intensity);
        const card=new T.Mesh(new T.PlaneGeometry(w,h),mat);
        card.position.set(x,y,z);card.lookAt(0,1,0);studio.add(card);
    }
    softbox(-5,6,5,5,4,0xf3f8ff,5);
    softbox(4,3,4,1.1,7,0xf0f8ff,6);
    softbox(5,4,-3,4,5,0xc1dfff,3);
    softbox(0,7,0,4,2,0xffffff,2);
    softbox(-3.8,-1.4,5,2.8,5,0xf5faff,3.8);
    softbox(4.1,-1.1,-5.4,1.15,5.8,0xdbe9ff,4.3);
    const pmrem=new T.PMREMGenerator(renderer);
    const lightProbe=pmrem.fromScene(studio,.035);scene.environment=lightProbe.texture;
    pmrem.dispose();studio.children.forEach(card=>{card.geometry.dispose();card.material.dispose();});
    const studioSet=new T.Group();
    scene.add(studioSet);
    const ground=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:0x273238,roughness:.91}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.465;ground.receiveShadow=true;studioSet.add(ground);
    const daylight=new T.HemisphereLight(0xe2f2ff,0xb5c9e0,1.12);
    scene.add(daylight);
    const sun=new T.DirectionalLight(0xffffff,2.55);scene.add(sun,sun.target);
    // Drive the lighting from the same timeline as the truck, including reverse scroll.
    const grades=[
        [sun.color,0xfff5e5,0xfffcf8],
        [daylight.color,0xedf6ff,0xe2f2ff],
        [daylight.groundColor,0xb9c8d4,0xb5c9e0],
        [scene.fog.color,0xe6edf4,0xdbeaf8]
    ].map(([light,a,b])=>[light,new T.Color(a),new T.Color(b)]);
    const fill=new T.DirectionalLight(0xe3eeff,1.18);fill.position.set(4,6,8);scene.add(fill);
    const galleryLight=new T.SpotLight(0xf6faff,46,12,.66,.78,2);
    galleryLight.position.set(11.1,6.2,.1);galleryLight.target.position.set(11.2,1.7,-1.4);
    scene.add(galleryLight,galleryLight.target);
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=768?1.5:2));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9});sun.shadow.camera.updateProjectionMatrix();
    const shadowSize=innerWidth<=768?1024:2048;
    sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.normalBias=.012;
    const focus=new T.Vector3(),impactPoint=new T.Vector3();
    const markerLabel=marker?.firstElementChild;
    // Camera rail uses pallet-relative offsets, so the camera and cargo share the rig's acceleration.
    // Columns: story time, lateral offset, eye target height/depth, azimuth, elevation, distance, horizontal framing.
    const shots=[
        [-5,-.39,2.45,.25,.29,.145,14,29.4],[-3,-.52,2.2,.48,.24,.165,12.2,25.8],
        [0,-.4,1.95,.72,.31,.2,9.3,18],[2.7,.2,1.98,.68,.60,.25,6.8,12],
        [4.32,.54,2.28,.20,.99,.22,4.65,6.4],[4.9,.57,2.39,.14,1.04,.19,4.25,5.6],
        [7.85,.43,2.26,-.35,1.10,.20,4.9,7.5],[9.05,.34,2.18,-.38,1.03,.23,5.1,8.0],
        [11.4,.7,1.81,.58,.29,.42,9.1,19],[14.4,.74,1.88,1.2,.17,.32,8.9,17],
        [16,1.34,1.68,1.58,.05,.15,9.8,23],
        [17.6,1.9,2.54,1.1,-.32,.33,14,33],
        [18.35,2.05,2.65,1.1,-.22,.27,14,33],
        [18.9,1.9,2.31,1.2,-.09,.19,13,31],
        [20.4,.8,1.7,1.16,.23,.27,10,20.5],[22.85,.62,1.99,-.55,.22,.35,8.6,14.5],
        [25,1.01,2.22,-1.1,.18,.18,6.8,10.3],[28.45,1.12,2.28,-1.15,.10,.17,6.55,9.4],
        [30.15,.62,2.02,-.1,.31,.21,7,10],[31.5,1.52,1.91,.58,.35,.23,7.5,13],
        [33.55,8,2.18,-1,.31,.19,9.8,19],[35.05,8.45,2.45,-2.6,.12,.17,10.1,24],
        [39,8.42,2.48,-1.83,.26,.13,8.7,14.5]
    ];
    // Monotone cubic interpolation keeps the lens moving through intermediate marks without overshoot.
    function tangent(i,col){
        if(i===0||i===shots.length-1)return 0;
        const a=shots[i-1],b=shots[i],c=shots[i+1];
        const left=(b[col]-a[col])/(b[0]-a[0]),right=(c[col]-b[col])/(c[0]-b[0]);
        return left*right>0?2*left*right/(left+right):0;
    }
    function cameraRail(t){
        let i=0;while(i<shots.length-2&&t>shots[i+1][0])i++;
        const a=shots[i],b=shots[i+1],dt=b[0]-a[0],u=T.MathUtils.clamp((t-a[0])/dt,0,1);
        const u2=u*u,u3=u2*u;
        return a.slice(1).map((v,j)=>(2*u3-3*u2+1)*v+(u3-2*u2+u)*dt*tangent(i,j+1)
            +(-2*u3+3*u2)*b[j+1]+(u3-u2)*dt*tangent(i+1,j+1));
    }
    // Batch identical opaque parts within a small area and the same moving assembly.
    // Relative matrices remain valid even for a test result that starts at zero scale.
    function instanceRepeatedParts(model,clip){
        const moving=new Set(clip.tracks.map(track=>T.PropertyBinding.parseTrackName(track.name).nodeName));
        const batches=new Map(),identity=new T.Matrix4();
        function visit(node,anchor,parentMatrix){
            node.updateMatrix();
            let relative=new T.Matrix4().multiplyMatrices(parentMatrix,node.matrix);
            if(moving.has(node.name) || node.userData.routeVehicle){anchor=node;relative=identity;}
            if(node.isMesh && !node.isInstancedMesh && node!==anchor && !node.children.length && !node.morphTargetInfluences &&
                !node.material.transparent && relative.determinant()>0){
                const x=Math.floor(relative.elements[12]/12),z=Math.floor(relative.elements[14]/12);
                const key=[anchor.id,node.geometry.id,node.material.id,x,z].join('/');
                if(!batches.has(key))batches.set(key,{anchor,items:[]});
                batches.get(key).items.push({node,relative});
            }
            for(const child of node.children)visit(child,anchor,relative);
        }
        for(const child of model.children)visit(child,model,identity);
        for(const {anchor,items} of batches.values()){
            if(items.length<4)continue;
            const first=items[0].node,instances=new T.InstancedMesh(first.geometry,first.material,items.length);
            instances.name=first.name+' instances';instances.castShadow=first.castShadow;instances.receiveShadow=true;
            items.forEach(({node,relative},i)=>{instances.setMatrixAt(i,relative);node.removeFromParent();});
            instances.computeBoundingSphere();anchor.add(instances);
        }
    }
    const url=new URL('../../assets/models/open-box-journey.glb',import.meta.url);
    let gltf;
    try { gltf=await new GLTFLoader().loadAsync(url.href); }
    catch(error){renderer.dispose();lightProbe.dispose();scene.background.dispose();throw error;}
    const {scene:model,animations}=gltf;
    // The original parking apron and asphalt both end at y = -0.005.
    const asphalt=model.getObjectByName('Freight_route_asphalt');
    if(asphalt) asphalt.position.y-=.012;
    // A single GLB material can span both buildings, the cargo and the fleet.
    // Cache local variants so a facade change never recolors other objects.
    const finishes = new Map([
        ['Retail floor',0xdde3e6], ['Superstore fascia',0xd8e1e6], ['West wing sign band',0xd8e1e6],
        ['Entrance canopy',0x33465a], ['Continuous canopy',0x33465a], ['Showroom display plinth',0x546779],
        ['Warm canopy edge',0xe7f5ff], ['Stone entrance pier',0xaebeca],
        ['Ceiling strip light',0xf7fcff], ['Facade pilaster',0x496176],
        ['Retail parking apron',0x77818a], ['Workshop back wall',0x194d8c],
        ['Bay lintel',0x073d86], ['Fascia',0x064698], ['Roof edge trim',0x133d70],
        ['Gallery wall',0xf7fbff], ['Display bay stile',0x16508e], ['Alcove hood',0x0e3c79],
        ['Oak acoustic fin',0x386ea9], ['Gallery perimeter reveal',0x154175],
        ['Service console',0x144482], ['Cabinet face',0x1c5998], ['Gallery ceiling',0xffffff],
        ['Warehouse block',0xb4c8df], ['Continuous ground',0x94acbd],
        ['Ivory cab roof',0xf6faff], ['Sculpted long-haul cab',0xf6faff],
        ['Sales floor',0xdfebf6], ['Display alcove backing',0xabc9ec],
        ['Ceramic planter',0xf8fbff], ['Trailer loading bed',0x193556]
    ]);
    const receiving=new Map([
        ['Bay lintel',0x42617e],['Workshop back wall',0x8194a2],['Wall seam',0x60768a],
        ['Sectional door slat',0xc0cbd2],['Recessed canopy',0x324c66],['Rack upright',0x4d5d6d],
        ['Stock shelf',0x63798a],['Cab body',0x456581],['Rear cabin panel',0x456581],
        ['Bronze parapet cap',0x536572],['Canopy shadow reveal',0x3a4b5b],
        ['Illuminated display wall',0x577088],['Sales hall parapet',0xcbd4da],
        ['Shopfront mullion',0x485c69],['Curtain wall frame',0x485c69],
        ['Unloading guard upright',0xc77c1c],['Unloading guard end',0xffbc4d]
    ]);
    const departure=new Set(),variants=new Map();
    for(const name of ['Regional_appliance_retail_center','Retail_delivery_flatbed']){
        model.getObjectByName(name)?.traverse(node=>departure.add(node));
    }
    model.traverse(obj=>{
        if (!obj.isMesh) return;
        obj.castShadow=!obj.material.transparent;
        obj.receiveShadow=true;
        const name=obj.name.replace(/_[0-9]+$/,'').replaceAll('_',' ');
        const tint=(departure.has(obj)?receiving.get(name):undefined) ?? finishes.get(name);
        if (tint !== undefined) {
            const key=obj.material.id+'-'+tint;
            if(!variants.has(key)){
                const mat=obj.material.clone();
                mat.color.setHex(tint);
                if(mat.emissive?.getHex()) mat.emissive.setHex(tint);
                variants.set(key,mat);
            }
            obj.material=variants.get(key);
        }
    });
    const trackedFridge=model.getObjectByName('Unbranded_French_door_refrigerator');
    if (trackedFridge) {
        // Keep the original brushed maps and isolate the finish from shared warehouse materials.
        const finishesByPart=new Map();
        for (const part of trackedFridge.children) {
            const pull=/^(Door_pull|Freezer_pull|Handle_mount|Drawer_mount)(_[0-9]+)?$/.test(part.name);
            if (!pull && !/^(French_door|Freezer_drawer)(_[0-9]+)?$/.test(part.name)) continue;
            if (!finishesByPart.has(part.material)) {
                const finish=part.material.clone();
                finish.color.setHex(pull ? 0xe6edf6 : 0xcad7e9);
                finish.roughness=pull ? .16 : .29;
                finish.metalness=pull ? .94 : .9;
                finishesByPart.set(part.material,finish);
            }
            part.material=finishesByPart.get(part.material);
        }
        // Recess the dark rubber seals behind the front edges of the doors and drawer.
        const rubber=new T.MeshStandardMaterial({color:0x243044,roughness:.88});
        const seam=new T.Mesh(new T.BoxGeometry(.014,1.37,.055),rubber);
        seam.position.set(0,1.38,.49);
        const seal=new T.Mesh(new T.BoxGeometry(1.11,.038,.055),rubber);
        seal.position.set(0,.67,.49);
        trackedFridge.add(seam,seal);
    }
    const trackedPallet=model.getObjectByName('Tracked_pallet_and_refrigerator');
    const mixer=new T.AnimationMixer(model);
    studioSet.add(model);mixer.clipAction(animations[0]).play();
    // Sample the closed curtain before copying the truck for the location shots.
    mixer.setTime(18-JOURNEY_START);
    const truck=model.getObjectByName('Direct_freight_articulated_truck').clone();
    const plaza=addStreetscape(studioSet,model,truck);
    dressRetailEntrance(model);
    mixer.setTime(38.8-JOURNEY_START);
    const storeLogo=model.getObjectByName('Original_Appliances_4_Less_logo').material.map.clone();
    storeLogo.repeat.y=-1;storeLogo.offset.y=1;storeLogo.needsUpdate=true;
    const showroom=createShowroom(trackedFridge,storeLogo);
    scene.add(showroom.root);
    instanceRepeatedParts(plaza.root,animations[0]);
    instanceRepeatedParts(model,animations[0]);
    scene.add(plaza.root);
    const plazaSun=new T.Vector3(-.54,.81,.61).normalize();
    let activeSet;
    const duration=animations[0].duration+JOURNEY_START-.001;
    let lastWidth=0,lastHeight=0;
    function draw(time,angle=0){
        const width=frame.clientWidth,height=frame.clientHeight;
        if(!width||!height)return;
        if(width!==lastWidth||height!==lastHeight){
            renderer.setSize(width,height,false);lastWidth=width;lastHeight=height;
        }
        const aspect=width/height;
        const arrival=T.MathUtils.smoothstep(time,16.7,18.15);
        for(const [light,warm,cool] of grades) light.lerpColors(warm,cool,arrival);
        const exterior=time>=PLAZA_START && time<PLAZA_END;
        const inside=time>=32.12;
        const current=inside?showroom.root:exterior?plaza.root:studioSet;
        if(activeSet!==current){
            activeSet=current;
            showroom.root.visible=inside;
            studioSet.visible=current===studioSet;
            plaza.root.visible=exterior;
            galleryLight.visible=current===studioSet;
            sun.visible=!inside;
            daylight.intensity=inside?1.69:1.12;
            fill.intensity=inside?1.36:1.18;
            camera.far=exterior?195:110;
            scene.fog.density=inside ? .009 : .018;
            const radius=exterior?29:10;
            Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:exterior?105:50});
            sun.shadow.camera.updateProjectionMatrix();
        }
        if(inside){
            showroom.draw(time,camera,aspect);
            if(marker)marker.hidden=true;
            renderer.render(scene,camera);
            return;
        }
        if(exterior) {
            scene.fog.density=.006+.004*T.MathUtils.smoothstep(time,17.15,17.85);
            const aim=plaza.draw(time,camera,aspect);
            sun.target.position.copy(aim);sun.position.copy(aim).addScaledVector(plazaSun,51);
            if(marker)marker.hidden=true;
            renderer.render(scene,camera);
            return;
        }
        camera.fov=30;
        mixer.setTime(time-JOURNEY_START);
        if(trackedPallet)trackedPallet.getWorldPosition(focus);
        else focus.set(-32.5,.92,1.62);
        const [dx,y,z,azimuth,elevation,minimum,span]=cameraRail(time);
        const x=focus.x+dx,distance=Math.max(minimum,span/aspect),heading=angle+azimuth;
        camera.position.set(x+Math.sin(heading)*distance*Math.cos(elevation),
            y+distance*Math.sin(elevation),z+Math.cos(heading)*distance*Math.cos(elevation));
        camera.aspect=aspect;camera.lookAt(x,y,z);camera.updateProjectionMatrix();
        sun.target.position.set(x,0,z);sun.position.copy(sun.target.position).addScaledVector(sunDirection,18);
        renderer.render(scene,camera);
        if(!marker)return;
        marker.hidden=true;
        if(trackedFridge && time>=4.46 && time<=9.25){
            // The carton and side panel deform at the same position relative to the cabinet.
            impactPoint.set(.59,1.33,.19);
            trackedFridge.localToWorld(impactPoint).project(camera);
            if(Math.abs(impactPoint.x)<.77 && Math.abs(impactPoint.y)<.82 && Math.abs(impactPoint.z)<1){
                marker.hidden=false;
                marker.style.left=(50+impactPoint.x*50)+'%';
                marker.style.top=(50-impactPoint.y*50)+'%';
                markerLabel.textContent=time<6.4?'Dock contact':time<7.9?'Carton opened':'Cosmetic dent';
            }
        }
    }
    return {draw,duration};
}

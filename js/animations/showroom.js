import * as T from 'three';

// A fixed ceiling grid and the high windows at the entrance act as area lights.
// Evaluate their broad highlights in world space instead of drawing a second reflected scene.
function showroomLighting(shader) {
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 point = cameraPosition - (vViewPosition * mat3(viewMatrix));
        vec3 surfaceNormal = normal * mat3(viewMatrix);
        vec3 ray = reflect(normalize(point - cameraPosition), surfaceNormal);
        float heightFactor = smoothstep(0.0, 1.65, point.y);
        float aisle = 1.0 - smoothstep(0.15, 1.75, abs(point.x));
        float lamp = 0.5 + 0.5 * cos((point.z + 1.83) * 2.575);
        float ceiling = smoothstep(3.05,3.3,point.y);
        float floorTile = (1.0-smoothstep(0.0,0.015,point.y)) * max(surfaceNormal.y,0.0);
        outgoingLight *= mix(0.51,1.02,heightFactor) + 0.085*lamp;
        outgoingLight *= mix(vec3(1.0), vec3(1.21,1.19,1.14) + lamp*0.14, ceiling);
        outgoingLight *= 1.0 + floorTile * (0.19 + 0.54 * aisle);
        vec2 ceilingHit = point.xz + ray.xz * (3.3-point.y) / max(ray.y,0.001);
        float dx = min(abs(abs(ceilingHit.x)-1.525), abs(abs(ceilingHit.x)-3.355));
        float dz = abs(mod(ceilingHit.y+3.05,2.44)-1.22);
        float strip = (1.0-smoothstep(0.05,0.72,dx)) * (1.0-smoothstep(0.15,1.02,dz));
        float glaze = 0.016 + 0.17 * metalnessFactor + 0.065 * floorTile;
        outgoingLight += vec3(1.0,0.98,0.94) * strip * smoothstep(0.08,0.35,ray.y) * glaze;
        float window = smoothstep(0.63,0.96,ray.z) * (1.0-smoothstep(0.04,0.28,abs(ray.y-0.04)));
        outgoingLight += vec3(0.81,0.92,1.0) * window * (0.4+0.6*pow(abs(cos(11.0*ray.x)),6.0)) * glaze;
        #include <opaque_fragment>
    `);
}

// Front half of the 31 ft × 230 ft unit. +Z faces the storefront.
// Stock is illustrative, independent of the live inventory and its prices.
export function createShowroom(fridge,logoMap) {
    const root=new T.Group();
    root.name='Fayetteville sales floor';
    const w=9.45, depth=35, ceiling=3.37;
    const white=0xf4f7f9,ink=0x101a24,blue=0x144b92,chrome=0xc9d3dc;
    const paint=new T.MeshStandardMaterial({roughness:.53});
    const finish=new T.MeshStandardMaterial({roughness:.3,metalness:.54});
    const polished=new T.MeshStandardMaterial({roughness:.17,metalness:.84});
    const lens=new T.MeshStandardMaterial({roughness:.12,metalness:.46});
    const lit=new T.MeshBasicMaterial({toneMapped:false});
    const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
    const drum=new T.CylinderGeometry(1,1,1,36).rotateX(Math.PI/2);
    const ring=new T.TorusGeometry(1,.052,6,36);
    const batches=new Map(),pose=new T.Object3D();
    const local=new T.Matrix4(),origin=new T.Object3D();
    function at(x,z,angle=0) {
        origin.position.set(x,0,z);
        origin.rotation.y=angle;
        origin.updateMatrix();
    }
    function part(geo,mat,color,x,y,z,sx,sy,sz,tilt=0,yaw=0) {
        pose.position.set(x,y,z);
        pose.rotation.set(tilt,yaw,0);
        pose.scale.set(sx,sy,sz);
        pose.updateMatrix();
        local.multiplyMatrices(origin.matrix,pose.matrix);
        const key=geo.id+'-'+mat.id;
        if(!batches.has(key))batches.set(key,{geo,mat,items:[]});
        batches.get(key).items.push([local.clone(),new T.Color(color)]);
    }
    const box=(color,x,y,z,a,b,c,mat=paint)=>part(cube,mat,color,x,y,z,a,b,c);
    const disc=(mat,color,x,y,z,r,d)=>part(drum,mat,color,x,y,z,r,r,d);
    const rim=(mat,color,x,y,z,r)=>part(ring,mat,color,x,y,z,r,r,r);
    const profiles=new Map();
    function cabinet(color,x,y,z,a,b,c,mat=finish){
        // Model rounded enamel corners at actual scale so narrow doors retain a small bevel.
        const key=[a,b,c].join('/');
        if(!profiles.has(key)){
            const geometry=new T.BoxGeometry(a,b,c,3,3,3);
            const {position:p,normal:n}=geometry.attributes;
            const v=new T.Vector3(),q=new T.Vector3(),r=Math.min(.022,c*.24);
            for(let i=0;i<p.count;i++){
                v.fromBufferAttribute(p,i);
                q.set(Math.sign(v.x)*(a/2-r),Math.sign(v.y)*(b/2-r),Math.sign(v.z)*(c/2-r));
                v.set(Math.abs(v.x)>a*.4?Math.sign(v.x):0,Math.abs(v.y)>b*.4?Math.sign(v.y):0,
                    Math.abs(v.z)>c*.4?Math.sign(v.z):0).normalize();
                n.setXYZ(i,v.x,v.y,v.z);
                q.addScaledVector(v,r);p.setXYZ(i,q.x,q.y,q.z);
            }
            profiles.set(key,geometry);
        }
        part(profiles.get(key),mat,color,x,y,z,1,1,1);
    }
    function printed(width,height,draw) {
        const canvas=document.createElement('canvas');
        canvas.width=width;canvas.height=height;
        draw(canvas.getContext('2d'),width,height);
        const map=new T.CanvasTexture(canvas);
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        return map;
    }
    const decal=map=>new T.MeshBasicMaterial({map,toneMapped:false});
    const shade=new T.MeshBasicMaterial({map:printed(128,128,(c)=>{
        for(const [blur,alpha] of [[10,.4],[5,.48],[2,.64]]){
            c.filter='blur('+blur+'px)';
            c.fillStyle='rgba(10,19,29,'+alpha+')';
            c.fillRect(30,30,68,68);
        }
    }),transparent:true,depthWrite:false});
    const contact=(a,b)=>part(plane,shade,white,0,.005,0,a,b,1,-Math.PI/2);
    const label=decal(printed(160,208,(c)=>{
        c.fillStyle='#fafbff';c.fillRect(0,0,160,208);
        c.fillStyle='#003f88';c.fillRect(0,0,160,55);
        c.font='bold 29px Arial';c.fillStyle='#fff';c.fillText('A4L',12,37);
        c.fillStyle='#d93032';c.fillRect(0,55,160,7);
        c.fillStyle='#1e3854';c.font='bold 26px Arial';c.fillText('OPEN BOX',9,104,142);
        for(let i=0;i<3;i++)c.fillRect(12,123+i*12,117-i*12,4);
        for(let i=0;i<48;i++)c.fillRect(12+i*2.8,171,i%4===0?2:1,21);
    }));
    const pass=decal(printed(256,320,c=>{
        c.fillStyle='#f5f7fc';c.fillRect(0,0,256,320);
        c.fillStyle='#0b3775';c.fillRect(0,0,256,63);
        c.font='bold 31px Arial';c.fillStyle='white';c.fillText('INSPECTION',29,43);
        c.font='bold 79px Arial';c.fillStyle='#057b62';c.fillText('PASS',16,148);
        c.fillStyle='#192c50';c.font='bold 24px Arial';c.fillText('COSMETIC DENT',17,193,222);
        for(let i=0;i<3;i++)c.fillRect(17,215+i*11,210-i*24,4);
        for(let i=0;i<67;i++)c.fillRect(18+i*3.2,262,i%3+1,34);
    }));
    function placard(title,x,y,z,width,height){
        const panel=decal(printed(768,168,(c,a,b)=>{
            c.fillStyle='#103d7b';c.fillRect(0,0,a,b);
            c.fillStyle='#dd383b';c.fillRect(0,b-8,a,8);
            c.textAlign='center';c.textBaseline='middle';c.font='bold 83px Arial';c.fillStyle='white';
            c.fillText(title,a/2,b*.5,a*.9);
        }));
        box(blue,x,y,z,width,height,.066);
        part(plane,panel,white,x,y,z+.034,width,height,1);
        for(const side of [-1,1])box(0x515a64,x+side*width*.37,(ceiling+y)/2,z,.014,ceiling-y,.014);
    }

    // Continuous tiled floor and suspended ceiling grid carry the perspective to the rear wall.
    const tile=printed(512,512,(c,a,b)=>{
        c.fillStyle='#99a1ac';c.fillRect(0,0,a,b);
        c.fillStyle='#cdd2d7';c.fillRect(1,1,510,510);
        const pixels=c.getImageData(0,0,a,b);
        let seed=3621;
        for(let i=0;i<pixels.data.length;i+=4){
            seed=(1664525*seed+1013904223)>>>0;
            const d=(seed/4294967296-.5)*11;
            for(let k=0;k<3;k++)pixels.data[i+k]+=d;
        }
        c.putImageData(pixels,0,0);
    });
    tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(10,37);
    const floor=new T.MeshStandardMaterial({map:tile,roughness:.41,metalness:.19});
    part(plane,floor,white,0,0,-depth/2,w,depth,1,-Math.PI/2);
    box(0xdfdfdd,0,ceiling+.04,-17.5,w,.08,depth);
    for(let i=-7;i<=7;i++)box(0xb6c0ca,i*.61,ceiling-.012,-17.5,.019,.024,depth);
    for(let i=0;i<29;i++)box(0xb6c0ca,0,ceiling-.013,-i*1.22,w,.024,.022);
    for(let i=0;i<14;i++)for(const x of [-3.355,-1.525,1.525,3.355]){
        const z=-1.83-i*2.44;
        box(0x92989d,x,ceiling-.042,z,.586,.068,1.196);
        box(0xfffffc,x,ceiling-.081,z,.553,.018,1.161,lit);
    }
    for(const side of [-1,1]){
        box(0xe6ebee,side*w/2,1.68,-17.5,.09,3.38,depth);
        box(blue,side*(w/2-.05),2.79,-17.5,.05,.46,depth);
        box(0xe33442,side*(w/2-.05),2.49,-17.5,.05,.045,depth);
        box(ink,side*(w/2-.05),.08,-17.5,.05,.16,depth);
    }
    box(0xd5dce4,0,1.69,-35,w,3.38,.08);
    box(blue,0,1.43,-34.93,3.46,2.86,.1);
    for(let i=0;i<18;i++)box(0x738797,0,.072+.14*i,-34.86,3.12,.13,.07);
    part(plane,decal(logoMap),white,0,2.94,-34.837,3.54,.585,1);
    for(const z of [-4.55,-10.05,-21.05]){
        placard('Refrigerators',-2.02,2.66,z,2.12,.44);
        placard('Laundry',2.02,2.66,z,1.96,.44);
    }

    function refrigerator(x,z,angle,i){
        at(x,z,angle);contact(1.8,1.66);
        const sideBySide=i%3===1;
        const steel=[0xc0cbd4,0x8d999f,0xe8edf1,0xb2bdc5,0x647281][i%5];
        const h=[1.86,1.8,1.78,1.87][i%4];
        cabinet(0x667483,0,h*.5,-.042,.925,h-.07,.73);
        box(ink,0,.074,.31,.89,.117,.11);
        box(ink,0,h/2+.03,.327,.919,h-.081,.027);
        const low=sideBySide ? .105 : .61;
        for(const s of [-1,1]){
            cabinet(steel,s*.232,(low+h)/2,.385,.454,h-low-.018,.115);
            const cy=sideBySide?1.04:1.2;
            box(chrome,.067*s,cy,.517,.029,.645,.035,polished);
            for(const y of [cy-.3,cy+.3])box(chrome,.067*s,y,.478,.027,.036,.078,polished);
        }
        if(!sideBySide){
            cabinet(steel,0,.35,.386,.918,.485,.115);
            box(chrome,0,.512,.52,.76,.032,.039,polished);
            for(const s of [-1,1])box(chrome,s*.35,.512,.48,.048,.029,.085,polished);
        }
        if(i%4!==2){
            cabinet(ink,-.26,1.19,.459,.252,.394,.04,lens);
            box(0x334358,-.26,1.162,.483,.215,.27,.014);
            box(chrome,-.26,1.026,.498,.22,.016,.053,polished);
            box(0x85d6fa,-.26,1.347,.486,.092,.013,.008,lit);
        }
        part(plane,label,white,.27,1.44,.449,.151,.2,1);
    }
    function washer(x,z,angle,i,stack=false) {
        at(x,z,angle);contact(1.43,1.51);
        const color=[0xf8f9fb,0xe9eff2,0xa8b2be,0x65717e,0xe7ebf1,0xf6f6f6][i%6];
        const top=!stack&&i%7===5;
        for(let n=0;n<(stack?2:1);n++){
            const y=n*.999;
            cabinet(color,0,.508+y,0,.724,.975,.756,paint);
            box(0x293442,0,.039+y,0,.69,.078,.733);
            if(top){
                cabinet(color,0,1.069,-.292,.708,.18,.15,paint);
                box(ink,0,1.082,-.209,.651,.114,.023);
                for(const dx of [-.21,0,.21])disc(polished,chrome,dx,1.084,-.174,.042,.052);
                box(ink,0,1.001,.05,.63,.016,.55,lens);
                box(0x40566a,0,1.012,.05,.542,.014,.45,lens);
                continue;
            }
            box(i%3===0?0xd1d9e1:ink,0,.88+y,.382,.69,.165,.021,finish);
            box(0x657481,-.225,.884+y,.395,.193,.076,.013,finish);
            disc(polished,chrome,-.041,.88+y,.405,.061,.045);
            disc(paint,ink,-.041,.88+y,.43,.048,.006);
            box(0x111e2b,.179,.88+y,.398,.257,.109,.016);
            for(let k=0;k<4;k++)box(0x97c3de,.098+.054*k,.855+y,.408,.023,.009,.004,lit);
            disc(finish,ink,0,.456+y,.399,.296,.059);
            rim(polished,chrome,0,.456+y,.433,.282);
            disc(lens,0x0e1a27,0,.456+y,.44,.253,.038);
            rim(finish,0x465a6c,0,.456+y,.464,.205);
            disc(lens,0x243546,0,.456+y,.462,.19,.016);
            disc(lens,0x182c3e,0,.478+y,.473,.166,.008);
            part(plane,doorGlass,white,0,.456+y,.481,.49,.49,1);
            part(plane,label,white,.264,.69+y,.414,.111,.142,1);
        }
    }
    const doorGlass=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:printed(192,192,c=>{
        c.beginPath();c.arc(96,96,95,0,Math.PI*2);c.clip();
        const g=c.createLinearGradient(34,19,146,184);
        g.addColorStop(0,'#b2d7ff86');g.addColorStop(.46,'#7194b220');
        g.addColorStop(.48,'#111d3004');g.addColorStop(1,'#5172915a');
        c.fillStyle=g;c.fillRect(0,0,192,192);
        c.strokeStyle='#cfedff8c';c.lineWidth=4;
        c.beginPath();c.arc(96,96,81,3.45,4.45);c.stroke();
    })});
    // Four longitudinal banks, with cross aisles between the display groups.
    for(let bay=0;bay<6;bay++){
        const z=-3.65-5.5*bay;
        for(let k=0;k<5;k++){
            const id=bay*5+k;
            refrigerator(-4.17,z+.96-.98*k,Math.PI/2,id);
            washer(4.17,z+.96-.94*k,-Math.PI/2,id,k%3===0);
        }
        for(let k=0;k<3;k++){
            const id=bay*3+k;
            refrigerator(-1.88,z-1.17-k*1.129,1.19,id+1);
            washer(1.835,z-1.17-k*1.04,-1.06,id+2,bay%2===1&&k===2);
        }
        if(bay!==1)refrigerator(-1.565,z,.26,bay+1);
        refrigerator(-2.59,z-.09,.26,bay+3);
        washer(1.47,z,-.2,bay*2);
        washer(2.245,z-.055,-.2,bay*2+1,bay%2===0);
    }
    // Carry the inspected refrigerator and its original steel finish through the cut.
    const display=fridge.clone();
    display.position.set(-1.542,.005,-9.15);
    display.scale.setScalar(.856);display.rotation.set(0,.26,0);
    display.traverse(o=>{
        if(o.isMesh && o.material.isMeshStandardMaterial){
            o.material=o.material.clone();
            o.material.onBeforeCompile=showroomLighting;
        }
        if(o.isMesh&&o.morphTargetInfluences)o.morphTargetInfluences=o.morphTargetInfluences.slice();
        if(o.name.startsWith('Inspection_tag'))o.visible=false;
        o.castShadow=o.receiveShadow=false;
    });
    root.add(display);
    at(-1.542,-9.15,.26);contact(1.95,1.85);
    part(plane,pass,white,.266,1.413,.481,.26,.325,1);
    for(const mat of [floor,paint,polished,finish,lens])mat.onBeforeCompile=showroomLighting;
    for(const {geo,mat,items} of batches.values()){
        const mesh=new T.InstancedMesh(geo,mat,items.length);
        items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
        root.add(mesh);
    }
    function draw(t,camera,aspect){
        const u=T.MathUtils.smoothstep(t,32.12,38.84);
        camera.position.set(.16-.27*u,1.61-.14*u,-.36-5.04*u);
        camera.fov=T.MathUtils.radToDeg(2*Math.atan(.454*Math.max(1,1.6/aspect)));
        camera.aspect=aspect;
        camera.lookAt(-.23,1.39,-12-5*u);
        camera.updateProjectionMatrix();
    }
    return {root,draw};
}

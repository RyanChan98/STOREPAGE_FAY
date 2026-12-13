import * as T from 'three';

// Condensed Sycamore Dairy Road block. Local +Z is the customer side of the plaza.
// The storefront bays are roughly 31 ft wide. Depth and driving distances are shortened.
const bay=9.45, depth=27;
const navy=0x0a305c, blue=0x114b91, white=0xf9f9f6, steel=0x61717d, ink=0x202c35;
const sidewalk=0xc7c4bb, stripe=0xf8f5e6, glass=0x233e50, yellow=0xfbb922;

function surface(w,h,draw,repeat=false) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    if(repeat)texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=4;
    return texture;
}

function materials() {
    let seed=3615;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const brick=surface(512,512,(c,w,h)=>{
        c.fillStyle='#b69883';c.fillRect(0,0,w,h);
        const colors=['#995b47','#914f36','#894a36','#a56547','#b5704c','#754335','#a9654c','#97583b'];
        for(let row=0;row<32;row++)for(let col=-1;col<12;col++){
            const x=(col+.5*(row%2))*w/12,y=row*16;
            c.fillStyle=colors[Math.floor(rand()*colors.length)];
            c.fillRect(x,y,w/12-1.25,14.7);
            c.fillStyle='#30190859';c.fillRect(x,y+13,w/12-1,2);
            c.fillStyle='#fff3d92d';c.fillRect(x,y,41,1.6);
        }
    },true);
    const asphalt=surface(512,512,(c,w,h)=>{
        const img=c.createImageData(w,h);
        for(let i=0;i<img.data.length;i+=4){
            const l=103+rand()*29;
            img.data.set([l,l+4,l+8,255],i);
        }
        c.putImageData(img,0,0);
        for(let i=0;i<110;i++){
            c.fillStyle=rand()>.5?'#ffffff09':'#1524320a';
            c.fillRect(rand()*w,rand()*h,rand()*65,rand()*4);
        }
    },true);
    asphalt.repeat.set(31,26);
    const shade=surface(128,128,c=>{
        const g=c.createRadialGradient(64,64,12,64,64,64);
        g.addColorStop(0,'#101923c0');g.addColorStop(.6,'#10192375');g.addColorStop(1,'#10192300');
        c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    return {
        stone:new T.MeshStandardMaterial({map:brick,color:0xeae4df,roughness:.92}),
        road:new T.MeshStandardMaterial({map:asphalt,color:0xd0d5db,roughness:.97}),
        paint:new T.MeshStandardMaterial({roughness:.76}),
        ao:new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
    };
}

export function createPlaza(model,truck,plants) {
    const root=new T.Group();
    root.name='Sycamore Dairy Road';
    const mat=materials(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
    const cylinder=new T.CylinderGeometry(1,1,1,12);
    const batches=new Map(), pose=new T.Object3D();
    function part(geometry,material,color,x,y,z,w,h,d,turn=0,pitch=0) {
        pose.position.set(x,y,z);pose.scale.set(w,h,d);
        pose.rotation.set(pitch,turn,0,'YXZ');pose.updateMatrix();
        if(!batches.has(geometry)) batches.set(geometry,new Map());
        const groups=batches.get(geometry);
        if(!groups.has(material)) groups.set(material,[]);
        groups.get(material).push([pose.matrix.clone(),new T.Color(color)]);
    }
    const box=(...args)=>part(cube,mat.paint,...args);
    const post=(color,x,y,z,r,h)=>part(cylinder,mat.paint,color,x,y,z,r,h,r);
    const contact=(x,z,w,d,y=.012)=>part(plane,mat.ao,white,x,y,z,w,d,1,0,-Math.PI/2);
    const walls=new Map();
    function masonry(x,y,z,w,h,d) {
        const key=[w,h,d].join('/');
        if(!walls.has(key)){
            const geo=new T.BoxGeometry(w,h,d);
            const {uv,normal}=geo.attributes;
            for(let i=0;i<uv.count;i++){
                uv.setXY(i,uv.getX(i)*(normal.getX(i)?d:w)/2.85,uv.getY(i)*h/2.85);
            }
            walls.set(key,geo);
        }
        part(walls.get(key),mat.stone,0xffffff,x,y,z,1,1,1);
    }
    function sign(x,y,z,w,h,back,art,reverse=false) {
        const facing=reverse?-1:1;
        box(back,x,y,z,w+.09,h+.08,.11);
        const map=typeof art==='function'?surface(1024,Math.max(128,Math.round(1024*h/w)),art):art;
        const label=new T.Mesh(plane,new T.MeshBasicMaterial({map,toneMapped:false}));
        label.position.set(x,y,z+facing*.061);
        label.scale.set(w,h,1);label.rotation.y=reverse?Math.PI:0;
        root.add(label);
    }
    function lettering(bg,lines) {
        return (c,w,h)=>{
            c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';
            for(const [text,y,size,color,font='bold',family='Arial'] of lines){
                c.font=font+' '+Math.round(size*h)+'px '+family;c.fillStyle=color;
                c.fillText(text,w/2,h*y,w*.94);
            }
        };
    }
    const logo=model.getObjectByName('Original_Appliances_4_Less_logo').material.map.clone();
    // The GLB uses top-left UVs. Invert the plane's UVs, including on ImageBitmap loaders.
    logo.repeat.y=-1;logo.offset.y=1;logo.anisotropy=8;logo.needsUpdate=true;

    // Sidewalk, parking stalls, curb cuts, wheel stops and a two-way street.
    part(plane,mat.road,white,0,0,22,360,290,1,0,-Math.PI/2);
    mat.road.map.repeat.set(66,52);
    box(sidewalk,-2,.079,1.33,61.7,.158,3.12);
    for(let x=-32;x<29;x+=2.36) box(0x989895,x,.161,1.35,.018,.006,3.03);
    for(let i=-10;i<=9;i++){
        const x=i*2.85;
        box(stripe,x,.008,5.65,.088,.014,5.47);
        if(i!==-1 && i!==0)box(0xb6b4aa,x+1.42,.085,3.34,1.74,.17,.23);
    }
    for(let i=0;i<7;i++)box(stripe,0,.011,3.25+i*.79,1.95,.014,.11);
    for(const x of [-.88,.88]) box(stripe,x,.011,5.67,.073,.014,5.4);
    // The aerial shows a deep apron between the storefront and Sycamore Dairy.
    // Leave the cross aisles, access aisle and west entrance clear along the full truck path.
    for(const [left,right] of [[-9,-2],[1,9]]){
        for(const [z,rows] of [[22.5,2],[37.35,1]]){
            const w=(right-left)*2.85,mid=(left+right)*1.425;
            for(let i=left;i<=right;i++)box(stripe,i*2.85,.009,z,.084,.014,5.4*rows);
            box(stripe,mid,.009,z+(rows===1?2.69:0),w,.014,.087);
            for(let i=left;i<right;i++)for(let row=0;row<rows;row++){
                box(0xacaeac,(i+.5)*2.85,.074,z+(rows===1?2.25:row===0?-.48:.48),1.62,.15,.17);
            }
        }
    }
    for(const z of [19.5,25.6,36.9]){
        box(sidewalk,-1.425,.082,z,2.85,.16,4.68);
        box(0x718745,-1.425,.166,z,2.55,.036,4.38);
        for(const dz of [-1.56,-1.04,1.04,1.56])plants.bed(-1.425,z+dz);
    }
    for(let i=0;i<6;i++)box(white,0.99,.011,9.1+i*1.39,2.55,.016,.54);
    for(const x of [-25.65,19.95]){
        post(steel,x,4.6,22.5,.077,9.2);
        post(0xb3ada4,x,.46,22.5,.24,.92);
        box(ink,x,9.17,22.5,.14,.12,2.3);
        for(const dz of [-1,1]){
            box(ink,x,9.15,22.5+dz,.54,.16,.9);
            box(white,x,9.06,22.5+dz,.45,.04,.76);
        }
    }
    box(0x454c53,0,.014,51,356,.016,17.8);
    for(const z of [49.14,49.31,52.69,52.86])box(yellow,0,.026,z,356,.008,.083);
    for(const z of [45.64,56.36])for(let i=-25;i<25;i++)box(white,i*6.8,.026,z,2.6,.008,.1);
    for(const z of [42.39,59.61])box(white,0,.026,z,356,.008,.102);
    for(const [x,w] of [[-64,45],[0,55],[63,46]]){
        box(sidewalk,x,.08,41,w,.16,2);
        box(0x79944e,x,.16,40.9,w-.35,.03,1.59);
    }
    for(const z of [-58,101])box(0x739456,0,.033,z,192,.062,22);
    for(const x of [-65,62])box(0x718f53,x,.04,-16,39,.08,114);
    for(let i=0;i<18;i++){
        plants.tree(-50-i*4.9,38.7+1.7*Math.cos(i),1.55+.19*(i%4),i);
        plants.tree(-48-i*4.3,8.2+5.6*Math.sin(i),1.9+.21*(i%5),i+2);
    }
    box(0x6f9052,-96,.061,86,85,.1,48);
    for(let i=0;i<14;i++){
        plants.tree(-62-i*4.8,65+2.3*Math.sin(i),1.86+.16*(i%5),i+3);
        plants.tree(-53-i*5.9,-11+3.4*Math.cos(i),1.96+.23*(i%4),i+1);
    }
    for(const x of [-109,-78,-54]){
        const w=x===-54?12:20;
        box(0x917969,x,2.7,23,w,5.4,17);
        box(0xcac5bd,x,5.42,23,w+.35,.24,17.3);
        box(0x354650,x,1.82,31.58,w-.7,2.84,.18);
        box(0x69564e,x,3.75,31.91,w+.2,.5,1.32);
        for(let j=-w/2+.6;j<w/2;j+=2.18)box(0xd5c9b5,x+j,1.79,31.77,.12,3.5,.14);
        for(const dx of [-3,3])box(0x818588,x+dx,5.91,22,2.17,.84,1.8);
    }

    // Brick retail strip with recessed aluminum entries, continuous cream fascia and canopy.
    const center=-bay*.5,width=bay*6;
    masonry(center,2.62,-depth/2,width,5.24,depth);
    box(0xccc9bf,center,5.29,-depth/2,width+.15,.14,depth+.12);
    box(0x584943,center,3.72,.8,width,.21,1.66);
    box(0xf1efe6,center,4.55,.88,width,1.5,1.57);
    for(let i=0;i<10;i++)box(0xcacac5,center,3.9+.142*i,1.674,width,.019,.027);
    box(0xe5e4df,center,5.36,1.65,width+.1,.1,.22);
    box(0x686361,center,5.43,1.64,width+.14,.047,.25);
    box(0x88766a,center,3.61,1.59,width,.063,.12);
    for(let i=-3;i<=3;i++){
        const x=(i-.5)*bay;
        masonry(x,2.74,1.42,i===0?1.55:.92,5.19,.82);
        box(0xac9b8a,x,5.37,1.42,i===0?1.59:.98,.10,.89);
        box(0x55473c,x,.24,2.08,1.3,.16,.64);
        contact(x,2,2.8,1.75,.164);
        plants.bed(x,2.08);
    }
    // Reflections of the sky, treeline and asphalt in the tinted storefront glazing.
    const reflections=surface(512,384,(c,w,h)=>{
        const sky=c.createLinearGradient(0,0,0,h);
        for(const [y,color] of [[0,'#203e58'],[.19,'#5080a4'],[.54,'#88acbf'],[.56,'#354b63'],[1,'#192f47']])
            sky.addColorStop(y,color);
        c.fillStyle=sky;c.fillRect(0,0,w,h);
        c.fillStyle='#1b3b46';
        for(let i=0;i<44;i++){
            const y=184+12*Math.sin(i*.32)+7*Math.sin(i*3.12);
            c.beginPath();c.arc(i*12,y,14+4*Math.cos(i),0,Math.PI*2);c.fill();
            c.fillRect(i*12-4,y,10,218-y);
        }
        c.transform(1,0,-.47,1,0,0);
        c.fillStyle='#ecf4ff12';
        for(const x of [123,196,485,514])c.fillRect(x,0,x%2?54:12,h);
    });
    const tint=new T.MeshBasicMaterial({map:reflections,transparent:true,opacity:.53,depthWrite:false});
    function entry(x,number,panes) {
        const w=panes*.95;
        box(0x3d3430,x,1.66,.037,w+.31,3.03,.072);
        box(0x0d2133,x,1.65,.087,w,2.91,.025);
        if(x===0){
            // Stainless refrigerator silhouettes behind the outer panes and a clear central aisle.
            for(const side of [-1,1]){
                const cx=side*1.42;
                box(0x8b9daf,cx,1.21,.119,.84,1.94,.028);
                box(ink,cx,1.47,.136,.019,1.41,.008);
                box(ink,cx,.77,.136,.84,.022,.008);
                box(ink,cx-.19,1.46,.136,.19,.34,.009);
                for(const dx of [-.048,.048])box(white,cx+dx,1.48,.144,.016,.68,.009);
            }
        }
        for(const dx of [-.65,.65])box(0xe5eef0,x+dx,2.71,.13,.65,.048,.03);
        part(plane,tint,white,x,1.65,.153,w,2.91,1);
        for(let i=0;i<=panes;i++)box(0xabb5ba,x-w/2+.95*i,1.65,.178,.058,2.95,.08);
        for(const y of [.23,2.43,3.1]) box(0xc3cacc,x,y,.179,w+.08,.065,.087);
        for(const side of [-1,1]){
            box(0x9ca5a5,x+side*.47,.36,.184,.89,.19,.06);
            box(white,x+side*.119,1.26,.247,.036,.46,.041);
            for(const y of [1.04,1.48])box(white,x+side*.119,y,.22,.036,.032,.1);
            box(0xe9efeb,x+side*1.72,3.597,.98,.45,.043,.36);
        }
        sign(x,2.77,.193,.81,.32,ink,lettering('#192a39',[[number,.55,.73,'white']]));
        box(0x3d4140,x,.173,.55,1.92,.022,.7);
        for(const side of [-1,1])post(0xffba24,x+side*1.25,.615,2.5,.056,.91);
    }
    entry(0,'3621',4);entry(-bay,'3619',4);entry(-2.5*bay,'3615',6);
    entry(bay,'3623',4);entry(2*bay,'3625',4);
    for(const x of [-2.5*bay-5,-2.5*bay+5]){
        box(0xc5cbcd,x,1.75,.075,4.25,2.7,.12);
        for(let i=-1;i<=1;i++)box(glass,x+i*1.38,1.75,.15,1.32,2.58,.04);
    }
    sign(-2.5*bay,4.56,1.77,10.5,1.26,0x4b272c,lettering('#fcf6ed',[
        ['SUPER BEAUTY WORLD',.42,.77,'#aa1e38','900'],['B E A U T Y   S U P P L Y',.85,.2,'#342631']]));
    sign(-bay,4.57,1.77,4.9,1.14,ink,lettering('#17273a',[
        ['Carlton Hubbard',.34,.52,'#c9e5ff','italic bold','Georgia'],['P H O T O G R A P H Y',.78,.26,'#f5bbb5']]));
    box(navy,0,4.55,1.76,7.45,1.52,.2);
    sign(0,4.55,1.923,7.18,1.25,navy,logo);
    box(blue,0,3.68,1.45,7.56,.18,.8);
    box(white,0,3.61,1.88,7.5,.036,.08);
    for(const side of [-1,1]){
        const x=side*2.94;
        box(navy,x,1.75,.085,1.18,2.15,.13);
        sign(x,1.75,.19,1.1,2.07,navy,lettering('#0e3e75',[
            [side===1?'OPEN':'SAVE',.36,.18,'white'],[side===1?'BOX':'MORE',.56,.18,'white'],['A4L',.84,.105,'#f4b6a9']]));
    }

    // Flat roof and separate delivery bays on the wooded side of the same building.
    for(let i=0;i<=12;i++)box(0xbdbbb6,center,5.366,-i*2.24,width,.01,.038);
    for(const x of [center-width/2,center+width/2]){
        box(0xbcb9b0,x,5.43,-depth/2,.19,.25,depth);
        for(const z of [-1.3,-12.4,-25.7]){
            box(0x827a71,x+.068,2.63,z,.15,5.24,.15);
            box(0xb6ada0,x+.24,.15,z,.47,.19,.16);
        }
    }
    // Service entrance along the blank end wall, clear of the truck's turning circle.
    const endWall=center+width/2;
    box(ink,endWall+.036,1.27,-19,.1,2.54,1.35);
    box(0x526678,endWall+.108,1.23,-19,.07,2.45,1.22);
    box(steel,endWall+.16,1.18,-18.58,.066,.044,.24);
    box(navy,endWall+.56,2.88,-19,1.21,.16,2.29);
    box(sidewalk,endWall+.65,.069,-19,1.34,.14,2.33);
    for(const z of [-7,-20]){
        box(ink,endWall+.18,4.05,z,.38,.21,.73);
        box(white,endWall+.18,3.924,z,.33,.048,.64);
        box(0xaca9a1,endWall+.025,4.64,z,.07,1.04,.06);
    }
    for(let i=-3;i<=2;i++){
        const x=i*bay;
        for(const z of [-6,-19]){
            box(0x747c81,x,5.74,z,2.35,.76,1.72);
            box(0xcecfcc,x,6.14,z,2.47,.1,1.81);
            for(const d of [-.55,.55])post(0x434f55,x+d,6.21,z,.39,.064);
        }
        box(0x757b7c,x, .58,-depth-.8,6.9,1.16,1.75);
        box(ink,x,2.79,-depth-.06,3.83,3.32,.15);
        for(let k=0;k<15;k++)box(i===0?blue:0xa5afb0,x,1.28+.21*k,-depth-.165,3.41,.19,.073);
        box(ink,x,4.68,-depth-.55,4.7,.15,1.2);
        for(const side of [-1,1]){
            post(yellow,x+2.14*side,1.68,-depth-1.26,.083,1.13);
            box(ink,x+1.43*side,.81,-depth-1.73,.32,.61,.14);
            box(0x68747a,x+4*side,2.55,-depth-.059,.088,5.12,.13);
        }
    }
    sign(0,5.042,-depth-.15,3.5,.586,navy,logo,true);
    sign(0,3.18,-depth-.26,2.37,.6,navy,lettering('#0a305c',[['RECEIVING',.54,.56,'white']]),true);
    for(let i=-3;i<=2;i++)box(stripe,(i+.5)*bay,.009,-34,.094,.014,10);

    // Opposite side of the road, offset towards the Bragg Blvd end of the plaza.
    function restaurant(dx,dz) {
        const box=(color,x,y,z,...size)=>part(cube,mat.paint,color,x+dx,y,z+dz,...size);
        const red=0xb22627;
        box(sidewalk,0,.084,43,22,.168,13);
        box(0x655f5c,0,2.22,43,18,4.2,10);
        box(0x403e3d,0,4.55,43,18.36,.56,10.26);
        box(0xaba59b,0,4.87,43,18.44,.11,10.31);
        for(let i=-5;i<=5;i++){
            const x=i*1.52;
            box(0x162c38,x,1.84,37.944,1.43,2.76,.14);
            box(0x456174,x,2.59,37.858,1.39,1.1,.034);
            box(0x829297,x,1.91,37.815,1.48,.045,.08);
        }
        for(const x of [-8.67,-2.28,2.28,8.67])box(0xa17c59,x,1.92,37.75,.39,3.61,.56);
        box(yellow,0,3.37,37.38,18.49,.17,1.44);
        box(0x2f3133,0,3.22,37.42,18.42,.14,1.39);
        box(0x433d38,0,4.42,37.82,8.38,2.07,.52);
        sign(dx,4.42,37.48+dz,7.84,1.61,0x433d38,lettering('#433d38',[["McDonald's",.53,.8,'white','900']]),true);
        for(let i=0;i<7;i++)box(0x4e4540,8.98,.9+i*.44,43,.27,.04,10.03);
        const poleX=11.7;
        post(0x595453,poleX+dx,4.28,33+dz,.22,8.56);
        box(red,poleX,7.7,33,.5,3.3,3.51);
        const arches=(c,w,h)=>{
            c.fillStyle='#b22627';c.fillRect(0,0,w,h);
            c.fillStyle='#ffca18';
            c.beginPath();
            c.moveTo(.1*w,.88*h);
            c.bezierCurveTo(.1*w,-.09*h,.41*w,-.1*h,.5*w,.4*h);
            c.bezierCurveTo(.59*w,-.1*h,.9*w,-.09*h,.9*w,.88*h);
            c.lineTo(.79*w,.88*h);
            c.bezierCurveTo(.79*w,.06*h,.56*w,-.05*h,.55*w,.82*h);
            c.lineTo(.45*w,.82*h);
            c.bezierCurveTo(.44*w,-.05*h,.21*w,.06*h,.21*w,.88*h);
            c.fill();
        };
        const sideLogo=new T.Mesh(plane,new T.MeshBasicMaterial({map:surface(256,256,arches),toneMapped:false}));
        sideLogo.rotation.y=Math.PI/2;
        sideLogo.position.set(dx+9.046,3.48,43+dz);
        sideLogo.scale.set(2.2,2.2,1);
        root.add(sideLogo);
        const pylon=sideLogo.clone();
        pylon.scale.set(3.45,3.22,1);
        pylon.position.set(dx+poleX+.26,7.7,33+dz);
        root.add(pylon);
        box(0x748f50,poleX,.08,33,3.6,.16,2.92);
    }
    restaurant(-35,31);
    for(let i=-21;i<=16;i++)box(stripe,i*2.86,.009,64,.084,.014,5.4);
    for(const x of [-49,-12,12,35]){
        post(steel,x,4.18,60.9,.105,8.36);
        box(steel,x,8.29,59.9,.11,.11,2.2);
        box(ink,x,8.17,58.79,.47,.16,1.04);
        box(white,x,8.07,58.79,.43,.052,.94);
    }

    // Reuse the existing customer cars, including their wheel and window meshes.
    const cars=[];
    model.traverse(o=>{if(/^Parked_customer_vehicle(_[0-9]+)?$/.test(o.name))cars.push(o);});
    function park(i,x,z,angle){
        const car=cars[i%cars.length].clone();
        car.scale.setScalar(1.82);car.position.set(x,-.024,z);car.rotation.y=angle;
        root.add(car);
        const dir=Math.cos(angle);
        for(const side of [-1,1]){
            box(0xaa2334,x+.59*side,.737,z-2.075*dir,.5,.158,.086);
            box(white,x+.615*side,.72,z+2.101*dir,.457,.122,.08);
            box(ink,x+side*.963,1.014,z+.643*dir,.234,.116,.171);
            for(const wheel of [-.62,.68]){
                part(cylinder,mat.paint,0xb0b6bd,x+side*.972,.38,z+wheel*1.82*dir,.237,.048,.237,Math.PI/2,Math.PI/2);
                part(cylinder,mat.paint,steel,x+side*1.0,.38,z+wheel*1.82*dir,.12,.025,.12,Math.PI/2,Math.PI/2);
            }
        }
        box(ink,x,.59,z+2.12*dir,.93,.235,.081);
        box(ink,x,.64,z-2.085*dir,.465,.25,.08);
        box(white,x,.64,z-2.135*dir,.406,.201,.023);
        for(const edge of [-1,1])box(0x26333e,x,.346,z+2.046*edge,1.68,.148,.155);
        contact(x,z,4.15,6.6);
    }
    [-9,-7,-5,-3,2,4,5,7].forEach((stall,i)=>park(i,(stall+.5)*2.85,5.64,i%3===0?0:Math.PI));
    for(const [z,stalls] of [[19.8,[-9,-7,-6,-4,3,6,7]],[25.2,[-8,-5,-3,1,4,5,8]],
        [37.35,[-8,-7,-4,2,5,7]],[64,[-18,-16,-12,-11,-8,-7,-1,4,6]],[75,[-18,-17,-7,-6]]]){
        stalls.forEach((stall,i)=>park(i+Math.abs(stall),(stall+.5)*2.85,z,i%3===1?0:Math.PI));
    }
    for(const x of [-51,-18,-9,3,15,28,39]){
        box(sidewalk,x,.066,71,3.1,.132,4.23);
        box(0x758e52,x,.141,71,2.82,.03,3.94);
        plants.tree(x,71,1.52,2);
    }
    for(let i=0;i<24;i++){
        const x=-49+i*4.3;
        plants.tree(x,-48-2*Math.sin(i),1.8+.5*Math.cos(i*7),i);
        plants.tree(x,92+2*Math.sin(i),1.93+.37*Math.cos(i*5),i+1);
    }
    for(let i=0;i<10;i++){
        plants.tree(-43,5*i-34,1.6+.34*Math.sin(i),i);
        plants.tree(43,5*i-34,1.83+.28*Math.cos(i),i+1);
    }
    for(const x of [-47,-24,-7,10,24,44]){
        plants.tree(x,40.9,1.39,2);
        contact(x,40.9,6,3,.194);
    }
    for(const [geometry,groups] of batches)for(const [material,items] of groups){
        const mesh=new T.InstancedMesh(geometry,material,items.length);
        items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
        mesh.castShadow=!material.transparent && material!==mat.road;
        mesh.receiveShadow=!material.transparent;
        root.add(mesh);
    }
    const shadow=new T.Mesh(plane,mat.ao);
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(14.5,4.7,1);shadow.position.y=.041;
    root.add(shadow,truck);
    const lugs=[];
    truck.traverse(o=>{if(o.name.startsWith('Rotating_lug_assembly'))lugs.push(o);});
    // Keep opposing traffic on the far side of the center turn lane.
    const traffic=[-72,-38,3,32].map((start,i)=>{
        const car=cars[i%cars.length].clone();
        car.userData.routeVehicle=true;
        car.rotation.y=Math.PI/2;car.scale.setScalar(1.82);
        const contact=new T.Mesh(plane,mat.ao);
        contact.rotation.x=-Math.PI/2;contact.scale.set(2.2,3.55,1);contact.position.y=.036;
        car.add(contact);root.add(car);
        return {car,start,lane:i%2?54.6:57.9};
    });

    // Tracking shot along the lot. Round both ends of the service drive with tangent arcs.
    const route=new T.CurvePath();
    route.add(new T.LineCurve(new T.Vector2(-9,47),new T.Vector2(-25,47)));
    route.add(new T.EllipseCurve(-25,37,10,10,Math.PI/2,Math.PI,false));
    route.add(new T.LineCurve(new T.Vector2(-35,37),new T.Vector2(-35,23)));
    route.add(new T.EllipseCurve(-25,23,10,10,Math.PI,Math.PI*1.5,false));
    const approachLength=route.getLength();
    route.add(new T.LineCurve(new T.Vector2(-25,13),new T.Vector2(22,13)));
    route.add(new T.EllipseCurve(22,3,10,10,Math.PI/2,0,true));
    route.add(new T.LineCurve(new T.Vector2(32,3),new T.Vector2(32,-21)));
    route.add(new T.EllipseCurve(22,-21,10,10,0,-Math.PI/2,true));
    route.add(new T.LineCurve(new T.Vector2(22,-31),new T.Vector2(.6,-31)));
    const length=route.getLength();
    const aim=new T.Vector3();
    function draw(t,camera,aspect) {
        const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b);
        const mix=T.MathUtils.lerp;
        const approach=(t-16.65)/.99,front=(t-17.64)/1.16,side=(t-18.8)/.96,brake=(t-19.76)/.7;
        const travel=t<17.64 ? approachLength*(1.55*approach-.55*approach*approach) :
            t<18.8 ? approachLength+31*front+16*front*front :
            t<19.76 ? mix(approachLength+47,length-21.4,side) : length-21.4*(1-brake)**2;
        const pt=route.getPoint(travel/length),dir=route.getTangent(travel/length);
        const x=pt.x,z=pt.y,turn=-Math.atan2(dir.y,dir.x);
        for(const {car,start,lane} of traffic)car.position.set(start+32*(t-16.65),.002,lane);
        if(t<18.8){
            // One descending camera move from the road to the storefront, without a reverse cut.
            const fly=ease(16.65,18.16),pan=ease(17.38,18.8),push=ease(18.08,18.8);
            camera.position.set(61-54*fly,54-46*fly-3.6*push,61-29.6*fly-13.4*push);
            aim.set(-16+3.1*fly+5.4*pan+8.5*ease(18.02,18.75),-7+9.5*fly,36-34.44*ease(16.73,18.03));
        }else if(t<19.76){
            const arc=ease(18.65,19.98);
            camera.position.set(52+5*Math.sin(arc*Math.PI),24+8*Math.sin(arc*Math.PI),26-64*arc);
            aim.set(16,1.1,8-38*arc);
        }else{
            const close=ease(19.76,20.46);
            camera.position.set(15-18*close,7.35-2.1*close,-43.8+2*close);
            aim.set(x-2+1.7*close,2.18-.36*close,-30.7);
        }
        truck.position.set(x,.02,z);truck.rotation.y=turn;
        shadow.position.set(x,.046,z);shadow.rotation.z=turn;
        for(const lug of lugs)lug.rotation.z=-travel/.49;
        camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(Math.PI/9)*Math.max(1,1.6/aspect)));
        camera.aspect=aspect;camera.lookAt(aim);camera.updateProjectionMatrix();
        return aim;
    }
    return {root,draw};
}

import * as T from 'three';

const link = document.querySelector('.story-preview');
const canvas = link.querySelector('.kitchen-view');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 768px)');
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(29, 1.5, .1, 32);
let renderer, key, running = 0, visible = false, ready = false, failed = false;
let position = 0;
const cube = new T.BoxGeometry();
const ball = new T.SphereGeometry(1,24,16);
const tube = new T.CylinderGeometry(1,1,1,32);
const material = (color, metalness=0, roughness=.58) =>
    new T.MeshStandardMaterial({color,metalness,roughness});
const porcelain = material(0xeaf2fc), snow = material(0xffffff);
const blue = material(0x123865), inset = material(0x123966);
const ice = material(0xb8cee5), ink = material(0x142237,.28,.24);
const steel = material(0xd7e0ef,.91,.22), chrome = material(0xf1f6ff,.93,.16);
const glass = material(0x101a28,.52,.12), shadow = material(0x17212e);
const red = material(0xcc2035,.2,.28);

function part(geo, mat, x,y,z,w,h,d) {
    const mesh = new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
}
function box(...args) { return part(cube,...args); }
function rod(mat,x,y,z,r,h) { return part(tube,mat,x,y,z,r,h,r); }
function oval(...args) { return part(ball,...args); }
function pull(x,y,z,length,vertical=false,mat=chrome,r=.016) {
    const bar=rod(mat,x,y,z,r,length);
    if(!vertical) bar.rotation.z=Math.PI/2;
    for(const side of [-1,1]){
        const delta=side*(length/2-.018);
        box(mat,x+(vertical?0:delta),y+(vertical?delta:0),z-.034,r*1.6,r*1.6,.067);
    }
}
function slab(mat,x,y,z,w,h,d,r=.024) {
    const path=new T.Shape();
    const a=w/2-r,b=h/2-r;
    path.moveTo(-a,-b);
    path.lineTo(a,-b);path.lineTo(a,b);path.lineTo(-a,b);path.closePath();
    const geo=new T.ExtrudeGeometry(path,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:5,steps:1});
    geo.center();
    return part(geo,mat,x,y,z,1,1,1);
}
function panel(x,y,w,h,front,navy=false) {
    const paint=navy?blue:porcelain;
    box(navy?inset:ice,x,y,front-.035,w,h,.055);
    box(paint,x,y,front-.01,w-.09,h-.09,.014);
    for(const side of [-1,1]){
        box(paint,x+side*(w-.045)/2,y,front,.045,h,.034);
        box(paint,x,y+side*(h-.045)/2,front,w-.09,.045,.034);
    }
}
function kitchen() {
    // Recessed tile wall and cool gray plank floor.
    box(ice,0,1.7,-.12,9,4,.18);
    for(let j=0;j<7;j++)for(let i=-7;i<7;i++)
        box(porcelain,(i+(j%2)*.5)*.48,1.12+j*.16,-.012,.477,.157,.032);
    const floorTile=material(0xdce6f1);
    for(let i=-12;i<=12;i++)
        box(i%3?porcelain:floorTile,i*.36,-.035,2,.358,.07,6);
    for(const [x,w] of [[-2.29,1.5],[-.17,.56],[2.4,1.32]]){
        box(inset,x,.53,.39,w,1,.78);
        box(snow,x,1.045,.436,w,.062,.9);
        const n=Math.ceil(w/.8),size=w/n;
        for(let i=0;i<n;i++){
            const cx=x-w/2+size*(i+.5);
            panel(cx,.45,size-.014,.69,.808,true);
            panel(cx,.905,size-.014,.196,.808,true);
            pull(cx,.905,.885,.21,false,chrome,.01);
            pull(cx+size*.32,.63,.885,.2,true,chrome,.01);
        }
    }
    // Window reveal with actual shadow-casting mullions and a deep sill.
    box(new T.MeshBasicMaterial({color:0xdcedff,toneMapped:false}),-2.34,2,.04,1.04,1.86,.04);
    const outside=material(0x83b8b1);
    for(let i=0;i<26;i++){
        const x=-2.77+.81*((i*17)%27)/27;
        const y=1.22+.43*Math.cos(i*2)+.9*(-x-1.8);
        const leaf=oval(outside,x,y,.047,.072,.125,.016);
        leaf.rotation.z=i*2.3;
        leaf.castShadow=false;
    }
    for(const x of [-2.85,-2.35,-1.83])box(ink,x,2,.095,.023,1.85,.055);
    for(const y of [1.13,2.26,2.88])box(ink,-2.34,y,.102,1.04,.024,.05);
    box(snow,-2.34,1.115,.16,1.12,.065,.32);
    for(const [x,w] of [[-1.67,.29],[-.17,.55],[2.4,1.32]]){
        box(ice,x,2.53,.26,w,1.12,.5);
        panel(x,2.53,w-.012,1.11,.53);
        pull(x-w*.29,2.16,.606,.22,true,steel,.012);
    }
    // French doors, freezer drawer, seals, raised handles and dispenser.
    const fx=.925;
    box(ink,fx,1.34,.48,1.51,2.58,.87);
    for(const x of [.145,1.705])box(ice,x,1.5,.41,.065,3,.82);
    for(const side of [-1,1]){
        const x=fx+side*.379;
        slab(steel,x,1.773,.95,.746,1.716,.145);
        pull(fx+side*.076,1.74,1.102,1.22,true,chrome,.024);
        panel(x,2.865,.745,.436,.83);
    }
    slab(steel,fx,.475,.95,1.5,.846,.145);
    pull(fx,.772,1.105,1.26,false,chrome,.025);
    slab(ink,.53,1.78,1.029,.326,.49,.026,.009);
    box(glass,.53,1.743,1.046,.28,.35,.014);
    box(steel,.53,1.571,1.075,.29,.015,.08);
    box(ice,.53,1.935,1.06,.088,.009,.01);
    box(ink,fx,.035,.8,1.38,.068,.25);
    // Range, recessed oven window, machined control knobs and tapered hood.
    const rx=-.994;
    box(ink,rx,.535,.43,1.08,1.07,.85);
    slab(steel,rx,.472,.883,1.07,.8,.08,.014);
    slab(glass,rx,.49,.93,.943,.56,.025,.01);
    for(let i=0;i<3;i++)box(inset,rx,.35+i*.06,.944,.81,.005,.006);
    box(steel,rx,.968,.89,1.074,.18,.085);
    box(glass,rx,.97,.939,.262,.098,.01);
    for(const dx of [-.422,-.238,.238,.422]){
        rod(chrome,rx+dx,.968,.96,.05,.062).rotation.x=Math.PI/2;
        box(ink,rx+dx,.999,.993,.005,.022,.004);
    }
    pull(rx,.803,1,.971,false,chrome,.02);
    box(glass,rx,1.078,.465,1.074,.026,.91);
    for(const dx of [-.27,.27])for(const z of [.27,.65])rod(ink,rx+dx,1.094,z,.171,.008);
    box(steel,rx,2.74,.22,.505,.94,.42);
    const hood=new T.CylinderGeometry(.35,.82,.39,4);
    hood.rotateY(Math.PI/4);
    part(hood,steel,rx,2.22,.345,1,1,.59);
    box(steel,rx,2.01,.35,1.166,.065,.704);
    box(ink,rx,2.016,.705,.195,.019,.01);
    // Red enamel kettle and a porcelain vase with individually oriented leaves.
    oval(red,-1.19,1.197,.53,.152,.12,.147);
    rod(chrome,-1.19,1.298,.53,.079,.019);
    rod(ink,-1.19,1.32,.53,.025,.03);
    rod(red,-1.035,1.233,.53,.035,.17).rotation.z=-.88;
    part(new T.TorusGeometry(.127,.013,12,40,Math.PI),ink,-1.19,1.255,.53,1,1.31,1);
    oval(snow,-1.82,1.244,.55,.115,.183,.115);
    rod(snow,-1.82,1.407,.55,.052,.104);
    for(let i=0;i<11;i++){
        const a=i*2.4,dx=.21*Math.sin(a),dz=.12*Math.cos(a),h=.22+.15*Math.cos(i*4);
        const direction=new T.Vector3(dx,h,dz);
        const leaf=oval(material(i%2?0x398471:0x205d51),-1.82+dx*.5,1.43+h*.5,.55+dz*.5,.032,direction.length()*.54,.011);
        leaf.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
    }
}

function init() {
    renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.03;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    scene.background=new T.Color(0xe5f1ff);
    const studio=new T.Scene();
    studio.background=new T.Color(.21,.26,.36);
    for(const [x,y,z,w,h,power] of [[-4,2,4,3,6,3],[3,2,4,1.7,6,2],[1.24,2,5,1.1,6,2.4],[-1.46,2,5,.54,6,1.55],[0,6,1,9,3,3],[-5,1,0,3,4,4]]){
        const m=new T.MeshBasicMaterial({side:T.DoubleSide});
        m.color.multiplyScalar(power);
        const panel=new T.Mesh(new T.PlaneGeometry(w,h),m);
        panel.position.set(x,y,z);
        panel.lookAt(0,1,0);
        studio.add(panel);
    }
    const pmrem=new T.PMREMGenerator(renderer);
    scene.environment=pmrem.fromScene(studio,.07).texture;
    pmrem.dispose();
    studio.children.forEach(mesh=>{mesh.geometry.dispose();mesh.material.dispose();});
    key=new T.DirectionalLight(0xfff5e5,2.3);
    key.position.set(-4,5,3);
    key.target.position.set(0,1,.5);
    key.castShadow=true;
    Object.assign(key.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:.1,far:16});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.setScalar(mobile.matches?1024:2048);
    key.shadow.normalBias=.003;
    key.shadow.bias=-.00015;
    scene.add(key,key.target,new T.HemisphereLight(0xf5faff,0xc4d7fa,1.05));
    kitchen();
    ready=true;
}
function draw(t) {
    const w=link.clientWidth;
    if (!w || !ready) return;
    const ratio=Math.min(Math.max(1.25, devicePixelRatio),mobile.matches?1.5:2,1440/w);
    const width=Math.round(w*ratio);
    if(canvas.width!==width)renderer.setSize(width,Math.round(width/1.5),false);
    camera.position.set(-.86+1.38*t,1.66-.19*t,7.22-.33*t);
    camera.lookAt(.04+.14*t,1.34,.69);
    renderer.render(scene,camera);
    canvas.hidden=false;
}
function stop() {
    cancelAnimationFrame(running);
    running=0;
}
function play() {
    if (!visible || failed || running || document.hidden) return;
    try {
        if(!ready) init();
        if(still.matches){draw(.5);return;}
        const from=position, to=position>.5?0:1;
        let start, last=-100;
        function tick(now) {
            start ??= now;
            const u=Math.min(1,(now-start)/4400);
            if(now-last>=(mobile.matches?40:30) || u===1){
                position=from+(to-from)*(.5-.5*Math.cos(Math.PI*u));
                draw(position);
                last=now;
            }
            running=u<1?requestAnimationFrame(tick):0;
        }
        running=requestAnimationFrame(tick);
    } catch {
        failed=true;
        canvas.hidden=true;
        renderer?.dispose();
    }
}
canvas.addEventListener('webglcontextlost',()=>{stop();failed=true;canvas.hidden=true;});
new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)play();else stop();
}).observe(link);
new ResizeObserver(()=>{if(ready && visible && !failed)draw(still.matches ? .5 : position);}).observe(link);
still.addEventListener('change',()=>{stop();play();});
document.addEventListener('visibilitychange',()=>document.hidden?stop():play());
link.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'&&!still.matches)play();});

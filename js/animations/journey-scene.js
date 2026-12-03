import * as T from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';

import { JOURNEY_START } from './journey-chapters.js';

export async function loadJourneyScene({canvas,frame,marker}) {
    const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.1,110);
    const sunDirection=new T.Vector3(-.70,.43,-.62).normalize();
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
    scene.background=afternoonSky();scene.fog=new T.FogExp2(0xc9dbe6,.013);
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
    // Large studio cards give the doors broad reflections and a narrow line across the dent.
    const studio=new T.Scene();studio.background=new T.Color(.14,.16,.19);
    function softbox(x,y,z,w,h,color,intensity){
        const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide});mat.color.multiplyScalar(intensity);
        const card=new T.Mesh(new T.PlaneGeometry(w,h),mat);
        card.position.set(x,y,z);card.lookAt(0,1,0);studio.add(card);
    }
    softbox(-5,6,5,5,4,0xfff0da,5);
    softbox(4,3,4,1.1,7,0xf0f8ff,6);
    softbox(5,4,-3,4,5,0xc1dfff,3);
    softbox(0,7,0,4,2,0xffffff,2);
    softbox(-3.8,-1.4,5,2.8,5,0xfaf3e7,3.8);
    softbox(4.1,-1.1,-5.4,1.15,5.8,0xdbe9ff,4.3);
    const pmrem=new T.PMREMGenerator(renderer);
    const lightProbe=pmrem.fromScene(studio,.035);scene.environment=lightProbe.texture;
    pmrem.dispose();studio.children.forEach(card=>{card.geometry.dispose();card.material.dispose();});
    const ground=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:0x273238,roughness:.91}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.465;ground.receiveShadow=true;scene.add(ground);
    scene.add(new T.HemisphereLight(0xc4d8e5,0x886c55,.79));
    const sun=new T.DirectionalLight(0xffedda,2.85);scene.add(sun,sun.target);
    const fill=new T.DirectionalLight(0xe3eeff,1.18);fill.position.set(4,6,8);scene.add(fill);
    const galleryLight=new T.SpotLight(0xffe1b7,53,12,.66,.78,2);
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
        [-5,-1.65,2.0,-1.4,.12,.16,13,36],[-3,-2.5,1.85,-.5,-.04,.14,11,30],
        [0,-.6,1.83,.72,.25,.22,8.7,17],[2.7,.2,1.98,.68,.60,.25,6.8,12],
        [4.32,.54,2.28,.20,.99,.22,4.65,6.4],[4.9,.57,2.39,.14,1.04,.19,4.25,5.6],
        [7.85,.43,2.26,-.35,1.10,.20,4.9,7.5],[9.05,.34,2.18,-.38,1.03,.23,5.1,8.0],
        [11.4,.7,1.81,.58,.29,.42,9.1,19],[14.4,.74,1.88,1.2,.17,.32,8.9,17],
        [16,1.34,1.68,1.58,.05,.15,9.8,23],[18.7,1.45,1.54,1.62,.025,.095,11,26],
        [20.4,.8,1.7,1.16,.23,.27,10,20.5],[22.85,.62,1.99,-.55,.22,.35,8.6,14.5],
        [25,1.01,2.22,-1.1,.18,.18,6.8,10.3],[28.45,1.12,2.28,-1.15,.10,.17,6.55,9.4],
        [30.15,.62,2.02,-.1,.31,.21,7,10],[31.5,1.52,1.91,.58,.35,.23,7.5,13],
        [33.55,8,2.18,-1,.31,.19,9.8,19],[35.05,8.45,2.45,-2.6,.12,.17,10.1,24],
        [39,8.42,2.69,-1.83,.18,.15,9.45,15.2]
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
            if(moving.has(node.name)){anchor=node;relative=identity;}
            if(node.isMesh && node!==anchor && !node.children.length && !node.morphTargetInfluences &&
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
    model.traverse(obj=>{if(obj.isMesh){obj.castShadow=!obj.material.transparent;obj.receiveShadow=true;}});
    instanceRepeatedParts(model,animations[0]);
    const trackedPallet=model.getObjectByName('Tracked_pallet_and_refrigerator');
    const trackedFridge=model.getObjectByName('Unbranded_French_door_refrigerator');
    const mixer=new T.AnimationMixer(model);
    scene.add(model);mixer.clipAction(animations[0]).play();
    const duration=animations[0].duration+JOURNEY_START-.001;
    let lastWidth=0,lastHeight=0;
    function draw(time,angle=0){
        const width=frame.clientWidth,height=frame.clientHeight;
        if(!width||!height)return;
        if(width!==lastWidth||height!==lastHeight){
            renderer.setSize(width,height,false);lastWidth=width;lastHeight=height;
        }
        const aspect=width/height;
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

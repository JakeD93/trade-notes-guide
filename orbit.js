import * as THREE from "three";
import { GLTFLoader } from "./vendor/three/GLTFLoader.js";

const $=id=>document.getElementById(id);
const stage=$("orbit-stage"),message=$("orbit-message"),start=$("orbit-start"),pause=$("orbit-pause");
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}
catch(e){message.querySelector("strong").textContent="3D graphics unavailable";message.querySelector("p").textContent="Enable WebGL in your browser to play Orbit Run.";start.disabled=true;}
if(renderer)setup();
function setup(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  stage.prepend(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x142d40);scene.fog=new THREE.FogExp2(0x142d40,.018);
  const camera=new THREE.OrthographicCamera(-9,9,6,-6,.1,100);
  camera.position.set(10,15,13);camera.lookAt(0,0,0);
  const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    const aspect=w/h,span=Math.max(14,19/aspect);camera.left=-span*aspect/2;camera.right=span*aspect/2;
    camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
  new ResizeObserver(resize).observe(stage);resize();
  scene.add(new THREE.HemisphereLight(0xb6e9ff,0x406052,2.1));
  const sun=new THREE.DirectionalLight(0xffe3b2,3);sun.position.set(4,12,7);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-10;sun.shadow.camera.right=10;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;
  sun.shadow.bias=-.0005;scene.add(sun);
  const rim=new THREE.PointLight(0x75e5d1,32,24);rim.position.set(-6,4,-6);scene.add(rim);
  const mats={};
  function mat(color,metal=0,em=0){const key=[color,metal,em].join("/");
    return mats[key]||(mats[key]=new THREE.MeshStandardMaterial({color,metalness:metal,roughness:.38,emissive:color,emissiveIntensity:em}));}
  function mesh(geo,material,x,y,z,parent=scene){
    const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function box(x,y,z,a,b,c,material,parent=scene){return mesh(new THREE.BoxGeometry(a,b,c),material,x,y,z,parent);}
  const dark=mat(0x254a53,.45),edge=mat(0x72b5a1,.45),tile=mat(0x386263,.25),tile2=mat(0x305657,.25),gold=mat(0xefb45c,.65),glow=mat(0x79e7ba,.2,.8);
  box(0,-.48,0,12.7,.7,12.7,dark);
  for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)box(x*1.1,-.08,z*1.1,1.075,.16,1.075,(x+z)%2?tile:tile2);
  for(let i=-6;i<=6;i++){
    for(const v of [-6.22,6.22]){
      box(i*.97,.01,v,.75,.08,.16,edge);box(v,.01,i*.97,.16,.08,.75,edge);
    }
  }
  const ring=mesh(new THREE.TorusGeometry(7.8,.018,8,96),glow,0,-.8,0);ring.rotation.x=Math.PI/2;
  const player=new THREE.Group();scene.add(player);
  const fallback=mesh(new THREE.CapsuleGeometry(.28,.5,4,12),mat(0x69d59e,.3),0,.55,0,player);
  new GLTFLoader().load("./art/orbit-robot.glb",g=>{
    player.remove(fallback);const robot=g.scene;robot.scale.setScalar(.7);robot.position.y=.63;
    robot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});player.add(robot);
  },undefined,()=>{});
  const sweep=new THREE.Group();scene.add(sweep);
  box(0,.24,0,9,.25,.26,mat(0xf16b59,.3,.25),sweep);
  mesh(new THREE.CylinderGeometry(.28,.38,.45,20),gold,0,.2,0,sweep);
  const gems=[];const locations=[[-4,-4],[0,-4],[4,-4],[-4,0],[4,0],[-4,4],[0,4],[4,4],[2,2],[-2,-2]];
  let round=1,lives=3,time=60,state="ready",heading=0,angle=0,found=0,need=6,keys=new Set(),inv=0,prev=0;
  const keyMap={ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};
  function hud(){
    $("orbit-round").textContent="Round "+round+" / 3";$("orbit-gems").textContent="Crystals "+found+" / "+need;
    $("orbit-time").textContent="Time "+Math.ceil(time);$("orbit-lives").textContent="Lives "+lives;
  }
  function overlay(title,desc,label){
    message.querySelector("strong").textContent=title;message.querySelector("p").textContent=desc;start.textContent=label;message.hidden=false;
  }
  function build(){
    gems.forEach(g=>scene.remove(g));gems.length=0;found=0;need=4+round*2;time=65-round*5;inv=1.2;
    player.position.set(0,0,5);angle=0;heading=Math.PI;
    for(let i=0;i<need;i++){
      const [x,z]=locations[i],g=new THREE.Group();scene.add(g);
      mesh(new THREE.OctahedronGeometry(.32,0),mat(0xffc46c,.45,.28),0,.53,0,g);
      const halo=mesh(new THREE.TorusGeometry(.29,.025,6,20),glow,0,.05,0,g);halo.rotation.x=Math.PI/2;
      g.position.set(x,0,z);g.userData.base=i;g.userData.got=false;gems.push(g);
    }hud();
  }
  function run(){state="running";message.hidden=true;pause.disabled=false;pause.textContent="Pause";keys.clear();stage.tabIndex=0;stage.focus();}
  start.addEventListener("click",()=>{
    if(state==="over"||state==="won"){round=1;lives=3;build();}
    else if(state==="between"){round++;build();}
    else if(state==="ready")build();
    run();
  });
  pause.addEventListener("click",()=>{
    if(state==="running"){state="paused";keys.clear();overlay("Paused","Take your time.","Resume");pause.textContent="Resume";}
    else if(state==="paused")run();
  });
  $("orbit-reset").addEventListener("click",()=>{round=1;lives=3;state="ready";keys.clear();build();pause.disabled=true;pause.textContent="Pause";overlay("Ready for Orbit Run?","Move with WASD or arrow keys. Collect crystals and avoid the red bar.","Start game");});
  window.addEventListener("keydown",e=>{if(state==="running"&&keyMap[e.key]){e.preventDefault();keys.add(keyMap[e.key]);}});
  window.addEventListener("keyup",e=>{if(keyMap[e.key])keys.delete(keyMap[e.key]);});
  window.addEventListener("blur",()=>{keys.clear();if(state==="running")pause.click();});
  document.querySelectorAll("[data-dir]").forEach(b=>{
    const d=b.dataset.dir;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(d);});
    for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>keys.delete(d));
  });
  function finish(kind){
    state=kind;keys.clear();pause.disabled=true;
    if(kind==="between")overlay("Arena cleared","Get ready for a faster sweeper.","Next round");
    else if(kind==="won")overlay("Orbit champion!","All three arenas cleared.","Play again");
    else overlay("Run ended","Try again to collect every crystal.","Play again");
  }
  function frame(ms){
    const dt=Math.min(.04,Math.max(0,(ms-prev)/1000));prev=ms;
    if(state==="running"){
      time=Math.max(0,time-dt);inv=Math.max(0,inv-dt);angle+=dt*(.8+round*.28);sweep.rotation.y=angle;
      let dx=Number(keys.has("right"))-Number(keys.has("left")),dz=Number(keys.has("down"))-Number(keys.has("up"));
      const len=Math.hypot(dx,dz);if(len){dx/=len;dz/=len;player.position.x=THREE.MathUtils.clamp(player.position.x+dx*dt*3.5,-5.5,5.5);
        player.position.z=THREE.MathUtils.clamp(player.position.z+dz*dt*3.5,-5.5,5.5);heading=Math.atan2(dx,dz);}
      player.rotation.y=heading;player.visible=inv<=0||Math.floor(ms/100)%2===0;
      for(const g of gems){if(g.userData.got)continue;
        g.rotation.y=ms*.0015+g.userData.base;g.children[0].position.y=.55+Math.sin(ms*.003+g.userData.base)*.08;
        if(Math.hypot(player.position.x-g.position.x,player.position.z-g.position.z)<.65){g.userData.got=true;g.visible=false;found++;}
      }
      const px=player.position.x,pz=player.position.z,along=THREE.MathUtils.clamp(px*Math.cos(angle)-pz*Math.sin(angle),-4.5,4.5);
      const sx=along*Math.cos(angle),sz=-along*Math.sin(angle);
      if(inv<=0&&Math.hypot(px-sx,pz-sz)<.48){lives--;inv=1.8;player.position.set(0,0,5);if(lives<=0)finish("over");}
      if(state==="running"&&found===need)finish(round===3?"won":"between");
      else if(state==="running"&&time<=0)finish("over");
      hud();
    }
    renderer.render(scene,camera);requestAnimationFrame(frame);
  }
  build();player.visible=true;requestAnimationFrame(frame);
}

import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// Coordinates are in Blender metres. Convert once to glTF's Y-up orientation.
const vec = ([x,y,z]) => new T.Vector3(x,z,-y);
const views = [
  ['Main house', 'House', [18,2.25,2.96], [32,-5,6.45], 19],
  ['East entrance', 'Entrance', [18.38,5.75,1.34], [23.49,4.42,1.76], 6],
  ['Oak shutters', 'Shutters', [18.46,3.3,4.12], [20.94,2.62,4.2], 4],
  ['Inner patio', 'Patio', [7.35,4.99,1.83], [5.64,-.08,7.23], 10],
  ['House & gallery', 'Gallery', [6.8,-3.3,1.3], [-15.4,-32.8,24], 32],
  ['Pool terrace', 'Pool', [-2,-33,.25], [13,-50,13], 26],
  ['Guest lodges', 'Lodges', [64,-82,0], [86,-148,53], 75],
  ['Orchard walks', 'Orchard', [78,20,0], [121,-16,48], 85],
  ['Wedding pavilion', 'Pavilion', [74,61,1.8], [91,31,13], 38],
  ['Garage & solar', 'Solar', [-24,106,1], [-13,68,24], 48],
  ['Whole estate', 'Estate', [20,-15,0], [20,-150,492], 200]
];
const $ = s=>document.querySelector(s);
const canvas=$('canvas'), nav=$('nav'), hint=$('#hint'), status=$('#status');
const number = i=>String(i).padStart(2,'0');
let current=0, renderer, controls, selectedTop=false, frame=0, move;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.04,1400);
const sun=new T.DirectionalLight(0xffebce,2.75);
const fill=new T.HemisphereLight(0xfff9ee,0xe6d6c3,1.77);
scene.add(fill,sun,sun.target);
scene.background=new T.Color(0xe4ebe9);
scene.fog=new T.FogExp2(0xf2eeE2,.006);

function draw(){
  frame=0;
  if (move){
    const t=Math.min(1,(performance.now()-move.start)/move.duration);
    const f=t*t*(3-2*t);
    controls.target.lerpVectors(move.from,move.to,f);
    camera.position.lerpVectors(move.eye,move.end,f);
    if(t===1) move=null;
    else requestDraw();
  }
  controls.update();
  const distance=controls.getDistance();
  scene.fog.density=Math.min(.01,.29/distance);
  camera.near=Math.max(.018,distance/900);
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}
function requestDraw(){
  if(!frame && renderer) frame=requestAnimationFrame(draw);
}
function lighting(){
  const span=selectedTop && current<4?36:views[current][4];
  sun.target.position.copy(vec(views[current][2]));
  sun.position.copy(sun.target.position).add(vec([.84,-.64,1.07]).multiplyScalar(span+12));
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:4*span+36});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.001*span;
  sun.shadow.bias=-.00015;
  renderer.shadowMap.needsUpdate=true;
}
function angle(top=false){
  if(!controls)return;
  selectedTop=top;
  $('#top').setAttribute('aria-pressed',String(top));
  const target=vec(views[current][2]);
  const offset=vec(views[current][3]).sub(target);
  const ratio=camera.aspect;
  if(top){
    if(current<4)target.copy(vec([7,-3,0]));
    else target.y=0;
    offset.set(0,current<4?45:offset.length()*1.14,.001);
  }
  if(ratio<1.1){
    const zoom = current===views.length-1 ? Math.max(1,.73/ratio) : top || current>=4 ? 1.1/ratio : current===3?1.18:Math.min(1.64,(1.08/ratio)**.62);
    offset.multiplyScalar(zoom);
    if(current===0 && !top)target.z-=1.62;
  }
  controls.target.copy(target);
  camera.position.copy(target).add(offset);
  controls.update();
  lighting();
  requestDraw();
}
function choose(index){
  current=(index+views.length)%views.length;
  $('#title').textContent=views[current][0];
  $('#counter').textContent='View '+number(current+1)+' / '+views.length;
  Array.from(nav.children).forEach((el,i)=>el.setAttribute('aria-current',String(i===current)));
  nav.children[current].scrollIntoView({block:'nearest',inline:'nearest'});
  move=null;
  angle();
}
function zoom(scale){
  if(!controls)return;
  const target=controls.target.clone();
  const offset=camera.position.clone().sub(target);
  offset.setLength(T.MathUtils.clamp(offset.length()*scale,controls.minDistance,controls.maxDistance));
  const end=target.clone().add(offset);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) camera.position.copy(end);
  else move={start:performance.now(),duration:250,eye:camera.position.clone(),end,from:target,to:target};
  requestDraw();
}

views.forEach(([name,label],i)=>{
  const button=document.createElement('button');
  button.title=name;
  button.setAttribute('aria-label',name);
  button.innerHTML='<img alt="" src="assets/views/'+number(i+1)+'.jpg"><span>'+label+'</span>';
  button.onclick=()=>choose(i);
  nav.append(button);
});
choose(0);
$('#prev').onclick=()=>choose(current-1);
$('#next').onclick=()=>choose(current+1);
$('#guide').onclick=()=>$('dialog').showModal();
$('#top').onclick=()=>{move=null;angle(!selectedTop)};
$('#reset').onclick=()=>choose(current);
$('#in').onclick=()=>zoom(.75);
$('#out').onclick=()=>zoom(1/.75);
if(!document.fullscreenEnabled) $('#expand').hidden=true;
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.addEventListener('fullscreenchange',()=>{
  const text=document.fullscreenElement?'Exit full screen':'Full screen';
  $('#expand').title=text;
  $('#expand').setAttribute('aria-label',text);
});
window.addEventListener('keydown',e=>{
  if($('dialog').open || e.ctrlKey || e.metaKey || e.altKey)return;
  if(e.key==='ArrowRight') choose(current+1);
  if(e.key==='ArrowLeft') choose(current-1);
  if(e.key==='+') zoom(.75);
  if(e.key==='-') zoom(1/.75);
});
function resize(){
  camera.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  camera.updateProjectionMatrix();
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  requestDraw();
}

async function start(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1.03;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  sun.castShadow=true;
  const size=innerWidth<700?1536:3072;
  sun.shadow.mapSize.set(size,size);
  controls=new OrbitControls(camera,canvas);
  controls.minDistance=.55;
  controls.maxDistance=1400;
  controls.maxPolarAngle=Math.PI*.4999;
  controls.addEventListener('change',requestDraw);
  controls.addEventListener('start',()=>{hint.hidden=true;move=null});
  resize();
  let portrait=camera.aspect<1.1;
  new ResizeObserver(()=>{
    resize();
    if(portrait!==(camera.aspect<1.1)){
      portrait=!portrait;
      angle(selectedTop);
    }
  }).observe(canvas);
  angle();
  const draco=new DRACOLoader().setDecoderPath('assets/draco/').setWorkerLimit(2);
  const model=await new GLTFLoader().setDRACOLoader(draco).loadAsync($('#download').href,e=>{
    if(e.lengthComputable)status.textContent=e.loaded===e.total?'Preparing the estate…':'Loading the estate · '+Math.round(e.loaded/e.total*100)+'%';
  });
  draco.dispose();
  model.scene.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    o.receiveShadow=!m.transparent;
    o.castShadow=!m.transparent && !m.name.includes('Property ground');
    if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    if(m.transparent) m.depthWrite=false;
    if(m.name.includes('Property ground'))m.roughness=1;
  });
  scene.add(model.scene);
  lighting();
  renderer.render(scene,camera);
  document.body.classList.add('ready');
  status.hidden=true;
  if(matchMedia('(pointer:coarse)').matches)hint.textContent='Drag to orbit · Pinch to zoom';
  hint.hidden=false;
  setTimeout(()=>hint.hidden=true,4200);
}
start().catch(e=>{
  console.error(e);
  status.textContent='3D preview unavailable. Reload the page or download the model.';
});

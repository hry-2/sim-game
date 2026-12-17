// Terrain studies use the game's character meshes in a free perspective camera.
(()=>{
const T=window.THREE,$=id=>document.getElementById(id),screen=$('world');
const setups=[
 ['千灯山城','穿过灯市，沿石阶登上第三层城楼。',0xffb565,0x48f3ea,0x172643,.53,.49,212],
 ['云海悬桥','长桥横跨断谷，下层轨道从桥底穿过。',0x7af7ee,0xff8954,0x133959,.54,.32,274],
 ['天机深井','悬空环廊围绕炉心，内外两环逆向转动。',0xff9761,0x70e6ff,0x311632,.39,.68,242]
];
const player={x:810,y:262,ang:-.3,vx:0,vy:0,inv:0};
const boss={type:'boss',x:875,y:238,r:14,spin:.3};
const G={cam:{x:680,y:160},t:0,mobs:[boss],escorts:[],parts:[],bullets:[],ebullets:[],mines:[],discs:[],drops:[]};
const state={G,ox:0,oy:0,P:player,region:0,lens:{zoom:1,k:0,slant:0},VW:320,VH:180,ARENA:{w:1680,h:2000,a:{c1:'#ff4271',c2:'#45f0ff'}},PROPS:[],STRUCTS:[],HAZ:[],PILES:[],isBoss:()=>true,yardRoofs:[],underRoof:()=>false,MOB:{boss:{col:'#ff5632'}},BUFFS:{},PART:{},PICKUPS:{}};
const camera=new T.PerspectiveCamera(44,1,1,2200);
let models,mode=-1,yaw,pitch,distance,clock=0,active=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const target=new T.WebGLRenderTarget(1,1,{samples:2});
target.texture.colorSpace=T.SRGBColorSpace;
const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{tex:{value:target.texture}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D tex;
    void main(){
      vec3 col=texture2D(tex,v).rgb;vec3 light=vec3(0.);
      for(int i=0;i<12;i++){
        float a=float(i)*2.4;vec2 off=vec2(cos(a)*.63,sin(a))*(.003+float(i)*.0017);
        vec3 c=texture2D(tex,v+off).rgb;
        light+=c*max(0.,max(c.r,max(c.g,c.b))-.39);
      }
      col=(col+light*.11)*(1.08-.82*dot(v-.5,v-.5));
      col=pow(col,vec3(.84));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
}));
quad.frustumCulled=false;
function pass({renderer,scene:world,root,floor,wet}){
  const scene=world;floor.visible=wet.visible=false;
  root.matrix.makeTranslation(-840,.7,-250);root.matrixWorldNeedsUpdate=true;
  models??=makeTerrainModels(T,scene);
  models.show(mode,clock);
  const sun=scene.children.find(o=>o.castShadow&&o.isDirectionalLight);
  sun.position.set(75,180,80);sun.target.position.set(0,0,0);
  sun.shadow.camera.far=620;sun.shadow.camera.updateProjectionMatrix();
  const t=clock,angle=yaw+Math.sin(t*.29)*.35;
  camera.aspect=screen.width/screen.height;
  camera.updateProjectionMatrix();
  const r=distance*Math.max(1,.98/camera.aspect)**.83;
  const h=mode===2?-17:mode===1?-8:8;
  camera.position.set(Math.sin(angle)*r*Math.cos(pitch),h+Math.sin(pitch)*r,Math.cos(angle)*Math.cos(pitch)*r);
  camera.lookAt(0,h,0);
  target.setSize(screen.width,screen.height);
  renderer.setRenderTarget(target);renderer.render(scene,camera);
  renderer.setRenderTarget(null);renderer.render(quad,camera);
}
const buttons=[...document.querySelectorAll('nav button')];
let dirty=true;
function select(i){
  mode=i;clock=0;dirty=true;
  const s=setups[i];[yaw,pitch,distance]=s.slice(5);
  $('title').textContent=s[0];$('caption').textContent=s[1];
  document.body.style.setProperty('--gold','#'+s[2].toString(16).padStart(6,'0'));
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(location.hash!=='#'+'ABC'[i])history.replaceState(null,'','#'+'ABC'[i]);
}
function play(value){active=value;dirty=true;$('motion').textContent=active?'暂停运镜':'自动运镜'}
buttons.forEach((b,i)=>b.onclick=()=>select(i));
$('motion').onclick=()=>play(!active);$('reset').onclick=()=>select(mode);
const fingers=new Map();
function pinch(){const [a,b]=[...fingers.values()];return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0}
function zoom(v){distance=Math.max(108,Math.min(405,distance*v));dirty=true}
screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);play(false)};
screen.onlostpointercapture=e=>fingers.delete(e.pointerId);
screen.onpointermove=e=>{
  const prev=fingers.get(e.pointerId);if(!prev)return;
  const d=pinch();fingers.set(e.pointerId,e);
  if(d)zoom(d/Math.max(1,pinch()));
  else{yaw-=(e.clientX-prev.clientX)*.007;pitch=Math.max(.12,Math.min(1.39,pitch+(e.clientY-prev.clientY)*.005))}
  dirty=true;
};
screen.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))};
function size(){
  const ratio=Math.min(devicePixelRatio,1500/Math.max(innerWidth,innerHeight));
  state.VW=Math.round(innerWidth*ratio/4);state.VH=Math.round(innerHeight*ratio/4);dirty=true;
}
window.addEventListener('resize',size);
window.onhashchange=()=>select(Math.max(0,['#A','#B','#C'].indexOf(location.hash)));
window.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')select((mode+(e.key==='ArrowRight'?1:2))%3);
};
size();select(Math.max(0,['#A','#B','#C'].indexOf(location.hash)));play(active);
let render;
try{render=makeScrapYard(T,screen,pass)}catch(e){$('caption').textContent='请启用 WebGL 后重新打开';return}
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  if((!active&&!dirty)||now-last<32)return;
  if(active)clock+=Math.min(.1,(now-last)/1000);
  last=now;dirty=false;G.t=clock;
  G.cam.x=840-state.VW/2;G.cam.y=250-state.VH/2;
  render(state);
}
requestAnimationFrame(frame);
})();

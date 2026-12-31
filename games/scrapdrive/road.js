const $=id=>document.getElementById(id),T=THREE,{sin,cos,PI}=Math
const renderer=new T.WebGLRenderer({canvas:$('cv'),antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.25,100)
let seed=1743
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
scene.background=new T.Color(0xf4d1a1)
scene.fog=new T.FogExp2(0xf4d1a1,.009)
const sky=new T.HemisphereLight(0xbcdfff,0xecaa86,.88)
scene.add(sky)
const sun=new T.DirectionalLight(0xffe5c2,3.92)
sun.position.set(-9,5,-3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.1,far:35})
sun.shadow.normalBias=.009;sun.shadow.bias=-.00016
scene.add(sun)
const rimLight=new T.DirectionalLight(0xffc38a,1.54)
rimLight.position.set(4,3,7);scene.add(rimLight)
const skyData=new Float32Array(512*256*4)
for(let j=0;j<256;j++)for(let i=0;i<512;i++){
 const h=j/256,glint=7*Math.exp(-((h-.66)**2+(i/512-.35)**2)*260)
 // Warm desert bounce, dark horizon, and long sky highlights on curved enamel.
 const horizon=Math.exp(-(((h-.563)/.032)**2))
 const streak=horizon*(.64+.36*cos(6*PI*i/512))
 const c=h<.48?[.23,.139,.086]:h<.521?[.054,.066,.077]:
  [.265+streak*2.35,.459+streak*2.27,.796+streak*2.08]
 skyData.set([...c.map(v=>v+glint),1],4*(j*512+i))
}
const env=new T.DataTexture(skyData,512,256,T.RGBAFormat,T.FloatType)
env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
scene.environment=new T.PMREMGenerator(renderer).fromEquirectangular(env).texture
const iron=0x202830,rubber=0x171e25,brass=0xba8252,paint=0xe89b2b,blue=0x469c97,chrome=0xbec8cb
function texture(base,kind){
 const a=document.createElement('canvas');a.width=a.height=512
 const g=a.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512)
 for(let i=0;i<26000;i++){
 let x=rand()*512,y=rand()*512
 g.fillStyle=rand()>.55?'#ffebc32d':'#150f102b'
 g.fillRect(x,y,rand()*4,rand()*3)
 }
 for(let i=0;i<(kind==='plate'?115:230);i++){
 let x=rand()*512,y=rand()*512
 if(kind==='plate'){
 if(i%2)x=rand()>.5?rand()*14:512-rand()*14
 for(let j=0;j<10;j++){g.fillStyle=j<6?'#7138219b':'#463a32ae';g.fillRect(x+rand()*12,y+rand()*8,rand()*6,rand()*5)}
 }else{
 g.fillStyle='#291c1422';g.beginPath();g.ellipse(x,y,rand()*10,rand()*4,1,0,7);g.fill()
 }
 }
 if(kind==='plate'){
  // Edge wear and pitted enamel.
  for(let side=0;side<4;side++){
   g.translate(512,0);g.rotate(PI/2)
   for(let i=0;i<370;i++){
    let x=rand()*512,y=rand()**5*37
    g.fillStyle='#fff4ca';g.fillRect(x,y+3,9,2)
    g.fillStyle=i%3?'#753c22':'#43352b';g.fillRect(x,y,4+rand()*14,2+rand()*6)
   }
  }
 }else{
  for(let i=0;i<9;i++){
   let x=rand()*512,y=rand()*512
   g.beginPath();g.moveTo(x,y)
   for(let j=0;j<24;j++)g.lineTo(x+=rand()*15-6,y+=rand()*12-2)
   g.strokeStyle='#24181185';g.lineWidth=1.25;g.stroke()
  }
 }
 const pixels=g.getImageData(0,0,512,512)
 for(let i=0;i<pixels.data.length;i+=4){
  const v=(rand()-.5)*(kind==='plate'?55:76)
  for(let c=0;c<3;c++)pixels.data[i+c]+=v
 }
 g.putImageData(pixels,0,0)
 const tex=new T.CanvasTexture(a);tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
const chip=texture('#ffffff','plate'),mats=new Map(),cube=pressedPanel(),tube=new T.CylinderGeometry(1,1,1,20)
function pressedPanel(){
 const geo=new T.BoxGeometry(1,1,1,3,3,3),{position,normal}=geo.attributes
 for(let i=0;i<position.count;i++){
  const v=new T.Vector3().fromBufferAttribute(position,i)
  for(const axis of ['x','y','z'])if(Math.abs(v[axis])<.4)v[axis]=Math.sign(v[axis])*.46
  const inner=v.clone().clampScalar(-.46,.46),n=v.sub(inner).normalize()
  inner.addScaledVector(n,.04)
  position.setXYZ(i,inner.x,inner.y,inner.z);normal.setXYZ(i,n.x,n.y,n.z)
 }
 return geo
}
function mat(color){
 if(color.isMaterial)return color
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,map:color===rubber?null:chip,bumpMap:chip,bumpScale:.007,roughness:color===chrome?.28:.64,metalness:color===chrome?.83:.22}))
 return mats.get(color)
}
function add(parent,obj,x=0,y=0,z=0){obj.position.set(x,y,z);parent.add(obj);return obj}
function group(p,...pos){return add(p,new T.Group(),...pos)}
function mesh(p,geo,x,y,z,w,h,d,col){
 let o=add(p,new T.Mesh(geo,mat(col)),x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o
}
function box(p,x,y,z,w,h,d,col){return mesh(p,cube,x,y,z,w,h,d,col)}
function cyl(p,x,y,z,r,h,col,axis){
 let o=mesh(p,tube,x,y,z,r,h,r,col)
 if(axis==='x')o.rotation.z=PI/2;if(axis==='z')o.rotation.x=PI/2;return o
}
// Separate the tread compound from the painted steel and polished hardware.
for(const [color,roughness,metalness,intensity] of [
 [rubber,.89,.015,.43],[0x34302e,.81,.025,.54],[chrome,.21,.86,1.38],
 [brass,.32,.76,1.17],[0x465052,.44,.64,.88],[iron,.54,.46,.72]
])Object.assign(mat(color),{roughness,metalness,envMapIntensity:intensity})
const shadowCanvas=document.createElement('canvas')
shadowCanvas.width=shadowCanvas.height=128
const ctx=shadowCanvas.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64)
fade.addColorStop(0,'#150e0bdb');fade.addColorStop(.54,'#150e0b99');fade.addColorStop(1,'transparent')
ctx.fillStyle=fade;ctx.fillRect(0,0,128,128)
const contactMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})
function contact(parent,len){
 const shade=add(parent,new T.Mesh(new T.PlaneGeometry(3.9,len),contactMat),0,.055,0)
 shade.rotation.x=-PI/2
}
const rig=group(scene),chassis=group(rig),wheels=[]
const heavy=group(chassis),rack=group(chassis),cargo=group(chassis)
let body=chassis
const view={z:-.24,y:1.19,tail:0,range:12.3,width:11.6}

contact(rig,7.6)
// Batch rigid pieces in local space. Each wheel keeps its own rotation.
function batchParts(parent){
 const sets=new Map()
 for(const m of [...parent.children]){
  if(!m.isMesh||m.isInstancedMesh)continue
  const key=m.geometry.id+'-'+m.material.id
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(m)
 }
 for(const group of sets.values()){
  if(group.length<2)continue
  const batch=new T.InstancedMesh(group[0].geometry,group[0].material,group.length)
  group.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);parent.remove(m)})
  batch.castShadow=batch.receiveShadow=true;parent.add(batch)
 }
}
const steel=0x465052,rust=0x93482b,cream=0xffe5ab
function smokedGlass(){
 const a=document.createElement('canvas');a.width=a.height=256
 const g=a.getContext('2d'),gradient=g.createLinearGradient(0,0,0,256)
 gradient.addColorStop(0,'#648698');gradient.addColorStop(.55,'#203d4b');gradient.addColorStop(.6,'#152732');gradient.addColorStop(1,'#534239')
 g.fillStyle=gradient;g.fillRect(0,0,256,256)
 g.transform(1,0,-.52,1,0,0);g.fillStyle='#fff8e329'
 for(let x of [84,212]){g.fillRect(x,0,26,256);g.fillRect(x+32,0,6,256)}
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,roughness:.099,metalness:.39,envMapIntensity:1.12})
}
const glass=smokedGlass()
const lens=new T.MeshBasicMaterial({color:new T.Color(3.7,2.19,.94)})
function truckWheel(side,z){
 const w=group(rig,side*1.035,.53,z)
 cyl(w,0,0,0,.485,.415,rubber,'x')
 const treadCount=document.body.id==='trip'?16:22
 for(let i=0;i<treadCount;i++){
  for(let d of [-1,1]){
   const a=(i+d*.16)*PI*2/treadCount
   const pad=box(w,d*.107,.486*cos(a),.486*sin(a),.235,.077,treadCount===16 ? .143 : .093,0x34302e)
   pad.rotation.set(a,.32*d,0)
  }
 }
 for(const [x,r,c] of [[.21,.423,0x292725],[.22,.338,steel],[.23,.305,brass],[.24,.265,iron],[.25,.19,steel],[.27,.104,brass]])
  cyl(w,side*x,0,0,r,.025,c,'x')
 for(let j=0;j<8;j++){
  const a=j*PI/4
  cyl(w,side*.272,.15*cos(a),.15*sin(a),.024,.036,chrome,'x')
  cyl(w,side*.244,.224*cos(a),.224*sin(a),.034,.024,rubber,'x')
 }
 batchParts(w);return w
}
// Wear follows panel edges, pits, and the height of the mud line.
const noiseGL=`
float hash2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
float grit(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
}
float layers(vec2 p){return grit(p)*.52+grit(p*3.7)*.29+grit(p*13.)*.19;}
`
function patina(color){
 const m=new T.MeshPhysicalMaterial({color,map:chip,bumpMap:chip,bumpScale:.004,metalness:.22,roughness:.36,clearcoat:.48,clearcoatRoughness:.21})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 lp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    lp=instanceMatrix*lp;
   #endif
   localP=lp.xyz;
   #include <project_vertex>`)
  s.fragmentShader='varying vec3 localP;\n'+noiseGL+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=localP.xz+localP.y*vec2(.7,1.1);
   float coarse=layers(p*5.),fine=mix(grit(p*160.),.5,.59*smoothstep(.65,2.1,length(fwidth(p))*160.));
   vec2 edge=min(vMapUv,1.-vMapUv);
   float rim=1.-smoothstep(.0,.09,min(edge.x,edge.y));
   float streak=grit(p*vec2(15.,92.));
   float wear=coarse*.59+fine*.16+rim*.32+streak*.063;
   float oxide=smoothstep(.705,.787,wear);
   float dust=clamp((1.55-max(localP.y,.84))*.19+layers(p*18.)*.23-.127,0.,.76);
   diffuseColor.rgb*=.53+.69*coarse+.23*fine;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.054,.013)*(.25+fine),oxide);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.333,.32),smoothstep(.81,.91,wear));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.27,.14),dust);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.145+.60*oxide+.55*dust+.19*fine,.16,1.);')
 }
 return m
}
const enamel=patina(paint)
mats.set(blue,patina(blue))
const plate=(...args)=>box(body,...args)
plate(0,.63,0,1.67,.34,4.93,iron)
const openCab=document.body.id==='trip'
if(openCab){
 // Leave a footwell between the firewall and the load bed.
 plate(0,1.02,-1.75,1.84,.53,1.33,steel)
 plate(0,1.02,1.30,1.84,.53,2.23,steel)
 plate(0,.813,-.45,1.85,.04,1.36,rubber)
 plate(0,1.42,.197,1.87,.48,.08,enamel)
 plate(0,1.42,-1.13,1.87,.48,.10,enamel)
}else plate(0,1.02,0,1.84,.53,4.83,steel)
if(!openCab)plate(0,1.41,-1.78,1.64,.36,1.31,enamel)
if(!openCab)plate(0,1.668,-1.78,.37,.016,1.29,cream)
if(!openCab)plate(0,1.4,-.49,1.88,.46,1.46,enamel)
// Tapered windscreen and steel window pillars.
const pane=cube.clone(),points=pane.attributes.position
for(let i=0;i<points.count;i++){
 const t=points.getY(i)+.5
 points.setX(i,points.getX(i)*(1-.1*t))
 if(points.getZ(i)<0)points.setZ(i,points.getZ(i)+t*.145)
}
pane.computeVertexNormals()
if(!openCab)mesh(body,pane,0,1.935,-.49,1.86,.68,1.49,glass)
if(!openCab){
plate(0,2.29,-.4,1.9,.145,1.47,enamel)
plate(0,2.441,-.4,.37,.012,1.47,blue)
plate(0,2.37,-1.153,1.62,.06,.16,iron)
plate(0,1.94,-1.14,.052,.714,.055,iron).rotation.x=.31
}
plate(0,1.94,.26,1.88,.71,.07,enamel)
plate(0,1.93,.303,1.4,.47,.035,iron)
plate(0,1.93,.33,1.29,.39,.03,glass)
for(let x of [-.45,0,.45])plate(x,1.93,.36,.035,.43,.04,steel)
plate(0,1.29,1.34,1.85,.06,2.12,iron)
for(let i=0;i<9;i++)plate((i-4)*.198,1.33,1.34,.19,.057,2.04,[0x76513a,0x946447,0x845932][i%3])
for(let d of [-1,1]){
 for(const z of (openCab?[-1.74,.7,2.06]:[-1.68,.94,1.99])){
  wheels.push(truckWheel(d,z))
  if(openCab)continue
  plate(d*1.02,1.14,z,.55,.125,1.05,enamel)
  plate(d*1.29,1.115,z,.035,.08,.97,steel)
 }
 if(!openCab)for(let z of [-2.29,-1.07])plate(d*1.02,1.01,z,.54,.14,.36,enamel).rotation.x=z<-2?.72:-.72
 const pillar=plate(d*.89,1.925,-1.13,.093,.73,.097,enamel)
 pillar.rotation.set(.31,0,d*.13)
 for(let z of (openCab?[.2]:[-.26,.2]))plate(d*.89,1.94,z,.08,.71,.09,enamel).rotation.z=d*.13
 if(!openCab){
  plate(d*.945,1.37,-.56,.05,.51,1.04,enamel)
  plate(d*.98,1.39,-.75,.022,.45,.22,blue)
  plate(d*.97,1.1,-.56,.06,.055,1.09,steel)
 }
 for(let j=0;j<6;j++){
  plate(d*.52,1.645,-2.17+j*.113,.32,.038,.056,steel).rotation.x=-.28
  plate(d*1.04,.85,-.92+j*.18,.34,.038,.05,steel)
 }
 plate(d*1.03,.79,-.45,.34,.09,1.38,chrome)
 plate(d*.95,1.49,1.33,.12,.38,2.18,enamel)
 plate(d*.95,1.7,1.33,.14,.06,2.18,iron)
 for(let j=0;j<3;j++)plate(d*1.01,1.4+j*.09,1.35,.025,.03,1.92,brass)
body=rack
 for(let y of [2.37,2.49])plate(d*.82,y,-.38,.047,.044,1.34,iron)
 for(let z of [-.97,-.4,.21])plate(d*.82,2.43,z,.054,.15,.05,steel)
 for(let j=0;j<4;j++)plate(d*(.31+j*.12),2.37,-.39,.043,.034,1.21,brass)
body=chassis
body=heavy
 cyl(body,d*.82,2.02,.53,.079,1.49,iron)
 cyl(body,d*.82,1.92,.53,.115,.71,steel)
 for(let y of [1.63,2.21,2.71])cyl(body,d*.82,y,.53,.127,.055,brass)
 cyl(body,d*.82,2.769,.53,.062,.017,0x131211)
body=chassis
 plate(d*.85,1.09,2.45,.31,.26,.14,iron)
 plate(d*.85,1.09,2.53,.24,.19,.045,0xeb3722)
 plate(d*1.04,.59,2.49,.44,.54,.043,rubber)
 plate(d*.74,1.29,-2.44,.405,.37,.12,iron)
 cyl(body,d*.74,1.29,-2.53,.155,.095,chrome,'z')
 cyl(body,d*.74,1.29,-2.59,.121,.04,lens,'z')
 plate(d*.89,.83,2.53,.21,.13,.14,brass)
}
plate(0,1.22,-2.46,1.086,.69,.09,rubber)
if(!openCab)for(let i=-5;i<=5;i++)plate(i*.093,1.22,-2.52,.044,.59,.067,chrome)
plate(0,.77,2.48,2.13,.21,.18,iron)
plate(0,1.45,2.36,1.8,.35,.12,enamel)
plate(0,1.45,2.44,.49,.16,.04,cream)
for(let x=-.68;x<=.71;x+=.27)cyl(body,x,1.38,2.43,.03,.04,chrome,'z')
body=heavy
// Salvaged plough with replaceable cutting edge and gussets.
for(let d of [-1,1]){
 plate(d*.64,.65,-2.69,.16,.2,.82,steel)
 plate(d*1.31,.77,-2.91,.085,.84,.36,rust).rotation.x=.21
}
plate(0,.75,-3,2.6,.83,.122,steel).rotation.x=.21
plate(0,.36,-3.11,2.73,.12,.18,chrome)
plate(0,1.15,-2.92,2.69,.084,.17,enamel)
for(let i=-6;i<=6;i++){
 plate(i*.196,.96,-3.028,.101,.278,.032,i%2?paint:rubber).rotation.set(.21,0,-.42)
 cyl(body,i*.196,.44,-3.15,.032,.045,brass,'z')
 if(i%2===0)plate(i*.196,.75,-2.9,.055,.78,.16,rust).rotation.x=.21
}
if(openCab)for(const part of heavy.children)if(part.position.z < -2.4)part.position.y-=.145
body=chassis
// Riveted running boards, rear step, mirrors and lamps.
for(let d of [-1,1]){
 if(!openCab){
  box(body,d*1.08,1.94,-.95,.28,.06,.08,iron)
  box(body,d*1.2,1.99,-.95,.11,.24,.21,chrome)
  box(body,d*.99,1.59,-.12,.065,.06,.19,chrome)
  box(body,d*.98,1.72,-.11,.04,.035,.42,brass)
 }
 for(let z of [.65,1.33,2.12]){
 box(body,d*1.03,1.47,z,.045,.43,.055,brass)
 cyl(body,d*1.07,1.58,z,.04,.035,chrome,'x')
 }
 box(body,d*.87,1.1,2.56,.23,.055,.02,0xffcd71)
}
body=rack
for(let x of [-.64,-.32,0,.32,.64]){
 cyl(body,x,2.46,-1.17,.118,.17,iron,'z')
 cyl(body,x,2.46,-1.26,.096,.02,0xffe2ab,'z')
}
body=chassis
box(body,0,.68,2.64,.16,.11,.32,iron)
cyl(body,0,.76,2.77,.105,.15,chrome)
function pipe(points,r,c){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 mesh(body,new T.TubeGeometry(curve,32,r,8),0,0,0,1,1,1,c)
}
for(const d of [-1,1]){
 const x=d*1.303
if(!openCab){
 pipe([[x,.74,-2.32],[x,1.16,-2.06],[x,1.21,-1.68],[x,1.16,-1.3],[x,.74,-1.04]],.041,steel)
 pipe([[x,.67,.32],[x,1.17,.6],[x,1.21,1.42],[x,1.17,2.29],[x,.67,2.56]],.042,steel)
}
 pipe([[d*.92,.82,-1.04],[d*1.26,.74,-.94],[d*1.26,.74,.04],[d*.93,.83,.21]],.053,chrome)
body=heavy
 for(let j=0;j<9;j++)cyl(body,d*.82,1.68+j*.06,.53,.119,.023,brass)
body=chassis
 for(let j=0;j<5;j++)plate(d*.93,1.26+j*.05,-1.91,.03,.022,.42,iron)
 if(!openCab)for(let z of [-1.68,.94,1.99]){
  const pad=add(rig,new T.Mesh(new T.PlaneGeometry(.97,1.13),contactMat),d*1.02,.024,z)
  pad.rotation.x=-PI/2
 }
}
body=cargo
// Reclaimed fuel cans, strapped luggage, spare wheel.
for(let z of [.96,1.38]){
 plate(.58,1.77,z,.48,.83,.35,0x637966)
 for(let a of [-.59,.59])plate(.83,1.76,z,.027,.59,.046,iron).rotation.x=a
 plate(.58,2.21,z,.29,.07,.09,steel)
 cyl(body,.41,2.19,z,.052,.12,rust)
}
plate(-.31,1.64,.99,.93,.57,.63,0x977446)
for(let x of [-.59,-.04])plate(x,1.65,.99,.074,.6,.65,steel)
const spare=truckWheel(1,0)
spare.position.set(-.22,1.64,1.81);spare.rotation.z=PI/2
plate(-.22,1.94,1.81,1.11,.045,.092,brass)
for(let d of [-1,1])pipe([[d*.77,1.72,2.33],[d*.62,1.79,2.05],[d*.4,1.97,1.81]],.026,0xba905d)
body=chassis
// Rolled steel hood, enamel brow and the front recovery bar.
const ivory=patina(0xefe0b3),petrol=patina(0x176167)
const amberLamp=new T.MeshBasicMaterial({color:new T.Color(2.6,.79,.093)})
function rolledPanel(parent,x,y,z,w,h,l,r,finish){
 const shape=new T.Shape()
 shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h-r)
 shape.quadraticCurveTo(w/2,h,w/2-r,h);shape.lineTo(-w/2+r,h)
 shape.quadraticCurveTo(-w/2,h,-w/2,h-r);shape.closePath()
 const shell=new T.ExtrudeGeometry(shape,{depth:l,bevelSize:.016,bevelThickness:.016,bevelSegments:3,curveSegments:8})
 // Map the top and the two end caps separately so only real edges wear.
 const {position,normal,uv}=shell.attributes
 for(let i=0;i<position.count;i++){
  const across=position.getX(i)/w+.5,along=position.getZ(i)/l
  const end=Math.abs(normal.getZ(i))>.7,side=Math.abs(normal.getX(i))>.7
  uv.setXY(i,T.MathUtils.clamp(side?along:across,0,1),T.MathUtils.clamp(end||side?position.getY(i)/h:along,0,1))
 }
 shell.translate(x,y,z-l/2)
 mesh(parent,shell,0,0,0,1,1,1,finish)
}
if(!openCab)rolledPanel(chassis,0,1.26,-1.786,1.71,.38,1.31,.21,enamel)
if(!openCab)rolledPanel(chassis,0,2.256,-.412,1.98,.163,1.52,.105,ivory)
for(const d of [-1,1]){
 for(let i=0;i<3;i++)plate(d*(.34+i*.19),2.438,-.36,.076,.026,1.087,ivory)
 for(const z of [-.92,.223])plate(d*.877,2.423,z,.117,.034,.075,steel)
}
if(!openCab)plate(0,2.247,-1.207,1.99,.055,.267,petrol).rotation.x=-.15
for(let i=-2;i<=2;i++){
 const x=i*.34
 plate(x,2.438,-1.098,.164,.082,.21,iron)
 plate(x,2.448,-1.209,.124,.054,.045,amberLamp)
}
for(const d of [-1,1]){
 // Split wipers, hood clasps and replaceable fender lips.
 plate(d*.435,1.718,-1.234,.67,.027,.029,rubber).rotation.z=d*.091
 plate(d*.532,1.679,-1.244,.31,.024,.035,iron).rotation.z=-d*.32
 plate(d*.84,1.412,-2.21,.067,.21,.087,steel)
 plate(d*.884,1.437,-2.21,.026,.083,.105,chrome)
if(!openCab){
 for(let z of [-1.68,1.45]){
  const length=z<0?1.09:2.17
  plate(d*1.026,1.215,z,.58,.058,length,petrol)
  plate(d*1.312,1.19,z,.038,.09,length,ivory)
 }
}
 for(let j=0;j<3;j++)plate(d*1.029,1.406,1.91+j*.127,.026,.283,.062,ivory).rotation.x=.37
 cyl(body,d*.74,1.29,-2.597,.163,.061,iron,'z')
 cyl(body,d*.74,1.29,-2.639,.132,.036,lens,'z')
 for(let i=-1;i<=1;i++)plate(d*.74,1.29+.068*i,-2.662,.258-.038*Math.abs(i),.012,.017,steel)
 cyl(body,d*1.075,1.087,-2.41,.071,.062,amberLamp,'z')
 pipe([[d*.83,.728,-2.68],[d*.61,.91,-2.71],[d*.485,1.39,-2.71],[d*.345,1.494,-2.71],[0,1.494,-2.71]],.045,iron)
 plate(d*.471,.91,-2.68,.113,.385,.16,iron).rotation.z=-d*.17
 cyl(body,d*.47,.942,-2.778,.039,.044,chrome,'z')
 plate(d*.72,.747,-2.707,.119,.13,.136,iron)
 const loop=mesh(body,new T.TorusGeometry(.089,.024,8,24),d*.72,.658,-2.741,1,1,1,0xf97324)
 loop.rotation.x=.45
}
if(!openCab)plate(0,1.027,-2.724,.99,.054,.061,steel)
plate(0,1.266,-2.574,.267,.125,.035,petrol)
plate(0,1.266,-2.598,.069,.069,.018,cream).rotation.z=.785
const label=document.createElement('canvas');label.width=384;label.height=112
const pen=label.getContext('2d');pen.fillStyle='#2a241e';pen.fillRect(0,0,384,112)
pen.fillStyle='#f4cf88';pen.font='900 84px monospace';pen.fillText('AZ • 07',14,86)
// Sweep a rolled panel over a grid. Consistent UVs keep wear along the seams.
function panelSurface(parent,material,cols,rows,point){
 const xyz=[],uv=[],indices=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows
  xyz.push(...point(u,v));uv.push(u,v)
  const a=j*(cols+1)+i,b=a+cols+1
  if(i<cols&&j<rows)indices.push(a,a+1,b,b,a+1,b+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return mesh(parent,geo,0,0,0,1,1,1,material)
}
const bonnetHinge=group(chassis,0,1.68,-1.30)
let bonnetSkin,cabRoof
if(openCab){
 // A recessed grille and a rolled chrome rim under the bonnet.
 plate(0,1.281,-2.561,1.093,.545,.053,iron)
 for(let i=-4;i<=4;i++)plate(i*.107,1.286,-2.61+.048*(i/4)**2,.049,.484-.005*i*i,.06,brass)
 for(const d of [-1,1]){
  pipe([[0,1.57,-2.609],[d*.415,1.532,-2.57],[d*.548,1.417,-2.561],[d*.496,1.063,-2.571],[d*.362,1.018,-2.586],[0,1.008,-2.603]],.044,ivory)
 }
 // Domed cab, raked wraparound windshield and crowned bonnet.
 cabRoof=panelSurface(chassis,ivory,28,18,(u,v)=>{
  const a=u*PI,b=v*PI
  return [1.041*Math.cos(a),2.211+.258*Math.pow(sin(a)*sin(b),.51),-.411-.847*cos(b)]
 })
 panelSurface(chassis,glass,26,8,(u,v)=>{
  const t=1-2*u
  return [t*(.928-.067*v),1.608+.66*v,-1.365+.246*v+.137*t*t]
 })
 for(const y of [0,1]){
  const path=[]
  for(let i=-8;i<=8;i++){
   const t=i/8
   path.push([t*(.928-.067*y),1.608+.66*y,-1.365+.246*y+.137*t*t])
  }
  pipe(path,y ? .062 : .036,ivory)
 }
 for(const d of [-1,1])pipe([[d*.939,1.591,-1.23],[d*.918,1.96,-1.103],[d*.858,2.227,-.987],[d*.79,2.29,-.968]],.069,ivory)
 bonnetSkin=panelSurface(bonnetHinge,petrol,24,18,(u,v)=>{
  const t=1-2*u
  return [.89*t,-.35+.414*Math.pow(sin(PI*u),.45)*Math.pow(sin(PI*v*.61),.36),-1.31+1.41*v+.11*t*t]
 })
}
const idTex=new T.CanvasTexture(label);idTex.colorSpace=T.SRGBColorSpace
add(body,new T.Mesh(new T.PlaneGeometry(.53,.168),new T.MeshStandardMaterial({map:idTex})),0,1.45,2.464)
;[heavy,rack,cargo,chassis].forEach(batchParts)
// Seamless tyre marks and branching tar seams.
const mask=document.createElement('canvas');mask.width=1024;mask.height=2048
const ink=mask.getContext('2d');ink.fillStyle='white';ink.fillRect(0,0,1024,2048)
function fissure(x,y,a,n){
 ink.beginPath();ink.moveTo(x,y)
 const branch=[]
 for(let i=0;i<n;i++){
  a+=(rand()-.5)*1.12;x+=cos(a)*8;y+=sin(a)*8;ink.lineTo(x,y)
  if(n>15&&rand()<.095)branch.push([x,y,a+1,11])
 }
 for(let w of [7,2]){ink.strokeStyle=w===7?'#4a362927':'#211b18a0';ink.lineWidth=w;ink.stroke()}
 branch.forEach(args=>fissure(...args))
}
for(let j=0;j<43;j++)fissure(rand()*1024,rand()*2048,rand()*6,12+rand()*41)
for(let i=0;i<2048;i+=3)for(let x of [142,339,678,867]){
 ink.fillStyle='#19131615';ink.fillRect(x+sin(i*PI/1024)*26,i,38,3)
}
const seams=new T.CanvasTexture(mask);seams.wrapS=seams.wrapT=T.RepeatWrapping
const offset={value:0}
const terrainTint={value:new T.Color(1,1,1)},terrainAcross={value:0}
const asphalt=new T.MeshStandardMaterial({map:seams,roughness:.89})
asphalt.onBeforeCompile=s=>{
 s.uniforms.travel=offset
 s.uniforms.terrainTint=terrainTint
 s.uniforms.terrainAcross=terrainAcross
 s.uniforms.splitRoad={value:view.splitRoad?1:0}
 s.fragmentShader='uniform vec3 terrainTint; uniform float terrainAcross; uniform float splitRoad; uniform float travel;\n'+noiseGL+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 p=(vMapUv-.5)*vec2(120.,120.);p+=vec2(terrainAcross,travel);
 float x=abs(p.x),grain=mix(grit(p*83.),.5,.76*smoothstep(.35,1.65,length(fwidth(p))*83.)),mottle=layers(p*.85),dirt=layers(p*9.);
 float branch=splitRoad*smoothstep(0.,20.,min(p.y-218.,266.-p.y));
 x=abs(x-5.7*branch);
 float width=4.27-1.42*branch;
 float dust=smoothstep(width+.05,width+.85,x+1.1*(dirt-.5)+.9*(mottle-.5));
 float paintMask=smoothstep(.31,.55,dirt*.55+grain*.45);
 float stripe=(1.-smoothstep(.066,.079,x))*step(2.3,mod(p.y,4.));
 float border=1.-smoothstep(.045,.065,abs(x-width));
 float tracks=abs(abs(x-2.14+.095*sin(p.y*.54))-.946);
 float rut=1.-smoothstep(.09,.33,tracks+.07*(dirt-.5));
 float patches=layers(p*vec2(1.54,.63)+3.);
 float chipEdge=layers(p*23.);
 float wet=smoothstep(.568,.659,patches+.124*rut+.063*(chipEdge-.5));
 float repair=1.-smoothstep(.78,.85,max(abs(mod(p.y+3.,8.)-4.)*.69,abs(p.x-2.96)*1.48)+.19*dirt);
 vec3 tar=mix(vec3(.041,.053,.065),vec3(.121,.134,.14),mottle)*(.59+dirt*.65);
 tar*=1.-.27*rut-.27*repair;
 tar=mix(tar,vec3(.93,.451,.063),stripe*paintMask);
 tar=mix(tar,vec3(.89,.781,.559),border*paintMask);
 tar*=texture2D(map,p/vec2(10.,20.)+.5).rgb;
 tar=mix(tar,vec3(.019,.026,.038)+vec3(.035,.052,.066)*smoothstep(.2,.85,mottle),wet*(1.-.76*max(border,stripe)));
 vec3 sand=mix(vec3(.43,.203,.088),vec3(.75,.494,.253),mottle)*(.44+.86*dirt)*terrainTint;
 float drift=smoothstep(width-1.02,width+.53,x+1.3*(patches-.5)+.37*(dirt-.5));
 diffuseColor.rgb=mix(mix(tar,sand,.48*drift),sand,dust)*(.64+grain*.73);
 wet*=1.-dust;

`)
 .replace('#include <opaque_fragment>','outgoingLight/=1.+wet*.84*outgoingLight;\n#include <opaque_fragment>\n gl_FragColor.a=1.-wet;')
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.58+.29*dirt+.1*dust,.183,wet);')
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(dFdx(grain),dFdy(grain),0.)*mix(.18,.013,wet));')
}
const ground=add(scene,new T.Mesh(new T.PlaneGeometry(120,120),asphalt))
ground.rotation.x=-PI/2;ground.receiveShadow=true
const verge=group(scene)
function scatter(geo,count,fn){
 const m=add(verge,new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),count))
 const o=new T.Object3D()
 for(let i=0;i<count;i++){
  const col=fn(o,i)
  if(openCab&&o.position.x>5.18&&o.position.x<14.72&&(o.position.z>-3&&o.position.z<5.92||Math.abs(o.position.z+30)<7.3))o.position.y=-1
  o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(col).multiplyScalar(.54+rand()*.71))
 }
 m.castShadow=m.receiveShadow=true
}
scatter(new T.DodecahedronGeometry(.5),4600,o=>{
 const r=.028+rand()**7*.47
 o.position.set((rand()<.5?-1:1)*(4.47+rand()**2*12+r),r*.14,rand()*60-40)
 o.scale.set(r,r*.74,r*1.23);o.rotation.set(rand(),rand()*6,rand());return rand()<.5?0xc29470:0x967564
})
let gx,gz
scatter(new T.ConeGeometry(.019,1,4),12000,(o,i)=>{
 if(i%24===0){gx=(rand()<.5?-1:1)*(4.69+rand()**2*8);gz=rand()*60-40}
 const a=rand()*6.28,r=rand()*.23
 o.position.set(gx+r*cos(a),.086,gz+r*sin(a));o.rotation.set(sin(a)*r*6,0,-cos(a)*r*6)
 o.scale.set(1,.23+rand()*.29,1);return rand()<.25?0x957235:0xebbf64
})
for(let i=-4;i<2;i++)for(let d of [-1,1]){
 const z=i*10+d*2.5,x=d*4.96
 if(openCab&&d>0&&Math.abs(z+30)<7.6)continue
 box(verge,x,.46,z,.115,1,.12,0xd7c8a9)
 box(verge,x,.83,z,.126,.18,.13,iron)
 box(verge,x,.83,z,.085,.104,.145,0xff7226)
 const h=1.13+rand()*1.52,q=d*(5.9+rand()*2.9)
 if(openCab&&(Math.abs(z)<3||z===-37.5))continue
 for(let j of [-1,0,1]){
  const y=h*(j===0?1:.32),u=q+j*.4,b=j===0?0:h*(.36+j*.095)
  cyl(verge,u,b+y/2,z,.114,y,0x637841)
  mesh(verge,new T.SphereGeometry(.116,10,8),u,b+y,z,1,1,1,0x637841)
  if(j)cyl(verge,q+j*.2,b,z,.106,.52,0x637841,'x')
  for(let k=0;k<7;k++)cyl(verge,u+.11*cos(k*.9),b+y/2,z+.11*sin(k*.9),.014,y,0x8b944f)
 }
}
// Interrupted galvanized crash barriers, with paired reflectors on the posts.
for(const d of [-1,1])for(const center of (openCab?[-29,-11,9]:[-31,-10,7])){
 if(openCab&&d>0&&center===-29)continue
 const x=d*6.46
 for(let i=-3;i<=3;i++){
  const z=center+1.85*i
  box(verge,x,.41,z,.118,.91,.133,steel)
  box(verge,x-d*.081,.78,z,.07,.158,.122,cream)
  box(verge,x-d*.121,.78,z,.024,.081,.114,0xe85c22)
 }
 for(const y of [.435,.566])box(verge,x-d*.107,y,center,.085,.163,11.51,chrome).rotation.z=(y>.5?1:-1)*.35
 for(const end of [-1,1]){
  box(verge,x-d*.116,.501,center+end*5.72,.15,.335,.268,0xcc5428)
  box(verge,x-d*.198,.501,center+end*5.72,.028,.332,.087,cream).rotation.x=.38
 }
}
batchParts(verge)
// Identical 60 m strips swap only outside the camera frustum.
const nextStrip=verge.clone();nextStrip.position.z=60
scene.add(nextStrip)
const soft=document.createElement('canvas');soft.width=soft.height=128
const cloud=soft.getContext('2d')
cloud.drawImage(shadowCanvas,0,0);cloud.globalCompositeOperation='source-in'
cloud.fillStyle='white';cloud.fillRect(0,0,128,128)
const plume=new T.CanvasTexture(soft)
const dustCloud=Array.from({length:42},(_,i)=>{
 const sprite=add(scene,new T.Sprite(new T.SpriteMaterial({map:plume,color:0xffca90,transparent:true,depthWrite:false})))
 sprite.visible=false
 return sprite
})
const qualityButton=$('roadQuality')
const qualityNames=['均衡','精细','流畅']
let quality=0
if(qualityButton){
 try{quality=qualityNames.indexOf(localStorage.getItem('saltroad.quality'));if(quality<0)quality=0}catch{}
 qualityButton.onclick=()=>{
  quality=(quality+1)%qualityNames.length
  try{localStorage.setItem('saltroad.quality',qualityNames[quality])}catch{}
  resize()
 }
}
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:2})
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const uniforms={moonlight:{value:0},projectionScale:{value:new T.Vector2()},roadUp:{value:new T.Vector3()},colorTex:{value:rt.texture},depthTex:{value:rt.depthTexture},px:{value:new T.Vector2()},focus:{value:10}}
// On phones use the lit colour buffer directly. No depth reads for occlusion,
 // focus blur or puddle reflections, even on drivers that round sampled depth.
const phonePost=matchMedia('(any-pointer:coarse), (max-width:780px), (max-height:540px)')
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
 defines:{PHONE_POST:Number(phonePost.matches),ECONOMY:0},
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 uv0;
 // Mobile sampler precision can quantize a flat road into false occlusion bands.
 uniform highp sampler2D depthTex;
 uniform highp sampler2D colorTex;
 uniform vec2 px;
 uniform float focus;
 uniform float moonlight;
 float dist(vec2 p){return 25./(100.-99.75*texture2D(depthTex,p).r);}
 uniform vec2 projectionScale;
 uniform vec3 roadUp;
 // The opaque road stores its wetness in the unused alpha channel.
 vec3 puddle(vec3 base,float wet,float z){
  if(wet<.04)return base;
  vec3 eye=vec3((uv0*2.-1.)/projectionScale,-1.)*z;
  vec3 ray=reflect(normalize(eye),roadUp);
  float grazing=1.-max(0.,dot(roadUp,ray));
  float t=.035;
  for(int i=0;i<23;i++){
   vec3 q=eye+t*ray;
   vec2 uv=.5-.5*projectionScale*q.xy/q.z;
   if(any(greaterThan(abs(uv-.5),vec2(.5))))break;
   float dz=-q.z-dist(uv);
   if(dz>0.&&dz<.09+t*.24){
    vec2 edge=smoothstep(vec2(0.),vec2(.085),min(uv,1.-uv));
    vec3 hit=texture2D(colorTex,uv).rgb;
    return mix(base,min(hit,vec3(2.)),edge.x*edge.y*wet*(.26+.5*grazing*grazing));
   }
   t=t*1.162+.024;
  }
  return base;
 }
 // Directional edge filtering in linear light. Reject averages outside local contrast.
 float luma(vec3 c){return sqrt(dot(c,vec3(.299,.587,.114)));}
 vec3 filterEdge(vec3 center){
  vec2 t=px*.75;
  vec4 l=vec4(luma(texture2D(colorTex,uv0-t).rgb),
              luma(texture2D(colorTex,uv0+vec2(t.x,-t.y)).rgb),
              luma(texture2D(colorTex,uv0+vec2(-t.x,t.y)).rgb),
              luma(texture2D(colorTex,uv0+t).rgb));
  float lo=min(min(l.x,l.y),min(l.z,l.w)),hi=max(max(l.x,l.y),max(l.z,l.w));
  vec2 dir=vec2(l.z+l.w-l.x-l.y,l.x+l.z-l.y-l.w);
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.055),-3.,3.)*px;
  vec3 a=.5*(texture2D(colorTex,uv0-dir*.167).rgb+texture2D(colorTex,uv0+dir*.167).rgb);
  vec3 b=.5*a+.25*(texture2D(colorTex,uv0-dir*.5).rgb+texture2D(colorTex,uv0+dir*.5).rgb);
  float lum=luma(b);
  return mix(center,lum<lo||lum>hi?a:b,smoothstep(.046,.19,hi-lo)*.84);
 }
 void main(){
  #if ECONOMY
  vec3 col=texture2D(colorTex,uv0).rgb;
  #elif PHONE_POST
  vec2 d=px*.245;
  vec3 base=.25*(texture2D(colorTex,uv0+d).rgb+texture2D(colorTex,uv0-d).rgb+
                  texture2D(colorTex,uv0+vec2(d.x,-d.y)).rgb+texture2D(colorTex,uv0+vec2(-d.x,d.y)).rgb);
  vec3 col=filterEdge(base);
  vec3 glow=vec3(0.);
  for(int i=0;i<8;i++){
   float a=float(i)*2.4;
   vec2 v=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/8.)*px;
   glow+=clamp(texture2D(colorTex,uv0+v*9.).rgb-1.22,0.,2.4);
  }
  col+=glow*.046;
  #else
  float z=dist(uv0),blur=clamp((abs(z-focus)-max(2.1,focus*.16))*1.13,0.,7.);
  vec3 col=texture2D(colorTex,uv0).rgb;
  vec3 glow=vec3(0.);
  vec3 eyePos=vec3((uv0*2.-1.)/projectionScale,-1.)*z;
  float occ=0.;
  for(int i=0;i<16;i++){
   float a=float(i)*2.4;
   vec2 v=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.)*px;
   glow+=clamp(texture2D(colorTex,uv0+v*13.).rgb-1.04,0.,1.9);
   // Compare heights above the local horizontal plane, not distance from the eye.
   vec2 sampleUV=uv0+v*14.;
   vec3 sampleRay=vec3((sampleUV*2.-1.)/projectionScale,-1.);
   float dz=dot(roadUp,sampleRay*dist(sampleUV)-eyePos);
   occ+=smoothstep(.09,.29,dz)*(1.-smoothstep(.32,1.3,dz));
   col+=texture2D(colorTex,uv0+v*(blur+.54)).rgb;
  }
  col=col/17.*(1.-min(.53,occ*.077));
  col=puddle(col,1.-texture2D(colorTex,uv0).a,z);
  col+=glow*.022;
  #endif
  float shade=1.-smoothstep(.016,.34,dot(col,vec3(.21,.72,.07)));
  col*=mix(vec3(1.053,1.,.936),vec3(.817,.873,.937),shade);
  col+=vec3(.0006,.0017,.0028);
  float unlit=1.-smoothstep(.23,1.5,col.r-col.b);
  col*=mix(vec3(1.),vec3(.41,.56,.81),moonlight*unlit);
  col*=.83-.61*dot(uv0-.5,uv0-.5);
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
})))
let yaw=2.35,pitch=.46,zoom=1,drag=null,run=false,night=false,travel=0,last=performance.now(),dirty=true
function resize(){
 const material=post.children[0].material
 if(qualityButton)qualityButton.textContent='画质 · '+qualityNames[quality]
 const simple=Number(quality===2),mobile=Number(phonePost.matches)
 if(material.defines.PHONE_POST!==mobile||material.defines.ECONOMY!==simple){
  Object.assign(material.defines,{PHONE_POST:mobile,ECONOMY:simple})
  material.needsUpdate=true
 }
 const w=innerWidth,h=innerHeight
 const [density,budget]=quality===2?[1.1,1050000]:quality===1?[2.25,3800000]:[1.75,2900000]
 renderer.setPixelRatio(Math.min(quality===1?Math.max(devicePixelRatio,1.5):devicePixelRatio,density,Math.sqrt(budget/(w*h))))
 renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()
 rt.setSize(cv.width,cv.height);uniforms.px.value.set(1/cv.width,1/cv.height);dirty=true
}
onresize=resize;resize()
if(!$('trip')&&!$('wardrobe')){
$('front').onclick=()=>{yaw=2.35;pitch=.46;zoom=1;dirty=true}
$('rear').onclick=()=>{yaw=.41;pitch=.72;zoom=1.29;dirty=true}
$('play').onclick=()=>{
 run=!run;$('play').textContent=run?'Ⅱ 停车':'▶ 行驶';$('speed').textContent=run?'36 KM/H':'00 KM/H'
 if(run)$('rear').click()
 dirty=true
}
$('light').onclick=()=>{
 night=!night;sun.position.set(night?8:-9,night?11:5,night?-5:-3);rimLight.visible=!night
 sun.color.setHex(night?0xf6faff:0xffe0b2);sun.intensity=night?2.85:3.92;dirty=true
}
}
// Only contacts that started on the scene participate. The sticks own theirs.
const cameraContacts=new Map()
let pinch=null
function fingerSpan(){
 const [a,b]=cameraContacts.values()
 return Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))
}
function cameraZoom(value){
 zoom=T.MathUtils.clamp(value,.63,2.1)
 dirty=true
}
cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId)
 cameraContacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(cameraContacts.size===1)drag=[e.clientX,e.clientY,yaw,pitch]
 else{
  drag=null
  pinch={span:fingerSpan(),zoom}
 }
}
cv.onpointermove=e=>{
 const contact=cameraContacts.get(e.pointerId)
 if(!contact)return
 contact.x=e.clientX;contact.y=e.clientY
 if(pinch){
  if(cameraContacts.size===2)cameraZoom(pinch.zoom*pinch.span/fingerSpan())
  return
 }
 if(!drag)return
 yaw=drag[2]-(e.clientX-drag[0])*.009;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.006,.24,1.45);dirty=true
}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
 if(!cameraContacts.delete(e.pointerId))return
 drag=null
 // A remaining finger is inert until lifted or paired again.
 if(!cameraContacts.size)pinch=null
 else if(cameraContacts.size===2)pinch={span:fingerSpan(),zoom}
}
addEventListener('blur',()=>{cameraContacts.clear();drag=pinch=null})
cv.onwheel=e=>cameraZoom(zoom*Math.exp(e.deltaY*.001))
let usedFootTerrain=false
function placeTerrain(){
 const foot=view.footTerrain?.()
 if(!foot&&!usedFootTerrain)return
 const actor=foot?.actor
 const lateral=foot?.lateral??-verge.position.x
 const step=48
 const across=actor?Math.round((actor.x+lateral)/step)*step:0
 const along=actor?Math.round(actor.z/step)*step:0
 terrainAcross.value=across;offset.value=travel-along
 ground.position.set(across-lateral,0,along)
 const at=travel-(actor?.z??0)
 const strip=((at+20)%60+60)%60-20
 verge.position.z=strip+(actor?.z??0)
 nextStrip.position.z=verge.position.z+(strip>10?-60:60)
 usedFootTerrain=!!foot
}
function draw(t){
 const dt=Math.min(.08,(t-last)*.001);last=t
 requestAnimationFrame(draw)
 if(document.readyState==="loading")return
 if(view.simulate)view.simulate(dt)
 if(!run&&!dirty)return
 if(run){
  travel+=dt*(view.speed??10);offset.value=travel
  view.onTravel?.()
  verge.position.z=(travel+20)%60-20
  nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
  wheels.forEach(w=>w.rotation.x-=dt*(view.wheelSpeed??view.speed??10)*1.91/w.scale.y)
  if(!view.suspension)body.position.y=.013*sin(t*.026)
 }
 dustCloud.forEach((sprite,i)=>{
  sprite.visible=run
  const f=(travel*.146+Math.floor(i/2)/21)%1,d=i%2?1:-1
  sprite.position.set(d*(1.04+f*(.62+.54*sin(i*48))),.15+f*(.35+.45*cos(i*7)),view.tail+2.23+f*6.1)
  sprite.scale.setScalar(.58+f*2.28)
  sprite.material.opacity=.19*(1-f)
 })
 const r=zoom*(view.frame?view.frame():Math.max(view.range,view.width/cam.aspect))
 uniforms.focus.value=r
 const [x,y,z]=view.target?.()||[0,view.y,view.z]
 const az=yaw+(view.pan||0),el=Math.max(.23,pitch+(view.tilt||0))
 cam.position.set(x+sin(az)*cos(el)*r,y+sin(el)*r,z+cos(az)*cos(el)*r);cam.lookAt(x,y,z)
 cam.updateMatrixWorld()
 placeTerrain()
 view.afterCamera?.()
 uniforms.roadUp.value.set(0,1,0).transformDirection(cam.matrixWorldInverse)
 uniforms.projectionScale.value.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5])
 renderer.setRenderTarget(rt);renderer.render(view.stage||scene,cam);renderer.setRenderTarget(null);renderer.render(post,flat)
 dirty=false
}
requestAnimationFrame(draw)

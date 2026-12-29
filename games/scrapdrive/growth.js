// Growth gallery. Each tier remembers its own equipment during this visit.
const stages=['破烂皮卡','拾荒卡车','重型卡车','公路列车','移动城市']
const gear=['磁吸臂','探照灯','备胎','吊机']
const presets=[0,3,14,15,15]
const green=0x337e76,red=0xae4527,slate=0x425459,lit=new T.MeshBasicMaterial({color:0xffce73})
const bumper=group(chassis),scars=group(chassis),magnet=group(chassis),crane=group(chassis)
box(bumper,0,.77,-2.56,2.12,.21,.2,steel)
for(const d of [-1,1]){
 box(bumper,d*.76,.83,-2.64,.13,.45,.19,rust)
 box(scars,d*1.026,1.48,1.16,.045,.39,.79,rust).rotation.x=.09*d
 if(!openCab)for(let j=0;j<3;j++)box(scars,d*.96,1.26+j*.1,-.52,.04,.055,1.17,steel).rotation.x=.14*j
}
box(scars,.48,1.632,-1.83,.67,.042,.81,rust).rotation.y=.17
box(scars,-.44,2.39,-.5,.59,.03,.9,steel).rotation.y=-.21
for(let j=0;j<3;j++)box(scars,0,1.42+.08*j,1.35,1.5,.066,.23,0x795236).rotation.y=.38*j
const primer=patina(0x995032)
const painted=chassis.children.filter(m=>m.material===enamel)
// Machined trim, flexible hoses and enamel share the truck's environment lighting.
const copper=new T.MeshStandardMaterial({color:0xc46a36,roughness:.32,metalness:.76})
const alloy=new T.MeshStandardMaterial({color:0xb6b9ad,roughness:.27,metalness:.86})
const graphite=new T.MeshStandardMaterial({color:0x242a2d,roughness:.46,metalness:.52})
const scarlet=patina(0xc83d22)
const flux=new T.MeshStandardMaterial({color:0xa3ffff,emissive:0x27e8d5,emissiveIntensity:1.7})
function hose(p,c,r,...points){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 mesh(p,new T.TubeGeometry(path,30,r,8),0,0,0,1,1,1,c)
}
function badge(p,text,w,h,x,y,z,angle){
 const a=document.createElement('canvas');a.width=384;a.height=96
 const g=a.getContext('2d')
 g.fillStyle='#242524';g.fillRect(0,0,384,96)
 g.fillStyle='#ffd99b';g.font='bold 70px monospace'
 g.textAlign='center';g.fillText(text,192,73)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const sign=add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map})),x,y,z)
 sign.rotation.y=angle;return sign
}
// Twin-wound electromagnet on a pinned saddle.
box(magnet,1.16,1.62,1.36,.36,.54,1.04,graphite)
box(magnet,1.43,1.8,1.36,.42,.45,1.19,scarlet)
box(magnet,1.43,2.05,1.36,.34,.065,1.03,steel)
badge(magnet,'EM-07',.39,.102,1.43,1.8,.761,PI)
for(const d of [-1,1]){
 const z=1.36+d*.393
 cyl(magnet,1.42,2.09,z,.082,.06,alloy)
 cyl(magnet,1.94,1.8,z,.221,.89,graphite,'x')
 for(let i=0;i<11;i++)cyl(magnet,1.721+i*.034,1.8,z,.248,.029,copper,'x')
 for(const x of [1.68,2.104]){
  cyl(magnet,x,1.8,z,.284,.069,scarlet,'x')
  for(let j=0;j<8;j++)cyl(magnet,x+.04,1.8+.26*sin(j*PI/4),z+.26*cos(j*PI/4),.014,.022,alloy,'x')
 }
 cyl(magnet,2.19,1.8,z,.235,.056,flux,'x')
 cyl(magnet,2.293,1.8,z,.267,.137,alloy,'x')
 cyl(magnet,2.37,1.8,z,.203,.035,graphite,'x')
 cyl(magnet,2.393,1.8,z,.142,.023,flux,'x')
 cyl(magnet,2.41,1.8,z,.112,.026,steel,'x')
 hose(magnet,rubber,.036,[1.01,1.75,z],[1.18,2.22,z],[1.64,2.24,z],[1.86,2.04,z])
 for(let j=0;j<3;j++)box(magnet,1.43+(j-1)*.08,2.087,1.36,.042,.012,.33,paint).rotation.y=.32
}
// Guards, reflector rings, individual lens flutes and power leads.
for(let i=-2;i<=2;i++){
 const x=i*.32
 cyl(rack,x,2.46,-1.267,.137,.066,graphite,'z')
 cyl(rack,x,2.46,-1.303,.119,.026,alloy,'z')
 cyl(rack,x,2.46,-1.322,.099,.017,i%2?lit:lens,'z')
 for(let j=-2;j<=2;j++)box(rack,x+j*.036,2.46,-1.336,.009,.214-.023*Math.abs(j),.012,iron)
 box(rack,x,2.46,-1.342,.239,.014,.013,graphite)
 box(rack,x,2.595,-1.24,.235,.028,.19,steel)
 hose(rack,rubber,.016,[x,2.46,-1.11],[x+.07,2.5,-.97],[x+.04,2.391,-.79])
 for(const d of [-1,1])cyl(rack,x+d*.136,2.46,-1.21,.035,.034,brass,'x')
}
for(const d of [-1,1]){
 hose(rack,graphite,.033,[d*.83,2.42,-.91],[d*.83,2.64,-1.12],[d*.72,2.68,-1.23],[0,2.68,-1.23])
 for(let j=0;j<4;j++)box(rack,d*.822,2.49,-.89+j*.27,.065,.066,.084,brass)
}
// Tie-down ratchet, webbing, rim trim and latched field case.
for(const d of [-1,1]){
 box(cargo,-.22+d*.36,1.973,1.81,.17,.061,.149,graphite)
 for(let k=-1;k<=1;k++)cyl(cargo,-.22+d*.36+.049*k,2.012,1.81,.014,.14,alloy,'z')
 box(cargo,-.22,1.971,1.81+d*.033,1.06,.01,.009,cream)
 for(let j=0;j<12;j++){
  const a=(j+(d+1)*.25)*PI/6
  box(cargo,-.22+.398*sin(a),1.861,1.81+.398*cos(a),.046,.018,.102,0x393839).rotation.y=a
 }
 box(cargo,-.31+d*.275,1.941,.98,.118,.039,.17,alloy)
 box(cargo,-.31+d*.275,1.97,.98,.078,.026,.083,brass)
}
for(let z of [.96,1.38]){
 hose(cargo,green,.034,[.49,2.16,z],[.54,2.29,z],[.75,2.29,z],[.78,2.16,z])
 cyl(cargo,.413,2.255,z,.067,.035,steel)
 box(cargo,.59,1.87,z,.496,.068,.366,steel)
}
badge(cargo,'FUEL',.25,.083,.58,1.99,1.559,0)
function beam(p,a,b,w,c){
 const v=new T.Vector3(...a),u=new T.Vector3(...b),m=v.clone().lerp(u,.5)
 const bar=box(p,m.x,m.y,m.z,w,w,v.distanceTo(u),c)
 bar.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),u.sub(v).normalize());return bar
}
// Telescoping boom, oil lines, pinned ram, sheave and weighted hook.
const boom=group(crane,-1.12,0,1.71)
box(boom,0,1.53,0,.49,.47,.74,graphite)
for(const [y,r,h,c] of [[1.8,.31,.16,steel],[1.96,.246,.28,enamel],[2.13,.318,.1,graphite],[2.22,.287,.09,brass]])
 cyl(boom,0,y,0,r,h,c)
for(let i=0;i<10;i++)cyl(boom,.263*sin(i*.628),2.273,.263*cos(i*.628),.023,.03,alloy)
const jib=group(boom),tip=group(jib),hook=group(tip)
beam(jib,[0,2.23,0],[-.38,3.54,0],.32,enamel)
beam(jib,[-.38,3.54,0],[-1.38,3.8,0],.34,enamel)
const piston=beam(jib,[-1.32,3.78,0],[-1.99,3.95,0],.226,graphite)
beam(jib,[-1.26,3.77,0],[-1.38,3.8,0],.378,steel)
for(let d of [-1,1]){
 const z=d*.186
 beam(jib,[-.17,2.55,z],[-.57,3.01,z],.11,scarlet)
 beam(jib,[-.57,3.01,z],[-.96,3.48,z],.063,alloy)
 hose(jib,rubber,.024,[.14,2.21,z],[.065,2.91,z],[-.33,3.8,z],[-1.23,3.91,z])
 hose(jib,copper,.016,[.07,2.24,z],[.006,2.93,z],[-.39,3.73,z],[-1.23,3.86,z])
 for(const [x,y,r] of [[-.16,2.56,.085],[-.39,3.54,.188],[-.96,3.5,.079],[-1.99,3.95,.156]]){
  cyl(x===-1.99?tip:jib,x,y,z,r,.089,graphite,'z')
  cyl(x===-1.99?tip:jib,x,y,z*1.29,r*.69,.046,alloy,'z')
  cyl(x===-1.99?tip:jib,x,y,z*1.43,r*.32,.028,steel,'z')
 }
 for(let j=0;j<4;j++)box(jib,-.205+j*.029,3.125-j*.108,z,.247,.047,.023,iron).rotation.z=.52
 badge(jib,'HX-4',.45,.126,-.872,3.68,d*.173,d>0?0:PI).rotateZ(-d*.254)
}
cyl(tip,-1.99,3.95,0,.14,.32,brass,'z')
const ropes=[-2.092,-1.888].map(x=>cyl(tip,x,3.39,0,.017,1.11,graphite))
box(hook,-1.99,2.82,0,.33,.29,.21,enamel)
for(let i=-1;i<=1;i++)for(let d of [-1,1])box(hook,-1.99+i*.084,2.82,d*.111,.043,.23,.015,iron).rotation.z=-.42
cyl(hook,-1.99,2.635,0,.075,.12,graphite)
hose(hook,alloy,.055,[-1.99,2.62,0],[-1.99,2.52,0],[-2.106,2.4,0],[-2.06,2.26,0],[-1.91,2.24,0],[-1.827,2.37,0])
beam(hook,[-1.99,2.5,0],[-1.827,2.36,0],.024,brass)
;[boom,magnet,rack,cargo].forEach(batchParts)
const modules=[magnet,rack,cargo,crane]
const trailers=[],upper=[]
function cabin(p,y,color){
 box(p,0,y+.76,0,2.22,1.52,3.34,color)
 for(let d of [-1,1]){
  box(p,d*1.13,y+.91,0,.07,.69,3.15,iron)
  for(let j=-2;j<=2;j++){
   const z=j*.61
   box(p,d*1.177,y+.92,z,.035,.5,.47,j===-1?glass:lit)
   box(p,d*1.21,y+.92,z,.052,.54,.042,steel)
   box(p,d*1.21,y+1.28,z,.29,.055,.6,brass).rotation.z=-d*.28
  }
  for(let z of [-1.64,1.64])box(p,d*1.12,y+.74,z,.09,1.58,.09,iron)
  box(p,d*.61,y+.89,1.69,.56,.61,.06,lit)
 }
 box(p,0,y+.66,1.71,.53,1.31,.09,steel)
 box(p,0,y+1.57,0,2.51,.14,3.64,red)
 for(let j=-8;j<=8;j++)box(p,0,y+1.65,j*.21,2.51,.037,.052,rust)
}
function panels(p,y){
 for(let d of [-1,1]){
  const a=group(p,d*.55,y,0);a.rotation.z=-.22*d
  box(a,0,0,0,1.06,.08,2.86,chrome)
  for(let i=-3;i<=3;i++)for(let k of [-1,1])box(a,k*.25,.055,i*.39,.47,.04,.36,0x203e59)
  batchParts(a)
 }
}
function coach(index){
 const p=group(rig,0,0,4.99+4.45*index),top=group(p)
 trailers.push(p);upper.push(top)
 box(p,0,.7,-2.24,.23,.18,1.53,iron)
 box(p,0,.85,0,2.36,.34,3.84,iron)
 box(p,0,1.12,0,2.55,.23,3.97,enamel)
 contact(p,5.6)
 for(let d of [-1,1]){
  for(let z of [-1.17,1.17]){
   const w=truckWheel(d,z);p.add(w);w.position.x=d*1.17;wheels.push(w)
  }
  box(p,d*1.17,1.15,0,.51,.11,3.57,steel)
  box(p,d*.96,.91,1.94,.32,.18,.07,red)
  for(let j=-3;j<=3;j++)box(p,d*1.29,1.11,j*.51,.045,.18,.12,iron).rotation.x=.44
 }
 if(index===1){
  box(p,0,1.95,0,2.14,1.46,3.32,slate)
  for(let d of [-1,1]){
   for(let j=-3;j<=3;j++)box(p,d*1.09,1.96,j*.44,.05,1.42,.1,brass)
   cyl(p,d*.56,3.12,-.97,.31,1.98,steel)
   for(let y of [2.92,3.41,3.92])cyl(p,d*.56,y,-.97,.325,.21,red)
   cyl(p,d*.56,4.12,-.97,.25,.02,rubber)
   cyl(p,d*.52,2.95,.62,.47,1.58,green,'z')
   for(let z of [.04,1.15])cyl(p,d*.52,2.95,z,.49,.09,brass,'z')
   for(let j=-2;j<=2;j++)box(p,d*1.13,2.27,j*.46,.05,.24,.31,lit)
   cyl(top,d*.57,3.95,.69,.41,1.21,brass)
   cyl(top,d*.57,4.6,.69,.45,.12,iron)
  }
 }else{
  cabin(p,1.24,index===0?green:enamel)
  cabin(top,2.96,index===0?enamel:green)
  if(index===0)panels(top,4.86)
  else{
   cyl(top,0,5.55,0,.062,2.12,iron)
   for(let y of [5.2,5.69,6.21])cyl(top,0,y,0,.032,1.61,chrome,'x')
   box(top,.43,6.45,0,.85,.42,.055,red)
  }
 }
 // Access ladders and working decks.
 for(let d of [-1,1]){
  const y=index===1?2.74:2.96
  box(p,d*1.27,y,0,.41,.085,3.68,steel)
  for(let z of [-1.76,-.88,0,.88,1.76])cyl(p,d*1.44,y+.21,z,.029,.45,iron)
  for(let h of [.19,.43])cyl(p,d*1.44,y+h,0,.026,3.6,brass,'z')
  for(let k=0;k<4;k++)box(p,d*1.28,.96,k*.83-1.2,.05,.19,.31,rust)
  if(index!==1){
   for(let z of [-1.62,-1.19])cyl(top,d*1.32,3.87,z,.037,2.2,steel)
   for(let k=0;k<9;k++)cyl(top,d*1.32,3+k*.23,-1.405,.026,.45,chrome,'z')
   for(let k=0;k<7;k++)box(top,d*1.32,4.21,-.86+k*.38,.52,.066,.38,k%2?cream:red).rotation.z=-d*.33
  }
 }
 if(index===2){
  for(let x of [-.61,.61]){
   cyl(top,x,5.02,-.97,.455,.75,green)
   for(let y of [4.72,5.31])cyl(top,x,y,-.97,.47,.056,steel)
   cyl(top,x,5.43,-.97,.17,.08,brass)
   box(top,x,4.83,.91,.84,.37,.85,slate)
   cyl(top,x,5.04,.91,.33,.065,iron)
   for(let k=0;k<5;k++)box(top,x,5.09,.91,.57,.024,.036,chrome).rotation.y=k*PI/5
  }
 }
 batchParts(top);batchParts(p)
}
if(!$('trip')){
for(let j=0;j<3;j++)coach(j)
let stage=0,detail=-1,previous
const targets=[
 [1.78,1.83,1.36,2.15,.49,3.6],
 [0,2.46,-1.19,2.86,.32,3.45],
 [0,1.83,1.55,.24,1.15,3.98],
 [-2.07,2.98,1.71,-2.65,.35,5.7]
]
function inspect(i){
 if(i<0&&detail<0)return
 if(detail<0)previous=[yaw,pitch,zoom]
 detail=i
 if(i<0)[yaw,pitch,zoom]=previous
 else {yaw=targets[i][3];pitch=targets[i][4];zoom=1}
 $('detail').textContent=i<0?'近看配件':'返回全车'
 equip()
}
$('detail').onclick=()=>inspect(detail<0?0:-1)
for(const id of ['front','rear','play'])$(id).addEventListener('click',()=>inspect(-1),true)

const buttons=(parent,labels,handler)=>labels.map((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>handler(i);$(parent).append(b);return b
})
const steps=buttons('steps',stages,selectStage)
const mods=buttons('mods',gear,i=>{if(detail>=0)return inspect(i);presets[stage]^=1<<i;equip()})
function equip(){
 modules.forEach((g,i)=>{
  g.visible=detail===i||!!(presets[stage]&(1<<i))
  mods[i].textContent=(detail>=0?'':g.visible?'✓ ':'＋ ')+gear[i]
  mods[i].setAttribute('aria-pressed',detail>=0?detail===i:g.visible)
 })
 spare.visible=cargo.visible;dirty=true
}
function selectStage(i){
 inspect(-1);stage=i
 $('title').textContent=stages[i]
 document.querySelector('small').textContent='盐风公路　/　0'+(i+1)
 steps.forEach((b,j)=>b.setAttribute('aria-pressed',j===stage))
 heavy.visible=i>=2;bumper.visible=i<2;scars.visible=i===0
 painted.forEach(m=>m.material=i===0?primer:enamel)
 wheels.slice(0,6).forEach(w=>w.visible=i>=2||w.position.z!==.94)
 const count=[0,0,0,2,3][i]
 trailers.forEach((p,j)=>{p.visible=j<count;upper[j].visible=i===4})
 view.tail=count?4.45*count:0;view.y=[1.17,1.32,1.56,1.9,2.56][i]
 view.z=view.tail*.5-.15;view.range=[13,14,15,28,36][i]
 view.width=[12.7,14,15,30,39][i]
 sun.target.position.z=view.z;sun.position.z=view.z-5
 const span=count?15:10
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
 sun.shadow.camera.updateProjectionMatrix()
 if(!run){yaw=i>=3?2.07:2.35;pitch=i>=3?.55:.46}
 if(cam.aspect<.9&&i>=3){yaw=run?.25:PI-.25;pitch=.75}
 zoom=1;equip()
}
scene.add(sun.target)
$('light').addEventListener('click',()=>sun.position.z=view.z-5)
$('front').onclick=()=>{yaw=stage>=3?2.07:2.35;pitch=.49;zoom=1;dirty=true}
$('rear').onclick=()=>{yaw=.48;pitch=.78;zoom=1;dirty=true}
onkeydown=e=>{if(/^[1-5]$/.test(e.key))selectStage(+e.key-1)}
view.target=()=>targets[detail]
view.frame=()=>{
 if(detail>=0)return Math.max(1,.93/cam.aspect)*targets[detail][5]
 const across=Math.abs(sin(yaw)),along=Math.abs(cos(yaw))
 const len=view.tail
 if(!len)return Math.max(view.range,view.width/cam.aspect)
 const wide=(6.5+(len+3)*across)*1.94/cam.aspect
 const high=(5.7+(len+4)*along*sin(pitch))*2.36
 return Math.max(wide,high,stage===4?30:24)
}
selectStage(0)
}

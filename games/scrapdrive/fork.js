'use strict'
// Road coordinates stay in metres, including when the truck reverses through the split.
function buildFork(seed){
 view.splitRoad=true
 const start=218,end=266,mid=242
 const split=s=>5.7*smooth(Math.min(s-start,end-s)/20)
 const apron=s=>4.47+.69*split(s)
 const state={side:0,paid:false}
 const foundry=(seed%2)?-1:1
 const steelQty=4+Math.floor(seed/2)%3,foodQty=3+Math.floor(seed/6)%3
 const name=d=>d===foundry?'旧钢厂':'风车农场'
 const prize=d=>d===foundry?'废钢 +'+steelQty:'食材 +'+foodQty
 const root=group(scene),island=group(root)
 const overview=()=>smooth((travel-204)/13)*smooth((271-travel)/12)
 const lead=()=>overview()*(1-.71*smooth((travel-224)/14))
 const tip=d=>d===foundry?'改装拆解多得 1 废钢':'每 60 米多补 1 食材'
 const benefit=()=>state.paid?state.side===foundry?'steel':'farm':''
 root.visible=false
 const rustRed=0xb94425,leaf=0x317666
 function board(d){
  const tex=document.createElement('canvas')
  tex.width=640;tex.height=272
  const c=tex.getContext('2d')
  c.fillStyle=d===foundry?'#99381e':'#145d50';c.fillRect(0,0,640,272)
  c.strokeStyle='#ffedc2';c.lineWidth=9;c.strokeRect(11,11,618,250)
  c.fillStyle=c.strokeStyle;c.textAlign='center';c.font='bold 87px sans-serif'
  c.fillText(name(d),320-d*59,119)
  c.font='bold 70px sans-serif';c.fillText(prize(d),320-d*59,217)
  c.translate(320+d*227,137);c.scale(d,1)
  c.beginPath();c.moveTo(68,0);c.lineTo(-12,-76);c.lineTo(-12,-29);c.lineTo(-68,-29);c.lineTo(-68,29);c.lineTo(-12,29);c.lineTo(-12,76);c.fill()
  const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const sign=group(root,d*1.65,2.5,8)
  sign.rotation.x=-.63
  box(sign,0,0,-.067,3.28,1.43,.127,iron)
  add(sign,new T.Mesh(new T.PlaneGeometry(3.2,1.36),new T.MeshBasicMaterial({map,fog:false})))
  box(island,d*1.41,1.2,8,.115,2.55,.127,steel)
 }
 for(const d of [-1,1]){
  board(d)
  for(let i=0;i<16;i++){
   const z=i*1.34-10
   box(island,d*1.68,.21,z,.31,.42,1.32,i%2?cream:rustRed)
  }
  for(const z of [5,0,-5]){
   const x=d*5.66
   for(const k of [-1,1])box(island,x+k*.47,.034,z,.2,.018,1.34,cream).rotation.y=k*.81
  }
  for(const z of [-11.5,11.5]){
   cyl(island,d*.62,.39,z,.24,.78,rustRed)
   cyl(island,d*.62,.49,z,.249,.18,cream)
  }
 }
 batchParts(island)
 const works=group(root,foundry*13,0,-1)
 works.rotation.y=-foundry*PI/2
 depot(works,true)
 for(let i=0;i<2;i++){
  const x=i*1.36-2.25
  cyl(works,x,3.21,-1.24,.42,6.42,iron)
  for(let j=0;j<4;j++)cyl(works,x,4.2+j*.61,-1.24,.436,.29,rustRed)
  cyl(works,x,6.45,-1.24,.49,.19,steel)
 }
 for(let j=0;j<8;j++)cyl(works,-4.28+j%3*.57,.34+Math.floor(j/3)*.53,1.11,.285,3.61,j%2?rust:steel,'z')
 batchParts(works)
 const farm=group(root,-foundry*12,0,-1)
 farm.rotation.y=foundry*1.12
 box(farm,0,1.26,0,4.4,2.52,3.4,rustRed)
 for(let i=-6;i<=6;i++)box(farm,i*.34,1.25,1.73,.092,2.54,.06,oak)
 for(const d of [-1,1]){
  box(farm,d*1.19,3.06,0,2.77,.22,3.98,petrol).rotation.z=-d*.46
  box(farm,d*.525,1.09,1.79,1.035,2.19,.08,cream)
  box(farm,d*.525,1.08,1.85,.92,1.96,.06,leaf)
  box(farm,d*.525,1.08,1.91,.088,2.12,.08,cream).rotation.z=d*.44
  box(farm,-4.45+d*.49,1.94,0,.13,4,.13,steel).rotation.z=d*.17
 }
 const blades=group(farm,-4.45,3.85,.21)
 for(let i=0;i<8;i++){
  const spoke=group(blades);spoke.rotation.z=i*PI/4
  box(spoke,0,.97,0,.34,1.18,.05,i%2?cream:brass).rotation.y=.27
 }
 cyl(blades,0,0,.13,.235,.25,rustRed,'z')
 for(let i=0;i<5;i++)for(let j=0;j<10;j++){
  const x=3.35+i*.84,z=j*.53-2.6
  box(farm,x,.13,z,.72,.21,.53,oak)
  mesh(farm,new T.DodecahedronGeometry(.37),x,.54,z,1,.89,1,[0x8a9a39,0x557b34,0x779e44][(i+j)%3])
 }
 batchParts(farm)
 let pickupTime=0
 const parcels=[-1,1].map(d=>{
  const p=group(root,d*5.7,.05,0)
  box(p,0,.42,0,1.17,.82,.99,d===foundry?rustRed:leaf)
  box(p,0,.86,0,1.23,.12,1.04,cream)
  for(const x of [-.38,.38])box(p,x,.48,0,.074,.91,1.08,brass)
  const mark=mesh(p,new T.OctahedronGeometry(.266),0,1.56,0,1,1.36,1,amberLamp)
  return {p,mark,d}
 })
 // Shift the recurring verge only for the 60 m strip containing the junction.
 const strips=[verge,nextStrip].map(strip=>{
  const meshes=strip.children.filter(m=>m.isInstancedMesh)
  const normal=meshes.map(m=>m.instanceMatrix.array.slice())
  let shifted=false
  return ()=>{
   const want=Math.abs(travel-strip.position.z-240)<1
   if(shifted===want)return
   shifted=want
   meshes.forEach((m,j)=>{
    const a=m.instanceMatrix.array;a.set(normal[j])
    if(want)for(let i=0;i<a.length;i+=16){
     const x=a[i+12],z=a[i+14]
     if(Math.abs(x)>6&&Math.abs(x)<6.75&&a[i+13]>.2)a[i+13]-=4
     else a[i+12]+=Math.sign(x)*split(240-z)*.76
    }
    m.instanceMatrix.needsUpdate=true
    m.boundingSphere=null
   })
  }
 })
 function update(dt){
  root.position.set(-pos,0,travel-mid);root.visible=Math.abs(roadViewerMeter()-mid)<54
  strips.forEach(fn=>fn())
  if(!root.visible)return
  blades.rotation.z+=dt*1.42
  for(const {p,mark,d} of parcels){
   p.visible=(!state.paid||pickupTime>0)&&(!state.side||state.side===d)
   if(p.visible&&pickupTime>0){
    pickupTime=Math.max(0,pickupTime-dt)
    const t=1-pickupTime/.64
    mark.visible=false
    p.position.set(T.MathUtils.lerp(d*5.7,pos,t),.05+1.69*t+2.7*sin(t*PI),T.MathUtils.lerp(0,mid-travel+1.42,t))
    p.scale.setScalar(1-.9*t);p.rotation.y=t*PI
   }
   mark.rotation.y+=dt*2
  }
  if(!state.paid&&state.side&&travel>=mid-1.85&&travel<mid+3&&pos*state.side>2){
   state.paid=true;pickupTime=.64
   if(state.side===foundry)metal+=steelQty
   else livingRoom.addFood(foodQty)
   say(prize(state.side)+' · '+tip(state.side),5)
   tripSave.write()
  }
 }
 function steer(input){
  if(travel<214||travel>end+3)return input
  if(!state.paid&&travel<218&&v<0)state.side=0
  if(!state.side&&travel<221)return clamp(input*.72-pos*.27,-1,1)
  if(!state.side&&travel>=221&&travel<mid&&v>0){
   if(Math.abs(input)>.18){
    state.side=Math.sign(input)
    tripSave.write()
   }
  }
  if(!state.side&&travel>=mid&&travel<end&&v<0)state.side=pos<0?-1:1
  if(!state.side)return input
  const sign=v<0?-1:1
  const target=state.side*split(travel+sign*4)
  const assist=clamp((target-pos)*.64,-1,1)
  const mix=smooth(Math.min(travel-214,end+3-travel)/6)
  return clamp(input*(1-.66*mix)+assist*mix,-1,1)
 }
 function constrain(arc,origin){
  const s=travel+arc.ds
  if(s<start||s>end)return clamp(origin+arc.dx,-4.47,4.47)
  if(!state.side&&s>=222&&s<=mid){
   if(arc.ds>0){arc.ds=0;arc.dx=0;v=0}
  }
  const edge=apron(s),inner=Math.max(0,split(s)-2.38)
  let x=clamp(origin+arc.dx,-edge,edge)
  if(state.side&&inner>0)x=state.side*Math.max(inner,state.side*x)
  return x
 }
 function hud(){
  const retry=$('forkRetry')
  if(retry)retry.hidden=!state.paid||expedition.active||!!job||travel>300
  if(expedition.active||job||travel<209||travel>265)return
  if(!state.side){
   setHudText('goal','↖ '+name(-1)+'　'+name(1)+' ↗')
   setHudText('hint',(touchUI.matches?'斜推摇杆选路':'W + A / D 选路')+' · ↖ '+prize(-1)+'　↗ '+prize(1))
  }else{
   setHudText('goal',(state.side<0?'↖ ':'↗ ')+name(state.side)+' · '+(state.paid?'已领取':'驶向补给箱'))
   if(!state.paid&&travel<240)setHudText('hint','向前开 · 弯道辅助转向')
  }
 }
 return {state,overview,lead,benefit,tip,update,hud,steer,constrain,split,name,prize,active:s=>s>=start&&s<=end}
}

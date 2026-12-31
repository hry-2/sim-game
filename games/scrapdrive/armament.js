// The vehicle has one powered mount. Preview changes geometry only.
function buildArmament(state){
 const ram=group(chassis),saws=group(chassis),gun=group(chassis)
 const rotors=[]
 const hazard=0xf3ac37
 for(const d of [-1,1]){
  const wing=group(ram,d*.91,.86,-3.48)
  wing.rotation.y=-d*.31
  box(wing,0,0,0,1.97,.86,.22,graphite)
  box(wing,0,.08,-.136,1.88,.52,.09,paint)
  for(const y of [-.38,.39])box(wing,0,y,-.15,1.98,.104,.11,steel)
  for(let j=-2;j<=2;j++){
   const x=j*.36
   box(wing,x,.09,-.19,.15,.47,.029,graphite).rotation.z=-d*.48
   cyl(wing,x,-.26,-.2,.039,.06,alloy,'z')
   mesh(wing,toothGeo,x,-.32,-.36,.25,.37,.27,chrome).rotation.x=1.23
  }
  for(const y of [.67,1.12])beam(ram,[d*.86,y,-2.55],[d*1.39,y,-3.31],.14,steel)
  batchParts(wing)
  const hub=group(saws,d*1.94,.87,-2.68)
  box(hub,-d*.59,-.12,.04,1.3,.21,.41,graphite)
  beam(hub,[-d*.89,.14,.72],[0,.08,0],.13,brass)
  cyl(hub,0,-.14,0,.31,.21,paint)
  const disc=group(hub)
  rotors.push(disc)
  cyl(disc,0,0,0,.83,.09,alloy)
  cyl(disc,0,.057,0,.69,.04,iron)
  cyl(disc,0,.094,0,.51,.055,hazard)
  cyl(disc,0,.151,0,.26,.14,graphite)
  cyl(disc,0,.235,0,.13,.06,chrome)
  for(let j=0;j<18;j++){
   const a=2*PI*j/18
   box(disc,.854*sin(a),0,.854*cos(a),.205,.093,.297,chrome).rotation.y=a+d*.59
   if(j%3===0){
    cyl(disc,.602*sin(a),.09,.602*cos(a),.076,.035,rubber)
    cyl(disc,.36*sin(a),.14,.36*cos(a),.049,.05,steel)
   }
  }
  batchParts(disc)
 }
 box(ram,0,.85,-3.84,.19,1.07,.22,brass)
 const turn=group(gun,0,2.81,-.39)
 cyl(gun,0,2.56,-.39,.68,.22,graphite)
 cyl(gun,0,2.713,-.39,.54,.13,hazard)
 cyl(turn,0,0,0,.48,.18,steel)
 const cradle=group(turn,0,.34,0),barrels=group(cradle)
 box(cradle,0,0,.02,.87,.51,.94,petrol)
 box(cradle,0,.29,0,.74,.11,.77,paint)
 box(cradle,0,.37,-.2,.32,.11,.2,graphite)
 box(cradle,0,.37,-.31,.21,.068,.035,amberLamp)
 for(const d of [-1,1]){
  box(turn,d*.49,.23,0,.18,.49,.65,steel)
  cyl(turn,d*.59,.338,0,.145,.12,brass,'x')
  cyl(barrels,d*.21,0,-.82,.116,1.21,graphite,'z')
  for(let i=0;i<4;i++)cyl(barrels,d*.21,0,-.61-i*.103,.143,.055,steel,'z')
  cyl(barrels,d*.21,0,-1.35,.15,.33,brass,'z')
  cyl(barrels,d*.21,0,-1.525,.094,.04,rubber,'z')
 }
 batchParts(barrels)
 const light=new T.MeshBasicMaterial({color:0xffda76})
 const flash=mesh(barrels,new T.OctahedronGeometry(1),0,0,-1.75,.19,.19,.42,light)
 const tracer=mesh(scene,new T.BoxGeometry(),0,0,0,.036,.036,1,light)
 flash.visible=tracer.visible=false
 const rounds=[-1,1].map(d=>box(cradle,d*.225,.377,.125,.26,.05,.26,amberLamp))
 const options={
  ram:{name:'重型撞角',hint:'正面直穿重甲 · 撞杀得 1 废钢',cost:2,node:ram},
  saw:{name:'双侧锯片',hint:'贴着车头两侧切割 · 正面仍会受损',cost:3,node:saws},
  gun:{name:'自动炮塔',hint:'射程 10 米 · 移动散热更快',cost:5,node:gun}
 }
 state.armory??=[]
 let heat=0,hot=false
 let preview=null,delay=0,burst=0,side=1,ammo=2
 function indicators(){
  rounds.forEach((lamp,i)=>lamp.material=mat(i<ammo?amberLamp:graphite))
 }
 function refit(){
  turn.rotation.y=0;cradle.rotation.x=0
  mount(state.mount)
 }
 function mount(kind){
  for(const [id,o] of Object.entries(options))o.node.visible=id===kind
  roofKit.visible=kind!=='gun'&&displayedTier>=1&&displayedTier<3
  expeditionKit.visible=kind!=='gun'&&displayedTier>=3
  flash.visible=tracer.visible=false
  burst=0
  dirty=true
 }
 function spin(dt){
  rotors[0].rotation.y+=dt*15
  rotors[1].rotation.y-=dt*15
 }
 const panel=$('armory'),toggle=$('armamentBtn')
 toggle.hidden=false
 const cost=id=>!state.armory.length||state.armory.includes(id)?0:options[id].cost
 function render(){
  const o=options[preview],price=cost(preview),active=preview===state.mount
  for(const btn of panel.querySelectorAll('[data-mount]')){
   const id=btn.dataset.mount
   btn.setAttribute('aria-pressed',id===preview)
   btn.lastChild.textContent=id===state.mount?'已安装':state.armory.includes(id)?'免费换装':!state.armory.length?'首件免费':options[id].cost+' 废钢'
  }
  $('mountDesc').textContent=o.hint
  $('mountFunds').textContent=state.armory.length?'当前 '+options[state.mount].name+' · 废钢 '+metal:'任选一件 · 安装后其余需废钢'
  $('mountFit').disabled=active||price>metal
  $('mountFit').textContent=active?'已安装':price>metal?'还差 '+(price-metal)+' 废钢':price?'解锁并安装 · '+price+' 废钢':state.armory.length?'免费换装':'免费安装'
  mount(preview)
 }
 for(const [id,o] of Object.entries(options)){
  const btn=document.createElement('button')
  btn.dataset.mount=id;btn.textContent=o.name;btn.append(document.createElement('small'))
  btn.onclick=()=>{preview=id;render()}
  $('mountList').append(btn)
 }
 function close(){
  preview=null
  shop.classList.remove('arming')
  panel.hidden=true
  toggle.textContent='武装'
  refit()
 }
 toggle.onclick=()=>{
  if(preview){close();actions();previewPart();return}
  finishAssembly();refresh()
  shop.classList.add('arming');panel.hidden=false
  toggle.textContent='零件'
  preview=state.mount||'ram'
  shop.scrollTop=0
  render();frameShop()
 }
 $('mountFit').onclick=()=>{
  if(!preview||preview===state.mount||metal<cost(preview))return
  remember()
  metal-=cost(preview)
  if(!state.armory.includes(preview))state.armory.push(preview)
  state.mount=preview
  render();tripSave.write(true)
 }
 function animate(dt){
  if(preview==='saw')spin(dt)
  if(preview==='gun'){turn.rotation.y=.52*sin(performance.now()*.0018);cradle.rotation.x=-.09}
 }
 function tick(dt,crowd,origin,attack,holdFire=false){
  const cooling=Math.abs(v)>2 ? .46 : hot ? .23 : .07
  heat=Math.max(0,heat-dt*cooling)
  if(heat<=.05)hot=false
  delay=Math.max(0,delay-dt)
  burst=Math.max(0,burst-dt)
  flash.visible=tracer.visible=burst>0
  barrels.position.z=burst*1.6
  if(!delay&&!ammo){ammo=2;indicators()}
  if(expedition.active||job||state.mount==='gun'&&(hot||holdFire))return
  if(state.mount==='saw')spin(dt)
  if(state.mount!=='gun'&&state.mount!=='saw')return
  let nearest=10,enemy,angle
  for(const e of crowd){
   if(!e.hp||window.marketRaid?.convoy.bypass(e))continue
   const x=e.x+origin.x,z=e.z+origin.z
   const tx=x*cos(rig.rotation.y)-z*sin(rig.rotation.y),tz=x*sin(rig.rotation.y)+z*cos(rig.rotation.y)
   if(state.mount==='saw'){
    if(!e.contact&&Math.hypot(Math.abs(tx)-1.94,tz+2.68)<1.29){e.contact=.39;attack(e,2,'saw')}
    continue
   }
   // The pivot is ahead of the axle origin, even while cornering.
   const px=-.39*sin(rig.rotation.y),pz=-.39*cos(rig.rotation.y)
   const dist=Math.hypot(x-px,z-pz)
   if(dist>=nearest)continue
   let blocked=false
   for(let i=1;i<dist;i+=.35){
    const dx=px+(x-px)*i/dist,dz=pz+(z-pz)*i/dist
    if(Math.abs(dx)<1.8&&dz>-3.4&&dz<3.2)continue
    if(expedition.blocked(dx,dz)){blocked=true;break}
   }
   if(blocked)continue
   nearest=dist;enemy=e;angle=Math.atan2(-tx,-tz-.39)
  }
  if(!enemy)return
  const delta=angle-turn.rotation.y
  const diff=Math.atan2(sin(delta),cos(delta))
  turn.rotation.y+=clamp(diff,-dt*5,dt*5)
  cradle.rotation.x=-Math.atan2(2,Math.max(1.6,nearest))
  if(delay||Math.abs(diff)>.13)return
  heat=Math.min(1,heat+.32)
  hot=heat>=1
  ammo--;indicators()
  delay=ammo ? .24 : 2;burst=.085;side*=-1
  flash.position.x=side*.21
  const start=flash.getWorldPosition(new T.Vector3()),end=new T.Vector3(enemy.x+origin.x,1.15,enemy.z+origin.z)
  tracer.position.lerpVectors(start,end,.5)
  tracer.scale.z=start.distanceTo(end);tracer.lookAt(end)
  flash.visible=tracer.visible=true
  attack(enemy,1,'gun')
 }
 mount(state.mount)
 return {tick,animate,close,refit,get hot(){return state.mount==='gun'&&hot},get reloading(){return state.mount==='gun'&&!ammo}}
}

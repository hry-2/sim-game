'use strict'
const expedition=(()=>{
 const gear=journey?mountMarketGear():null
 const gas=journey?buildFuelStop(journey.fuelStop):null
 const houseFor=site=>site.cottage??=(site===journey.market?buildMarket(site):site===journey.yard?buildRaidGarage(site):buildCottage(site))
 let cottage=journey?houseFor(journey.houses[0]):buildCottage()
 const avatar=createScavenger(journey?()=>tripSave.supplies.bag:null),person=avatar.hero
 const pack=journey?(journey.market.pack=createPack(journey.market,avatar)):null
 function syncLook(){
  const saved=readLook()
  if(saved){Object.assign(avatar.look,saved);avatar.applyLook(saved);dirty=true}
 }
 addEventListener('focus',syncLook)
 addEventListener('storage',syncLook)
 person.visible=false
 // Clone intact models, never another stop's partially dismantled car.
 const templates=new Map()
 function buildDonor(patinaRed){
  const car=new T.Group()
  wreckShell(car,patinaRed,true)
  const hood=group(car,0,1.012,.79),trunk=group(car,0,.928,-1.19)
  box(hood,0,0,.56,1.66,.1,1.14,patinaRed)
  for(let d of [-1,1])box(hood,d*.51,.06,.56,.06,.025,.94,steel)
  box(trunk,0,0,-.37,1.69,.091,.75,patinaRed)
  for(let j=-3;j<=3;j++)box(hood,j*.084,.056,.272,.053,.016,.218,iron)
  box(hood,.387,.06,.776,.43,.023,.377,rust).rotation.y=.145
  box(trunk,0,.064,-.608,.316,.051,.044,chrome)
  box(car,0,.786,1.39,1.47,.037,.99,rubber)
  box(car,0,.68,-1.57,1.44,.136,.74,iron)
  // Fixed engine-bay fittings stay behind when the crane lifts the motor.
  for(const d of [-1,1]){
   beam(hood,[d*.704,-.06,.145],[0,-.06,.883],.043,steel)
   box(car,d*.535,.857,1.144,.247,.154,.357,d<0?steel:ivory)
   cyl(car,d*.535,.951,1.091,.057,.041,d<0?red:paint)
   hose(car,d<0?copper:graphite,.024,[d*.54,.935,1.188],[d*.456,.925,1.479],[d*.552,.913,1.7],[d*.375,.867,1.76])
   cyl(car,d*.53,.894,1.538,.084,.084,steel)
  }
  box(car,0,.856,1.818,1.14,.108,.113,steel)
  for(let i=-8;i<=8;i++)box(car,i*.061,.924,1.818,.035,.028,.118,iron)
  batchParts(hood)
  const engine=model(2);car.add(engine);engine.position.set(0,.771,1.39);engine.scale.setScalar(.76)
  const loot=group(car,0,.819,-1.55)
  box(loot,0,0,0,.91,.134,.45,steel)
  box(loot,0,.064,0,.926,.052,.459,scarlet)
  for(const d of [-1,1]){
   box(loot,d*.29,0,0,.064,.2,.465,iron)
   box(loot,d*.29,.102,0,.078,.031,.104,brass)
  }
  box(loot,0,.108,0,.229,.034,.061,chrome)
  batchParts(loot)
  const nodes=[]
  function station(x,z,label,kind,obj){
   nodes.push({x,z,label,kind,obj,done:false})
  }
  station(0,2,'打开引擎盖','hood',hood)
  station(0,-1.94,'搜查后备箱','trunk',trunk)
  const fuelCap=group(car,-.935,.81,-.72)
  cyl(fuelCap,0,0,0,.117,.064,steel,'x')
  cyl(fuelCap,-.04,0,0,.088,.035,paint,'x')
  box(fuelCap,-.071,0,0,.031,.129,.035,iron).rotation.x=.52
  station(-1.15,-.72,'抽取燃油','fuel',fuelCap)
  for(const d of [-1,1]){
   box(car,d*.869,.846,-.05,.046,.58,1.28,steel)
   const door=group(car,d*.913,.881,0)
   box(door,0,0,0,.078,.58,1.24,patinaRed)
   box(door,d*.062,.122,-.35,.068,.041,.21,chrome)
   box(door,d*.048,-.109,0,.036,.032,1.21,brass)
   for(const z of [-.52,.52]){
    box(door,d*.046,0,z,.023,.49,.041,steel)
    for(const y of [-.205,.205])cyl(door,d*.064,y,z,.017,.019,chrome,'x')
   }
   station(d*.97,0,'切下车门','door',door)
   for(let z of [-1.29,1.27]){
    cyl(car,d*.91,.37,z,.162,.26,steel,'x')
    const tire=model(1);car.add(tire);tire.position.set(d*.992,.37,z)
    tire.rotation.z=PI/2;tire.scale.setScalar(1.21)
    // A jack stand under the sill supports the chassis after removal.
    box(car,d*.71,.128,z,.12,.254,.15,steel)
    box(car,d*.71,.026,z,.26,.05,.26,rust)
    station(d*1.12,z,'拆下轮胎','wheel',tire)
   }
  }
  batchParts(car)
  const hotspotMaterial=new T.MeshBasicMaterial({color:0x93ffdf})
  const spotGeo=new T.OctahedronGeometry(.074)
  for(const n of nodes){
   n.gem=add(car,new T.Mesh(spotGeo,hotspotMaterial),n.x,1.16,n.z)
   n.gem.visible=false
  }
  return {car,nodes,hood,trunk,engine,loot}
 }
 // A separate deterministic roll keeps route generation and old save indices intact.
 const fleets=['家用轿车','越野车','冷藏车','工程车']
 function outfitWreck(car,nodes,index){
  const kind=index===0?0:1+((journey.number+index-1)%3)
  const trim=group(car)
  if(kind===1){
   for(const x of [-.67,.67])box(trim,x,1.58,-.18,.07,.15,1.46,steel)
   for(let i=0;i<5;i++)box(trim,0,1.66,-.76+i*.28,1.51,.05,.06,graphite)
   for(const x of [-.52,-.18,.18,.52])cyl(trim,x,1.74,.55,.125,.09,ivory,'z')
   box(trim,0,.59,2,1.74,.16,.16,steel)
  }else if(kind===2){
   box(trim,0,1.6,-.54,1.81,1.25,1.21,ivory)
   for(const d of [-1,1]){
    box(trim,d*.915,1.61,-.54,.04,.25,1.21,fadedSea)
    box(trim,d*.79,2.23,-.54,.055,.04,1.21,steel)
   }
   box(trim,0,1.89,.14,1.17,.52,.26,steel)
   for(let i=-4;i<=4;i++)box(trim,i*.11,1.89,.282,.053,.36,.032,iron)
  }else if(kind===3){
   for(const d of [-1,1]){
    box(trim,d*.66,1.59,-.22,.09,.2,1.44,iron)
    cyl(trim,d*.62,1.84,.23,.109,.19,amberLamp)
   }
   box(trim,0,1.73,-.42,1.64,.32,.86,ochre)
   for(let i=-3;i<=3;i++)box(trim,i*.21,1.73,.023,.094,.29,.037,iron).rotation.z=-.36
   for(const x of [-.91,.91])cyl(trim,x,1.32,-.87,.075,1.31,steel)
  }
  batchParts(trim)
  let wheel=0
  for(const [i,n] of nodes.entries()){
   if(!['wheel','door','hood'].includes(n.kind))continue
   const k=n.kind==='wheel'?1:n.kind==='hood'?2:4
   let seed=(journey.number^Math.imul(index+1,2654435761)^Math.imul(i+13,2246822519))>>>0
   seed=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0
   const roll=(seed>>>8)%100
   const prized=kind===1&&k===1&&wheel===0||kind===3&&k===2||kind===2&&k===4&&n.x>0
   const rare=prized||index>0&&roll>=91
   const broken=index>0&&(prized?roll<55:roll>=18&&roll<44)
   const ruined=index>0&&!rare&&roll<18
   const l=prized||kind===1&&k===1&&wheel===2?2:1
   if(k===1)wheel++
   n.part={k,l,rare,broken,ruined}
   const color=ruined?0xb1b4af:broken?0xff8650:rare?0xffd14a:0x93ffdf
   n.gem.material=new T.MeshBasicMaterial({color})
  }
  return {kind,name:fleets[kind],metal:[1,2,1,4][kind]+(journey.number+index)%2}
 }
 const appraisal=document.createElement('dialog')
 appraisal.id='appraisal'
 appraisal.innerHTML='<div class="row"><h2></h2><button aria-label="返回">×</button></div><p></p><div class="row"><button id="scrapHere"></button><button class="gold" id="takePart"></button></div>'
 document.body.append(appraisal)
 appraisal.querySelector('button').onclick=()=>appraisal.close()
 function inspect(n){
  const o=n.part,full=!spaceFor(o.k)
  stopInput()
  appraisal.querySelector('h2').textContent=partQuality(o)+' · '+types[o.k]+' '+o.l+'级'
  appraisal.querySelector('p').textContent=donor.profile.name+'　'+(o.ruined?'已经报废，只能回收废钢。':(o.rare?rareEffect[o.k]+'。':'')+(o.broken?'挂接工厂后，在改装里消耗 '+repairCost(o)+' 废钢维修。':'可直接使用。')+(full?spaceHint(o.k)+'。':'装车占 '+partSlots(o.k)+' 格。'))+' 现场拆解不占货位，关掉窗口可原地保留。'
  $('scrapHere').textContent='拆解 +'+fieldValue(o)+' 废钢'
  $('scrapHere').onclick=()=>{appraisal.close();work('scrap')}
  $('takePart').hidden=o.ruined
  $('takePart').textContent=full?'整理仓库':n.kind==='engine'?'松螺栓':'拆下搬走'
  $('takePart').onclick=()=>{appraisal.close();work('take')}
  appraisal.showModal()
 }
 const fieldValue=o=>o.ruined?1:salvageValue(o)
 function createDonor(finish,index=0){
  if(!templates.has(finish))templates.set(finish,buildDonor(finish))
  const source=templates.get(finish)
  const car=source.car.clone()
  const copies=new Map()
  function pair(a,b){
   copies.set(a,b)
   a.children.forEach((child,i)=>pair(child,b.children[i]))
  }
  pair(source.car,car)
  const nodes=source.nodes.map(n=>({...n,obj:copies.get(n.obj),gem:copies.get(n.gem)}))
  scene.add(car)
  return {profile:journey?outfitWreck(car,nodes,index):null,car,nodes,engine:copies.get(source.engine),loot:copies.get(source.loot),
   hood:copies.get(source.hood),trunk:copies.get(source.trunk),ready:false,found:false}
 }
 const startCar=createDonor(salvageRust)
 startCar.car.position.set(-4,0,-1.75)
 let donor=startCar
 const crest=document.createElement('canvas')
 crest.width=crest.height=256
 const ctx=crest.getContext('2d')
 ctx.fillStyle='#f6dfac';ctx.beginPath();ctx.arc(128,128,121,0,2*PI);ctx.fill()
 ctx.strokeStyle=ctx.fillStyle='#17434a';ctx.lineWidth=7
 ctx.beginPath();ctx.arc(128,128,108,0,2*PI);ctx.stroke()
 ctx.textAlign='center';ctx.font='900 119px sans-serif';ctx.fillText('07',128,167)
 ctx.font='bold 22px monospace';ctx.fillText('S A L T',128,68);ctx.fillText('• AZ •',128,199)
 const decal=new T.CanvasTexture(crest);decal.colorSpace=T.SRGBColorSpace
 const doorBadge=new T.MeshStandardMaterial({map:decal,alphaTest:.5})
 const entryDoors=[-1,1].map(d=>{
  const pivot=group(chassis,d*.967,0,-1.064)
  box(pivot,0,1.245,.596,.06,.78,1.185,0x126664)
  box(pivot,d*.035,1.554,.596,.016,.075,1.17,ivory)
  const badge=new T.Mesh(new T.PlaneGeometry(.489,.489),doorBadge)
  add(pivot,badge,d*.04,1.217,.55);badge.rotation.y=d*PI/2
  for(const z of [.067,1.107])for(const y of [.941,1.467])cyl(pivot,d*.038,y,z,.019,.021,brass,'x')
  box(pivot,0,1.933,.596,.045,.61,1.185,glass)
  for(const z of [.035,.81,1.16])box(pivot,0,1.935,z,.064,.61,.055,steel)
  box(pivot,0,2.214,.59,.065,.054,1.19,steel)
  box(pivot,d*.061,1.49,.95,.06,.054,.19,chrome)
  box(pivot,d*.11,1.94,.12,.28,.06,.08,iron)
  box(pivot,d*.24,1.99,.12,.11,.24,.21,chrome)
  box(pivot,0,1.388,1.19,.055,.55,.014,brass)
  return pivot
 })
 const marker=add(scene,new T.Mesh(new T.RingGeometry(.25,.29,40),new T.MeshBasicMaterial({color:0xffc454,transparent:true,opacity:.89,side:T.DoubleSide})))
 marker.rotation.x=-PI/2;marker.visible=false
 const actor=person.position,stick=new T.Vector2()
 let outside=false,transition=null,task=null,held=null,blend=0,nearest=null
 let secondLoad=null,parkedCart=null
 const handcart=group(scene),cartWheels=[]
 handcart.visible=false
 box(handcart,0,.32,0,.83,.13,1.06,petrol)
 for(const x of [-.43,.43]){
  box(handcart,x,.52,0,.055,.31,1.1,steel)
  cartWheels.push(cyl(handcart,x,.23,0,.224,.089,rubber,'x'))
  cyl(handcart,x+Math.sign(x)*.055,.23,0,.092,.028,alloy,'x')
  beam(handcart,[x,.33,-.55],[x,.85,-1.02],.038,steel)
 }
 box(handcart,0,.86,-1.02,.91,.055,.068,rubber)
 const parkHandcart=document.createElement('button')
 parkHandcart.id='parkHandcart';parkHandcart.hidden=true;parkHandcart.className='plate';parkHandcart.textContent='放下推车'
 $('hud').querySelector('main').append(parkHandcart)
 const loadingCart=()=>held?.cart
 function parkCart(warn=false){
  if(!loadingCart())return
  if(task)cancelSearch()
  parkedCart={first:held,second:secondLoad,x:handcart.position.x+pos,s:travel-handcart.position.z,angle:handcart.rotation.y}
  held=secondLoad=null
  say(warn?'发现怪物 · 已放下推车':'推车已停放')
 }
 parkHandcart.onclick=()=>parkCart()
 function displayCart(distance){
  handcart.visible=!!(loadingCart()||parkedCart&&Math.abs(travel-parkedCart.s)<28)
  parkHandcart.hidden=!outside||!loadingCart()||!!task
  if(!handcart.visible)return
  if(parkedCart)handcart.position.set(parkedCart.x-pos,0,travel-parkedCart.s)
  else handcart.position.set(actor.x+.97*sin(person.rotation.y),0,actor.z+.97*cos(person.rotation.y))
  handcart.rotation.y=parkedCart?.angle??person.rotation.y
  const loads=parkedCart?[parkedCart.first,parkedCart.second]:[held,secondLoad]
  loads.forEach((load,i)=>{
   if(!load||task?.node.kind==='unload'&&!i)return
   if(load.p.parent!==handcart)handcart.add(load.p)
   load.p.scale.setScalar(.82)
   load.p.position.set(i?.19:-.19,i?.82:.58,0)
   load.p.rotation.set(0,i?.86:0,0)
  })
  if(!parkedCart)for(const wheel of cartWheels)wheel.rotateX(distance/.224)
 }
 let sign=-1,clock=0,boost=0,walkFacing=null
 const walkDirection=new T.Vector2()
 function walkingDirection(){
  return walkDirection.set((+keys.has('d'))-(+keys.has('a'))+stick.x,(+keys.has('s'))-(+keys.has('w'))+stick.y).clampLength(0,1).rotateAround({x:0,y:0},-yaw)
 }
 function attackIntent(){
  const dir=walkingDirection(),moving=dir.lengthSq()>.018
  return {moving,angle:moving?Math.atan2(dir.x,dir.y):walkFacing??person.rotation.y}
 }
 const distance=(x,z)=>Math.hypot(actor.x-x,actor.z-z)
 const cabDist=()=>distance(Math.sign(actor.x||-1)*1.68,-.39)
 const besideHood=()=>distance(Math.sign(actor.x)*(outriggers.visible?2.32:1.86),-1.88)<.42
 const canBoard=()=>cabDist()<=1.36||besideHood()
 const bedDist=()=>Math.min(distance(-1.54,1.53),distance(1.54,1.53),distance(0,2.94))
 const range=()=>Math.hypot(donor.car.position.x,donor.car.position.z)
 const pad=$('walkPad'),truckGuide=$('truckGuide'),truckArrow=truckGuide.firstElementChild
 const cottageDistance=()=>cottage.root.position.z-(outside?actor.z:0)
 function guideTruck(){
  if(!truckGuide.isConnected)return
  const dx=-actor.x,dz=-actor.z,meters=Math.hypot(dx,dz)
  truckGuide.hidden=!outside||!!transition||meters<3.5
  if(truckGuide.hidden)return
  const axes=cam.matrixWorldInverse.elements
  const right=axes[0]*dx+axes[8]*dz,up=axes[1]*dx+axes[9]*dz
  truckArrow.style.transform='rotate('+Math.atan2(right,up)+'rad)'
  setHudText('truckGuideDistance','车 '+Math.round(meters)+' m')
 }
 let walkFinger=null
 function releaseWalk(){
  const finger=walkFinger
  walkFinger=null;stick.set(0,0);pad.firstChild.style.transform=''
  if(finger!==null&&pad.hasPointerCapture(finger))pad.releasePointerCapture(finger)
 }
 function stopInput(){
  keys.clear();clearPressed();releaseWalk()
 }
 function moveStick(e){
  if(e.pointerId!==walkFinger)return
  const rect=pad.getBoundingClientRect()
  const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  const length=Math.hypot(x,y),range=rect.width*.36,travel=clamp(length/range,0,1)
  const magnitude=Math.max(0,(travel-.12)/.88)
  stick.set(x,y).multiplyScalar(magnitude*(.74+.26*magnitude)/(length||1))
  const knob=Math.min(1,range/(length||1))*.8
  pad.firstChild.style.transform='translate('+x*knob+'px,'+y*knob+'px)'
 }
 pad.onpointerdown=e=>{
  if(walkFinger!==null)return
  walkFinger=e.pointerId;pad.setPointerCapture(e.pointerId);moveStick(e)
 }
 pad.onpointermove=moveStick
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(e.pointerId===walkFinger)releaseWalk()
 }
 addEventListener('blur',stopInput)
 const homeLoad=()=>held?.k>=6
 const homeSpot=()=>[Math.sign(actor.x||1)*1.58,wagon.visible?4.91:1.53]
 const byRoom=()=>distance(...homeSpot())<1.52
 const atFactory=()=>workshop.attached&&outside&&!task&&!transition&&!held&&distance(Math.sign(actor.x||1)*1.61,hitchSpan+workshop.rear+drawbar)<1.52
 const availableRoom=()=>wagon.visible&&outside&&!task&&!transition&&!held&&byRoom()
 const spot=n=>n.kind==="cartPickup"?[handcart.position.x,handcart.position.z]:n.raid?[n.x+n.origin.x,n.z+n.origin.z]:n.market?cottage.spot(n):n.fuelStop?gas.spot(n):n.kind==='furniture'||n.kind==='unlock'?cottage.spot(n):n.kind==='unload'?homeSpot():[donor.car.position.x+n.x,donor.car.position.z+n.z]
 function wreckBlocks(wreck,x,z){
  const {car}=wreck
  return car.visible&&Math.abs(x-car.position.x)<1.31&&Math.abs(z-car.position.z)<2.24
 }
 function blocked(x,z){
  if(typeof fishingStop!=="undefined"&&fishingStop?.blocked(x,z))return true
  const wx=x+pos
  return fleet.blocked(x,z)||window.marketRaid?.convoy.blocked(x,z)||gas?.blocked(x,z)||cottage.blocked(x,z)||camp.visible&&Math.abs(wx+9.98)<1.49&&Math.abs(z-camp.position.z+2.51)<1.49||
   camp.visible&&Math.abs(wx)>4.03&&Math.abs(wx)<8.86&&Math.abs(z-camp.position.z+1)<2.62||
   garage.visible&&Math.abs(x-garage.position.x)<2.34&&Math.abs(z-garage.position.z+4.34)<1.61||
   garage.visible&&Math.abs(x-garage.position.x)<4.21&&Math.abs(z-garage.position.z)<3.42||
   Math.abs(x)<(outriggers.visible&&(z<-.87||z>-.12)?2.10:1.67)&&z>-3.27&&z<3.06||
   (wreckBlocks(startCar,x,z)||obstacles.some(w=>w.donor&&wreckBlocks(w.donor,x,z)))||
   wagon.visible&&Math.abs(x)<1.56&&z>2.56&&z<6.86||
   workshop.attached&&Math.abs(x)<1.56&&z>=6.86&&z<11.01||
   journey&&!workshop.attached&&Math.abs(workshop.stop.x-pos-x)<1.5&&Math.abs(travel-workshop.stop.s-z)<1.9||
   roadside.some(o=>o.k===5&&Math.abs(o.x-pos-x)<1.5&&Math.abs(travel-o.s-z)<1.9)
 }
 function enterExit(towardWreck=false){
  if(fishingStop?.active)return fishingStop.cancel('已收竿')
  if(job||modal()||transition||task)return
  if(outside&&cottage.pushing?.())return say('先卸货或放下购物车')
  if(outside&&held)return say(homeLoad()?'先把家具送回车上':'先把手里的零件送到仓库')
  if(outside&&!canBoard())return say('走到驾驶室任一侧上车')
  // Wait aft of the door sweep, then move sideways to the open sill.
  const clearance=outriggers.visible?2.16:1.91
  const clear=d=>!blocked(d*clearance,.31)&&!blocked(d*1.8,-.43)&&!blocked(d*clearance,-.12)
  const wreckSide=Math.sign(donor.car.position.x)||-1
  const nearHouse=houseTrial||journey&&Math.abs(cottageDistance())<12
  const byConvoy=journey&&Math.abs(travel-journey.convoy.s)<9
  const preferred=byConvoy?1:cottage.hint&&nearHouse?1:gas?.close()&&!towardWreck?1:range()<=7.8&&(towardWreck||donor!==startCar)?wreckSide:nearHouse?1:-1
  sign=outside?Math.sign(actor.x)||-1:clear(preferred)?preferred:-preferred
  if(!clear(sign))return say('车门被挡住了，换另一侧试试')
  const wait=new T.Vector3(sign*clearance,0,.31)
  stopInput();v=side=0;run=false;resetSteering()
  transition={exit:!outside,time:0,from:actor.clone(),wait,approach:outside?actor.distanceTo(wait)/2.4:0}
  if(!outside){actor.set(sign*.32,.84,-.43);walkFacing=person.rotation.y=-sign*PI/2}
  outside=true;person.visible=true;timer=0;velocity.set(0,0)
  near=null;guides.visible=false
 }
 function animateDoor(dt){
  const a=transition
  a.time+=dt
  if(a.time<a.approach){
   actor.lerpVectors(a.from,a.wait,smooth(a.time/a.approach))
   const heading=Math.atan2(a.wait.x-a.from.x,a.wait.z-a.from.z)
   turnTo(a.time<a.approach-.12?heading:-sign*PI/2,dt);return
  }
  const t=clamp((a.time-a.approach)/1.86,0,1),u=a.exit?1-t:t
  const swing=ramp(u,0,.24)*(1-ramp(u,.8,1))
  // Park the unloaded hook over the bed while using the left doorway.
  if(sign<0)pose(home-1.42*ramp(u,0,.2)*(1-ramp(u,.8,1)),1.67,3.04)
  entryDoors[sign<0?0:1].rotation.y=sign*1.56*swing
  const align=ramp(u,.22,.42),step=ramp(u,.4,.61),slide=ramp(u,.58,.79)
  actor.set(sign*(T.MathUtils.lerp(Math.abs(a.wait.x),1.75,align)-.52*step-.91*slide),.84*step,.31-.74*align)
  turnTo(-sign*PI/2,dt)
  duck=ramp(u,.42,.62)
  person.visible=true
  stepOff=sin(PI*ramp(u,.36,.68))
  if(a.exit&&u<=.4&&!a.landed){landing=.38;a.landed=true}
  if(t===1){
   outside=a.exit;person.visible=outside;duck=0
   if(outside&&range()<8)donor.found=true
   transition=null;stopInput()
   if(!outside)window.marketRaid?.inventory.unload(true)
  }
 }
 function choose(){
  if(parkedCart&&!held&&distance(parkedCart.x-pos,travel-parkedCart.s)<1.45)
   return {kind:'cartPickup',label:'继续推车'}
  if(loadingCart()&&!secondLoad){
   const next=cottage.choose(actor)
   if(next?.kind==='furniture')return next
  }
  if(homeLoad())return byRoom()?{kind:'unload',label:wagon.visible?'放进生活车厢':'存进仓库'}:null
  if(held)return bedDist()<1.28?{kind:'deposit',label:'放进仓库'}:null
  const piece=fishingStop?.choose(actor)||gas?.choose(actor)||cottage.choose(actor)
  if(cottage.pushing?.())return piece
  const dropped=window.marketRaid?.groundItem(actor)
  if(piece&&dropped?.id==='ground'&&distance(...spot(dropped))<1.05){
   const inv=marketRaid.inventory
   if(inv.used()+inv.catalog[dropped.item.key][1]<=inv.capacity())return dropped
  }
  if(piece||dropped)return piece||dropped
  let best=1.37,result=null
  for(const n of donor.nodes){
   if(n.done)continue
   const dist=distance(...spot(n))
   if(dist<best){best=dist;result=n}
  }
  return result||(canBoard()||distance(Math.sign(actor.x)*1.86,-1.85)<1.1?window.marketRaid?.maintenance.action(actor):null)
 }
 function needsSpace(n){
  return ['wheel','door','deposit','engine'].includes(n.kind)&&!spaceFor(n.part?.k??held?.k??(n.kind==='engine'?2:1))
 }
 function work(choice){
  if(fishingStop?.active)return fishingStop.press()
  if(!outside||transition||task||job)return
  const n=choose()
  if(!n)return
  if(n.id==='pondFishing'){velocity.set(0,0);return fishingStop.open(n)}
  if(n.kind==='cartPickup'){
   if(window.marketRaid?.nearThreat())return say('先击退身边的怪物')
   held=parkedCart.first;secondLoad=parkedCart.second;parkedCart=null
   return
  }
  if(n.kind==='unload'&&loadingCart()&&roomLeft()<(secondLoad?2:1))return say('仓库空间不足')
  if(canInterrupt(n)&&window.marketRaid?.nearThreat())return say('先击退身边的怪物')
  if(n.id==='garageEngine'&&!spaceFor(2))return say('仓库需要 2 格')
  if(n.kind==='trunk'&&journey&&[0,2].includes(donor.profile?.kind)&&roomLeft()<1)return say('仓库已满 · 先腾出 1 格')
  if(n.kind==='furniture'&&journey&&roomLeft()<(loadingCart()?2:1))return say(wagon.visible?'仓库已满 · 先摆放家具':'仓库已满 · 先整理零件')
  if(n.id==='repairTruck'&&!metal)return marketRaid.maintenance.fix()
  if(n.kind==='roll'&&journey.fuelStop.opened)return journey.openWarehouse()
  const part=n.part&&n.kind!=='hood'
  if(part&&!choice&&(donor!==startCar||needsSpace(n)))return inspect(n)
  const scrap=choice==='scrap'
  if(!scrap&&needsSpace(n)){
   stopInput()
   return openShop(spaceHint(n.part?.k??held?.k??(n.kind==='engine'?2:1)))
  }
  if(!scrap&&n.kind==='engine'&&range()>7.8)return say('吊机够不到，先把卡车开近些')
  const [x,z]=n.kind==='deposit'?[0,1.44]:spot(n)
  const dest=n.raid||n.market||n.fuelStop||['deposit','unload','furniture','unlock'].includes(n.kind)?actor.clone():approach(n)
  if(journey)tripSave.write()
  const fast=avatar.look.code[6]===(n.kind==='door'?'2':'1')
  task={node:n,scrap,t:0,from:actor.clone(),dest,approach:actor.distanceTo(dest)/2.25,heading:Math.atan2((n.kind==='unload'?0:x)-dest.x,z-dest.z),
   duration:({search:1.03,shelf:1.3,pump:1.34,pry:1.58,roll:2.25,furniture:1.17,unlock:1.09,unload:1.08,hood:1.08,trunk:1.34,deposit:1.18,fuel:1.52})[n.kind]||(fast?1.76:2.12)}
  if(n.kind==='furniture')task.original={position:n.obj.position.clone(),rotation:n.obj.quaternion.clone(),scale:n.obj.scale.clone(),parent:n.obj.parent}
  if(n.id==='ground')task.duration=.24
  if(n.id==='garageEngine')marketRaid.engineLiftStarted()
  if(n.id==='convoy')task.duration=2.6
  if(n.id==='repairTruck'){
   task.duration=2.4
   const target=new T.Vector3(Math.sign(actor.x)*marketRaid.maintenance.serviceX(),0,-1.88)
   // Clear wide fenders before moving along the engine bay.
   const via=actor.clone()
   if(outriggers.visible&&Math.abs(actor.x)<2.3)via.x=target.x
   if(blocked(via.x,via.z))via.copy(actor)
   task.via=via
   task.sideStep=actor.distanceTo(via)/2.7
   for(let i=1;i<=24;i++){
    const step=via.clone().lerp(target,i/24)
    if(blocked(step.x,step.z))break
    dest.copy(step)
   }
   task.approach=task.sideStep+via.distanceTo(dest)/2.7
   task.heading=Math.atan2(x-dest.x,z-dest.z)
  }
  if(journey&&['wheel','door','trunk','fuel','hood','engine'].includes(n.kind))task.duration*=journey.missions.effects.tools
  if(journey&&n.id!=='repairTruck'&&['search','wheel','door','trunk','fuel','hood','engine','furniture','unlock'].includes(n.kind))task.duration*=proficiency.searchPeriod()
  velocity.set(0,0)
  if(held){
   if(n.kind==='unload'&&loadingCart())person.attach(held.p)
   task.q=held.p.quaternion.clone();task.scale=held.p.scale.clone()
   task.endQ=new T.Quaternion()
  }
  stopInput();timer=0
 }
 function complete(n,scrap){
  if(n.raid){marketRaid.complete(n);return}
  if(n.market){say(cottage.complete(n),3.3);tripSave.write();return}
  if(n.fuelStop){
   if(n.kind==='pump')boost+=journey.fuelStop.distance
   say(gas.complete(n),3.6);tripSave.write();return
  }
  if(n.kind==='hood'){
   n.kind='engine';n.label='松开引擎螺栓';say(n.part?partQuality(n.part)+'发动机 · '+n.part.l+' 级':'发现发动机，再按 F 拆卸');return
  }
  n.done=true
  if(scrap){
   const piece=n.kind==='engine'?donor.engine:n.obj
   spray(piece.getWorldPosition(new T.Vector3()),14);piece.removeFromParent()
   metal+=fieldValue(n.part);proficiency.gain('salvage',2);journey.missions.mark('field')
   say('现场回收 · 废钢 +'+fieldValue(n.part));tripSave.write();return
  }
  switch(n.kind){
   case 'unlock':cottage.unlock();say('门开了 · 靠近绿色标记，按 F 搬家具');break
   case 'furniture':
    const load={k:n.k,p:n.obj,site:cottage.site}
    if(loadingCart()){
     load.cart=true;secondLoad=load
    }else{
     load.cart=!!(journey&&factoryGear.amount('cart')&&!parkedCart)
     held=load
    }
    if(held.cart){
     say(secondLoad?'装了 2 件 · 推回车上':'装了 1 件 · 还可再装一件')
     break
    }
    say('原路出门，送到'+(wagon.visible?'生活车厢':'卡车后斗'));break
   case 'unload':
    for(const load of [held,secondLoad]){
     if(!load)continue
     if(load.site)load.site.taken++
     load.p.removeFromParent();livingRoom.collect(load.k);count++;proficiency.gain('salvage',2)
    }
    held=secondLoad=null;tripSave.write();break
   case 'engine':donor.ready=true;say('螺栓已卸下，回驾驶室操作吊机',4);break
   case 'trunk':{
    proficiency.gain('salvage',2)
    journey?.missions.mark('trunk')
    const amount=donor.profile?.metal??(1+Math.floor(Math.random()*3))
    donor.loot.visible=false;metal+=amount
    const food=donor.profile?.kind===2?3:donor.profile?.kind===0?1:0
    if(food)livingRoom.addFood(food)
    const spare=donor.profile?.kind===2?'coil':donor.profile?.kind===0?'cell':null
    if(spare)(journey.market.state.items??=[]).push({kind:spare,src:'wreck',at:'store'})
    const keys=Object.keys(farmCrops)
    const seed=journey?fleet.addSeeds(keys[(journey.number+Math.round(Math.abs(travel-donor.car.position.z)))%keys.length],1):''
    if(seed)tripSave.write(true)
    say((seed?seed+' · ':'')+'废钢 +'+amount+(food?' · 食材 +'+food:'')+(spare?' · '+(spare==='coil'?'压缩机':'旧电池')+'入库':''),3.5);break
   }
   case 'fuel':journey?.missions.mark('fuel');boost=60;n.obj.visible=false;say('回收燃油 · 接下来 60 米动力增强');break
   case 'wheel':case 'door':{
    const k=n.kind==='wheel'?1:4
    held={k,p:n.obj,...n.part}
    say('搬到卡车后斗，按 F 装车');break
   }
   case 'deposit':{
    if(held.k===4)held.door=true
    const o={l:1,...held,b:null};bag.push(o);stow(o);selected=bag.length-1
    journey?.missions.record(donor)
    count++;held=null;proficiency.gain('salvage',2);cargoReceipt(o);break
   }
  }
 }
 function hoistEngine(){
  if(!outside&&!job&&!modal()&&gas?.hoist())return true
  if(!donor.ready||outside||job||range()>7.8||modal())return false
  if(!spaceFor(2)){openShop(spaceHint(2));return true}
  if(journey)tripSave.write()
  const engine=donor.engine
  donor.ready=false;scene.attach(engine)
  const load={k:2,donor,level:donor.nodes[0].part?.l,p:engine,x:donor.car.position.x+pos,s:travel-engine.position.z}
  near=load;roadside.push(load);pickup()
  return true
 }
 const velocity=new T.Vector2()
 let phase=0,pace=0,landing=0,stepOff=0,duck=0
 const turnTo=(angle,dt)=>{person.rotation.y+=Math.atan2(sin(angle-person.rotation.y),cos(angle-person.rotation.y))*(1-Math.exp(-17*dt))}
 const ramp=(f,start,end)=>smooth((f-start)/(end-start))
 const grasp=new T.Vector3(0,1.07,.392)
 // Stand close enough to reach the fasteners, allowing room for the part to clear the car.
 function approach(n){
  const [x,z]=spot(n)
  const sidePart=Math.abs(n.x)>.7
  const end=new T.Vector3(x+(sidePart?Math.sign(n.x)*.74:0),0,z+(sidePart?0:Math.sign(n.z)*.66))
  if(blocked(end.x,end.z))return actor.clone()
  return end
 }
 function advanceWork(dt){
  const a=task,n=a.node
  a.t+=dt
  const f=clamp((a.t-a.approach)/a.duration,0,1)
  a.f=f
  const u=a.approach?ramp(a.t,0,a.approach):1
  if(a.sideStep&&a.t<a.sideStep)actor.lerpVectors(a.from,a.via,ramp(a.t,0,a.sideStep))
  else if(a.sideStep&&a.approach>a.sideStep)actor.lerpVectors(a.via,a.dest,ramp(a.t,a.sideStep,a.approach))
  else actor.lerpVectors(a.from,a.dest,u)
  if(n.id==='repairTruck'&&u<.86)turnTo(Math.atan2(a.dest.x-a.from.x,a.dest.z-a.from.z),dt)
  else turnTo(a.heading,dt)
  if(n.market)cottage.animate(n,ramp(f,.19,.92))
  if(n.fuelStop){
   gas.animate(n.kind,ramp(f,.22,.97))
   if(n.kind==='pry'&&f>.23&&f<.5&&Math.random()<.24){
    const [x,z]=spot(n);spray(new T.Vector3(x,1,z),3)
   }
  }
  if(n.kind==='hood')donor.hood.rotation.x=-1.18*(ramp(f,.26,.87)+.046*sin(PI*ramp(f,.8,1)))
  if(n.kind==='trunk')donor.trunk.rotation.x=1.2*ramp(f,.18,.55)
  if(n.kind==='unlock')cottage.cut(ramp(f,.42,1))
  if(n.kind==='furniture'){
   if(f>.27&&!a.part){
    a.part=n.obj;person.attach(a.part)
    a.origin=a.part.position.clone();a.scale=a.part.scale.clone();a.q=a.part.quaternion.clone()
    a.endQ=new T.Quaternion()
   }
   if(a.part){
    const lift=ramp(f,.27,.97)
    a.part.position.lerpVectors(a.origin,grasp,lift)
    a.part.position.y+=.16*sin(lift*PI)
    a.part.quaternion.slerpQuaternions(a.q,a.endQ,lift)
    a.part.scale.lerpVectors(a.scale,new T.Vector3(1.46,1.46,1.46),lift)
   }
  }
  if(n.kind==='unload'){
   const u=ramp(f,.16,.97)
   const end=person.worldToLocal(new T.Vector3(Math.sign(actor.x)*.72,wagon.visible?1.29:1.69,homeSpot()[1]))
   held.p.position.lerpVectors(grasp,end,u)
   held.p.position.y+=.48*sin(PI*u)
   held.p.scale.copy(a.scale).multiplyScalar(1-ramp(f,.77,.99))
  }
  if(n.kind==='deposit'){
   const rise=ramp(f,.08,.51),release=ramp(f,.41,.88),settle=ramp(f,.87,1)
   const local=grasp.clone();local.y+=rise*.79;local.z+=rise*.14
   const landingPoint=storagePose(totalLoad())
   const dest=person.worldToLocal(landingPoint.parent.localToWorld(landingPoint.xyz.clone()))
   held.p.position.lerpVectors(local,dest,release)
   held.p.position.y+=sin(PI*release)*.51+.074*sin(PI*settle)
   a.endQ.copy(person.quaternion).invert().multiply(landingPoint.parent.getWorldQuaternion(new T.Quaternion()))
   if(held.k===4)a.endQ.multiply(new T.Quaternion().setFromAxisAngle(forward,PI/2))
   held.p.quaternion.slerpQuaternions(a.q,a.endQ,ramp(f,.22,.88))
   held.p.scale.lerpVectors(a.scale,new T.Vector3().setScalar(held.k===4?.61:.82),release)
   if(f>.86&&!a.impacted){a.impacted=true;springV=-.41;spray(landingPoint.parent.localToWorld(landingPoint.xyz),6)}
  }
  if(!a.scrap&&(n.kind==='wheel'||n.kind==='door')){
   if(f>=.53&&!a.part){
    a.part=n.obj;person.attach(a.part)
    a.origin=a.part.position.clone();a.scale=a.part.scale.clone();a.q=a.part.quaternion.clone()
    a.endQ=new T.Quaternion().setFromEuler(new T.Euler(n.kind==='wheel'?PI/2:0,n.kind==='wheel'?0:PI/2,0))
   }
   if(a.part){
    const free=ramp(f,.53,.72),lift=ramp(f,.67,1)
    const point=a.origin.clone();point.z-=.24*free
    a.part.position.lerpVectors(point,grasp,lift)
    a.part.position.y+=.048*sin(lift*PI)
    a.part.quaternion.slerpQuaternions(a.q,a.endQ,ramp(f,.55,.95))
    a.part.scale.lerpVectors(a.scale,new T.Vector3().setScalar(n.kind==='wheel'?1:.72),lift)
   }
  }
  if(['door','engine','wheel'].includes(n.kind)&&f>.2&&f<(n.kind==='engine'?.79:.53)){
   const pulse=Math.floor((f-.2)*12)
   if(a.pulse!==pulse){
    a.pulse=pulse
    const contact=(n.kind==='engine'?donor.engine:n.obj).getWorldPosition(new T.Vector3())
    contact.y+=n.kind==='engine'?.21:.05
    contact.x+=Math.sign(n.x)*.13
    spray(contact,n.kind==='door'?9:3)
   }
  }
  if(f>=1){task=null;complete(n,a.scrap)}
 }
 const canInterrupt=n=>n.kind==='search'||n.kind==='unlock'||n.kind==='furniture'||n.fuelStop||n.id==='repairTruck'
 const interruptible=()=>task&&canInterrupt(task.node)
 function cancelSearch(){
  if(fishingStop?.active)fishingStop.cancel('遇敌 · 已收竿')
  if(!interruptible())return
  const n=task.node
  if(n.market)cottage.animate(n,0)
  if(n.fuelStop)gas.animate(n.kind,0)
  if(n.kind==='unlock')cottage.cut(0)
  if(n.kind==='furniture'&&task.part){
   const saved=task.original
   saved.parent.add(n.obj);n.obj.position.copy(saved.position)
   n.obj.quaternion.copy(saved.rotation);n.obj.scale.copy(saved.scale)
  }
  say(n.id==='repairTruck'?'已停止修车':n.id==='stripPanel'?'已停止拆卸':'已停止搜刮')
  task=null
 }
 function walk(dt){
  if(!transition&&task?.node.kind!=='unload'&&loadingCart()&&window.marketRaid?.nearThreat())parkCart(true)
  if(!transition&&!held&&(interruptible()||cottage.pushing?.())&&window.marketRaid?.nearThreat()){
   cancelSearch()
   if(cottage.pushing?.()){cottage.parkCart();say('遇敌停车 · 货物保留')}
  }
  const moving=stick.length()>.2||['w','a','s','d'].some(k=>keys.has(k))
  if(interruptible()&&moving)cancelSearch()
  if(fishingStop?.active&&moving)fishingStop.cancel('已收竿')
  clock+=dt
  const oldX=actor.x,oldZ=actor.z
  if(transition)animateDoor(dt)
  else if(task)advanceWork(dt)
  else if(fishingStop?.active)turnTo(fishingStop.heading(actor),dt)
  else{
   const dir=walkingDirection()
   const heading=dir.lengthSq()>.018?Math.atan2(dir.x,dir.y):null
   const speed=cottage.pushing?.()?2.45/(1+pack.weight()*.055):held?(loadingCart()?2.05:1.65)*(homeLoad()&&journey?.market.state.folded?1.4:1)*(journey?.missions.effects.carry??1):keys.has('shift')||stick.length()>.95?4.3:2.58
   dir.multiplyScalar(speed*(window.marketRaid?.meleeStride()??1))
   velocity.lerp(dir,1-Math.exp(-(dir.lengthSq()?14:22)*dt))
   const mx=actor.x+velocity.x*dt,mz=actor.z+velocity.y*dt
   if(!blocked(mx,actor.z))actor.x=mx
   if(!blocked(actor.x,mz))actor.z=mz
   if(heading!==null){walkFacing=heading;turnTo(heading,dt)}
  }
  const moved=Math.hypot(actor.x-oldX,actor.z-oldZ)
  const speed=transition&&transition.time>=transition.approach?0:Math.min(4.3,moved/dt)
  pace+=(speed-pace)*(1-Math.exp(-18*dt))
  phase+=moved*PI/(2*clamp(pace*.116,.178,.385))
  const f=task?.f||0,kind=task?.node.kind
  const busy=ramp(f,.01,.24)*(1-ramp(f,.66,.98))
  const loading=kind==='deposit'||kind==='unload'
  const load=loading?1-ramp(f,.47,.85):held?1:task?.part?ramp(f,kind==='furniture'?.27:.53,.72):0
  const bend=busy*(kind==='wheel'?1:kind==='engine'?.63:loading?.19:.46)
  const stroke=['wheel','door','engine'].includes(kind)?busy*sin(PI*2*ramp(f,.17,kind==='engine'?.83:.55)*3)*(1-load):0
  const raise=loading?ramp(f,.09,.52)*(1-ramp(f,.52,.96)):kind==='hood'?sin(PI*f)*.53:0
  landing*=Math.exp(-10*dt)
  const repairing=kind==='repairTruck'
  const repairPose=repairing?marketRaid.maintenance.pose(f):{}
  const fishing=fishingStop?.active
  avatar.animate({phase,pace,stride:clamp(pace/1.42,0,1),clock,load,stroke,bend:bend+landing,
   reach:cottage.pushing?.()?1:busy,raise,stepOff,duck,working:!!window.marketRaid&&!held||!!task?.node.market||!!cottage.pushing?.()||!!transition||!!task?.node.fuelStop||kind==='furniture'||kind==='unlock'||kind==='hood'||kind==='trunk'||kind==='fuel',...window.marketRaid?.combatPose(),...repairPose,...fishingStop?.pose()})
  if(held&&!loading&&!loadingCart()){
   held.p.position.copy(grasp)
   held.p.position.y+=.021*cos(phase*2)*Math.min(1,pace)
  }
  displayCart(moved)
  window.marketRaid?.pose(avatar,dt,!!transition,fishing||!!task||!!held||!!cottage.pushing?.())
  if(fishing)fishingStop.renderRod(avatar)
  nearest=fishing?null:choose()
 }
 const put=document.createElement('button')
 put.id='parkCart';put.hidden=true;$('hud').append(put)
 put.onclick=()=>{
  if(!outside||task||!cottage.pushing?.())return
  stopInput();cottage.putBack();tripSave.write()
 }
 function display(dt){
  const pushing=cottage.pushing?.()
  pack?.display(!task&&!transition&&!held&&!job&&(outside&&cottage.hint&&Math.abs(cottageDistance())<14||journey.market.state.items?.some(o=>o.at==='pack'||o.at==='store')))
  put.hidden=!outside||!pushing||!!task
  if(!put.hidden)setHudText('parkCart',journey.market.state.load.length?'放回上一件':'放下推车')
  const hudEl=$('hud'),q=$('exitTruck'),mark=$('salvageMark')
  hudEl.classList.toggle('walking',outside)
  pad.hidden=!outside||!!transition
  q.disabled=!!job||!!transition||!!task
  q.hidden=outside&&(pushing||!!held||!canBoard())
  if(q.dataset.mode!==String(outside)){
   q.dataset.mode=String(outside);q.innerHTML=(outside?'上车':'下车')+' <kbd>Q</kbd>'
  }
  $('houseBtn').classList.toggle('atDoor',availableRoom())
  const nearby=range()<=7.8
  const guide=$('homeGuide')
  const carrying=homeLoad(),inside=actor.x>cottage.root.position.x&&Math.abs(cottageDistance())<7
  const seeking=outside&&!pushing&&!held&&actor.x+pos>1.45&&!inside&&cottage.left>0&&distance(...cottage.spot(cottage.front))<18
  let waypoint=outside&&!held&&!(canBoard()&&journey?.fuelStop.stage===3)&&gas?.guide(actor)
  if(outside&&held&&!carrying)waypoint=[Math.sign(actor.x||1)*1.54,1.53,"仓库"]
  if(outside&&pushing&&journey.market.state.load.length&&!inside)waypoint=[1.9,1.5,'卸货']
  if(seeking&&cottage.hint&&Math.abs(cottageDistance())<12){
   const {x,z}=journey.market.state
   waypoint=[...cottage.spot({x,z}),'购物车']
  }
  guide.hidden=!!task||!!transition||!!nearest||(!waypoint&&!carrying&&(Math.abs(cottageDistance())>13||!seeking))
  if(!guide.hidden){
   const exit=carrying&&inside
   const [x,z]=waypoint||(carrying&&!inside?homeSpot():cottage.spot(cottage.front))
   const screen=new T.Vector3(x,.51,z).project(cam)
   const left=clamp((screen.x+1)*innerWidth*.5,72,innerWidth-72)
   const top=clamp((1-screen.y)*innerHeight*.5,innerWidth<=390?232:130,innerHeight-(innerWidth<=390?160:99))
   guide.style.left=left+'px';guide.style.top=top+'px'
   const arrow=screen.x<-.85?'◀ ':screen.x>.85?'▶ ':screen.y<-.8?'▼ ':''
   setHudText('homeGuide',arrow+(waypoint?waypoint[2]:exit?'出口':carrying?(wagon.visible?'生活车厢':'卡车后斗'):journey?'入口':'民宅入口')+' · '+distance(x,z).toFixed(1)+' m')
  }
  mark.hidden=outside||job||!nearby
  if(!mark.hidden){
   const a=new T.Vector3(donor.car.position.x,1.78,donor.car.position.z).project(cam)
   const slim=innerWidth<=390&&innerHeight>innerWidth
   const margin=slim?70:75
   mark.style.left=clamp((a.x+1)*innerWidth*.5,margin,innerWidth-margin)+'px'
   mark.style.top=clamp((1-a.y)*innerHeight*.5,slim?260:175,innerHeight-(slim?186:130))+'px'
   mark.hidden=a.z>1||Math.abs(a.x)>1||Math.abs(a.y)>1
   const left=donor.nodes.filter(n=>!n.done).length
   mark.disabled=!left&&!donor.ready
   setHudText('salvageMark',journey&&!donor.ready&&left?'废车':donor.ready?'吊装发动机 · F':!left?'已拆空':(donor.profile?.name||'废车')+(left===donor.nodes.length?' · 下车拆解':' · 剩 '+left+' 处'))
  }
  for(const n of donor.nodes){
   n.gem.visible=outside&&!n.done&&!held&&n!==nearest&&!transition
   n.gem.position.y=(n.kind==='wheel'?.89:1.23)+.052*sin(clock*3+n.z)
   n.gem.rotation.y=clock*2
  }
  if(!outside){
   marker.visible=false
   if(nearby&&!donor.found&&!job)setHudText('goal',donor===startCar?'Q 下车 · 左侧废车，右侧民宅':'Q 下车 · 靠近绿色标记拆件')
   if((donor.ready&&nearby||gas?.canLift())&&!job){
    setHudText('goal',gas?.canLift()?journey.cargoName()+' · 按 F 吊装':'发动机已松开 · 按 F 吊装')
    $('pick').hidden=false;$('pick').dataset.name='engine'
    const label=gas?.canLift()?'吊装'+journey.cargoName():'吊装发动机'
    if($('pick').querySelector('[data-hoist]')?.textContent!==label)$('pick').innerHTML='<kbd>F</kbd><span data-hoist>'+label+'</span>'
    $('focus').hidden=true;setHudText('hint','')
   }
   if(boost>0&&!docking&&!gas?.canLift())setHudText('goal','燃油增压 · 剩余 '+Math.ceil(boost)+' 米')
   return
  }
  if(fishingStop?.active){
   $('pick').hidden=$('work').hidden=true;marker.visible=false
   setHudText('goal','水塘钓鱼')
   setHudText('hint',fishingStop.hint())
   return
  }
  const action=nearest&&!task&&!transition&&!(canInterrupt(nearest)&&window.marketRaid?.nearThreat())
  $('pick').hidden=!action
  const inspectable=action&&nearest.part&&nearest.kind!=='hood'&&(donor!==startCar||needsSpace(nearest))
  const full=action&&!inspectable&&needsSpace(nearest)
  const label=inspectable?'查看'+types[nearest.part.k]:full?'整理仓库':nearest?.label
  if(action&&$('pick').dataset.name!==label){
   $('pick').dataset.name=label;$('pick').innerHTML='<kbd>F</kbd>'+label
  }
  $('work').hidden=!task||task.node.id==='repairTruck'
  if(task)$('work').firstElementChild.style.width=100*task.t/(task.duration+task.approach)+'%'
  if(task)setHudText('goal',task.node.id==='repairTruck'?'修车中 · 移动取消':task.node.label+'…')
  else if(action&&nearest.id==='repairTruck')setHudText('goal',marketRaid.maintenance.hint())
  else if(inspectable)setHudText('goal',partQuality(nearest.part)+' · '+types[nearest.part.k]+' '+nearest.part.l+'级')
  else if(action&&['wheel','door','hood','engine','fuel','trunk'].includes(nearest.kind))setHudText('goal',full?'仓库已满 · 先整理':'废车 → '+label)
  else if(cottage.hint&&Math.abs(cottageDistance())<15&&!held)setHudText('goal',cottage.hint())
  else if(held)setHudText('goal',types[held.k]+' → '+(carrying&&wagon.visible?'拖车侧面':'卡车后斗'))
  else if(gas?.close())setHudText("goal",gas.hint)
  else if(donor.ready)setHudText('goal',canBoard()?'Q 上车吊装发动机':'返回驾驶室吊装发动机')
  else if(atFactory())setHudText("goal","靠近工厂 · 点工厂进入")
  else if(journey?.missions.fitting&&!action)setHudText('goal',canBoard()?'Q 上车 → 改装':'走到驾驶室旁 → 上车改装')
  else if(availableRoom())setHudText('goal',canBoard()?'H 布置 · Q 上车':'H 布置 · 走到车门旁上车')
  else if(cottage.site===journey?.yard&&Math.abs(cottageDistance())<12)setHudText('goal','汽修厂 · 搜两侧柜子')
  else if(actor.x+pos>3&&Math.abs(cottageDistance())<16)setHudText('goal',(cottage.site?.name||'废弃民宅')+' · '+(cottage.open?'剩余 '+cottage.left+' 件':'靠近大门'))
  else setHudText('goal',canBoard()?'Q 上车 · 或靠近零件拆卸':'步行探索 · 靠近零件拆卸')
  const hint=transition||task?.node.id==='repairTruck'?'':task?task.node.label+'…':full?spaceHint(nearest.part?.k??held?.k??(nearest.kind==='engine'?2:1)):timer>0?message:action?'':gas?.close()&&journey.fuelStop.stage===3?(canBoard()?'点上车，操作吊机':'沿原路返回驾驶室'):homeLoad()?(inside?'从左侧大门回到公路':wagon.visible?'走到拖车侧面，按 F 收纳':'走到车旁，按 F 收纳'):held?'靠近卡车后斗装车':canBoard()?'靠近绿色标记拆件 · Q 上车':donor.ready?'走回驾驶室旁':touchUI.matches?'拖动左侧摇杆，靠近绿色标记':'WASD 移动 · Shift 奔跑 · F 互动'
  const quiet=journey&&touchUI.matches&&!held&&!donor.ready&&!action&&timer<=0&&journey.fuelStop.stage!==3
  setHudText('hint',quiet?'':action&&timer<=0&&cottage.advice?.(nearest)||hint)
  marker.visible=!!action
  if(action){
   const [x,z]=nearest.kind==='deposit'?[0,1.52]:spot(nearest)
   marker.position.set(x,nearest.kind==='deposit'?1.79:nearest.kind==='wheel'?.82:1.19,z)
  }
 }
 function distanceToWreck(wreck,viewer){
  const p=wreck.car.position
  return Math.hypot(p.x-(viewer?.x??0),p.z-(viewer?.z??0))
 }
 function tick(dt){
  startCar.car.position.set(-4-pos,0,travel-1.75)
  const viewer=outside?actor:null
  if(!task&&!transition&&!held){
   donor=startCar
   let closest=distanceToWreck(startCar,viewer)
   for(const wreck of obstacles){
    if(!wreck.p.visible)continue
    const d=distanceToWreck(wreck.donor,viewer)
    if(d<closest){donor=wreck.donor;closest=d}
   }
  }
  if(journey&&!task&&!transition&&!cottage.pushing?.()){
   const site=journey.nearest(journey.buildings,roadViewerMeter())
   if(cottage.site!==site){
    cottage.root.visible=false
    cottage=houseFor(site)
   }
  }
  gear?.()
  cottage.tick(actor,outside,held,clock)
  gas?.tick(actor,outside,clock,task||transition,dt)
  if(outside)walk(dt)
  else displayCart(0)
  if(run)boost=Math.max(0,boost-Math.abs(v)*dt)
  blend+=((outside?1:0)-blend)*(1-Math.exp(-6*dt))
  if(!outside&&blend<.001)blend=0
  startCar.car.visible=Math.abs(roadViewerMeter()-1.75)<36
 }
 function interact(){
  if(outside)work()
  else if(!hoistEngine())pickup()
 }
 if(location.hash==='#preview'){
  // Use the playable rig and the saved outfit without starting a run.
  $('hud').hidden=false
  $('hud').innerHTML='<nav class="preview"><button id="wide">全景</button><button id="driver">拾荒者</button><button id="male">男</button><button id="female">女</button><button id="truck">车头</button><button id="route">公路</button><button id="salvage">资源</button><button id="donor">废车</button><button id="station">加油站</button><button id="base">营地</button><button class="gold" id="play">开始驾驶 →</button></nav>'
  onkeydown=onkeyup=null
  cottage.root.visible=false
  startCar.car.visible=camp.visible=false
  person.visible=true
  actor.set(-2.24,0,-1.61);person.rotation.y=-2.84
  pos=2.48
  for(const surface of [ground,verge,nextStrip])surface.position.x=-pos
  offset.value=14
  for(const item of [...roadside,...obstacles])item.p.visible=false
  rigLoad()
  const salvage=group(scene)
  for(const [kind,x,z,angle] of [[0,-.93,-.41,-.21],[2,.02,-.42,-.34],[3,.953,-.37,.24],[1,-.565,.53,.28],[4,.487,.53,-.21]]){
   const part=model(kind)
   part.position.set(x,heightOf[kind]/2,z);part.rotation.y=angle;salvage.add(part)
   const shade=add(salvage,new T.Mesh(new T.PlaneGeometry(1.07,kind===3?1.36:.94),contactMat),x,.005,z)
   shade.rotation.x=-PI/2
  }
  const frame=(id,center,r,az,el)=>{
   $(id).onclick=()=>{
    salvage.visible=id==='salvage'
    startCar.car.visible=id==='donor';garage.visible=id==='station';camp.visible=id==='base'
    ground.position.x=garage.visible?-9.91:camp.visible?0:-pos
    verge.visible=nextStrip.visible=!garage.visible
    verge.position.x=nextStrip.position.x=ground.position.x
    startCar.car.position.set(0,0,0)
    garage.rotation.y=0;garage.position.set(0,0,-2)
    rig.visible=person.visible=!salvage.visible&&!startCar.car.visible&&!garage.visible&&!camp.visible
    const face=id==='male'||id==='female'
    avatar.applyLook(face?{...avatar.look,gender:+(id==='female'),code:'13'+avatar.look.code.slice(2)}:avatar.look)
    yaw=az;pitch=el;zoom=1
    view.target=()=>center
    view.frame=()=>r*Math.max(1,1.24/cam.aspect)
    dirty=true
   }
  }
  frame('wide',[-.52,1.26,0],10.67,-2.26,.39)
  frame('driver',[-2.24,.838,-1.61],4.47,-2.53,.29)
  for(const id of ['male','female'])frame(id,[-2.24,1.442,-1.61],1.97,-2.62,.24)
  frame('truck',[0,1.42,-1.11],6.44,-2.59,.41)
  frame('salvage',[0,.036,0],3.56,.11,.864)
  frame('donor',[0,.494,0],7.13,.915,.445)
  frame('station',[-.73,2.035,0],15.44,.43,.325)
  frame('base',[-.796,2.16,0],22.37,.264,.338)
  frame('route',[0,1.02,-1.52],17,.29,.68)
  $('wide').click()
  $('play').onclick=()=>location.replace('trip.html')
  view.simulate=dt=>{
   clock+=dt
   avatar.animate({phase:0,pace:0,stride:0,clock,load:0,stroke:0,bend:0,reach:0,raise:0,stepOff:0,working:false})
   dirty=true
  }
  return {active:true}
 }
 if(houseTrial){
  levels[5]=1;refresh();outside=donor.found=person.visible=true;blend=1
  actor.set(5.84,0,1.45);person.rotation.y=PI/2;yaw=0;pitch=1.019
  camp.visible=false
 }
 $('exitTruck').onclick=()=>enterExit()
 $('salvageMark').onclick=()=>{if(!hoistEngine())enterExit(true)}
 // A second thumb tapping while the joystick is held may never generate a click.
 // Cancel the compatibility click so one tap cannot trigger the next action too.
 $('pick').addEventListener('touchstart',e=>{
  e.preventDefault()
  if(!modal()&&!livingRoom.open&&!$('pick').hidden)interact()
 },{passive:false})
 $('pick').onclick=interact
 function donors(){return [startCar,...obstacles.map(w=>w.donor)]}
 function snapshot(){
  return {boost,cars:donors().map(d=>({ready:d.ready,found:d.found,hood:d.nodes[0].kind==='engine',
   parts:d.nodes.map(n=>n.done)}))}
 }
 function restore(s){
  boost=s.boost
  donors().forEach((d,i)=>{
   const c=s.cars[i]
   d.ready=c.ready;d.found=c.found
   if(c.hood){
    d.hood.rotation.x=-1.18
    d.nodes[0].kind='engine';d.nodes[0].label='松开引擎螺栓'
   }
   d.nodes.forEach((n,j)=>{
    if(!c.parts[j])return
    n.done=true
    if(n.kind==='engine'){if(!d.ready)d.engine.removeFromParent()}
    else if(n.kind==='trunk'){d.trunk.rotation.x=1.2;d.loot.visible=false}
    else n.obj.removeFromParent()
   })
  })
 }
 function barriers(emit){
  for(const site of [cottage,gas]){
   if(!site?.root.visible)continue
   const {x,z}=site.root.position
   site.barriers((a,b,w,d,h,wall)=>emit(x+pos+a,z-travel+b,w,d,h,wall))
  }
 }
 return {barriers,attackIntent,get combatHint(){
  if(transition)return '正在上下车'
  if(task)return '操作中 · 暂停攻击'
  if(held)return '先把手里的东西送回车上'
  if(cottage.pushing?.())return '放下推车再攻击'
  return ''
 },blocked,guideTruck,serviceDoor(side,open){entryDoors[side<0?0:1].rotation.y=side*1.56*open},get occupied(){return !!(transition||task||held)},get repairing(){return task?.node.id==='repairTruck'?{f:task.f||0,avatar}:null},cancelSearch,snapshot,restore,get scenery(){return [cottage.root,gas?.root,startCar.car]},get facing(){return person.rotation.y},get stable(){return !held&&!task},startWreck:{s:1.75,donor:startCar},stopInput,createDonor,tick,display,enterExit,interact,actor,get atFactory(){return atFactory()},get canArrange(){return availableRoom()},get houseBlend(){return smooth((actor.x+pos-1.8)/5)*(1-smooth((Math.abs(cottageDistance())-11)/9))},get active(){return outside},get blend(){return blend},get boost(){return boost},get ready(){return !!gas?.canLift()||donor.ready&&range()<=7.8}}
})()
addEventListener('hashchange',e=>{if([e.oldURL,e.newURL].some(url=>new URL(url).hash==='#preview'))location.reload()})

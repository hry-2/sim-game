// Combat shares the journey's road, clock, vehicle, interactions and checkpoint.
if(journey)window.marketRaid=(()=>{
 const root=group(scene),actor=expedition.actor
 const trade=createRaidTrade(),state=trade.state
 const arms=buildArmament(state)
 const maintenance=createMaintenance(state,tell,()=>audio)
 const crowd=[],sphere=new T.SphereGeometry(1,12,9)
 const redEye=new T.MeshBasicMaterial({color:0xff4328})
 let clock=0,swing=0,weapon,immune=0,hit=false,target,entering=false,note='',notice=0,attackQueued=0,manualSwing=false,queuedIntent=null,lastMeleeTarget=null,meleeFocus=0,attackInput=null,heldAttackTime=0
 const css=document.createElement('style')
 css.textContent=`
 #roadFight{position:fixed;top:calc(max(12px,env(safe-area-inset-top)) + 140px);left:calc(max(12px,env(safe-area-inset-left)) + 94px);display:flex;gap:5px;z-index:14}
 #roadFight button{font:bold 12px system-ui;padding:6px 9px;min-height:36px;background:#19322fee;color:#ffe6ad;border-radius:7px}
 @media(orientation:portrait){#dayDial:not(.indoors),#roadFight{top:calc(max(12px,env(safe-area-inset-top)) + 162px)}}
 @media(max-width:380px){#roadFight button{padding-inline:5px;font-size:11px}#roadFight{gap:3px}}
 #roadFight .gold{background:#f6bd57;color:#1d302a}
 #raidFlash{position:fixed;inset:0;box-shadow:inset 0 0 60px #ff3415;pointer-events:none;z-index:19;opacity:0}
 #roadNote{position:fixed;top:calc(max(12px,env(safe-area-inset-top)) + 204px);left:50%;transform:translateX(-50%);background:#122623ec;color:#ffdc97;font:700 13px system-ui;white-space:nowrap;border-radius:6px;padding:6px 10px;pointer-events:none}
 @media(orientation:landscape) and (max-height:500px){#roadFight{top:8px;left:50%;transform:translateX(-50%)}#roadNote{top:auto;bottom:12px}}
 `
 document.head.append(css)
 $('hud').insertAdjacentHTML('beforeend','<div id="raidFlash"></div><div id="roadFight"><button id="raidBag">背包</button><button class="gold" hidden id="roadShop">交易</button><button class="gold" id="roadPerk">熟练度</button><button class="gold" hidden id="repelMonsters">驱散</button></div><span hidden id="roadNote"></span>')
 function tell(text){note=text;notice=2.2}
 function reset(){
  if(weapon){weapon.removeFromParent();weapon=null}
  swing=hitPause=meleeFocus=0;target=lastMeleeTarget=null
  clearStrikeInput()
 }
 const autoMelee=()=>state.autoMelee!==false
 const meleeButton=document.createElement('button')
 meleeButton.id='meleeAttack';meleeButton.type='button';meleeButton.className='gold';meleeButton.hidden=true
 meleeButton.innerHTML='<svg viewBox="0 0 70 70" aria-hidden="true"><circle class="attackTrack" cx="35" cy="35" r="32"/><circle class="attackArc" cx="35" cy="35" r="32" pathLength="100"/></svg><span>攻击</span>'
 meleeButton.setAttribute('aria-keyshortcuts','Space')
 $('hud').append(meleeButton)
 const attackArc=meleeButton.querySelector('.attackArc')
 function setAutoMelee(enabled){
  if(autoMelee()===enabled)return
  state.autoMelee=enabled
  reset()
  tripSave.write(true)
  tell(enabled?'已开启自动近战':touchUI.matches?'点攻击挥一次 · 按住连打':'空格挥一次 · 按住连打')
 }
 function requestStrike(){
  if(autoMelee()||modal()||livingRoom.open||!expedition.active||expedition.occupied||fishingStop?.active)return false
  queuedIntent=expedition.attackIntent()
  attackQueued=.28
  return true
 }
 function beginStrike(input){
  if(attackInput!==null||!requestStrike())return false
  attackInput=input;heldAttackTime=0
  return true
 }
 function endStrike(input){
  if(attackInput!==input)return
  attackInput=null;heldAttackTime=0
 }
 function clearStrikeInput(){
  const input=attackInput
  attackInput=null;heldAttackTime=attackQueued=0;queuedIntent=null
  if(typeof input==='number'&&meleeButton.hasPointerCapture(input))meleeButton.releasePointerCapture(input)
 }
 meleeButton.onpointerdown=e=>{
  e.preventDefault()
  if(beginStrike(e.pointerId))meleeButton.setPointerCapture(e.pointerId)
 }
 meleeButton.onpointerup=e=>endStrike(e.pointerId)
 meleeButton.onpointercancel=meleeButton.onlostpointercapture=e=>{if(attackInput===e.pointerId)clearStrikeInput()}
 meleeButton.onclick=e=>{if(e.detail===0)requestStrike()}
 meleeButton.oncontextmenu=e=>e.preventDefault()
 addEventListener('blur',clearStrikeInput)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearStrikeInput()})
 const loot=createRaidLoot({tell,health:()=>state.hp,heal:n=>state.hp=Math.min(100,state.hp+n),reset},state)
 const safeStops=journey.short?[journey.shortStops[3]]:[journey.fuelStop,...journey.stations,{s:journey.routeEnd-6}]
 const station=()=>Math.abs(travel-journey.yard.s)<5?journey.yard:safeStops.find(site=>Math.abs(site.s-travel)<8)
 const nightEnabled=journey.short&&!journey.cargoTrial&&!journey.productionTrial
 const nightStart=20*60,nightLength=46
 let nightPack=[],nightDay=-1,duskDay=-1,liftSound=null
 const nightShelter=meter=>safeStops.some(site=>Math.abs(meter-site.s)<8)
 const nightLightsAvailable=()=>nightEnabled&&(livingRoom.hour>=19||livingRoom.hour<6)
 const lightsOut=()=>nightLightsAvailable()&&!!state.nightLightsOff
 function toggleNightLights(){
  if(!nightLightsAvailable()||expedition.active||Math.abs(v)>=1)return
  state.nightLightsOff=!lightsOut()
  tell(lightsOut()?'车灯已熄 · 等怪群经过':'车灯已开')
  tripSave.write(true)
 }
 function nightNoise(x=0,z=0,radius=15){
  let heard=false
  for(const enemy of nightPack){
   if(!enemy.hp||Math.hypot(enemy.x+root.position.x-x,enemy.z+root.position.z-z)>=radius)continue
   enemy.alert=7;heard=true
  }
  return heard
 }
 function engineLiftStarted(){
  if(!nightEnabled)return
  liftSound={x:pos+actor.x,z:actor.z-travel,until:clock+4,warned:false}
 }
 function updateNightPack(){
  if(!nightEnabled)return
  const now=livingRoom.minutes,day=Math.floor(now/1440),minute=now%1440
  if(expedition.active||Math.abs(v)>=1||!nightLightsAvailable())delete state.nightLightsOff
  if(minute>=19*60&&minute<nightStart&&duskDay!==day){
   duskDay=day;tell('20:00 怪群经过 · 车队菜单可熄灯')
  }
  if(day!==nightDay||minute<nightStart||minute>=nightStart+nightLength){
   for(const enemy of nightPack){
    if(!enemy.hp)continue
    enemy.g.removeFromParent();crowd.splice(crowd.indexOf(enemy),1)
   }
   if(nightPack.some(enemy=>enemy.hp))tell('怪群已走远')
   nightPack=[]
  }
  if(minute<nightStart||minute>=nightStart+nightLength)return
  if(nightDay!==day){
   if(state.nightPack?.day!==day){
    if(nightShelter(roadViewerMeter()))state.nightPack={day,sheltered:true}
    else{
     state.nightPack={day,start:minute,meter:travel-11}
     tell('怪群从左后方来了 · 熄灯或开走')
    }
   }
   nightDay=day
   if(state.nightPack.sheltered)return
   const elapsed=Math.max(0,minute-state.nightPack.start)
   for(const [index,kind] of ['walker','crawler','walker'].entries()){
    const id=100000+day*3+index
    if(defeated.has(id))continue
    spawn(-4.8-index*.52,-(state.nightPack.meter+elapsed*.82-index*1.7),id,kind)
    const enemy=crowd.at(-1)
    enemy.nightOffset=index*1.7;nightPack.push(enemy)
   }
  }
  if(state.nightPack.sheltered)return
  const {meter,start}=state.nightPack
  for(const enemy of nightPack)enemy.homeZ=-(meter+(minute-start)*.82-enemy.nightOffset)
 }
 const breakdown=createBreakdown(state,loot,tell,pause,()=>{
  grace=immune=5
  for(const e of crowd)if(e.hp&&Math.hypot(e.x+root.position.x,e.z+root.position.z)<8){
   e.wind=e.windup=e.dash=e.calling=e.cry=e.alert=e.pounce=0;e.stun=1;e.wait=5
  }
 })
 function pause(){
  if(job||modal()||livingRoom.open||!expedition.stable)return false
  v=side=view.speed=0;run=false;keys.clear();clearPressed();expedition.stopInput()
  return true
 }
 $('raidBag').onclick=()=>{if(pause())loot.show(null)}
 $('roadShop').onclick=()=>{
  const site=station()
  if(site&&pause()){reset();trade.show(loot,site.s)}
 }
 // Spawn in the garage aisle, clear of both tool cabinets. Keep patrol ID 4 for saves.
 const patrols=journey.short?(journey.heavyGarage?[[4.15,48],[7.6,47.55],[2.6,43],[5,109]]:[[3.9,20],[4.15,49],[3.4,104],[4.2,110],[2.85,111]]):[[-1.6,11],[2.2,18],[.2,45],[4.1,49],[7.6,journey.yard.s-1.45],[3.4,journey.market.s-3],[.4,journey.market.s],[4.2,journey.market.s+2]]
 let seed=journey.number
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 if(!journey.short)for(let at=71;at<journey.routeEnd-25;at+=14+Math.floor(random()*15)){
  if(safeStops.some(site=>Math.abs(site.s-at)<12)||Math.abs(at-journey.market.s)<10||at>207&&at<265)continue
  patrols.push([random()*6-3,at])
  if(random()<.43)patrols.push([3.9,at+2])
 }
 if(!journey.short)for(const h of journey.houses.slice(1))patrols.push([4.25,h.s])
 // Assign variants after rolling positions so older checkpoints keep their enemy IDs.
 const kinds=journey.short?(journey.heavyGarage?['walker','runner','heavy','walker']:['walker','walker','runner','heavy','runner']):['walker','runner','heavy','walker','runner','runner','heavy','walker']
 while(kinds.length<patrols.length){
  const r=random()
  kinds.push(r<.5?'walker':r<.82?'runner':'heavy')
 }
 const variants={
  crawler:{name:'潜伏怪',color:0x737b34,hp:1,speed:.95,reach:1.43,damage:11,loot:['meds','wire']},
  howler:{name:'尖啸怪',color:0x786395,hp:2,speed:.86,reach:1.56,damage:10,loot:['radio','lens']},
  basher:{name:'砸车怪',color:0xa28845,hp:3,speed:.93,reach:1.79,damage:20,loot:['board','cell']}
 }
 const regionalEncounters={
  redRock:{kind:'slagBasher',favorite:'basher',salvage:'cell',species:{
   name:'熔渣砸车怪',behavior:'basher',color:0xb3542f,hp:journey.region>=3?6:5,speed:1.06,reach:1.83,damage:22,loot:['heatAlloy'],smash:18
  }},
  dryLake:{kind:'saltCrawler',favorite:'crawler',salvage:'meds',species:{
   name:'盐壳伏击怪',behavior:'crawler',color:0xb2bb9f,hp:journey.region>=3?4:3,speed:1.05,reach:1.49,damage:14,loot:['saltCrystal'],shell:true
  }},
  grayDunes:{kind:'duneCaller',favorite:'howler',salvage:'lens',species:{
   name:'灰丘哨怪',behavior:'howler',color:0x627b93,hp:journey.region>=3?5:4,speed:.97,reach:1.62,damage:13,loot:['signalCoil'],callRange:20
  }}
 }
 const ecology=regionalEncounters[journey.theme.id]
 if(ecology)variants[ecology.kind]=ecology.species
 // Change species without renumbering existing encounters in saved maps.
 if(!journey.short){
  let rosterSeed=(journey.number^0x40d3b1)>>>0
  const variantRoll=()=>((rosterSeed=(Math.imul(rosterSeed,1664525)+1013904223)>>>0)/4294967296)
  const candidate=kinds.map((kind,index)=>kind==='walker'&&index>=8&&Math.abs(patrols[index][1]-journey.convoy.s)>11?index:-1).filter(index=>index>=0)
  for(const kind of ['crawler','howler','basher']){
   if(!candidate.length)break
   const [index]=candidate.splice(Math.floor(variantRoll()*Math.min(8,candidate.length)),1)
   kinds[index]=kind
  }
  const commonVariants=['crawler','howler','basher']
  for(const index of candidate){
   const r=variantRoll()
   if(r<.3)kinds[index]=ecology&&r<.18?ecology.favorite:commonVariants[Math.floor(variantRoll()*3)]
  }
 }
 const defeated=new Set(state.dead)
 const injuries=state.injuries??={}
 const convoy=createConvoy(root,patrols,kinds,defeated,state,pause)
 if(journey.short){
  for(const [index,kind] of ['crawler','howler','basher'].entries()){
   patrols.push([index===0?3.6:-4.8,[69,116,151][index]])
   kinds.push(kind)
  }
 }

 if(ecology&&!journey.short){
  // Keep saved patrol and convoy IDs fixed. Local species are added after them.
  const windows=[[110,164],[268,332],[446,550],[604,710]]
  for(const [index,[start,end]] of windows.entries()){
   const candidates=[]
   for(let meter=start;meter<=end;meter+=4){
    if(safeStops.some(site=>Math.abs(site.s-meter)<13)||Math.abs(journey.market.s-meter)<16||Math.abs(journey.convoy.s-meter)<14||
      journey.frames.some(frame=>Math.abs(frame.s-meter)<8)||journey.ponds.some(pond=>Math.abs(pond.s-meter)<10)||
      journey.houses.some(house=>Math.abs(house.s-meter)<11)||patrols.some(([,s])=>Math.abs(s-meter)<3))continue
    candidates.push(meter)
   }
   if(!candidates.length)continue
   const roll=(Math.imul(journey.number+index,2654435761)>>>0)/4294967296
   patrols.push([index%2===0?-3.1:3.1,candidates[Math.floor(roll*candidates.length)]])
   kinds.push(ecology.kind)
  }
 }


 // World-space footprints, refreshed after the active building and its loot update.
 const barriers=[]
 let barrierCount=0
 function registerBox(x,z,w,d,h,wall=false){
  const b=barriers[barrierCount]??={}
  barrierCount++
  b.x=x;b.z=z;b.w=w;b.d=d;b.h=h;b.wall=wall
 }
 function overlapsBuilding(e,x,z){
  if(x<2)return false
  for(let i=0;i<barrierCount;i++){
   const b=barriers[i],r=b.wall ? (e.heavy ? .79 : .64) : e.radius
   const dx=Math.max(0,Math.abs(x-b.x)-b.w)
   if(dx>=r)continue
   const dz=Math.max(0,Math.abs(z-b.z)-b.d)
   if(dx*dx+dz*dz<r*r)return true
  }
  return false
 }
 // Local search ends at a reachable bite position, not inside the player's footprint.
 const grid=65,mid=grid*32+32,step=.28
 const prev=new Int16Array(grid*grid),queue=new Int16Array(grid*grid)
 function walkable(e,x,z){
  return !overlapsBuilding(e,x,z)&&!expedition.blocked(x+root.position.x,z+root.position.z)
 }
 function straight(e,x,z){
  const n=Math.ceil(Math.hypot(x-e.x,z-e.z)/.14)
  for(let i=1;i<=n;i++)if(!walkable(e,e.x+(x-e.x)*i/n,e.z+(z-e.z)*i/n))return false
  return true
 }
 function detour(e,x,z,reach=1.43){
  prev.fill(-1);prev[mid]=mid;queue[0]=mid
  const atX=i=>e.x+(i%grid-32)*step,atZ=i=>e.z+(Math.floor(i/grid)-32)*step
  let end=1
  for(let head=0;head<end;head++){
   const i=queue[head],px=atX(i),pz=atZ(i)
   if(Math.hypot(px-x,pz-z)<reach&&clear(px,pz,x,z)){
    let j=i
    while(j!==mid&&!straight(e,atX(j),atZ(j)))j=prev[j]
    return j===mid?null:{x:atX(j),z:atZ(j)}
   }
   if(i<grid||i>=grid*(grid-1)||i%grid===0||i%grid===grid-1)continue
   for(const j of [i+1,i-1,i+grid,i-grid]){
    if(prev[j]!==-1)continue
    prev[j]=-2
    if(!walkable(e,atX(j),atZ(j)))continue
    prev[j]=i;queue[end++]=j
   }
  }
  return null
 }
 function chase(e,x,z,d){
  const direct=Math.atan2(x-e.x,z-e.z)
  if(d<1.53&&clear(e.x,e.z,x,z)||straight(e,x,z)){
   e.turn=null;e.retry=0;return direct
  }
  if(e.turn&&Math.hypot(e.x-e.turn.x,e.z-e.turn.z)<.11)e.retry=0
  if(!e.retry||clock>=e.retry){
   e.turn=detour(e,x,z)
   e.retry=clock+(e.turn ? .44 : .86)+e.id%5*.025
  }
  return e.turn?Math.atan2(e.turn.x-e.x,e.turn.z-e.z):null
 }
 const repelButton=$('repelMonsters'),repelRange=9
 const repelEffect=mesh(root,new T.RingGeometry(.9,1,44),0,.13,0,1,1,1,
  new T.MeshBasicMaterial({color:0x8fd0ed,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}))
 repelEffect.rotation.x=-PI/2;repelEffect.visible=false
 let repelPhase=0
 const repelTargets=()=>crowd.filter(e=>e.hp&&Math.hypot(e.x+root.position.x,e.z+root.position.z)<=repelRange)
 function repel(){
  if(!factoryGear.amount('sonicRepeller')||factoryGear.amount('repelDelay')||expedition.active||livingRoom.open||modal())return
  const targets=repelTargets()
  if(!targets.length)return
  for(const e of targets){
   e.wind=e.windup=e.dash=e.calling=e.cry=e.alert=e.pounce=e.pound=0
   e.wait=Math.max(e.wait,2.4);e.stun=Math.max(e.stun,.48)
   if(e.pulse)e.pulse.visible=false
   if(e.warning)e.warning.visible=false
  }
  state.gear.repelDelay=20
  repelPhase=.38
  repelEffect.visible=true
  repelEffect.position.set(-root.position.x,.13,-root.position.z)
  journey.missions.mark('usedSonicRepeller')
  tell('打断 '+targets.length+' 只怪 · 趁现在开走')
  tripSave.write(true)
 }
 repelButton.onclick=repel
 function nearThreat(){
  const x=actor.x-root.position.x,z=actor.z-root.position.z
  return crowd.some(e=>e.hp&&Math.hypot(e.x-x,e.z-z)<Math.max(1.85,loot.weapon.reach)&&clear(x,z,e.x,e.z))
 }
 function behindTruck(e){
  const x=e.x+root.position.x,z=e.z+root.position.z
  if(fleet.blocked(x,z))return true
  return wagon.visible&&Math.abs(x)<1.56&&z>3.06&&z<(workshop.attached?11.01:6.86)
 }
 function recoverPatrol(e){
  // A saved patrol or a new obstacle may leave the centre inside a solid.
  for(let ring=1;ring<=20;ring++){
   const steps=ring*6
   for(let i=0;i<steps;i++){
    const a=i*2*PI/steps,x=e.x+ring*.16*cos(a),z=e.z+ring*.16*sin(a)
    if(overlapsBuilding(e,x,z)||expedition.blocked(x+root.position.x,z+root.position.z))continue
    e.homeX=e.x=x;e.homeZ=e.z=z;e.g.position.set(x,0,z)
    e.wind=e.dash=e.windup=0
    return true
   }
  }
  return false
 }
 function pushClear(e,tx,tz){
  const angle=rig.rotation.y
  const direction=tx<0?-1:1
  for(const offset of [0,-1,1,-2,2]){
   for(const side of [direction,-direction]){
    const x=side*2.18*cos(angle)+(tz+offset)*sin(angle)
    const z=-side*2.18*sin(angle)+(tz+offset)*cos(angle)
    if(expedition.blocked(x,z)||overlapsBuilding(e,x-root.position.x,z-root.position.z))continue
    e.x=x-root.position.x;e.z=z-root.position.z
    e.g.position.set(e.x,0,e.z)
    e.wait=1.2
    return
   }
  }
 }
 function align(){
  if(journey.productionTrial)return
  root.position.set(-pos,0,travel)
  for(const [id,[x,s]] of patrols.entries()){
   if(Math.abs(roadViewerMeter()-s)>30||defeated.has(id)||crowd.some(e=>e.id===id))continue
   // Keep the original patrol indices but leave the encounter to its guards.
   if(!convoy.guards.has(id)&&Math.abs(s-journey.convoy.s)<=11)continue
   spawn(x,-s,id,kinds[id])
  }
 }
 const fabric=new Map()
 function dress(part){
  if(!part.isMesh||!part.material.map||part.material.transparent)return
  const old=part.material
  if(!fabric.has(old))fabric.set(old,new T.MeshStandardMaterial({color:old.color,roughness:.81}))
  part.material=fabric.get(old)
 }
 const biteRange=1.61,biteAngle=Math.acos(.67)
 const callRing=new T.RingGeometry(.92,1,36)
 const fan=new T.RingGeometry(.18,biteRange,24,1,-PI/2-biteAngle,biteAngle*2)
 const rim=new T.RingGeometry(biteRange-.055,biteRange,24,1,-PI/2-biteAngle,biteAngle*2)
 function spawn(x,z,id,kind){
  const runner=kind==='runner',heavy=kind==='heavy'
  const variant=variants[kind]
  const behavior=variant?.behavior??kind
  const crawler=behavior==='crawler',howler=behavior==='howler',basher=behavior==='basher'
  const color=variant?.color??(runner?0xe44928:heavy?0x343942:0x46706d)
  const maxHp=variant?.hp??(heavy?4:2),hp=Math.min(injuries[id]??maxHp,maxHp)
  const g=group(root,x,0,z),pivot=group(g,0,.83,0),hips=group(pivot,0,-.83,0)
  const body=group(hips,0,.84,0),head=group(body,0,.585,.126)
  const skin=0x91aa76,hair=0x37433d,denim=0x28434b,sole=0x302923
  const oval=(p,x,y,z,w,h,d,c)=>mesh(p,sphere,x,y,z,w,h,d,c)
  const feet=[],arms=[],knees=[],elbows=[]
  const clerk=!runner&&!heavy&&!variant
  const shade=add(g,new T.Mesh(new T.PlaneGeometry(1.52,1.22),contactMat),0,.063,0)
  shade.rotation.x=-PI/2
  // Shaped polo, apron, half-tucked badge and torn hem.
  const profile=[[.21,-.22],[.278,-.18],[.287,-.08],[.247,.015],[.306,.21],[.333,.294],[.298,.353],[.134,.416]]
  mesh(body,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16),0,0,0,1,1,.78,color)
  cyl(body,0,.39,0,.16,.14,skin)
  cyl(body,0,-.081,0,.287,.074,sole).scale.z=.225
  box(body,0,-.08,.22,.108,.061,.024,brass)
  box(body,0,.126,.21,.374,.322,.052,denim)
  box(body,0,.063,.244,.244,.122,.032,0x42616a)
  box(body,-.072,.219,.247,.183,.094,.025,ivory).rotation.z=-.12
  box(body,-.126,.226,.262,.045,.062,.014,scarlet)
  for(let j=-2;j<=2;j++)box(body,j*.087,-.18,.18,.091,.16+.061*cos(j*4),.054,denim).rotation.z=.12*j
  oval(head,0,.014,-.014,.345,.337,.319,skin)
  oval(head,0,-.142,.078,.268,.189,.236,skin)
  oval(head,0,-.139,.306,.134,.063,.028,0x40252a)
  for(const j of [-2,-1,1])box(head,j*.038,-.111,.332,.033,.048,.023,0xf0dfa7)
  oval(head,0,-.058,.311,.052,.039,.036,0x708658)
  oval(head,0,.154,-.079,.36,.226,.298,hair)
  for(let j=-2;j<=2;j++)oval(head,j*.106,(clerk?.146:.203)-.019*j,.208,.081,clerk?.079:.109,.08,hair).rotation.z=-.56
  if(clerk){
   const cap=group(head,0,.204,-.01)
   cap.rotation.z=-.14
   oval(cap,0,.065,0,.39,.181,.377,color)
   oval(cap,0,.001,.239,.337,.035,.249,0x8f3524)
   cyl(cap,0,.245,0,.036,.024,cream)
   box(cap,0,.096,.343,.188,.083,.022,ivory)
   box(cap,0,.096,.362,.109,.041,.012,0x287c78)
   batchParts(cap)
  }else{
   box(head,.211,.214,.172,.178,.073,.048,ivory).rotation.z=-.46
   for(let j=-1;j<=1;j++)oval(head,.094*j,.345,-.088,.061,.082,.059,hair).rotation.x=-.65
  }
  for(const d of [-1,1]){
   const y=d<0?.036:.012
   oval(head,d*.133,y,.275,.103,.093,.058,0x313730)
   oval(head,d*.133,y,.329,d<0?.051:.039,.045,.024,redEye)
   oval(head,d*.133-.012,y+.016,.351,.011,.011,.008,ivory)
   box(head,d*.137,y+.078,.305,.169,.044,.046,hair).rotation.z=d*.32
   oval(head,d*.338,-.026,0,.06,.081,.066,skin)
   for(let i=0;i<3;i++)oval(head,d*(.17+i*.022),-.074+.015*(i%2),.267-i*.016,.013,.012,.012,0x5d7450)
   box(body,d*.153,.31,.167,.063,.189,.052,denim).rotation.x=-.6
   cyl(body,d*.151,.25,.245,.022,.016,brass,'z')
   const leg=group(hips,d*.142,.736,0),knee=group(leg,0,-.316,0)
   const arm=group(body,d*.312,.294,0),elbow=group(arm,0,-.298,0)
   feet.push(leg);arms.push(arm);knees.push(knee);elbows.push(elbow)
   oval(leg,0,-.135,0,.144,.241,.158,denim)
   oval(knee,0,-.109,0,.118,.211,.13,denim)
   box(knee,0,-.008,.125,.155,.131,.024,d<0?0x866745:0x496271).rotation.z=.19*d
   oval(knee,0,-.289,.048,.14,.139,.204,0x634330)
   box(knee,0,-.367,.055,.272,.076,.397,sole)
   for(const y of [-.232,-.265])box(knee,0,y,.211,.15,.022,.023,brass)
   oval(arm,0,-.087,0,.142,.203,.14,color)
   cyl(arm,0,-.203,0,.132,.052,ivory)
   cyl(arm,0,-.266,0,.098,.127,skin)
   oval(elbow,0,-.114,0,.094,.192,.095,skin)
   oval(elbow,0,-.32,0,.105,.12,.072,skin)
   for(let i=-1;i<=1;i++)oval(elbow,i*.061,-.412,.018,.032,.078,.033,skin).rotation.x=-.28
   oval(elbow,-d*.092,-.312,.049,.039,.073,.036,skin).rotation.z=-d*.59
   batchParts(knee);batchParts(elbow)
  }
  const plates=[],saltShell=[]
  let warning=null
  if(runner){
   // A swept red crest, racing stripes and a trailing scarf identify the sprinter.
   for(let j=-2;j<=2;j++)box(head,0,.365-.024*j*j,.115*j,.13,.22,.135,scarlet).rotation.x=j*.29
   for(const d of [-1,1]){
    box(head,d*.314,.105,0,.087,.085,.39,paint)
    box(body,d*.182,.115,.255,.065,.404,.025,ivory).rotation.z=-d*.36
    box(body,d*.137,.3,-.45,.15,.05,.67,color).rotation.set(-.23,d*.28,0)
    box(knees[d>0?1:0],0,-.303,.117,.277,.087,.287,color)
   }
   cyl(body,0,.348,0,.335,.111,color)
   warning=group(g,0,.087,0)
   const amber=new T.MeshBasicMaterial({color:0xff932b,transparent:true,opacity:.9})
   for(let i=0;i<3;i++)for(const d of [-1,1])
    box(warning,d*.181,0,1+i*.57,.45,.024,.088,amber).rotation.y=d*.51
   warning.visible=false
  }
  if(heavy){
   const armor=parent=>{const part=group(parent);plates.push(part);part.visible=hp>2;return part}
   const helmet=armor(head),vest=armor(body)
   oval(helmet,0,.185,-.01,.465,.39,.435,0x354553)
   cyl(helmet,0,.178,0,.477,.12,paint)
   box(helmet,0,.061,.345,.697,.196,.115,graphite)
   box(helmet,0,.068,.41,.49,.05,.026,redEye)
   box(helmet,0,.402,.235,.096,.185,.19,brass).rotation.x=.55
   box(vest,0,.103,0,.76,.57,.592,iron)
   for(let j=0;j<3;j++)box(vest,0,-.095+j*.176,.325,.69,.153,.088,steel)
   for(const d of [-1,1]){
    const pad=armor(arms[d>0?1:0])
    box(pad,d*.118,-.037,0,.384,.394,.54,graphite)
    box(pad,d*.118,.092,0,.405,.142,.581,paint)
    box(pad,d*.118,-.118,.27,.305,.065,.05,brass)
    box(vest,d*.26,.106,.384,.068,.46,.042,brass)
    box(vest,d*.215,.1,-.34,.232,.479,.19,0x596a6d)
   }
   for(const part of plates)batchParts(part)
  }
  let pulse=null
  if(crawler){
   hips.scale.set(1.05,.66,1.05)
   for(const d of [-1,1]){
    oval(body,d*.214,.293,-.113,.191,.139,.214,color)
    box(body,d*.267,.18,-.129,.15,.22,.211,0x594931).rotation.x=-.33
   }
   for(let j=0;j<4;j++)oval(body,0,.31-j*.105,-.25,.22,.061,.075,0xc7ae58)
  }
  if(howler){
   oval(head,0,-.141,.241,.178,.112,.125,0x782d52)
   oval(head,0,-.151,.336,.113,.068,.031,0x27192b)
   for(const d of [-1,1]){
    oval(head,d*.295,-.055,.08,.124,.153,.105,0xb084a9)
    oval(body,d*.13,.325,.229,.134,.129,.071,0xc38ba6)
   }
   pulse=mesh(g,callRing,0,.082,0,1,1,1,new T.MeshBasicMaterial({color:0xd9a9ff,transparent:true,opacity:.58,side:T.DoubleSide,depthWrite:false}))
   pulse.rotation.x=-PI/2;pulse.visible=false
  }
  if(basher){
   hips.scale.x=1.19
   for(const arm of arms){
    oval(arm,0,-.235,.035,.207,.244,.178,color)
   }
   for(const elbow of elbows){
    box(elbow,0,-.236,.031,.249,.258,.219,0x504235)
    box(elbow,0,-.239,.153,.199,.192,.039,brass)
   }
   box(body,0,.174,-.311,.431,.397,.252,0x6b5141)
   box(head,0,.196,.273,.482,.087,.159,0xd4a85c)
  }
  if(variant?.shell){
   const crust=group(body,0,.201,-.122)
   for(const [x,y,z] of [[-.24,.16,-.12],[0,.25,-.19],[.23,.11,-.09]]){
    const shard=mesh(crust,new T.OctahedronGeometry(.19),x,y,z,1,1.6,1,0xe4f4ec)
    shard.rotation.z=x*1.65
   }
   crust.visible=hp===maxHp;saltShell.push(crust)
  }
  if(variant?.smash){
   for(const elbow of elbows){
    for(let i=0;i<3;i++)box(elbow,0,-.18-i*.064,.175,.218,.021,.031,0xffa055)
   }
  }
  if(variant?.callRange){
   const antenna=group(body,0,.284,-.24)
   cyl(antenna,-.17,.275,0,.022,.49,brass).rotation.z=.24
   cyl(antenna,.18,.35,0,.022,.63,brass).rotation.z=-.24
   box(antenna,0,.02,-.024,.405,.24,.164,0x303a49)
  }
  batchParts(head);batchParts(body)
  pivot.traverse(dress)
  const ring=mesh(g,fan,0,.072,0,1,1,1,new T.MeshBasicMaterial({color:0xff5524,side:T.DoubleSide,transparent:true,opacity:.24,depthWrite:false}))
  ring.rotation.x=-PI/2
  mesh(ring,rim,0,0,.004,1,1,1,new T.MeshBasicMaterial({color:0xffb24b,side:T.DoubleSide}))
  const bar=group(g,0,crawler?1.52:heavy?2.36:2.23,0)
  box(bar,0,0,0,.77,.097,.06,iron)
  const fill=box(bar,0,.008,.036,.7,.066,.018,redEye)
  const armorBar=heavy?box(bar,0,.114,.036,.7,.068,.018,amberLamp):null
  if(convoy.guards.has(id)){
   const mark=box(bar,0,.31,0,.2,.2,.055,rareLight)
   mark.rotation.z=PI/4
  }
  g.name='patrol-'+kind+'-'+id
  crowd.push({id,kind,runner,heavy,crawler,howler,basher,variant,pulse,saltShell,calling:0,cry:0,alert:0,pounce:0,radius:heavy ? .94 : .86,plates,warning,armorBar,maxHp,dash:0,windup:0,rest:0,contact:0,homeX:x,homeZ:z,g,pivot,shade,body,head,feet,arms,knees,elbows,ring,bar,fill,x,z,hp,wait:0,wind:0,stun:0,fall:0,phase:crowd.length*2})
 }
 const drops=new Set()
 const rareLight=new T.MeshBasicMaterial({color:0xe699ff})
 const glint=new T.OctahedronGeometry(.115)
 function scatter(enemy,speed,saved){
  const roll=Math.random()
  const speciesLoot=enemy.variant?.loot
  const regionalDrop=ecology&&!speciesLoot&&roll<.24
  const key=saved?.key||(speciesLoot?speciesLoot[Number(speciesLoot.length>1&&roll>.55)]:regionalDrop?ecology.salvage:
   enemy.heavy?(roll<.5?'radio':'board'):enemy.runner?(roll<.55?'meds':'lens'):roll<.6?'wire':'can')
  const obj=group(root,enemy.x,1,enemy.z),parcel=group(obj)
  const color={radio:0x788a48,wire:0xb86435,can:0xbe5339,meds:0xd34329,lens:0x338da3,board:0x39815d,cell:0x4e8980,heatAlloy:0xaf603c,saltCrystal:0xc3e2e1,signalCoil:0x687eb3}[key]
  box(parcel,0,0,0,.57,.38,.42,color)
  box(parcel,0,.17,0,.606,.085,.456,graphite)
  if(key==='meds'){
   box(parcel,0,.224,0,.31,.025,.088,ivory)
   box(parcel,0,.224,0,.088,.026,.31,ivory)
  }else{
   for(const sign of [-1,1])box(parcel,sign*.19,.008,0,.057,.44,.468,brass)
   box(parcel,0,.015,.226,.14,.13,.04,steel)
  }
  if(key==='saltCrystal'){
   for(const d of [-1,0,1]){
    const shard=mesh(parcel,new T.OctahedronGeometry(.125),d*.138,.257,-d*.026,1,1.4,1,0xd5ebe8)
    shard.rotation.z=d*.21
   }
  }else if(key==='heatAlloy'){
   for(let i=0;i<3;i++)box(parcel,0,.243,-.115+i*.114,.33,.048,.069,i===1?0xf5b276:0xad593c)
  }else if(key==='signalCoil'){
   for(let i=0;i<5;i++)cyl(parcel,-.139+i*.068,.244,0,.074,.048,brass,'x')
  }
  const rare=loot.catalog[key][2]>=90
  if(rare)for(const d of [-1,1])box(parcel,0,0,d*.216,.51,.079,.036,amberLamp)
  const gem=mesh(obj,glint,0,.68,0,1,1.55,1,rare?rareLight:amberLamp)
  const sign=enemy.x+root.position.x>0?1:-1
  const x=enemy.x+(speed?sign*1.64:.38*sign),z=enemy.z+(speed?-Math.sign(v)*1.68:.2)
  const valid=!expedition.blocked(x+root.position.x,z+root.position.z)&&clear(enemy.x,enemy.z,x,z)
  const item={key,obj,parcel,gem,t:0,x:valid?x:enemy.x,z:valid?z:enemy.z,from:obj.position.clone(),sign}
  item.record=saved||{key,x:item.x,z:item.z}
  if(saved){item.x=saved.x;item.z=saved.z;item.t=1}
  else state.drops.push(item.record)
  drops.add(item)
  if(speed)collect(item,true)
 }
 function collect(item,driving){
  if(!drops.has(item)||item.flight)return
  const [name,,price]=loot.catalog[item.key]
  if(!loot.receive(item.key,driving)){
   if(!item.warned||!driving)tell(driving?'仓库已满 · 下车捡':'背包已满')
   item.warned=true
   return
  }
  proficiency.gain('salvage',2)
  state.drops.splice(state.drops.indexOf(item.record),1)
  item.flight={t:0,from:item.obj.position.clone(),driving}
  item.gem.visible=false
  tell((driving?'仓库':'背包')+' + '+name+' · ¥'+price)
 }
 function updateDrops(dt,onFoot){
  for(const item of drops){
   if(item.hauled)continue
   const {obj,parcel,gem,x,z,flight}=item
   item.t+=dt
   if(flight){
    const t=Math.min(1,(flight.t+=dt)/(flight.driving ? .68 : .3))
    const dx=flight.driving?1.6*sin(rig.rotation.y):actor.x
    const dz=flight.driving?1.6*cos(rig.rotation.y):actor.z
    const arc=4*t*(1-t)
    obj.position.set(
     (1-t)*flight.from.x+t*(dx-root.position.x)+item.sign*arc*1.85,
     (1-t)*flight.from.y+t*1.13+arc*(flight.driving?2.45:.68),
     (1-t)*flight.from.z+t*(dz-root.position.z))
    parcel.rotation.x=t*PI*2
    parcel.scale.setScalar(1.22*(1-t*t*t))
    if(t>=1){obj.removeFromParent();drops.delete(item)}
    continue
   }
   const t=Math.min(1,item.t/.55)
   obj.position.set((1-t)*item.from.x+t*x,1-.73*t+4*t*(1-t), (1-t)*item.from.z+t*z)
   parcel.rotation.z=PI*2*t
   gem.position.y=.7+.1*sin(clock*4)
   gem.rotation.y=clock*3
   // Measure from the truck body, so a shot beside the tailgate can still be collected.
   if(!onFoot){
    const dx=obj.position.x+root.position.x,dz=obj.position.z+root.position.z
    const tx=dx*cos(rig.rotation.y)-dz*sin(rig.rotation.y)
    const tz=dx*sin(rig.rotation.y)+dz*cos(rig.rotation.y)
    const gap=Math.hypot(Math.max(0,Math.abs(tx)-1.4),Math.max(0,Math.abs(tz)-3))
    if(gap<1.85)collect(item,true)
   }
  }
 }
 function groundItem(a){
  const panel=breakdown.choose(a)
  if(panel)return panel
  const chest=convoy.choose(a)
  if(chest)return chest
  let best=null,range=1.6
  const local=root.position
  for(const item of drops){
   if(item.hauled||item.flight||item.t<.55)continue
   const x=item.x+root.position.x,z=item.z+root.position.z
   const d=Math.hypot(x-a.x,z-a.z)
   if(d<range&&clear(a.x-root.position.x,a.z-root.position.z,item.x,item.z)){
    best={origin:local,raid:true,kind:'search',id:'ground',item,x:x-local.x,z:z-local.z,label:'捡'+loot.catalog[item.key][0]}
    range=d
   }
  }
  return best
 }
 function complete(n){
  if(n.id==='stripPanel')breakdown.strip()
  else if(n.id==='repairTruck')maintenance.fix()
  else if(n.id==='convoy')convoy.open()
  else if(n.id==='ground'){collect(n.item,false);tripSave.write(true)}
  else if(n.id==='garageEngine'){
   if(nearThreat())return say('先引开怪物')
   if(!n.collect())return say('仓库需要 2 格')
   proficiency.gain('salvage',2)
   say('发动机已装车 · 打开改装');tripSave.write(true)
  }else loot.show(n.id)
 }
 function clear(x,z,X,Z){
  const n=Math.ceil(Math.hypot(x-X,z-Z)/.21)
  for(let i=1;i<n;i++)if(expedition.blocked(root.position.x+x+(X-x)*i/n,root.position.z+z+(Z-z)*i/n))return false
  return true
 }
 // Short synthesized contact sounds, unlocked by a game input.
 let audio,noise,rumble,engine
 function unlock(){
  if(!audio){
   const Context=window.AudioContext||window.webkitAudioContext
   if(!Context)return
   audio=new Context()
   engine=audio.createOscillator();engine.type='triangle'
   rumble=audio.createGain();rumble.gain.value=0
   engine.connect(rumble).connect(audio.destination);engine.start()
   noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.36),audio.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  if(audio.state==='suspended')audio.resume()
 }
 for(const input of ['pointerdown','keydown'])addEventListener(input,unlock,{passive:true})
 addEventListener('blur',()=>{if(rumble)rumble.gain.setTargetAtTime(0,audio.currentTime,.04)})
 function impact(speed){
  if(!audio||audio.state!=='running')return
  const start=audio.currentTime,duration=speed?.29:.14
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  source.buffer=noise
  filter.frequency.setValueAtTime(speed?950:3100,start)
  filter.frequency.exponentialRampToValueAtTime(120,start+duration)
  gain.gain.setValueAtTime(.35,start);gain.gain.exponentialRampToValueAtTime(.001,start+duration)
  source.connect(filter).connect(gain).connect(audio.destination);source.start()
  const hit=audio.createOscillator(),volume=audio.createGain()
  hit.frequency.setValueAtTime(speed?113:183,start)
  hit.frequency.exponentialRampToValueAtTime(42,start+duration)
  volume.gain.setValueAtTime(speed?.23:.13,start);volume.gain.exponentialRampToValueAtTime(.001,start+duration)
  hit.connect(volume).connect(audio.destination);hit.start();hit.stop(start+duration)
 }
 function swingSound(){
  if(!audio||audio.state!=='running')return
  const start=audio.currentTime
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain()
  source.buffer=noise
  filter.type='bandpass';filter.frequency.setValueAtTime(530,start);filter.frequency.exponentialRampToValueAtTime(1120,start+.13)
  level.gain.setValueAtTime(.005,start);level.gain.linearRampToValueAtTime(.12,start+.09)
  level.gain.exponentialRampToValueAtTime(.001,start+.2)
  source.connect(filter).connect(level).connect(audio.destination);source.start();source.stop(start+.21)
 }
 const hitGlint=group(root)
 const glintCore=new T.MeshBasicMaterial({color:0xffdeab,transparent:true,depthWrite:false})
 for(let i=0;i<6;i++)box(hitGlint,0,0,0,.034,.38,.035,glintCore).rotation.z=PI*i/3
 hitGlint.visible=false
 let glintTime=0
 let hitPause=0,shock=0,attackAngle=0,grace=0,nearVariant=null
 function strike(e,power,speed=0,source=''){
  const melee=!speed&&!source
  impact(speed)
  const plated=e.heavy&&e.hp>2
  const shell=e.variant?.shell&&e.hp===e.maxHp
  e.hp=Math.max(0,e.hp-(shell&&source!=='ram'?Math.max(1,power-1):power))
  if(shell&&e.hp<e.maxHp){
   for(const crust of e.saltShell)crust.visible=false
   if(e.hp)tell('盐壳碎了 · 再补一下')
  }
  e.stun=plated ? .18 : melee&&loot.weapon.family==='hammer' ? .53 : .39;e.wind=e.dash=e.windup=e.calling=e.cry=e.pounce=0
  if(e.pulse)e.pulse.visible=false
  if(e.warning)e.warning.visible=false
  if(e.hp)injuries[e.id]=e.hp
  else delete injuries[e.id]
  if(plated&&e.hp<=2){
   for(const part of e.plates)part.visible=false
   if(e.hp)tell('护甲碎了 · 继续攻击')
  }
  spray(e.g.position.clone().add(root.position).setY(1.03),speed?14:6)
  if(source==='guard'&&plated){e.wait=0;e.stun=.07}
  else if(source==='gun'||source==='guard')e.wait=.3
  else if(!speed){
   hitPause=.054
   e.wait=.46
  }
  if(melee){
   hitPause=manualSwing ? meleeProfile().stop : .054
   glintTime=.14
   hitGlint.position.set(e.x,1.16,e.z)
   hitGlint.visible=true
   glintCore.color.setHex(plated||shell?0xffd575:0xffeee0)
   if(manualSwing)navigator.vibrate?.(['axe','hammer'].includes(loot.weapon.family)?30:19)
  }
  if(!e.hp){
   if(e.heavy)journey.missions.mark('heavyDown')
   if(e.runner)journey.missions.mark('runnerDown')
   if(e.variant)journey.missions.mark(e.kind+'Down')
   if(source&&source!=='guard')journey.missions.mark("armedKill")
   defeated.add(e.id);state.dead.push(e.id)
   scatter(e,speed)
   const lateral=(e.x+root.position.x)*cos(rig.rotation.y)-(e.z+root.position.z)*sin(rig.rotation.y)
   const angle=source==='guard'?e.guardAngle:source?Math.atan2(e.x+root.position.x,e.z+root.position.z):speed?rig.rotation.y+(v>0?PI:0)-Math.sign(v)*clamp(lateral*.53,-.68,.68):attackAngle
   e.g.rotation.y=angle+PI
   e.roll=(e.x+root.position.x>0?1:-1)*.32
   e.bar.visible=e.ring.visible=false
   collapse(e,speed,angle)
  }
 }
 // Keep fallen bodies in road coordinates; the road moves under the camera.
 const falls=new C.World()
 falls.gravity.set(0,-12,0)
 falls.solver.iterations=9
 falls.defaultContactMaterial.friction=.63
 falls.defaultContactMaterial.restitution=.14
 function obstacle(x,y,z,w,h,d){
  const body=new C.Body({mass:0,position:new C.Vec3(x,y,z),collisionFilterGroup:1,collisionFilterMask:2})
  body.addShape(new C.Box(new C.Vec3(w/2,h/2,d/2)))
  falls.addBody(body)
  return body
 }
 obstacle(0,-.46,-420,80,1,900)
 const hingeAxis=new C.Vec3(1,0,0)
 const truck=obstacle(0,.87,0,2.44,1.67,5.42)
 truck.type=C.Body.KINEMATIC
 const ragdolls=new Set()
 const fallBoxes=[]
 function syncFallBoxes(){
  const count=ragdolls.size?barrierCount:0
  while(fallBoxes.length>count)falls.removeBody(fallBoxes.pop().body)
  for(let i=0;i<count;i++){
   const {x,z,w,d,h}=barriers[i]
   const old=fallBoxes[i]
   if(old&&old.w===w&&old.d===d&&old.h===h){
    const b=old.body
    b.position.set(x,h/2,z);b.aabbNeedsUpdate=true
   }else{
    if(old)falls.removeBody(old.body)
    fallBoxes[i]={w,d,h,body:obstacle(x,h/2,z,2*w+.12,h,2*d+.12)}
   }
  }
 }
 function collapse(e,speed,angle){
  const bones=[],joints=[]
  const origin=root.getWorldPosition(new T.Vector3())
  // Joint anchors use the live pose, including a half-finished lunge.
  function bone(part,parent,center,radius,length,mass,hinge=false){
   const anchor=part.getWorldPosition(new T.Vector3()).sub(origin)
   const q=part.getWorldQuaternion(new T.Quaternion())
   const p=new T.Vector3(0,center,0).applyQuaternion(q).add(anchor)
   const body=new C.Body({mass,collisionFilterGroup:2,collisionFilterMask:1,linearDamping:.17,angularDamping:.58})
   body.position.copy(p);body.quaternion.copy(q)
   body.addShape(new C.Box(new C.Vec3(radius,length,radius)))
   if(!parent)body.addShape(new C.Sphere(.33),new C.Vec3(0,.45,.13))
   const launch=speed?1.3+speed*.91:2.7
   body.velocity.set(sin(angle)*launch,speed?.84+speed*.34:.54,cos(angle)*launch)
   body.angularVelocity.set(parent?-.6:-3.4-speed*.83,0,parent?0:e.roll*6)
   falls.addBody(body)
   if(parent){
    const local=new C.Vec3(anchor.x,anchor.y,anchor.z)
    const opts={pivotA:parent.pointToLocalFrame(local),pivotB:body.pointToLocalFrame(local),collideConnected:false}
    const joint=hinge?new C.HingeConstraint(parent,body,{...opts,axisA:hingeAxis,axisB:hingeAxis}):
     new C.ConeTwistConstraint(parent,body,{...opts,axisA:new C.Vec3(0,-1,0),axisB:new C.Vec3(0,-1,0),angle:1.05,twistAngle:.48})
    falls.addConstraint(joint);joints.push(joint)
   }
   bones.push({part,parent,body})
   return body
  }
  e.body.rotation.set(0,0,0);e.body.position.y=.84
  const torso=bone(e.pivot,null,.14,.239,.34,7)
  for(let i=0;i<2;i++){
   const thigh=bone(e.feet[i],torso,-.158,.117,.156,1.35)
   bone(e.knees[i],thigh,-.207,.126,.207,1,true)
   const upper=bone(e.arms[i],torso,-.148,.104,.148,.82)
   bone(e.elbows[i],upper,-.194,.087,.191,.65,true)
  }
  const localQ=new T.Quaternion(),offset=new T.Vector3()
  let landed=false
  function update(dt){
   e.fall+=dt
   if(e.fall>=3.4){
    e.g.visible=false
    for(const j of joints)falls.removeConstraint(j)
    for(const b of bones)falls.removeBody(b.body)
    ragdolls.delete(update);return
   }
   offset.set(0,.14,0).applyQuaternion(torso.quaternion)
   e.g.position.set(torso.position.x-offset.x,-.8*smooth((e.fall-2.95)/.45),torso.position.z-offset.z)
   e.pivot.position.y=torso.position.y-offset.y
   e.shade.scale.setScalar(clamp(1.3-.32*torso.position.y,.52,1.16))
   for(const {part,parent,body} of bones){
    localQ.copy(parent?parent.quaternion:e.g.quaternion).invert()
    part.quaternion.copy(body.quaternion).premultiply(localQ)
   }
   if(!landed&&torso.position.y<.47){
    landed=true
    spray(e.g.position.clone().add(root.position).setY(.11),speed?7:3)
   }
  }
  ragdolls.add(update)
 }
 const directedHalfAngle=.44
 const meleeProfiles={
  bar:{width:.83,wind:.16,contact:.24,cycle:.85,sweep:1,stop:.069},
  axe:{width:1.01,wind:.23,contact:.32,cycle:.90,sweep:1.12,stop:.086},
  spear:{width:.50,wind:.13,contact:.20,cycle:.86,sweep:.21,stop:.055},
  knife:{width:.66,wind:.12,contact:.20,cycle:.89,sweep:.72,stop:.047},
  hammer:{width:.69,wind:.24,contact:.34,cycle:.92,sweep:.83,stop:.097},
  saber:{width:.96,wind:.17,contact:.26,cycle:.86,sweep:1.18,stop:.064}
 }
 for(const profile of Object.values(meleeProfiles)){
  profile.slash=new T.RingGeometry(.76,1,32,1,-profile.width,profile.width*2)
 }
 const meleeProfile=()=>meleeProfiles[loot.weapon.family]||meleeProfiles.bar
 const automaticSlash=new T.RingGeometry(1.3,1.37,28,1,-.81,1.62)
 const slash=mesh(root,automaticSlash,0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xffd27c,transparent:true,depthWrite:false,side:T.DoubleSide}))
 slash.visible=false
 let period=.73
 const meleeReach=()=>loot.weapon.reach+.05
 function meleeContact(enemy,x,z,angle,extra=0,halfAngle=meleeProfile().width){
  if(!enemy?.hp)return false
  const dx=enemy.x-x,dz=enemy.z-z,distance=Math.hypot(dx,dz)
  const reach=angle===null?loot.weapon.reach:meleeReach()+.12
  return distance<=reach+extra&&(angle===null||dx*sin(angle)+dz*cos(angle)>=cos(halfAngle)*distance)&&clear(x,z,enemy.x,enemy.z)
 }
 function meleeTarget(x,z,angle=null,extra=0,halfAngle=meleeProfile().width){
  let best=Infinity,target=null
  for(const enemy of crowd){
   if(!meleeContact(enemy,x,z,angle,extra,halfAngle))continue
   const dx=enemy.x-x,dz=enemy.z-z,d=Math.hypot(dx,dz)
   let priority
   if(angle===null){
    priority=d-(enemy.wind>.01 ? .52 : 0)+(enemy.stun>.01 ? .32 : 0)
   }else{
    const forward=dx*sin(angle)+dz*cos(angle),across=dx*cos(angle)-dz*sin(angle)
    const error=Math.atan2(Math.abs(across),forward)
    const aimWeight=halfAngle===directedHalfAngle?2.8:1
    priority=d+error*aimWeight
   }
   if(priority<best){best=priority;target=enemy}
  }
  return target
 }
 function retreatTarget(x,z,intent){
  const enemy=lastMeleeTarget
  if(!meleeFocus||!enemy?.hp||!intent.moving)return null
  const dx=enemy.x-x,dz=enemy.z-z,distance=Math.hypot(dx,dz)
  if(distance>meleeReach()+.38||dx*sin(intent.angle)+dz*cos(intent.angle)>-.58*distance||!clear(x,z,enemy.x,enemy.z))return null
  return enemy
 }
 function startSwing(x,z){
  const manual=!autoMelee(),intent=queuedIntent
  const directed=manual&&intent.moving?meleeTarget(x,z,intent.angle,.19,directedHalfAngle):null
  const retreat=manual&&!directed?retreatTarget(x,z,intent):null
  const enemy=manual?directed||retreat||meleeTarget(x,z,intent.angle,.19):meleeTarget(x,z)
  if(!manual&&!enemy)return
  manualSwing=manual
  const profile=meleeProfile()
  slash.geometry=manual?profile.slash:automaticSlash
  period=loot.weapon.period*proficiency.meleePeriod()*(manual ? profile.cycle : 1)
  swing=period;hit=false;target=enemy
  attackAngle=enemy?Math.atan2(enemy.x-x,enemy.z-z):intent.angle
  if(manual&&enemy&&!retreat){
   const turn=attackAngle-intent.angle,assist=Math.min(.43,profile.width*.72)
   attackAngle=intent.angle+clamp(Math.atan2(sin(turn),cos(turn)),-assist,assist)
  }
  if(manual){attackQueued=0;swingSound()}
 }
 function swingMotion(){
  const profile=meleeProfile()
  const u=1-swing/period,windEnd=manualSwing ? profile.wind : .25,hitAt=manualSwing ? profile.contact : .36
  const wind=smooth(u/windEnd),cut=smooth((u-windEnd)/.23),rest=smooth((u-windEnd-.24)/.51)
  return {u,wind,cut,rest,hitAt,windEnd}
 }
 function pose(avatar,dt,transition,busy){
  if(entering&&!transition)grace=.66
  entering=transition
  if(!weapon){
   weapon=group(avatar.hands[1])
   const kind=loot.weapon.family
   if(kind==='axe'){
    cyl(weapon,0,0,.29,.048,1.01,oak,'z')
    box(weapon,0,.05,.703,.125,.475,.237,scarlet)
    box(weapon,0,.302,.703,.144,.09,.311,chrome)
    box(weapon,0,-.193,.703,.124,.136,.128,steel)
   }else if(kind==='spear'){
    cyl(weapon,0,0,.616,.033,1.68,oak,'z')
    box(weapon,0,0,1.26,.336,.061,.076,alloy)
    for(let i=-1;i<=1;i++)cyl(weapon,i*.147,0,1.397,.021,.34,chrome,'z')
    cyl(weapon,0,0,1.153,.055,.21,steel,'z')
   }else if(kind==='knife'){
    box(weapon,0,0,.16,.071,.02,.29,chrome)
    box(weapon,0,.006,.29,.04,.016,.07,chrome).rotation.y=-.48
    box(weapon,0,0,.07,.14,.032,.032,brass)
   }else if(kind==='hammer'){
    cyl(weapon,0,0,.24,.047,.84,oak,'z')
    box(weapon,0,0,.599,.37,.213,.224,steel)
    for(const d of [-1,1])box(weapon,d*.187,0,.599,.064,.234,.242,chrome)
   }else if(kind==='saber'){
    box(weapon,0,.021,.423,.065,.021,.68,chrome).rotation.y=-.08
    box(weapon,-.066,.028,.78,.054,.021,.24,chrome).rotation.y=-.3
    box(weapon,-.126,.033,.91,.035,.02,.091,chrome).rotation.y=-.44
    box(weapon,0,0,.153,.155,.042,.041,brass)
   }else{
    cyl(weapon,0,0,.29,.04,.97,0xb33521,'z')
    hose(weapon,chrome,.047,[0,0,.72],[0,0,.865],[0,.095,.934],[0,.198,.894])
    box(weapon,0,.214,.87,.126,.071,.087,alloy).rotation.x=.54
   }
   cyl(weapon,0,0,0,.052,.254,rubber,'z')
   for(let j=-2;j<=2;j++)cyl(weapon,0,0,j*.049,.056,.014,steel,'z')
   if(loot.weapon.grade)cyl(weapon,0,0,.09,.063,.041,Number('0x'+loot.weapon.color.slice(1)),'z')
   batchParts(weapon)
  }
  slash.visible=false
  weapon.visible=!transition&&!busy
  if(!weapon.visible){swing=hitPause=0;clearStrikeInput();return}
  const x=actor.x-root.position.x,z=actor.z-root.position.z
  if(attackInput!==null)heldAttackTime+=dt
  if(swing<=0){
   if(!autoMelee()&&attackQueued<=0&&heldAttackTime>=.32)requestStrike()
   if(autoMelee()||attackQueued>0&&queuedIntent)startSwing(x,z)
  }
  attackQueued=Math.max(0,attackQueued-dt)
  if(swing<=0){weapon.rotation.set(.58,0,0);return}
  const previous=1-swing/period
  if(hitPause>0)hitPause-=dt
  else swing=Math.max(0,swing-dt)
  const {u,wind,cut,rest,hitAt,windEnd}=swingMotion()
  const tension=wind-rest,arc=(1.06*wind-2.4*cut+1.34*rest)*(manualSwing?meleeProfile().sweep:1)
  if(!manualSwing&&target?.hp&&u<windEnd)attackAngle=Math.atan2(target.x-x,target.z-z)
  avatar.hero.rotation.y=attackAngle+.29*arc
  const hand=avatar.hands[1]
  // Aim the bar in the horizontal plane independently of the bent wrist.
  const grip=hand.getWorldQuaternion(new T.Quaternion()).invert()
  weapon.quaternion.copy(grip).multiply(new T.Quaternion().setFromEuler(new T.Euler(.51-.97*tension+.62*cut*(1-rest),attackAngle+arc,0,'YXZ')))
  const slashStart=hitAt-.08
  slash.visible=u>slashStart&&u<slashStart+.27
  slash.scale.setScalar(manualSwing?meleeReach():loot.weapon.reach/1.67)
  slash.position.set(x,1.06,z)
  slash.rotation.set(-PI/2,attackAngle+(manualSwing?0:.52*arc)-PI/2,0,'YXZ')
  slash.material.opacity=.84*sin(PI*clamp((u-slashStart)/.27,0,1))
  if(!hit&&u>=hitAt&&(!manualSwing||previous<=hitAt+.11)){
   const victim=manualSwing&&!meleeContact(target,x,z,attackAngle)?meleeTarget(x,z,attackAngle):target
   if(!victim?.hp){if(!manualSwing)hit=true;return}
   const dx=victim.x-x,dz=victim.z-z,distance=Math.hypot(dx,dz)
   if(!manualSwing){
    hit=true
    if(distance>loot.weapon.reach+.17||dx*sin(attackAngle)+dz*cos(attackAngle)<=.42*distance||!clear(x,z,victim.x,victim.z))return
   }else{
    hit=true;lastMeleeTarget=victim;meleeFocus=1.2
   }
   const counter=victim.wind>.09&&distance>1.24
   const before=victim.hp
   strike(victim,loot.weapon.damage+Number(counter))
   proficiency.gain('melee',before-victim.hp)
   if(counter&&!victim.hp)tell('迎击成功 · 一击放倒')
  }
 }
 function meleeStride(){
  if(!manualSwing||swing<=0)return 1
  if(hitPause>0)return .68
  const phase=1-swing/period
  return phase<.36?.83:1
 }
 function combatPose(){
  if(swing<=0)return {}
  const {u,wind,cut,rest,hitAt}=swingMotion()
  if(manualSwing&&loot.weapon.family==='spear'){
   const thrust=smooth((u-.11)/.11)*(1-smooth((u-hitAt-.07)/.31))
   return {reach:thrust,stroke:.18*thrust,haul:.12*wind,bend:.13*thrust,focus:wind-rest}
  }
  return {reach:wind-rest,stroke:wind-2*cut+rest,bend:.23*(cut-rest),focus:wind-rest}
 }
 const field=createFieldTeam({root,crowd,drops,loot,clear,straight,walkable,detour,strike,tell})
 function tick(dt){
  convoy.tick(dt)
  if(rumble){
   const rpm=Math.abs(v)
   engine.frequency.setTargetAtTime(54+rpm*9,audio.currentTime,.063)
   rumble.gain.setTargetAtTime(document.hidden||!state.hull?0:Math.min(.068,rpm*.009)*(state.hull<25&&sin(clock*16)>.32 ? .14 : 1),audio.currentTime,.04)
  }
  grace=Math.max(0,grace-dt)
  if(shock>0){
   shock=Math.max(0,shock-dt)
   chassis.rotation.x-=.085*shock*sin((.48-shock)*20)
  }
  clock+=dt;notice-=dt;immune=Math.max(0,immune-dt);meleeFocus=Math.max(0,meleeFocus-dt)
  updateNightPack()
  if(job?.lift)nightNoise()
  if(liftSound){
   if(clock>=liftSound.until)liftSound=null
   else if(nightNoise(liftSound.x-pos,liftSound.z+travel,21)&&!liftSound.warned){
    liftSound.warned=true;tell('吊装声引来了怪群')
   }
  }
  if(factoryGear.amount('repelDelay'))state.gear.repelDelay=Math.max(0,state.gear.repelDelay-dt)
  if(repelPhase>0){
   repelPhase=Math.max(0,repelPhase-dt)
   const progress=1-repelPhase/.38
   repelEffect.visible=repelPhase>0
   repelEffect.scale.setScalar(.65+progress*repelRange)
   repelEffect.material.opacity=.56*(1-progress)
  }
  const onFoot=expedition.active
  meleeButton.hidden=!onFoot||autoMelee()||expedition.occupied||!!fishingStop?.active
  const recovering=manualSwing&&swing>0
  meleeButton.classList.toggle('swinging',recovering)
  meleeButton.classList.toggle('queued',recovering&&(attackQueued>0||heldAttackTime>=.32))
  meleeButton.classList.toggle('connected',recovering&&hitPause>0)
  attackArc.style.strokeDashoffset=String(recovering?100*swing/period:0)
  if(!onFoot){slash.visible=false;entering=false;swing=hitPause=meleeFocus=0;lastMeleeTarget=null;clearStrikeInput()}
  glintTime=Math.max(0,glintTime-dt)
  hitGlint.visible=glintTime>0
  if(hitGlint.visible){
   const hitProgress=1-glintTime/.14
   hitGlint.rotation.y=yaw;hitGlint.scale.setScalar(.62+hitProgress*1.5)
   glintCore.opacity=1-hitProgress
  }
  const x=(onFoot?actor.x:0)-root.position.x,z=(onFoot?actor.z:0)-root.position.z
  barrierCount=0
  expedition.barriers(registerBox)
  field.tick(dt)
  syncFallBoxes()
  updateDrops(dt,onFoot)
  if(ragdolls.size){
   truck.position.set(-root.position.x,.87,-root.position.z)
   truck.velocity.set(side,0,-v)
   truck.quaternion.setFromAxisAngle(new C.Vec3(0,1,0),rig.rotation.y)
   truck.aabbNeedsUpdate=true
   falls.step(1/90,dt,8)
   for(const update of ragdolls)update(dt)
  }
  fleet.defend(dt,crowd,root.position,strike)
  arms.tick(dt,crowd,root.position,(e,power,kind)=>{
   if(kind==='gun')nightNoise()
   strike(e,power,kind==='saw'?Math.max(3,Math.abs(v)):0,kind)
   if(!e.hp&&kind==='gun')tell(arms.reloading?'炮塔装填 · 开近收货':'炮塔击倒 · 开近收货')
   if(!e.hp&&kind==='saw')tell('锯片击倒 · '+note)
  },lightsOut())
  let danger=false,obstructed=false,threat=null,closest=13
  nearVariant=null
  for(const e of crowd){
   if(!e.hp)continue
   e.g.visible=Math.abs(z-e.z)<26
   if(!e.g.visible)continue
   const trapped=overlapsBuilding(e,e.x,e.z)||behindTruck(e)||expedition.blocked(e.x+root.position.x,e.z+root.position.z)
   if(trapped&&!recoverPatrol(e)){e.g.visible=false;continue}
   e.contact=Math.max(0,e.contact-dt)
   e.rest=Math.max(0,e.rest-dt);e.alert=Math.max(0,e.alert-dt)
   e.wait=Math.max(0,e.wait-dt);e.stun=Math.max(0,e.stun-dt)
   const d=Math.hypot(x-e.x,z-e.z)
   const dx=e.x+root.position.x,dz=e.z+root.position.z
   const tx=dx*cos(rig.rotation.y)-dz*sin(rig.rotation.y),tz=dx*sin(rig.rotation.y)+dz*cos(rig.rotation.y)
   const ramming=state.mount==='ram'&&tz<0&&v>0
   const bumper=ramming?Math.abs(tx)<2.08&&tz>-4.16:Math.abs(tx)<1.52&&Math.abs(tz)<3.16
   if(!bumper)e.inContact=false
   if(Math.abs(tx)<1.55&&Math.abs(tz)<3.02&&(onFoot||e.contact||Math.abs(v)<=2.25||tz*v>=0)){
    pushClear(e,tx,tz)
    continue
   }
   if(!onFoot&&!e.inContact&&!e.contact&&bumper&&Math.abs(v)>(ramming?1.2:2.25)&&tz*v<0){
    const speed=Math.abs(v),damage=Math.ceil(trade.damage(Math.round(4+speed*.72))*(ramming?.25:1)*(factoryGear.amount("bumper")?.6:1))
    e.inContact=true;e.contact=.72
    strike(e,ramming?4:2,speed,ramming?'ram':'');state.hull=Math.max(0,state.hull-damage)
    factoryGear.impact(5+speed*.6)
    shock=.48;v*=ramming ? .95 : speed<4?.57:.79;springV=-.24-speed*.069
    if(ramming)metal++
    if(e.hp){pushClear(e,tx,tz);tell((e.heavy?'撞碎护甲':e.variant?.shell?'撞碎盐壳':'没撞倒')+' · 车况 −'+damage)}
    else tell((ramming?'废钢 +1 · ':'')+note.replace('仓库 + ','')+' · 车况 −'+damage)
    continue
   }
   const bypass=convoy.bypass(e)
   if(bypass){e.windup=0;e.dash=0}
   if(e.variant&&!bypass&&d<8&&(!nearVariant||d<nearVariant.distance)){
    nearVariant={kind:e.kind,distance:d}
   }
   if(!bypass&&(e.runner||e.heavy||e.variant)&&(e.windup||e.calling||!threat?.windup&&!threat?.calling&&d<closest)&&(onFoot||tz*v<0||Math.abs(v)<.1)){
    threat=e;closest=d
   }
   const footRange=e.crawler?3.9:e.runner?7:5.35
   const driveRange=e.runner?6:e.crawler?2.7:3.7
   const parkedNear=(e.basher||e.variant?.callRange)&&!onFoot&&Math.abs(v)<1&&d<8&&!station()
   const nightPatrol=e.nightOffset!==undefined
   const sheltered=nightPatrol&&nightShelter(roadViewerMeter())
   const awake=!bypass&&(nightPatrol?
    !sheltered&&(e.alert>0&&d<23||d<(onFoot?4.5:lightsOut()?0:8)):
    parkedNear||e.alert>0&&d<23||(convoy.guards.has(e.id)?d<(onFoot?8:5):
     onFoot?d<footRange:Math.abs(v)>.12&&d<driveRange+Math.abs(v)*.65))
   if(e.howler){
    if(e.calling){
     e.calling=Math.max(0,e.calling-dt)
     if(!e.calling){
      e.cry=1;e.rest=13
      for(const other of crowd){
       if(other!==e&&other.hp&&Math.hypot(other.x-e.x,other.z-e.z)<(e.variant?.callRange??13))other.alert=7
      }
      tell('尖啸引来了附近的怪')
     }
    }else if(awake&&(onFoot||parkedNear)&&d>2.2&&d<(e.variant?.callRange?8:6)&&!e.rest&&!e.stun&&!e.wait&&!e.wind&&clear(e.x,e.z,x,z)){
     e.calling=1.05
    }
    e.cry=Math.max(0,e.cry-dt*1.45)
    e.pulse.visible=!!(e.calling||e.cry)
    e.pulse.scale.setScalar(e.calling?1.8+.45*sin(clock*19):1+(1-e.cry)*(e.variant?.callRange??10))
    e.pulse.material.opacity=e.calling ? .6 : e.cry*.43
   }
   if(e.crawler){
    e.pounce=Math.max(0,e.pounce-dt)
    if(awake&&onFoot&&d>1.55&&d<3.1&&!e.rest&&!e.wait&&!e.stun&&clear(e.x,e.z,x,z)){
     e.pounce=.38;e.rest=2.6
    }
   }
   const X=x,Z=z
   const heading=awake&&onFoot?chase(e,X,Z,d):Math.atan2(X-e.x,Z-e.z)
   if(e.runner){
    if(e.dash>0){
     e.dash=Math.max(0,e.dash-dt)
     if(bumper||d<1.4)e.dash=0
    }else if(e.windup>0){
     e.windup=Math.max(0,e.windup-dt)
     if(!e.windup){e.dash=.69;e.rest=3.4}
    }else if(awake&&d>2.6&&d<8&&(!onFoot||straight(e,x,z))&&!e.rest&&!e.wait&&!e.stun&&!e.wind){
     e.windup=.48
     e.heading=Math.atan2(X-e.x,Z-e.z+clamp(v*.59,-5,5))
    }
    e.warning.visible=e.windup>0
    if(e.warning.visible)e.warning.scale.x=1.12+.18*sin(clock*22)
   }
   const patrolX=e.homeX+.58*sin(clock*.32+e.homeZ),patrolZ=e.homeZ+.48*cos(clock*.38+e.homeX)
   const aim=awake?(heading??e.g.rotation.y):Math.atan2(patrolX-e.x,patrolZ-e.z)
   const a=e.wind?e.lock:e.windup||e.dash?e.heading:aim
   e.g.rotation.y=a;e.bar.rotation.y=yaw-a
   const defender=!bypass&&!e.calling&&!e.wait&&!e.stun&&!e.windup&&!e.dash&&field.exposed(e,onFoot?d:Infinity)
   if(e.duel!==defender){e.wind=0;e.duel=defender}
   const bite=!!defender||!sheltered&&onFoot&&!e.calling&&!e.windup&&!entering&&!grace&&!e.wait&&!e.stun&&(e.wind>0||d<(e.variant?e.variant.reach-.08:1.53)&&clear(e.x,e.z,x,z))
   // Walking collision keeps enemies outside the bumper. Give their arms reach
   // and a visible wind-up, independent of the high-speed impact hitbox.
   const pounding=(!nightPatrol||awake)&&!defender&&state.hull>0&&!onFoot&&!bypass&&Math.abs(tx)<1.96&&Math.abs(tz)<3.5&&
    Math.abs(v)<1&&!e.wait&&!e.stun&&!e.windup&&!e.dash&&clock>2&&!job&&!station()
   e.pound=pounding?(e.pound||0)+dt:0
   if(e.pound>=(e.basher?1.18:.82)){
    const rawDamage=trade.damage(e.variant?.smash??(e.basher?12:e.heavy?8:3))
    const damage=factoryGear.smashDamage(rawDamage)
    state.hull=Math.max(0,state.hull-damage);e.wait=2.2;e.pound=0
    tell(damage<rawDamage?'护板挡下 '+(rawDamage-damage)+' · 车况 −'+damage:(e.basher?e.variant.name+'重击 −':'砸车 −')+damage+' · 开动躲避')
   }
   if(bite){
    if(!e.wind)e.lock=defender?Math.atan2(defender.x-e.x,defender.z-e.z):Math.atan2(x-e.x,z-e.z)
    e.wind+=dt*(defender&&e.heavy?1.15:e.heavy ? .76:e.runner?1.25:1)
    if(e.wind>=.63){
     const aligned=(x-e.x)*sin(a)+(z-e.z)*cos(a)>cos(biteAngle)*d
     if(defender){
      if((defender.x-e.x)*sin(a)+(defender.z-e.z)*cos(a)>0)field.hurt(defender)
     }else if(aligned&&d<(e.variant?.reach??biteRange)&&clear(e.x,e.z,x,z)&&!immune){
      const harm=(e.variant?.damage??(e.heavy?26:e.runner?12:16))
      expedition.cancelSearch();state.hp=Math.max(0,state.hp-harm);immune=.85;impact(0)
      tell((e.heavy?'重击':'被咬伤')+' · 生命 −'+harm)
     }
     e.wind=0;e.wait=1.22
    }
   }else e.wind=0
   if(onFoot&&d<2.8){
    if(clear(e.x,e.z,x,z))danger=true
    else obstructed=true
   }
   const speed=e.stun||e.calling||e.windup||bite||heading===null?0:e.dash?5.7:!awake ? (nightPatrol?Math.min(2.1,Math.hypot(patrolX-e.x,patrolZ-e.z)*2):.15):
    (onFoot?d<1.14&&clear(e.x,e.z,x,z):bumper)?0:e.crawler&&onFoot?(e.pounce?3.4:1.52):e.variant?.speed??(e.runner?1.86:e.heavy ? .78 : 1.07)
   let vx=sin(a)*speed,vz=cos(a)*speed
   if(e.stun){
    vx-=sin(a)*e.stun*7.6
    vz-=cos(a)*e.stun*7.6
   }
   for(const b of crowd){
    if(e===b||!b.hp)continue
    const gap=Math.hypot(e.x-b.x,e.z-b.z)
    if(gap<.86&&gap>.001){vx+=(e.x-b.x)*(.86-gap)*4;vz+=(e.z-b.z)*(.86-gap)*4}
   }
   const free=(xx,zz)=>!overlapsBuilding(e,xx,zz)&&!(Math.abs(xx+root.position.x)<1.51&&Math.abs(zz+root.position.z)<3.05)&&!expedition.blocked(xx+root.position.x,zz+root.position.z)
   // Project crowded enemies away from the player, sliding along the truck.
   if(onFoot&&d<1.14&&clear(e.x,e.z,x,z)){
    const nx=(e.x-x)/(d||1),nz=(e.z-z)/(d||1)
    const slide=1.14-d
    if(free(e.x+nx*slide,e.z))e.x+=nx*slide
    if(free(e.x,e.z+nz*slide))e.z+=nz*slide
    if(Math.hypot(e.x-x,e.z-z)<.84){
     const shift=(e.phase%2>1?1:-1)*dt*3
     if(free(e.x,e.z+shift))e.z+=shift
    }
   }
   // Substep charges and knockback so a long frame cannot skip narrow props.
   const steps=Math.max(1,Math.ceil(Math.max(Math.abs(vx),Math.abs(vz))*dt/.14))
   const sx=vx*dt/steps,sz=vz*dt/steps
   for(let n=0;n<steps;n++){
    if(free(e.x+sx,e.z))e.x+=sx
    if(free(e.x,e.z+sz))e.z+=sz
   }
   e.g.position.set(e.x,0,e.z)
   const stride=Math.min(speed,2.08)
   e.phase+=dt*(1+stride*5)
   const lunge=smooth((Math.max(e.wind,e.pound*.77)-.41)/.15)
   e.body.rotation.x=(e.crawler ? (e.pounce ? 1.08 : .88) : e.calling ? -.29 : e.windup ? .6 : e.dash ? .46 : .15)-.46*e.wind+.69*lunge-1.24*e.stun
   e.body.position.y=.84+.026*sin(e.phase*2)-.14*e.wind
   e.body.rotation.z=.079*sin(e.phase);e.head.rotation.z=.16*cos(e.phase*.51)
   for(let i=0;i<2;i++){
    e.feet[i].rotation.x=(i?-1:1)*sin(e.phase)*.31*stride
    e.knees[i].rotation.x=.34*Math.max(0,sin(e.phase+i*PI))*stride
    e.arms[i].rotation.x=-.87-.19*sin(e.phase+i)-.26*i+.62*e.wind-1.06*lunge
    e.elbows[i].rotation.x=-.42-.25*sin(e.phase+i)-.49*e.wind+.44*lunge
   }
   e.ring.visible=!!(e.wind||e.pound)
   e.ring.scale.setScalar((e.variant?.reach??biteRange)/biteRange)
   e.ring.material.opacity=.14+.45*Math.max(e.wind,e.pound)
   e.ring.children[0].material.color.setHex(e.wind>.4?0xff532a:0xffb24b)
   e.ring.material.color.setHex(e.wind>.4?0xff321b:0xff8742)
   e.bar.visible=convoy.guards.has(e.id)||awake||e.hp<e.maxHp||d<8
   const bodyHealth=e.heavy?Math.min(e.hp,2)/2:e.hp/e.maxHp
   e.fill.scale.x=.7*bodyHealth
   e.fill.position.x=-.35*(1-bodyHealth)
   if(e.armorBar){
    e.armorBar.visible=e.hp>2
    e.armorBar.scale.x=.35*Math.max(0,e.hp-2)
    e.armorBar.position.x=-.175*(4-e.hp)
   }
  }
  $('raidFlash').style.opacity=String(immune*.82)
  if(!state.hp){
   state.hp=50
   const lost=state.goods.pop()||state.food.pop()
   immune=5;grace=5
   for(const e of crowd)if(e.hp&&Math.hypot(x-e.x,z-e.z)<6){e.stun=1;e.wait=6;e.wind=0}
   tell('紧急救援'+(lost?' · 丢失'+loot.catalog[lost][0]:''))
  }
  const unsafe=crowd.some(e=>e.hp&&Math.hypot(e.x+root.position.x,e.z+root.position.z)<9)
  breakdown.tick()
  loot.tick()
  maintenance.tick(dt,unsafe)
  const near=station()
  $('roadShop').hidden=!near||onFoot
  setHudText('roadShop',near===journey.yard?'汽修厂':'交易')
  repelButton.hidden=onFoot||!factoryGear.amount('sonicRepeller')||!repelTargets().length
  const recharge=Math.ceil(factoryGear.amount('repelDelay'))
  repelButton.disabled=!!recharge
  setHudText('repelMonsters',recharge?'驱散 '+recharge+' 秒':'驱散')
  const stats='生命 '+state.hp+' 车况 '+state.hull
  setHudText('raidBag','背包 ♥'+state.hp)
  $('raidBag').classList.toggle('low',state.hp<=30)
  $('raidBag').setAttribute('aria-label','背包 '+stats)
  const warning=threat?.runner?(threat.windup?'冲刺！避开箭头':'奔跑者 · 当心冲刺'):
   threat?.howler?(threat.calling?threat.variant.name+'蓄力 · 打断它':threat.variant.name+' · 优先打倒'):
   threat?.basher?threat.variant.name+' · 开动车躲开':threat?.crawler?threat.variant.name+' · 靠近就会扑上来':
   threat?.heavy&&threat.hp>2?(onFoot?'重甲怪 · 先破甲':state.mount==='ram'?'重甲怪 · 正面撞穿':'重甲怪 · 撞角可击穿'):''
  const hint=threat?.windup||threat?.calling?warning:notice>0?note:danger?(expedition.combatHint||(autoMelee()?'自动近战 · 后退躲咬':'手动近战 · 点攻击或后退')):obstructed?'有遮挡 · 绕过去':
   maintenance.status()||(!onFoot&&arms.hot?'炮塔过热 · 行驶散热':onFoot&&convoy.hint())||warning||(lightsOut()?'车灯已熄 · 开动即亮':null)||(!onFoot&&arms.reloading?'炮塔装填中':
   !onFoot&&travel>4&&travel<10&&!state.dead.includes(0)?
    ({saw:'用车头两侧的锯片贴近怪物',ram:'正面撞杀 · 回收废钢',gun:'炮塔自动开火 · 开近收货'}[state.mount]||'前方有怪 · 加速撞或下车打'):
   !onFoot&&Math.abs(travel-49)<6?'汽修厂 · 车上修满 / 下车搜柜子':'')
  $('roadNote').hidden=!hint
  if(hint)setHudText('roadNote',hint)
 }
 $('roadPerk').onclick=()=>{
  if(pause())proficiency.show()
 }
 align()
 for(const item of state.drops)scatter(item,0,item)
 const busy=()=>!!(breakdown.open||$('depot')?.open||$('raidLoot').open||proficiency.open)
 return {autoMelee,setAutoMelee,beginStrike,endStrike,clearStrikeInput,meleeStride,get nearVariant(){return nearVariant?.kind},canRepel:()=>!repelButton.hidden&&!repelButton.disabled,inventory:loot,arms,breakdown,field,nearThreat,maintenance,convoy,align,tick,groundItem,complete,engineLiftStarted,pose,combatPose,busy,get lightsOut(){return lightsOut()},get nightLightsAvailable(){return nightLightsAvailable()},toggleNightLights}
})()

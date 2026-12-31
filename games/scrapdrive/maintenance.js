// The truck, the roadside action and the mechanic share one repair transaction.
function createMaintenance(state,tell,getAudio){
 const gain=(auto=false)=>clamp((auto?90:70)-state.hull,0,20)
 const hint=()=>metal?'1 材料 · 车况 +'+gain():'缺 1 材料 · 拆解零件获取'
 const bay=group(chassis,0,1.29,-1.92)
 box(bay,0,.01,0,1.68,.07,1.13,iron)
 box(bay,0,.098,.04,.75,.17,.91,steel)
 for(const d of [-1,1]){
  box(bay,d*.26,.204,.01,.21,.12,.78,scarlet)
  for(let i=0;i<5;i++)box(bay,d*.26,.272,-.28+i*.14,.22,.023,.046,chrome)
  cyl(bay,d*.52,.12,.23,.113,.21,brass)
  hose(bay,rubber,.042,[d*.54,.17,.24],[d*.56,.21,-.13],[d*.37,.19,-.37])
  box(bonnetHinge,d*.41,-.12,-.57,.037,.045,1.02,steel)
 }
 for(let i=0;i<6;i++)box(bay,0,.19,-.31+i*.12,.21,.06,.044,chrome)
 batchParts(bay)
 const vertices=bonnetSkin.geometry.attributes.position,base=vertices.array.slice()
 const roof=cabRoof
 const roofVerts=roof.geometry.attributes.position,roofBase=roofVerts.array.slice()
 function dent(attr,original,damage,x,z,width){
  for(let i=0;i<attr.count;i++){
   const r=((original[3*i]-x)**2+(original[3*i+2]-z)**2)/width**2
   attr.setY(i,original[3*i+1]-damage*Math.exp(-r)*(1+.12*sin(i*4)))
  }
  attr.needsUpdate=true
 }
 let lastHull=state.hull,drawn=-1,smokeLevel=0
 function integrity(){
  if(!$('truckGauge')){
   $('raidBag').insertAdjacentHTML('afterend','<div id="truckGauge" role="meter" aria-label="车况" aria-valuemin="0" aria-valuemax="100"><svg width="18" height="14" viewBox="0 0 24 18" fill="currentColor"><path d="M1 2h13v11H1zm14 4h5l3 4v3h-8z"/><circle cx="6" cy="15" r="2.3"/><circle cx="18" cy="15" r="2.3"/></svg><b id="truckHP"></b><i></i><em></em></div>')
   $('hud').insertAdjacentHTML('beforeend','<div hidden id="repairProgress"><b></b><i></i></div>')
  }
  if(drawn===state.hull)return
  drawn=state.hull
  const gauge=$('truckGauge'),delta=drawn-lastHull
  gauge.setAttribute('aria-valuenow',drawn)
  gauge.style.setProperty('--value',drawn+'%')
  gauge.style.color=drawn<=25?'#ff805d':drawn<=55?'#ffc358':'#81e9bd'
  setHudText('truckHP',String(drawn))
  if(delta){
   const tag=gauge.querySelector('em')
   tag.textContent=(delta>0?'+':'−')+Math.abs(delta)
   tag.style.color=delta>0?'#87ffd3':'#ff866e'
   tag.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(18px)'}],{duration:1050})
  }
  lastHull=drawn
  dent(vertices,base,.115*clamp((75-drawn)/50,0,1),.29,-.58,.27)
  dent(roofVerts,roofBase,.125*clamp((75-drawn)/55,0,1),-.38,-.62,.34)
  bonnetSkin.geometry.computeVertexNormals();roof.geometry.computeVertexNormals()
 }
 function pose(f){
  const reach=smooth(f/.15)*smooth((1-f)/.13)
  const lift=sin(PI*smooth((f-.02)/.19))+sin(PI*smooth((f-.8)/.18))
  const stroke=sin(clamp((f-.21)/.58,0,1)*PI*6)
  return {reach,service:reach*(1-lift),bend:reach*(.12+.075*stroke-.12*lift),stroke,load:lift*.66,raise:lift,working:true}
 }
 function wrench(owner){
  const p=group(owner.hands[1])
  box(p,0,0,.14,.078,.043,.57,chrome)
  box(p,0,0,.034,.092,.058,.25,scarlet)
  cyl(p,0,0,-.154,.078,.057,chrome)
  cyl(p,0,.032,-.154,.041,.011,iron)
  box(p,0,0,.401,.214,.063,.092,chrome)
  for(const d of [-1,1])box(p,d*.096,0,.466,.062,.068,.13,chrome).rotation.y=d*.21
  batchParts(p)
  return p
 }
 function clink(){
  const ctx=getAudio()
  if(ctx?.state!=='running')return
  const now=ctx.currentTime
  for(const hz of [1420,3310]){
   const tone=ctx.createOscillator(),volume=ctx.createGain()
   tone.frequency.value=hz+Math.random()*110
   volume.gain.setValueAtTime(.037,now)
   volume.gain.exponentialRampToValueAtTime(.0001,now+.105)
   tone.connect(volume).connect(ctx.destination);tone.start();tone.stop(now+.12)
  }
 }
 let helper,playerTool,serviceDoorOpen=false,pulse=-1,side=1,focus=0
 function animateService(dt){
  integrity()
  const manual=expedition.repairing,active=!!manual||wait>0
  const f=manual?manual.f:clamp((wait-1.14)/1.72,0,1)
  focus=T.MathUtils.lerp(focus,manual?1:0,1-Math.exp(-dt*7))
  if(focus<.001)focus=0
  view.tilt=focus*Math.max(0,1.485-pitch)
  if(wait>0&&!helper){
   helper=createScavenger()
   helper.applyLook({code:'23121221',gender:1,dye:2})
   helper.hair=smithOutfit(helper)
   helper.tool=wrench(helper)
   scene.add(helper.hero)
  }
  if(helper)helper.hero.visible=wait>0
  if(helper&&!wait&&serviceDoorOpen){expedition.serviceDoor(side,0);serviceDoorOpen=false}
  if(wait>0){
   const t=Math.min(wait,4-wait),door=smooth(t/.12)*smooth((.52-t)/.15)
   const exit=smooth((t-.11)/.3),u=clamp((t-.45)/.69,0,1),walking=smooth(u)
   const stride=sin(PI*u)
   expedition.serviceDoor(side,door);serviceDoorOpen=door>0
   helper.hero.position.set(side*(.36+(serviceX()-.36)*exit),.84*(1-exit),-.43+.68*exit-2.13*walking)
   const turn=smooth(u/.25)*smooth((1-u)/.27)
   helper.hero.rotation.y=-side*PI/2+(wait<2?-1:1)*side*PI/2*turn
   helper.animate({phase:walking*11,pace:stride*3,stride,duck:1-exit,stepOff:sin(PI*exit),clock:elapsed,...pose(f)})
   helper.hair(true,walking*11,dt,stride)
   helper.tool.visible=f>.18&&f<.83
  }
  if(manual&&!playerTool)playerTool=wrench(manual.avatar)
  if(playerTool)playerTool.visible=!!manual&&f>.18&&f<.83
  const open=active?smooth((f-.04)/.16)*smooth((.96-f)/.16):0
  bonnetHinge.rotation.x=T.MathUtils.lerp(bonnetHinge.rotation.x,open*1.57,1-Math.exp(-dt*32))
  if(!active&&bonnetHinge.rotation.x<.001)bonnetHinge.rotation.x=0
  bay.visible=bonnetHinge.rotation.x>.01
  for(const part of [induction,turbos]){
   part.rotation.x=bonnetHinge.rotation.x
   part.position.copy(bonnetHinge.position).applyAxisAngle(axis,part.rotation.x).multiplyScalar(-1).add(bonnetHinge.position)
  }
  if(!bay.visible)pulse=-1
  const bar=$('repairProgress')
  bar.hidden=!active
  if(!active){pulse=-1;return}
  const caption=(manual?'维修':'阿岚')+' +'+gain(!manual)+' · 1材料'
  if(bar.firstChild.textContent!==caption)bar.firstChild.textContent=caption
  bar.style.setProperty('--value',Math.round((manual?f:wait/4)*100)+'%')

  if(f>.18&&f<.83){
   const tool=manual?playerTool:helper.tool
   tool.quaternion.copy(tool.parent.getWorldQuaternion(new T.Quaternion())).invert()
   tool.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(-.49+.28*pose(f).stroke,manual?manual.avatar.hero.rotation.y:helper.hero.rotation.y,0,'YXZ')))
   const beat=Math.floor((f-.25)/.193)
   if(beat>=0&&beat!==pulse){
    pulse=beat;clink()
    spray(tool.localToWorld(new T.Vector3(0,0,.49)),6)
   }
  }
 }
 function placeProgress(){
  const bar=$('repairProgress')
  if(!bar||bar.hidden)return
  const p=chassis.localToWorld(new T.Vector3(0,1.62,-2.8)).project(cam)
  bar.style.left=clamp((1+p.x)*innerWidth/2,62,innerWidth-62)+'px'
  const minY=innerWidth<innerHeight?$('roadFight').getBoundingClientRect().bottom+6:60
  bar.style.top=clamp((1-p.y)*innerHeight/2-51,minY,innerHeight*.68)+'px'
 }
 const axis=new T.Vector3(1,0,0)
 const serviceX=()=>outriggers.visible?2.32:1.86
 function clearSide(d){
  for(let i=0;i<=10;i++)if(expedition.blocked(serviceX()*d,.25-i*.213))return false
  return true
 }
 const hood=group(chassis,.89,1.87,-1.81)
 const smokeGeo=new T.DodecahedronGeometry(.54)
 const smoke=Array.from({length:6},()=>add(hood,new T.Mesh(smokeGeo,new T.MeshBasicMaterial({
  transparent:true,depthWrite:false
 }))))
 const scars=group(chassis)
 for(const d of [-1,1]){
  for(let i=0;i<3;i++){
   const line=box(scars,d*(.6+i*.075),2.45-i*.012,-.55+i*.097,.031,.018,.43-i*.078,0x674631)
   line.rotation.y=d*.45
   line.rotation.x=.06
  }
 }
 let elapsed=0,wait=0,nextSpark=0
 function effects(dt){
  elapsed+=dt
  scars.visible=state.hull<75
  smokeLevel+=((state.hull<=55?1:0)-smokeLevel)*(1-Math.exp(-dt*3))
  hood.visible=smokeLevel>.015
  if(!hood.visible)return
  const severe=state.hull<25
  for(let i=0;i<smoke.length;i++){
   const puff=smoke[i],t=(elapsed*.93+i/smoke.length)%1
   puff.position.set(.14*sin(6*t+i)+t*.48,t*2.58,.4*t+clamp(v,-4,10)*t*.28)
   puff.material.color.setHex(severe?0x181312:0x625f59)
   puff.material.opacity=smokeLevel*(severe ? .8 : .55)*(1-t)
   puff.scale.setScalar(.32+t*(severe?1.55:1.08))
  }
  if(severe&&elapsed>=nextSpark){
   nextSpark=elapsed+.54+Math.random()*.7
   spray(hood.getWorldPosition(new T.Vector3()),4)
  }
 }
 function fix(auto=false){
  const n=gain(auto)
  if(!n)return
  if(!metal)return tell('缺 1 材料 · 拆解零件获取')
  metal--;state.hull+=n
  if(state.hull===n)journey.missions.mark('restartEngine')
  journey.missions.mark('fixTruck')
  tell((auto?'阿岚修车':'现场维修')+' · 车况 +'+n+' · 材料 −1')
  spray(hood.getWorldPosition(new T.Vector3()),9)
  tripSave.write(true)
 }
 function tick(dt,unsafe){
  effects(dt)
  const crew=livingRoom.crew
  if(!state.autoRepair||!crew.joined||crew.order||crew.soup===1||state.hull>=90||state.hull<=0||
     !metal||unsafe||expedition.active||Math.abs(v)>.01||job||!expedition.stable){
   wait=0;animateService(dt);return
  }
  if(!wait){
   side=clearSide(1)?1:-1
   if(side<0&&!clearSide(-1)){animateService(dt);return}
  }
  wait+=dt;animateService(dt)
  if(wait>=4){wait=0;fix(true);animateService(0)}
 }
 function action(a){
  if(!gain()||!state.hull&&!metal)return null
  return {raid:true,id:'repairTruck',kind:'repairTruck',label:metal?'修车 +'+gain():'修车缺材料',
   origin:rig.position,x:Math.sign(a.x)*.83,z:-1.92}
 }
 function status(){
  if(wait||!state.hull)return ''
  if(!expedition.active&&Math.abs(v)>.1&&state.hull<50)return state.hull<25?'动力不足 · 限速 75%':'车辆受损 · 加速 −15%'
  if(!expedition.active&&state.hull<=55&&Math.abs(v)<.1)return metal?'下车到车门旁修车':'拆解零件获取修车材料'
  return ''
 }
 return {action,fix,tick,hint,status,pose,placeProgress,serviceX,get focus(){return focus}}
}

// A breakdown is independent of a crew knockout. Persist the consumed plate
// on the same checkpoint as the material so reloading cannot farm scrap.
function createBreakdown(state,loot,tell,pause,protect){
 const call=document.createElement('button')
 call.id='roadRescue';call.textContent='救援';call.hidden=true
 $('roadFight').append(call)
 const dialog=document.createElement('dialog')
 dialog.id='truckRescue'
 dialog.innerHTML='<h2>呼叫救援？</h2><p></p><div class="row"><button>自己修</button><button class="gold">确认救援</button></div>'
 document.body.append(dialog)
 const cargo=()=>state.goods.length?state.goods:state.food
 call.onclick=()=>{
  if(state.hull||expedition.occupied||!pause())return
  const stock=cargo(),item=stock.at(-1)
  dialog.querySelector('p').textContent='车况恢复到 35。'+(item?'支付 1 件'+loot.catalog[item][0]+'。':'没有货物，本次免费。')
  dialog.lastElementChild.firstElementChild.onclick=()=>dialog.close()
  dialog.lastElementChild.lastElementChild.onclick=()=>{
   if(!dialog.open||state.hull||stock.at(-1)!==item)return
   if(item)stock.pop()
   state.hull=35
   protect();dialog.close();tripSave.write(true);tell('救援完成 · 车况 35')
  }
  dialog.showModal()
 }
 const plates=group(scene)
 // The rear guard is one assembly. Either side can be unbolted.
 for(const d of [-1,1]){
  const rail=group(plates,d*1.49,1.39,1.96)
  rail.rotation.z=d*.14
  box(rail,0,0,0,.12,.38,.93,iron)
  box(rail,d*.058,0,0,.052,.29,.85,0xd68a32)
  for(const z of [-.32,.32])cyl(rail,d*.098,0,z,.049,.06,chrome,'x')
  for(const z of [-.16,0,.16])box(rail,d*.092,0,z,.021,.27,.073,steel).rotation.x=-.39
  box(rail,0,.196,0,.3,.05,.98,0xe39429)
  for(const z of [-.28,0,.28])box(rail,0,.225,z,.29,.014,.116,iron).rotation.y=.35
  for(const z of [-.41,.41])cyl(rail,0,.235,z,.04,.04,chrome)
  batchParts(rail)
 }
 plates.visible=false
 const marker=group(scene)
 const paint=new T.MeshBasicMaterial({color:0xffcd52})
 for(const d of [-1,1])box(marker,d*.115,0,0,.34,.105,.1,paint).rotation.z=d*.65
 marker.visible=false
 let stalled=false,attempted=false
 const available=()=>!state.hull&&!metal&&!state.plateUsed
 function tick(){
  const broken=state.hull===0
  call.hidden=!broken
  call.disabled=expedition.occupied||!!job
  marker.visible=false
  plates.visible=available()
  plates.scale.x=outriggers.visible?1.29:1
  if(!broken){
   stalled=attempted=false
   delete state.plateUsed
   return
  }
  v=side=view.speed=view.wheelSpeed=0;run=false
  if(!stalled){
   stalled=true
   keys.clear();clearPressed()
   tell('车辆抛锚 · 修车后才能开动')
   tripSave.write(true)
  }
  if(!attempted&&!job&&!modal()&&!expedition.occupied){
   attempted=true
   if(!expedition.active)expedition.enterExit()
  }
  if(available()&&expedition.active){
   marker.visible=true
   marker.position.set(Math.sign(expedition.actor.x||1)*1.52*plates.scale.x,2.16+.12*sin(performance.now()*.005),1.96)
  }
 }
 function choose(a){
  if(!available()||Math.abs(a.z-1.96)>1.12||Math.abs(a.x)>2.85)return null
  return {raid:true,id:'stripPanel',kind:'search',label:'拆护板 +1 材料',origin:rig.position,x:Math.sign(a.x)*1.44*plates.scale.x,z:1.96}
 }
 function strip(){
  if(!available())return
  state.plateUsed=true;metal++
  spray(marker.position,10);tell('材料 +1 · 回车门旁修车')
  tripSave.write(true)
 }
 function hint(){
  if(expedition.occupied)return ''
  if(!expedition.active)return '抛锚 · 下车自修或呼叫救援'
  if(metal)return '抛锚 · 在车门旁修车'
  if(choose(expedition.actor))return '拆下护板 · 得 1 材料'
  return available()?'车尾黄标 · 拆护板取材料':'拆废车取材料或呼叫救援'
 }
 return {tick,choose,strip,hint,get open(){return dialog.open}}
}

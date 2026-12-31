'use strict'
const fishingStop=journey?(()=>{
 function buildPond(site){
 const root=group(scene),bank=0xb99b68
 function ground(radius,x,y,z,sx,sz,color){
  const flat=mesh(root,new T.CircleGeometry(radius,40),x,y,z,sx,sz,1,color)
  flat.rotation.x=-PI/2
  return flat
 }
 ground(1,0,.027,0,4.12,4.0,bank)
 ground(1,0,.036,0,3.47,3.36,site.water)
 const ripples=[]
 for(let i=0;i<3;i++){
  const ring=mesh(root,new T.RingGeometry(.97,1,38),.8,.046+i*.001,-.25,1,1,1,
   new T.MeshBasicMaterial({color:0xb6ece0,transparent:true,opacity:.34,depthWrite:false}))
  ring.rotation.x=-PI/2;ripples.push(ring)
 }
 for(let i=0;i<16;i++){
  const angle=i*PI/8
  mesh(root,houseOrb,3.91*cos(angle),.12,3.78*sin(angle),.21+(i%3)*.085,.19,.25, i%2?0xb4a58a:0x9d865d)
 }
 box(root,4.06,.76,0,.11,1.52,.11,oak)
 badge(root,site.name,1.42,.35,4.13,1.26,0,PI/2)
 box(root,3.84,.11,-.41,.85,.22,1.41,oak)
 for(let i=0;i<5;i++)box(root,3.84,.225,-1.02+i*.28,.85,.036,.25,0xd3ac75)
 const action={id:'pondFishing',kind:'search',label:'抛竿 · '+fishKinds[site.fish].name,x:4.12,z:-.45,origin:root.position,raid:true,pond:site}
 return {site,root,ripples,action}
 }
 const ponds=journey.ponds.map(buildPond)
 const rig=group(scene)
 rig.name='fishingRig';rig.visible=false
 const bobber=group(rig)
 cyl(bobber,0,.032,0,.11,.21,scarlet)
 cyl(bobber,0,.145,0,.054,.092,cream)
 cyl(bobber,0,.224,0,.016,.112,ivory)
 const splash=mesh(rig,new T.RingGeometry(.74,1,32),0,.047,0,1,1,1,
  new T.MeshBasicMaterial({color:0xc6fff0,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}))
 splash.rotation.x=-PI/2
 const caughtFish=group(rig)
 const fishBody=mesh(caughtFish,houseOrb,0,0,0,.37,.143,.092,0x80ab98)
 const tail=mesh(caughtFish,new T.ConeGeometry(.13,.28,3),-.33,0,0,1,1,1,0x638b87)
 tail.rotation.z=PI/2
 for(const d of [-1,1])mesh(caughtFish,houseOrb,.245,.04,d*.071,.031,.026,.017,iron)
 const rodPieces=Array.from({length:9},(_,i)=>cyl(rig,0,0,0,i===0?.035:.018-i*.0012,1,i===0?rubber:i%3===0?brass:oak,'z'))
 const reel=cyl(rig,0,0,0,.064,.096,steel,'x')
 const linePoints=Array.from({length:12},()=>new T.Vector3())
 const lineGeometry=new T.BufferGeometry().setFromPoints(linePoints)
 const lineMaterial=new T.LineBasicMaterial({color:0xe0eed3,transparent:true,opacity:.82})
 const line=new T.Line(lineGeometry,lineMaterial)
 line.frustumCulled=false
 rig.add(line)
 const gauge=document.createElement('meter')
 gauge.id='fishTension';gauge.min=0;gauge.max=1;gauge.low=.63;gauge.high=.83;gauge.optimum=0
 gauge.setAttribute('aria-label','鱼线张力')
 gauge.hidden=true
 const button=document.createElement('button')
 button.id='fishAction';button.type='button';button.className='gold';button.hidden=true
 button.setAttribute('aria-keyshortcuts','F')
 $('hud').querySelector('main').prepend(gauge,button)
 let round=null,visualTime=0,finger=null
 const rightHand=new T.Vector3(),tip=new T.Vector3(),previous=new T.Vector3(),delta=new T.Vector3(),forward=new T.Vector3()
 const axis=new T.Vector3(0,1,0)
 const bobberEnd=new T.Vector3()
 const inventory=()=>window.marketRaid?.inventory
 const space=()=>{const bag=inventory();return !!bag&&bag.used()<bag.capacity()}
 const rested=site=>Math.max(0,Math.ceil((tripSave.supplies.fishPonds?.[site.key]??(site===journey.ponds[journey.short?0:1]?tripSave.supplies.fishReady:0)??0)-livingRoom.minutes))
 const biteSignal=()=>navigator.vibrate?.(28)

 function reset(){
  round=null;finger=null;button.hidden=gauge.hidden=true
  rig.visible=false;button.classList.remove('biting','pulling');delete button.dataset.phase
 }
 function cancel(message){
  if(!round)return
  reset()
  if(message)say(message,2)
 }
 function stage(name){
  round.phase=name;round.elapsed=0
 }
 function open(selected){
  if(round||!expedition.active||choose(expedition.actor)!==selected)return
  if(window.marketRaid?.nearThreat())return say('先避开身边的怪物')
  const target=ponds.find(p=>p.action===selected),site=target.site
  if(rested(site))return say('鱼群散了 · '+rested(site)+' 游戏分钟后再来')
  if(!space())return say('背包已满 · 先腾 1 格')
  expedition.stopInput()
  const fish=fishKinds[site.fish]
  const aim=target.root.position.clone().add(new T.Vector3(1.08+Math.random()*.65,.09,-.55+Math.random()*.42))
  const shore=target.root.position.clone().add(new T.Vector3(3.12,.09,-.44))
  const wind=fish.bite[0]
  round={site,aim,shore,phase:'cast',elapsed:0,wait:1.35+Math.random()*1.7,window:.67+(fish.bite[1]-wind)*1.45,
   tension:.24,progress:0,pulling:false,holding:false,hookTime:0,result:'',splashTime:0}
  fishBody.material=mat(site.fish==='trout'?0xa29278:site.fish==='perch'?0x76945e:0x86ada3)
  rig.visible=true;bobber.visible=true;line.visible=true;caughtFish.visible=false;splash.visible=false
  dirty=true
 }
 function press(){
  if(!round)return
  if(round.phase==='waiting'){
   round.result='收早了 · 等鱼漂沉下去';stage('return')
  }else if(round.phase==='bite'){
   stage('reel');round.holding=true;round.hookTime=0;biteSignal()
  }else if(round.phase==='reel')round.holding=true
 }
 function release(){
  if(round)round.holding=false
 }
 button.onpointerdown=e=>{
  if(finger!==null)return
  e.preventDefault();finger=e.pointerId
  button.setPointerCapture(e.pointerId);press()
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(finger!==e.pointerId)return
  finger=null;release()
 }
 button.onclick=e=>{
  if(e.detail!==0)return
  press();release()
 }
 addEventListener('blur',()=>cancel())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})

 function tick(dt){
  visualTime+=dt
  for(const {site,root,ripples} of ponds){
   root.position.set(site.x-pos,0,travel-site.s)
   root.visible=Math.abs(roadViewerMeter()-site.s)<32
   if(!root.visible||dt<=0)continue
   ripples.forEach((ring,i)=>{
    const progress=(visualTime*.53+i/3)%1
    ring.scale.setScalar(.28+progress*2.7)
    ring.material.opacity=.32*(1-progress)
   })
  }
  if(!round||dt<=0)return
  if(!expedition.active||window.marketRaid?.nearThreat()){
   cancel('先避开身边的怪物')
   return
  }
  const r=round
  r.elapsed+=dt;r.splashTime=Math.max(0,r.splashTime-dt)
  if(r.phase==='cast'&&r.elapsed>=.68){
   stage('waiting');r.splashTime=.5
  }else if(r.phase==='waiting'&&r.elapsed>=r.wait){
   stage('bite');r.splashTime=.5;biteSignal()
  }else if(r.phase==='bite'&&r.elapsed>=r.window){
   r.result='鱼脱钩了 · 可以再抛一次';stage('return')
  }else if(r.phase==='reel'){
   r.hookTime+=dt
   const cycle=r.hookTime%(r.site.fish==='crucian'?1.88:1.62)
   const pulling=cycle>.84
   if(pulling&&!r.pulling)r.splashTime=.42
   r.pulling=pulling
   r.tension=clamp(r.tension+dt*(r.holding?(pulling?(r.site.fish==='trout'?.99:.91):.18):-.78),0,1)
   r.progress=Math.min(1,r.progress+dt*(r.holding?(pulling?.19:.45):0))
   if(r.tension>=1||r.hookTime>11){
    r.result=r.tension>=1?'线断了 · 鱼猛拉时要松手':'鱼脱钩了 · 可以再抛一次'
    stage('return')
   }else if(r.progress>=1){stage('land');r.splashTime=.45}
  }else if(r.phase==='land'&&r.elapsed>=.57){
   const site=r.site
   reset()
   if(!inventory()?.receive(site.fish,false))return say('背包已满 · 没装下这条鱼')
   ;(tripSave.supplies.fishPonds??={})[site.key]=livingRoom.minutes+90
   proficiency.gain('salvage',2)
   journey.missions.mark('caughtFish')
   tripSave.write(true)
   say(fishKinds[site.fish].name+' +1 · 已放进背包',3)
   return
  }else if(r.phase==='return'&&r.elapsed>=.33){
   cancel(r.result);return
  }
  button.hidden=!['waiting','bite','reel'].includes(r.phase)
  gauge.hidden=r.phase!=='reel';gauge.value=r.tension
  button.dataset.phase=r.phase
  button.classList.toggle('biting',r.phase==='bite')
  button.classList.toggle('pulling',r.phase==='reel'&&(r.pulling||r.tension>.74))
  setHudText('fishAction',r.phase==='reel'?(r.pulling||r.tension>.74?'松手放线':'按住收线'):'扬竿')
 }
 function hint(){
  switch(round?.phase){
   case 'cast':return '抛竿'
   case 'waiting':return '鱼漂沉下去时扬竿'
   case 'bite':return '咬钩了 · 现在扬竿'
   case 'reel':return round.pulling||round.tension>.74?'鱼在拉 · 松手卸力':'按住收线，把鱼拉近'
   case 'land':return '鱼上岸了'
   default:return round?.result??''
  }
 }
 function pose(){
  if(!round)return
  const r=round
  const cast=r.phase==='cast'?Math.sin(Math.min(1,r.elapsed/.68)*Math.PI):0
  return {reach:.78,haul:r.phase==='land'?.9:r.phase==='reel'&&r.holding?.36:0,
   raise:.1+cast*.68,service:.62,stroke:r.holding?Math.sin(visualTime*23)*.57:0,focus:.8}
 }
 function renderRod(avatar){
  if(!round)return
  const r=round,p=clamp(r.elapsed/.68,0,1)
  avatar.hands[1].getWorldPosition(rightHand)
  forward.copy(r.aim).sub(rightHand);forward.y=0;forward.normalize()
  const pitch=r.phase==='cast'?1.1*(1-smooth(p/.45))-.26*Math.sin(p*Math.PI)+.22:
   r.phase==='land'?1.06:r.phase==='reel'&&r.holding?.51:.34
  const bend=.10+r.tension*.42+(r.pulling?.11*Math.sin(visualTime*23):0)
  previous.copy(rightHand)
  for(const [i,section] of rodPieces.entries()){
   const u=(i+1)/rodPieces.length
   tip.copy(rightHand).addScaledVector(forward,2.24*u*Math.cos(pitch))
   tip.y+=2.24*u*Math.sin(pitch)-bend*u*u
   delta.copy(tip).sub(previous)
   section.position.copy(previous).lerp(tip,.5)
   section.scale.y=delta.length()
   section.quaternion.setFromUnitVectors(axis,delta.normalize())
   previous.copy(tip)
  }
  reel.position.copy(rightHand).addScaledVector(forward,.16)
  reel.position.y-=.085;reel.rotation.x=visualTime*(r.holding?9:2)
  bobberEnd.copy(r.aim).lerp(r.shore,r.progress)
  bobberEnd.y=.068+.026*Math.sin(visualTime*6)
  if(r.phase==='cast'){
   const flight=clamp((p-.28)/.72,0,1)
   bobberEnd.lerp(tip,1-flight);bobberEnd.y+=1.5*Math.sin(Math.PI*flight)
  }else if(r.phase==='bite'){
   bobberEnd.y=-.19+.032*Math.sin(visualTime*30)
  }else if(r.phase==='reel'&&r.pulling){
   bobberEnd.addScaledVector(forward,.11*Math.sin(visualTime*18))
   bobberEnd.y=.012+.092*Math.sin(visualTime*19)
  }else if(r.phase==='land'||r.phase==='return'){
   const landing=clamp(r.elapsed/(r.phase==='land'?.57:.33),0,1)
   bobberEnd.lerp(rightHand,smooth(landing));bobberEnd.y+=.74*Math.sin(landing*Math.PI)
  }
  bobber.position.copy(bobberEnd)
  bobber.rotation.z=(r.phase==='bite'||r.pulling?.34:.08)*Math.sin(visualTime*17)
  caughtFish.visible=r.phase==='land'||r.phase==='reel'&&r.pulling&&bobberEnd.y>.05
  if(caughtFish.visible){
   caughtFish.position.copy(bobberEnd);caughtFish.position.y-=.09
   caughtFish.rotation.y=Math.atan2(forward.x,forward.z)+Math.PI/2
   caughtFish.rotation.z=.29*Math.sin(visualTime*25)
   tail.rotation.y=.39*Math.sin(visualTime*28)
  }
  splash.visible=r.splashTime>0
  if(splash.visible){
   splash.position.set(bobberEnd.x,.048,bobberEnd.z)
   splash.scale.setScalar(.21+(.5-r.splashTime)*1.85)
   splash.material.opacity=r.splashTime*1.48
  }
  const positions=lineGeometry.attributes.position
  linePoints.forEach((point,i)=>{
   const t=i/(linePoints.length-1)
   point.copy(tip).lerp(bobberEnd,t)
   point.y-=Math.sin(t*Math.PI)*(.21*(1-r.tension))
   if(r.phase!=='cast'&&r.phase!=='land'&&r.phase!=='return')point.y=Math.max(point.y,.051)
   positions.setXYZ(i,point.x,point.y,point.z)
  })
  positions.needsUpdate=true
 }
 function heading(actor){
  return Math.atan2(round.aim.x-actor.x,round.aim.z-actor.z)
 }
 function choose(actor){
  return ponds.find(({root,action})=>root.visible&&Math.hypot(actor.x-root.position.x-action.x,actor.z-root.position.z-action.z)<1.45)?.action||null
 }
 function blocked(x,z){
  return ponds.some(({root})=>root.visible&&((x-root.position.x)/3.44)**2+((z-root.position.z)/3.32)**2<1)
 }
 return {tick,choose,blocked,open,press,release,cancel,pose,renderRod,heading,hint,get active(){return !!round},get focus(){return round?.aim}}
})():null

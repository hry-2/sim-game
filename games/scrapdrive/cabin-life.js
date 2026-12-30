'use strict'
function recordCabinEvent(id){journey?.missions.mark(id)}
// Shared action state for the walkable cabin. The furnished tour has its own supplies.
function cabinLife(room,placed,slots,cat,isDemo){
 const fresh=()=>({energy:38,food:3,fuel:2,recipe:false,spiced:false,lamp:true,fire:0,meal:0,signal:null,scanned:-1})
 const journey=fresh(),tour=fresh(),state=()=>isDemo()?tour:journey
 const actions={9:'躺下睡觉',10:'关灯',11:'坐在地毯上',18:'点火',19:'做饭',20:'取调料',24:'坐下休息',25:'搜索电台',26:'翻阅食谱'}
 const hints={1:'床能恢复体力，灯可以开关，地毯能让你和猫一起休息。',4:'用汤锅做冷餐，点火后可以炖汤。先取调料能多恢复体力。',6:'沙发能坐，书柜能学食谱，收音机能找到公路补给。'}
 const lampOff=new T.MeshStandardMaterial({color:0x71614b})
 const controls=$('roomControls')
 controls.insertAdjacentHTML('beforeend','<div id="vitals"></div><div id="lifeNote" role="status" hidden></div><button id="nextUse" hidden>换目标<kbd>T</kbd></button>')
 const book=group(room),burners=group(room)
 const focus=mesh(room,new T.RingGeometry(.039,.052,28),0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xffdd72,side:T.DoubleSide,depthTest:false,transparent:true}))
 focus.renderOrder=9;focus.visible=false
 const spoon=group(room)
 cyl(spoon,0,0,0,.009,.264,oak)
 mesh(spoon,houseOrb,0,-.142,0,.023,.042,.017,oak)
 spoon.visible=false
 for(const d of [-1,1]){
  const page=group(book,d*.058,0,0);page.rotation.z=d*.21
  box(page,0,-.009,0,.121,.018,.16,berry)
  box(page,0,.004,0,.114,.012,.152,linen)
  for(let n=-2;n<=2;n++)box(page,0,.011,n*.021,.077,.002,.004,iron)
  for(const j of [-1,1]){
   const flame=mesh(burners,new T.TorusGeometry(.05,.008,8,24),d*.097,0,0,1,1,1,j<0?flux:amberLamp)
   flame.rotation.x=PI/2;flame.scale.setScalar(j<0?1:.67)
  }
 }
 const radio=group(room)
 for(let i=0;i<3;i++)mesh(radio,new T.TorusGeometry(.052+i*.048,.005,6,22,1.85),0,0,0,1,1,1,flux).rotation.z=.62
 book.visible=burners.visible=radio.visible=false
 const crate=group(scene)
 box(crate,0,.283,0,.86,.544,.613,jade)
 box(crate,0,.572,0,.921,.11,.659,ivory)
 for(const x of [-.28,.28])box(crate,x,.322,0,.069,.642,.687,iron)
 box(crate,0,.648,0,.376,.037,.096,berry);box(crate,0,.65,0,.096,.037,.376,berry)
 const beacon=mesh(crate,new T.OctahedronGeometry(.164),0,1,0,1,1,1,flux)
 crate.visible=false
 let act=null,notice=0,targets=[],index=0
 function note(text,duration=3){
  setHudText('lifeNote',text);$('lifeNote').hidden=false;notice=duration
 }
 function stats(){
  const s=state()
  setHudText('vitals','我的体力 '+Math.round(s.energy)+(s.energy>=70?' · 车速 +15%':' / 100')+'　食材 '+s.food+'　燃料 '+s.fuel+(s.spiced?'　已调味':'')+(s.fire>0?'　炉火 '+Math.ceil(s.fire)+' 秒':''))
 }
 function scan(){
  const s=state(),leg=Math.floor(travel/100)
  if(s.signal==null&&s.scanned!==leg){
   s.scanned=leg
   s.signal=Math.ceil(travel)+18
  }
  if(s.signal==null)return note('暂无新信号 · 再行驶 '+Math.ceil((leg+1)*100-travel)+' 米可重试')
  note(isDemo()?'模拟电台 · 右侧 '+s.signal+' 米发现补给箱':'补给箱在 '+s.signal+' 米右侧，开车靠近可取',6)
 }
 function road(){
  const s=journey
  if(s.signal!=null&&travel>s.signal+24)s.signal=null
  crate.visible=s.signal!=null&&Math.abs(travel-s.signal)<27
  if(!crate.visible)return
  crate.position.set(2.8-pos,0,travel-s.signal)
  beacon.rotation.y+=.04
  if(!expedition.active&&crate.position.length()<2.34){
   if(!isDemo())recordCabinEvent('radio')
   s.food+=3;s.fuel+=2;metal+=2;s.signal=null;crate.visible=false;say('收到电台补给 · 食材 +3，燃料 +2，材料 +2',4)
  }else if(!expedition.active&&!job&&!docking)setHudText('goal','右侧补给箱 · '+Math.ceil(crate.position.length())+' 米')
 }
 function refill(k){
  if(k===19||k===20)journey.food++
  if(k===18)journey.fuel++
 }
 function label(k){
  const s=state()
  if(k===6)return '摸摸橘猫'
  if(k===10)return s.lamp?'关灯':'开灯'
  if(k===18)return s.fire?'关火':'点火'
  if(k===19)return s.fire?s.recipe?'煮香草浓汤':'煮热汤':'拌冷餐'
  return actions[k]
 }
 function updateTargets(p,angle){
  const options=[]
  for(const [k,q] of slots()){
   if(!actions[k]&&!(k===6&&cat.visible))continue
   const x=q.x-p.x,z=q.z-p.z
   const gap=Math.hypot(Math.max(0,Math.abs(x*cos(q.a)-z*sin(q.a))-q.w),Math.max(0,Math.abs(x*sin(q.a)+z*cos(q.a))-q.d))
   if(gap>.273)continue
   const facing=cos(Math.atan2(x,z)-angle)
   options.push({k,score:gap-.066*facing+(k===11?.061:0)})
  }
  options.sort((a,b)=>a.score-b.score)
  const ids=options.map(o=>o.k)
  if(ids.join()!==targets.join())index=0
  targets=ids
  prompt()
 }
 function prompt(){
  focus.visible=!act&&targets.length>0
  if(focus.visible){
   const q=slots().get(targets[index])
   focus.position.set(q.x,q.h+.092,q.z)
   focus.rotation.x=-PI/2
  }
  $('nextUse').hidden=!!act||targets.length<2
  $('roomUse').hidden=!act&&!targets.length
  if(act)setHudText('roomUse',act.rest?'起身  F':'取消  F')
  else if(targets.length){
   const k=targets[index]
   setHudText('roomUse',types[k]+' · '+label(k)+'  F')
  }
 }
 function cycle(){if(!act&&targets.length){index=(index+1)%targets.length;prompt()}}
 $('nextUse').onclick=cycle
 function finish(walker){
  if(act){
   const h=walker.hero
   h.position.copy(act.start);h.rotation.set(0,act.yaw,0,'YXZ')
   walker.applyLook(act.outfit);h.scale.copy(act.scale)
   if(cat.visible){const p=slots().get(6);cat.position.set(p.x,.059,p.z);cat.scale.setScalar(.74)}
   act=null
  }
  book.visible=radio.visible=spoon.visible=false
  targets=[];index=0;prompt()
 }
 function use(walker){
  if(act){if(act.rest)act.leaving=true;else finish(walker);return}
  const k=targets[index],q=slots().get(k)
  if(!q)return
  const s=state()
  if(k===18&&!s.fire&&!s.fuel)return note('燃料用完了 · 用收音机找补给，或再行驶 60 米')
  if(k===19&&!s.food)return note('没有食材 · 用收音机找补给，或再行驶 60 米')
  const h=walker.hero,rest=[9,11,24].includes(k)
  act={k,q,scale:h.scale.clone(),outfit:readLook()||walker.look,start:h.position.clone(),yaw:h.rotation.y,t:0,rest,blend:0,leaving:false,duration:k===19?2.5:k===26?2:k===25?1.6:.84}
  if(rest){
   if(!isDemo())recordCabinEvent("rest")
   walker.applyLook({...act.outfit,code:act.outfit.code[0]+'3'+act.outfit.code.slice(2)})
   h.scale.copy(act.scale)
   for(const piece of walker.parts[5])piece.visible=false
   note(k===9?'睡眠中 · 体力快速恢复':k===24?'坐下歇一会儿':'坐在地毯上休息')
  }else note(label(k)+'…',act.duration)
  prompt()
 }
 function resolve(k){
  const s=state()
  switch(k){
   case 10:s.lamp=!s.lamp;note(s.lamp?'床头灯已点亮':'已关灯');break
   case 18:if(s.fire){s.fire=0;note('炉火已关闭')}else{s.fuel--;s.fire=45;note('炉火可用 45 秒 · 用汤锅煮热汤')}break
   case 19:{
    if(s.fire&&!isDemo())recordCabinEvent('meal')
    const n=(s.fire?(s.recipe?55:40):20)+(s.spiced?15:0)
    s.meal=6;s.food--;s.spiced=false
    const gain=Math.min(100-s.energy,n)
    s.energy+=gain;note('吃完'+label(k).slice(1)+' · 体力 +'+Math.round(gain));break
   }
   case 20:s.spiced=true;note('下一餐额外恢复 15 点体力');break
   case 25:scan();break
   case 26:s.recipe=true;note('学会香草浓汤 · 点火后用汤锅恢复 55 点体力');break
  }
 }
 function animate(walker,dt,t,moving){
  const a=act
  if(!a)return false
  const {k,q}=a,h=walker.hero,s=state()
  a.t+=dt
  if(moving)a.leaving=true
  if(a.leaving&&!a.rest){finish(walker);return false}
  a.blend=clamp(a.blend+(a.leaving?-1:1)*dt*2.78,0,1)
  if(a.leaving&&!a.blend){finish(walker);return false}
  const u=smooth(a.blend),sleep=k===9,sit=k===24||k===11
  const turn=a.rest?q.a:Math.atan2(q.x-a.start.x,q.z-a.start.z)
  h.rotation.order='YXZ'
  h.rotation.y=a.yaw+u*Math.atan2(sin(turn-a.yaw),cos(turn-a.yaw))
  const reach=a.rest?0:Math.min(u,smooth((a.duration-a.t)/.26))
  if(a.rest){
   const offset=sleep?.231:sit?.04:0
   const target=new T.Vector3(q.x+sin(q.a)*offset,sleep?.334:k===24?.088:-.101,q.z+cos(q.a)*offset)
   h.position.lerpVectors(a.start,target,u);h.position.y+=sin(PI*u)*.077
   h.rotation.x=sleep?-PI/2*u:0
   s.energy=Math.min(100,s.energy+u*dt*(sleep?13:k===24?7:4))
  }
  walker.animate({phase:0,stride:0,pace:0,clock:t,load:0,bend:reach*(k===26?.18:k===10?.25:.63),reach,stroke:reach*sin(t*(k===19?10:5)),raise:0,stepOff:0,working:true,sit:sit?u:0,sleep:sleep?u:0})
  if(k===26){
   book.visible=true;book.position.copy(h.position);book.position.y+=.289;book.rotation.y=turn
   book.translateZ(.109);book.scale.setScalar(reach*.78)
  }
  if(k===19){
   spoon.visible=true
   spoon.position.set(q.x+.057*sin(t*6),q.h+.091,q.z+.057*cos(t*6))
   spoon.rotation.set(-.93,turn,0,'YXZ')
  }
  if(k===25){radio.visible=true;radio.position.set(q.x,.455,q.z);radio.scale.setScalar(.61+(a.t*2)%1)}
  if(!a.rest&&a.t>=a.duration){resolve(k);finish(walker)}
  return true
 }
 function update(dt,walking,cooking){
  const s=state()
  if(!placed.has(18))s.fire=0
  s.fire=Math.max(0,s.fire-dt);s.meal=Math.max(0,s.meal-dt)
  burners.visible=s.fire>0||cooking
  if(burners.visible){
   const p=slots().get(18)
   burners.position.set(p.x,.244,p.z);burners.rotation.y=p.a
  }
  const shade=placed.get(10)
  if(shade&&shade.userData.on!==s.lamp){
   shade.userData.on=s.lamp
   shade.traverse(m=>{if(m.material===lit||m.material===lampOff)m.material=s.lamp?lit:lampOff})
  }
  if(walking){stats();notice-=dt;if(notice<=0)$('lifeNote').hidden=true}
 }
 function catAt(t){
  const a=act
  if(!cat.visible||!a?.rest)return
  const bed=placed.get(6).position
  const u=smooth(a.blend)
  const size=.74-u*.37
  cat.scale.setScalar(size)
  const x=a.k===9?.087:.118,z=a.k===9?.105:.017
  cat.position.set(T.MathUtils.lerp(bed.x,a.q.x+x*cos(a.q.a)+z*sin(a.q.a),u),.059+sin(PI*u)*.52+u*(a.k===9?.196:a.k===24?.178:-.043),T.MathUtils.lerp(bed.z,a.q.z-x*sin(a.q.a)+z*cos(a.q.a),u))
  cat.rotation.y=a.q.a+.06*sin(t)
 }
 return {suppliesState:journey,use,cycle,animate,finish,update,updateTargets,catAt,refill,road,hints,state,
  gainDistance(d){journey.energy=Math.max(0,journey.energy-d*.24)},
  supplies(food=1){journey.food+=food;journey.fuel++},
  get using(){return act?.k},get target(){return targets[index]},get rested(){return journey.energy>=70},get active(){return !!act}}
}

// Walk the current floor plan. Only the activity and its timer persist across loads.
function cabinRoutine(room,layout,life,shop){
 const crew=shop.crew
 const manual=group(room)
 for(const side of [-1,1]){
  const page=group(manual,side*.046,0,0)
  page.rotation.z=side*.31
  box(page,0,0,0,.091,.014,.131,linen)
  for(let i=-2;i<=2;i++)box(page,0,.009,i*.02,.058,.002,.005,iron)
 }
 manual.visible=false
 const snack=group(room)
 cyl(snack,0,0,0,.047,.065,berry)
 cyl(snack,0,.035,0,.05,.01,linen)
 cyl(snack,0,.043,0,.042,.005,oak)
 snack.visible=false
 const actions=[
  [19,'吃点东西',6],[24,'窝在沙发里',9],[9,'睡觉',12],[26,'翻修车手册',7]
 ]
 const ladle=group(room)
 cyl(ladle,0,0,0,.008,.24,oak)
 mesh(ladle,houseOrb,0,-.124,0,.031,.023,.031,iron)
 ladle.visible=false
 let blocked=false
 let planChanged=false,priorUse=false
 let path=[],target,anchor,phase=0,clock=0,activity='',occupied=null,home=false
 const gap=(x,z,q)=>{
  const dx=x-q.x,dz=z-q.z
  return Math.hypot(Math.max(0,Math.abs(dx*cos(q.a)-dz*sin(q.a))-q.w),
   Math.max(0,Math.abs(dx*sin(q.a)+dz*cos(q.a))-q.d))
 }
 function clear(x,z){
  for(const [k,q] of layout)if(k!==11&&gap(x,z,q)<.103)return false
  return true
 }
 function route(p,q){
  const queue=[{x:p.x,z:p.z}],seen=new Set()
  let best,score=Infinity
  for(let i=0;i<queue.length;i++){
   const n=queue[i],d=gap(n.x,n.z,q)
   if(d<.213){
    const offset=(n.x-q.x)*sin(q.a)+(n.z-q.z)*cos(q.a)
    const cost=Math.hypot(n.x-q.x,n.z-q.z)-offset*.29
    if(cost<score){score=cost;best=n}
   }
   for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){
    const a=Math.round(n.x*12)+dx,b=Math.round(n.z*12)+dz,id=a*40+b
    if(Math.abs(a)>10||Math.abs(b)>15||seen.has(id))continue
    seen.add(id)
    if(clear(a/12,b/12))queue.push({x:a/12,z:b/12,prev:n})
   }
  }
  if(!best)return null
  const points=[]
  while(best.prev){points.unshift(best);best=best.prev}
  return points
 }
 function reset(){
  target=anchor=null;path=[];occupied=null;manual.visible=snack.visible=false
 }
 function tick(dt,demo,hour){
  clock+=dt
  ladle.visible=false;blocked=false
  if(!crew.joined||crew.order){
   if(home){reset();home=false}
   return
  }
  const npc=shop.resident(),h=npc.hero,p=h.position
  if(!home){
   room.add(h);p.set(-.146,.038,1.07);h.rotation.set(0,PI,0,'YXZ')
   home=true
  }
  h.visible=!demo
  manual.visible=false
  if(demo){snack.visible=false;return}
  const cooking=crew.soup===1
  const sleeping=!cooking&&(hour>=22||hour<6)&&layout.has(9)&&life.using!==9
  const reading=!cooking&&hour>=18&&hour<22&&layout.has(24)&&layout.has(26)&&life.using!==24
  const [k,label,duration]=cooking?[19,'在煮热汤',7]:sleeping?[9,'睡觉',3600]:reading?[24,'看修车手册',3600]:actions[crew.routine===2?3:crew.routine]
  const q=layout.get(k)
  const inUse=life.using===k
  if(target!==q||priorUse!==inUse||planChanged){
   priorUse=inUse;planChanged=false
   if(anchor)p.copy(anchor)
   reset();target=q
   if(!clear(p.x,p.z))p.set(0,.038,1.246)
   if(q&&life.using!==k)path=route(p,q)
  }
  snack.visible=false
  const available=!!q&&path!==null&&life.using!==k
  blocked=cooking&&(!available||!layout.has(18)||life.using===18)
  const moving=!blocked&&available&&path.length>0
  let tilt=0,sit=0,sleep=0,reach=0
  if(blocked){
   activity='等厨房腾空'
   occupied=null
  }else if(moving){
   const n=path[0],dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz)
   const f=Math.min(1,dt*.59/(d||1))
   p.x+=dx*f;p.z+=dz*f;phase+=d*f*21
   const a=Math.atan2(dx,dz)-h.rotation.y
   h.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-17*dt))
   if(d<.014)path.shift()
   activity='去'+types[k]+'旁'
  }else{
   if(!anchor)anchor=p.clone()
   const limit=available?duration:k===19?5:2.6
   crew.elapsed=Math.min(available&&(reading||sleeping)?2:limit,crew.elapsed+dt)
   const u=smooth(Math.min(crew.elapsed,limit-crew.elapsed)/.62)
   activity=available?label:k===19?'吃随身干粮':k===9?'站着打盹':'伸个懒腰'
   if(available){
    occupied=k
    const a=(k===9||k===24?q.a:Math.atan2(q.x-p.x,q.z-p.z))-h.rotation.y
    h.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-11*dt))
    if(k===9||k===24){
     const off=k===9?.238:.04
     p.lerpVectors(anchor,new T.Vector3(q.x+sin(q.a)*off,k===9?.334:.088,q.z+cos(q.a)*off),u)
     p.y+=.076*sin(PI*u)
     if(k===9)sleep=u
     else sit=u
    }
   }else tilt=.15*u
   if(cooking){
    life.suppliesState.meal=1
    ladle.visible=true
    ladle.position.set(q.x+.05*sin(clock*6),q.h+.08,q.z+.05*cos(clock*6))
    ladle.rotation.set(-.8,h.rotation.y,0,'YXZ')
    tilt=.51;reach=.94
   }else if(k===19){
    const bite=.5+.5*sin(clock*4)
    snack.visible=true;snack.position.copy(p);snack.position.y+=.284+.063*bite
    snack.rotation.y=h.rotation.y;snack.translateZ(.123)
    reach=.84;tilt=.17*bite
   }else if((k===26||reading)&&available){
    reach=u*.71
    manual.visible=true;manual.position.copy(p);manual.position.y+=reading?.19:.29
    manual.rotation.set(-.48,h.rotation.y,0,'YXZ')
    manual.translateZ(.132);manual.scale.setScalar(u)
   }
   if(crew.elapsed>=limit){
    if(cooking){crew.soup=2;say('阿岚 · 汤好啦，来生活车厢吃饭！',4)}
    crew.elapsed=0;crew.routine=crew.routine===1?3:(crew.routine+1)%actions.length
    reset()
    if(cooking)tripSave.write()
   }
  }
  h.rotation.x=-PI/2*sleep
  npc.badge.visible=sleep<.22
  npc.animate({phase,stride:+moving,pace:moving?3:0,clock,load:0,bend:tilt,reach,stroke:reach*sin(clock*4),raise:0,stepOff:0,working:true,sit,sleep})
 }
 return {tick,get blocked(){return blocked},replan(){planChanged=true},get activity(){return activity},get occupied(){return occupied}}
}

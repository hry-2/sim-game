'use strict'
// The body is independent of the drawbar, so all three trailers use the same coupling geometry.
const farmCrops={
 veg:{name:'叶菜',period:1440,yield:2,tint:0x8ebc3b,nutrition:18,use:'可以冷拌，赶饭点用'},
 potato:{name:'土豆',period:2880,yield:2,tint:0xe0a561,nutrition:21,needsHeat:true,use:'煮熟后更容易做出多份'},
 soy:{name:'黄豆',period:4320,yield:2,tint:0xc99852,nutrition:32,needsHeat:true,use:'煮熟后每份恢复更多体力'},
 tomato:{name:'番茄',period:2880,yield:3,tint:0xd75137,nutrition:18,use:'冷拌时提升每份体力'},
 mushroom:{name:'蘑菇',period:2880,yield:2,tint:0xa889a1,nutrition:24,needsHeat:true,use:'煮熟后提高热菜品质'},
 corn:{name:'玉米',period:4320,yield:3,tint:0xf2cb55,nutrition:24,needsHeat:true,use:'热菜多出一份，适合给多人做饭'},
 chili:{name:'辣椒',period:5760,yield:2,tint:0xb7282e,nutrition:0,seasoning:true,use:'搭配主料调味，提高体力恢复'}
}
function farmTimeText(minutes){
 const rounded=Math.max(0,Math.ceil(minutes))
 const days=Math.floor(rounded/1440),hours=Math.floor(rounded%1440/60),mins=rounded%60
 return [days?days+' 天':'',hours?hours+' 小时':'',mins?mins+' 分钟':''].filter(Boolean).join(' ')||'即将成熟'
}
function outfitTrailer(stop){
 const p=stop.p=model(5),body=group(p)
 const ocean=patina(0x285887),leaf=patina(0x39815d),armor=patina(0x484c42)
 stop.wheels=p.children.filter(m=>m.name==='trailerWheel')
 p.visible=false;scene.add(p);contact(p,4.3)
 box(body,0,.73,1.705,.124,.135,.46,steel)
 cyl(body,0,.83,1.89,.103,.122,brass)
 if(stop.module==='blank'){
  box(body,0,1.16,0,2.02,.12,2.98,graphite)
  for(const x of [-1,1])box(body,x,1.255,0,.073,.17,2.98,alloy)
  for(let j=0;j<6;j++)box(body,0,1.235,-1.2+j*.48,1.82,.03,.055,steel)
  badge(body,'底盘',.82,.28,0,1.44,1.51,0)
 }else if(stop.module==='cargo'){
  rolledPanel(body,0,1.11,0,2.065,1.48,2.988,.06,ocean)
  for(const side of [-1,1]){
   box(body,side*.493,1.86,1.535,.937,1.29,.086,steel)
   box(body,side*.487,1.86,1.589,.839,1.185,.043,ocean)
   for(const x of [.212,.763]){
    cyl(body,x*side,1.86,1.633,.035,1.26,alloy)
    box(body,x*side,1.661,1.688,.131,.095,.058,brass)
   }
   for(let i=-6;i<=6;i++)box(body,side*1.066,1.85,i*.211,.065,1.348,.112,ocean)
   for(const z of [-1.43,1.43])box(body,side*1.042,1.871,z,.098,1.56,.11,paint)
   for(const y of [1.196,2.546])box(body,side*1.077,y,0,.082,.091,2.99,iron)
   badge(body,'CARGO',1.236,.362,side*1.108,1.904,0,side*PI/2)
  }
  for(let i=-4;i<=4;i++)box(body,i*.223,2.607,0,.158,.062,2.93,ocean)
  for(const [x,z,w,h,l,tint] of [[-.4,-.643,.91,.553,1.15,oak],[.498,-.65,.721,.384,1.116,0xc29251], [0,.69,1.676,.425,1.072,oak]]){
   box(body,x,2.648+h/2,z,w,h,l,tint)
   for(const d of [-1,1]){
    box(body,x,2.662+h,z+d*l*.415,w+.043,.063,.09,linen)
    box(body,x+d*w*.437,2.662+h,z,.082,.067,l,linen)
   }
   beam(body,[x-w*.37,2.697+h,z-l*.37],[x+w*.37,2.697+h,z+l*.37],.062,linen)
  }
  for(const z of [-.665,.684]){
   box(body,0,3.28,z,1.885,.056,.13,paint)
   for(const d of [-1,1]){
    beam(body,[d*.94,3.28,z],[d*1.115,2.592,z],.102,paint)
    box(body,d*1.116,1.847,z,.048,1.48,.121,paint)
    box(body,d*1.147,1.476,z,.063,.19,.182,iron)
   }
  }
 }else if(stop.module==='sorter'){
  box(body,0,1.29,0,2.12,.19,3.05,steel)
  for(const x of [-1.02,1.02]){
   box(body,x,1.54,0,.085,.33,3.03,paint)
   for(const z of [-1.36,1.36])box(body,x,1.94,z,.105,1.18,.105,steel)
   badge(body,'分拣',.8,.29,x*1.06,1.71,.79,Math.sign(x)*PI/2)
  }
  box(body,0,2.5,0,2.16,.121,3.06,petrol)
  box(body,0,1.53,-.56,1.42,.46,1.02,iron)
  const rollers=stop.rollers=[]
  for(const z of [-.79,-.34])rollers.push(cyl(p,0,1.91,z,.25,1.25,steel,'x'))
  for(const z of [.41,.98]){
   box(body,0,1.45,z,1.32,.24,.43,oak)
   box(body,0,1.58,z,1.39,.064,.49,alloy)
  }
 }else if(stop.module==='farm'){
  const plants=stop.cropPlants=group(body,0,1.51,0)
  const blooms=stop.cropBlooms=[]
  stop.cropColors=Object.fromEntries(Object.entries(farmCrops).map(([key,crop])=>[key,new T.MeshStandardMaterial({color:crop.tint,roughness:.8})]))
  const glasshouse=new T.MeshStandardMaterial({color:0x8dd5bf,opacity:.2,transparent:true,depthWrite:false,roughness:.2})
  box(body,0,1.186,0,2.053,.18,3.006,leaf)
  for(const d of [-1,1]){
   box(body,d*1.021,1.81,0,.024,1.06,2.941,glasshouse)
   box(body,d*.52,2.542,0,1.12,.026,2.952,glasshouse).rotation.z=-d*.395
   for(const y of [1.364,2.32])box(body,d*1.037,y,0,.074,.062,3.005,cream)
   box(body,d*.523,1.367,-.24,.817,.254,2.318,oak)
   box(body,d*.523,1.497,-.24,.731,.03,2.252,0x553523)
   for(let i=0;i<6;i++){
    const x=d*.516,z=-1.163+i*.361
    cyl(plants,x,.186,z,.029,.453,leaf)
    for(let j=0;j<4;j++){
     const a=j*PI/2+i
     const m=mesh(plants,houseOrb,x+.13*sin(a),.187+.086*j,z+.13*cos(a),.133,.114,.238,(i+j)%2?0x649931:0x97ba38)
     m.rotation.set(-.36,a,0,'YXZ')
    }
    blooms.push(mesh(plants,houseOrb,x+d*.207,.261,z,.107,.107,.107,paint))
   }
   for(const z of [-1.467,-.51,.51,1.467]){
    box(body,d*1.026,1.814,z,.061,1.066,.063,leaf)
    beam(body,[d*1.049,2.331,z],[0,2.779,z],.064,cream)
   }
   box(body,0,1.819,d*1.468,2.028,1.077,.024,glasshouse)
   cyl(body,d*.561,1.685,1.217,.257,.818,blue)
   for(const y of [1.422,1.938])cyl(body,d*.561,y,1.217,.27,.061,alloy)
   cyl(body,d*.561,2.126,1.217,.125,.09,steel)
  }
  box(body,0,2.779,0,.102,.088,3.06,leaf)
  badge(body,'FARM',.89,.222,0,2.343,1.518,0)
 }else{
  rolledPanel(body,0,1.082,0,2.138,.884,3.047,.155,armor)
  for(const d of [-1,1]){
   for(const z of [-1.02,0,1.02]){
    box(body,d*1.078,1.546,z,.158,.723,.927,graphite).rotation.z=d*.19
    box(body,d*1.169,1.553,z,.094,.618,.792,armor).rotation.z=d*.19
    for(const j of [-1,1])cyl(body,d*1.243,1.401,z+j*.297,.046,.043,alloy,'x')
   }
   box(body,d*.828,1.996,0,.124,.052,2.777,scarlet)
   box(body,d*.53,1.55,1.539,.914,.55,.099,steel)
   box(body,d*.53,1.607,1.601,.579,.088,.048,scarlet)
  }
  cyl(body,0,2.031,0,.856,.158,iron)
  cyl(body,0,2.141,0,.727,.081,scarlet)
  const turret=stop.turret=group(p,0,2.208,0)
  cyl(turret,0,.065,0,.717,.169,graphite)
  rolledPanel(turret,0,.129,0,1.321,.548,1.16,.171,armor)
  cyl(turret,0,.74,.125,.353,.098,steel)
  for(const d of [-1,1]){
   box(turret,d*.631,.393,0,.25,.447,1.043,graphite)
   box(turret,d*.699,.633,0,.115,.065,.83,scarlet)
   cyl(turret,d*.314,.413,-1.014,.107,1.197,graphite,'z')
   for(const z of [-.61,-.811,-1.524])cyl(turret,d*.314,.413,z,.143,.153,steel,'z')
   cyl(turret,d*.314,.413,-1.704,.155,.24,iron,'z')
   cyl(turret,d*.314,.413,-1.65,.161,.077,scarlet,'z')
  }
  box(turret,0,.492,-.59,.206,.138,.048,amberLamp)
  stop.flash=mesh(turret,houseOrb,0,.413,-1.9,.151,.151,.278,amberLamp)
  stop.trace=box(scene,0,0,0,.041,.041,1,amberLamp)
  stop.trace.visible=stop.flash.visible=false
  batchParts(turret)
 }
 batchParts(body)
}

function createFleet(stops){
 const train=[],link=drawbar+workshop.rear
 const anchor=()=>workshop.attached?workshop.stop.p:wagon.visible?wagon:rig
 const count=()=>Number(wagon.visible)+Number(workshop.attached)+train.length
 const length=()=>count()?hitchSpan+(count()-1)*link:0
 const has=id=>train.some(t=>t.module===id)
 const cargoCount=()=>train.filter(t=>t.module==="cargo").length
 let seeds={},farmClock=null,reload=0,flash=0,barrel=1,homeX=3.45
 const point=new T.Vector3(),end=new T.Vector3()
 const panel=document.createElement('dialog')
 panel.id='fleetPanel'
 document.body.append(panel)
 for(const t of stops){
  outfitTrailer(t)
  t.center=new T.Vector3()
  t.pivot=new T.Group()
 }
 const manufacturedCargo=[],builtFrames=[]
 let storedHome=false,storedPress=false
 let sorterTrailer=null
 const dorms=[],names=['小满','老周','阿禾','石头','小夏','阿远']
 let residents=0,workMeters=0,furthest=0
 const rooms=()=>train.filter(t=>t.dorm)
 const blanks=()=>train.filter(t=>t.module==='blank')
 const allFrames=()=>[...stops,...builtFrames]
 const oldTire=o=>o.k===1&&o.l===1&&!o.rare&&!o.broken
 let posts=[0,1],wounds={},meals={last:null,people:{}},chef={id:-1,job:null,note:''}
 const mealtimes=[420,720,1080]
 const mealNames=['早餐','午饭','晚饭']
 const mealFor=id=>meals.people[id]
 function mealClock(minutes=livingRoom.minutes){
  const day=Math.floor(minutes/1440),local=minutes-day*1440
  const previous=mealtimes.findLastIndex(time=>local>=time)
  const index=previous<0?2:previous
  const mealDay=previous<0?day-1:day
  return {slot:mealDay*3+index,index,elapsed:minutes-(mealDay*1440+mealtimes[index])}
 }
 function atMeal(minutes=livingRoom.minutes){
  return !!residents&&wagon.visible&&mealClock(minutes).elapsed<32
 }
 function chefWorking(id=chef.id){
  return id>=0&&chef.id===id&&!!chef.job
 }
 function chefWindow(minutes=livingRoom.minutes){
  const current=mealClock(minutes)
  if(current.elapsed<32)return {slot:current.slot,index:current.index,left:-current.elapsed}
  const slot=current.slot+1,index=(current.index+1)%3
  const day=Math.floor(slot/3),left=day*1440+mealtimes[index]-minutes
  return {slot,index,left}
 }
 function chefNeeded(window){
  const served=Object.values(meals.people).filter(m=>m.slot===window.slot&&m.quality!=='hungry').length
  return Math.max(0,residents-served-livingRoom.availableMeals(Math.max(0,window.left)))
 }
 function chefOnDuty(id,minutes=livingRoom.minutes){
  if(id<0||id!==chef.id||injury(id)||!wagon.visible)return false
  const window=chefWindow(minutes)
  return chefWorking(id)||window.left>0&&window.left<=35&&chefNeeded(window)>0&&livingRoom.kitchenReady
 }
 function chefPicker(){
  const label=document.createElement('label'),select=document.createElement('select')
  label.textContent='厨师'
  select.setAttribute('aria-label','分配厨师')
  select.add(new Option('暂不分配','-1'))
  for(let id=0;id<residents;id++)select.add(new Option(person(id),String(id)))
  select.value=String(chef.id)
  select.onchange=()=>{
   chef={id:Number(select.value),job:null,note:''}
   tripSave.write(true)
  }
  label.append(select)
  return label
 }
 function chefVisit(id,minutes){
  if(!chefOnDuty(id,minutes)||!chefWorking(id))return null
  const t=11+Math.min(10,(5-chef.job.left)*2.6)
  return {id,name:person(id),place:'主车厢',chef:true,t,clock:minutes/2,working:t>=14,meal:false,boost:0}
 }
 function prepareMeals(dt,minutes,away){
  if(!wagon.visible||chef.id<0||chef.id>=residents){chef.note='';return}
  const window=chefWindow(minutes),needed=chefNeeded(window)
  const announce=note=>{
   if(chef.note===note)return
   chef.note=note
   if(note&&/缺|需要/.test(note))say(person(chef.id)+' · '+note,4)
  }
  if(!chef.job&&(!needed||window.left>35)){announce(!needed&&window.left<=35?mealNames[window.index]+'已备齐':'');return}
  if(injury(chef.id)){announce('厨师受伤 · 可换人');return}
  if(away?.(chef.id)){announce('厨师回车中');return}
  if(!livingRoom.kitchenReady){announce('缺汤锅 · 先布置厨房');return}
  if(livingRoom.kitchenInUse){announce('等灶台空出来');return}
  if(!chef.job){
   const draft=livingRoom.planResidentMeal(needed)
   if(!draft.dish){announce(mealNames[window.index]+'缺 '+needed+' 份 · '+draft.missing);return}
   chef.job={dish:draft.dish,left:5,slot:window.slot}
   announce('准备'+mealNames[window.index]);tripSave.write(true)
   return
  }
  chef.job.left=Math.max(0,chef.job.left-dt*workRate(chef.id))
  if(chef.job.left)return
  const dish=chef.job.dish
  chef.job=null
  if(livingRoom.finishResidentMeal(dish)){
   announce(dish.servings+' 份已备好')
   journey.missions.mark('chefMeal')
  }else announce('食材变动 · 重新检查')
  tripSave.write(true)
 }
 const chefAlert=()=>/缺|受伤/.test(chef.note)?chef.note:''
 const chefStatus=()=>chef.id<0?'未分配厨师':person(chef.id)+(chef.note?' · '+chef.note:' · 等备餐')
 function mealOffset(id,slot){
  return Math.min(21,((id-(slot%residents)+residents)%residents)*3)
 }
 function workRate(id){
  const base=tired[id] ? .72 : 1
  const quality=mealFor(id)?.quality
  return base*(quality==='hungry' ? .6 : quality==='普通' ? .9 : quality==='丰盛' ? 1.15 : 1)
 }
 function mealStatus(id){
  const quality=mealFor(id)?.quality
  return quality==='hungry'?'没吃饱 · 工作变慢':quality?quality+'餐 · 工作 '+Math.round(workRate(id)*100)+'%':''
 }
 function mealVisit(id,minutes){
  if(!atMeal(minutes)||id==null||injury(id)||chefWorking(id))return null
  const meal=mealClock(minutes),elapsed=meal.elapsed-mealOffset(id,meal.slot)
  if(elapsed<0)return null
  const served=mealFor(id),fed=served?.slot===meal.slot&&served.quality!=='hungry'
  const sinceMeal=meal.elapsed-(served?.at??mealOffset(id,meal.slot)+3)
  if(fed&&sinceMeal>9)return null
  const t=elapsed<3?11+elapsed:!fed?17:sinceMeal<=5?17:24+(sinceMeal-5)*.7
  return {id,name:person(id),place:'主车厢',t,clock:minutes/2,meal:true,
   working:fed&&sinceMeal<=5,waiting:!fed,boost:0}
 }
 function mealTick(minutes,away){
  if(!residents||!wagon.visible)return
  const {slot,elapsed}=mealClock(minutes)
  const open=elapsed<32
  let changed=false
  if(meals.last==null){
   meals.last=open?slot-1:slot
   changed=true
  }
  if(!open){
   if(meals.last<slot){
    for(let id=0;id<residents;id++){
     if(mealFor(id)?.slot!==slot)meals.people[id]={slot,quality:'hungry'}
    }
    meals.last=slot
    changed=true
   }
  }else if(meals.last<slot){
   for(let rank=0;rank<residents;rank++){
    const id=(rank+slot%residents+residents)%residents
    if(elapsed<mealOffset(id,slot)+3||away?.(id)||chefWorking(id))continue
    const served=mealFor(id)
    if(served?.slot===slot&&served.quality!=='hungry')continue
    const portion=livingRoom.serveMeal()
    if(portion){
     const quality=foodQuality(portion.gain).label
     meals.people[id]={slot,quality,name:portion.name,at:elapsed}
     journey.missions.mark('residentMeal');changed=true
    }else if(served?.slot!==slot){
     meals.people[id]={slot,quality:'hungry'}
     changed=true
    }
   }
  }
  if(changed)tripSave.write(true)
 }
 function mealSummary(minutes=livingRoom.minutes){
  if(!residents)return ''
  const {index,slot,elapsed}=mealClock(minutes)
  const open=elapsed<32
  const served=open?Object.values(meals.people).filter(m=>m.slot===slot&&m.quality!=='hungry').length:0
  const portions=livingRoom.availableMeals(Math.max(0,chefWindow(minutes).left))
  const short=Math.max(0,residents-served-portions)
  return (open?mealNames[index]+'已吃 '+served+'/'+residents:mealNames[(index+1)%3]+'剩餐 '+portions+'/'+residents)+(short?' · 缺 '+short+' 份':' · 够吃')
 }
 const injury=id=>wounds[id]
 function wound(id){
  wounds[id]={left:factoryGear.amount("clinic")?20:45,treated:false}
  tripSave.write(true)
 }
 function recover(dt,away){
  for(const key in wounds){
   const id=Number(key),w=wounds[key]
   if(away?.(id))continue
   if(!w.admitted){w.admitted=true;factoryGear.learn('injury')}
   if(!w.treated&&w.left>6){
    const stock=tripSave.supplies.goods,i=stock.indexOf('meds')
    if(i>=0){
     stock.splice(i,1);w.left=factoryGear.amount("clinic")?3:6;w.treated=true
     say(person(id)+' 治疗中 · 急救包 −1')
     tripSave.write(true)
    }else if(!w.resting){
     w.resting=true;say(person(id)+' 休养 '+Math.ceil(w.left)+' 秒 · 装车急救包可加快')
    }
   }
   w.left-=dt
   if(w.left<=0){
    delete wounds[key];say(person(id)+' 已康复')
    journey.missions.mark('fieldCured');tripSave.write(true)
   }
  }
 }
 const status=id=>injury(id)?(injury(id).treated?'治疗':'休养')+Math.ceil(injury(id).left)+'秒':''

 function fieldTeam(){
  return posts.map(id=>id>=0&&id<residents?{id,name:person(id),tired:!!tired[id],rate:workRate(id)}:null)
 }
 let spare=0,assigned=[],tired=[],lastRest=-1,partial=0
 const person=id=>names[id]||'拾荒员 '+(id+1)
 function slotsFor(t){
  const beds=[]
  for(const j of [0,5,...Array.from({length:Math.max(0,(t.layout?.length||0)-11)},(_,i)=>i+11)]){
   const count=t.layout?.[j]?.[3]??(j<11?1:0)
   for(let level=0;level<count;level++){
    const n=j===0?1:j===5?2:j-8
    beds.push({key:(t.frameKey||t.module)+'-'+j+'-'+level,j,level,label:n+'床'+(count===2?level?'上铺':'下铺':'')})
   }
  }
  return beds
 }
 function cabins(){
  const list=rooms().map((t,index)=>({name:t.name,index,layout:t.layout,save(data){t.layout=this.layout=data},beds:slotsFor(t),ids:[],people:[],places:[],tired}))
  const free=new Map()
  if(factoryGear.amount('clinic')){
   const infirmary=list.find(c=>c.beds.length)
   if(infirmary){infirmary.medicalBed=infirmary.beds.shift()}
  }
  for(const c of list)for(const b of c.beds)free.set(b.key,{c,b})
  assigned.length=residents
  const picks=[]
  for(let id=0;id<residents;id++){
   picks[id]=free.get(assigned[id]);free.delete(assigned[id])
  }
  for(let id=0;id<residents&&list.length;id++){
   const {c,b}=picks[id]||free.values().next().value||{c:list[id%list.length]}
   assigned[id]=b?.key||null
   if(b){free.delete(b.key);b.id=id}
   c.ids.push(id);c.people.push(person(id));c.places.push(b)
  }
  return list
 }
 function rest(minutes){
  const day=Math.floor((minutes-360)/1440)
  if(day===lastRest)return
  if(day>lastRest&&lastRest>=0){
   cabins()
   tired=assigned.map(key=>!key)
  }
  lastRest=day
 }
 function changeBed(cost){
  if(cost>0){
   if(spare)spare--
   else if(!factoryGear.useBed()&&!livingRoom.takeStoredBed()){
    if(metal<3)return false
    metal-=3
   }
  }else spare-=cost
  return true
 }
 const tire=()=>bag.find(oldTire)
 function newDorm(frame=null){
  const id=frame?rooms().length+2:dorms.length+2,p=model(5),house=camperTemplate.clone()
  house.visible=true;house.position.y=1.85;p.add(house)
  const t=frame||{module:'home'+id,center:new T.Vector3(),pivot:new T.Group()}
  Object.assign(t,{p,dorm:true,name:'生活 '+id+' 号',wheels:p.children.filter(m=>m.name==='trailerWheel')})
  box(p,0,.73,1.705,.124,.135,.46,steel)
  cyl(p,0,.83,1.89,.103,.122,brass)
  const stripe=patina(id%2?0xaa5434:0x366995)
  for(const d of [-1,1]){
   box(p,d*1.115,1.98,0,.04,.19,2.98,stripe)
   for(let i=0;i<id;i++)box(p,d*1.142,1.98,.98-i*.13,.021,.14,.068,brass)
  }
  contact(p,4.3);if(!frame)dorms.push(t)
  return t
 }
 function housing(parent,redraw){
  if(!wagon.visible)return
  const section=document.createElement('section'),list=rooms(),food=livingRoom.supplies.food+(livingRoom.supplies.pantry?.veg||0)
  section.className='housing'
  parent.append(section)
  const text=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;section.append(el);return el}
  const action=(label,disabled,fn)=>{
   const b=text('button',label);b.disabled=disabled
   b.onclick=()=>{if(!b.isConnected||b.disabled)return;fn();tripSave.write(true);redraw()}
  }
  const alan=Number(livingRoom.crew.joined)
  const roster=cabins(),capacity=roster.reduce((n,c)=>n+c.beds.length,0)
  text('h2','居民 '+(alan+residents)+' 人 · 可招募 '+Math.max(0,capacity-residents)+' 人')
  text('p','生活 1 号　'+(alan?(livingRoom.placed(9)?'阿岚':'阿岚 · 缺床'):livingRoom.placed(9)?'阿岚预留 1 床':'工厂招募阿岚时安床'))
  for(const info of roster){
   const label=info.name+'　'+info.people.length+' 人 / '+info.beds.length+' 床位'
   if(parent!==panel){text('p',label);continue}
   const visit=text('button',label+'　进入 ›')
   visit.className='visit'
   visit.onclick=()=>{panel.close();livingRoom.visit(info)}
  }
  if(residents&&parent===panel){
   const team=text('details','')
   team.className='fieldTeam'
   const title=document.createElement('summary')
   title.textContent=fieldTeam().map((p,i)=>(i?'护卫 ':'拾荒 ')+(p?.name||'未派')+status(p?.id)).join('　')
   team.append(title)
   for(const [index,label] of ['拾荒员','护卫'].entries()){
    const row=document.createElement('label'),select=document.createElement('select')
    row.textContent=label
    select.add(new Option('不出勤','-1'))
    for(let id=0;id<residents;id++)select.add(new Option(person(id)+status(id),String(id)))
    select.value=String(fieldTeam()[index]?.id??-1)
    select.onchange=()=>{
     const id=Number(select.value)
     if(id>=0&&posts[1-index]===id)posts[1-index]=posts[index]
     posts[index]=id;tripSave.write(true);redraw()
     parent.querySelector('.fieldTeam').open=true
    }
    row.append(select);team.append(row)
   }
   const desc=document.createElement('small')
   desc.textContent=Object.keys(wounds).length?(factoryGear.amount('clinic')?'医护床 · 无药 20 秒，有药 3 秒':'无药 45 秒，有药 6 秒'):'白天停车出勤 · 开车自动归队'
   team.append(desc)
  }
  if(residents){
   const details=text('details','')
   const summary=document.createElement('summary')
   summary.textContent='分配床位'+(assigned.includes(null)?' · '+assigned.filter(x=>!x).length+' 人打地铺':'')
   details.append(summary)
   if(assigned.includes(null)||tired.some(Boolean))text('small','打地铺后次日拾荒和帮工效率减半')
   for(let id=0;id<residents;id++){
    const row=document.createElement('label'),select=document.createElement('select')
    row.textContent=person(id)+(tired[id]?' · 疲劳':'')
    if(!assigned[id])select.add(new Option('打地铺',''))
    for(const c of roster)for(const b of c.beds)select.add(new Option((c.index+2)+' 号 · '+b.label+(b.id!=null&&b.id!==id?' · 换'+person(b.id):''),b.key))
    select.value=assigned[id]||''
    select.onchange=()=>{
     const other=assigned.indexOf(select.value)
     if(other>=0)assigned[other]=assigned[id]
     assigned[id]=select.value
     if(select.value)journey.missions.mark('assignBed')
     tripSave.write(true);redraw()
     parent.querySelector('.housing details:not(.fieldTeam)').open=true
    }
    row.append(select);details.append(row)
   }
  }
  if(list.length){
   text('small','拾荒员每人每 60 米带回 1 废钢'+(residents?' · 还差 '+Math.ceil(60-workMeters)+' 米':''))
   if(residents>=capacity)text('small','宿舍 → 布置 → 加床或加上铺')
   if(residents<capacity)action('招募'+person(residents)+' · 口粮 2 / 有 '+food,food<2,()=>{
    const supplies=livingRoom.supplies
    if(supplies.food+(supplies.pantry?.veg||0)<2)return
    const staples=Math.min(2,supplies.food)
    supplies.food-=staples
    if(staples<2)livingRoom.takeIngredient('veg',2-staples)
    residents++;furthest=Math.max(furthest,travel)
    journey.missions.mark('settle')
   })
  }
  if(residents){
   section.append(chefPicker())
   text('small',chefStatus())
   text("small",mealSummary())
   for(let id=0;id<residents;id++)if(mealStatus(id))text("small",person(id)+" · "+mealStatus(id))
   const leave=text('button','让'+person(residents-1)+'离队')
   leave.className='leave'
   leave.onclick=()=>{
    if(!leave.dataset.confirm){
     leave.dataset.confirm='1';leave.textContent='确认离队 · 不退食材';return
    }
    if(!leave.isConnected||!residents)return
    residents--;if(chef.id===residents)chef={id:-1,job:null,note:''};delete meals.people[residents];tired.length=residents;assigned.length=residents;if(!residents)workMeters=0
    tripSave.write(true);redraw()
   }
  }
  const parked=[...dorms,...builtFrames].find(t=>t.dorm&&!t.attached)
  if(parked)action('挂回'+parked.name,false,()=>{attach(parked,0);update(0)})
 }
 function tailPin(yaw){
  let x=rearPin*sin(yaw),z=rearPin*cos(yaw),angle=yaw
  const add=a=>{angle+=a;x+=link*sin(angle);z+=link*cos(angle)}
  if(wagon.visible)add(towPivot.rotation.y)
  if(workshop.attached)add(workshop.pivot.rotation.y)
  for(const t of train)add(t.pivot.rotation.y)
  return {x,z,angle}
 }
 function attach(t,angle){
  const parent=train.at(-1)?.p||anchor()
  t.pivot.position.set(0,0,parent===rig?rearPin:workshop.rear)
  t.pivot.rotation.y=angle
  parent.add(t.pivot);t.pivot.add(t.p)
  t.p.position.set(0,0,drawbar);t.p.visible=t.attached=true
  train.push(t)
  view.tail=length()
 }
 const modules={
  home:{name:'主生活车厢',tip:'解锁厨房和家具空间',cost:0},
  dorm:{name:'居民宿舍',tip:'增加 2 张床',cost:6},
  press:{name:'工厂车厢',tip:'加工零件、压胎和造底盘',cost:6},
  cargo:{name:'仓储车厢',tip:'仓库 +10 格',cost:4},
  farm:{name:'农业车厢',tip:'自己选种 · 产物送进厨房',cost:6},
  sorter:{name:'分拣车厢',tip:'旧胎分拣并送去压胎',cost:6},
  gun:{name:'战斗车厢',tip:'自动防御 · 13 米',cost:10}
 }
 function configureFrame(t,role){
  const p=t.p,next=train[train.indexOf(t)+1]
  const child=p&&next?.pivot.parent===p?next.pivot:null
  const parent=p?.parent
  const position=p?.position.clone(),rotation=p?.rotation.clone()
  t.module=role;t.dorm=false
  if(role==='dorm')newDorm(t)
  else outfitTrailer(t)
  t.name=role==='blank'?'空车厢':modules[role]?.name||t.name
  t.tip=modules[role]?.tip||'挂接后选择用途'
  if(parent){parent.add(t.p);t.p.position.copy(position);t.p.rotation.copy(rotation)}
  if(child)t.p.add(child)
  if(t.attached)t.p.visible=true
  p?.removeFromParent()
  if(role==='sorter')sorterTrailer=t
 }
 function relink(){
  const saved=train.map(t=>[t,t.pivot.rotation.y])
  train.length=0
  for(const [t,angle] of saved)attach(t,angle)
 }
 function moduleBlock(role){
  if(role==='home'&&(wagon.visible||storedHome))return '已有主生活车厢'
  if(role==='press'&&(!wagon.visible||workshop.attached||storedPress))
   return !wagon.visible?'先装主生活车厢':'已有工厂'
  if(role==='sorter'&&!workshop.attached)return '先装工厂'
  if(role==='sorter'&&sorterTrailer)return '已有分拣车厢'
  if(role==='gun'&&has('gun'))return '已有战斗车厢'
  if(metal<modules[role].cost)return '缺 '+(modules[role].cost-metal)+' 废钢'
  return ''
 }
 function convert(t,role){
  if(!t?.attached||t.module!=='blank'||!modules[role]||moduleBlock(role))return false
  metal-=modules[role].cost
  if(role==='home'||role==='press'){
   train.splice(train.indexOf(t),1)
   t.used=true;t.attached=false;t.pivot.removeFromParent();t.p.visible=false
   if(role==='home'){levels[5]=1;refresh()}
   else workshop.attach()
   relink()
  }else{
   configureFrame(t,role)
   if(role==='farm'){t.crop=null;t.farmGrowth=0;t.sown=false;t.keepSeed=false}
  }
  bag.forEach(stow);update(0);dirty=true
  journey.missions.mark('tow-'+role)
  if(role==='dorm')journey.missions.mark('dorm')
  tripSave.write(true)
  say(modules[role].name+'已改装')
  return true
 }
 function createFrame(index=builtFrames.length){
  if(builtFrames[index])return builtFrames[index]
  const t={frameKey:'builtFrame:'+index,center:new T.Vector3(),pivot:new T.Group(),builtFrame:true}
  builtFrames[index]=t
  configureFrame(t,'blank')
  return t
 }
 function buildFrame(){
  const parked=builtFrames.find(t=>!t.attached&&!t.used)
  if(!workshop.attached||!parked&&(metal<6||!tire()))return false
  if(!parked){metal-=6;consume(tire());bag.forEach(stow);selected=0;proficiency.gain('making',proficiency.makingXp(6))}
  attach(parked||createFrame(),0);update(0)
  journey.missions.mark('buildFrame')
  tripSave.write(true);say('空车厢已接上 · 在牵引菜单改造')
  return true
 }
 function frameMenu(parent,redraw){
  const blank=blanks()
  if(!blank.length&&!storedHome&&!storedPress)return
  const section=document.createElement('section')
  section.className='frameMenu'
  const title=document.createElement('b');title.textContent='车厢改造';section.append(title)
  const select=document.createElement('select');select.setAttribute('aria-label','选择空车厢')
  const list=document.createElement('div')
  if(blank.length){
   blank.forEach((t,i)=>select.add(new Option('空车厢 '+(i+1)+' · 车队第 '+(train.indexOf(t)+1+Number(wagon.visible)+Number(workshop.attached))+' 节',String(i))))
   section.append(select,list)
   const render=()=>{
    list.replaceChildren()
    for(const [role,info] of Object.entries(modules)){
     const row=document.createElement('article'),detail=document.createElement('div'),name=document.createElement('b'),tip=document.createElement('small'),button=document.createElement('button')
     const blocked=moduleBlock(role)
     name.textContent=info.name;tip.textContent=info.tip;detail.append(name,tip)
     button.textContent=blocked||(info.cost?'改造 · '+info.cost+' 废钢':'改造')
     button.disabled=!!blocked;button.onclick=()=>{if(convert(blank[Number(select.value)],role))redraw()}
     row.append(detail,button);list.append(row)
    }
   }
   select.onchange=render;render()
  }
  for(const [role,stored] of [['home',storedHome],['press',storedPress]]){
   if(!stored)continue
   const button=document.createElement('button');button.textContent='挂回'+modules[role].name
   button.disabled=role==='press'&&!wagon.visible
   button.onclick=()=>{
    if(role==='home'){storedHome=false;levels[5]=1;refresh()}
    else{storedPress=false;workshop.attach()}
    relink();bag.forEach(stow);tripSave.write(true);redraw()
   }
   section.append(button)
  }
  parent.append(section)
 }
 function cargoTrailer(index=manufacturedCargo.length){
  if(manufacturedCargo[index])return manufacturedCargo[index]
  const t={cargoIndex:index,module:'cargo',builtCargo:true,name:'仓储车厢 '+(index+1)+' 号',tip:'仓库 +10 格',center:new T.Vector3(),pivot:new T.Group()}
  outfitTrailer(t)
  manufacturedCargo[index]=t
  return t
 }
 function buildCargo(){
  if(!workshop.attached)return false
  const stored=manufacturedCargo.find(t=>!t.attached)
  attach(stored||cargoTrailer(),-tailPin(rig.rotation.y).angle)
  bag.forEach(stow)
  journey.missions.mark('tow-cargo')
  return true
 }
 function buildSorter(){
  if(sorterTrailer)return sorterTrailer
  sorterTrailer={module:'sorter',builtSorter:true,name:'分拣车厢',tip:'拆旧胎 · 材料送去压胎',center:new T.Vector3(),pivot:new T.Group()}
  outfitTrailer(sorterTrailer)
  return sorterTrailer
 }
 function connectSorter(){
  if(!workshop.attached||sorterTrailer?.attached)return false
  attach(buildSorter(),-tailPin(rig.rotation.y).angle)
  return true
 }
 function productionPath(){
  const index=train.indexOf(sorterTrailer)
  if(index<0||!workshop.attached)return []
  return [workshop.stop.p,...train.slice(0,index+1).map(t=>t.p)].reverse()
 }
 function update(dt){
  if(residents&&travel>furthest){
   workMeters+=travel-furthest;furthest=travel
   if(workMeters>=60){
    partial+=Math.floor(workMeters/60)*Array.from({length:residents},(_,id)=>workRate(id)).reduce((a,b)=>a+b,0)
    const gain=Math.floor(partial);partial-=gain
    workMeters%=60;metal+=gain;if(gain)say('拾荒员带回 '+gain+' 废钢')
   }
  }
  for(const t of new Set([...allFrames(),...dorms,...manufacturedCargo,...(sorterTrailer?[sorterTrailer]:[])])){
   if(t.used||t.builtFrame&&!t.attached)continue
   if((t.builtCargo||t.builtSorter)&&!t.attached)continue
   if(t.dorm&&!t.frameKey&&!t.attached)continue
   if(t.attached){
    if(run)for(const w of t.wheels)w.rotateY(dt*view.wheelSpeed/.43)
   }else{
    t.p.position.set(t.x-pos,0,travel-t.s)
    t.p.visible=Math.abs(travel-t.s)<34
   }
   if(t.cropPlants){
    const crop=farmCrops[t.crop]
    t.cropPlants.visible=!!crop&&!!t.sown
    if(crop){
     t.cropPlants.scale.y=.35+.65*Math.min(1,(t.farmGrowth||0)/crop.period)
     if(t.renderedCrop!==t.crop){
      const color=t.cropColors[t.crop]
      for(const bloom of t.cropBlooms){
       bloom.material=color
      }
      t.renderedCrop=t.crop
     }
    }
   }
   if(t.p.visible){
    t.p.getWorldPosition(t.center)
    t.c=t.p.matrixWorld.elements[0];t.sn=t.p.matrixWorld.elements[8]
   }
  }
 }
 const seedCount=key=>seeds[key]||0
 function addSeeds(key,amount){
  if(!farmCrops[key])return ''
  seeds[key]=seedCount(key)+amount
  return farmCrops[key].name+'种子 +'+amount
 }
 function sow(t){
  if(!t.crop||!seedCount(t.crop))return false
  seeds[t.crop]--;t.sown=true;t.farmGrowth=0
  journey.missions.mark('sowCrop')
  return true
 }
 function grow(minutes){
  const progress=farmClock==null?0:Math.max(0,minutes-farmClock)
  farmClock=minutes
  if(!progress)return 0
  const yields={},reserved={}
  let changed=false,needSeed=''
  for(const t of train){
   if(t.module!=='farm'||!t.crop)continue
   let remaining=progress
   while(remaining>0){
    if(!t.sown){
     if(!sow(t))break
     changed=true
    }
    const crop=farmCrops[t.crop],needed=crop.period-t.farmGrowth
    if(remaining<needed){t.farmGrowth+=remaining;break}
    remaining-=needed
    yields[t.crop]=(yields[t.crop]||0)+crop.yield-Number(!!t.keepSeed)
    if(t.keepSeed){
     addSeeds(t.crop,2)
     reserved[t.crop]=(reserved[t.crop]||0)+2
    }
    t.sown=false;t.farmGrowth=0
    if(t.nextCrop){t.crop=t.nextCrop;t.nextCrop=null}
    if(!sow(t))needSeed=farmCrops[t.crop].name+'缺种'
   }
  }
  const harvested=Object.entries(yields)
  if(harvested.length){
   for(const [key,count] of harvested)livingRoom.addIngredient(key,count)
   journey.missions.mark('harvest')
   const stock=Object.entries(reserved).map(([key,count])=>farmCrops[key].name+'种子 +'+count)
   say(['温室收获',...harvested.map(([key,count])=>farmCrops[key].name+' +'+count),...stock,needSeed].filter(Boolean).join(' · '))
  }
  if(harvested.length||changed)tripSave.write(true)
  return progress
 }
 function follow(distance,straight){
  let yaw=rig.rotation.y+(wagon.visible?towPivot.rotation.y:0)+(workshop.attached?workshop.pivot.rotation.y:0)
  for(const t of train){
   const a=t.pivot.rotation
   const heading=yaw+a.y
   a.y=clamp(a.y+Math.atan2(sin(t.heading-heading),cos(t.heading-heading)),-.52,.52)
   a.y*=Math.exp(-Math.max(0,distance)/drawbar)
   if(straight)a.y*=.89
   yaw+=a.y
  }
 }
 function rememberHeading(){
  let yaw=rig.rotation.y+(wagon.visible?towPivot.rotation.y:0)+(workshop.attached?workshop.pivot.rotation.y:0)
  for(const t of train)t.heading=yaw+=t.pivot.rotation.y
 }
 function blocked(x,z){
  for(const t of [...stops,...dorms]){
   if(!t.p.visible)continue
   const dx=x-t.center.x,dz=z-t.center.z
   if(Math.abs(dx*t.c-dz*t.sn)<1.52&&Math.abs(dx*t.sn+dz*t.c)<1.87)return true
  }
  return false
 }
 function defend(dt,crowd,origin,strike){
  const battle=train.find(t=>t.module==='gun')
  if(!battle)return
  const {turret,trace,flash:muzzle}=battle
  reload=Math.max(0,reload-dt);flash-=dt
  muzzle.visible=trace.visible=flash>0
  turret.getWorldPosition(point)
  let target,range=13
  for(const e of crowd){
   if(!e.hp)continue
   const x=e.x+origin.x,z=e.z+origin.z
   const distance=Math.hypot(x-point.x,z-point.z)
   if(distance>=range)continue
   let obstruction=false
   for(let i=1.9;i<distance-.35;i+=.55){
    const f=i/distance
    if(expedition.blocked(point.x+(x-point.x)*f,point.z+(z-point.z)*f)){obstruction=true;break}
   }
   if(obstruction)continue
   target=e;range=distance
  }
  if(!target)return
  end.set(target.x+origin.x,1.07,target.z+origin.z)
  battle.p.worldToLocal(point.copy(end))
  const diff=Math.atan2(-point.x,-point.z)-turret.rotation.y
  const turn=Math.atan2(sin(diff),cos(diff))
  turret.rotation.y+=clamp(turn,-dt*5,dt*5)
  if(reload||Math.abs(turn)>.14)return
  barrel*=-1;muzzle.position.x=barrel*.314
  muzzle.getWorldPosition(point)
  trace.position.lerpVectors(point,end,.5);trace.scale.z=point.distanceTo(end);trace.lookAt(end)
  muzzle.visible=trace.visible=true;flash=.085;reload=.72
  strike(target,1,0,'gun')
  journey.missions.mark('cover')
 }
 function tail(){
  return train.at(-1)||(workshop.attached?workshop.stop:wagon.visible?{name:'生活车厢',s:64,x:homeX}:null)
 }
 function lock(t){
  if(!t.module&&train.length)return '先摘下尾部车厢'
  return ''
 }
 function removeReason(t){
  if(t.dorm)return residents>rooms().slice(0,-1).reduce((n,c)=>n+slotsFor(c).length,0)?'有人住 · 不能摘车':''
  if(t.module==='sorter'&&factoryGear.lineActive())return '联线生产中'
  if(t.factory&&(livingRoom.batch.step||livingRoom.crew.order||Object.values(journey.market.state.devices||{}).some(d=>d.left)))return '工厂正在加工'
  if(!t.module&&!t.factory&&livingRoom.crew.joined)return '阿岚需要住处'
  const loss=t.module==='cargo'?10:t.factory||t.module?0:6+livingRoom.storageBonus()+livingRoom.snapshot().layout.length
  if(loss&&roomLeft()<loss)return '先腾出 '+(loss-roomLeft())+' 格'
  if(Math.abs(pos-t.x)<2.3&&Math.abs(travel-t.s)<length()+4)return '先驶离挂接点'
  return ''
 }
 function detach(t){
  if(removeReason(t))return
  if(t.module){
   train.pop();t.pivot.removeFromParent();scene.add(t.p)
   if(t.dorm&&!t.frameKey||t.builtFrame||t.builtCargo||t.builtSorter){t.p.removeFromParent();t.p.visible=false}
   t.attached=false;t.passed=false;t.p.rotation.set(0,0,0)
   if(t.module==='gun')t.trace.visible=t.flash.visible=false
  }else if(t.factory){storedPress=true;workshop.detach()}
  else{
   levels[5]=0;storedHome=true;refresh();bag.forEach(stow)
  }
  if(t.module==='cargo')bag.forEach(stow)
  view.tail=length();update(0);panel.close();tripSave.write(true)
  say(t.dorm||t.builtFrame||t.builtCargo||t.builtSorter||!t.frameKey?'已收起 · 可重新挂接':t.name+'已送回 '+t.s+' 米')
 }
 function cropMenu(parent,t,index,redraw){
  const section=document.createElement('section')
  section.className='cropMenu'
  const title=document.createElement('b'),current=document.createElement('small'),choices=document.createElement('select')
  const hint=document.createElement('small'),button=document.createElement('button')
  title.textContent='农业车厢 '+index+' 号'
  const crop=farmCrops[t.crop]
  current.textContent=!crop?'未播种':t.sown?crop.name+' · '+farmTimeText(crop.period-(t.farmGrowth||0))+' 后收获':crop.name+' · 等种子'
  if(t.nextCrop)current.textContent+=' · 下轮种'+farmCrops[t.nextCrop].name
  choices.setAttribute('aria-label',title.textContent+'选种')
  for(const [key,info] of Object.entries(farmCrops))choices.add(new Option(info.name+' · 种子 '+seedCount(key),key))
  choices.value=t.nextCrop||t.crop||'veg'
  function preview(){
   const next=farmCrops[choices.value]
   hint.textContent='成熟 '+farmTimeText(next.period)+' · 种子 '+seedCount(choices.value)+' · '+next.use
   button.textContent=!t.sown?(seedCount(choices.value)?'播种 · 1 种子':'等种子'):choices.value===t.crop&&t.nextCrop?'取消换种':'下轮种'+next.name
   button.disabled=t.sown?(choices.value===t.nextCrop||choices.value===t.crop&&!t.nextCrop):choices.value===t.crop&&!seedCount(choices.value)
  }
  choices.onchange=preview
  button.onclick=()=>{
   const key=choices.value
   if(!farmCrops[key]||!t.attached||t.module!=='farm')return
   if(!t.sown){t.crop=key;t.farmGrowth=0;sow(t)}
   else {
    t.nextCrop=key===t.crop?null:key
    if(t.nextCrop)journey.missions.mark('changeCrop')
   }
   tripSave.write(true);redraw()
  }
  const reserve=document.createElement('label'),keep=document.createElement('input')
  keep.type='checkbox';keep.checked=!!t.keepSeed
  keep.onchange=()=>{
   t.keepSeed=keep.checked
   if(t.keepSeed)journey.missions.mark('keepSeeds')
   tripSave.write(true);redraw()
  }
  reserve.append(keep,t.keepSeed?'留种 · 收 1 份食材和 2 粒种子':'留种 · 少收 1 份食材，留 2 粒种子')
  preview()
  section.append(title,current,choices,hint,button,reserve)
  parent.append(section)
 }
 function show(){
  if(!panel.open&&(modal()||job||expedition.active||livingRoom.open))return
  releaseDrive();keys.clear();v=side=view.speed=0;run=false
  const t=tail()
  panel.innerHTML='<div class="row"><h2>牵引 '+count()+' 节'+'</h2><button aria-label="关闭">×</button></div>'
  panel.querySelector('button').onclick=()=>panel.close()
  const row=(name,tip)=>{
   const r=document.createElement('div')
   r.className='row';r.innerHTML='<b>'+name+'</b><small>'+tip+'</small>';panel.append(r)
  }
  if(window.farmPreviewAdvanceDay){
   const next=document.createElement('button')
   next.textContent='试玩 · 等到次日此时'
   next.onclick=()=>{window.farmPreviewAdvanceDay();show()}
   panel.append(next)
  }
  frameMenu(panel,show)
  housing(panel,show)
  if(workshop.attached)row('工厂车厢','造胎 · 背包 · 生活车厢')
  let farmIndex=0
  for(const a of train)if(a.module==='farm')cropMenu(panel,a,++farmIndex,show);else if(!a.dorm)row(a.name,a.tip)
  for(const a of stops)if(!a.attached&&!a.used)row(a.s+' 米 · '+a.name,a.tip)
  if(has('farm'))row('厨房库存',Object.entries(farmCrops).map(([key,crop])=>crop.name+' '+(livingRoom.supplies.pantry?.[key]||0)).join(' · '))
  if(levels[2]<3)row(levels[2]?'发动机 '+levels[2]+' 级':'原厂发动机','升级改善重载起步')
  if(t){
   const btn=document.createElement('button'),why=removeReason(t)
   btn.textContent=why||(t.dorm||t.builtCargo||t.builtSorter?'收起'+t.name:'摘下'+t.name+' · 送回 '+t.s+' 米')
   btn.disabled=!!why
   btn.onclick=()=>detach(t)
   panel.append(btn)
  }
  if(!panel.open)panel.showModal()
 }
 function snapshot(){
  return {farmPace:3,seeds,storedHome,storedPress,frames:allFrames().map(t=>[t.frameKey,t.module,t.layout||null,!!t.used]),meals,chef,builtSorter:!!sorterTrailer,builtCargo:manufacturedCargo.length,wounds,posts:[...posts],spare,assigned:[...assigned],tired:[...tired],lastRest,partial,layouts:dorms.map(t=>t.layout),built:dorms.length,residents,workMeters,furthest,order:train.map(t=>[t.frameKey||(t.builtCargo?"factoryCargo:"+t.cargoIndex:t.module),t.pivot.rotation.y]),passed:stops.filter(t=>t.passed).map(t=>t.frameKey),farmClock,farmChoices:Object.fromEntries(allFrames().filter(t=>t.module==='farm').map(t=>[t.frameKey,[t.crop,t.nextCrop||null,!!t.sown,!!t.keepSeed]])),farmGrowth:Object.fromEntries(allFrames().filter(t=>t.module==='farm').map(t=>[t.frameKey,t.farmGrowth||0])),homeX,reload}
 }
 function restore(data){
  farmClock=data?.farmClock??null
  if(!data)return
  seeds=data.seeds||{}
  for(let i=0;i<data.built;i++)newDorm().layout=data.layouts?.[i]
  wounds=data.wounds||{}
  meals=data.meals||{last:null,people:{}}
  chef=data.chef||{id:-1,job:null,note:''}
  posts=data.posts?.slice()||[0,1]
  spare=data.spare||0;assigned=data.assigned||[];tired=data.tired||[];lastRest=data.lastRest??-1;partial=data.partial||0
  residents=data.residents||0;workMeters=data.workMeters||0;furthest=data.furthest||0
  homeX=data.homeX;reload=data.reload
  storedHome=!!data.storedHome;storedPress=!!data.storedPress
  for(const [key,role,layout,used] of data.frames||[]){
   const t=key.startsWith('builtFrame:')?createFrame(Number(key.split(':')[1])):stops.find(t=>t.frameKey===key)
   if(!t)continue
   if(role!=='blank')configureFrame(t,role)
   t.layout=layout;t.used=used
   if(role==='farm'){
    const choice=data.farmChoices?.[key]
    t.crop=choice?choice[0]:'veg'
    t.nextCrop=choice?.[1]||null
    t.sown=choice?.length>=3?choice[2]:!!t.crop
    t.keepSeed=!!choice?.[3]
    const growth=data.farmGrowth?.[key]||0
    const oldPeriod=(data.farmPace===2?{veg:14,potato:24,soy:36}:{veg:40,potato:75,soy:110})[t.crop]
    t.farmGrowth=!choice?growth*farmCrops.veg.period/90:
     data.farmPace===3||!oldPeriod?growth:growth*farmCrops[t.crop].period/oldPeriod
   }
  }
  for(const t of stops)t.passed=data.passed.includes(t.frameKey)||data.passed.includes(t.legacyModule)
  for(let i=0;i<Number(data.builtCargo||0);i++)cargoTrailer(i)
  if(data.builtSorter)buildSorter()
  for(const [id,angle] of data.order){
   const cargoIndex=id==='factoryCargo'?0:id.startsWith('factoryCargo:')?Number(id.split(':')[1]):-1
   let t=id==="sorter"&&!sorterTrailer?buildSorter():cargoIndex>=0?cargoTrailer(cargoIndex):[...allFrames(),...dorms].find(a=>a.frameKey===id||!a.frameKey&&a.module===id)
   if(!t&&['cargo','farm','gun'].includes(id)){
    t=stops.find(a=>a.legacyModule===id)
    if(t){configureFrame(t,id);if(id==='farm'){t.crop='veg';t.sown=true}}
   }
   if(t&&!t.attached)attach(t,angle)
  }
  update(0)
 }
 return {grow,seedCount,
  get chefAssigned(){return chef.id>=0},
  get hasUnbeddedResidents(){return assigned.includes(null)&&cabins().some(c=>c.beds.some(b=>b.id==null))},
  get farmPlanted(){return train.some(t=>t.module==='farm'&&t.sown)},
  get farmHarvestSoon(){return train.some(t=>t.module==='farm'&&t.sown&&farmCrops[t.crop].period-t.farmGrowth<=60)},
  get canChangeCrop(){return train.some(t=>t.module==='farm'&&t.sown&&Object.keys(farmCrops).some(key=>key!==t.crop&&seedCount(key)))},
  addSeeds,buildFrame,convert,blanks,get storedFrame(){return builtFrames.some(t=>!t.attached&&!t.used)},chefWorking,chefOnDuty,chefPicker,chefVisit,prepareMeals,chefStatus,chefAlert,mealTick,atMeal,mealVisit,mealSummary,mealStatus,workRate,buildCargo,connectSorter,productionPath,get sorter(){return sorterTrailer},get storedCargo(){return manufacturedCargo.some(t=>!t.attached)},wound,injury,recover,status,fieldTeam,get population(){return residents},rest,changeBed,get spareBeds(){return spare+factoryGear.amount("beds")+Number(livingRoom.storedBed)},cabins,housing,count,cargoCount,length,has,tailPin,follow,rememberHeading,lock,show,blocked,defend,update,restore,snapshot,
  get open(){return panel.open},get extra(){return train.length},
  get cargo(){return train.find(t=>t.module==='cargo')?.p},
  cargoAt:index=>train.filter(t=>t.module==='cargo')[index]?.p,
  rememberHome(x){homeX=x},
  connect(t){
   if(t.attached||lock(t))return
   attach(t,-tailPin(rig.rotation.y).angle)
   if(t.module==='cargo')bag.forEach(stow)
   journey.missions.mark('tow-'+(t.frameKey||t.module))
  }
 }
}

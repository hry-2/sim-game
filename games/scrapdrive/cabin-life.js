'use strict'
function foodQuality(gain){
 if(gain>=50)return {label:'丰盛',style:'hearty'}
 if(gain>=30)return {label:'可口',style:'tasty'}
 return {label:'普通',style:'plain'}
}
function recordCabinEvent(id){journey?.missions.mark(id)}
function cabinFoodStock(state,capacity){
 const shelfLife=key=>{
  if(fishKinds[key])return 720
  if(key==='beef')return 960
  const crop=farmCrops[key]
  if(!crop)return 0
  if(key==='mushroom'||key==='veg')return 1440
  if(key==='tomato'||key==='corn')return 2880
  return 4320
 }
 const chilledRate=.25
 const eta=item=>item.left/(item.cold?chilledRate:1)
 const soon=(a,b)=>eta(a)-eta(b)
 function stock(minutes){
  const s=state()
  if(!s.freshness){
   const lots=[]
   for(const [key,qty] of Object.entries(s.pantry||{})){
    const life=shelfLife(key)
    if(life&&qty>0)lots.push({key,qty,left:life,cold:false})
   }
   s.freshness={last:minutes,lots}
  }
  for(const meal of s.leftovers||[])if(meal.left==null){meal.left=720;meal.cold=false}
  return s.freshness
 }
 function coldUsed(fresh,s){
  return fresh.lots.reduce((total,lot)=>total+(lot.cold?lot.qty:0),0)+(s.leftovers||[]).filter(meal=>meal.cold).length
 }
 function moveOne(fresh,item,cold){
  if(item.qty>1){
   item.qty--
   fresh.lots.push({...item,qty:1,cold})
  }else item.cold=cold
 }
 function fitCapacity(fresh,s){
  let excess=coldUsed(fresh,s)-capacity()
  if(excess<=0)return
  for(const item of [...fresh.lots,...(s.leftovers||[])].filter(lot=>lot.cold).sort((a,b)=>b.left-a.left)){
   const take=Math.min(excess,item.qty||1)
   for(let i=0;i<take;i++)moveOne(fresh,item,false)
   excess-=take
   if(!excess)break
  }
 }
 function advance(minutes){
  const s=state(),fresh=stock(minutes)
  const elapsed=Math.max(0,minutes-fresh.last)
  fresh.last=Math.max(fresh.last,minutes)
  fitCapacity(fresh,s)
  if(!elapsed)return 0
  let waste=0
  for(const lot of fresh.lots)lot.left-=elapsed*(lot.cold?chilledRate:1)
  fresh.lots=fresh.lots.filter(lot=>{
   if(lot.left>0)return true
   s.pantry[lot.key]=Math.max(0,(s.pantry[lot.key]||0)-lot.qty);waste+=lot.qty
   return false
  })
  if(s.leftovers)s.leftovers=s.leftovers.filter(meal=>{
   meal.left-=elapsed*(meal.cold?chilledRate:1)
   if(meal.left>0)return true
   waste++
   return false
  })
  return waste
 }
 function add(key,qty,minutes){
  const s=state(),fresh=stock(minutes),life=shelfLife(key)
  const pantry=s.pantry??={}
  pantry[key]=(pantry[key]||0)+qty
  if(life&&qty)fresh.lots.push({key,qty,left:life,cold:false})
 }
 function byType(key,minutes){
  return stock(minutes).lots.filter(lot=>lot.key===key).sort(soon)
 }
 function take(key,qty,minutes){
  const s=state(),fresh=stock(minutes)
  if((s.pantry?.[key]||0)<qty)return false
  s.pantry[key]-=qty
  let remaining=qty
  for(const lot of byType(key,minutes)){
   const used=Math.min(remaining,lot.qty)
   lot.qty-=used;remaining-=used
   if(!remaining)break
  }
  fresh.lots=fresh.lots.filter(lot=>lot.qty>0)
  return true
 }
 function urgency(uses,minutes){
  let score=0
  for(const [key,amount] of Object.entries(uses)){
   let remaining=amount
   for(const lot of byType(key,minutes)){
    const used=Math.min(remaining,lot.qty)
    score+=used*Math.max(0,1-eta(lot)/360)
    remaining-=used
    if(!remaining)break
   }
  }
  return score
 }
 function flip(item,minutes){
  const fresh=stock(minutes),s=state()
  if(!item.cold&&coldUsed(fresh,s)>=capacity())return false
  moveOne(fresh,item,!item.cold)
  return true
 }
 function caption(item){
  const mins=Math.max(0,Math.ceil(eta(item)))
  if(mins>=1440)return '还可放 '+Math.floor(mins/1440)+' 天 '+Math.floor(mins%1440/60)+' 小时'
  if(mins>=60)return '还可放 '+Math.floor(mins/60)+' 小时 '+mins%60+' 分钟'
  return '还可放 '+mins+' 分钟'
 }
 function serve(minutes){
  const s=state()
  stock(minutes)
  const meal=s.leftovers?.slice().sort(soon)[0]
  if(meal)s.leftovers.splice(s.leftovers.indexOf(meal),1)
  return meal
 }
 return {stock,advance,add,take,byType,urgency,flip,caption,serve,available(minutes,until){stock(minutes);return (state().leftovers||[]).filter(meal=>eta(meal)>until).length},used:minutes=>coldUsed(stock(minutes),state())}
}

// Shared action state for the walkable cabin. The furnished tour has its own supplies.
function cabinLife(room,placed,slots,cat,isDemo,fridgeDoor){
 const fresh=()=>({energy:38,food:3,fuel:2,pantry:{},leftovers:[],recipe:false,spiced:false,lamp:true,fire:0,meal:0,signal:null,scanned:-1})
 const journey=fresh(),tour=fresh(),state=()=>isDemo()?tour:journey
 const crops=Object.entries(farmCrops)
 const labels={food:'普通食材',can:'罐头',beef:'牛肉',...Object.fromEntries(Object.entries(fishKinds).map(([key,fish])=>[key,fish.name])),beans:'熟豆',grain:'谷物',...Object.fromEntries(crops.map(([key,crop])=>[key,crop.name]))}
 const nourishment={food:20,can:26,beef:41,...Object.fromEntries(Object.entries(fishKinds).map(([key,fish])=>[key,fish.energy])),beans:23,grain:24,...Object.fromEntries(crops.map(([key,crop])=>[key,crop.nutrition]))}
 const potLimit=4
 const now=()=>livingRoom.minutes
 const fridgeCapacity=()=>isDemo()?2:2*(levels[3]||0)+(slots().has(3)?4*factoryGear.amount('kitchenFridge')+3*factoryGear.amount('saltCooler'):0)+(workingDevice('fridge')?(journey.market.state.devices.fridge.condition==='rare'?6:4):0)
 const storage=cabinFoodStock(state,fridgeCapacity)
 function qualityBadge(gain){
  const quality=foodQuality(gain),badge=document.createElement('span')
  badge.className='foodQuality '+quality.style
  badge.textContent=quality.label
  return badge
 }
 const mixSize=uses=>Object.values(uses).reduce((total,n)=>total+n,0)
 function cookResult(uses,hot){
  const kinds=Object.keys(uses).filter(k=>uses[k]>0&&!farmCrops[k]?.seasoning)
  const total=kinds.reduce((sum,k)=>sum+uses[k],0)
  const extra=Number(hot&&(uses.veg>=2||uses.grain>0||uses.potato>0||uses.corn>0||uses.crucian>0))
  const servings=Math.min(4,total+extra)
  const weight=kinds.reduce((sum,k)=>sum+nourishment[k]*uses[k],0)
  const flavor=Number(!!uses.chili)*12+Number(hot?!!uses.mushroom:!!uses.tomato)*8
  const gain=Math.round(weight/Math.max(1,total))+(hot?13:0)+Math.max(0,kinds.length-1)*4+flavor
  const seasoned=hot&&state().recipe
  const primary=['beef','trout','perch','crucian','fish','mushroom','corn','soy','potato','tomato','grain','beans','can','veg'].find(k=>uses[k])
  const main=labels[primary]||'家常'
  const type=hot?(uses.grain?'粥':uses.beef||uses.can||uses.beans||uses.soy?'炖菜':'汤'):'拼盘'
  const name=(uses.chili?'香辣':seasoned?'香草':'')+main+(kinds.length>=3?'杂锦':'')+type
  return {name,uses:{...uses},gain:gain+(seasoned?8:0),hot,servings,lasting:!!uses.trout}
 }
 const cookbook=document.createElement('dialog')
 cookbook.id='cookbook'
 cookbook.innerHTML='<header><strong>做饭</strong><button aria-label="关闭">×</button></header><small id="cookHint"></small><div id="pantryStock"></div><div id="cookbookChef"></div><div id="coldToolbar"></div><div id="lastCooked" hidden></div><section></section><footer></footer>'
 document.body.append(cookbook)
 cookbook.querySelector('header button').onclick=()=>cookbook.close()
 cookbook.addEventListener('close',()=>fridgeDoor(false))
 const actions={3:'开冰箱',9:'躺下睡觉',10:'关灯',11:'坐在地毯上',18:'点火',19:'做饭',20:'取调料',24:'坐下休息',25:'搜索电台',26:'翻阅烹饪笔记'}
 const hints={1:'床能恢复体力，灯可以开关，地毯能让你和猫一起休息。',4:'用汤锅做冷餐，点火后可以炖汤。先取调料能多恢复体力。',6:'沙发能坐，书柜能学香草调味，收音机能找到公路补给。'}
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
   s.food+=3;s.fuel+=2;metal+=2;s.signal=null;crate.visible=false;say('收到电台补给 · 食材 +3，燃料 +2，废钢 +2',4)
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
  if(k===18)return slots().has(19)?'做饭':'缺汤锅'
  if(k===19)return '做饭'
  return actions[k]
 }
 function updateTargets(p,angle){
  const options=[]
  for(const [k,q] of slots()){
   if(!actions[k]&&!(k===6&&cat.visible))continue
   if(k===3&&!placed.has(3))continue
   if(k===18&&slots().has(19))continue
   const x=q.x-p.x,z=q.z-p.z
   if(k===3&&-x*sin(q.a)-z*cos(q.a)<.08)continue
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
   walker.harness.visible=true;walker.applyLook(act.outfit);h.scale.copy(act.scale)
   if(cat.visible){const p=slots().get(6);cat.position.set(p.x,.059,p.z);cat.scale.setScalar(.74)}
   act=null
  }
  book.visible=radio.visible=spoon.visible=false
  targets=[];index=0;prompt()
 }
 function countIngredient(k){
  const s=state()
  return k==='food'?s.food:s.pantry?.[k]||0
 }
 function missing(recipe){
  const s=state()
  if(!mixSize(recipe.uses))return '先放食材'
  if(!recipe.servings)return '辣椒用来调味 · 再放主料'
  const raw=Object.keys(recipe.uses).filter(k=>recipe.uses[k]&&(k==='beef'||fishKinds[k]||k==='grain'||farmCrops[k]?.needsHeat))
  if(!recipe.hot&&raw.length)return raw.map(k=>labels[k]).join('、')+'要开火煮熟'
  const needed=Object.entries(recipe.uses).filter(([k,n])=>countIngredient(k)<n)
  if(needed.length)return '缺 '+needed.map(([k,n])=>labels[k]+' ×'+(n-countIngredient(k))).join('、')
  if(recipe.hot&&!slots().has(18))return '热菜需要煤气灶'
  if(recipe.hot&&!s.fire&&!s.fuel)return '缺 1 燃料'
  if((s.leftovers?.length||0)+(recipe.servings||1)-(recipe.reserve?0:1)>Math.max(8,fleet.population))return '先吃掉一些剩餐'
  return ''
 }
 function planResidentMeal(needed,canHeat){
  const s=state(),keys=Object.keys(labels),mix={}
  let best=null,bestScore=-Infinity,bestCoverage=-1,bestUrgency=-1,heatWouldHelp=false
  function look(index,left){
   if(index===keys.length){
    if(!mixSize(mix))return
    for(const hot of [false,true]){
     const dish={...cookResult(mix,hot),reserve:true}
     const blocker=missing(dish)
     if(hot&&(!canHeat||blocker==='缺 1 燃料')){
      if(!blocker||blocker==='缺 1 燃料'||blocker==='热菜需要煤气灶')heatWouldHelp=true
      continue
     }
     if(blocker)continue
     const coverage=Math.min(dish.servings,needed)
     const score=coverage*100-(dish.servings-coverage)*18-mixSize(mix)*6-(hot&&!s.fire?10:0)
      -(mix.beef||0)*8+Math.min(dish.gain,50)*.42
     const urgent=storage.urgency(dish.uses,now())
     if(coverage>bestCoverage||coverage===bestCoverage&&(urgent>bestUrgency+1e-6||Math.abs(urgent-bestUrgency)<1e-6&&score>bestScore)){
      best=dish;bestScore=score;bestCoverage=coverage;bestUrgency=urgent
     }
    }
    return
   }
   const key=keys[index]
   for(let qty=0;qty<=Math.min(left,countIngredient(key));qty++){
    if(qty)mix[key]=qty
    else delete mix[key]
    look(index+1,left-qty)
   }
   delete mix[key]
  }
  look(0,potLimit)
  return {dish:best,missing:best?'':heatWouldHelp?(canHeat?'缺 1 燃料':'缺煤气灶 · 牛肉和谷物要加热'):'缺食材 · 找罐头、熟豆或蔬菜'}
 }
 function applyLasting(meal){
  if(meal.lasting&&!isDemo())state().lastingUntil=livingRoom.minutes+60
 }
 function finishDish(recipe,byPlayer=false){
  if(!recipe||missing(recipe))return false
  const s=state()
  if(recipe.hot&&!s.fire){s.fuel--;s.fire=45}
  for(const [key,n] of Object.entries(recipe.uses)){
   if(key==='food')s.food-=n
   else storage.take(key,n,now())
  }
  const nutrition=recipe.gain+(s.spiced?15:0)+(byPlayer&&!isDemo()?proficiency.cookingBonus():0),gain=recipe.reserve?0:Math.min(100-s.energy,nutrition)
  const extra=recipe.servings-(recipe.reserve?0:1)
  s.meal=6;s.spiced=false;s.energy+=gain
  s.lastDish={name:recipe.name,servings:recipe.servings,gain:nutrition,lasting:recipe.lasting}
  if(!recipe.reserve)applyLasting(recipe)
  for(let i=0;i<extra;i++)(s.leftovers??=[]).push({name:recipe.name,gain:nutrition,lasting:recipe.lasting,left:720,cold:false})
  note(recipe.name+' · '+foodQuality(nutrition).label+' · '+recipe.servings+' 份 · 每份体力 +'+nutrition+(recipe.lasting?' · 行车更省体力':''),5)
  if(!isDemo()){
   if(byPlayer)proficiency.gain('cooking',proficiency.cookingXp(Object.keys(recipe.uses).length,recipe.hot))
   if(recipe.hot)recordCabinEvent('meal')
   if(Object.keys(recipe.uses).length>=2)recordCabinEvent('combinedMeal')
   if(Object.keys(recipe.uses).some(key=>fishKinds[key]))recordCabinEvent('cookFish')
  }
  return true
 }
 function changeColdStorage(item){
  const removing=item.cold
  if(storage.flip(item,now())&&!isDemo()){
   recordCabinEvent(removing?'takeColdFood':'chillFood')
   if(!removing&&slots().has(3)&&factoryGear.amount('saltCooler'))recordCabinEvent('usedSaltCooler')
   tripSave.write(true)
  }
 }
 function menus(walker,q,fridgeOnly=false){
  const s=state(),list=cookbook.querySelector('section'),footer=cookbook.querySelector('footer')
  const chefPanel=cookbook.querySelector('#cookbookChef')
  chefPanel.replaceChildren()
  cookbook.querySelector('header strong').textContent=fridgeOnly?'车厢冰箱':'做饭'
  if(fridgeOnly)fridgeDoor(true)
  if(!fridgeOnly&&!isDemo()&&fleet.population)chefPanel.append(fleet.chefPicker())
  const uses={}
  let hot=slots().has(18)&&!!s.fire,reserve=false,fridge=fridgeOnly
  function action(parent,label,callback,disabled=false,ariaLabel=''){
   const button=document.createElement('button')
   button.type='button';button.textContent=label;button.onclick=callback;button.disabled=disabled
   if(ariaLabel)button.setAttribute('aria-label',ariaLabel)
   parent.append(button)
   return button
  }
  function render(){
   list.replaceChildren();footer.replaceChildren()
   const toolbar=cookbook.querySelector('#coldToolbar');toolbar.replaceChildren()
   const total=mixSize(uses),previous=s.lastDish
   const stock=cookbook.querySelector('#pantryStock')
   stock.textContent='已放 '+total+' / '+potLimit+' 份食材 · 燃料 '+s.fuel+(s.spiced?' · 已调味':'')
   cookbook.querySelector('#cookHint').textContent=fridge?'每份食物占 1 格，可选择冷藏或取出。':'先点 ＋ 加食材，再选冷拌或用灶煮。'
   const used=storage.used(now()),capacity=fridgeCapacity()
   if(!fridgeOnly)action(toolbar,fridge?'返回配料':'冰箱 '+used+'/'+capacity,()=>{fridge=!fridge;render()})
   if(fridge){
    const tip=document.createElement('small')
    tip.textContent=capacity?'已冷藏 '+used+'/'+capacity+' · 变质速度降为四分之一':'需要安装冰箱，或把完好的冰箱装车'
    list.append(tip)
    const fresh=storage.stock(now())
    for(const [key,name] of Object.entries(labels)){
     const lots=storage.byType(key,now())
     for(const cold of [false,true]){
      const group=lots.filter(lot=>lot.cold===cold)
      if(!group.length)continue
      const row=document.createElement('article'),info=document.createElement('div')
      const b=document.createElement('b'),small=document.createElement('small')
      b.textContent=name+' ×'+group.reduce((sum,lot)=>sum+lot.qty,0)
      small.textContent=(cold?'冷藏':'常温')+' · 最早'+storage.caption(group[0])
      info.append(b,small);row.append(info);list.append(row)
      action(row,cold?'取出 1 份':used>=capacity?'冰箱已满':'冷藏 1 份',()=>{changeColdStorage(group[0]);render()},!cold&&used>=capacity,'冷藏操作 '+name)
     }
    }
    for(const meal of s.leftovers||[]){
     const row=document.createElement('article'),info=document.createElement('div')
     const b=document.createElement('b'),small=document.createElement('small')
     b.textContent=meal.name
     small.textContent=(meal.cold?'冷藏剩餐':'常温剩餐')+' · '+storage.caption(meal)
     info.append(b,small);row.append(info);list.append(row)
     action(row,meal.cold?'取出':used>=capacity?'冰箱已满':'冷藏',()=>{changeColdStorage(meal);render()},!meal.cold&&used>=capacity)
    }
    return
   }
   for(const [key,name] of Object.entries(labels)){
    const entry=document.createElement('article'),info=document.createElement('div')
    const heading=document.createElement('b'),desc=document.createElement('small'),quantity=document.createElement('div')
    const selected=uses[key]||0
    heading.textContent=name;desc.textContent='库存 '+countIngredient(key)+' · 锅里 '+selected
    const oldest=storage.byType(key,now())[0]
    if(oldest)desc.textContent+=' · 最早'+storage.caption(oldest)
    info.append(heading,desc);quantity.className='cookQuantity';entry.append(info,quantity);list.append(entry)
    action(quantity,'−',()=>{if(uses[key]>1)uses[key]--;else delete uses[key];render()},!selected,'拿出'+name)
    action(quantity,'＋',()=>{uses[key]=(uses[key]||0)+1;render()},selected>=countIngredient(key)||total>=potLimit,'加入'+name)
   }
   for(const meal of s.leftovers||[]){
    const entry=document.createElement('article'),info=document.createElement('div')
    const title=document.createElement('b'),detail=document.createElement('small')
    title.textContent=meal.name;title.append(qualityBadge(meal.gain))
    detail.textContent='剩餐 · '+storage.caption(meal)+' · 每份体力 +'+meal.gain+(meal.lasting?' · 减少行车体力消耗':'')
    info.append(title,detail);entry.append(info);list.append(entry)
    action(entry,'吃一份',()=>{
     const index=s.leftovers.indexOf(meal)
     if(s.energy>=100||index<0)return
     s.leftovers.splice(index,1)
     const gain=Math.min(100-s.energy,meal.gain);s.energy+=gain;applyLasting(meal)
     note('吃了一份'+meal.name+' · 体力 +'+Math.round(gain))
     if(!isDemo())tripSave.write(true)
     render()
    },s.energy>=100)
   }
   const result=cookbook.querySelector('#lastCooked')
   result.hidden=!previous
   result.replaceChildren()
   if(previous){
    const title=document.createElement('b'),detail=document.createElement('small')
    title.textContent=previous.name;title.append(qualityBadge(previous.gain))
    detail.textContent='上次出锅 · '+previous.servings+' 份 · 每份体力 +'+previous.gain+(previous.lasting?' · 60 分钟行车消耗减半':'')
    result.append(title,detail)
   }
   const draft={...cookResult(uses,hot),reserve},lack=!isDemo()&&fleet.chefWorking()?"厨师正在用锅":missing(draft)
   const mode=document.createElement('div');mode.className='cookMode';footer.append(mode)
   const cold=action(mode,'冷拌 · 不用燃料',()=>{hot=false;render()})
   cold.setAttribute('aria-pressed',String(!hot))
   const heat=action(mode,!slots().has(18)?'缺煤气灶':s.fire?'用灶煮 · 炉火已燃':'用灶煮 · 1 燃料',()=>{hot=true;render()},!slots().has(18))
   heat.setAttribute('aria-pressed',String(hot));heat.id='cookHeat'
   const reserveButton=action(footer,reserve?'全留给居民':'自己先吃一份',()=>{reserve=!reserve;render()})
   reserveButton.id='cookReserve';reserveButton.setAttribute('aria-pressed',String(reserve))
   const cook=action(footer,lack||(hot?'开始煮':'开始冷拌'),()=>{
    if(missing(draft)||act)return
    cookbook.close();startAction(walker,19,q,draft)
   },!!lack)
   cook.className='gold';cook.id='cookNow'
  }
  render()
  if(!cookbook.open)cookbook.showModal()
 }
 function use(walker){
  if(act){if(act.rest)act.leaving=true;else finish(walker);return}
  const k=targets[index],q=slots().get(k)
  if(!q)return
  const s=state()
  if(k===18)return note('先把汤锅搬回车 · 有锅就会放到灶上',4)
  if(!isDemo()&&[18,19].includes(k)&&fleet.chefWorking())return note("厨师正在用灶台")
  if(k===3){menus(walker,q,true);return}
  if(k===19){menus(walker,q);return}
  startAction(walker,k,q)
 }
 function startAction(walker,k,q,recipe){
  const h=walker.hero,rest=[9,11,24].includes(k)
  act={k,q,recipe,scale:h.scale.clone(),outfit:readLook()||walker.look,start:h.position.clone(),yaw:h.rotation.y,t:0,rest,blend:0,leaving:false,duration:k===19?2.5:k===26?2:k===25?1.6:.84}
  if(rest){
   if(!isDemo())recordCabinEvent("rest")
   walker.applyLook({...act.outfit,code:act.outfit.code[0]+'3'+act.outfit.code.slice(2)})
   h.scale.copy(act.scale)
   walker.harness.visible=false
   for(const piece of walker.parts[5])piece.visible=false
   note(k===9?'睡眠中 · 体力快速恢复':k===24?'坐下歇一会儿':'坐在地毯上休息')
  }else note((recipe?'正在烹饪':label(k))+'…',act.duration)
  prompt()
 }
 function resolve(k,recipe){
  const s=state()
  switch(k){
   case 10:s.lamp=!s.lamp;note(s.lamp?'床头灯已点亮':'已关灯');break
   case 18:if(s.fire){s.fire=0;note('炉火已关闭')}else{s.fuel--;s.fire=45;note('炉火可用 45 秒 · 用汤锅煮热汤')}break
   case 19:
    if(finishDish(recipe,true)&&!isDemo())tripSave.write(true)
    break
   case 20:s.spiced=true;note('下一餐额外恢复 15 点体力');break
   case 25:scan();break
   case 26:s.recipe=true;note('学会香草调味 · 做的热菜多恢复 8 点体力');break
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
  if(!a.rest&&a.t>=a.duration){resolve(k,a.recipe);finish(walker)}
  return true
 }
 function update(dt,walking,cooking){
  const s=state()
  if(!placed.has(18))s.fire=0
  s.fire=Math.max(0,s.fire-dt);s.meal=Math.max(0,s.meal-dt)
  burners.visible=placed.has(18)&&(s.fire>0||cooking)
  if(burners.visible){
   const p=slots().get(18)
   burners.position.set(p.x,.235,p.z);burners.rotation.y=p.a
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
 return {suppliesState:journey,fridgeCapacity,ageFood:storage.advance,addIngredient:storage.add,takeIngredient:storage.take,serveMeal:storage.serve,availableMeals:storage.available,planResidentMeal,finishDish,menus,use,cycle,animate,finish,update,updateTargets,catAt,refill,road,hints,state,
  gainDistance(d){const lasting=(journey.lastingUntil||0)>(livingRoom.minutes||0);journey.energy=Math.max(0,journey.energy-d*(lasting?.12:.24))},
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
  const sleeping=!cooking&&(hour>=22||hour<6)&&life.using!==9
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
   const limit=available||sleeping?duration:k===19?5:2.6
   crew.elapsed=Math.min((available&&reading)||sleeping?2:limit,crew.elapsed+dt)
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
   }else if(sleeping){
    activity='打地铺';sleep=u;h.rotation.y=0
    p.y=.038+.099*u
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
 return {tick,route,get blocked(){return blocked},replan(){planChanged=true},get activity(){return activity},get occupied(){return occupied}}
}

// Coordinates stay continuous. Only resident pathfinding samples the floor.
function dormPlan(root,prop,overlaps,radius){
 const items=[],door={x:.135,z:1.16,w:.316,d:.205,a:0}
 function addItem(k,x,z,size,a=0){
  const mesh=prop(k,x,z,size,a,k===11?.035:.03)
  const [w,,d]=mesh.userData.size
  const item={mesh,k,w:w*size/2,d:d*size/2,x,z,a,start:[x,z,a]}
  items.push(item)
  return mesh
 }
 for(const side of [-1,1]){
  addItem(9,side*.674,-.851,1.12)
  const desk=addItem(15,side*.755,.67,.82,-side*PI/2)
  desk.attach(prop(17,side*.77,.81,.26,0,.338))
  addItem(11,side*.39,.67,.68)
  addItem(10,side*.81,1.129,.42)
  addItem(12,side*.73,-.222,.65)
 }
 const lamp=addItem(10,0,-1.21,.57)
 add(lamp,new T.PointLight(0xffb954,.46,1.4),0,.47,0)
 const solid=items.filter(o=>o.k!==11)
 const gap=(o,x,z)=>{
  const dx=x-o.x,dz=z-o.z
  return Math.hypot(Math.max(0,Math.abs(dx*cos(o.a)-dz*sin(o.a))-o.w),
   Math.max(0,Math.abs(dx*sin(o.a)+dz*cos(o.a))-o.d))
 }
 const blocked=(x,z)=>solid.some(o=>o.mesh.visible&&gap(o,x,z)<.112)
 function error(o){
  if(Math.abs(o.x)+radius(o,0)>.94||Math.abs(o.z)+radius(o,PI/2)>1.38)return '超出车厢'
  if(o.k===11)return ''
  if(overlaps(o,door))return '请留出入口'
  const other=solid.find(t=>t!==o&&t.mesh.visible&&overlaps(o,t))
  return other?'碰到'+types[other.k]:''
 }
 function routes(){
  const start={x:0,z:1.16},nodes=[start],seen=new Set(['0,0'])
  for(let i=0;i<nodes.length;i++){
   const p=nodes[i]
   for(const [x,z] of [[p.x+.072,p.z],[p.x-.072,p.z],[p.x,p.z-.072],[p.x,p.z+.072]]){
    const key=Math.round(x/.072)+','+Math.round((z-1.16)/.072)
    if(Math.abs(x)>.84||Math.abs(z)>1.26||seen.has(key))continue
    seen.add(key)
    if(!blocked(x,z))nodes.push({x,z,prev:p})
   }
  }
  const paths=[]
  for(const o of items.filter(o=>o.mesh.visible&&(o.k===9||o.k===15))){
   let end,score=Infinity
   for(const p of nodes){
    const g=gap(o,p.x,p.z)
    if(g>.19)continue
    const front=(p.x-o.x)*sin(o.a)+(p.z-o.z)*cos(o.a)
    const s=Math.hypot(p.x-o.x,p.z-o.z)-(o.k===15?.85:.18)*front+.15*g
    if(s<score){end=p;score=s}
   }
   if(!end)return
   const raw=[]
   for(let p=end;p;p=p.prev)raw.unshift(p)
   const path=[{...start,len:0}]
   for(let j=0;j<raw.length-1;){
    const a=path.at(-1)
    let b,len
    for(let k=raw.length-1;k>j;k--){
     b=raw[k];len=Math.hypot(b.x-a.x,b.z-a.z)
     let clear=true
     for(let t=.025;t<len;t+=.025)if(blocked(a.x+(b.x-a.x)*t/len,a.z+(b.z-a.z)*t/len)){clear=false;break}
     if(clear||k===j+1){j=k;break}
    }
    path.push({x:b.x,z:b.z,len:a.len+len})
   }
   paths.push({o,path,end,total:path.at(-1).len})
  }
  paths.free=nodes
  return paths
 }
 function pose(o,[x,z,a]){
  Object.assign(o,{x,z,a})
  o.mesh.position.x=x;o.mesh.position.z=z;o.mesh.rotation.y=a
 }
 function level(o,n){
  if(n===2&&!o.upper){
   const upper=o.upper=group(o.mesh)
   const frame=model(9)
   frame.position.y=.49;upper.add(frame)
   for(const d of [-1,1]){
    for(const z of [-.267,.267])cyl(upper,d*.195,.23,z,.017,.8,oak)
    box(upper,d*.195,.702,0,.026,.068,.515,brass)
    cyl(upper,d*.114,.146,.301,.014,.61,steel)
   }
   for(let i=0;i<4;i++)box(upper,0,.016+i*.122,.303,.238,.023,.024,brass)
  }
  o.level=n;o.mesh.visible=!!n
  if(o.upper)o.upper.visible=n===2
 }
 function extra(){
  const mesh=addItem(9,0,0,1.12)
  const o=items.at(-1);solid.push(o);level(o,0)
  return o
 }
 function propose(){
  const o=items.find(v=>v.k===9&&!v.level)||extra()
  const prev=[o.x,o.z,o.a]
  level(o,1)
  if(!error(o)&&routes())return o
  for(const a of [0,PI/2])for(let z=-1.13;z<1.16;z+=.07)for(let x=-.7;x<=.71;x+=.07){
   pose(o,[x,z,a])
   if(!error(o)&&routes())return o
  }
  level(o,0);pose(o,prev)
 }
 const snapshot=()=>items.map(o=>o.k===9?[o.x,o.z,o.a,o.level]:[o.x,o.z,o.a])
 function restore(data){
  while(items.length<(data?.length||0))extra()
  items.forEach((o,i)=>{
   const row=data?.[i]
   if(o.k===9)level(o,row?.[3]??(i<11?1:0))
   pose(o,row||o.start)
  })
 }
 return {items,blocked,routes,error,pose,restore,snapshot,propose,level}

}

// One clock drives departures, arrivals and production, including off-screen work.
function residentShifts(minutes,all){
 const day=minutes%1440/2,night=day<180||day>=660
 const visits=[],slots=[]
 const dining=fleet.atMeal(minutes)
 for(let i=0;i<2;i++){
  const clock=minutes/2+i*20,round=Math.floor(clock/40)
  let t=clock%40
  if(day>=640&&day<660)t=i?Math.min(33,20+(day-640)*1.25):Math.min(33,(day-640)*1.8)
  if(day>=180&&day<196)t=32+(day-180)*.25
  if(day>=196&&day<200)t=36+day-196
  if(i&&day>=180&&day<200)t=day<184?36+day-180:(day-184)*1.25
  const homes=all.filter(c=>c.people[i])
  const slot={clock,t,night,exchange:!dining&&!night&&all.length>1&&!all.some(c=>c.ids.some(id=>fleet.injury(id))),targets:[],duty:[]}
  slots.push(slot)
  if(dining||night||!homes.length)continue
  const hour=((round*40+18-i*20)%720+720)%720/30
  const nearMeal=[7,12,18].some(h=>Math.abs(hour-h)<1.25)
  // Leave some off-peak rounds free for visits between sleepers.
  if(!nearMeal&&all.length>1&&round%3===0)continue
  const first=(round+i+1)%homes.length
  for(let j=0;j<Math.min(2,homes.length);j++){
   const c=homes[(first+j)%homes.length]
   const main=homes.length===1?nearMeal||round%3===1:j===0
   if(!main&&!workshop.attached)continue
   const place=main?'主车厢':'工厂'
   const candidates=c.ids.map((_,n)=>n).filter(n=>n%2===i&&!fleet.injury(c.ids[n])&&!fleet.chefOnDuty(c.ids[n],minutes))
   if(!candidates.length)continue
   const worker=candidates[Math.floor(round/2)%candidates.length]
   slot.duty[c.index]=worker
   slot.targets[c.index]=place
   if(t>=11&&t<27)visits.push({id:c.ids[worker],boost:.3*fleet.workRate(c.ids[worker]),name:c.people[worker],place,t,meal:false,clock,working:t>=14&&t<24})
  }
  if(slot.targets.length)slot.exchange=false
 }
 if(dining)for(const c of all)for(const id of c.ids){
  const diner=fleet.mealVisit(id,minutes)
  if(diner)visits.push(diner)
 }
 for(const c of all)for(const id of c.ids){
  const cook=fleet.chefVisit(id,minutes)
  if(cook)visits.unshift(cook)
 }
 return {slots,visits}
}
function dressResident(a,id){
 const {npc,h}=a
 npc.applyLook({code:['02011000','11120101','24102012','01210020','13021010','20000000'][id%6],gender:+[0,2,5].includes(id%6),dye:[1,4,2,0,5,3][id%6]})
 for(const i of [5,6])npc.parts[i].forEach(p=>p.visible=false)
 h.scale.set(h.scale.x,1,1).multiplyScalar(.255+(id%2)*.013)
 a.id=id;a.phase=0;a.sleep=0
}
function visitingResident(){
 const npc=createScavenger(),h=npc.hero,a={npc,h}
 const root=new T.Group(),bowl=group(root),hammer=group(root),book=group(root),ladle=group(root)
 root.add(h)
 cyl(ladle,0,0,0,.01,.245,oak)
 mesh(ladle,houseOrb,0,-.126,0,.027,.037,.027,steel)
 cyl(bowl,0,0,0,.06,.053,jade)
 cyl(bowl,0,.029,0,.063,.012,linen)
 for(let i=-1;i<=1;i++)mesh(bowl,houseOrb,.027*i,.04,0,.026,.016,.027,i?cream:berry)
 cyl(hammer,0,0,0,.012,.168,oak)
 box(hammer,0,.076,0,.099,.038,.047,steel)
 for(const d of [-1,1]){
  const page=group(book,d*.046,0,0);page.rotation.z=d*.35
  box(page,0,0,0,.093,.014,.138,berry);box(page,0,.013,0,.089,.011,.13,linen)
  for(let j=-2;j<=2;j++)box(page,0,.02,j*.019,.054,.002,.004,iron)
 }
 const tag=document.createElement('canvas');tag.width=384;tag.height=76
 const map=new T.CanvasTexture(tag);map.colorSpace=T.SRGBColorSpace
 const badge=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,toneMapped:false}))
 badge.renderOrder=13;badge.scale.set(.836,.166,1);root.add(badge)
 let key='',path,goal,label
 const palm=new T.Vector3()
 function show(v,factory,parent,layout,route,avoid,using){
  const {id,name,t,clock,working,meal,waiting,chef}=v
  const k=chef?19:factory?null:meal?(layout.has(24)&&avoid!==24&&using!==24?24:19):layout.has(25)?25:26
  const q=k!==avoid&&k!==using&&layout.get(k)
  const next=id+'-'+factory+'-'+k
  if(key!==next||goal!==q){
   key=next;goal=q;parent.add(root);dressResident(a,id)
   if(factory)h.scale.multiplyScalar(1.23)
   const start={x:factory?.137:(meal?(id%2-.5)*.24:0),z:1.22}
   path=factory?[start,{x:.137,z:-.75}]:[start,...(route(start,q||{x:.36,z:-.31,w:.03,d:.03,a:0})||route(start,{x:0,z:.55,w:.03,d:.03,a:0})||[])]
   h.rotation.y=PI
  }
  root.visible=true
  const u=clamp(Math.min(t-11,27-t)/3,0,1)*(path.length-1)
  const n=Math.floor(u),p=path[n],b=path[n+1]||p
  const x=p.x+(b.x-p.x)*(u-n),z=p.z+(b.z-p.z)*(u-n)
  const sit=k===24&&q&&path.length>1?smooth(Math.min(t-14,24-t)/.7):0
  const dx=x-h.position.x,dz=z-h.position.z
  const moving=!working&&Math.hypot(dx,dz)>.00001
  const angle=sit?q.a:moving?Math.atan2(dx,dz):factory?PI/2:q?Math.atan2(q.x-x,q.z-z):-.32
  h.rotation.y+=Math.atan2(sin(angle-h.rotation.y),cos(angle-h.rotation.y))*.32
  h.position.set(x,.038,z)
  if(sit){
   h.position.x+=(q.x+.055*sin(q.a)-x)*sit
   h.position.z+=(q.z+.055*cos(q.a)-z)*sit
   h.position.y+=.057*sit+.07*sin(PI*sit)
  }
  if(moving)a.phase+=Math.hypot(dx,dz)*21
  const beat=.5+.5*sin(clock*5),act=+working
  const radio=!factory&&!meal&&k===25&&q&&path.length>1
  npc.animate({phase:a.phase,stride:+moving,pace:moving?2.7:0,clock,load:0,bend:act*(factory?.31:radio?0:.11),
   reach:radio?0:act*.78,stroke:factory||chef?act*sin(clock*5):0,raise:0,service:act*(factory||meal||chef?beat:0),
   stepOff:0,working:true,sit,focus:act,lookSide:radio?sin(clock*3):0})
  bowl.visible=book.visible=hammer.visible=ladle.visible=false
  if(working&&!radio){
   const item=chef?ladle:factory?hammer:meal?bowl:book
   item.visible=true
   root.worldToLocal(npc.hands[1].getWorldPosition(item.position))
   if(!factory&&!chef)item.position.lerp(root.worldToLocal(npc.hands[0].getWorldPosition(palm)),.5)
   item.position.y+=factory?.038:meal?.018:0
   item.rotation.set(factory?-.82*beat:meal?0:-.48,h.rotation.y,0,'YXZ')
  }
  badge.position.set(clamp(h.position.x,-.46,.46),factory?.82:.86,h.position.z)
  const text=name+' · '+(chef?'备餐':meal&&waiting?t<14?'来吃饭':'等吃饭':!working?t<14?'进门':'回宿舍':factory?'加工 +'+Math.round(v.boost*100)+'%':meal?'吃饭':radio?'听广播':'看书')
  if(label!==text){
   label=text
   const c=tag.getContext('2d');c.clearRect(0,0,384,76)
   c.fillStyle='#133934';c.beginPath();c.roundRect(2,2,380,72,32);c.fill()
   c.fillStyle='#ffdf96';c.font='bold 42px sans-serif';c.textAlign='center';c.fillText(text,192,53,356);map.needsUpdate=true
  }
 }
 return {show,hide(){root.visible=false},blocked(x,z,p){
  const b=h.position,d=Math.hypot(x-b.x,z-b.z)
  return root.visible&&d<.202&&d<Math.hypot(p.x-b.x,p.z-b.z)
 }}
}

// One cutaway and two reusable actors serve the currently visited sleeper.
function sleeperInterior(stage,deck,overlaps,radius){
 const root=group(stage)
 root.add(deck.clone())
 const prop=(k,x,z,size,angle=0,y=.03)=>{
  const item=model(k)
  item.scale.setScalar(size);item.rotation.y=angle
  item.position.set(x,y+item.userData.size[1]*size/2,z);root.add(item)
  return item
 }
 const trim=group(root)
 box(trim,0,.28,-1.409,1.95,.52,.06,jade)
 box(trim,0,.54,-1.41,1.99,.045,.09,oak)
 for(const d of [-1,1]){
  box(trim,d*.958,.104,0,.049,.16,2.84,oak)
  box(trim,d*.958,.191,0,.066,.035,2.84,brass)
  box(trim,d*.55,.357,-1.371,.56,.28,.021,cream)
  box(trim,d*.55,.357,-1.353,.51,.235,.018,0x6096a1)
  box(trim,d*.55,.357,-1.337,.022,.24,.018,cream)
 }
 const plan=dormPlan(root,prop,overlaps,radius)
 box(trim,0,.03,-.035,.48,.008,1.97,0x37605c)
 for(const d of [-1,1]){
  box(trim,d*.206,.035,-.035,.018,.004,1.97,linen)
  for(let j=0;j<3;j++)box(trim,0,.035,d*(.8+j*.064)-.035,.46,.004,.021,linen)
 }
 batchParts(trim)
 const palm=new T.Vector3()
 const actors=[]
 function actor(){
  const npc=createScavenger(),h=npc.hero
  root.add(h)
  const cup=prop(35,0,0,.32),book=group(root),tool=group(root)
  for(const s of [-1,1]){
   const page=group(book,s*.045,0,0);page.rotation.z=s*.35
   box(page,0,0,0,.09,.012,.122,berry);box(page,0,.011,0,.085,.011,.117,linen)
   for(let j=-2;j<=2;j++)box(page,0,.018,j*.017,.053,.002,.004,oak)
  }
  cyl(tool,0,0,0,.012,.155,steel)
  box(tool,0,.071,0,.09,.034,.044,graphite)
  return {npc,h,book,cup,tool,sleep:0}
 }
 const edit=document.createElement('div')
 edit.id='dormEditor';edit.hidden=true
 edit.innerHTML='<span>拖动家具摆放</span><input type="range" min="-180" max="180" aria-label="旋转家具"><button>撤销</button><button>重置</button>'
 $('cabinUI').append(edit)
 const [undo,reset]=edit.querySelectorAll('button'),turn=edit.querySelector('input'),hint=edit.querySelector('span')
 const selection=group(root),lineMat=new T.MeshBasicMaterial({color:0xffdd80,depthTest:false})
 for(const side of [-1,1]){
  box(selection,side,.058,0,.045,.01,2,lineMat).renderOrder=10
  box(selection,0,.058,side,2,.01,.045,lineMat).renderOrder=10
 }
 selection.visible=false
 let chosen,drag,history=[],paths,all
 const beds=document.createElement('div')
 beds.id='dormBeds';beds.hidden=true
 beds.innerHTML='<span></span><button></button><button></button><button>收起</button>'
 $('cabinUI').append(beds)
 const [addBed,bunk,removeBed]=beds.querySelectorAll('button')
 function bedMenu(){
  const n=plan.items.reduce((sum,o)=>sum+(o.level||0),0)
  beds.firstChild.textContent=n+' 床位'+(visit.medicalBed?' · 1 张医护床':'')
  const cost=fleet.spareBeds?'库存 '+fleet.spareBeds:'3 废钢'
  addBed.textContent='加床 · '+cost
  const bed=chosen?.k===9
  bunk.hidden=removeBed.hidden=!bed
  bunk.textContent=chosen?.level===2?'拆上铺':'加上铺'
  if(bed){
   addBed.textContent='加床'
   if(chosen.level!==2)bunk.textContent+=' · '+cost
  }
 }
 function modifyBed(action){
  if(drag)return
  const before=plan.snapshot()
  let o=chosen,cost=1
  if(action==='new'){
   o=plan.propose()
   if(!o){select(null,'没有空地');return}
  }else{
   const n=action==='remove'?0:3-o.level
   cost=n-o.level;plan.level(o,n)
  }
  if(!fleet.changeBed(cost)){
   plan.restore(before);select(chosen,'废钢不足');return
  }
  history=[];select(o.level?o:null);commit()
  if(visit.places.some(b=>!b))hint.textContent='有人打地铺'
 }
 addBed.onclick=()=>modifyBed('new')
 bunk.onclick=()=>modifyBed('bunk')
 removeBed.onclick=()=>modifyBed('remove')
 function select(o,message=''){
  chosen=o;bedMenu();selection.visible=!!o;turn.disabled=!o;undo.disabled=!history.length
  hint.textContent=message||(o?types[o.k]:'拖动家具')
  if(!o)return
  turn.value=Math.round(o.a*180/PI)
  selection.position.set(o.x,0,o.z);selection.rotation.y=o.a
  selection.scale.set(o.w+.01,1,o.d+.01)
  lineMat.color.setHex(message?0xff6550:0xffdd80)
 }
 function commit(before){
  const reason=chosen&&plan.error(chosen)
  const next=!reason&&plan.routes()
  if(!next){
   plan.restore(before);select(chosen,reason||'床或工作台走不到');return
  }
  paths=next
  if(before)history.push(before)
  visit.save(plan.snapshot());refreshPeople();select(chosen);tripSave.write(true)
 }
 function cancel(){
  if(drag){plan.restore(drag.before);drag=null;select(chosen)}
 }
 function begin(e,ray,p){
  if(drag||!p||e.button!==0)return
  let hit=ray.intersectObjects(plan.items.filter(o=>o.mesh.visible).map(o=>o.mesh),true)[0]?.object
  let o
  while(hit&&!o){o=plan.items.find(i=>i.mesh===hit);hit=hit.parent}
  if(!o&&!chosen)return
  select(o||chosen)
  drag={id:e.pointerId,dx:o?o.x-p.x:0,dz:o?o.z-p.z:0,before:plan.snapshot()}
  e.currentTarget.setPointerCapture(e.pointerId)
  if(!o)move(e,p)
 }
 function move(e,p){
  if(!drag||drag.id!==e.pointerId||!p)return
  plan.pose(chosen,[p.x+drag.dx,p.z+drag.dz,chosen.a])
  select(chosen,plan.error(chosen))
 }
 function end(e){
  if(!drag||drag.id!==e.pointerId)return
  if(e.type!=='pointerup')return cancel()
  const before=drag.before;drag=null
  if(JSON.stringify(before)!==JSON.stringify(plan.snapshot()))commit(before)
 }
 let rotation
 turn.oninput=()=>{
  if(!chosen||drag)return
  rotation??=plan.snapshot()
  plan.pose(chosen,[chosen.x,chosen.z,+turn.value*PI/180])
  select(chosen,plan.error(chosen))
 }
 turn.onchange=()=>{if(rotation)commit(rotation);rotation=null}
 undo.onclick=()=>{cancel();if(history.length){plan.restore(history.pop());select(null);commit()}}
 reset.onclick=()=>{cancel();const before=plan.snapshot();plan.items.forEach((o,i)=>{if(i<11)plan.pose(o,o.start)})
  if(plan.items.some(o=>o.mesh.visible&&plan.error(o))){plan.restore(before);select(null,'请先挪开加床');return}
  select(null);commit(before)}
 function editing(on){
  cancel();turn.onchange();select(null);edit.hidden=beds.hidden=!on
  for(const actor of actors)actor.h.visible=actor.cup.visible=actor.tool.visible=actor.book.visible=false
 }
 let visit
 function refreshPeople(){
  all=fleet.cabins();visit=all[visit.index]
  const count=Math.max(2,visit.people.length)
  while(actors.length<count)actors.push(actor())
  const used=[]
  for(const a of actors){
   const spot=paths.free.find(n=>Math.abs(n.x)<.76&&Math.abs(n.z)<.88&&used.every(b=>Math.hypot(n.x-b.x,n.z-b.z)>.34))||paths.free[0]
   used.push(spot)
   const path=[]
   for(let p=spot;p;p=p.prev)path.unshift({x:p.x,z:p.z})
   path.forEach((p,i)=>p.len=i*.072)
   a.floor={o:{x:spot.x,z:spot.z-.15,a:0},path,end:spot,total:path.at(-1).len}
  }
 }
 function enter(info){
  visit=info;root.visible=true
  plan.restore(info.layout);paths=plan.routes()
  if(!paths){plan.restore();paths=plan.routes()}
  refreshPeople();history=[];editing(false)
  for(const a of actors){a.id=-1;a.sleep=0}
 }
 function follow(route,u){
  const d=route.total*clamp(u,0,1)
  const j=route.path.findIndex((p,i)=>i&&p.len>=d)
  if(j<1)return route.end
  const a=route.path[j-1],b=route.path[j],f=(d-a.len)/(b.len-a.len)
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
 }
 // Clock-based transfers keep the same person in just one cabin across switches and reloads.
 function tick(dt,minutes){
  if(!edit.hidden)return
  const {slots}=residentShifts(minutes,all)
  const labels=[]
  actors.forEach((a,i)=>{
   const {npc,h,book,cup,tool}=a
   book.visible=cup.visible=tool.visible=false
   if(fleet.chefVisit(visit.ids[i],minutes)){h.visible=false;labels.push(visit.people[i]+' · 厨房备餐');return}
   if(fleet.mealVisit(visit.ids[i],minutes)){h.visible=false;labels.push(visit.people[i]+' · 去主车厢吃饭');return}
   const shift=slots[i%2],onDuty=shift.duty[visit.index]===i
   const {clock}=shift,care=fleet.status(visit.ids[i]),night=shift.night||!!care
   const t=i<2||onDuty?shift.t:33
   const exchange=i<2&&shift.exchange
   const away=onDuty&&shift.targets[visit.index]
   if(away&&t>=10&&t<28){
    h.visible=false;labels.push(visit.people[i]+' · '+away);return
   }
   const guest=exchange&&t>=11&&t<27
   const source=guest?(visit.index+all.length-1)%all.length:visit.index
   const id=all[source].ids[i],name=all[source].people[i]
   const absent=exchange&&(t>=10&&t<11||t>=27&&t<28)
   h.visible=!!name&&!absent
   if(!h.visible){
    if(absent&&visit.people[i])labels.push(visit.people[i]+' · 换车厢')
    else if(guest&&visit.people[i])labels.push(visit.people[i]+' 去了'+all[(visit.index+1)%all.length].name)
    return
   }
   const changed=id!==a.id
   if(changed)dressResident(a,id)
   const patient=visit.medicalBed&&visit.ids.find(id=>fleet.injury(id))
   const slot=patient===id?visit.medicalBed:visit.places[i]
   const bed=slot?paths.find(p=>p.o===plan.items[slot.j]):a.floor
   const desk=i<2?paths.find(p=>p.o===plan.items[i*5+1]):a.floor
   const work=!night&&(t<6||t>=15&&t<20)
   const drink=!night&&t>=20&&t<23,read=!night&&t>=32&&t<36
   const next=all[(visit.index+1)%all.length]
   let dest=desk,progress=1,activity='修零件'
   if(night){dest=bed;activity=care?care:slot?slot.level?'上铺睡觉':'睡觉':'打地铺'}
   else if(t>=36){dest=desk;progress=(t-36)/4;activity='去工作台'}
   else if(t>=32){dest=bed;activity='看书'}
   else if(t>=28){dest=bed;progress=(t-28)/4;activity='回床边'}
   else if(t>=23){progress=(27-t)/4;activity=guest?'回家':'去门口'}
   else if(t>=20)activity='喝水'
   else if(t>=15)activity=guest?'帮忙修理':'修零件'
   else if(t>=11){progress=(t-11)/4;activity=guest?'来帮忙':'去工作台'}
   else if(t>=6){progress=(10-t)/4;activity=away?'去'+away:exchange?'去'+next.name:'去门口'}
   // Walk from the bedside back to the entry before starting the next shift.
   if(!night&&t>=36){
    if(t<38){dest=bed;progress=(38-t)/2}
    else progress=(t-38)/2
   }
   if(!night&&t>=27&&t<28){dest=bed;progress=0}
   const pos=follow(dest,progress)
   const ox=h.position.x,oz=h.position.z
   if(night&&(changed||!dt))a.sleep=1
   a.sleep=clamp(a.sleep+(night?1:-1)*dt*.65,0,1)
   const sleep=smooth(a.sleep),awake=1-sleep
   const move=!night&&!work&&!read&&!drink
   const o=dest.o
   const x=pos.x*awake+(o.x+.29*sin(o.a))*sleep,z=pos.z*awake+(o.z+.29*cos(o.a))*sleep
   const dx=x-ox,dz=z-oz
   const distance=Math.hypot(dx,dz)
   if(move&&distance<.17)a.phase+=distance*21
   const angle=sleep?o.a:move&&distance>.0001?Math.atan2(dx,dz):read?Math.atan2(-x,.35-z):Math.atan2(o.x-x,o.z-z)
   const diff=angle-h.rotation.y
   h.rotation.y+=Math.atan2(sin(diff),cos(diff))*(changed||!dt?1:1-Math.exp(-dt*15))
   h.rotation.order='YXZ';h.rotation.x=-PI/2*sleep
   const height=!slot ? .099 : slot.level ? .961 : .412
   h.position.set(x,.038+height*sleep+.058*sin(PI*sleep),z)
   const action=night||move?0:awake
   const beat=.5+.5*sin(clock*5)
   const walking=move&&distance>.0001?awake:0
   npc.animate({phase:a.phase,stride:walking,pace:walking*2.5,clock,load:0,bend:action*(work?.32:read?.17:.06),
    reach:action*(work?.85:.72),stroke:work?action*sin(clock*5):0,raise:0,
    service:work?action*beat:drink?action*beat:0,
    stepOff:0,working:true,sleep,focus:action,stretch:0})
   const object=work?tool:drink?cup:read?book:null
   if(object&&action>.01){
    object.visible=true;object.scale.setScalar(action*(drink?.32:1))
    root.worldToLocal(npc.hands[1].getWorldPosition(object.position))
    if(!work)object.position.lerp(root.worldToLocal(npc.hands[0].getWorldPosition(palm)),.5)
    object.position.y+=work?.025:drink?.017:0
    object.rotation.set(read?-.48:work?-.74*beat:0,h.rotation.y,0,'YXZ')
    object.position.x+=sin(h.rotation.y)*(work?.025:.012)
    object.position.z+=cos(h.rotation.y)*(work?.025:.012)
   }
   labels.push((guest?(source+2)+' 号来访 · ':'')+name+' '+activity)
  })
  setHudText('vitals',labels.join('　')||'暂时无人')
 }
 function blocked(x,z){
  return plan.blocked(x,z)||actors.some(({h})=>h.visible&&Math.hypot(x-h.position.x,z-h.position.z)<.23)
 }
 return {enter,tick,blocked,editing,begin,move,end,cancel,get editingNow(){return !edit.hidden},
  exit(){editing(false);root.visible=false}}
}

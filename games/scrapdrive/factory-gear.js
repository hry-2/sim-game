'use strict'
const factoryGear=(()=>{
 const regionalRecipes={
  heatGuard:{material:'heatAlloy',label:'耐热合金块',source:'赤岩荒原 · 熔渣砸车怪',name:'合金护板',cost:6,detail:'自动安装 · 怪物砸车伤害 −40%'},
  saltCooler:{material:'saltCrystal',label:'盐壳结晶',source:'白石旱湖 · 盐壳伏击怪',name:'盐晶冷藏箱',cost:4,detail:'摆进生活车厢 · 冷藏 +3 格'},
  sonicRepeller:{material:'signalCoil',label:'旧信号线圈',source:'灰沙丘陵 · 灰丘哨怪',name:'声波驱散器',cost:5,detail:'打断 9 米内的怪物 · 冷却 20 秒'}
 }
 const recipes=[
  ['spare','备胎',3,'占 1 格 · 停车换胎'],
  ['kits','维修包',4,'占 1 格 · 修复 24 点车况'],
  ['frame','空车厢底盘',6,'一条普通旧胎 · 挂接后再改造'],
  ['kitchenFridge','厨房冰箱',8,'压缩机 ×1 · 摆进生活车厢后冷藏 +4 格',true],
  ['rack','储物架',6,'安装后仓库 +4 格',true],
  ['cargoTrailer','仓储车厢',10,'仓库 +10 格 · 增加 1 节车厢',true],
  ['bed','折叠床',3,'到宿舍编辑里放置'],
  ['bumper','加强保险杠',8,'撞怪时车损减少 40%',true],
  ['cart','折叠手推车',5,'一次搬两件家具 · 遇险先放下',true],
  ['winch','便携绞盘',7,'停车后拉开挡路的废车',true],
  ['filter','车载净水器',5,'把浑水过滤成饮水',true],
  ['sorterTrailer','分拣车厢',12,'居民分拣旧胎并送往压胎车厢',true],
  ['sorter','分拣台',7,'居民拆指定旧胎 · 产钢锭和橡胶',true],
  ['clinic','医护床',6,'占用 1 个宿舍床位 · 缩短治疗',true],
  ...Object.entries(regionalRecipes).map(([id,r])=>[id,r.name,r.cost,r.detail,true])
 ]
 const requirements={
  rack:['home','从民宅搬一件家具回车上'],
  bed:['home','从民宅搬一件家具回车上'],
  cart:['home','从民宅搬一件家具回车上'],
  bumper:['garage','从汽修厂拿到一个车辆零件'],
  winch:['garage','从汽修厂拿到一个车辆零件'],
  filter:['water','带回一瓶浑水并装车'],
  sorterTrailer:['line','招募一名居民，压出第一条强化胎'],
  sorter:['line','招募一名居民，压出第一条强化胎'],
  clinic:['injury','让一名受伤居民回到车上']
 }
 const state=()=>tripSave.supplies.gear??={}
 const amount=id=>journey?(tripSave.supplies.gear?.[id]||0):0
 const hasResident=()=>!!(fleet.population||livingRoom.crew.joined)
 const stored=()=>amount('kits')+amount('spare')+amount('beds')
 const needsRoom=id=>['kits','spare','bed'].includes(id)
 const close=()=>!expedition.active||Math.abs(expedition.actor.x)<3.3&&Math.abs(expedition.actor.z)<3.6
 const disabled=()=>Math.abs(v)>.09||Math.abs(side)>.09||!!job||expedition.occupied
 const save=()=>tripSave.write(true)
 function learn(key){
  const gear=state()
  const learned=gear.learned??={}
  if(learned[key])return
  learned[key]=true
  save()
 }
 function discoverMaterial(material){
  const id=Object.keys(regionalRecipes).find(key=>regionalRecipes[key].material===material)
  if(!id)return
  const learned=state().learned??={}
  learned[id]=true
 }
 function knowsRegional(id){
  const {material}=regionalRecipes[id]
  const supplies=tripSave.supplies
  return !!(supplies.gear?.learned?.[id]||supplies.goods?.includes(material)||supplies.food?.includes(material))
 }
 function smashDamage(damage){
  if(!amount('heatGuard'))return damage
  const reduced=Math.max(1,Math.floor(damage*.6))
  if(reduced<damage)journey.missions.mark('usedHeatGuard')
  return reduced
 }
 function checkProgress(){
  if(!journey)return
  const supplies=tripSave.supplies
  const learned=supplies.gear?.learned
  if(!learned?.home&&journey.houses.some(home=>home.taken>0))learn('home')
  if(!learned?.garage&&supplies.garageEngine)learn('garage')
  if(!learned?.water&&supplies.goods.some(k=>k==='dirtyWater'||k==='cleanWater'))learn('water')
  if(!learned?.line&&hasResident()&&livingRoom.batch.made>0)learn('line')
  if(!learned?.injury&&journey.missions.hasEvent('fieldCured'))learn('injury')
 }
 function missing(id){
  const requirement=requirements[id]
  return requirement&&!state().learned?.[requirement[0]]?requirement[1]:''
 }
 function capacityNote(id){
  const extra=id==='rack'?4:10,slot=Number(id==='cargoTrailer')
  return '货位 '+cap()+' → '+(cap()+extra)+'（+'+extra+'） · 车厢 '+fleet.count()+' → '+(fleet.count()+slot)+' 节'
 }
 function loadCargoTrial(id){
  if(!journey.cargoTrial)return
  const shipping=['wire','wire',...Array(8).fill('safe')]
  for(const item of shipping)marketRaid.inventory.receive(item,true)
  state().trialChoice=id
  say('已装 '+totalLoad()+' 格 · 返公路，开到交易站')
 }
 function compressorInStorage(){
  return (journey.market.state.items||[]).find(item=>item.kind==='coil'&&item.at==='store')
 }
 function adjustedCost(id,price){
  return ['frame','cargoTrailer','sorterTrailer'].includes(id)?price:proficiency.makingCost(price)
 }
 const costFor=id=>adjustedCost(id,recipes.find(recipe=>recipe[0]===id)[2])
 function craft(id){
  checkProgress()
  const recipe=recipes.find(r=>r[0]===id)
  const regional=regionalRecipes[id],goods=tripSave.supplies.goods??[]
  const materialIndex=regional?goods.indexOf(regional.material):-1
  if(regional&&materialIndex<0)return false
  if(!recipe||!workshop.attached||missing(id))return false
  const [,name,price,,unique]=recipe
  if(id==='frame')return fleet.buildFrame()
  if(journey.cargoTrial&&amount('trialChoice'))return false
  const trailer=id==='cargoTrailer',sortingTrailer=id==='sorterTrailer'
  const cost=trailer&&fleet.storedCargo||sortingTrailer&&fleet.sorter&&!fleet.sorter.attached?0:adjustedCost(id,price)
  if(metal<cost||unique&&amount(id)||needsRoom(id)&&roomLeft()<1)return false
  if(sortingTrailer){
   if(!fleet.connectSorter())return false
   metal-=cost;if(cost)proficiency.gain('making',proficiency.makingXp(price));journey.missions.mark('factoryCraft');say('分拣车厢已挂接');save();return true
  }
  if(id==='kitchenFridge'&&!compressorInStorage())return false
  if(id==='clinic'&&fleet.cabins().reduce((n,c)=>n+c.beds.length,0)<2)return false
  if(trailer){
   if(!fleet.buildCargo())return false
   metal-=cost;if(cost)proficiency.gain('making',proficiency.makingXp(price));loadCargoTrial(id);say('仓储车厢已挂接 · 货位 +10');journey.missions.mark('factoryCraft');save();return true
  }
  metal-=cost
  const gear=state()
  if(id==='kitchenFridge')compressorInStorage().at='used'
  if(regional){
   discoverMaterial(regional.material)
   goods.splice(materialIndex,1)
  }
  const key=id==='bed'?'beds':id
  gear[key]=amount(key)+1
  if(regional)bag.forEach(stow)
  say(id==='saltCooler'?'冷藏箱已造好 · 到生活车厢摆放':id==='kitchenFridge'?'厨房冰箱已造好 · 到生活车厢摆放':name+'已'+(unique?'安装':'入库'))
  if(id==='rack')loadCargoTrial(id)
  proficiency.gain('making',proficiency.makingXp(price,!!regional))
  journey.missions.mark('factoryCraft')
  save();return true
 }
 function useBed(){
  if(!amount('beds'))return false
  state().beds--;return true
 }
 function impact(load){
  if(!journey)return
  const previous=amount('wear')
  state().wear=Math.min(100,previous+load*proficiency.tireWear())
  if(previous<100&&state().wear===100)say('轮胎损坏 · 停车后打开仓库换备胎',4)
 }
 function newTires(){if(journey&&amount('wear'))state().wear=0}
 function fitTire(){
  if(!amount('spare')||!amount('wear')||disabled()||!close())return
  state().spare--;state().wear=0;journey.missions.mark('fitSpare');say('备胎已换上');save()
 }
 function repair(){
  const supplies=tripSave.supplies
  if(!amount('kits')||disabled()||!close()||supplies.hull>=100)return
  const stalled=supplies.hull===0
  state().kits--;supplies.hull=Math.min(100,supplies.hull+24)
  journey.missions.mark('useRepairKit')
  if(stalled)journey.missions.mark('restartEngine')
  say('维修包已使用 · 车况 '+supplies.hull);save()
 }
 function filter(){
  if(!amount('filter'))return false
  const goods=tripSave.supplies.goods,index=goods.indexOf('dirtyWater')
  if(index<0)return false
  goods[index]='cleanWater';journey.missions.mark('filterWater');say('净水完毕 · 饮水已入库');save();return true
 }
 function sortable(){
  return bag.filter(o=>o.k===1&&o.l===1&&!o.rare&&!o.forged)
 }
 function queue(o){
  if(!amount('sorter')||!hasResident()||amount('sorting')||!sortable().includes(o))return
  consume(o);bag.forEach(stow);selected=Math.max(0,Math.min(selected,bag.length-1))
  state().sorting=8;save()
 }
 function materials(){return amount('ingots')>0&&amount('rubber')>=3}
 function takeMaterials(){
  if(!materials())return false
  state().ingots--;state().rubber-=3;return true
 }
 const line=()=>state().productionLine??={on:false,stage:'idle',left:0,pressGoal:0,made:0}
 const lineActive=()=>!!(amount('productionLine')&&(line().stage!=='idle'||line().pressGoal))
 function productionWorker(){
  if(fleet.atMeal())return -1
  for(let id=0;id<fleet.population;id++){
   if(!fleet.injury(id)&&!fleet.chefOnDuty(id)&&!window.marketRaid?.field.away(id))return id
  }
  if(livingRoom.crew.joined&&!livingRoom.crew.order&&livingRoom.crew.soup!==1)return fleet.population
  return -1
 }
 let courier=null,walkTime=0
 const points=[]
 function animateCourier(path,progress,id,dt){
  if(!courier){
   const npc=createScavenger(),h=npc.hero
   courier={npc,h,id:-1}
   scene.add(h)
   const crate=group(npc.hands[0],0,.13,.31)
   box(crate,0,0,0,.56,.28,.38,brass)
   for(const x of [-.17,.17])box(crate,x,0,0,.045,.30,.41,steel)
  }
  if(courier.id!==id){dressResident(courier,id);courier.h.scale.multiplyScalar(3.6)}
  const segment=Math.min(path.length-2,Math.floor(progress*(path.length-1)))
  const fraction=progress*(path.length-1)-segment
  const point=i=>{
   points[i]??=new T.Vector3()
   return path[i].localToWorld(points[i].set(1.23,1.61,0))
  }
  const from=point(segment),to=point(segment+1)
  courier.h.position.copy(from).lerp(to,fraction)
  courier.h.rotation.y=Math.atan2(to.x-from.x,to.z-from.z)
  courier.h.visible=true
  walkTime+=dt
  courier.npc.animate({phase:walkTime*13,stride:1,pace:1.8,clock:walkTime,load:1,bend:.17,reach:.18,stroke:0,raise:0,stepOff:0,working:true})
 }
 function productionLabel(){
  const order=line()
  const presses=order.pressGoal?'压胎 '+Math.ceil(livingRoom.batch.left)+'秒':''
  const transfers=order.stage==='sort'?'分拣 '+Math.ceil(order.left)+'秒':
   order.stage==='carry'?'送材料 '+Math.ceil(order.left)+'秒':
   order.stage==='ready'?(livingRoom.deliveredBlock()||'材料待接收'):order.on?'等旧胎或居民':''
  return [transfers,presses,'已产 '+order.made].filter(Boolean).join(' · ')
 }
 function runProduction(dt){
  productionHud.hidden=true
  if(courier)courier.h.visible=false
  if(!fleet.sorter?.attached||!workshop.attached)return
  const order=line(),worker=productionWorker()
  let changed=false
  if(order.pressGoal&&livingRoom.batch.made>=order.pressGoal){
   order.pressGoal=0;order.made++
   say('联线生产 · 强化胎已入库 '+order.made+' 条')
   journey.missions.mark('dualFactory');changed=true
  }
  if(order.stage==='idle'&&order.on&&worker>=0&&!job&&roomLeft()>=0){
   const tire=sortable().find(o=>!o.broken)
   if(tire){
    consume(tire);bag.forEach(stow)
    selected=Math.max(0,Math.min(selected,bag.length-1))
    order.stage='sort';order.left=6;changed=true
   }
  }else if(order.stage==='sort'&&worker>=0){
   for(const roller of fleet.sorter.rollers)roller.rotateX(dt*9)
   order.left=Math.max(0,order.left-dt*fleet.workRate(worker))
   if(!order.left){
    order.stage='carry';order.left=order.duration=Math.min(11,2+fleet.productionPath().length*.85);changed=true
   }
  }else if(order.stage==='carry'&&worker>=0){
   order.left=Math.max(0,order.left-dt*fleet.workRate(worker))
   const path=fleet.productionPath()
   if(path.length>1)animateCourier(path,1-order.left/order.duration,worker,dt)
   if(!order.left){order.stage='ready';changed=true}
  }else if(order.stage==='ready'&&!order.pressGoal&&worker>=0){
   if(livingRoom.pressDelivered()){
    order.pressGoal=livingRoom.batch.made+1
    order.stage='idle';changed=true
   }
  }
  if(order.on||lineActive()){
   productionHud.hidden=false
   setHudText(productionHud.id,productionLabel())
  }
  if(changed){
   save()
   if(dialog.open&&factory)render()
  }
 }
 let pulling=null
 const ropeMat=new T.LineBasicMaterial({color:0xe0b579})
 const rope=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),ropeMat)
 rope.frustumCulled=false;rope.visible=false;scene.add(rope)
 const rack=group(chassis),guard=group(chassis)
 for(const x of [-.69,.69])for(const z of [.66,1.42])box(rack,x,1.89,z,.07,.54,.07,steel)
 for(const y of [1.69,2.06])box(rack,0,y,1.05,1.45,.06,.86,petrol)
 box(guard,0,.72,-2.73,2.13,.23,.21,steel)
 for(const x of [-.76,.76]){
  box(guard,x,.63,-2.76,.12,.52,.25,iron)
  box(guard,x,.87,-2.77,.20,.08,.16,brass)
 }
 const alloy=group(chassis)
 for(const d of [-1,1]){
  box(alloy,d*1.17,.78,.9,.10,.34,2.74,0x784633)
  for(const z of [-.14,.43,1,1.57,2.02])cyl(alloy,d*1.229,.8,z,.043,.032,brass,'x')
 }
 rack.visible=guard.visible=alloy.visible=false
 function target(){
  return obstacles.find(o=>!o.hit&&o.s-travel>3&&o.s-travel<10&&Math.abs(o.x)<3.5&&Math.abs(o.x-pos)<4)
 }
 function winch(){
  const wreck=target()
  if(pulling||!wreck||disabled()||expedition.active||!amount('winch'))return
  pulling={wreck,from:wreck.x,to:(Math.sign(wreck.x)||1)*5.4,time:0}
  say('绞盘拉动中 · 保持停车')
 }
 function tick(dt){
  checkProgress()
  if(journey)runProduction(dt)
  rack.visible=!!amount('rack');guard.visible=!!amount('bumper');alloy.visible=!!amount('heatGuard')
  if(amount('sorting')&&workshop.attached&&hasResident()){
   const gear=state()
   gear.sorting=Math.max(0,gear.sorting-dt)
   if(!gear.sorting){
    journey.missions.mark('sortTire')
    gear.ingots=amount('ingots')+1;gear.rubber=amount('rubber')+3
    say('分拣完成 · 钢锭 +1 · 橡胶 +3');save()
    if(dialog.open&&factory)render()
   }
  }
  if(pulling){
   const {wreck,from,to}=pulling
   if(disabled()){pulling=null;rope.visible=false;save();return}
   pulling.time+=dt
   wreck.x=from+(to-from)*smooth(clamp(pulling.time/2.4,0,1))
   const positions=rope.geometry.attributes.position
   positions.setXYZ(0,0,.66,-2.75);positions.setXYZ(1,wreck.x-pos,.62,travel-wreck.s)
   positions.needsUpdate=true;rope.visible=true
   if(pulling.time>=2.4){pulling=null;rope.visible=false;journey.missions.mark('pullWreck');say('废车已拉到路肩');save()}
  }
  if(!journey)return
  winchButton.hidden=!amount('winch')||expedition.active||disabled()||(!pulling&&!target())
  winchButton.disabled=!!pulling
  winchButton.textContent=pulling?'拉动中':'用绞盘'
 }
 const productionHud=document.createElement('output')
 productionHud.id='productionHud';productionHud.hidden=true
 $('hud').querySelector('main').append(productionHud)
 const winchButton=document.createElement('button')
 winchButton.id='winchWreck';winchButton.hidden=true;winchButton.className='plate'
 winchButton.onclick=winch
 $('hud').querySelector('main').append(winchButton)
 const dialog=document.createElement('dialog')
 dialog.id='factoryGear'
 dialog.innerHTML='<header><strong></strong><button aria-label="关闭">×</button></header><section></section>'
 document.body.append(dialog);dialog.querySelector('header button').onclick=()=>dialog.close()
 const rows=dialog.querySelector('section')
 function row(title,detail,label,action,blocked=false){
  const item=document.createElement('article'),text=document.createElement('div')
  const name=document.createElement('b'),desc=document.createElement('small'),button=document.createElement('button')
  name.textContent=title;desc.textContent=detail;text.append(name,desc)
  button.textContent=label;button.disabled=blocked;button.onclick=()=>{action();render()}
  item.append(text,button);rows.append(item)
 }
 let factory=false
 function render(){
  if(factory)checkProgress()
  const scroll=rows.scrollTop
  rows.replaceChildren()
  dialog.querySelector('strong').textContent=factory?(journey.cargoTrial?'选一种扩建 · 废钢 ':'制造 · 废钢 ')+metal:'出行工具'
  if(!factory){
   row('轮胎 '+Math.round(100-amount('wear'))+'%','备胎 '+amount('spare'),'换胎',fitTire,!amount('spare')||!amount('wear')||disabled()||!close())
   row('车况 '+tripSave.supplies.hull,'维修包 '+amount('kits'),'维修',repair,!amount('kits')||tripSave.supplies.hull>=100||disabled()||!close())
   return
  }
  for(const [id,name,price,detail,unique] of recipes){
   const cost=adjustedCost(id,price)
   if(journey.cargoTrial&&!['rack','cargoTrailer'].includes(id))continue
   if(!journey.cargoTrial&&['cargoTrailer','sorterTrailer'].includes(id)&&!(id==='sorterTrailer'&&fleet.sorter?.attached))continue
   const regional=regionalRecipes[id]
   if(regional){
    const built=!!amount(id)
    const inStorage=tripSave.supplies.goods.includes(regional.material)
    const inPack=tripSave.supplies.food.includes(regional.material)
    const known=knowsRegional(id)
    const label=built?(id==='saltCooler'?'已造好':'已安装'):
     inPack&&!inStorage?'先装车':!inStorage?'缺'+regional.label:metal<cost?'缺 '+(cost-metal)+' 废钢':'造 · '+cost+' 废钢'
    const extra=built?'':!known?' · '+regional.source:' · '+regional.label+' ×1'
    row(name,detail+extra,label,()=>craft(id),built||!inStorage||metal<cost)
    continue
   }
   if(id==='frame'){
    const parked=fleet.storedFrame,hasTire=bag.some(o=>o.k===1&&o.l===1&&!o.rare&&!o.broken)
    const blocked=!parked&&(!hasTire||metal<6)
    row(name,detail,parked?'挂回':!hasTire?'缺普通旧胎':metal<6?'缺废钢':'造 · 6 废钢',()=>craft(id),blocked)
    continue
   }
   if(id==='sorterTrailer'&&fleet.sorter){
    const attached=fleet.sorter.attached
    row(name,attached?productionLabel():'停用中 · 可重新挂接',attached?'已挂接':'挂回',()=>craft(id),attached)
    continue
   }
   if(id==='cargoTrailer'){
    const parked=fleet.storedCargo,cost=parked?0:10,chosen=amount('trialChoice')
    row(name,capacityNote(id),
     chosen?'本趟已选择':parked?'挂回':'造 · '+cost+' 废钢',
     ()=>craft(id),metal<cost||!!chosen)
    continue
   }
   if(id==='kitchenFridge'){
    const built=!!amount(id),hasCompressor=!!compressorInStorage()
    const note=built?'到生活车厢 → 热汤厨房摆放':detail+' · 压缩机在超市冰柜'
    row(name,note,built?'已造好':!hasCompressor?'缺压缩机':metal<cost?'缺 '+(cost-metal)+' 废钢':'造 · '+cost+' 废钢',()=>craft(id),built||!hasCompressor||metal<cost)
    continue
   }
   const installed=unique&&amount(id),bedBlocked=id==='clinic'&&fleet.cabins().reduce((n,c)=>n+c.beds.length,0)<2
   const locked=installed?'':missing(id)
   if(locked){
    row(name,'解锁条件 · '+locked+(id==='rack'?' · '+capacityNote(id):''),'未解锁',()=>{},true)
    continue
   }
   const chosen=journey.cargoTrial&&amount('trialChoice')
   const label=installed?'已安装':chosen?'本趟已选择':bedBlocked?'需 2 床':needsRoom(id)&&roomLeft()<1?'仓库已满':'造 · '+cost+' 废钢'
   row(name,id==='rack'?(installed?'仓库 '+cap()+' 格 · '+fleet.count()+' 节车厢':capacityNote(id)):detail,label,()=>craft(id),installed||!!chosen||metal<cost||bedBlocked||needsRoom(id)&&roomLeft()<1)
  }
  if(fleet.sorter?.attached){
   row('联线生产',productionLabel()+' · 只消耗完好的普通 1 级旧胎',line().on?'暂停投料':'开始自动生产',()=>{
    line().on=!line().on;save()
   },!line().on&&!hasResident())
  }
  if(amount('filter')){
   const count=tripSave.supplies.goods.filter(k=>k==='dirtyWater').length
   row('净水','浑水 '+count,'过滤 1 瓶',filter,!count)
  }
  if(amount('sorter')){
   row('分拣库存','钢锭 '+amount('ingots')+' · 橡胶 '+amount('rubber'),
    amount('sorting')?'分拣中':hasResident()?'选择下方旧胎':'需要居民',()=>{},true)
   for(const [i,o] of sortable().entries()){
    row('旧胎 '+(i+1),o.broken?'破损':'1 级普通胎','交给居民',()=>queue(o),!!amount('sorting')||!hasResident())
   }
  }
  rows.scrollTop=scroll
 }
 function open(crafting=false){
  if(!journey||crafting&&!workshop.attached||!crafting&&disabled())return
  factory=crafting;render();if(!dialog.open)dialog.showModal()
 }
 return {amount,stored,costFor,regionalRecipes,knowsRegional,discoverMaterial,smashDamage,canWinch:()=>!!amount('winch')&&!expedition.active&&!disabled()&&!!target(),open,tick,impact,useBed,materials,takeMaterials,craft,newTires,learn,lineActive,lineOwnsPress:()=>!!amount('productionLine')?.pressGoal}
})()

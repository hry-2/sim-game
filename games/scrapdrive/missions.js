'use strict'
// Journey-local progress. Furniture comes from the real layout, never the showroom.
function createMissions(route,pause,clearRoute){
 const board=$('missionBoard'),button=$('missionBtn'),list=$('missionList')
 const effects={slots:0,reach:0,carry:1,tools:1,accel:1}
 const salvaged=new Set()
 const shelter=route.find(6)
 const cats=[6,7,8]
 const wish=route.wish
 const itemNames=items=>items.map(k=>types[k]).join('、')
 const placed=items=>items.filter(k=>livingRoom.placed(k)).length
 const nearbyWreck=()=>[...route.wrecks()].filter(w=>!salvaged.has(w.donor)).sort((a,b)=>Math.abs(a.s-travel)-Math.abs(b.s-travel))[0]
 function at(s,name){
  const delta=s-travel
  return Math.abs(delta)<7?name+' · 已到达':(delta<0?'回程 ':'前方 ')+Math.round(Math.abs(delta))+' m · '+name
 }
 function furnitureHint(items){
  const missing=items.filter(k=>!livingRoom.owns(k)).sort((a,b)=>Math.abs(route.find(a).s-travel)-Math.abs(route.find(b).s-travel))[0]
  if(missing!=null){
   const h=route.find(missing)
   return Math.abs(travel-h.s)<7?'右侧进屋拿'+types[missing]:at(h.s,h.name)
  }
  if(placed(items)<items.length)return '打开车厢摆放'+types[items.find(k=>!livingRoom.placed(k))]
  return at(64,'挂上生活拖车')
 }
 function salvageHint(){
  const wreck=nearbyWreck()
  if(!wreck)return '沿路找下一辆废车'
  return Math.abs(wreck.s-travel)<7?'左侧下车 → 拆轮胎或车门':at(wreck.s,'废车')
 }
 const rewards={
  rack:['折叠货架','车斗多 2 格',()=>effects.slots+=2],
  wrench:['电动扳手','拆车用时缩短 35%',()=>effects.tools=.65],
  boots:['搬运背带','负重步速提高 50%',()=>effects.carry=1.5],
  arm:['加长吊臂','拾取距离增加 1.5 米',()=>effects.reach+=1.5],
  gear:['低速齿轮','起步加速提高 25%',()=>effects.accel*=1.25],
  steel:['回收钢材','立即获得 4 材料',()=>metal+=4],
  crates:['车顶箱','车斗多 3 格',()=>effects.slots+=3],
  cable:['加长绞索','拾取距离增加 2 米',()=>effects.reach+=2],
  fuel:['高效燃料','加速提高 20%',()=>effects.accel*=1.2],
  kit:['工具包','立即获得 6 材料',()=>metal+=6]
 }
 const jobs=[
  {name:'第一件战利品',desc:'从任意废车拆下轮胎或车门，亲手搬回车斗。吊回发动机也算。',count:()=>salvaged.size,total:1,hint:salvageHint,offers:['rack','wrench']},
  {name:'把家挂上车',desc:'64 米处，从拖车旁开过去，再倒车让两个黄圈重合，停稳挂接。',count:()=>+wagon.visible,total:1,hint:()=>at(64,'生活拖车'),offers:['boots','arm']},
  {name:'告别原厂',desc:'安装任意 2 级或更好的零件。可在 98、398、698 米的紫箱里挑选，也可以合成。',count:()=>+levels.slice(0,5).some(l=>l>=2),total:1,hint:()=>{
   const station=route.stations.find(s=>s.claimed==null&&s.s>=travel-8)
   return bag.some(o=>!o.broken&&o.l>=2)?'打开改装，安装高级零件':station?at(station.s,'稀有零件箱'):'改装里合成并安装 2 级件'
  },offers:['gear','steel']},
  {name:'新家的两件宝',desc:'把这两件家具摆进自己的车厢。'+wish.map(k=>types[k]+'在 '+route.find(k).s+' 米的'+route.find(k).name).join('，')+'。',items:wish,count:()=>placed(wish),total:2,hint:()=>furnitureHint(wish),offers:['crates','cable']},
  {name:'公路拆车匠',desc:'从 3 辆不同废车各运回至少一个零件。同一辆拆多次只算一次。',count:()=>salvaged.size,total:3,hint:salvageHint,offers:['fuel','kit']},
  {name:'给橘猫一个家',desc:shelter.s+' 米的橘猫寄养所有'+itemNames(cats)+'。摆齐三件并挂好拖车，橘猫就会入住。',items:cats,count:()=>placed(cats)+Number(wagon.visible),total:4,hint:()=>furnitureHint(cats),offers:[]}
 ]
 // Keep the six original indices stable for existing journeys.
 const events=new Set(),market=journey.market.state,gas=journey.fuelStop
 const crew=()=>livingRoom.crew
 const event=id=>()=>events.has(id)
 const tow=()=>at(64,'从旁驶过，倒车对黄圈')
 const factory=()=>!wagon.visible?tow():at(124,'左侧驶过，倒车对钩')
 const shop=()=>at(360,'右侧超市 · 下车')
 const devices=()=>Object.values(market.devices||{})
 const returned=()=>market.items?.some(o=>['shelf','ice'].includes(o.src)&&['store','used'].includes(o.at))
 const part=()=>bag.find(o=>o.k<5&&fits(o))
 const groups=['公路','改装','生活','工厂','超市']
 jobs.forEach((j,i)=>j.group=[0,0,1,2,0,2][i])
 jobs[1].hint=tow
 function add(group,name,desc,test,hint){
  const j={group,name,desc,count:()=>Number(!!test()),hint,total:1,offers:[]}
  jobs.push(j);return j
 }
 const fit=add(1,'亲手改装','上车后点改装，选车斗里的零件，点安装。旧件会放回车斗。',()=>levels.slice(0,5).some(Boolean),()=>part()?'改装 → 安装'+types[part().k]:salvageHint())
 function magnetHint(){
  if(bag.some(o=>o.k===0))return '改装 → 安装电磁铁'
  if(near?.k===0)return '点收取电磁铁'
  const drops=roadside.filter(o=>o.k===0)
  return drops.length?at(journey.nearest(drops).s,'靠近电磁铁吊装'):'沿路找电磁铁或紫箱'
 }
 const magnet=add(1,'让废铁飞起来','起点附近靠近电磁铁，标记变黄时吊装。打开改装安装，开启磁吸后靠近散件会自动收取。',()=>levels[0],magnetHint)
 const depot=add(0,'撬开加油站','30 米右侧搜货架、撬仓库。选货前搜收银台拿保修券，设备升到 3 级。回车靠右吊装。',()=>gas.stage===4,()=>at(30,['下车搜货架','撬开仓库','仓库选设备','靠右到 33 米吊装'][gas.stage]))
 const activate=add(1,'激活仓库设备','吊回加油站设备后，把对应零件装到 2 级或以上，激活专属效果。',()=>journey.perk(journey.cargo()),()=>gas.stage<4?depot.hint():'改装 → 装 2 级'+types[journey.cargo()])
 const rare=add(0,'紫箱二选一','靠近路右的紫箱，挑一件带走。每站只能选一次。',()=>route.stations.some(s=>s.claimed!=null),()=>at(route.stations.filter(s=>s.claimed==null).sort((a,b)=>Math.abs(a.s-travel)-Math.abs(b.s-travel))[0]?.s??98,'紫色零件箱'))
 const plant=add(3,'接上工厂','先挂生活拖车，再从 124 米工厂左边驶过。用生活车尾钩倒车对准黄圈。',()=>workshop.attached,factory)
 const recruit=add(3,'给阿岚留张床','进入工厂，安置折叠床，再招募机械师。留出生活车厢的空地。',()=>crew().joined,()=>!workshop.attached?factory():livingRoom.placed(9)?'工厂 → 招募机械师':'工厂 → 安置折叠床')
 const batch=()=>livingRoom.batch
 const tire=add(3,'出厂第一条胎','车斗留一条 1 级旧胎，备好燃料或发电机。点按钮走到设备并加工，成品自动入库。也可委托阿岚。',event('tire'),()=>!workshop.attached?factory():batch().step>=9?'宽胎入库中':crew().order?'阿岚造胎中 · 可继续开车':batch().step?'工厂 · 继续加工':bag.some(o=>o.k===1&&o.l===1&&!o.broken&&!o.rare)?'工厂 → 投料或委托':'拆一条旧胎留在车斗')
 add(3,'阿岚值班','招募后在工厂委托造胎，备好旧胎和动力。可以离开工厂，等阿岚完工。',event('shift'),()=>!crew().joined?recruit.hint():crew().order?'阿岚作业中 · 可继续开车':tire.hint())
 const split=add(0,'选一条岔路','看路牌，摇杆向左或右选道，沿选中的路开过补给箱。',()=>fork.state.paid,()=>at(fork.state.side?242:222,fork.state.side?'沿分路收补给':'左右选道'))
 const cart=add(4,'超市大采购','360 米右边推购物车，收银台找钥匙，右侧开仓库。把货推回卡车右后方卸下。',()=>market.open&&(events.has('unload')||devices().some(d=>d.aboard)),()=>Math.abs(travel-360)>9?shop():!market.key?'收银台找钥匙':!market.open?'打开右侧仓库':'推车回卡车右后侧卸货')
 add(4,'随身补给','搜索货架或冷柜，把小件放进背包，再使用或转入车载库存。',returned,()=>market.items?.some(o=>o.at==='pack')?'打开背包，使用或入库':shop())
 add(4,'带走购物车','把空购物车推到卡车右后侧，留一个货位，选择带走。',()=>market.folded,shop)
 add(4,'旧电器的去向','检查冰箱或发电机。用空推车运整机回车卸下，也可就地拆解。',()=>devices().some(d=>d.aboard||d.scrapped),shop)
 add(3,'设备检修','检查超市两台设备。故障机运回工厂用配件维修，也可拆解。完好设备直接装车，烧毁的拆成材料。',()=>devices().length===2&&devices().every(d=>d.scrapped||d.aboard&&d.condition!=='fault'),()=>devices().some(d=>d.aboard&&d.condition==='fault')?workshop.attached?'工厂 → 设备维修':factory():shop())
 const merge=add(1,'同级合成','改装里选同级同类备件，点车上合成升级已装件，或合成两件车斗备件。',event('merge'),()=>'改装 → 两件同级合成')
 const shelf=add(1,'焊接货架','轮胎占 1 格，发动机 2 格，冰箱 3 格。改装里可拆解或放路边，攒 3 材料焊货架扩容 2 格。',()=>shelves,()=>metal>=3?'改装 → 焊接货架':'改装 → 拆解闲置件')
 add(0,'涡轮试车','装好 2 级发动机，在公路上点涡轮冲刺。',event('boost'),()=>levels[2]>=2?'点涡轮冲刺':'安装 2 级发动机')
 const rest=add(0,'夜间扎营','夜里停车，打开时钟，休息到天亮恢复体力。',event('night'),()=>'夜间停车 → 时钟过夜')
 const home=add(2,'搬回第一件家具','下车走进公路右侧房屋，搬一件家具从门口出来，在车斗或生活拖车旁收纳。',()=>route.houses.some(h=>h.taken>0),()=>at(journey.nearest(route.houses).s,'右侧进屋搬家具'))
 const arrange=add(2,'布置新家','打开生活车厢，选家具，自由移动、旋转后放好。切到行走模式靠近家具使用。',event('arrange'),()=>home.done||livingRoom.owns(9)?'车厢 → 摆放家具':home.hint())
 add(2,'亲手煮汤','摆好煤气灶和汤锅，进车厢行走，点火后趁热用锅。需要燃料和食材。',event('meal'),()=>placed([18,19])<2?furnitureHint([18,19]):'车厢 → 点火后用汤锅')
 add(2,'阿岚的心愿','招募阿岚，摆好煤气灶和汤锅，留出通道。进生活车厢聊心愿，等她做好汤再开饭。',()=>crew().soup===3,()=>!crew().joined?recruit.hint():placed([18,19])<2?furnitureHint([18,19]):'车厢 → 与阿岚交谈')
 for(let i=1;i<roomSets.length;i++){
  const items=[6,7,8].map(k=>k+i*3)
  const j=add(2,roomSets[i][0],'摆齐三件，挂车后'+roomSets[i][1]+'。',()=>false,()=>furnitureHint(items))
  Object.assign(j,{items,total:3,count:()=>placed(items)})
 }
 const supplies=()=>livingRoom.supplies
 const end=add(0,'抵达盐湖','带着自己的移动之家开到 840 米营地。沿途任务可以自由选择。',()=>travel>=840,()=>at(840,'盐湖营地'))
 const wreckHint=()=>at(nearbyWreck()?.s??1.75,'下车检查废车')
 add(0,'吊出发动机','下车打开废车引擎盖，再松开螺栓。回驾驶室，用吊机把发动机装车。',event('engine'),wreckHint)
 add(0,'翻找后备箱','到废车尾部打开后备箱，回收材料，可用于焊接货架。',event('trunk'),wreckHint)
 add(0,'抽取余油','下车搜废车的油箱，或到加油站抽余油，接下来一段路动力增强。',()=>gas.fuel||events.has('fuel'),()=>at(30,'加油机抽余油'))
 add(2,'电台补给','摆放收音机，进车厢行走并使用它。按信号里程靠右开过补给箱，领取食材、燃料和材料。',event('radio'),()=>supplies().signal!=null?at(supplies().signal,'右侧补给箱'):livingRoom.placed(25)?'车厢 → 使用收音机':furnitureHint([25]))
 add(2,'香草食谱','找到书柜并摆放，进车厢靠近阅读。学会后，点火煮汤恢复更多体力。',()=>supplies().recipe,()=>livingRoom.placed(26)?'车厢 → 阅读书柜':furnitureHint([26]))
 add(2,'歇歇脚','摆好折叠床、地毯或沙发。进车厢行走，靠近后坐下或躺下，恢复体力。',event('rest'),()=>placed([9,11,24])?'车厢 → 坐下或躺下':furnitureHint([9]))
 const field=add(0,'现场回收','从第二辆废车开始，靠近轮胎或车门查看品质，选拆解直接拿材料，不占车斗。',event('field'),()=>travel<36?at(43,'停车查看废车'):'下车查看零件 → 拆解')
 const repair=add(3,'修旧如新','把破损件带回车斗，挂好工厂后在改装里选它，消耗材料修复。稀有属性会保留。',event('repairPart'),()=>!workshop.attached?factory():bag.some(o=>o.broken)?'改装 → 维修破损件':'从废车搬回破损件')
 const armament=add(1,'给车装武器','点改装 → 武装，选一件免费安装。以后可用材料解锁其他武器。',()=>!!tripSave.supplies.mount,()=> '改装 → 武装 · 首件免费')
 const hunt=add(0,'车载火力','驾驶时用撞角、锯片或炮塔击倒一只怪物。',event('armedKill'),()=>tripSave.supplies.mount?'开车迎敌 · 靠近掉落物收货':'改装 → 武装')
 add(0,'拦住奔跑者','红头发的奔跑者会沿橙色箭头冲刺。用锯片从侧面切过，或下车迎击。',event('runnerDown'),()=> '击倒奔跑者 · 避开橙色箭头')
 add(0,'击穿重甲','黄色血条是护甲。撞角可以直接击穿，其他武器要先破甲。',event('heavyDown'),()=> '击倒重甲怪 · 撞角正面冲撞')
 const convoyTask=add(0,'废弃车队','清掉守卫，下车搜两辆货车之间的箱子。可从左侧绕行。',event('convoyLoot'),()=>at(journey.convoy.s,'废弃车队'))
 const fieldRepair=add(1,'路边修车','车门旁修到 70，每次用 1 材料，最多修 20 点。背包开启阿岚代修可修到 90。',event('fixTruck'),()=>tripSave.supplies.hull>=70?'车况低于 70 可手动修车':metal?'下车 · 在车门旁修车':'改装 → 拆解零件获取材料')
 const restartEngine=add(1,'抛锚自救','车况为零时，下车清怪。缺材料可拆车尾护板，再回车门旁修车。',event('restartEngine'),()=>tripSave.supplies.hull?'抛锚时现场修车':metal?'车门旁修车':'车尾拆护板')
 add(1,'整车翻修','开到 49 米汽修厂，留在车上，点汽修厂修到 100。每点 ¥1。',event('overhaul'),()=>at(journey.yard.s,'汽修厂'))
 function next(){
  const order=[]
  if(!tripSave.supplies.hull)order.push(restartEngine)
  if(tripSave.supplies.hull<=55)order.push(fieldRepair)
  if(travel<13)order.push(armament,jobs[0],fit,magnet,hunt)
  if(travel>=20&&travel<40)order.push(depot)
  if(batch().step===9)order.push(tire)
  if(workshop.attached&&bag.some(o=>o.broken))order.push(repair)
  if(travel>=37&&travel<49&&route.wrecks().some(w=>w.s===43&&w.donor.nodes.some(n=>n.part&&!n.done)))order.push(field)
  if(travel>=67&&travel<90)order.push(convoyTask)
  if(travel>=40&&travel<91)order.push(jobs[1])
  if(travel>=108&&travel<158&&wagon.visible)order.push(plant)
  if(workshop.attached&&travel<158)order.push(recruit)
  if(travel>=345&&travel<370)order.push(cart)
  if(travel>=195&&travel<266)order.push(split)
  if(roomLeft()<=0&&metal>=3)order.push(shelf)
  if(!merge.done&&bag.some(o=>canUpgradeMounted(o)||pairFor(o)))order.push(merge)
  const house=route.houses.find(h=>Math.abs(travel-h.s)<10)
  if(house&&travel>13){
   order.push(home,arrange)
   if(house===shelter)order.push(jobs[5])
   if(house.goods.some(k=>wish.includes(k)))order.push(jobs[3])
  }
  if((livingRoom.hour>=20||livingRoom.hour<6)&&Math.abs(v)<.05)order.push(rest)
  if(travel<20)order.push(depot)
  if(gas.stage===4&&bag.some(o=>!o.broken&&o.k===journey.cargo()&&o.l>=2))order.push(activate)
  if(travel<78)order.push(jobs[1])
  if(travel<108)order.push(rare,jobs[2])
  if(travel<108&&wagon.visible)order.push(plant)
  if(travel<266)order.push(split)
  if(travel<370)order.push(cart)
  if(travel<shelter.s+10)order.push(jobs[5])
  order.push(end)
  return order.find(j=>!j.done)
 }
 let tracked=jobs[0],manual=false,lastTitle=''
 function sync(){
  for(const j of jobs){
   j.progress=Math.min(j.total,j.count())
   if(j.progress===j.total)j.done=true
   if(j.items===cats)j.done=j.progress===j.total
  }
  if(!manual||!tracked||tracked.done){tracked=next();manual=false}
 }
 const completed=()=>jobs.filter(j=>j.done).length
 const pending=()=>jobs.find(j=>j.done&&j.offers.length&&!j.claim)
 function render(tab=-1){
  sync()
  list.replaceChildren()
  setHudText('missionCount',completed()+' / '+jobs.length)
  const tabs=$('missionTabs')
  tabs.replaceChildren()
  ;['推荐',...groups].forEach((label,i)=>{
   const b=document.createElement('button')
   b.textContent=label;b.setAttribute('aria-pressed',tab===i-1)
   b.onclick=()=>render(i-1);tabs.append(b)
  })
  const road=[armament,fit,hunt,magnet,depot,jobs[1],rare,plant,recruit,tire,split,cart,jobs[5],end]
  const suggested=[...jobs.filter(j=>j.done&&j.offers.length&&!j.claim),tracked,...road.slice(Math.max(0,road.indexOf(tracked))),home,arrange,...road]
  const rows=tab<0?[...new Set(suggested.filter(j=>j&&(!j.done||j.offers.length&&!j.claim)))].slice(0,5):jobs.filter(j=>j.group===tab).sort((a,b)=>Number(!!a.done)-Number(!!b.done))
  if(!rows.length)list.textContent='已抵达盐湖，可在各分类中补做任务。'
  list.scrollTop=0
  for(const j of rows){
   const row=document.createElement('section')
   row.className=j.done?'achieved':j===tracked?'tracking':''
   const head=document.createElement('button')
   const state=j.claim?rewards[j.claim][0]:j.done?(j.offers.length?'选奖励':'已完成'):j===tracked?(manual?'取消锁定':'自动推荐'):'追踪'
   head.innerHTML='<b>'+j.name+'</b><small>'+(j.done?'✓':j.progress+' / '+j.total)+'</small><span>'+state+'</span>'
   head.disabled=!!j.done
   head.onclick=()=>{manual=!(manual&&tracked===j);tracked=j;clearRoute();board.close();tripSave.write()}
   row.append(head)
   const desc=document.createElement('p')
   desc.textContent=(j===tracked?'➜ '+j.hint()+'。 ':'')+j.desc
   row.append(desc)
   if(j.items&&!j.done){
    const checks=document.createElement('div')
    checks.className='checklist'
    checks.textContent=j.items.map(k=>(livingRoom.placed(k)?'✓ ':livingRoom.owns(k)?'待摆放 ':'缺 ')+types[k]).join('　')+(j.items===cats&&!wagon.visible?'　缺拖车':'')
    row.append(checks)
   }
   if(j.done&&!j.claim&&j.offers.length){
    const group=document.createElement('div')
    group.className='prizes'
    for(const key of j.offers){
     const [title,detail,apply]=rewards[key]
     const pick=document.createElement('button')
     pick.innerHTML='<b>'+title+'</b><span>'+detail+'</span>'
     pick.onclick=()=>{
      if(j.claim)return
      j.claim=key;apply();board.close();tripSave.write();say('已获得'+title+' · '+detail,3)
     }
     group.append(pick)
    }
    row.append(group)
   }
   list.append(row)
  }
 }
 function toggle(){
  if(board.open){board.close();return}
  if(modal()||livingRoom.open)return
  pause();expedition.stopInput();render();board.showModal()
  list.scrollTop=0
 }
 button.hidden=false;button.onclick=toggle
 $('missionClose').onclick=()=>board.close()
 addEventListener('keydown',e=>{if(key(e)==='j'&&!e.repeat)toggle()})
 function hud(navigating){
  sync()
  const reward=pending()
  const title=reward?'领取奖励':completed()===jobs.length?'安家完成':'任务 '+completed()+'/'+jobs.length
  if(title!==lastTitle){
   button.textContent=lastTitle=title
   button.classList.toggle('prize',!!reward)
  }
  if(job){setHudText('goal',job.label+' · '+types[job.k]);return}
  if(navigating||expedition.active||docking||expedition.ready||near?.station)return
  const hint=tracked?tracked.hint():end.done?'已抵达 · 点任务补做':'开往 840 米盐湖营地'
  setHudText('goal',hint)
 }
 function report(){
  sync()
  const home=wagon.visible&&placed(cats)===3
  const title=completed()===jobs.length&&home?'五星移动之家！':home?'橘猫和你在盐湖安家了！':wagon.visible?'带着拖车抵达盐湖。':'独自抵达盐湖。'
  return title+' 任务 '+completed()+' / '+jobs.length+'，拆过 '+salvaged.size+' 辆废车。'
 }
 function snapshot(){
  sync()
  return {events:[...events],jobs:jobs.map(j=>[!!j.done,j.claim]),tracked:jobs.indexOf(tracked),manual,effects,
   salvaged:route.wrecks().filter(w=>salvaged.has(w.donor)).map(w=>w.s)}
 }
 function restore(s){
  for(const id of s.events||[])events.add(id)
  jobs.forEach((j,i)=>{if(s.jobs[i])[j.done,j.claim]=s.jobs[i]})
  tracked=jobs[s.tracked];manual=s.manual
  Object.assign(effects,s.effects)
  for(const w of route.wrecks())if(s.salvaged.includes(w.s))salvaged.add(w.donor)
 }
 return {hasEvent:eventName=>events.has(eventName),undoRepair(){
  events.delete('repairPart');repair.done=false
 },mark:id=>events.add(id),get shopping(){return !cart.done},get fitting(){return tracked===fit&&!!part()},get locked(){return manual},snapshot,restore,effects,hud,report,toggle,record:car=>salvaged.add(car),get open(){return board.open}}
}

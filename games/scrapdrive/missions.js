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
  rack:['折叠货架','仓库多 2 格',()=>effects.slots+=2],
  wrench:['电动扳手','拆车用时缩短 35%',()=>effects.tools=.65],
  boots:['搬运背带','负重步速提高 50%',()=>effects.carry=1.5],
  arm:['加长吊臂','拾取距离增加 1.5 米',()=>effects.reach+=1.5],
  gear:['低速齿轮','起步加速提高 25%',()=>effects.accel*=1.25],
  steel:['回收废钢','立即获得 4 废钢',()=>metal+=4],
  crates:['车顶箱','仓库多 3 格',()=>effects.slots+=3],
  cable:['加长绞索','拾取距离增加 2 米',()=>effects.reach+=2],
  fuel:['高效燃料','加速提高 20%',()=>effects.accel*=1.2],
  kit:['工具包','立即获得 6 废钢',()=>metal+=6]
 }
 const jobs=[
  {name:'第一件战利品',desc:'从任意废车拆下轮胎或车门，亲手搬回仓库。吊回发动机也算。',count:()=>salvaged.size,total:1,hint:salvageHint,offers:['rack','wrench']},
  {name:'接上生活车厢',desc:'从拖车旁开过 70 米，再倒车对齐黄圈。挂上后能摆家具、睡觉、做饭。',count:()=>+wagon.visible,total:1,hint:()=>at(64,'生活拖车'),offers:['boots','arm']},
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
 const tow=()=>fleet.blanks().length?'牵引 → 改造主生活车厢':at(64,'接空车厢')
 const factory=()=>fleet.blanks().length?'牵引 → 改造工厂车厢':at(124,'挂空车厢，再改造工厂')
 const shop=()=>at(journey.market.s,'右侧超市 · 下车')
 const devices=()=>Object.values(market.devices||{})
 const returned=()=>market.items?.some(o=>['shelf','ice'].includes(o.src)&&['store','used'].includes(o.at))
 const part=()=>bag.find(o=>o.k<5&&fits(o))
 jobs.forEach((j,i)=>j.group=[0,0,1,2,0,2][i])
 jobs[1].hint=tow
 jobs[1].desc='先倒车挂上空车厢，再在牵引菜单改成主生活车厢。'
 function add(group,name,desc,test,hint){
  const j={group,name,desc,count:()=>Number(!!test()),hint,total:1,offers:[]}
  jobs.push(j);return j
 }
 const fit=add(1,'亲手改装','上车后点改装，选仓库里的零件，点安装。旧件会放回仓库。',()=>levels.slice(0,5).some(Boolean),()=>part()?'改装 → 安装'+types[part().k]:salvageHint())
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
 const plant=add(3,'接上工厂','先有主生活车厢，再挂一节空车厢，在牵引菜单改造成工厂。',()=>workshop.attached,factory)
 const recruit=add(3,'给阿岚留张床','进入工厂，安置折叠床，再招募机械师。留出生活车厢的空地。',()=>crew().joined,()=>!workshop.attached?factory():livingRoom.placed(9)?'工厂 → 招募机械师':'工厂 → 安置折叠床')
 const batch=()=>livingRoom.batch
 const tire=add(3,'出厂第一条胎','仓库留一条 1 级旧胎，备好燃料或发电机。点按钮走到设备并加工，成品自动入库。也可委托阿岚。',event('tire'),()=>!workshop.attached?factory():batch().step>=9?'宽胎入库中':crew().order?'阿岚造胎中 · 可继续开车':batch().step?'工厂 · 继续加工':bag.some(o=>o.k===1&&o.l===1&&!o.broken&&!o.rare)?'工厂 → 投料或委托':'拆一条旧胎留在仓库')
 const mechanicShift=add(3,'阿岚值班','招募后在工厂委托造胎，备好旧胎和动力。可以离开工厂，等阿岚完工。',event('shift'),()=>!crew().joined?recruit.hint():crew().order?'阿岚作业中 · 可继续开车':tire.hint())
 const split=add(0,'选一条岔路','看路牌，摇杆向左或右选道，沿选中的路开过补给箱。',()=>fork.state.paid,()=>at(fork.state.side?242:222,fork.state.side?'沿分路收补给':'左右选道'))
 const cart=add(4,'超市大采购','到超市右边推购物车，收银台找钥匙，右侧开仓库。把货推回卡车右后方卸下。',()=>market.open&&(events.has('unload')||devices().some(d=>d.aboard)),()=>Math.abs(travel-journey.market.s)>9?shop():!market.key?'收银台找钥匙':!market.open?'打开右侧仓库':'推车回卡车右后侧卸货')
 const carrySupplies=add(4,'随身补给','搜货架或冰柜，物品放进背包后可食用或装车。',returned,()=>market.items?.some(o=>o.at==='pack')?'打开背包，使用或入库':shop())
 const foldCart=add(4,'带走购物车','把空购物车推到卡车右后侧，留一个货位，选择带走。',()=>market.folded,shop)
 const oldAppliance=add(4,'旧电器的去向','检查冰箱或发电机。用空推车运整机回车卸下，也可就地拆解。',()=>devices().some(d=>d.aboard||d.scrapped),shop)
 const appliance=add(3,'设备检修','检查超市两台设备。故障机运回工厂用配件维修，也可拆解。完好设备直接装车，烧毁的拆成废钢。',()=>devices().length===2&&devices().every(d=>d.scrapped||d.aboard&&d.condition!=='fault'),()=>devices().some(d=>d.aboard&&d.condition==='fault')?workshop.attached?'工厂 → 工作台':factory():shop())
 const merge=add(1,'同级合成','改装里选同级同类备件，点车上合成升级已装件，或合成两件仓库备件。',event('merge'),()=>'改装 → 两件同级合成')
 const shelf=add(1,'焊接货架','拆解零件得废钢。花 3 废钢，仓库加 2 格。',()=>shelves,()=>metal>=3?'改装 → 整理 → 扩容':'改装 → 整理 → 拆解')
 const turbo=add(0,'涡轮试车','装好 2 级发动机，在公路上点涡轮冲刺。',event('boost'),()=>levels[2]>=2?'点涡轮冲刺':'安装 2 级发动机')
 const rest=add(0,'夜间扎营','夜里停车，打开时钟，休息到天亮恢复体力。',event('night'),()=>'夜间停车 → 时钟过夜')
 const home=add(2,'搬回第一件家具','下车走进公路右侧房屋，搬一件家具从门口出来，在车尾或生活拖车旁收纳。',()=>route.houses.some(h=>h.taken>0),()=>at(journey.nearest(route.houses).s,'右侧进屋搬家具'))
 const arrange=add(2,'布置新家','打开生活车厢，选家具，自由移动、旋转后放好。切到行走模式靠近家具使用。',event('arrange'),()=>home.done||livingRoom.storedFurniture().length?'菜单 → 生活车厢 → 摆家具':home.hint())
 const cook=add(2,'亲手煮汤','摆好煤气灶和汤锅，进车厢行走，点火后趁热用锅。需要燃料和食材。',event('meal'),()=>placed([18,19])<2?furnitureHint([18,19]):'车厢 → 点火后用汤锅')
 const alanMeal=add(2,'阿岚的心愿','招募阿岚，摆好煤气灶和汤锅，留出通道。进生活车厢聊心愿，等她做好汤再开饭。',()=>crew().soup===3,()=>!crew().joined?recruit.hint():placed([18,19])<2?furnitureHint([18,19]):'车厢 → 与阿岚交谈')
 for(let i=1;i<roomSets.length;i++){
  const items=[6,7,8].map(k=>k+i*3)
  const j=add(2,roomSets[i][0],'摆齐三件，挂车后'+roomSets[i][1]+'。',()=>false,()=>furnitureHint(items))
  Object.assign(j,{items,total:3,count:()=>placed(items)})
 }
 const supplies=()=>livingRoom.supplies
 const end=add(0,'开到本区出口','沿公路往前开，到出口后可以进入下一区。',()=>travel>=journey.routeEnd,()=>at(journey.routeEnd,'本区出口'))
 const wreckHint=()=>at(nearbyWreck()?.s??1.75,'下车检查废车')
 add(0,'吊出发动机','下车打开废车引擎盖，再松开螺栓。回驾驶室，用吊机把发动机装车。',event('engine'),wreckHint)
 add(0,'翻找后备箱','到废车尾部打开后备箱，回收废钢，可用于焊接货架。',event('trunk'),wreckHint)
 add(0,'抽取余油','下车搜废车的油箱，或到加油站抽余油，接下来一段路动力增强。',()=>gas.fuel||events.has('fuel'),()=>at(30,'加油机抽余油'))
 const radio=add(2,'电台补给','摆放收音机，进车厢行走并使用它。按信号里程靠右开过补给箱，领取食材、燃料和废钢。',event('radio'),()=>supplies().signal!=null?at(supplies().signal,'右侧补给箱'):livingRoom.placed(25)?'车厢 → 使用收音机':furnitureHint([25]))
 const herbs=add(2,'香草食谱','找到书柜并摆放，进车厢靠近阅读。学会后，点火煮汤恢复更多体力。',()=>supplies().recipe,()=>livingRoom.placed(26)?'车厢 → 阅读书柜':furnitureHint([26]))
 const restInside=add(2,'歇歇脚','摆好折叠床、地毯或沙发。进车厢行走，靠近后坐下或躺下，恢复体力。',event('rest'),()=>placed([9,11,24])?'车厢 → 坐下或躺下':furnitureHint([9]))
 const field=add(0,'现场回收','从第二辆废车开始，靠近轮胎或车门查看品质，选拆解直接拿废钢，不占仓库。',event('field'),()=>travel<36?at(43,'停车查看废车'):'下车查看零件 → 拆解')
 const repair=add(3,'修旧如新','把破损件带回仓库，挂好工厂后在改装里选它，消耗废钢修复。稀有属性会保留。',event('repairPart'),()=>!workshop.attached?factory():bag.some(o=>o.broken)?'改装 → 维修破损件':'从废车搬回破损件')
 const armament=add(1,'给车装武器','点改装 → 武装，选一件免费安装。以后可用废钢解锁其他武器。',()=>!!tripSave.supplies.mount,()=> '改装 → 武装 · 首件免费')
 const hunt=add(0,'车载火力','驾驶时用撞角、锯片或炮塔击倒一只怪物。',event('armedKill'),()=>tripSave.supplies.mount?'开车迎敌 · 靠近掉落物收货':'改装 → 武装')
 add(0,'拦住奔跑者','红头发的奔跑者会沿橙色箭头冲刺。用锯片从侧面切过，或下车迎击。',event('runnerDown'),()=> '击倒奔跑者 · 避开橙色箭头')
 add(0,'击穿重甲','黄色血条是护甲。撞角可以直接击穿，其他武器要先破甲。',event('heavyDown'),()=> '击倒重甲怪 · 撞角正面冲撞')
 const convoyTask=add(0,'废弃车队','清掉守卫，下车搜两辆货车之间的箱子。可从左侧绕行。',event('convoyLoot'),()=>at(journey.convoy.s,'废弃车队'))
 const fieldRepair=add(1,'路边修车','车门旁修到 70，每次用 1 废钢，最多修 20 点。仓库开启自动修车，最高 90。',event('fixTruck'),()=>tripSave.supplies.hull>=70?'车况低于 70 可手动修车':metal?'下车 · 在车门旁修车':'改装 → 整理 → 拆解')
 const restartEngine=add(1,'抛锚自救','车况为零时，下车清怪。缺废钢可拆车尾护板，再回车门旁修车。',event('restartEngine'),()=>tripSave.supplies.hull?'抛锚时现场修车':metal?'车门旁修车':'车尾拆护板')
 const overhaul=add(1,'整车翻修','开到 49 米汽修厂，留在车上，点汽修厂修到 100。每点 ¥1。',event('overhaul'),()=>at(journey.yard.s,'汽修厂'))
 const storeGoods=add(0,'把物资装车','车旁点「全部装车」。直接上车会保留急救包。',event('storeGoods'),()=> '背包 → 全部装车')
 const biggerPack=add(0,'换个大包','下车搜汽修厂工具柜，换上旅行包。满包也能换。',()=>tripSave.supplies.bag>=6,()=>at(49,'汽修厂 · 搜工具柜'))
 const craftPack=add(3,'制造登山包','挂接工厂，在工作台用 5 废钢制造登山包。再用 9 废钢可做重型包。',()=>tripSave.supplies.bag>=8,()=>!workshop.attached?factory():metal<5?'拆解零件凑齐 5 废钢':'工厂 → 工作台 → 制造登山包')
 const marketPack=add(4,'超市找大包','货架有补给包，冰柜有保温包。点换上就能扩容。',()=>tripSave.supplies.bag>=9,()=>at(360,'超市 · 搜货架或冰柜'))
 const powerPack=add(3,'动力背架','工厂工作台用 14 废钢加工成 12 格背架。先换上重型包或保温包。',()=>tripSave.supplies.bag>=12,()=>!workshop.attached?factory():tripSave.supplies.bag<10?'先做重型包或找保温包':'工厂 → 工作台 → 动力背架')
 const trailerTasks=journey.trailers.map(t=>add(0,'挂接'+t.name,t.tip+'。从旁驶过，倒车对钩。',event('tow-'+t.frameKey),()=>at(t.s,t.name)))
 const harvest=add(0,'收获蔬菜','搜废车或超市找种子，播种后等收获。',event('harvest'),()=>fleet.has('farm')?'等温室收菜 · 停车也会生长':'牵引 → 把空车厢改成农业车厢')
 const tailGun=add(0,'车尾火力','挂战斗车厢，进入怪物附近自动开火。',event('cover'),()=>fleet.has('gun')?'开近怪物':'牵引 → 把空车厢改成战斗车厢')
 const dorm=add(3,'扩建生活车厢','先接上空车厢，再改造成双人宿舍。',event('dorm'),()=>!workshop.attached?factory():'牵引 → 改造居民宿舍')
 const settle=add(3,'招募拾荒员','新车厢每张床住一人。每人每前进 60 米带回 1 废钢。',event('settle'),()=>event('dorm')()?'菜单 → 牵引 · 花 2 食材招募':'先造生活车厢')
 const fieldLoot=add(3,'带队拾荒','白天停车，拾荒员会把附近的掉落物和零件搬回仓库。',event('fieldLoot'),()=>!fleet.fieldTeam()[0]?'牵引 → 安排拾荒员':roomLeft()<1?'先腾出仓库空间':'靠近掉落物或零件停车')
 const fieldGuard=add(3,'护卫出击','白天在怪物附近停车，护卫会下车迎敌。',event('fieldGuard'),()=>fleet.fieldTeam()[1]?'怪物附近停车':'牵引 → 安排护卫')
 const fieldAid=add(3,'照顾伤员','护卫回车后会休养。急救包装车可加快康复。',event('fieldCured'),()=>fleet.fieldTeam().some(p=>p&&fleet.injury(p.id))?'急救包装车，或等伤员康复':'遇到重甲怪，留意护卫')
 const engineRun=add(3,'汽修厂换发动机','拿到高扭矩发动机，装上后向前试跑。',event('garageEngineRun'),()=>{
  if(!tripSave.supplies.garageEngine)return '引开汽修厂的怪，再点继续搜'
  if(!special[2])return '改装 → 发动机 → 安装'
  return '向前开一段，试试起步'
 })

 const craftTools=add(3,'工厂造工具','进工厂点制造，用废钢做一件工具。',event('factoryCraft'),()=>workshop.attached?'工厂 → 制造':factory())
 const dualFactory=add(3,'两节工厂一起生产','挂上分拣车厢，选开始自动生产。居民送材料，工厂压好后自动入库。',event('dualFactory'),()=>fleet.sorter?.attached?'工厂 → 制造 → 开始自动生产':'牵引 → 把空车厢改成分拣车厢')
 const residentMeal=add(2,'给居民留一份饭','在汤锅做多份餐，留在厨房。居民到饭点会回来吃。',event('residentMeal'),()=>fleet.population?'生活车厢 · 做饭留餐':'牵引 → 招募居民')
 const chefMeal=add(2,'分配厨师','在厨房或牵引菜单选一位厨师。他会在饭前备餐，缺料会提醒。',event('chefMeal'),()=>fleet.population?'厨房 → 分配厨师':'牵引 → 招募居民')
 const fish=add(2,'去水塘钓鱼','在水塘边抛竿。鱼漂沉下去就扬竿，按住收线，鱼用力拉时松手。',event('caughtFish'),()=>at(journey.nearest(journey.ponds).s,'水塘 · 下车钓鱼'))
 // Append lessons so saved task indices stay compatible.
 const lesson=(name,desc,done,hint)=>add(0,name,desc,done,()=>hint)
 const gear=id=>factoryGear.amount(id)
 const marketHas=(kind,place)=>market.items?.some(item=>item.kind===kind&&item.at===place)
 const anySeed=()=>Object.keys(farmCrops).some(key=>fleet.seedCount(key))
 const nearStop=(stop,distance=10)=>Math.abs(travel-stop.s)<distance
 const packHas=(kind)=>!!window.marketRaid?.inventory.contains(kind)
 const kitchen=()=>wagon.visible&&livingRoom.kitchenReady
 const rotated=lesson('转一下家具','选中一件家具，点旋转，或拖动角度条。',event('rotateFurniture'),'生活车厢 → 摆家具 → 旋转')
 const getCompressor=lesson('从冰柜拿压缩机','在超市冰柜选压缩机，先收进背包。',()=>gear('kitchenFridge')||marketHas('coil','pack')||marketHas('coil','store'),'超市 → 搜冰柜 → 放入背包')
 const compressor=lesson('把压缩机装车','冰柜里的压缩机先放进背包，回车旁点全部装车。',()=>gear('kitchenFridge')||marketHas('coil','store'),'背包 → 全部装车')
 const fridge=lesson('造一台冰箱','用压缩机和废钢制造冰箱。',()=>gear('kitchenFridge'),'工厂 → 制造 → 厨房冰箱')
 const placeFridge=lesson('把冰箱摆进厨房','打开生活车厢，选冰箱，找块空地摆好。',()=>livingRoom.placed(3)||events.has('chillFood'),'生活车厢 → 摆家具 → 冰箱')
 const chill=lesson('冷藏一份食材','走近冰箱，选冷藏 1 份。每份占一格，列表会显示最早过期时间。',()=>events.has('chillFood')||supplies().freshness?.lots.some(lot=>lot.cold)||supplies().leftovers?.some(meal=>meal.cold),'厨房 → 冰箱 → 冷藏 1 份')
 const thaw=lesson('取出一份冷藏食材','冰箱满了可以取出一份腾位置。厨师会先用快过期的食材。',event('takeColdFood'),'厨房 → 冰箱 → 取出 1 份')
 const combine=lesson('试试两种食材','给两种食材各点一次＋，冷拌或加热。出锅看品质和每份恢复的体力。',event('combinedMeal'),'厨房 → 汤锅 → 选两种食材')
 const farm=lesson('改一节农业车厢','有种子后，可用一节空车厢改成农业车厢。',event('tow-farm'),'牵引 → 空车厢 → 农业车厢')
 const sow=lesson('选种并播种','选一种手里有的种子。每种作物的成熟天数和用途都写在播种按钮上方。',()=>events.has('sowCrop')||harvest.done,'牵引 → 农业车厢 → 播种')
 const seed=lesson('给下一轮留种','勾选留种。下一轮收成少 1 份，会多留 2 粒种子。',event('keepSeeds'),'牵引 → 农业车厢 → 留种')
 const changeCrop=lesson('下一轮换种','等当前作物成熟后，自动换下一种。有种子才会继续播。',event('changeCrop'),'牵引 → 农业车厢 → 下轮种')
 const fishStore=lesson('把鱼送进厨房','鱼在背包里，回车旁点全部装车。',event('storeFish'),'车旁 → 全部装车')
 const fishCook=lesson('用鱼做顿饭','汤锅里选鱼。比较不同鱼做出的菜能恢复多少体力。',event('cookFish'),'厨房 → 汤锅 → 加鱼')
 const fishKindsLesson=lesson('换个水塘钓鱼','不同水塘有不同的鱼。等鱼漂下沉再扬竿，鱼挣扎时松手放线。',()=>Object.keys(tripSave.supplies.fishPonds||{}).length>=2,'下车 → 水塘 → 钓鱼')
 const expand=lesson('给车上腾货位','加储物架占原车空间，改仓储车厢能多装 10 格。制造前可看货位变化。',()=>gear('rack')||shelves||fleet.cargoCount()||events.has('tow-cargo'),'改装 → 整理，或牵引 → 空车厢 → 仓储')
 const cargo=lesson('扩一节仓储车厢','储物架装满后，挂一节空车厢并改成仓储，货位再加 10 格。',()=>fleet.cargoCount()||events.has('tow-cargo'),'牵引 → 空车厢 → 仓储车厢')
 const storageRack=lesson('在车上加储物架','工厂制造储物架会加 4 个货位，车队长度不变。',()=>gear('rack'),'工厂 → 制造 → 储物架')
 const buildFrame=lesson('自己造一节空车厢','用 6 废钢和一条普通旧胎造底盘。造出来再选用途。',()=>events.has('buildFrame')||fleet.storedFrame,'工厂 → 制造 → 空车厢底盘')
 const sell=lesson('卖出一件物资','在交易站看每件值多少钱，选一件暂时用不上的卖出。',event('tradeSale'),'交易站 → 卖货')
 const assignBed=lesson('给居民安排床位','每张床睡一人。在床位列表给居民分床，避免打地铺影响干活。',event('assignBed'),'牵引 → 分配床位')
 const withdraw=lesson('让队员撤回','队友受伤或遇险时，可以点撤回，安全后再点继续搜。',event('chooseWithdraw'),'停车 → 撤回 / 继续搜')
 const spare=lesson('换掉磨损轮胎','工厂造备胎。停车后打开仓库，点换胎。',event('fitSpare'),'仓库 → 换胎')
 const repairKit=lesson('用维修包修车','停车后开仓库，使用维修包恢复 24 点车况。',event('useRepairKit'),'仓库 → 使用维修包')
 const winch=lesson('拉开挡路的废车','装好便携绞盘，开近挡路废车后停车，点用绞盘。',event('pullWreck'),'停车 → 用绞盘')
 const sortTire=lesson('用分拣台拆旧胎','指定一条普通旧胎，让居民拆成钢锭和橡胶。',()=>gear('ingots')||events.has('sortTire'),'工厂 → 制造 → 分拣台')
 const assignChef=lesson('选一位厨师','在厨房或牵引菜单选居民，接下来他会在饭点前备餐。',()=>fleet.chefAssigned||chefMeal.done,'厨房 → 厨师 → 选人')
 const filterWater=lesson('把浑水过滤成饮水','在工厂做净水器，再点过滤 1 瓶。',()=>events.has('filterWater')||tripSave.supplies.goods.includes('cleanWater'),'工厂 → 制造 → 净水')
 const monsterLessons={
  crawler:lesson('对付潜伏怪','看到贴地的怪，先拉开一步，等它扑过来再反击。',event('crawlerDown'),'潜伏怪 · 后退再反击'),
  howler:lesson('打断尖啸怪','紫圈亮起时先打它。放任它叫会引来附近的怪。',event('howlerDown'),'尖啸怪 · 紫圈亮起就攻击'),
  basher:lesson('躲开砸车怪','它会追停车的车队。开动拉开距离，或用车载武器击倒它。',event('basherDown'),'砸车怪 · 开动车躲避'),
  slagBasher:lesson('避开熔渣砸车怪','赤岩荒原的砸车怪打得更重，开动拉开距离。击倒会掉耐热合金块。',event('slagBasherDown'),'熔渣砸车怪 · 开动躲重击'),
  saltCrawler:lesson('打碎伏击怪的盐壳','白石旱湖的伏击怪多一层盐壳。打碎后再补一下，会掉盐壳结晶。',event('saltCrawlerDown'),'盐壳伏击怪 · 破壳后再打'),
  duneCaller:lesson('打断灰丘哨怪','灰丘哨怪连停车的车队也会盯上。蓝紫圈亮起时打断它，可拿到旧信号线圈。',event('duneCallerDown'),'灰丘哨怪 · 优先打断呼叫')
 }
 // Keep these lessons appended to preserve the indices in existing saves.
 const regionalLessons=Object.entries(factoryGear.regionalRecipes).map(([id,recipe])=>({
  id,recipe,
  load:lesson('装车 · '+recipe.label,'回到车旁点全部装车。这件材料可以造'+recipe.name+'。',()=>gear(id)||tripSave.supplies.goods.includes(recipe.material),'车旁 → 全部装车'),
  make:add(0,'制造'+recipe.name,'用 1 件'+recipe.label+'和废钢。'+recipe.detail+'。',()=>gear(id),()=>{
   if(!workshop.attached)return factory()
   if(!tripSave.supplies.goods?.includes(recipe.material))return '车旁 → 全部装车'
   const cost=factoryGear.costFor(id)
   if(metal<cost)return '还缺 '+(cost-metal)+' 废钢 · 拆解旧零件'
   return '工厂 → 制造 → '+recipe.name
  })
 }))
 const placeCooler=lesson('摆好盐晶冷藏箱','打开生活车厢，选「冰箱」摆到空地上。',()=>livingRoom.placed(3),'生活车厢 → 摆家具 → 冰箱')
 const coolWithSalt=lesson('试用盐晶冷藏箱','走近冷藏箱，放一份易过期的食材。它多提供 3 个冷藏位。',event('usedSaltCooler'),'生活车厢 → 冰箱 → 冷藏 1 份')
 const useRepeller=lesson('试用声波驱散器','怪物靠近车队时点「驱散」，打断它们，再开车拉开距离。',event('usedSonicRepeller'),'驾驶 → 驱散')
 function regionalTutorial(canChill,fridgeFull){
  const use=guide(gear('saltCooler')&&wagon.visible&&!livingRoom.placed(3),placeCooler)
   ||guide(gear('saltCooler')&&livingRoom.placed(3)&&canChill&&!fridgeFull,coolWithSalt)
   ||guide(gear('sonicRepeller')&&window.marketRaid?.canRepel(),useRepeller)
  if(use)return use
  const parts=tripSave.supplies
  for(const {id,recipe,load,make} of regionalLessons){
   if(!factoryGear.knowsRegional(id))continue
   // Check live inventory too, since an item can be sold or moved again.
   if(!gear(id)&&parts.food?.includes(recipe.material)&&!parts.goods?.includes(recipe.material))return load.done?make:load
   if(!gear(id)&&parts.goods?.includes(recipe.material)){
    if(!workshop.attached&&wagon.visible&&!plant.done)return plant
    if(!workshop.attached&&!wagon.visible&&!jobs[1].done)return jobs[1]
    return make
   }
  }
 }
 const equipGraded=lesson('换上高品级武器','打开背包比较伤害和品级，点「换上」。远距离选长柄叉，近距离可以用短刀。',()=>window.marketRaid?.inventory.weapon.grade>0,'背包 → 武器 → 换上')
 const seeProficiency=lesson('看看熟练度','驾驶、近战、拾荒、制造和做饭都会各自升级。打开车队菜单看进度。',event('viewProficiency'),'车队菜单 → 熟练度')
 const guide=(ready,...steps)=>ready&&steps.find(step=>!step.done&&unlocked(step))
 function tutorial(){
  const food=supplies()
  const pantry=Object.entries(food.pantry||{}).filter(([,count])=>count>0).map(([key])=>key)
  const canCook=food.food>0||pantry.length
  const canChill=food.freshness?.lots.some(lot=>!lot.cold)||food.leftovers?.some(meal=>!meal.cold)
  const coldUsed=(food.freshness?.lots.reduce((total,lot)=>total+(lot.cold?lot.qty:0),0)||0)+(food.leftovers?.filter(meal=>meal.cold).length||0)
  const fridgeFull=coldUsed>0&&coldUsed>=livingRoom.fridgeCapacity()
  const pond=journey.ponds.find(site=>nearStop(site,16))
  const workshopReady=workshop.attached
  const atMarket=nearStop(journey.market)
  const atYard=nearStop(journey.yard)
  const hasPackedGoods=window.marketRaid?.inventory.used()>0
  const cargoSale=tripSave.supplies.goods.length||tripSave.supplies.food.length||bag.some(item=>item.tradeKey)
  const injured=fleet.fieldTeam().some(p=>p&&fleet.injury(p.id))
  const nearbyMonster=monsterLessons[window.marketRaid?.nearVariant]
  return guide(nearbyMonster,nearbyMonster)
   ||guide(injured,withdraw,fieldAid)
   ||guide(gear('kits')&&tripSave.supplies.hull<=76,repairKit)
   ||guide(gear('spare')&&gear('wear')>=60,spare)
   ||regionalTutorial(canChill,fridgeFull)
   ||guide(window.marketRaid?.inventory.upgradeInPack(),equipGraded)
   ||guide(proficiency.trained,seeProficiency)
   ||guide(factoryGear.canWinch(),winch)
   ||guide(cargoSale&&journey.stations.some(site=>nearStop(site)&&(!journey.short||site===journey.shortStops[3])),sell)
   ||guide(packHasFish(),fishStore)
   ||guide(hasPackedGoods&&roomLeft()>0,storeGoods)
   ||guide(wagon.visible&&arrange.done,rotated)
   ||guide(atMarket&&workshopReady&&wagon.visible&&marketHas('coil','ice'),getCompressor)
   ||guide(marketHas('coil','pack')&&roomLeft()>0,compressor)
   ||guide(workshopReady&&marketHas('coil','store')&&metal>=factoryGear.costFor('kitchenFridge'),fridge)
   ||guide(wagon.visible&&gear('kitchenFridge'),placeFridge)
   ||guide(livingRoom.placed(3)&&canChill,chill)
   ||guide(livingRoom.placed(3)&&chill.done&&fridgeFull,thaw)
   ||guide(kitchen()&&livingRoom.placed(18)&&food.fuel&&canCook,cook)
   ||guide(kitchen()&&pantry.some(key=>fishKinds[key]),fishCook)
   ||guide(kitchen()&&pantry.length+Number(food.food>0)>=2,combine)
   ||guide(kitchen()&&fleet.population,assignChef)
   ||guide(kitchen()&&fleet.chefAssigned&&canCook&&!chefMeal.done,chefMeal)
   ||guide(kitchen()&&fleet.population&&(food.leftovers?.length||canCook)&&chefMeal.done,residentMeal)
   ||guide(anySeed()&&fleet.blanks().length,farm)
   ||guide(fleet.has('farm')&&anySeed(),sow)
   ||guide(fleet.has('farm')&&fleet.farmPlanted,seed)
   ||guide(fleet.has('farm')&&fleet.canChangeCrop&&seed.done,changeCrop)
   ||guide(pond,fish)
   ||guide(pond&&fish.done&&!tripSave.supplies.fishPonds?.[pond.key],fishKindsLesson)
   ||guide(roomLeft()<=0&&(metal>=3||fleet.blanks().length),expand)
   ||guide(roomLeft()<=0&&expand.done&&fleet.blanks().length&&metal>=4,cargo)
   ||guide(roomLeft()<=0&&expand.done&&workshopReady&&metal>=6&&tripSave.supplies.gear?.learned?.home,storageRack)
   ||guide(workshopReady&&metal>=6&&bag.some(o=>o.k===1&&!o.rare&&!o.broken&&o.l===1)&&!fleet.blanks().length,buildFrame)
   ||guide(workshopReady&&tripSave.supplies.goods.includes('dirtyWater'),filterWater)
   ||guide(atYard,biggerPack)
   ||guide(atYard&&tripSave.supplies.hull<90&&tripSave.supplies.cash>=100-tripSave.supplies.hull,overhaul)
   ||guide(atMarket,marketPack)
   ||guide(atMarket&&cart.done,carrySupplies,oldAppliance,foldCart)
   ||guide(workshopReady&&roomLeft()>0&&tripSave.supplies.bag>=6&&metal>=5,craftPack)
   ||guide(workshopReady&&tripSave.supplies.bag>=10&&metal>=14,powerPack)
   ||guide(workshopReady&&fleet.blanks().length,dorm)
   ||guide(dorm.done&&!fleet.population,settle)
   ||guide(fleet.hasUnbeddedResidents,assignBed)
   ||guide(fleet.population,fieldLoot)
   ||guide(fleet.population>1&&fieldLoot.done,fieldGuard)
   ||guide(workshopReady&&gear('sorter')&&fleet.population&&bag.some(o=>o.k===1&&o.l===1&&!o.rare&&!o.forged),sortTire)
   ||guide(workshopReady&&devices().some(d=>d.condition==='fault'&&d.aboard),appliance)
   ||guide(workshopReady&&crew().joined&&bag.some(o=>o.k===1&&o.l===1&&!o.broken&&!o.rare),mechanicShift)
   ||guide(kitchen()&&crew().joined&&livingRoom.placed(18),alanMeal)
   ||guide(wagon.visible&&livingRoom.placed(25),radio)
   ||guide(wagon.visible&&livingRoom.placed(26),herbs)
   ||guide(food.energy<=55&&placed([9,11,24]),restInside)
   ||guide(fleet.has('gun'),tailGun)
   ||guide(levels[2]>=2,turbo)
 }
 const packHasFish=()=>Object.keys(fishKinds).some(packHas)
 const unlocked=j=>wagon.visible||(j.group!==2&&j.group!==3)||j===home
 function next(){
  const order=[]
  if(!tripSave.supplies.hull)order.push(restartEngine)
  if(tripSave.supplies.hull<=55)order.push(fieldRepair)
  const learning=tutorial()
  if(learning)order.push(learning)
  if(nearStop(journey.yard,7))order.push(engineRun)
  if(!wagon.visible&&travel>=52&&travel<=74)order.push(jobs[1])
  if(wagon.visible&&livingRoom.storedFurniture().length)order.push(arrange)
  if(wagon.visible&&travel<76)order.push(home)
  journey.trailers.forEach((t,i)=>{if(travel>=t.s-28&&travel<t.s+22)order.push(trailerTasks[i])})
  if(travel<13)order.push(armament,jobs[0],fit,magnet,hunt)
  if(travel>=20&&travel<40)order.push(depot)
  if(batch().step===9)order.push(tire)
  if(workshop.attached&&bag.some(o=>o.broken))order.push(repair)
  if(travel>=37&&travel<49&&route.wrecks().some(w=>w.s===43&&w.donor.nodes.some(n=>n.part&&!n.done)))order.push(field)
  if(!journey.short&&travel>=67&&travel<90)order.push(convoyTask)
  if(travel>=40&&travel<91)order.push(jobs[1])
  if(travel>=108&&travel<158&&wagon.visible)order.push(plant)
  if(fleet.farmHarvestSoon)order.push(harvest)
  if(workshop.attached&&fleet.sorter?.attached)order.push(dualFactory)
  if(workshop.attached&&metal>=3)order.push(craftTools)
  if(workshop.attached&&travel<158)order.push(recruit)
  if(nearStop(journey.market,12))order.push(cart)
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
  if(journey.short){
   if(travel<journey.yard.s)order.push(home)
   if(travel<journey.market.s)order.push(engineRun)
   if(travel<journey.market.s+10)order.push(cart)
  }else{
   if(travel<20)order.push(depot)
   if(gas.stage===4&&bag.some(o=>!o.broken&&o.k===journey.cargo()&&o.l>=2))order.push(activate)
   if(travel<78)order.push(jobs[1])
   if(travel<108)order.push(rare,jobs[2])
   if(travel<108&&wagon.visible)order.push(plant)
   if(travel<266)order.push(split)
   if(travel<journey.market.s+10)order.push(cart)
   if(travel<shelter.s+10)order.push(jobs[5])
  }
  order.push(end)
  return order.find(j=>!j.done&&unlocked(j))
 }
 let tracked=jobs[0],manual=false,lastTitle=''
 function sync(){
  for(const j of jobs){
   j.progress=Math.min(j.total,j.count())
   if(j.progress===j.total)j.done=true
   if(j.items===cats)j.done=j.progress===j.total
  }
  if(!manual||!tracked||tracked.done||!unlocked(tracked)){tracked=next();manual=false}
 }
 const completed=()=>jobs.filter(j=>j.done).length
 const pending=()=>jobs.find(j=>j.done&&j.offers.length&&!j.claim)
 function render(tab=-1){
  sync()
  list.replaceChildren()
  setHudText('missionCount','')
  const tabs=$('missionTabs')
  tabs.replaceChildren()
  ;['当前','已完成'].forEach((label,i)=>{
   const b=document.createElement('button')
   b.textContent=label;b.setAttribute('aria-pressed',tab===i-1)
   b.onclick=()=>render(i-1);tabs.append(b)
  })
  const reward=pending()
  const rows=tab<0?[reward,tracked].filter(Boolean):jobs.filter(j=>j.done)
  if(!rows.length)list.textContent=tab<0?'暂无任务':'还没有完成的任务'
  list.scrollTop=0
  for(const j of rows){
   const row=document.createElement('section')
   row.className=j.done?'achieved':j===tracked?'tracking':''
   const head=document.createElement('button')
   const state=j.claim?rewards[j.claim][0]:j.done?(j.offers.length?'选奖励':'已完成'):j===tracked?(manual?'取消追踪':'追踪'):'追踪'
   head.innerHTML='<b>'+j.name+'</b><small>'+(j.done?'✓':j.total>1?j.progress+' / '+j.total:'')+'</small><span>'+state+'</span>'
   head.disabled=!!j.done
   head.onclick=()=>{manual=!(manual&&tracked===j);tracked=j;clearRoute();board.close();tripSave.write()}
   row.append(head)
   if(!j.done){
    const details=document.createElement('details')
    const summary=document.createElement('summary')
    summary.textContent=j.name+(j.total>1?'　'+j.progress+'/'+j.total:'')
    head.textContent=state
    const desc=document.createElement('p')
    desc.textContent=j.desc
    details.open=true
    details.append(summary,desc)
    row.prepend(details)
    if(j===tracked){
     const hint=document.createElement('p')
     hint.textContent=j.hint()
     row.append(hint)
    }
   }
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
  const title=reward?'领取奖励':completed()===jobs.length?'安家完成':'任务'
  if(title!==lastTitle){
   button.textContent=lastTitle=title
   button.classList.toggle('prize',!!reward)
  }
  if(job){setHudText('goal',job.label+' · '+types[job.k]);return}
  if(navigating||expedition.active||docking||expedition.ready||near?.station)return
  const hint=tracked?tracked.hint():end.done?'已抵达本区出口':'开往 '+journey.routeEnd+' 米处的出口'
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
 },nextRegion(state){
  state.jobs[jobs.indexOf(end)]=[false,null]
  return {...state,tracked:-1,manual:false,salvaged:[]}
 },hasEvent:id=>events.has(id),mark:id=>events.add(id),get shopping(){return !cart.done},get fitting(){return tracked===fit&&!!part()},get locked(){return manual},snapshot,restore,effects,hud,report,toggle,record:car=>salvaged.add(car),get open(){return board.open}}
}

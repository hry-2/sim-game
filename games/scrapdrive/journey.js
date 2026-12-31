'use strict'
// The route is generated before the player starts. Driving past a stop and
// backing up cannot reroll its contents or restore a claimed part.
const journey=(()=>{
 const params=new URLSearchParams(location.search)
 if(!params.has('journey'))return null
 let seedNum=tripSave.read()||(Number(params.get('journey'))>>>0)
 if(!seedNum)seedNum=Math.floor(Math.random()*999999)+1
 const number=seedNum
 const roll=()=>((seedNum=(Math.imul(seedNum,1664525)+1013904223)>>>0)/4294967296)
 function shuffle(input){
  const result=input.slice()
  for(let i=result.length-1;i;i--){
   const j=Math.floor(roll()*(i+1))
   ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
 }
 const themes=[
  ['橘猫寄养所','PAWS',0xdc8e3b,[6,7,8,24,11]],
  ['风车旅馆','MOTEL',0xb55241,[9,10,25,26,31]],
  ['公路花房','BLOOM',0x439267,[12,13,14,27,29]],
  ['旧修车铺','TOOLS',0x447892,[15,16,17,28,23]],
  ['日落咖啡馆','CAFE',0xb7643a,[33,34,35,18,19]],
  ['唱片商店','VINYL',0x81668e,[21,22,30,32,20]]
 ]
 // One surprise item per building, without losing any of the 30 collectibles.
 const extras=shuffle(themes.map(t=>t[3].pop()))
 const order=shuffle(themes)
 // Spread stops across the whole road even on a sparse roll.
 const meters=[0,...[[150,180,210],[270,300,330],[450,480,510],[570,600,630],[750,780]].map(pool=>shuffle(pool)[0])]
 const houses=order.map(([name,sign,color,goods],i)=>({
  name,sign,color,goods:shuffle([...goods,extras[i]]),s:meters[i],taken:0,visited:false
 }))
 const wish=[houses[2],houses[4]].map(h=>h.goods.find(k=>k>8))
 const wanted=k=>wish.includes(k)||[6,7,8].includes(k)
 const routeEnd=840
 const mods=[
  ['长臂电磁铁','自动吸取 · 额外延伸 1 米'],
  ['沙地宽胎','沙地行驶不减速'],
  ['涡轮发动机','按 Shift 冲刺 2.4 秒'],
  ['冷藏机组','每 60 米多补 1 份食材'],
  ['破障前铲','撞开路障时损失更少速度']
 ]
 const options=shuffle([0,1,2,3,4]);options.push(options[0])
 const stations=[98,398,698].map((s,i)=>({s,name:['沿线修配站','荒原拆车场','山口补给站'][i],
  level:i===2?3:2,choices:options.slice(i*2,i*2+2),claimed:null}))
 // Independent stream: adding loot must not change the existing road or old saves.
 let lootSeed=number
 const lootRoll=n=>{
  lootSeed=(Math.imul(lootSeed,1664525)+1013904223)>>>0
  return (lootSeed>>>8)%n
 }
 const pool=[0,1,2,3,4]
 const fuelStop={s:30,name:'盐风加油站',stage:0,fuel:false,opened:false,voucher:false,selected:null,
  offers:Array.from({length:3},()=>pool.splice(lootRoll(pool.length),1)[0]),
  distance:[45,70,100][lootRoll(3)],scrap:1+lootRoll(4)}
 const blueprints=[
  ['超导电磁铁','同时吸取最多 3 件零件'],
  ['沙丘越野胎','开上沙地提速 35%，加速翻倍'],
  ['回能涡轮','拾取路边零件刷新冲刺'],
  ['回收工坊','每推进 60 米，材料 +2'],
  ['粉碎前铲','撞开每辆废车回收 3 材料']
 ]
 const perk=k=>fuelStop.stage===4&&fuelStop.selected===k&&levels[k]>=2
 const cargo=()=>fuelStop.selected??2
 const cargoName=()=>fuelStop.selected==null?mods[2][0]:blueprints[cargo()][0]
 const market={s:360,name:'公路超市',state:{taken:[],load:[],x:-1.23,z:1.61,pushing:false,folded:false}}
 const yard={s:49,id:'garage',name:'汽修厂'}
 const buildings=[...houses,market,yard]
 const crossing={s:222,name:'双岔口'}
 const stops=[crossing,market,fuelStop,...houses,...stations,{s:64,name:'生活拖车',tow:true},{s:124,name:'工厂拖车',factory:true},{s:routeEnd,name:'盐湖营地',end:true}].sort((a,b)=>a.s-b.s)
 // Keep saved stop indices stable. Only sort the route list for display.
 const convoy={s:78+number%4,name:'废弃车队'}
 stops.push(yard,convoy)
 const nearest=list=>list.reduce((a,b)=>Math.abs(travel-a.s)<=Math.abs(travel-b.s)?a:b)
 const find=k=>houses.find(h=>h.goods.includes(k))
 const routeDialog=$('atlas'),choice=$('partChoice')
 let missions
 const active=()=>tripSave.open||routeDialog.open||choice.open||missions?.open
 const rareName=(k,l)=>l>=2&&mods[k]?mods[k][0]:types[k]
 let picked=null,target=null,burst=0,cooldown=0,seconds=0
 function pause(){
  v=side=0;run=false;keys.clear();clearPressed()
 }
 function status(stop){
  if(stop===convoy)return tripSave.supplies.convoyPart!=null?'已领取':'稀有零件'
  if(stop===yard)return "修到 100"
  if(stop===crossing)return fork.state.side?fork.name(fork.state.side):'二选一'
  if(stop===market)return (market.state.taken.length+['ice','shelf'].filter(k=>market.pack?.empty(k)).length)+' / 4'
  if(stop.factory)return workshop.attached?'已挂接':wagon.visible?'对准尾钩':'先接生活车厢'
  if(stop===fuelStop)return ['未搜刮','已找到撬棍','仓库已开','待吊装','已装车'][stop.stage]
  if(stop.goods)return stop.taken+' / 5'
  if(stop.choices)return stop.claimed==null?'二选一':rareName(stop.claimed,stop.level)
  if(stop.tow)return wagon.visible?'已挂接':'对准车钩'
  return '终点'
 }
 function detail(stop){
  if(stop===convoy)return tripSave.supplies.convoyPart!=null?'补给箱已空':'右侧清怪开箱 · 左侧绕行'
  if(stop===yard)return '车上点汽修厂 · 下车搜柜子'
  if(stop===crossing)return fork.state.side?fork.tip(fork.state.side):'左 · '+fork.name(-1)+'，'+fork.tip(-1)+' / 右 · '+fork.name(1)+'，'+fork.tip(1)
  if(stop===market)return '推购物车 · 翻货架和冰柜 · 收银台找仓库钥匙'
  if(stop.factory)return '先接 64 米生活拖车，驶过工厂，再倒车对准尾钩'
  if(stop===fuelStop)return stop.stage>=3?cargoName()+' · '+(stop.voucher?3:2)+' 级':'搜货架找撬棍 · 收银台有保修券 · 仓库三选一'
  if(stop.goods)return stop.goods.map(k=>livingRoom.owns(k)?'✓'+types[k]:wanted(k)?'★'+types[k]:types[k]).join(' · ')
  if(stop.choices)return stop.choices.map(k=>mods[k][0]).join(' / ')
  if(stop.tow)return '从旁边开过，倒车对准，按 F 挂接'
  return '带着你的移动小家抵达'
 }
 function itinerary(){
  if(routeDialog.open){routeDialog.close();return}
  if(job||modal()||livingRoom.open||expedition.active)return
  pause()
  setHudText('runCode','路线 '+number+'　·　'+Math.floor(travel)+' / '+routeEnd+' m')
  const list=$('stops');list.replaceChildren()
  for(const stop of [...stops].sort((a,b)=>a.s-b.s)){
   const btn=document.createElement('button')
   btn.className='stopRow'+(stop===target?' tracked':'')
   btn.innerHTML='<small>'+stop.s+' m</small><b>'+stop.name+'</b><em>'+status(stop)+'</em><span>'+controlHint(detail(stop))+'</span>'
   btn.disabled=stop===convoy&&tripSave.supplies.convoyPart!=null
   btn.onclick=()=>{target=stop===target?null:stop;routeDialog.close()}
   list.append(btn)
  }
  tripSave.write();routeDialog.showModal()
 }
 function openStation(s){
  if(job||modal()||s.claimed!=null)return
  if(!s.choices.some(spaceFor))return openShop('紫箱至少需要 '+Math.min(...s.choices.map(partSlots))+' 格，请先腾出空间')
  choice.classList.remove('warehouse')
  choice.querySelector('p').textContent='只能带走一件，吊装后打开改装安装。'
  pause();tripSave.write();picked=s
  setHudText('choiceTitle',s.name+' · '+s.level+' 级零件')
  const list=$('offers');list.replaceChildren()
  for(const k of s.choices){
   const btn=document.createElement('button')
   btn.innerHTML='<img alt="" src="'+partIcon(k)+'"><b>'+mods[k][0]+'</b><span>'+statName[k]+' '+stat(k,s.level)+'</span><small>'+controlHint(mods[k][1])+'</small>'
   btn.disabled=!spaceFor(k)
   btn.querySelector('small').textContent=btn.disabled?spaceHint(k):partSlots(k)+' 格 · '+controlHint(mods[k][1])
   btn.onclick=()=>{
    if(s.claimed!=null||picked!==s||!spaceFor(k))return
    choice.close()
    const p=model(k);scene.add(p)
    p.position.copy(cache.position);p.position.y=heightOf[k]/2+.26
    near={p,k,s:s.s,x:3.31,level:s.level}
    s.claimed=k;cache.visible=false;picked=null
    if(target===s)target=null
    pickup()
   }
   list.append(btn)
  }
  choice.showModal()
 }
 function openWarehouse(){
  if(fuelStop.stage!==2||!fuelStop.opened||modal())return
  pause();picked=null
  choice.classList.add('warehouse')
  setHudText('choiceTitle','油站仓库 · 三选一')
  const level=fuelStop.voucher?3:2
  choice.querySelector('p').textContent=(fuelStop.voucher?'保修券已生效，任选 3 级设备。':'先搜收银台可升至 3 级。')+'选定后回车吊装，同类零件装到 2 级即可激活。'
  const list=$('offers');list.replaceChildren()
  for(const k of fuelStop.offers){
   const btn=document.createElement('button')
   const [name,ability]=blueprints[k]
   btn.innerHTML='<strong>'+level+' 级 · '+types[k]+'</strong><img alt="" src="'+partIcon(k)+'"><b>'+name+'</b><span>'+ability+'</span><small>占 '+partSlots(k)+' 格 · 选这件</small>'
   btn.onclick=()=>{
    if(fuelStop.stage!==2||!choice.open)return
    fuelStop.selected=k;fuelStop.stage=3;choice.close()
    say(name+'已选定 · 回驾驶室吊装',4)
    tripSave.write()
   }
   list.append(btn)
  }
  choice.showModal()
 }
 let cache
 function init(){
  $('destination').hidden=true
  missions=createMissions({wish,houses,stations,find,wrecks:()=>[expedition.startWreck,...obstacles]},pause,()=>target=null)
  cache=group(scene);cache.visible=false
  box(cache,0,.28,0,1.08,.54,.714,iron)
  box(cache,0,.567,0,1.107,.109,.749,paint)
  for(const d of [-1,1]){
   box(cache,d*.329,.329,0,.072,.644,.789,brass)
   box(cache,d*.329,.386,.409,.129,.156,.036,steel)
  }
  mesh(cache,new T.OctahedronGeometry(.235),0,1.157,0,1,1,1,new T.MeshBasicMaterial({color:0xc397ff}))
  $('mapBtn').hidden=false;$('mapBtn').onclick=itinerary
  $('mapClose').onclick=()=>routeDialog.close()
  $('choiceClose').onclick=()=>choice.close()
  $('more').textContent='再跑同一条路线'
  const restart=tripSave.restart
  $('returnRoad').hidden=false
  $('returnRoad').onclick=()=>{
   target=null;travel=routeEnd-4;offset.value=travel;$('end').close()
   missions.toggle()
  }
  $('end').oncancel=e=>{e.preventDefault();$('returnRoad').click()}
  $('more').onclick=()=>restart(number)
  $('newRoute').onclick=()=>restart(Math.floor(Math.random()*999999+1))
  $('newRoute').textContent='换一条路线'
  addEventListener('keydown',e=>{
   if(key(e)==='m'&&!e.repeat)itinerary()
   if(e.key==='Shift'&&!e.repeat)boost()
  })
  $('turbo').onclick=boost
 }
 function boost(){
  if(levels[2]<2||cooldown>0||job||modal()||livingRoom.open||expedition.active)return
  missions.mark('boost')
  burst=2.4;cooldown=8
 }
 function update(dt){
  seconds+=dt
  burst=Math.max(0,burst-dt);cooldown=Math.max(0,cooldown-dt)
  const s=nearest(stations)
  cache.position.set(3.31-pos,0,travel-s.s)
  cache.visible=s.claimed==null&&Math.abs(cache.position.z)<31
  cache.children.at(-1).rotation.y=seconds*2
  cache.children.at(-1).position.y=1.138+.082*sin(seconds*3)
  if(target===convoy&&tripSave.supplies.convoyPart!=null)target=null
  if(target===crossing&&fork.state.side)target=null
  if(target===fuelStop&&fuelStop.stage===4||target?.factory&&workshop.attached)target=null
  if(target&&(target.tow&&wagon.visible||target.goods&&target.taken===5))target=null
 }
 function stationTarget(){
  if(!cache.visible)return null
  const s=nearest(stations)
  const d=cache.position.length()
  if(d>9)return null
  return {p:cache,s:s.s,k:-1,station:s,d}
 }
 function report(){
  const n=houses.filter(h=>h.visited).length
  const items=houses.reduce((a,b)=>a+b.taken,0)
  const rare=stations.filter(s=>s.claimed!=null).length
  const furnished=[...Array(30)].filter((_,i)=>livingRoom.placed(i+6)).length
  return missions.report()+'路线 '+number+' · 探索 '+n+' / 6 处，搬回 '+items+' 件家具，收取 '+rare+' 件稀有零件。'+(workshop.attached?'工厂车厢已挂接。':'')+(wagon.visible?'生活车厢已挂接，布置了 '+furnished+' 件家具。':'这次没接上生活拖车。')
 }
 function hud(){
  $('turbo').hidden=levels[2]<2||expedition.active
  $('turbo').disabled=cooldown>0
  setHudText('turbo',cooldown>0?'冷却 '+Math.ceil(cooldown)+'s':'涡轮冲刺 ⇧')
  missions.hud(!!target)
  if(missions.locked&&!target&&!near?.station&&burst<=0)return
  if(missions.shopping&&!expedition.active&&!job&&!target&&Math.abs(travel-market.s)<9){
   setHudText('goal','右侧超市 · 下车推购物车');return
  }
  if(!target&&!workshop.attached&&!job&&!docking&&!expedition.active&&travel>108&&travel<139){
   setHudText('goal',wagon.visible?'124 米工厂 · 从左侧开过':'工厂需先接 64 米生活拖车')
   return
  }
  if(!target&&!expedition.active&&!job&&!docking&&!expedition.ready&&fuelStop.stage<4&&Math.abs(travel-fuelStop.s)<10){
   setHudText('goal',fuelStop.stage===3?'靠右停在 33 米处吊装':'右侧加油站 · 下车搜刮')
   return
  }
  if(expedition.active||job||docking||expedition.ready||!target&&!near?.station&&burst<=0)return
  const stop=target||nearest(stations)
  const delta=stop.s-travel
  let hint=stop.name+' · '+(delta< -7?'回程 ':'前方 ')+Math.round(Math.abs(delta))+' m'
  if(stop.goods&&Math.abs(delta)<8)hint='右侧 '+stop.name+' · Q 下车搜刮'
  if(stop.tow&&!wagon.visible&&travel>39&&travel<59)hint='64 m 拖车 · 从旁边驶过'
  if(stop.choices&&Math.abs(delta)<=15)hint='右侧紫色箱子 · 靠近后按 F'
  if(near?.station)hint='F 挑选稀有件 · 每站限一件'
  if(burst>0)hint='涡轮冲刺 · '+burst.toFixed(1)+' s'
  setHudText('goal',hint)
 }
 function snapshot(){
  return {fork:fork.state,market:market.state,fuelStop:[fuelStop.stage,fuelStop.fuel,fuelStop.opened,fuelStop.voucher,fuelStop.selected],rng:seedNum,claimed:stations.map(s=>s.claimed),houses:houses.map(h=>[h.visited,h.taken]),
   factoryStop:true,target:stops.indexOf(target),cooldown,missions:missions.snapshot()}
 }
 function restore(s){
  if(s.fork)Object.assign(fork.state,s.fork)
  else if(travel>=222&&travel<266)fork.state.side=pos<0?-1:1
  seedNum=s.rng;cooldown=s.cooldown
  stations.forEach((station,i)=>station.claimed=s.claimed[i])
  houses.forEach((h,i)=>{
   ;[h.visited,h.taken]=s.houses[i]
   h.cottage?.restore()
  })
  if(s.fuelStop)[fuelStop.stage,fuelStop.fuel,fuelStop.opened=false,fuelStop.voucher=false,fuelStop.selected=null]=s.fuelStop
  // Older saves index the itinerary without the 30 m stop.
  if(s.market)Object.assign(market.state,s.market,{pushing:false})
  target=stops.filter(stop=>(s.fork||stop!==crossing)&&(s.market||stop!==market)&&(s.factoryStop||!stop.factory)&&(s.fuelStop||stop!==fuelStop))[s.target]||null
  missions.restore(s.missions)
 }
 return {market,yard,convoy,buildings,pinFurniture(k){target=find(k)},fuelStop,blueprints,perk,cargo,cargoName,openWarehouse,onLoad(){if(perk(2))cooldown=0},snapshot,restore,wanted,houses,stations,nearest,find,roll,number,routeEnd,init,active,update,stationTarget,openStation,rareName,mods,hud,report,get missions(){return missions},get boost(){return burst>0}}
})()

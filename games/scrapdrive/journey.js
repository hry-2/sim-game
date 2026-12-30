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
 const fuelStop={s:30,name:"盐风加油站",stage:0,fuel:false}
 const stops=[fuelStop,...houses,...stations,{s:64,name:'生活拖车',tow:true},{s:routeEnd,name:'盐湖营地',end:true}].sort((a,b)=>a.s-b.s)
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
  if(stop===fuelStop)return ['未搜刮','已找到撬棍','仓库已开','待吊装','已装车'][stop.stage]
  if(stop.goods)return stop.taken+' / 5'
  if(stop.choices)return stop.claimed==null?'二选一':rareName(stop.claimed,stop.level)
  if(stop.tow)return wagon.visible?'已挂接':'对准车钩'
  return '终点'
 }
 function detail(stop){
  if(stop===fuelStop)return '右侧便利店 · 找撬棍开仓库 · 油泵可抽油'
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
  for(const stop of stops){
   const btn=document.createElement('button')
   btn.className='stopRow'+(stop===target?' tracked':'')
   btn.innerHTML='<small>'+stop.s+' m</small><b>'+stop.name+'</b><em>'+status(stop)+'</em><span>'+controlHint(detail(stop))+'</span>'
   btn.onclick=()=>{target=stop===target?null:stop;routeDialog.close()}
   list.append(btn)
  }
  tripSave.write();routeDialog.showModal()
 }
 function openStation(s){
  if(job||modal()||s.claimed!=null)return
  if(bag.length>=cap())return openShop('给稀有零件腾出一个货位，再按 F 挑选')
  pause();tripSave.write();picked=s
  setHudText('choiceTitle',s.name+' · '+s.level+' 级零件')
  const list=$('offers');list.replaceChildren()
  for(const k of s.choices){
   const btn=document.createElement('button')
   btn.innerHTML='<img alt="" src="'+partIcon(k)+'"><b>'+mods[k][0]+'</b><span>'+statName[k]+' '+stat(k,s.level)+'</span><small>'+controlHint(mods[k][1])+'</small>'
   btn.onclick=()=>{
    if(s.claimed!=null||picked!==s)return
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
  if(target===fuelStop&&fuelStop.stage===4)target=null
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
  return missions.report()+'路线 '+number+' · 探索 '+n+' / 6 处，搬回 '+items+' 件家具，收取 '+rare+' 件稀有零件。'+(wagon.visible?'生活车厢已挂接，布置了 '+furnished+' 件家具。':'这次没接上生活拖车。')
 }
 function hud(){
  $('turbo').hidden=levels[2]<2||expedition.active
  $('turbo').disabled=cooldown>0
  setHudText('turbo',cooldown>0?'冷却 '+Math.ceil(cooldown)+'s':'涡轮冲刺 ⇧')
  missions.hud(!!target)
  if(!expedition.active&&!job&&!docking&&!expedition.ready&&fuelStop.stage<4&&Math.abs(travel-fuelStop.s)<10){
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
  return {fuelStop:[fuelStop.stage,fuelStop.fuel],rng:seedNum,claimed:stations.map(s=>s.claimed),houses:houses.map(h=>[h.visited,h.taken]),
   target:stops.indexOf(target),cooldown,missions:missions.snapshot()}
 }
 function restore(s){
  seedNum=s.rng;cooldown=s.cooldown
  stations.forEach((station,i)=>station.claimed=s.claimed[i])
  houses.forEach((h,i)=>{
   ;[h.visited,h.taken]=s.houses[i]
   h.cottage?.restore()
  })
  if(s.fuelStop)[fuelStop.stage,fuelStop.fuel]=s.fuelStop
  // Older saves index the itinerary without the 30 m stop.
  target=(s.fuelStop?stops:stops.filter(stop=>stop!==fuelStop))[s.target]||null
  missions.restore(s.missions)
 }
 return {fuelStop,snapshot,restore,wanted,houses,stations,nearest,find,roll,number,routeEnd,init,active,update,stationTarget,openStation,rareName,mods,hud,report,get missions(){return missions},get boost(){return burst>0}}
})()

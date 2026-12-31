'use strict'
// One checkpoint per browser, independent of the asset version in the URL.
const tripSave=(()=>{
 const key='salt-road.journey.v1'
 let raw=null,data=null,enabled=false,blocked='',last='',interval
 const resume=$('resumeTrip')
 let supplies=null
 const legacyKey='saltroad.raid.trade.v1'
 function legacy(){
  if(key!=='salt-road.journey.v1')return null
  try{
   if(localStorage.getItem(key+'.imported'))return null
   const s=JSON.parse(localStorage.getItem(legacyKey))
   if(s&&Array.isArray(s.goods)&&Array.isArray(s.food)&&Number.isFinite(s.cash))return s
  }catch{}
  return null
 }
 function warn(text){
  blocked=text;enabled=false
  $('saveState').textContent=text
  $('saveWarning').hidden=false;$('saveWarning').textContent=text
 }
 function read(){
  try{
   raw=localStorage.getItem(key)
   if(!raw){supplies=legacy();return}
   data=JSON.parse(raw)
   if(data?.version!==1||!data.seed||!Number.isFinite(data.travel)||!Array.isArray(data.wrecks))throw Error()
   supplies=data.outing||legacy()
   return data.seed
  }catch{
   data=null
   warn(raw?'无法读取旧存档，已保留原文件':'浏览器不允许本地存档')
  }
 }
 function snapshot(){
  return {version:1,outing:supplies,freeSlots:roomLeft(),seed:journey.number,region:journey.region,miles:journey.miles,travel,pos,heading:rig.rotation.y,tow:towPivot.rotation.y,
   fleet:fleet.snapshot(),factory:{attached:workshop.attached,passed:workshop.stop.passed,angle:workshop.pivot.rotation.y},
   metal,shelves,levels,special,count,selected,autoCollect,next,barrier,
   bag:bag.map(({k,l,door,rare,broken,forged,tradeKey})=>({k,l,door,rare,broken,forged,tradeKey})),
   drops:roadside.map(({k,x,s,passed,stored})=>({k,x,s,passed,stored})),
   wrecks:obstacles.map(({x,s,hit})=>({x,s,hit})),
   foot:expedition.snapshot(),room:livingRoom.snapshot(),route:journey.snapshot()}
 }
 function write(force=false){
  if(!enabled||blocked||job||!expedition.stable)return false
  try{
   const state=snapshot()
   const untouched=!supplies?.dead?.length&&!travel&&!count&&!metal&&autoCollect&&!state.route.missions.manual&&state.route.target<0
   if(force!==true&&!raw&&untouched&&!state.route.houses.some(([visited])=>visited)&&!state.foot.cars.some(c=>c.found))return false
   const json=JSON.stringify(state)
   if(localStorage.getItem(key)!==raw){
    warn('另一页面已更新存档，请刷新后继续');return false
   }
   if(json!==last){
    const record=JSON.stringify({...state,time:Date.now()})
    localStorage.setItem(key,record)
    raw=record;last=json
    if(supplies&&key==='salt-road.journey.v1')localStorage.setItem(key+'.imported','1')
   }
   $('saveState').textContent='已保存到本机 · '+Math.floor(travel)+' m'
   return true
  }catch{warn('存档失败，请检查浏览器存储空间');return false}
 }
 function restore(s){
  travel=s.travel;pos=s.pos;offset.value=travel
  verge.position.z=(travel+20)%60-20
  nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
  rig.rotation.y=s.heading;towPivot.rotation.y=s.tow
  metal=s.metal;shelves=s.shelves;count=s.count;autoCollect=s.autoCollect
  if(s.special)special.splice(0,special.length,...s.special)
  next=s.next;barrier=s.barrier;levels.splice(0,levels.length,...s.levels);refresh()
  workshop.stop.passed=!!s.factory?.passed
  if(wagon.visible&&s.factory?.attached)workshop.attach(s.factory.angle)
  fleet.restore(s.fleet)
  for(const item of s.bag){
   const o={...item,p:model(item.k),b:null}
   bag.push(o);stow(o)
  }
  selected=s.selected
  for(const d of s.drops){
   if(d.k===5)continue
   spawn(d.k,d.x,d.s)
   roadside.at(-1).passed=d.passed
   if(d.stored)Object.assign(roadside.at(-1),{stored:d.stored,level:d.stored.l})
  }
  for(const w of s.wrecks){wreck(w.x,w.s);obstacles.at(-1).hit=w.hit}
  livingRoom.restore(s.room)
  if(s.foot)expedition.restore(s.foot)
  journey.restore(s.route)
  if(marketSlots())bag.forEach(stow)
  // Populate and position the restored world before the first paused frame.
  journey.update(0);updateWorld(0);expedition.tick(0)
  for(const obj of [ground,verge,nextStrip])obj.position.x=-pos
  hud();expedition.display(0);journey.hud()
 }
 function start(){
  if(blocked)return
  enabled=true
  interval=setInterval(write,1500)
  addEventListener('pagehide',write)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)write()})
 }
 function restart(seed){
  if(!blocked){
   try{
    if(localStorage.getItem(key)!==raw){warn('另一页面已更新存档，请刷新后继续');return}
    if(key==='salt-road.journey.v1')localStorage.setItem(key+'.imported','1')
    enabled=false;clearInterval(interval);localStorage.removeItem(key)
   }catch{warn('无法清除本机存档');return}
  }
  const url=new URL(location.href)
  url.searchParams.set('journey',seed)
  location.replace(url)
 }
 function carryFleet(saved){
  const mounted=new Set(saved.order.map(([id])=>id))
  let index=0
  const identities=new Map()
  saved.frames=saved.frames.filter(([id])=>id.startsWith('builtFrame:')||mounted.has(id)).map(([id,...rest])=>{
   const nextId='builtFrame:'+index++
   identities.set(id,nextId)
   return [nextId,...rest]
  })
  const remap=entries=>Object.fromEntries(Object.entries(entries||{}).filter(([id])=>identities.has(id)).map(([id,value])=>[identities.get(id),value]))
  saved.farmChoices=remap(saved.farmChoices)
  saved.farmGrowth=remap(saved.farmGrowth)
  saved.assigned=saved.assigned.map(bed=>{
   if(!bed)return bed
   const divider=bed.indexOf('-')
   const id=bed.slice(0,divider)
   return identities.has(id)?identities.get(id)+bed.slice(divider):bed
  })
  saved.order=saved.order.map(([id])=>[identities.get(id)||id,0])
  saved.passed=[]
  saved.furthest=0
  return saved
 }
 function advance(){
  if(!enabled||blocked||job||!expedition.stable||travel<journey.routeEnd)return false
  try{
   if(localStorage.getItem(key)!==raw){warn('另一页面已更新存档，请刷新后继续');return false}
   const state=snapshot()
   let seed
   do{seed=1+Math.floor(Math.random()*999999)}while(seed===state.seed||(state.region>1&&seed%3===state.seed%3))
   const market=state.route.market
   const carriedMarket={
    taken:market.taken.filter(id=>(id==='fridge'||id==='motor')&&(market.devices?.[id]?.aboard||!market.devices?.[id])),
    devices:Object.fromEntries(Object.entries(market.devices||{}).filter(([,device])=>device.aboard)),
    items:(market.items||[]).filter(({at})=>at==='pack'||at==='store').map(item=>({...item,src:'carried'})),
    ...(market.folded?{folded:true}:{}),
    ...(market.chilled?{chilled:true}:{})
   }
   const outing={...state.outing}
   if(outing.proficiency)outing.proficiency={...outing.proficiency,road:Math.max(outing.proficiency.road,journey.miles+journey.routeEnd)}
   for(const name of ['dead','injuries','drops','shops','stock','caches','garageEngine','convoyPart','convoySize','fishReady','fishPonds','returned'])delete outing[name]
   delete outing.nightPack
   delete outing.nightLightsOff
   const {missions,cooldown,learnedDevices}=state.route
   const nextState={...state,seed,region:state.region+1,miles:state.miles+journey.routeEnd,time:Date.now(),entering:true,
    travel:0,pos:0,heading:0,tow:0,next:7+(seed%11),barrier:37+(seed%22),
    drops:[],wrecks:[],foot:null,outing,fleet:carryFleet(state.fleet),
    room:{...state.room,furthest:0},factory:{...state.factory,angle:0,passed:false},
    route:{fresh:true,market:carriedMarket,missions:journey.missions.nextRegion(missions),cooldown,learnedDevices}}
   const url=new URL(location.href)
   url.searchParams.set('journey',seed)
   url.searchParams.delete('short')
   const record=JSON.stringify(nextState)
   localStorage.setItem(key,record)
   raw=record;enabled=false;clearInterval(interval)
   location.replace(url)
   return true
  }catch{warn('无法保存新区进度');return false}
 }
 function init(){
  const fresh=()=>{
   if(confirm('重新出发会清空车队、现金和搜刮装备，确定吗？'))restart(Math.floor(Math.random()*999999)+1)
  }
  $('freshTrip').onclick=$('resetTrip').onclick=fresh
  if(!data){start();return}
  try{
   restore(data)
   if(data.entering){
    start()
    write(true)
    say('进入第 '+journey.region+' 区 · '+journey.theme.name,4)
    return
   }
   if(supplies?.returned){
    delete supplies.returned
    start()
    write()
    say('返回车队 · 废钢 '+metal+' · 现金 ¥'+supplies.cash,4)
    return
   }
   $('resumeInfo').textContent='第 '+journey.region+' 区 · '+journey.theme.name+' · '+Math.floor(travel)+' / '+finish+' m'
   const jobs=journey.missions.snapshot().jobs
   const done=jobs.filter(([completed])=>completed).length
   $('resumeStats').textContent='任务 '+done+' / '+jobs.length+'　·　仓库 '+totalLoad()+' / '+cap()+' 格　·　废钢 '+metal+'　·　¥'+(supplies?.cash||0)
   $('resumeHome').textContent=(fleet.extra?'已挂 '+fleet.count()+' 节车厢':workshop.attached?'生活及工厂双挂':wagon.visible?'拖车已挂接':'拖车未挂接')+'　·　家具 '+data.room.owned.length+' 件，已摆放 '+data.room.layout.length+' 件'
   $('resumeTime').textContent='上次保存 '+new Date(data.time).toLocaleString('zh-CN')
   $('continueTrip').onclick=()=>{resume.close();start();say('已恢复旅程 · 车辆已停稳')}
   resume.oncancel=e=>{e.preventDefault();$('continueTrip').click()}
   resume.showModal()
  }catch(error){console.error(error);warn('存档恢复失败，已停用写入以保护旧进度')}
 }
 return {read,init,write,restart,advance,get region(){return data?.region||1},get miles(){return data?.miles||0},get supplies(){return supplies??={}},get open(){return resume.open}}
})()

'use strict'
// Teammates use road coordinates, like the patrols. A carried item stays in
// its original save record until the deposit and removal can commit together.
function createFieldTeam({root,crowd,drops,loot,clear,straight,walkable,detour,strike,tell}){
 const units=[],retries=new WeakMap()
 let parked=0,time=0,withdrawal=null,coverEngine=false
 const command=$('fieldCommand')
 function withdraw(message){
  withdrawal={pos,travel}
  for(const unit of units){
   if(unit?.h.visible&&!unit.flee)retreat(unit,false,true)
  }
  say(message,3)
 }
 command.addEventListener('click',()=>{
  journey.missions.mark('chooseWithdraw')
  tripSave.write(true)
  if(!withdrawal){withdraw('全队撤回');return}
  withdrawal=null
  coverEngine=!!journey.yard.cottage?.engine.available()&&Math.abs(travel-journey.yard.s)<10
  if(units[0])units[0].cautious=false
  say('继续搜刮',2)
 })
 const distance=(a,x,z)=>Math.hypot(a.x-x,a.z-z)
 function create(guard){
  const npc=createScavenger(),h=npc.hero
  root.add(h);h.visible=false
  const club=group(npc.hands[1])
  club.visible=guard
  if(guard){
   cyl(club,0,0,.34,.043,1.21,oak,'z')
   box(club,0,0,.82,.152,.38,.22,steel)
   box(club,0,0,.87,.168,.075,.246,brass)
  }
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=80
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const tag=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,toneMapped:false}))
  tag.renderOrder=12;tag.position.y=2.28;tag.scale.set(1.97,.49,1);h.add(tag)
  const ring=mesh(root,new T.RingGeometry(1.16,1.29,20,1,-.98,1.96),0,.18,0,1,1,1,new T.MeshBasicMaterial({color:0xffcd5e,side:T.DoubleSide}))
  ring.visible=false
  function label(value){
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,320,80)
   ctx.fillStyle=guard?'#733928':'#155046';ctx.beginPath();ctx.roundRect(0,0,320,80,34);ctx.fill()
   ctx.fillStyle='#fff2ce';ctx.font='bold 46px sans-serif';ctx.textAlign='center'
   ctx.fillText(value,160,56,296);map.needsUpdate=true
  }
  return {npc,h,club,ring,label,guard,id:-1,phase:0,radius:.4,cool:0,scan:0,clock:0}
 }
 function release(u){
  if(!u.cargo)return
  const o=u.cargo
  if(!o.source){o.hauled=false;(o.obj||o.p).visible=true}
  u.bundle.removeFromParent();u.bundle=null;u.cargo=null
 }
 const away=id=>units.some(u=>u?.h.visible&&u.id===id)
 function danger(x,z,r){
  return crowd.some(e=>e.hp&&e.g.visible&&distance(e,x,z)<r&&clear(e.x,e.z,x,z))
 }
 function retreat(u,wounded,ordered=false){
  u.flee=true;u.target=u.turn=null;u.swing=u.lift=0;u.spawn=time-.5
  u.label(u.name+(wounded?' · 受伤':ordered?' · 撤回':' · 快跑'))
  if(wounded)fleet.wound(u.id)
  else if(!ordered)journey.missions.mark('fieldFlee')
  if(!ordered)tell(u.name+(wounded?' 受伤回车':' 遇险撤退'))
 }
 function exposed(e,limit){
  const u=units[1]
  if(u?.h.visible&&!u.flee&&distance(u,e.x,e.z)<Math.min(e.heavy?1.94:1.54,limit)&&clear(e.x,e.z,u.x,u.z))return u
 }
 function reset(u){
  if(u.flee)u.safeAt=time+2.5
  u.flee=false
  release(u);u.h.visible=u.ring.visible=false
  u.target=u.turn=null;u.swing=u.lift=u.scan=u.cool=u.retry=0
 }
 function recall(){
  for(const u of units)if(u){if(u.cargo)unload(u);reset(u)}
  parked=0
 }
 function dispatch(u,who,side){
  const homeZ=u.guard?-.14:-2.38
  for(const s of [side,-side]){
   for(const dz of [0,.58,-.58]){
    const x=pos+s*2.19,z=homeZ-travel+dz
    if(!walkable(u,x,z)||!u.guard&&u.cautious&&danger(x,z,3.1))continue
    u.name=who.name
    if(who.id!==u.id){
     dressResident(u,who.id)
     u.h.scale.multiplyScalar(3.83)
    }
    u.label(who.name+(u.guard?' · 护卫':' · 拾荒'))
    u.x=u.baseX=x;u.z=u.baseZ=z;u.h.visible=true;u.h.rotation.y=s*PI/2
    u.spawn=time;u.retry=0;u.turn=null
    return true
   }
  }
  return false
 }
 // Use the same cabinet lists and seeded supermarket stock as manual searches.
 function cupboards(consider){
  for(const site of [journey.yard,journey.market]){
   const c=site.cottage
   if(!c?.root.visible||Math.abs(site.s-travel)>10)continue
   for(const node of c.nodes){
    const market=site===journey.market
    if(market){
     if(!['ice','shelf'].includes(node.id)||typeof site.state[node.id]==='number')continue
     if(site.state[node.id]&&!site.pack.list(node.id).length)continue
    }else if(!tripSave.supplies.caches[node.id].items.some(k=>!loot.weapons[k]&&loot.catalog[k][1]===1&&k!=='tire'))continue
    const x=c.root.position.x+pos+node.x,z=c.root.position.z-travel+node.z-Math.sign(node.z)*((node.d||.46)+.68)
    consider({source:node,site,market},x,z,4)
   }
  }
 }
 function stock(o){
  const id=o.source.id
  if(o.market){
   const {pack,state}=o.site
   pack.discover(id)
   o.index=pack.list(id)[0]
   if(o.index==null)return false
   o.label=pack.info(o.index)[0]
   o.model=supplyModel(state.items[o.index].kind)
  }else{
   const list=tripSave.supplies.caches[id].items
   o.key=list.find(k=>!loot.weapons[k]&&loot.catalog[k][1]===1&&k!=='tire')
   if(!o.key)return false
   o.label=loot.catalog[o.key][0]
   o.model=new T.Group()
   box(o.model,0,0,0,.58,.33,.44,jade)
   for(const s of [-1,1])box(o.model,s*.175,0,0,.045,.35,.47,brass)
  }
  return true
 }
 function deposit(o){
  const id=o.source.id
  if(o.market){
   const {state,pack}=o.site
   if(state.items[o.index]?.at!==id||roomLeft()<1)return false
   o.label=pack.deposit(o.index,true)
  }else{
   const list=tripSave.supplies.caches[id].items,index=list.indexOf(o.key)
   if(index<0||!loot.receive(o.key,true))return false
   list.splice(index,1)
  }
  return true
 }
 function find(u){
  let best,score=Infinity
  const consider=(o,x,z,penalty)=>{
   const d=Math.hypot(x-pos,z+travel)
   if(d>12||d+penalty>=score||(retries.get(o.source||o)||0)>time)return
   if(!u.guard&&u.cautious&&danger(x,z,3.4))return
   best={o,x,z};score=d+penalty
  }
  if(u.guard){
   for(const e of crowd)if(e.hp&&e.g.visible){
    if(coverEngine&&journey.yard.cottage?.engine.available()){
     const scout=units[0]
     if(!scout?.h.visible||distance(e,scout.x,scout.z)>2.1)continue
    }
    const d=expedition.active?Math.hypot(e.x-pos-expedition.actor.x,e.z+travel-expedition.actor.z):Infinity
    consider(e,e.x,e.z,d<4?-6:0)
   }
  }else if(!job&&roomLeft()>0){
   const garage=journey.yard.cottage,engine=garage?.engine
   if(engine?.available()&&garage.root.visible&&spaceFor(2)){
    const x=garage.root.position.x+pos+engine.x,z=garage.root.position.z-travel+engine.z+1.34
    if(!danger(x,z,3.5))consider({source:engine,engine:true},x,z,-5)
   }
   cupboards(consider)
   for(const item of drops)if(!item.flight&&!item.hauled&&item.t>=.55&&loot.catalog[item.key][1]<=roomLeft())consider(item,item.x,item.z,-2)
   for(const o of roadside)if(o.k<5&&!o.stored&&!o.donor&&!o.hauled&&o.p.visible&&spaceFor(o.k))consider(o,o.x,-o.s,0)
  }
  return best
 }
 function valid(u,t){
  const o=t.o
  if(u.guard){t.x=o.x;t.z=o.z;return o.hp>0&&Math.hypot(o.x-pos,o.z+travel)<14}
  if(o.hauled||job)return false
  if(o.engine)return o.source.available()&&spaceFor(2)&&!danger(t.x,t.z,3.5)
  if(o.source)return roomLeft()>0
  return o.obj?drops.has(o)&&!o.flight&&roomLeft()>=loot.catalog[o.key][1]:roadside.includes(o)&&spaceFor(o.k)
 }
 function lift(u,o){
  if(o.engine){o.model=model(2);o.label='高扭矩发动机'}
  else if(o.source&&!stock(o))return
  u.cargo=o
  const source=o.obj||o.p
  if(!o.source){o.hauled=true;source.visible=false}
  if(near===o)near=null
  u.bundle=o.source?o.model:(o.obj?o.parcel:source).clone()
  u.bundle.visible=true;u.bundle.scale.setScalar(o.obj?1:.84)
  u.bundle.position.set(0,1.08,.55);u.h.add(u.bundle)
 }
 function unload(u){
  const o=u.cargo
  if(job)return false
  const ok=o.engine?o.source.collect():o.source?deposit(o):o.obj?drops.has(o)&&loot.receive(o.key,true):roadside.includes(o)&&spaceFor(o.k)
  release(u)
  if(!ok){if(roomLeft()<1)tell('仓库已满 · 物资留在原处');return true}
  if(o.source){count++}
  else if(o.obj){
   drops.delete(o);o.obj.removeFromParent()
   const index=tripSave.supplies.drops.indexOf(o.record)
   if(index>=0)tripSave.supplies.drops.splice(index,1)
  }else{
   roadside.splice(roadside.indexOf(o),1)
   const part={k:o.k,p:o.p,l:o.level||1}
   bag.push(part);stow(part);count++
  }
  tell('拾荒入库 · '+(o.label||(o.obj?loot.catalog[o.key][0]:types[o.k])))
  journey.missions.mark('fieldLoot');tripSave.write(true)
  return true
 }
 function move(u,x,z,dt,reach){
  let goal={x,z}
  if(!straight(u,x,z)){
   if(!u.turn||time>=u.retry||distance(u,u.turn.x,u.turn.z)<.09){
    u.turn=detour(u,x,z,reach);u.retry=time+.55
   }
   if(!u.turn)return false
   goal=u.turn
  }else u.turn=null
  const angle=Math.atan2(goal.x-u.x,goal.z-u.z)
  const speed=(u.flee?4.6:u.cargo?.engine?1.42:u.cargo?1.92:u.guard?3.68:2.84)*(u.flee?1:u.rate??1)
  const step=Math.min(speed*dt,distance(u,goal.x,goal.z))
  const dx=sin(angle)*step,dz=cos(angle)*step
  if(walkable(u,u.x+dx,u.z))u.x+=dx
  if(walkable(u,u.x,u.z+dz))u.z+=dz
  return true
 }
 function update(u,who,dt){
  if(!who||u.id!==who.id&&u.h.visible)reset(u)
  if(!who)return
  const dining=fleet.atMeal()||fleet.chefOnDuty(who.id)
  if(dining&&u.h.visible&&!u.flee)retreat(u,false,true)
  if(dining&&!u.h.visible)return
  if(!u.h.visible&&(fleet.injury(who.id)||time<u.safeAt))return
  if(!u.guard&&u.h.visible&&!u.flee&&time-u.spawn>1.06&&danger(u.x,u.z,3.1)){
   u.cautious=true;retreat(u,false)
  }
  u.tired=who.tired;u.rate=who.rate
  u.cool=Math.max(0,u.cool-dt);u.scan-=dt
  if(u.target&&!valid(u,u.target)){u.target=null;u.lift=u.swing=0}
  if(!withdrawal&&!u.flee&&!u.target&&!u.cargo&&u.scan<=0){
   u.scan=.38;u.target=find(u);u.turn=null;u.lift=0
   if(u.target&&!u.h.visible&&!dispatch(u,who,u.target.x>=pos?1:-1)){u.target=null;return}
  }
  if(!u.h.visible)return
  const t=u.target,x=t?t.x:u.baseX,z=t?t.z:u.baseZ
  const beforeX=u.x,beforeZ=u.z,reach=t?(u.guard?1.59:t.o.source ? .31 : .88):.25
  const close=distance(u,x,z)<=reach&&clear(u.x,u.z,x,z)
  let bend=0,hit=0
  if(time-u.spawn<.41){bend=.21}
  else if(close&&t&&u.guard){
   if(!u.cool&&!u.swing)u.swing=.59
   if(u.swing){
    const old=u.swing;u.swing=Math.max(0,u.swing-dt)
    hit=sin(PI*u.swing/.59)
    if(old>.29&&u.swing<=.29){
     t.o.guardAngle=Math.atan2(t.x-u.x,t.z-u.z)
     strike(t.o,1,0,'guard');journey.missions.mark('fieldGuard')
    }
    if(!u.swing)u.cool=.31/Math.max(.35,u.rate)
   }
  }else if(close&&t){
   u.lift+=dt;bend=sin(PI*clamp(u.lift/.58,0,1))
   if(u.lift>=.58){lift(u,t.o);u.target=u.turn=null;u.lift=0}
  }else if(close){
   if(!u.cargo||unload(u)){reset(u);return}
  }else{
   u.lift=u.swing=0
   if(!move(u,x,z,dt,reach)||time-u.spawn>23){
    if(t)retries.set(t.o.source||t.o,time+4)
    reset(u);return
   }
  }
  const dx=u.x-beforeX,dz=u.z-beforeZ,dist=Math.hypot(dx,dz)
  const angle=dist>.0001?Math.atan2(dx,dz):Math.atan2(x-u.x,z-u.z)
  const diff=angle-u.h.rotation.y
  u.h.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*17))
  const rise=smooth((time-u.spawn)/.36)
  u.h.position.set(u.x-Math.sign(u.baseX-pos)*.58*(1-rise),.46*(1-rise)+.07*sin(PI*rise),u.z)
  u.phase+=dist*9
  u.npc.animate({phase:u.phase,pace:dist/Math.max(dt,.001),stride:clamp(dist/Math.max(.001,dt*1.8),0,1),clock:time,
   load:+!!u.cargo,bend:bend*.72+hit*.25,reach:Math.max(bend,hit),stroke:hit*2-Number(u.swing>0),raise:hit*.42,stepOff:1-rise,working:true})
  u.ring.visible=hit>.76
  if(u.ring.visible){u.ring.position.set(u.x,1,u.z);u.ring.rotation.set(-PI/2,PI/2-u.h.rotation.y,0,'YXZ')}
 }
 // Show treatment over the vehicle only while a patient is aboard.
 const panel=document.createElement('canvas')
 panel.width=384;panel.height=96
 const texture=new T.CanvasTexture(panel)
 texture.colorSpace=T.SRGBColorSpace
 const aid=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false}))
 root.add(aid);aid.scale.set(3.36,.84,1);aid.renderOrder=13
 aid.visible=false
 let lastStatus=''
 function tick(dt){
  const patient=units.find(u=>u&&!u.h.visible&&fleet.injury(u.id))
  aid.visible=!!patient
  if(patient){
   aid.position.set(pos,3.96,-travel+.72)
   const status=patient.name+' '+fleet.status(patient.id)
   if(status!==lastStatus){
    lastStatus=status
    const ctx=panel.getContext('2d')
    ctx.clearRect(0,0,384,96);ctx.fillStyle='#133f36'
    ctx.beginPath();ctx.roundRect(0,0,384,96,32);ctx.fill()
    ctx.fillStyle='#81edbd';ctx.fillRect(18,40,46,16);ctx.fillRect(33,25,16,46)
    ctx.font='bold 48px sans-serif';ctx.fillStyle='#fff3d1'
    ctx.fillText(status,77,65,288);texture.needsUpdate=true
   }
  }
  if(Math.abs(travel-journey.yard.s)>14)coverEngine=false
  if(withdrawal&&Math.hypot(pos-withdrawal.pos,travel-withdrawal.travel)>14)withdrawal=null
  const dining=fleet.atMeal()
  const returning=!!withdrawal&&units.some(u=>u?.h.visible)
  const stopped=Math.abs(v)<=.09&&Math.abs(side)<=.09
  command.hidden=!stopped||!fleet.fieldTeam().some(Boolean)||(!withdrawal&&(livingRoom.hour<6||livingRoom.hour>=22))
  command.disabled=returning||dining
  const label=dining?'饭点归队':returning?'撤回中':withdrawal?'继续搜':'撤回'
  if(command.textContent!==label)command.textContent=label
  time+=dt
  if(!fleet.population||Math.abs(v)>.09||Math.abs(side)>.09||livingRoom.hour<6||livingRoom.hour>=22){
   if(parked)recall()
   if(units[0])units[0].cautious=false
   return
  }
  parked+=dt
  if(parked<.76)return
  fleet.fieldTeam().forEach((who,i)=>{
   if(!who&&!units[i])return
   units[i]??=create(i===1)
   update(units[i],who,dt)
  })
  for(const site of [journey.yard,journey.market]){
   const c=site.cottage
   if(!c?.root.visible)continue
   const at=c.root.position
   if(units.some(u=>u?.h.visible&&Math.abs(u.x-pos-at.x)<3.3&&Math.abs(u.z+travel-at.z)<4.4))c.reveal()
  }
 }
 return {tick,recall,away,exposed,hurt(u){
  retreat(u,true)
  withdraw(u.name+'受伤 · 全队撤回')
 }}
}

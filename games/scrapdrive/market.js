'use strict'
// A two-slot trolley stays at the stop until the player takes it home.
function buildMarket(site){
 const root=group(scene),roof=group(root),walls=group(root),base=group(root)
 const teal=0x287c78,red=0xbd4627,white=0xffe6bc
 const solids=[],nodes=[],cart=group(scene),basket=group(cart)
 const front={x:0,z:0}
 function solid(x,z,w,d){solids.push({x,z,w:w/2,d:d/2})}
 function wall(x,z,w,d){
  solid(x,z,w,d)
  box(base,x,.15,z,w,.3,d,teal)
  box(walls,x,1.54,z,w,2.48,d,white)
  box(walls,x,2.38,z,w+.03,.31,d+.03,red)
 }
 for(let i=0;i<12;i++)for(let j=0;j<14;j++)box(base,.32+i*.64,.012,-4.16+j*.64,.634,.043,.634,(i+j)%2?0xcfc099:0xb4b4a0)
 for(const d of [-1,1]){
  wall(3.84,d*4.48,7.84,.15);wall(0,d*2.85,.16,3.26)
  for(let j=0;j<7;j++)box(roof,-.48,2.36,d*(1.42+j*.45),1.22,.11,.44,j%2?red:white).rotation.z=.17
  box(walls,-.1,1.36,d*2.85,.06,1.46,2.89,petrol)
  for(let j=-1;j<=1;j++)box(walls,-.16,1.36,d*2.85+j*.83,.04,1.5,.057,brass)
 }
 wall(7.68,0,.17,9);wall(5.16,2.72,.14,3.52);wall(5.16,-2.72,.14,3.52)
 box(roof,3.84,2.87,0,7.98,.24,9.34,teal)
 for(let i=0;i<18;i++)box(roof,3.84,3,i*.52-4.42,7.98,.04,.063,steel)
 box(roof,3.74,3.14,0,5.6,.17,1.72,red)
 badge(roof,'MART 36',5.32,1.44,3.74,3.24,0,0).rotation.x=-PI/2
 box(roof,-.18,2.89,0,.18,1.16,4.31,teal)
 badge(roof,'MART 36',4.05,1,-.28,2.89,0,-PI/2)
 const gate=group(root,5.16,0,0)
 for(let j=0;j<14;j++)box(gate,0,.1+j*.18,0,.12,.173,1.94,j%2?steel:graphite)
 badge(gate,'LOCK',1.15,.35,-.075,1.21,0,-PI/2)
 function node(id,x,z,w,d,height){
  const obj=group(root,x,0,z),gem=mesh(root,new T.OctahedronGeometry(.114),x,height,z,1,1.44,1,id==='till'||id==='gate'?amberLamp:flux)
  const n={market:true,kind:'search',id,x,z,w:w/2,d:d/2,height,obj,gem}
  nodes.push(n);return n
 }
 const shelf=node('shelf',2.68,-2.64,3.18,.75,1.93)
 const cans=group(shelf.obj)
 for(const d of [-1,1])box(shelf.obj,d*1.55,.8,0,.096,1.6,.79,teal)
 box(shelf.obj,0,.81,-.35,3.16,1.56,.07,oak)
 for(let j=0;j<4;j++){
  box(shelf.obj,0,.22+j*.43,0,3.19,.086,.8,white)
  box(shelf.obj,0,.22+j*.43,.41,3.19,.08,.035,red)
  for(let i=0;i<11;i++){
   if((i*3+j+journey.number)%5<2)continue
   const x=-1.31+i*.26,y=.404+j*.43
   cyl(cans,x,y,.17,.103,.276,[red,teal,brass][(i+j)%3])
   cyl(cans,x,y+.14,.17,.106,.019,alloy)
   cyl(cans,x,y,.17,.104,.052,linen)
  }
 }
 const till=node('till',1.09,2.16,1.47,.84,1.64)
 box(till.obj,0,.49,0,1.43,.96,.81,teal)
 box(till.obj,0,1,0,1.56,.095,.94,linen)
 box(till.obj,0,1.16,0,.78,.23,.53,graphite)
 box(till.obj,0,1.36,.11,.51,.28,.125,iron)
 box(till.obj,0,1.36,.039,.4,.16,.02,flux)
 const drawer=box(till.obj,0,1.13,-.23,.69,.13,.42,steel)
 const freezer=node('ice',3.75,2.59,1.55,1.15,1.43)
 box(freezer.obj,0,.49,0,1.57,.9,1.14,ivory)
 box(freezer.obj,0,.67,0,1.61,.16,1.17,teal)
 box(freezer.obj,0,.95,0,1.46,.025,1.04,petrol)
 const lid=group(freezer.obj,0,.99,.57)
 box(lid,0,0,-.56,1.64,.102,1.16,teal)
 box(lid,0,.054,-.55,1.44,.03,.96,glass)
 box(lid,0,.12,-1.04,.57,.074,.08,brass)
 node('gate',5.16,0,.16,1.92,2.07)
 const fridge=node('fridge',6.44,-2.64,1.12,1.1,2.44)
 box(fridge.obj,0,1.05,0,1.14,2.04,1.1,teal)
 for(const [y,h] of [[.71,1.29],[1.74,.67]]){
  box(fridge.obj,0,y,.53,1.09,h,.13,ivory)
  box(fridge.obj,-.39,y,.635,.069,h*.56,.08,iron)
 }
 const motor=node('motor',6.49,2.67,1.28,1.07,1.58)
 box(motor.obj,0,.43,0,1.31,.78,1.06,red)
 box(motor.obj,0,.93,0,1.15,.26,.94,steel)
 cyl(motor.obj,0,.48,-.55,.38,.14,graphite,'z')
 for(let j=-2;j<=2;j++)box(motor.obj,0,.48+j*.105,-.633,.53,.041,.047,alloy)
 for(const x of [-.36,.36])for(const z of [-.42,.42]){
  cyl(cart,x,.16,z,.135,.082,rubber,'x')
  box(cart,x,.61,z,.037,.88,.037,steel)
 }
 box(cart,0,.42,0,.78,.073,.96,steel)
 for(let i=0;i<5;i++)for(const d of [-1,1]){
  box(cart,d*.38,.51+i*.125,0,.036,.032,.96,alloy)
  box(cart,0,.51+i*.125,d*.47,.78,.031,.034,alloy)
 }
 box(cart,0,1.056,-.49,.93,.079,.094,red)
 for(const obj of [roof,walls,base,gate,shelf.obj,cans,cart])batchParts(obj)
 const data=site.state,pack=site.pack
 const names={shelf:'罐头箱',ice:'冷冻餐',fridge:'冰箱',motor:'发电机'}
 const units=id=>id==='fridge'||id==='motor'?2:1
 const used=()=>data.load.reduce((a,id)=>a+units(id),0)
 const collected=id=>data.taken.includes(id)||data.load.includes(id)||pack.empty(id)
 const cargoName=id=>pack.small(id)?pack.name(id):names[id]
 const pushing=()=>data.pushing
 const spot=n=>[root.position.x+n.x,root.position.z+n.z]
 function sync(){
  basket.clear()
  for(const [i,id] of data.load.entries()){
   if(pack.small(id)){
    const item=pack.model(id)
    item.position.set(0,.76,i*.42-.21);item.scale.setScalar(.88);basket.add(item);continue
   }
   if(id==='fridge'||id==='motor'){
    const part=(id==='fridge'?fridge:motor).obj.clone()
    part.visible=true;part.position.set(0,.46,0);part.scale.setScalar(.56);part.rotation.y=PI
    basket.add(part);continue
   }
   box(basket,0,.654,i*.42-.21,.66,.37,.37,id==="ice"?teal:oak)
   box(basket,0,.68,i*.42-.21,.68,.07,.39,brass)
  }
  gate.visible=!data.open;gate.position.y=0
  drawer.position.z=data.key?-.56:-.23
  lid.rotation.x=data.ice?1.29:0
 }
 function blocked(x,z){
  x-=root.position.x;z-=root.position.z
  const hit=q=>Math.abs(x-q.x)<q.w+.29&&Math.abs(z-q.z)<q.d+.29
  return solids.some(hit)||nodes.some(n=>n.obj.visible&&hit(n))
 }
 function advice(n){
  if(!n?.market)return ''
  if(n.id==='truck'&&data.load.some(pack.small))return '卸货收食材，电池和压缩机留作备件'
  if(n.id==='truck')return data.load.length?'仓库可用 '+Math.max(0,roomLeft())+' 格':'折叠占 1 格 · 搬家具快 40%'
  if(n.id==='motor')return '检查启动电路 · 可供电或拆发动机'
  if(n.id==='fridge')return '检查制冷回路 · 可增加食材补给'
  if(['shelf','ice'].includes(n.id)&&typeof data[n.id]==='number')return '食材 +'+data[n.id]+' · 卸货不占仓库'
  return ''
 }
 const labels={till:'翻收银台',shelf:'翻找货架',ice:'打开冰柜',motor:'检查发电机',fridge:'检查冰箱'}
 function choose(a){
  if(!root.visible)return
  const x=a.x-root.position.x,z=a.z-root.position.z
  if(data.pushing&&Math.hypot(a.x-1.9,a.z-1.5)<1.62)return {market:true,kind:'search',id:'truck',label:data.load.length?'卸货到仓库':data.folded?'收起购物车':'带走购物车 · 占 1 格',x:1.9-root.position.x,z:1.5-root.position.z}
  if(!data.pushing&&Math.hypot(x-data.x,z-data.z)<1.58&&reachableLoot(x,z,data,solids,nodes))return {market:true,kind:'search',id:'cart',label:data.folded?'展开购物车':'推购物车',x:data.x,z:data.z}
  if(x<.15||x>7.58||Math.abs(z)>4.37)return
  let nearest,best=1.16
  for(const n of nodes){
   const id=n.id
   if(id==='gate'?data.open:id==='till'?data.key:collected(id))continue
   if(id!=='gate'&&(x<5.16)!==(n.x<5.16))continue
   const d=Math.hypot(Math.max(0,Math.abs(n.x-x)-n.w),Math.max(0,Math.abs(n.z-z)-n.d))
   if(d<best&&reachableLoot(x,z,n,solids,nodes)){best=d;nearest=n}
  }
  if(!nearest)return
  const id=nearest.id
  nearest.label=id==='gate'?(data.key?'打开仓库':'查看仓库锁'):data[id]===true?'查看剩余物品':data[id]&&names[id]?'装车 · '+names[id]:labels[id]
  return nearest
 }
 function animate(n,f){
  if(n.id==='ice'&&!data.ice)lid.rotation.x=1.29*f
  if(n.id==='shelf'&&!data.shelf)cans.position.x=.037*sin(f*PI*8)
  if((n.id==='motor'||n.id==='fridge')&&data.pushing&&used()===0){
   n.obj.position.y=.24*sin(PI*f)
   n.obj.rotation.z=.08*sin(2*PI*f)
  }
  if(n.id==='till')drawer.position.z=-.23-.33*f
  if(n.id==='gate'&&data.key)gate.position.y=2.7*f
 }
 function complete(n){
  const id=n.id
  if(id==='fridge'||id==='motor'){
   site.repairs.show(id);return '检查完成 · 可稍后再来'
  }
  if(id==='cart'){data.pushing=true;return '推车中 · 靠近货架和冰柜翻找'}
  if(id==='till'){data.key=true;return '找到仓库钥匙 · 去右侧卷帘门'}
  if(id==='gate'){
   if(!data.key)return '仓库上锁 · 去入口右下方搜收银台'
   data.open=true;return '仓库打开 · 冰箱或发电机可装车'
  }
  if(id==='truck'){
   if(!data.load.length){
    if(!data.folded&&roomLeft()<1)return '仓库已满 · 先整理零件'
    data.folded=true;data.pushing=false;data.x=-1.23;data.z=1.61
    return '购物车已折叠 · 以后搬运家具速度 +40%'
   }
   const need=data.load.reduce((n,k)=>n+(pack.small(k)?Number(!!pack.info(pack.index(k))[5]):k==='fridge'?partSlots(3):k==='motor'?partSlots(2):0),0)
   if(need&&roomLeft()<need)return '仓库还差 '+(need-roomLeft())+' 格 · 退货或整理零件'
   const result=[]
   for(const k of [...data.load]){
    if(pack.small(k)){result.push(pack.deposit(pack.index(k),true));continue}
    if(k==='motor'||k==='fridge'){
     const device=marketDevice(k)
     device.aboard=true
     result.push(names[k]+(device.condition==='fault'?' · 放下推车，上车进工厂维修':' · 已启用'))
    }
    else{livingRoom.addFood(data[k]);result.push('食材 +'+data[k])}
    data.taken.push(k)
   }
   journey.missions.mark("unload")
   data.load=[];count++;return result.join(' · ')
  }
  if(id==='ice'||id==='shelf'){
   if(typeof data[id]!=='number'){
    pack.open(id)
    return '物资已查看 · 可随时打开背包'
   }
  }
  if(!data.pushing)return '先推门口的购物车'
  if(used()+units(id)>2)return '购物车装不下 · 先回车卸货或放回一件'
  data.load.push(id)
  return names[id]+'已装入 · 回卡车右后侧卸货'
 }
 function tick(a,outside,held,t){
  root.position.set(5.72-pos,0,travel-site.s+1.45)
  root.visible=Math.abs(root.position.z-(outside?a.z:0))<28||data.pushing
  cart.visible=root.visible&&(data.pushing?outside:!data.folded)
  if(!root.visible)return
  const cut=outside&&a.x>root.position.x-2.9&&Math.abs(a.z-root.position.z)<6.5
  roof.visible=walls.visible=!cut
  if(data.pushing&&outside){
   const angle=expedition.facing
   let steer=angle
   for(const delta of [0,.38,-.38,.76,-.76,1.2,-1.2,1.57,-1.57,PI]){
    const dir=angle+delta
    if(!blocked(a.x+1.08*sin(dir),a.z+1.08*cos(dir))){steer=dir;break}
   }
   cart.position.set(a.x+.93*sin(steer),0,a.z+.93*cos(steer));cart.rotation.y=steer
  }else{cart.position.set(root.position.x+data.x,0,root.position.z+data.z);cart.rotation.y=PI/2}
  cans.visible=!collected('shelf')
  for(const n of nodes){
   const id=n.id
   n.obj.visible=id==='gate'?!data.open:!['fridge','motor'].includes(id)||!collected(id)
   n.gem.visible=cut&&!held&&(id==='till'?!data.key:id==='gate'?!data.open:!collected(id))
   n.gem.rotation.y=t*2
  }
 }
 sync()
 function barriers(emit){
  for(const b of solids)emit(b.x,b.z,b.w,b.d,2.8,true)
  for(const n of nodes)if(n.obj.visible)emit(n.x,n.z,n.w+.045,n.d+.06,n.height,n.id==='gate')
  if(cart.visible&&!data.pushing)emit(data.x,data.z,.48,.63,1)
 }
 return {reveal(){roof.visible=walls.visible=false},barriers,site,root,front,nodes,cart,solids,sync,advice,blocked,choose,spot,tick,animate,pushing,get offset(){return travel-site.s},get open(){return true},get left(){return ['shelf','ice','motor','fridge'].filter(id=>!collected(id)).length},
  complete(n){
   const slots=marketSlots(),msg=complete(n)
   if(slots!==marketSlots())bag.forEach(stow)
   sync()
   return msg
  },
  parkCart(){
   data.pushing=false
   if(!data.folded){
    data.x=cart.position.x-root.position.x;data.z=cart.position.z-root.position.z
    if(blocked(cart.position.x,cart.position.z)||data.x< -2.7){data.x=-1.23;data.z=1.61;say('购物车停在超市门外')}
   }
   sync()
  },
  putBack(){
   if(data.load.length){
    const k=data.load.pop()
    say((pack.small(k)?pack.back(k):names[k])+'已放回原处')
   }
   else if(data.folded){data.pushing=false;say('已收起购物车 · 回到超市门口可展开')}
   else return this.parkCart()
   sync()
  },
  hint(){return data.folded&&!data.pushing?'到超市门口展开购物车':data.pushing?'购物车 '+used()+'/2 · '+(data.load.map(cargoName).join('、')||(data.open?'仓库已开':data.key?'去右侧卷帘门':'收银台找钥匙')):data.open?'仓库已开 · 再推车取货':data.key?'钥匙已拿 · 右侧仓库':'门外推车 · 收银台找钥匙'}}
}

function mountMarketGear(){
 const fridge=group(chassis,0,1.93,.85),rack=group(chassis)
 box(fridge,0,0,0,1.39,.72,.75,0x49827a)
 box(fridge,0,.37,0,1.38,.045,.74,ivory)
 box(fridge,.27,.41,0,.028,.04,.74,graphite)
 for(const x of [-.52,.52])box(fridge,x,.39,0,.071,.074,.78,oak)
 box(fridge,-.11,.44,.22,.41,.084,.066,iron)
 for(let j=0;j<5;j++)box(rack,0,.04*j,0,.62,.027,.76,steel)
 box(rack,0,.23,-.34,.69,.069,.074,0xbc472e)
 for(const x of [-.26,.26])cyl(rack,x,.25,.28,.094,.069,rubber,'x')
 const generator=group(chassis)
 box(generator,0,0,0,.65,.48,.68,berry)
 box(generator,0,.24,0,.59,.094,.59,steel)
 cyl(generator,0,0,.35,.19,.052,graphite,'z')
 batchParts(fridge);batchParts(rack)
 return ()=>{
  const devices=journey.market.state.devices
  fridge.visible=journey.market.state.taken.includes('fridge')&&!devices?.fridge?.scrapped
  generator.visible=!!devices?.motor?.aboard
  const z=fridge.visible?1.77:.85
  generator.position.set(-.385,1.87,z)
  rack.position.set(generator.visible?.385:-.385,1.63,z)
  rack.visible=journey.market.state.folded

 }
}

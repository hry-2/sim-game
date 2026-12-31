'use strict'
// The shop faces west. Coordinates below use the road centre as x=0.
function buildFuelStop(site){
 const root=group(scene),roof=group(root),front=group(root),walls=group(root)
 const canopy=group(root),sill=group(root)
 const gate=group(root,8.94,0,-1),shutter=group(front,6.46,0,-2.67)
 const stock=group(root),cart=group(root,7.64,0,-2.67)
 const teal=patina(0x227468),red=patina(0xb63a26),sand=0xe6c58e
 const obstacles=[]
 function wall(p,x,z,w,l,h=2.72,m=sand){
  box(p,x,h/2,z,w,h,l,m)
  if(p===front)box(sill,x,.211,z,w+.026,.34,l,teal)
  obstacles.push([x,z,w/2+.21,l/2+.21,h])
 }
 box(root,9,.025,-.35,6.05,.09,8.35,0x928673)
 for(let i=0;i<7;i++)for(let j=0;j<10;j++)
  box(root,6.84+i*.74,.082,-3.86+j*.74,.731,.03,.731,(i+j)%2?0xc2ae88:0x91866c)
 wall(walls,11.64,-.35,.19,7.83)
 wall(walls,9,-4.2,5.47,.17)
 wall(front,9,3.5,5.47,.17)
 wall(front,6.43,-.65,.18,2.47)
 wall(front,6.43,-3.92,.18,.65)
 wall(front,6.43,3,.18,1.03)
 for(const z of [-.65,3])box(front,6.306,1.65,z,.09,1.27,z<0?2.21:.86,glass)
 for(const z of [.59,2.46])box(front,6.34,1.29,z,.24,2.59,.14,teal)
 box(front,6.35,2.5,1.52,.23,.45,2.05,teal)
 badge(front,'OPEN',1.24,.36,6.204,2.52,1.52,-PI/2)
 wall(walls,7.25,-1,1.73,.16,2.42,teal)
 wall(walls,10.68,-1,2.08,.16,2.42,teal)
 for(let j=0;j<12;j++){
  box(gate,0,.17+j*.193,0,1.67,.182,.13,j%3?steel:iron)
  box(shutter,0,.17+j*.202,0,.14,.196,1.91,steel)
 }
 box(gate,0,.96,.09,.22,.31,.13,paint)
 badge(gate,'LOCKED',1.27,.32,0,1.57,.092,0)
 box(roof,9,2.83,-.35,5.91,.27,8.35,teal)
 for(let i=0;i<24;i++)box(roof,6.25+i*.24,3.01,-.35,.06,.11,8.1,green)
 box(roof,5.69,2.83,1.21,1.03,.25,4.73,teal)
 for(const [y,h,m] of [[2.74,.09,cream],[2.96,.31,red],[3.16,.08,cream]]){
  box(roof,5.15,y,1.21,.12,h,4.74,m)
  box(roof,8.48,y,3.61,6.78,h,.13,m)
 }
 badge(roof,'MART',2.48,.66,5.04,3.02,1.21,-PI/2)
 badge(roof,'GAS 07',2.28,.53,10.01,3.02,3.701,0)
 for(const z of [-3.4,-2.6,2.81]){
  box(root,11.14,.93,z,.7,1.73,.73,teal)
  for(let j=0;j<5;j++)box(root,10.761,.47+j*.21,z,.081,.119,.56,steel)
 }
 // Empty shelves stay after the supplies are taken.
 wall(root,10.69,1.06,.76,2.41,1.61,iron)
 for(let i=0;i<4;i++){
  box(root,10.24,.32+i*.44,1.06,.49,.072,2.43,cream)
  for(let j=0;j<7;j++)if((i+j)%4!==0){
   const z=.08+j*.323
   cyl(stock,10.21,.51+i*.44,z,.103,.273,[red,paint,teal][j%3])
   cyl(stock,10.21,.641+i*.44,z,.106,.024,alloy)
  }
 }
 box(stock,10.08,.83,2.11,.067,1.43,.07,scarlet).rotation.x=.23
 box(cart,0,.265,0,1.22,.147,1.06,paint)
 for(const x of [-.45,.45])for(const z of [-.39,.39])cyl(cart,x,.158,z,.114,.115,rubber,'z')
 const previews=site.offers.map((k,i)=>{
  const part=model(k);cart.add(part)
  part.position.set((i-1)*.38,.591,0);part.scale.setScalar(.48)
  return part
 })
 const halo=mesh(cart,new T.TorusGeometry(.535,.019,6,32),0,.419,0,1,1,1,new T.MeshBasicMaterial({color:0xba79ff}))
 halo.rotation.x=PI/2
 let cargo=null,slide=1
 const till=group(root,7.75,.981,3.01)
 box(till,0,.14,0,.66,.27,.449,teal)
 box(till,0,.37,.108,.639,.261,.186,iron)
 badge(till,'07',.35,.142,0,.37,.009,PI)
 const drawer=group(till)
 box(drawer,0,.11,-.234,.566,.157,.311,steel)
 box(drawer,0,.201,-.253,.37,.024,.207,cream)
 const hinge=group(cart,-.58,.34,0),lid=group(hinge,.58,0,0)
 for(let j=0;j<5;j++)box(lid,0,.101+j*.193,0,1.19,.182,1.03,0x98643b)
 for(const x of [-.395,.395])box(lid,x,.48,0,.105,1,1.06,steel)
 badge(lid,'?',.52,.32,0,.49,.526,0)
 // Rooftop compressor, patched sheets and the broken vent stack.
 box(roof,10.4,3.29,-2.77,1.62,.53,1.57,steel)
 for(const x of [10.05,10.76]){
  cyl(roof,x,3.57,-2.77,.344,.059,iron)
  for(let j=0;j<6;j++)box(roof,x,3.613,-2.77,.052,.023,.6,alloy).rotation.y=j*PI/6
  cyl(roof,x,3.645,-2.77,.084,.056,brass)
 }
 hose(roof,copper,.071,[10.39,3.24,-2],[10.42,3.16,-.81],[9.85,3.14,-.52],[9.46,2.93,-.52])
 for(let i=0;i<3;i++)box(roof,7.58+i*.29,3.07,.82,.278,.061,2.13,0x95593b).rotation.y=.052
 for(const z of [-.93,3.34]){
  cyl(front,5.33,1.38,z,.073,2.73,teal)
  for(let j=0;j<3;j++)cyl(front,5.33,.21+j*.29,z,.081,.145,paint)
 }
 for(const z of [-1.46,.39,2.58,3.34])box(front,6.24,1.32,z,.073,2.54,.097,red)
 for(let i=0;i<4;i++)box(front,6.21,1.51,-1.65+i*.534,.09,.098,1.21,0x996235).rotation.x=i%2?.35:-.21
 for(let i=0;i<3;i++){
  cyl(root,6.32,.213+i*.24,-4.79,.471,.212,rubber)
  cyl(root,6.32,.322+i*.24,-4.79,.276,.017,steel)
 }
 // Twin pumps and a roadside enamel sign.
 box(canopy,7.44,2.92,5.31,4.44,.23,2.35,red)
 box(canopy,7.44,2.777,5.31,4.47,.096,2.38,cream)
 for(const x of [6.43,8.45]){
  wall(root,x,5.31,.83,.6,1.88,red)
  box(root,x,.147,5.31,1.08,.19,.88,steel)
  for(let j=0;j<4;j++)box(root,x,.49+j*.107,5.62,.55,.052,.028,iron)
  cyl(root,x-.462,1.49,5.31,.2,.043,red,'x')
  box(root,x,1.487,5.31,.919,.85,.68,ivory)
  badge(root,'89.9',.685,.24,x,1.53,5.661,0)
  cyl(canopy,x,2.31,5.31,.081,1.13,steel)
  hose(root,rubber,.04,[x+.35,1.49,5.38],[x+.61,.34,5.44],[x+.88,.49,5.48],[x+.53,1.27,5.49])
 }
 cyl(canopy,5.43,1.81,6.65,.091,3.62,teal)
 box(canopy,5.43,3.69,6.65,2.15,1.18,.23,red)
 badge(canopy,'GAS',1.99,.839,5.43,3.71,6.78,0)
 for(let j=0;j<6;j++)box(canopy,4.59+j*.336,3.19,6.785,.183,.092,.056,lit)
 // Floor markings remain visible in cutaway mode.
 box(sill,6.43,.115,1.53,.31,.064,1.75,paint)
 for(let j=0;j<7;j++)box(sill,6.43,.154,.78+j*.242,.302,.018,.102,iron).rotation.y=.36
 box(sill,6.43,.24,-2.68,.14,.32,2.05,steel)
 for(let j=0;j<3;j++){
  const x=7.15+j*1.46
  box(root,x,.117,-.95,.73,.022,.141,paint)
 }
 for(const z of [-3.33,-1.98])box(root,6.821,.109,z,2.64,.027,.074,paint)
 for(const x of [7.32,8.11]){
  box(root,x,.475,3.044,.715,.78,.68,0x815a36)
  for(const z of [2.767,3.322])box(root,x,.561,z,.749,.675,.079,0xb48a56)
  obstacles.push([x,3.044,.55,.54])
 }
 for(let j=0;j<3;j++){
  const z=-3.56+j*.764
  cyl(root,9.978,.548,z,.361,.923,j===1?red:green)
  for(const y of [.229,.766,1.01])cyl(root,9.978,y,z,.374,.047,steel)
  obstacles.push([9.978,z,.526,.526])
 }
 ;[root,roof,canopy,sill,front,walls,stock,gate,cart,lid,shutter].forEach(batchParts)
 const nodes=[
  ['pump','抽取余油',6.43,5.31],['shelf','翻找货架',10.14,1.06],
  ['till','搜收银台',7.75,2.81],['pry','撬开仓库',8.94,-.8],['roll','撬开木箱',7.64,-2.67]
 ].map(([kind,label,x,z])=>{
  const gem=mesh(root,new T.OctahedronGeometry(.161),x,1.93,z,1,1.4,1,kind==='roll'?0xbb67ff:flux)
  return {fuelStop:true,kind,label,x,z,gem}
 })
 const spot=n=>[n.x-pos,root.position.z+n.z]
 const close=()=>Math.abs(travel-site.s)<7.5
 const canLift=()=>site.stage===3&&slide>=1&&Math.hypot(5.54-pos,travel-site.s-2.67)<7.8
 function blocked(x,z){
  x+=pos;z-=root.position.z
  return obstacles.some(([a,b,w,l])=>Math.abs(a-x)<w&&Math.abs(b-z)<l)||
   x>6.15&&x<11.86&&Math.abs(z+1)<.29&&site.stage<2||
   Math.abs(x-6.46)<.29&&z< -1.65&&z> -3.88||
   Math.abs(x-cart.position.x)<.76&&Math.abs(z+2.67)<.72
 }
 function active(n){
  if(n.kind==='till')return !site.voucher&&site.stage<3
  return n.kind==='pump'?!site.fuel:n.kind==='shelf'?site.stage===0:n.kind==='pry'?site.stage===1:site.stage===2
 }
 function choose(a){
  if(!root.visible)return
  const x=a.x+pos,z=a.z-root.position.z
  return nodes.filter(n=>active(n)&&Math.hypot(n.x-x,n.z-z)<1.43&&
   (n.kind==='pump'||x>6.62&&z<3.32&&(n.kind==='roll'?z< -1.26:z>-.78))).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]
 }
 function animate(kind,f){
  if(kind==='shelf')stock.scale.y=1-.99*f
  if(kind==='pry')gate.position.y=2.59*f
  if(kind==='till')drawer.position.z=-.247*f
  if(kind==='roll'){
   hinge.rotation.z=f*1.78
   hinge.position.y=.34+.12*f
  }
 }
 function complete(n){
  if(n.kind==='pump'){site.fuel=true;return '收集余油 · 提速 '+site.distance+' 米'}
  if(n.kind==='till'){site.voucher=true;return '找到保修券 · 仓库任选 3 级设备'}
  if(n.kind==='roll'){
   site.opened=true
   journey.openWarehouse()
   return '木箱已打开 · 可稍后回来挑选'
  }
  site.stage++
  if(n.kind==='shelf'){
   metal+=site.scrap
   const upgrade=tripSave.supplies.bag<5
   if(upgrade)tripSave.supplies.bag=5
   return '找到撬棍 · 废钢 +'+site.scrap+(upgrade?' · 换上邮差包 5 格':'')
  }
  return '仓库已开 · 查看木箱'
 }
 function tick(a,outside,time,busy,dt){
  root.position.set(-pos,0,travel-site.s)
  root.visible=Math.abs(root.position.z-(outside?a.z:0))<36
  if(!root.visible)return
  const cut=outside&&a.x+pos>2.24
  roof.visible=front.visible=canopy.visible=!cut
  sill.visible=cut
  walls.scale.y=cut ? .26 : 1
  stock.visible=site.stage===0
  if(site.stage>=2)gate.visible=false
  if(site.voucher)drawer.position.z=-.247
  if(site.opened)nodes.at(-1).label='挑选设备'
  for(const part of previews)part.visible=site.stage===2&&(site.opened||hinge.rotation.z>.36)
  halo.visible=site.stage===3||site.opened&&site.stage===2
  halo.scale.setScalar(1+.085*sin(time*5))
  lid.visible=!site.opened&&site.stage<3
  if(site.stage>=3){
   if(!cargo&&site.stage===3){
    cargo=model(journey.cargo());cart.add(cargo)
    cargo.position.y=.72;cargo.scale.setScalar(1.17)
    slide=outside?0:1
   }
   slide=Math.min(1,slide+dt*.73)
   shutter.position.y=2.61*smooth(slide*2.5)
   shutter.visible=slide<1
   cart.position.x=7.64-2.1*smooth((slide-.4)/.6)
  }
  for(const n of nodes){
   n.gem.visible=outside&&active(n)&&!busy
   n.gem.rotation.y=time*2
   n.gem.position.y=n.kind==='till'?1.76:(n.kind==='roll'?1.66:2.03)+.09*sin(time*3)
  }
 }
 function guide(a){
  if(Math.abs(a.z-root.position.z)>=7.5||site.stage===4)return
  const x=a.x+pos,z=a.z-root.position.z
  const back=site.stage===3
  let goal
  if(back&&x<6.44)return [1.92,.31,'驾驶室']
  if((!back&&x<6.44)||(back&&z>-.93))goal=[6.43,1.52,back?'出口':'便利店']
  else if(back||site.stage===2&&z>-.98)goal=[8.94,-1,'仓库门']
  else goal=[[10.14,1.06,'货架'],[8.94,-.8,'仓库锁'],[7.64,-2.67,'木箱']][site.stage]
  return [goal[0]-pos,goal[1]+root.position.z,goal[2]]
 }
 function hoist(){
  if(!canLift())return false
  if(!spaceFor(journey.cargo())){openShop(spaceHint(journey.cargo()));return true}
  tripSave.write()
  scene.attach(cargo)
  near={k:journey.cargo(),p:cargo,level:site.voucher?3:2,warehouse:true}
  site.stage=4;pickup()
  return true
 }
 function barriers(emit){
  for(const [x,z,w,d,h] of obstacles)emit(x,z,w-.19,d-.19,h||1.04,h>2)
  for(const z of [-3.4,-2.6,2.81])emit(11.14,z,.42,.37,1.8)
  emit(10.21,1.06,.25,1.22,1.62)
  if(site.stage<2)emit(8.94,-1,.84,.07,2.45,true)
  if(shutter.visible)emit(6.46,-2.67,.07,1.06,2.45,true)
  emit(cart.position.x,-2.67,.61,.54,1.25)
 }
 return {barriers,root,guide,tick,blocked,choose,spot,animate,complete,close,canLift,hoist,
  get hint(){if(site.stage===2&&site.opened)return '靠近木箱 · 挑选设备'
   return ['右侧进店 · 翻找货架','用撬棍打开仓库','进仓库 · 检查木箱','回车上吊装设备','仓库设备已搬走'][site.stage]}}
}

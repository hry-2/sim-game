function buildRaidGarage(site){
  const root=group(scene),roof=group(root),base=group(root),blocks=[],nodes=[]
  root.visible=false
  const tint=0x416583,wood=0xa76940,milk=0xffdfa7
  function solid(x,z,w,d,h,color){
   blocks.push({x,z,w:w/2,d:d/2,h})
   box(base,x,h/2,z,w,h,d,color)
  }
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)
   box(base,.32+i*.64,.025,-2.88+j*.64,.63,.05,.63,((i+j)%2?0x969688:0xa5a899))
  solid(6.4,0,.2,6.5,2.5,milk)
  for(const d of [-1,1]){
   solid(3.2,d*3.2,6.4,.16,2.5,milk)
   solid(0,d*2.21,.18,2,2.5,tint)
   box(base,3.2,2.16,d*3.2,6.48,.32,.19,tint)
   box(base,-.12,1.49,d*2.22,.12,1.17,1.46,wood)
   for(const k of [-1,1])box(base,-.19,1.49,d*2.22+k*.34,.05,.98,.59,0x588585)
   box(base,-.2,.9,d*2.22,.31,.12,1.66,milk)
   box(base,-.24,2.26,d*1.16,.24,.24,.24,amberLamp)
  }
   box(roof,2.88,2.74,0,7.69,.28,6.96,tint)
   for(let i=0;i<17;i++)box(roof,2.88,2.92,i*.414-3.31,7.64,.11,.064,steel)
   for(let i=0;i<14;i++)box(roof,-.69,2.57,i*.48-3.12,1.11,.16,.47,i%2?milk:paint)
    solid(4.53,0,2.02,3.37,.4,graphite)
    box(base,4.53,.94,0,1.94,.83,3.54,paint)
    box(base,4.53,1.56,.14,1.72,.62,1.91,petrol)
    box(base,4.53,1.91,.14,1.84,.14,2.04,milk)
    for(const j of [-1,1])for(const k of [-1,1]){
     cyl(base,4.53+j,.57,k*1.15,.45,.29,rubber,'x')
     cyl(base,4.53+j*1.16,.57,k*1.15,.23,.06,steel,'x')
    }
  for(const d of [-1,1]){
   const z=d*2.54,x=1.77
   solid(x,z,1.68,.92,1.06,paint)
   for(let i=0;i<3;i++){
    box(base,x,.27+.32*i,z-d*.47,1.56,.27,.06,graphite)
    box(base,x,.28+.32*i,z-d*.53,.54,.06,.09,milk)
   }
   box(base,x,1.11,z,1.79,.12,1,steel)
   if(d>0)for(let i=0;i<2;i++)cyl(base,x,1.33+i*.29,z,.46,.28,rubber)
   const gem=mesh(root,new T.OctahedronGeometry(.17),x,2.18,z,1,1.35,1,amberLamp)
   const id=site.id+(d<0?'A':'B')
   nodes.push({block:blocks.at(-1),x,z,id,gem,origin:root.position,raid:true,kind:'search',label:(d<0?'搜工具柜':'搜零件柜')})
  }
  const engine={id:'garageEngine',x:1.77,z:-2.54,origin:root.position,raid:true,kind:'search',label:'搬高扭矩发动机',block:nodes[0].block}
  const prize=group(root,engine.x,1.35,engine.z)
  prize.add(model(2))
  badge(prize,'高扭矩发动机',1.65,.42,0,1.05,.48,0)
  badge(root,'汽修厂 · 发动机',1.86,.42,-.3,2.28,0,-PI/2)
  engine.available=()=>!tripSave.supplies.garageEngine
  engine.collect=()=>{
   if(!engine.available()||job||!spaceFor(2))return false
   const part={k:2,l:3,rare:true,p:model(2)}
   bag.push(part);stow(part);selected=bag.length-1
   tripSave.supplies.garageEngine=true;prize.visible=false
   return true
  }
  batchParts(base);batchParts(roof)
  badge(roof,site.name,4.46,1.18,2.91,3.06,0,0).rotation.x=-PI/2
  badge(roof,site.name,3.24,.81,-1.07,2.96,0,-PI/2)
  function blocked(x,z){
   return blocks.some(b=>Math.abs(x-root.position.x-b.x)<b.w+.28&&Math.abs(z-root.position.z-b.z)<b.d+.28)
  }
  function tick(a,outside){
   root.position.set(5.72-pos,0,travel-site.s+1.45)
   root.visible=Math.abs(root.position.z-(outside?a.z:0))<27
   roof.visible=!outside||a.x<root.position.x-1.6
   prize.visible=engine.available()
   for(const n of nodes)n.gem.rotation.y+=.035
  }
  function choose(a){
   const x=a.x-root.position.x,z=a.z-root.position.z
   if(x<.1||x>6.3||Math.abs(z)>3.1)return
   if(engine.available()&&Math.hypot(x-engine.x,z-engine.z)<1.72&&reachableLoot(x,z,engine.block,blocks))return engine
   return nodes.find(n=>Math.hypot(x-n.x,z-n.z)<1.85&&reachableLoot(x,z,n.block,blocks))
  }
  function barriers(emit){
   for(const b of blocks){
    const wall=b.h>2
    const car=b.h<1
    emit(b.x,b.z,b.w+(wall ? 0 : car ? .24 : .06),b.d+(wall ? 0 : .09),wall?b.h:car?2:1.62,wall)
   }
  }
  return {reveal(){roof.visible=false},barriers,nodes,engine,front:{x:0,z:0},root,site,blocked,tick,choose,spot:n=>[root.position.x+n.x,root.position.z+n.z],get offset(){return travel-site.s},open:true,left:0}
}

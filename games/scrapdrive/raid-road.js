function buildRaidGarage(site){
  const root=group(scene),roof=group(root),base=group(root),blocks=[],nodes=[]
  root.visible=false
  const tint=0x416583,wood=0xa76940,milk=0xffdfa7
  function solid(x,z,w,d,h,color){
   blocks.push({x,z,w:w/2,d:d/2})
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
   for(let i=0;i<2;i++)cyl(base,x,1.33+i*.29,z,.46,.28,rubber)
   const gem=mesh(root,new T.OctahedronGeometry(.17),x,2.18,z,1,1.35,1,amberLamp)
   const id=site.id+(d<0?'A':'B')
   nodes.push({x,z,id,gem,origin:root.position,raid:true,kind:'search',label:(d<0?'搜工具柜':'搜零件柜')})
  }
  batchParts(base);batchParts(roof)
  badge(roof,site.name,4.46,1.18,2.91,3.06,0,0).rotation.x=-PI/2
  badge(roof,site.name,3.24,.81,-1.07,2.96,0,-PI/2)
  function blocked(x,z){
   return blocks.some(b=>Math.abs(x-root.position.x-b.x)<b.w+.28&&Math.abs(z-root.position.z-b.z)<b.d+.28)
  }
  function tick(a,outside){
   root.position.set(5.72-pos,0,travel-site.s+1.45)
   root.visible=Math.abs(site.s-travel)<27
   roof.visible=!outside||a.x<root.position.x-1.6
   for(const n of nodes)n.gem.rotation.y+=.035
  }
  function choose(a){
   if(a.x<root.position.x+.1)return
   return nodes.find(n=>Math.hypot(a.x-root.position.x-n.x,a.z-root.position.z-n.z)<1.85)
  }
  return {front:{x:0,z:0},root,site,blocked,tick,choose,spot:n=>[root.position.x+n.x,root.position.z+n.z],get offset(){return travel-site.s},open:true,left:0}
}

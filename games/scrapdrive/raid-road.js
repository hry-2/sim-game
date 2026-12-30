// The three stops share one world. Only the trading post commits the haul.
function makeRaidRoad(){
 const order=['home','market','garage']
 for(let i=2;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 const names={home:'废弃民宅',market:'公路超市',garage:'汽修厂',post:'交易站'}
 const stops=[...order,'post'].map((id,i)=>({
  id,name:names[id],s:310+i*48+Math.floor(Math.random()*9),
  count:id==='post'?0:({home:1,market:4,garage:5}[id])+Math.floor(Math.random()*3)
 }))
 const market=stops.find(s=>s.id==='market')
 journey.market.s=market.s
 const post=stops[3]
 journey.buildings.splice(0,journey.buildings.length,...stops.map(s=>s===market?journey.market:s))
 for(const station of journey.stations)station.claimed=0
 next=barrier=journey.routeEnd+100
 for(const o of [...obstacles,...roadside]){
  if(o.s>275&&o.s<500)o.s+=300
 }
 for(let i=1;i<stops.length;i++){
  if(Math.random()<.7)wreck(-2.45,(stops[i-1].s+stops[i].s)/2)
 }
 function build(site){
  const home=site.id==='home',trade=site===post

  const root=group(scene),roof=group(root),base=group(root),blocks=[],nodes=[]
  root.visible=false
  const tint=home?0xb95535:trade?0x287d68:0x416583,wood=0xa76940,milk=0xffdfa7
  function solid(x,z,w,d,h,color){
   blocks.push({x,z,w:w/2,d:d/2})
   box(base,x,h/2,z,w,h,d,color)
  }
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)
   box(base,.32+i*.64,.025,-2.88+j*.64,.63,.05,.63,home?(i%2?0xbd9263:0xc89d71):((i+j)%2?0x969688:0xa5a899))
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
  if(home){
   for(const d of [-1,1])for(let j=0;j<15;j++)
    box(roof,j*.48-.16,3.29,d*1.73,.473,.18,3.78,j%3?tint:0xcb6942).rotation.x=d*.37
   box(roof,4.9,3.65,-1.27,.67,1.68,.62,wood)
   box(roof,4.9,4.54,-1.27,.79,.18,.74,milk)
   solid(4.81,-2.32,2.64,1.4,.51,wood)
   box(base,4.81,.58,-2.32,2.61,.32,1.35,milk)
   box(base,4.48,.76,-2.32,1.94,.18,1.39,0x47887a)
   box(base,5.77,.84,-2.32,.46,.21,1.12,ivory)
   box(base,3.3,.071,0,2.7,.04,2.18,tint)
   for(const j of [-1,1])box(base,3.3,.1,j*.89,2.66,.02,.09,milk)
  }else{
   box(roof,2.88,2.74,0,7.69,.28,6.96,tint)
   for(let i=0;i<17;i++)box(roof,2.88,2.92,i*.414-3.31,7.64,.11,.064,steel)
   for(let i=0;i<14;i++)box(roof,-.69,2.57,i*.48-3.12,1.11,.16,.47,i%2?milk:paint)
   if(!trade){
    solid(4.53,0,2.02,3.37,.4,graphite)
    box(base,4.53,.94,0,1.94,.83,3.54,paint)
    box(base,4.53,1.56,.14,1.72,.62,1.91,petrol)
    box(base,4.53,1.91,.14,1.84,.14,2.04,milk)
    for(const j of [-1,1])for(const k of [-1,1]){
     cyl(base,4.53+j,.57,k*1.15,.45,.29,rubber,'x')
     cyl(base,4.53+j*1.16,.57,k*1.15,.23,.06,steel,'x')
    }
   }else{
    solid(3,0,.87,5,1.04,wood)
    for(let i=0;i<6;i++){
     box(base,3,1.26,i*.78-2,.64,.47,.65,i%2?paint:petrol)
     box(base,3,1.5,i*.78-2,.67,.06,.69,milk)
    }
    for(const d of [-1,1]){
     box(base,-1.13,.81,d*2.15,.65,1.62,.72,paint)
     box(base,-1.13,1.55,d*2.15,.75,.71,.85,milk)
     box(base,-1.52,1.55,d*2.15,.03,.43,.62,graphite)
    }
   }
  }
  if(!trade)for(const d of [-1,1]){
   const z=d*2.54,x=1.77
   solid(x,z,1.68,.92,1.06,home?wood:paint)
   for(let i=0;i<3;i++){
    box(base,x,.27+.32*i,z-d*.47,1.56,.27,.06,home?0xc38a53:graphite)
    box(base,x,.28+.32*i,z-d*.53,.54,.06,.09,milk)
   }
   box(base,x,1.11,z,1.79,.12,1,home?milk:steel)
   if(home){
    box(base,x,1.39,z,.59,.44,.36,0xb4422e)
    box(base,x,1.39,z-d*.19,.33,.08,.04,ivory)
    box(base,x,1.39,z-d*.19,.08,.33,.04,ivory)
   }else for(let i=0;i<2;i++)cyl(base,x,1.33+i*.29,z,.46,.28,rubber)
   const gem=mesh(root,new T.OctahedronGeometry(.17),x,2.18,z,1,1.35,1,amberLamp)
   const id=site.id+(d<0?'A':'B')
   nodes.push({x,z,id,gem,market:true,raid:true,kind:'search',label:home?(d<0?'搜药柜':'搜餐柜'):(d<0?'搜工具柜':'搜零件柜')})
  }
  batchParts(base);batchParts(roof)
  badge(roof,site.name,4.46,1.18,2.91,home?4.08:3.06,0,0).rotation.x=-PI/2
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
  site.cottage={front:{x:0,z:0},root,site,blocked,tick,spot:n=>[root.position.x+n.x,root.position.z+n.z],animate(){},get offset(){return travel-site.s},nodes,blocks,open:true,left:0}
 }
 for(const site of stops)if(site!==market)build(site)
 const nearest=()=>journey.nearest(stops)
 const active=()=>nearest()===market?journey.market.cottage:nearest().cottage
 function guide(){
  const near=nearest(),next=stops.find(s=>s.s>travel+6)||post
  return Math.abs(near.s-travel)<7?near:next
 }
 return {stops,market,post,nearest,active,guide}
}

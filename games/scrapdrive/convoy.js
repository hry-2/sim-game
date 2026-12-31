// Guard IDs follow all regular patrols so older saves retain their kills.
function createConvoy(root,patrols,kinds,defeated,state,pause){
 const {s}=journey.convoy,site=group(root,0,0,-s),guards=new Set()
 // Use a separate roll stream, independent of roadside loot and saved patrol IDs.
 let seed=Math.imul(journey.number^0x36ad32,2654435761)>>>0
 const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 const sizeRoll=roll(3)
 const heavyFirst=journey.number%2===0
 const roster=[[2.6,-5,heavyFirst?'heavy':'walker'],[3.5,-2,'runner'],[3.7,2,'walker'],[2.5,5,heavyFirst?'walker':'heavy']]
 // Preserve the four original guard IDs in partially cleared encounters.
 const legacy=!state.convoySize&&roster.some((_,i)=>defeated.has(patrols.length+i)||state.injuries[patrols.length+i])
 state.convoySize??=legacy?4:3+sizeRoll
 const tier=state.convoySize-3,danger=['小队','护卫队','重甲队'][tier]
 if(state.convoySize===3)roster.pop()
 if(state.convoySize===5)roster.push([1.84,0,'heavy'])
 for(const [x,d,k] of roster){
  guards.add(patrols.length);patrols.push([x,s+d]);kinds.push(k)
 }
 const left=()=>{let n=0;for(const id of guards)if(!defeated.has(id))n++;return n}
 const offers=[1,2,4].map(k=>({k,l:2,rare:true}))
 const bonus=roll(3)
 offers[bonus].l=tier===2||roll(4)<=tier?3:2
 if(tier!==2){
  const i=(bonus+1+roll(2))%3
  offers[i]={k:roll(2)?0:3,l:tier===1?3:2,rare:false}
 }
 // The same lane controls turret targeting, aggro and warnings.
 const bypass=e=>!expedition.active&&pos<-.7&&guards.has(e.id)
 function limit(sNext,angle){
  // Reserve the shoulder for the parked lorries and the protruding crate.
  const dz=Math.abs(sNext-s),nose=2.85*Math.abs(sin(angle))
  const width=1.37*Math.abs(cos(angle))+nose
  const shoulder=4.9+Math.max(0,dz-10)*.65
  const crate=3.9+Math.max(0,dz-4.4)*.32
  return Math.min(shoulder,crate)-width
 }
 const steel=0x394042,rust=0x90472d,cream=0xffd38d
 function truck(dir,paint){
  const p=group(site,6.45,0,dir*4.32)
  p.rotation.y=(dir<0?PI:0)+dir*.09
  box(p,0,.58,0,1.85,.34,5,steel)
  for(const x of [-1,1]){
   for(const z of [-1.8,-.83,1.67]){
    cyl(p,x,.49,z,.5,.39,rubber,'x')
    cyl(p,x*1.21,.49,z,.29,.05,rust,'x')
    cyl(p,x*1.25,.49,z,.13,.07,steel,'x')
   }
   box(p,x,.99,1.51,.32,.12,1.29,steel)
   box(p,x*1.12,1.91,1.97,.18,.38,.15,steel)
   box(p,x,1.26,-.94,.11,.76,3.15,paint)
   for(let i=0;i<6;i++)box(p,x*1.07,1.26,-2.4+i*.57,.07,.82,.08,rust)
   box(p,x*1.1,1.48,-.94,.04,.11,3.12,cream)
  }
  box(p,0,1.15,1.64,2.1,.76,1.83,paint)
  box(p,0,1.87,1.46,1.96,.78,1.4,steel)
  for(const x of [-1,1])for(const z of [.78,2.14])box(p,x,1.87,z,.09,.81,.12,paint)
  box(p,0,2.27,1.46,2.19,.17,1.61,cream)
  box(p,0,1.12,2.57,1.41,.51,.08,steel)
  for(const x of [-.86,.86])box(p,x,1.21,2.57,.32,.23,.09,cream)
  box(p,0,.71,2.6,2.33,.21,.19,steel).rotation.z=dir*.055
  box(p,0,.88,-.96,2.04,.19,3.26,rust)
  for(let i=0;i<5;i++){
   const crate=group(p,i%2?.47:-.47,1.45,Math.floor(i/2)-1.96)
   crate.rotation.y=.12*sin(i+dir)
   box(crate,0,0,0,.84,.91,.88,i%2?0x987143:0x78724b)
   for(const x of [-.27,.27])box(crate,x,0,0,.07,.94,.9,steel)
  }
  cyl(p,.42,1.2,0,.41,.45,rubber)
  batchParts(p)
  badge(p,dir>0?'R-07':'R-08',1.46,.45,0,2.365,1.46,0).rotation.x=-PI/2
 }
 truck(1,0xb65736);truck(-1,0x417674)
 const chest=group(site,4.56,0,0),lid=group(chest,.55,.8,0)
 box(chest,0,.42,0,1.1,.8,1.46,0x573c70)
 box(lid,-.55,.1,0,1.2,.22,1.54,0x9955bc)
 for(const z of [-.56,.56]){
  box(chest,0,.43,z,1.14,.79,.12,steel)
  box(lid,-.55,.11,z,1.22,.24,.12,cream)
 }
 const lamp=new T.MeshBasicMaterial()
 box(chest,-.59,.67,0,.06,.28,.36,lamp)
 const arrow=group(chest)
 for(const d of [-1,1])box(arrow,d*.16,0,0,.46,.14,.16,lamp).rotation.z=d*.7
 const smoke=Array.from({length:7},()=>add(site,new T.Mesh(new T.DodecahedronGeometry(.45),new T.MeshBasicMaterial({color:0xff692b,transparent:true,depthWrite:false}))))
 let time=0
 function tick(dt){
  site.visible=Math.abs(roadViewerMeter()-s)<34
  if(!site.visible)return
  time+=dt
  const taken=state.convoyPart!=null
  lamp.color.setHex(taken?steel:left()?0xff5432:0xffdb54)
  arrow.visible=!taken;arrow.position.y=1.68+.16*sin(time*4)
  lid.rotation.z=taken?-1.7:0
  smoke.forEach((p,i)=>{
   const t=(time*.36+i/7)%1
   p.visible=!taken;p.position.set(5.66+t*.87,1+t*4,.4*sin(t*5))
   p.scale.setScalar(.35+t*1.4);p.material.opacity=.68*(1-t)
  })
 }
 function blocked(x,z){
  const dz=Math.abs(z-root.position.z+s)
  return Math.abs(x-6.45)<1.72&&dz>1.36&&dz<7.36||Math.abs(x-4.56)<.8&&dz<.97
 }
 const distance=a=>Math.hypot(a.x-root.position.x-4.56,a.z-root.position.z+s)
 function choose(a){
  if(state.convoyPart!=null||left()||distance(a)>1.85)return
  return {raid:true,origin:root.position,id:'convoy',kind:'search',label:'搜补给箱',x:4.56,z:-s}
 }
 function hint(){
  if(state.convoyPart!=null)return ''
  const d=s-travel
  if(expedition.active){
   if(Math.abs(d+expedition.actor.z)>8)return ''
   if(!left())return distance(expedition.actor)<=1.85?'搜箱时移动可取消':'补给箱 '+Math.ceil(distance(expedition.actor))+' m'
  }else if(d>9&&d<17)return danger+' · '+guards.size+' 只 · 左侧绕行'
  else if(Math.abs(d)>9)return ''
  return left()?danger+' · 剩 '+left()+' 只':'右侧下车 · 搜补给箱'
 }
 function open(){
  if(state.convoyPart!=null||left()||!pause())return
  const dialog=$('partChoice'),list=$('offers')
  dialog.classList.add('warehouse')
  setHudText('choiceTitle','车队补给 · 三选一')
  const intro=dialog.querySelector('p')
  intro.textContent='选一件放入仓库 · ★ 稀有'
  if(offers.some(o=>!spaceFor(o.k))){
   intro.textContent='仓库还剩 '+roomLeft()+' 格　'
   const sort=document.createElement('button')
   sort.textContent='整理仓库'
   sort.onclick=()=>{dialog.close();openShop('腾出空间后，回到补给箱领取')}
   intro.append(sort)
  }
  list.replaceChildren()
  for(const {k,l,rare} of offers){
   const b=document.createElement('button')
   b.disabled=!spaceFor(k)
   const merge=canUpgradeMounted({k,l}),next=l+Number(merge)
   const effect=merge?'可合成':fits({k,l,rare})?'可安装':'备件'
   const before=stat(k,levels[k]),after=stat(k,next,rare||merge&&special[k])
   b.innerHTML='<img alt="" src="'+partIcon(k)+'"><b>'+partName(k,l)+'</b><strong>'+(rare?'★ ':'')+l+' 级 · '+effect+'</strong><span>'+statName[k]+'<br>'+before+'<br>→ '+after+'</span><small>'+(b.disabled?'差 '+(partSlots(k)-roomLeft())+' 格':partSlots(k)+' 格')+'</small>'
   b.onclick=()=>{
    if(state.convoyPart!=null||!dialog.open||!spaceFor(k))return
    const o={k,l,rare,p:model(k)}
    bag.push(o);stow(o);count++;selected=bag.length-1
    state.convoyPart=k
    dialog.close();journey.missions.mark('convoyLoot')
    journey.onLoad();cargoReceipt(o);tripSave.write(true)
   }
   list.append(b)
  }
  dialog.showModal()
 }
 return {guards,bypass,limit,blocked,choose,open,hint,tick}
}

'use strict'
// The same model is rendered in the search tray, in the cart and on the pack.
const seedPackets=Object.fromEntries(Object.keys(farmCrops).map(key=>['seed'+key[0].toUpperCase()+key.slice(1),key]))
function supplyModel(kind){
 const p=new T.Group()
 if(seedPackets[kind]){
  box(p,0,0,0,.34,.42,.083,0xbb9f5d)
  box(p,0,.06,.047,.29,.205,.021,farmCrops[seedPackets[kind]].tint)
  for(let i=-1;i<=1;i++)mesh(p,houseOrb,i*.065,-.075,.056,.023,.029,.015,linen)
 }else if(kind==='water'||kind==='dirtyWater'){
  cyl(p,0,0,0,.159,.48,kind==="water"?0x65abb7:0x8a7860)
  cyl(p,0,.251,0,.122,.064,0x7dc3cb)
  cyl(p,0,.313,0,.079,.082,ivory)
  cyl(p,0,.003,0,.164,.164,linen)
  cyl(p,0,-.05,0,.167,.046,jade)
 }else if(kind==='can'||kind==='beans'||kind==='grain'){
  cyl(p,0,0,0,.222,.424,kind==='can'?berry:kind==='beans'?petrol:oak)
  for(const d of [-1,1])cyl(p,0,d*.21,0,.232,.029,alloy)
  cyl(p,0,.028,0,.225,.136,linen)
  box(p,0,.244,.049,.076,.021,.123,steel)
 }else if(kind==='bar'){
  box(p,0,0,0,.382,.41,.148,0x633025)
  for(let i=0;i<3;i++)box(p,(i-1)*.126,.207,0,.113,.164,.161,0x773a24)
  box(p,0,-.076,0,.411,.366,.184,0xbe7930)
  box(p,0,-.05,0,.416,.109,.191,berry)
  p.rotation.z=-.32
 }else if(kind==='beef'){
  box(p,0,0,0,.618,.088,.427,ivory)
  for(const x of [-.121,.121]){
   cyl(p,x,.087,0,.131,.079,berry).scale.z=.174
   box(p,x,.132,0,.026,.012,.245,linen).rotation.y=.32
  }
  p.rotation.x=.51
 }else if(kind==='cell'){
  box(p,0,0,0,.49,.38,.32,jade)
  box(p,0,.201,0,.51,.076,.35,graphite)
  for(const d of [-1,1])cyl(p,d*.161,.265,0,.045,.069,d===1?berry:alloy)
  box(p,0,0,.17,.285,.157,.02,brass)
 }else{
  cyl(p,0,0,0,.225,.38,graphite)
  for(const d of [-1,1])cyl(p,0,d*.197,0,.237,.064,steel)
  for(let i=0;i<4;i++)cyl(p,0,.121-i*.075,0,.233,.036,0xbd6737)
  cyl(p,.168,.246,0,.052,.105,brass)
  box(p,-.17,.259,0,.198,.119,.124,berry)
 }
 return p
}
function createPack(site,person){
 const data=site.state
 const catalog={
  ...Object.fromEntries(Object.entries(seedPackets).map(([kind,key])=>[kind,[farmCrops[key].name+'种子','普通','装车后可播种',0,0,0,.2]])),
  dirtyWater:['浑水','普通','净水器可过滤',0,0,0,.5],
  water:['矿泉水','普通','体力 +15',15,1,0,0.5],
  beans:['熟豆','普通','可带回厨房配料',14,1,0,.7],
  grain:['谷物','普通','带回厨房后煮熟',0,1,0,.6],
  can:['午餐肉','普通','食材 +2',20,2,0,0.8],
  bar:['巧克力','精良','体力 +35',35,1,0,0.2],
  beef:['冷藏牛排','稀有','食材 +4',45,4,0,1.2],
  cell:['旧电池','精良','拆出 3 废钢',0,0,3,1.6],
  coil:['压缩机','稀有','拆出 6 废钢',0,0,6,2.4]
 }
 const items=()=>(data.items??=[])
 const list=at=>items().map((o,i)=>o.at===at?i:-1).filter(i=>i>=0)
 const info=i=>catalog[items()[i].kind]
 const token=i=>'@'+i
 const small=k=>k.startsWith('@')
 const index=k=>+k.slice(1)
 const weight=()=>data.load.reduce((sum,k)=>sum+(small(k)?info(index(k))[6]:k==='fridge'?8:k==='motor'?6:1),0)
 const panel=document.createElement('dialog'),button=document.createElement('button')
 button.id='packButton';button.hidden=true
 $('hud').append(button)
 panel.id='supplyPack'
 panel.innerHTML='<header><strong></strong><button aria-label="关闭背包">×</button></header><section></section><div id="lootInfo" role="status"></div><footer></footer>'
 document.body.append(panel)
 panel.querySelector('header button').onclick=()=>panel.close()
 const section=panel.querySelector('section'),footer=panel.querySelector('footer')
 let source='',selected=-1,truck=false,signature=''
 const pocket=group(person.harness)
 function sync(){
  const item=items().find(o=>o.at==='pack'),size=tripSave.supplies.bag||4,key=size+'/'+item?.kind
  if(key!==signature){
   signature=key;pocket.clear()
   if(item){
    const [,color,,width]=trailPacks[size]
    pocket.position.set(-width/2-.037,-.069,-.116)
    const prop=supplyModel(item.kind)
    prop.scale.setScalar(.206);pocket.add(prop)
    box(pocket,0,-.044,0,.095,.019,.116,color)
    box(pocket,-.044,-.02,0,.014,.061,.116,color)
    for(const side of [-1,1])box(pocket,0,-.02,side*.055,.095,.061,.012,color)
   }
  }
  setHudText('packButton','超市物资')
 }
 function draw(first=false,note=''){
  section.replaceChildren();footer.replaceChildren()
  const pack=list('pack')
  panel.querySelector('strong').textContent=source?(source==='ice'?'冰柜':'货架'):truck?'车旁':'背包'
  function row(title,ids,size,reveal=false){
   const line=document.createElement('div')
   line.className='lootRow'
   const label=document.createElement('b')
   label.textContent=title;line.append(label)
   for(let j=0;j<size;j++){
    const i=ids[j],b=document.createElement('button')
    if(i===undefined){b.disabled=true;b.textContent='空位'}
    else{
     const [name,quality]=info(i)
     const image=document.createElement('img')
     image.src=partIcon('loot/'+items()[i].kind);image.alt=''
     b.append(image,document.createTextNode(name))
     const tag=document.createElement('small');tag.textContent=quality;b.append(tag)
     b.dataset.rank=quality;b.classList.toggle('chosen',i===selected)
     if(reveal){b.classList.add('uncover');b.style.animationDelay=(j*.34)+'s'}
     b.onclick=()=>{selected=i;draw()}
    }
    line.append(b)
   }
   section.append(line)
  }
  if(source)row('可拿',list(source),3,first)
  const inventory=window.marketRaid?.inventory
  const used=inventory?.used()??pack.length,capacity=inventory?.capacity()??4
  panel.querySelector('strong').textContent+=' · '+(source?'背包':'')+(used>=capacity?'已满':'剩 '+(capacity-used)+' 格')
  if(pack.length)row('背包',pack,pack.length)
  if(data.pushing&&(!data.load.length||data.load.every(small)))row('推车　'+weight().toFixed(1)+' kg',list('cart'),2)
  if(truck&&list('store').length)row('车辆仓库',list('store'),list('store').length)
  const item=items()[selected]
  setHudText('lootInfo',note||(!item?'点选物品':info(selected)[0]+' · '+info(selected)[2]+(data.pushing?' · '+info(selected)[6]+' kg':'')))
  function action(label,fn,disabled=false){
   const b=document.createElement('button');b.className=label==='返回'?'backAction':'gold';b.textContent=label;b.disabled=disabled
   b.onclick=()=>{
    const message=fn()
    selected=-1;sync();site.cottage?.sync?.();tripSave.write();draw(false,message)
   }
   footer.append(b)
  }
  const size=source==='ice'?11:9
  if(source&&!item&&tripSave.supplies.bag<size){
   action('换上'+trailPacks[size][0]+' +'+(size-tripSave.supplies.bag)+' 格',()=>{
    tripSave.supplies.bag=Math.max(size,tripSave.supplies.bag)
    return '已换上'+trailPacks[size][0]+' · '+inventory.capacity()+' 格'
   })
  }
  if(item?.kind==='coil')setHudText('lootInfo',data.chilled?'冰箱已升级 · 可拆出 6 废钢':fridgeBonus()?'升级冰箱 / 拆出 6 废钢':'修冰箱 / 拆出 6 废钢')
  if(item?.kind==='cell')setHudText('lootInfo','修发电机 / 拆出 3 废钢')
  if(!item){action('返回',()=>{panel.close();return ''});return}
  function move(at){
   if(item.at==='cart')data.load.splice(data.load.indexOf(token(selected)),1)
   if(at==='cart')data.load.push(token(selected))
   if(at==='store')journey.missions.mark('storeGoods')
   item.at=at
   return {pack:'已装进背包',cart:'已放进购物车',shelf:'已放回货架',ice:'已放回冰柜'}[at]
  }
  if(item.at==='store'&&info(selected)[5]){
   action('取回背包',()=>move('pack'),used>=capacity)
   action('拆解 +'+info(selected)[5],()=>deposit(selected))
   if(item.kind==='coil')upgrade()
   return
  }
  if(item.at!=='pack')action(used>=capacity?'背包已满':'放进背包',()=>move('pack'),used>=capacity)
  if(item.at!=='cart'&&data.pushing)action('放进推车',()=>move('cart'),data.load.length>=2||data.load.some(k=>!small(k)))
  if(item.at==='pack'||item.at==='cart'||item.at==='store'){
   const [, , ,energy,food,scrap]=info(selected)
   if((source||(!truck&&Math.abs(travel-site.s)<14))&&['shelf','ice'].includes(item.src))action('放回原处',()=>move(item.src))
   if(!source&&energy)action('食用 +'+energy,()=>{
    const gain=livingRoom.eat(energy)
    if(gain<=0)return '体力已满，物品已保留'
    move('used');return '恢复体力 +'+Math.round(gain)
   })
   if(truck&&!energy){
    action(roomLeft()>0?'装车':'仓库已满',()=>{move('store');return '已入库'},roomLeft()<1)
    if(seedPackets[item.kind]||item.kind==='dirtyWater'||item.kind==='grain'){
     footer.lastElementChild.remove()
     action(seedPackets[item.kind]?'放进种子箱':item.kind==='grain'?'收进厨房':'装车 · 净水用',()=>deposit(selected),roomLeft()<1&&!seedPackets[item.kind])
    }else action('拆解 +'+scrap,()=>deposit(selected))
    if(item.kind==='coil')upgrade()
   }else if(truck)action(['can','beef','beans','grain'].includes(item.kind)?'收进厨房':scrap?'拆解 +'+scrap:'收纳食材 +'+food,()=>deposit(selected))

  }
  function upgrade(){
   if(!fridgeBonus()||data.chilled)return
   action('升级冰箱',()=>{
    move('used');data.chilled=true
    return '冰箱已升级 · 每 60 米额外补充 '+fridgeBonus()+' 份食材'
   })
  }
 }
 function deposit(i,auto=false){
  const item=items()[i]
  const [, , , ,food,scrap]=info(i)
  if(seedPackets[item.kind]){
   if(item.at==='used')return '已装车'
   item.at='used'
   if(data.load.includes(token(i)))data.load.splice(data.load.indexOf(token(i)),1)
   const message=fleet.addSeeds(seedPackets[item.kind],1)
   tripSave.write(true)
   return message
  }
  if(items()[i].kind==='dirtyWater'){
   items()[i].at='used'
   if(data.load.includes(token(i)))data.load.splice(data.load.indexOf(token(i)),1)
   tripSave.supplies.goods.push('dirtyWater')
   return '浑水已装车'
  }
  const store=auto&&scrap>0
  items()[i].at=store?'store':'used'
  if(data.load.includes(token(i)))data.load.splice(data.load.indexOf(token(i)),1)
  if(store)return info(i)[0]+'已入库'
  const kind=items()[i].kind
  if(['can','beef','beans','grain'].includes(kind)){
   livingRoom.addIngredient(kind,1)
   return info(i)[0]+'进厨房'
  }
  if(scrap)metal+=scrap
  else livingRoom.addFood(food)
  return scrap?'废钢 +'+scrap:'食材 +'+food
 }
 function discover(id){
  const first=id&&!data[id]
  if(first){
   let seed=(journey.number^(id==='ice'?0x348f0241:0x729b0631))>>>0
   const pool=journey.short?(journey.heavyGarage?['water','beef','can','coil','bar','cell']:['water','bar','coil','cell']):id==='ice'?['water','beef','can','coil','bar']:['can','cell','bar','water','coil']
   const required=id==='ice'?'coil':'cell'
   pool.splice(pool.indexOf(required),1)
   for(let j=0;j<3;j++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const kind=j===2?required:pool.splice(Math.floor(seed/4294967296*pool.length),1)[0]
    items().push({kind,src:id,at:id})
   }
   if(id==='shelf')items().push({kind:'dirtyWater',src:id,at:id})
   data[id]=true
  }
  if(id==='shelf'&&data.seedPackets!==2){
   const prior=new Set(items().map(item=>item.kind))
   for(const kind of Object.keys(seedPackets))if(!prior.has(kind))items().push({kind,src:id,at:id})
   data.seedPackets=2
  }
  if(id==='shelf'&&!data.dryGoods){
   for(const kind of ['beans','grain'])items().push({kind,src:id,at:id})
   data.dryGoods=true
   return true
  }
  return first
 }
 function open(id='',focus=-1){
  source=id;selected=focus
  truck=!id&&(!expedition.active||Math.hypot(expedition.actor.x,expedition.actor.z-.5)<3.65)
  const first=discover(id)
  expedition.stopInput();v=side=0;run=false
  draw(first);panel.showModal();panel.scrollTop=0;tripSave.write()
 }
 button.onclick=()=>{if(!modal()&&!livingRoom.open&&expedition.stable)open()}
 return {open,discover,small,weight,sync,deposit,index,list,info,isSeed:i=>!!seedPackets[items()[i]?.kind],
  empty:id=>data[id]===true&&!list(id).length&&tripSave.supplies.bag>=(id==='ice'?11:9),
  name:k=>info(index(k))[0],
  model:k=>supplyModel(items()[index(k)].kind),
  back(k){const item=items()[index(k)];item.at=item.src;return catalog[item.kind][0]},
  display(active){button.hidden=!active||!!window.marketRaid&&!data.pushing;sync()}}
}

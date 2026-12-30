'use strict'
// The same model is rendered in the search tray, in the cart and on the pack.
function supplyModel(kind){
 const p=new T.Group()
 if(kind==='water'){
  cyl(p,0,0,0,.159,.48,0x65abb7)
  cyl(p,0,.251,0,.122,.064,0x7dc3cb)
  cyl(p,0,.313,0,.079,.082,ivory)
  cyl(p,0,.003,0,.164,.164,linen)
  cyl(p,0,-.05,0,.167,.046,jade)
 }else if(kind==='can'){
  cyl(p,0,0,0,.222,.424,berry)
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
  water:['矿泉水','普通','体力 +15',15,1,0,0.5],
  can:['午餐肉','普通','食材 +2',20,2,0,0.8],
  bar:['巧克力','精良','体力 +35',35,1,0,0.2],
  beef:['冷藏牛排','稀有','食材 +4',45,4,0,1.2],
  cell:['旧电池','精良','拆出 3 材料',0,0,3,1.6],
  coil:['压缩机','稀有','拆出 6 材料',0,0,6,2.4]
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
 const pocket=group(person.torso,0,1.16,-.406)
 function sync(){
  const ids=list('pack'),key=ids.join(',')
  if(key!==signature){
   signature=key;pocket.clear()
   ids.forEach((i,j)=>{
    const prop=supplyModel(items()[i].kind)
    prop.scale.setScalar(.218);prop.position.set((j-1)*.136,.036,0);pocket.add(prop)
   })
  }
  setHudText('packButton','背包 '+ids.length+'/3')
 }
 function draw(first=false,note=''){
  section.replaceChildren();footer.replaceChildren()
  const pack=list('pack')
  panel.querySelector('strong').textContent=source?(source==='ice'?'冰柜':'货架')+' · 搜刮':truck?'车斗旁 · 整理物资':'随身背包'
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
  if(source)row('可拿走',list(source),3,first)
  row('背包　'+pack.length+' / 3',pack,3)
  if(data.pushing&&(!data.load.length||data.load.every(small)))row('推车　'+weight().toFixed(1)+' kg',list('cart'),2)
  if(truck&&list('store').length)row('车载备件',list('store'),Math.max(2,list('store').length))
  const item=items()[selected]
  setHudText('lootInfo',note||(!item?'点物品查看用途，再决定带走什么':info(selected)[0]+' · '+info(selected)[2]+' · '+info(selected)[6]+' kg'))
  function action(label,fn,disabled=false){
   const b=document.createElement('button');b.className='gold';b.textContent=label;b.disabled=disabled
   b.onclick=()=>{
    const message=fn()
    selected=-1;sync();site.cottage?.sync?.();tripSave.write();draw(false,message)
   }
   footer.append(b)
  }
  if(item?.kind==='coil')setHudText('lootInfo',data.chilled?'冰箱已升级 · 可拆出 6 材料':fridgeBonus()?'压缩机 · 可升级冰箱或拆出 6 材料':'压缩机 · 可维修冰箱，或拆出 6 材料')
  if(item?.kind==='cell')setHudText('lootInfo','旧电池 · 可维修发电机，或拆出 3 材料')
  if(!item){action('继续探索',()=>{panel.close();return ''});return}
  function move(at){
   if(item.at==='cart')data.load.splice(data.load.indexOf(token(selected)),1)
   if(at==='cart')data.load.push(token(selected))
   item.at=at
   return {pack:'已装进背包',cart:'已放进购物车',shelf:'已放回货架',ice:'已放回冰柜'}[at]
  }
  if(item.at==='store'){
   action('拆解 +'+info(selected)[5],()=>deposit(selected))
   if(item.kind==='coil')upgrade()
   return
  }
  if(item.at!=='pack')action(pack.length===3?'背包已满':'装入背包',()=>move('pack'),pack.length===3)
  if(item.at!=='cart'&&data.pushing)action('放进推车',()=>move('cart'),data.load.length>=2||data.load.some(k=>!small(k)))
  if(item.at==='pack'||item.at==='cart'){
   const [, , ,energy,food,scrap]=info(selected)
   if(source||(!truck&&Math.abs(travel-site.s)<14))action('放回原处',()=>move(item.src))
   if(!source&&energy)action('食用 +'+energy,()=>{
    const gain=livingRoom.eat(energy)
    if(gain<=0)return '体力已满，物品已保留'
    move('used');return '恢复体力 +'+Math.round(gain)
   })
   if(truck&&!energy){
    action('存为备件',()=>{move('store');return '已存车上 · 可用于工厂维修或拆解'})
    action('拆解 +'+scrap,()=>deposit(selected))
    if(item.kind==='coil')upgrade()
   }else if(truck)action(scrap?'拆解 +'+scrap:'收纳食材 +'+food,()=>deposit(selected))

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
  const [, , , ,food,scrap]=info(i)
  const store=auto&&scrap>0
  items()[i].at=store?'store':'used'
  if(data.load.includes(token(i)))data.load.splice(data.load.indexOf(token(i)),1)
  if(store)return info(i)[0]+'已存入车载备件'
  if(scrap)metal+=scrap
  else livingRoom.addFood(food)
  return scrap?'材料 +'+scrap:'食材 +'+food
 }
 function open(id=''){
  source=id;selected=-1
  truck=!id&&(!expedition.active||Math.hypot(expedition.actor.x,expedition.actor.z-.5)<3.65)
  const first=id&&!data[id]
  if(first){
   let seed=(journey.number^(id==='ice'?0x348f0241:0x729b0631))>>>0
   const pool=id==='ice'?['water','beef','can','coil','bar']:['can','cell','bar','water','coil']
   const required=id==='ice'?'coil':'cell'
   pool.splice(pool.indexOf(required),1)
   for(let j=0;j<3;j++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const kind=j===2?required:pool.splice(Math.floor(seed/4294967296*pool.length),1)[0]
    items().push({kind,src:id,at:id})
   }
   data[id]=true
  }
  expedition.stopInput();v=side=0;run=false
  draw(first);panel.showModal();panel.scrollTop=0;tripSave.write()
 }
 button.onclick=()=>{if(!modal()&&!livingRoom.open&&expedition.stable)open()}
 return {open,small,weight,sync,deposit,index,
  empty:id=>data[id]===true&&!list(id).length,
  name:k=>info(index(k))[0],
  model:k=>supplyModel(items()[index(k)].kind),
  back(k){const item=items()[index(k)];item.at=item.src;return catalog[item.kind][0]},
  display(active){button.hidden=!active;sync()}}
}

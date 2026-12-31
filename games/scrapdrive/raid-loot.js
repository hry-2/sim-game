function createRaidLoot(controls,loadout){
 const families={
  bar:{name:'撬棍',reach:1.67,period:.73,damage:1,slots:1,buy:52,tip:'轻快'},
  axe:{name:'消防斧',reach:1.48,period:1.04,damage:2,slots:2,buy:85,tip:'宽挥砍'},
  spear:{name:'长柄叉',reach:2.14,period:.86,damage:1,slots:2,buy:73,tip:'长距离直刺'},
  knife:{name:'短刀',reach:1.22,period:.54,damage:1,slots:1,buy:56,tip:'短距离快攻'},
  hammer:{name:'铁锤',reach:1.54,period:1.08,damage:2,slots:2,buy:88,tip:'重击硬直长'},
  saber:{name:'弯刀',reach:1.77,period:.81,damage:1,slots:1,buy:72,tip:'中距离横扫'}
 }
 const grades=[
  {key:'',label:'普通',color:'#c5d2c2',premium:0},
  {key:'.fine',label:'精良',color:'#93e7bd',premium:48},
  {key:'.rare',label:'稀有',color:'#dec1ff',premium:115}
 ]
 const weapons=Object.fromEntries(Object.entries(families).flatMap(([family,weapon])=>
  grades.map(({key,label,color,premium},grade)=>{
   const buy=weapon.buy+premium
   return [family+key,{...weapon,family,grade,label,color,damage:weapon.damage+grade,buy,sell:Math.floor(buy*.56)}]
  })
 ))
 const weaponName=key=>weapons[key].name+' · '+weapons[key].label
 const weaponDetail=key=>{
  const w=weapons[key]
  return '伤害 '+w.damage+' · '+w.tip
 }
 function rollWeapon(seed,grade=0,choices=Object.keys(families)){
  const n=(Math.imul(seed^0x29c947,2654435761)>>>0)
  return choices[n%choices.length]+grades[grade].key
 }
 if(!Object.hasOwn(weapons,loadout.weapon))loadout.weapon='bar'
 const catalog={
  ...Object.fromEntries(Object.entries(weapons).map(([key,w])=>[key,[weaponName(key),w.slots,w.sell,weaponDetail(key)]])),
  ...Object.fromEntries(Object.entries(fishKinds).map(([key,species])=>[key,[species.name,1,species.price,'送进厨房 · 需煮熟']])),
  tire:['旧轮胎',partSlots(1),115],engine:['发动机',partSlots(2),218],
  fridge:['冰箱',partSlots(3),150],
  dirtyWater:['浑水',1,8,'车载净水器可过滤'],cleanWater:['饮水',1,25,'回血10'],
  meds:['急救包',1,35,'回血36'],
  can:['午餐罐头',1,15,'回血14'],
  cell:['蓄电池',2,64],wire:['铜线圈',1,27],lens:['镜片',1,58],
  heatAlloy:['耐热合金块',2,160,'工厂可造合金护板'],
  saltCrystal:['盐壳结晶',1,105,'工厂可造盐晶冷藏箱'],
  signalCoil:['旧信号线圈',1,125,'工厂可造声波驱散器'],
  radio:['军用电台',2,135],board:['精密电路板',1,96],safe:['密封保险箱',3,194]
 }
 const art={
  fish:'<path d="M4 18Q15 4 26 16l7-6v16l-7-6Q15 33 4 18Z" fill="#76b4ad"/><circle cx="10" cy="17" r="2" fill="#1b3336"/>',
  tire:'<circle cx="18" cy="18" r="13" stroke="#596767" stroke-width="6" fill="#181e20"/><circle cx="18" cy="18" r="7" stroke="#e7c280" stroke-width="3" fill="#394749"/>',
  engine:'<path d="M3 12h6V7h18v6h6v16H7v-6H3Z" fill="#ca6038"/><path d="M13 12v12m5-12v12m5-12v12" stroke="#f2c683" stroke-width="3"/>',
  meds:'<rect x="4" y="8" width="28" height="22" rx="5" fill="#cb523c"/><path d="M15 11h6v5h5v6h-5v5h-6v-5h-5v-6h5Z" fill="#fff1ce"/>',
  can:'<rect x="8" y="6" width="20" height="24" rx="3" fill="#bf5038"/><path d="M8 16h20v8H8z" fill="#f9d99a"/><ellipse cx="18" cy="7" rx="10" ry="3" fill="#aec1b4"/>',
  cell:'<path d="M9 5h5v6H9zm13 0h5v6h-5Z" fill="#dcb66f"/><rect x="4" y="10" width="28" height="20" rx="3" fill="#528e81"/><path d="M20 11l-8 10h6l-2 7 9-11h-7z" fill="#ffd173"/>',
  wire:'<rect x="9" y="6" width="18" height="24" rx="3" fill="#be653e"/><path d="M7 6h22M7 30h22" stroke="#bcc5bc" stroke-width="4"/><path d="M9 13l18-3M9 18l18-3M9 23l18-3M9 28l18-3" stroke="#ffb568" stroke-width="2"/>',
  lens:'<circle cx="18" cy="18" r="12" stroke="#e3ae67" stroke-width="4" fill="#226878"/><path d="M11 18q1-7 8-7" stroke="#b5f4ff" stroke-width="3" fill="none"/>',
  board:'<path d="M3 6h30v23H3z" fill="#4c9774"/><path d="M7 7v9h22v12M8 29v-7h14V6" stroke="#ffda80" fill="none" stroke-width="2"/><rect x="11" y="11" width="14" height="12" rx="2" fill="#183031"/>',
  radio:'<path d="M11 14V2" stroke="#c3bb95" stroke-width="3"/><rect x="7" y="10" width="22" height="23" rx="4" fill="#789450"/><path d="M11 16h14" stroke="#ffd376" stroke-width="5"/><path d="M12 23h12m-12 4h12" stroke="#25302a" stroke-width="2"/>',
  heatAlloy:'<path d="M5 23l5-14 15-3 7 10-7 11-16 3Z" fill="#ad5b38"/><path d="M8 22l15-4 7-5m-16 1 7-3" fill="none" stroke="#ffcc85" stroke-width="2"/>',
  saltCrystal:'<path d="M18 3l12 10-7 19H11L5 17Z" fill="#afd5dd" stroke="#63949b" stroke-width="2"/><path d="M18 4l3 13-9 15m-6-15h15l9-4" fill="none" stroke="#f7fcf5" stroke-width="2"/>',
  signalCoil:'<rect x="5" y="11" width="26" height="15" rx="4" fill="#5c6471"/><path d="M10 9v19m5-20v20m6-20v20m5-19v19" stroke="#d6a365" stroke-width="2"/><path d="M6 12V5m24 21v5" stroke="#aecee1" stroke-width="2"/>',
  safe:'<rect x="3" y="8" width="30" height="22" rx="3" fill="#b6793a"/><path d="M4 17h28M9 8v22M27 8v22" stroke="#ffda82" stroke-width="3"/><rect x="15" y="13" width="6" height="10" fill="#393830"/>',
  bar:'<path d="M6 30L25 7q6-5 6 4" stroke="#e46a4c" stroke-width="5" fill="none"/>',
  axe:'<path d="M5 31L26 5" stroke="#db9e54" stroke-width="5"/><path d="M15 7L32 21l-8 5L11 13Z" fill="#ea603d"/><path d="M32 21l-8 5" stroke="#ffe3ac" stroke-width="4"/>',
  knife:'<path d="M5 31l9-10 5 4-9 9z" fill="#b2734f"/><path d="M14 22L28 3l3 9-12 13Z" fill="#b7ced2"/><path d="M12 18l11 9" stroke="#dfb674" stroke-width="3"/>',
  hammer:'<path d="M6 31L24 10" stroke="#d0a275" stroke-width="5"/><path d="M14 7l8-5 11 10-8 8z" fill="#657b85"/><path d="M20 4l11 10" stroke="#e4be7c" stroke-width="3"/>',
  saber:'<path d="M5 32l7-8 4 3-7 8z" fill="#a06c42"/><path d="M12 25L24 11l5-9 3 9-6 11-10 7Z" fill="#9bc2c6"/><path d="M7 22l13 10" stroke="#e2ba78" stroke-width="3"/>',
  spear:'<path d="M4 32L23 13" stroke="#db9e54" stroke-width="4"/><path d="M16 10L26 20L32 14M16 10L22 4M21 15L27 9" stroke="#dce1cf" stroke-width="3" fill="none"/>'
 }
 for(const key of Object.keys(fishKinds))art[key]=art.fish
 for(const [key,w] of Object.entries(weapons)){
  if(w.grade)art[key]=art[w.family]+'<circle cx="29" cy="28" r="4" fill="'+w.color+'"/>'
 }
 const pick=items=>items[Math.floor(Math.random()*items.length)]
 const caches=loadout.caches??={
  garageA:{title:'工具柜',items:[rollWeapon(journey.number,0,['axe','spear','knife','hammer','saber']),'board',pick(['wire','lens']),'dirtyWater']},
  garageB:{title:'零件柜',items:[...(journey.short?(journey.heavyGarage?['lens','cell','wire']:['tire','meds']):[pick(['engine','tire']),'cell']),rollWeapon(journey.number+11,journey.region>=3?2:1)]}
 }
 const pack=loadout.food,stored=loadout.goods
 let current=null,vehicle=false
 const slots=items=>items.reduce((n,k)=>n+catalog[k][1],0)
 const supplies=journey.market.pack
 const used=()=>slots(pack)+supplies.list('pack').length
 const packName=()=>trailPacks[loadout.bag][0]
 const capacity=()=>loadout.bag+proficiency.packBonus()
 const storedSlots=()=>slots(stored)+supplies.list('store').length+livingRoom.storedFurniture().length
 const parts={tire:1,engine:2,fridge:3}
 const nearby=()=>!expedition.active||Math.hypot(expedition.actor.x,expedition.actor.z-.5)<3.65
 function store(key){
  if(fishKinds[key]){livingRoom.addIngredient(key,1);journey.missions.mark('storeFish');return}
  const k=parts[key]
  if(!k){stored.push(key);return}
  const o={k,l:1,p:model(k),tradeKey:key}
  bag.push(o);stow(o);selected=bag.length-1
 }
 // Convert old commodity parts exactly once, including over-capacity saves.
 for(let i=stored.length-1;i>=0;i--)if(parts[stored[i]])store(stored.splice(i,1)[0])
 function receive(key,driving){
  // A crane load is already committed even before it reaches the bed.
  const incoming=driving&&job?partSlots(job.k)+(job.extras||[]).reduce((n,o)=>n+partSlots(o.k),0):0
  if(!(driving&&fishKinds[key])&&catalog[key][1]>(driving?roomLeft()-incoming:capacity()-used()))return false
  if(driving)store(key)
  else pack.push(key)
  factoryGear.discoverMaterial(key)
  return true
 }
 function transfer(i){
  if(!nearby()||!pack[i]||!receive(pack[i],true))return false
  pack.splice(i,1);journey.missions.mark('storeGoods');return true
 }
 function unload(auto=false){
  if(!nearby()||!expedition.stable)return
  let moved=0,left=0
  for(let i=0;i<pack.length;){
   if(auto&&pack[i]==='meds'){i++;continue}
   if(transfer(i))moved++
   else{left++;i++}
  }
  for(const i of supplies.list('pack')){
   if(supplies.isSeed(i)){supplies.deposit(i);moved++;continue}
   if(roomLeft()<1){left++;continue}
   journey.market.state.items[i].at='store';moved++
  }
  if(!moved&&!left)return
  if(moved){journey.missions.mark('storeGoods');supplies.sync();tripSave.write(true)}
  controls.tell((moved?'已装车 '+moved+' 件':'仓库已满')+(left?' · '+left+' 件留在背包':''))
 }
 const quick=document.createElement('button')
 quick.id='loadAll';quick.textContent='全部装车';quick.hidden=true
 $('hud').append(quick)
 quick.onclick=()=>{
  if(modal()||expedition.occupied)return
  if(roomLeft()<=0){show(null,true);return}
  unload()
 }
 function tick(){
  quick.hidden=!expedition.active||!nearby()||expedition.occupied||!used()
  if(!quick.hidden)setHudText('loadAll',roomLeft()>0?'全部装车':'仓库已满 · 整理')
 }
 const value=()=>[...pack,...stored].reduce((sum,k)=>sum+catalog[k][2],0)
 document.body.insertAdjacentHTML('beforeend','<dialog id="raidLoot"></dialog>')
 const dialog=$('raidLoot')
 const css=document.createElement('style')
 css.textContent=`
 #raidLoot button{min-height:40px;padding:7px 13px;font:700 13px system-ui;color:#ffedcb;background:#305a51;border:1px solid #78aa94;border-radius:8px;pointer-events:auto;touch-action:manipulation}
 #raidLoot .kitRow svg{width:35px;height:35px;flex:none;padding:3px;border-radius:7px;background:#0e2426;box-shadow:0 1px #4b655c}
 #raidLoot .valuable b{color:#ffd27a}
 #raidLoot .valuable svg{box-shadow:inset 0 0 0 1px #b88946}
 @media(max-width:350px){#raidLoot .kitRow svg{display:none}}

 #raidLoot{box-sizing:border-box;width:min(94vw,415px);max-height:90dvh;padding:16px;border:2px solid #ca9854;border-radius:15px;color:#ffeac2;background:linear-gradient(#20433f,#102727);font:14px/1.5 system-ui;overscroll-behavior:contain}
 #raidLoot::backdrop{background:#081519a6}
 #raidLoot h2{display:flex;align-items:center;justify-content:space-between;font-size:18px;color:#ffce7c;margin:0}
 #raidLoot .kitRow{display:flex;gap:7px;align-items:center;padding:7px 0;border-bottom:1px solid #c3dab122}
 #raidLoot .kitRow>div{flex:1}
 #raidLoot small{display:block;color:#b2d4c9;font-size:12px}
 #raidLoot h3{margin:14px 0 3px;color:#fed18c;font-size:14px}
 #raidLoot .golden{background:linear-gradient(#ffdc89,#e69b3d);border-color:#efd28d;color:#23332f}
 #raidLoot button:disabled{opacity:.53}
 #raidLoot .leave{width:100%;margin-top:14px;background:#204b43}
 #raidLoot{display:none}
 #raidLoot[open]{display:flex;flex-direction:column}
 #raidLoot .contents{overflow:auto;min-height:0}
 #raidLoot nav,#raidLoot h3{display:flex;align-items:center;gap:6px;justify-content:space-between}
 #raidLoot nav{margin:0}
 #raidLoot nav button{flex:1;padding:5px}
 #raidLoot .contents,#raidLoot .contents *{touch-action:pan-y}
 #loadAll{position:fixed;right:var(--right,14px);bottom:calc(var(--bottom,14px) + 84px);background:#204741;color:#ffda87;border:1px solid #edc479;font-size:14px}
 #hud:has(#loadAll:not([hidden])) #hint{display:none}
 #raidLoot .leave{flex:none}
 @media(orientation:landscape) and (max-height:540px){
  #raidLoot{width:min(94vw,760px);padding:11px 15px}
  #raidLoot .contents:has(.finds){display:grid;grid-template-columns:1fr 1fr;gap:17px}
  #raidLoot h3{margin:0}
  #raidLoot .kitRow{padding:4px 0}
  #raidLoot .leave{margin-top:6px}
 }
 `
 document.head.append(css)
 function button(row,label,fn,disabled=false,primary=false){
  const b=document.createElement('button')
  b.textContent=label;b.disabled=disabled
  if(primary)b.className='golden'
  b.onclick=()=>{fn();tripSave.write(true);if(dialog.open)render()}
  row.append(b)
 }
 function equipFrom(items,index){
  const key=items[index],old=loadout.weapon
  if(!weapons[key]||key===old)return
  items.splice(index,1)
  if(old!=='bar')items.splice(index,0,old)
  loadout.weapon=key
  controls.reset()
 }
 function upgradeInPack(){
  const equipped=weapons[loadout.weapon]
  return pack.some(key=>weapons[key]?.grade>equipped.grade)
 }
 function render(){
  const cache=caches[current]
  const free=capacity()-used()
  const space=n=>n>0?'剩 '+n+' 格':n===0?'已满':'超出 '+(-n)+' 格'
  dialog.innerHTML=cache?'<h2>'+cache.title+'<small>背包'+space(free)+'</small></h2>':''
  function eachStack(items,draw){
   const stacks=new Map()
   items.forEach((key,i)=>{
    if(!stacks.has(key))stacks.set(key,{first:i,count:0})
    stacks.get(key).count++
   })
   for(const [key,{first,count}] of stacks)draw(key,first,count)
  }
  function row(k,count=1){
   const r=document.createElement('div'),w=weapons[k],item=catalog[k]
   r.className='kitRow'+(w||item[2]>80?' valuable':'')
   const badge=w?'<span style="color:'+w.color+'"> · '+w.label+'</span>':''
   r.innerHTML='<div><b>'+(w?w.name:item[0])+badge+(count>1?' ×'+count:'')+'</b><small>'+(w?weaponDetail(k):(item[3]?item[3]+' ':'')+(count>1?'每件':'')+item[1]+'格 · ¥'+item[2])+'</small></div>'
   r.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 36 36">'+art[k]+'</svg>')
   dialog.append(r);return r
  }
  const size={garageA:6,garageB:7}[current]
  if(size&&loadout.bag<size){
   const [name,color,accent]=trailPacks[size]
   const r=document.createElement('div')
   r.className='kitRow valuable'
   r.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M13 9V4h10v5" stroke="#f3ca80" stroke-width="3" fill="none"/><rect x="5" y="7" width="26" height="26" rx="7" fill="#'+color.toString(16).padStart(6,'0')+'"/><path d="M6 14h24M12 10v9m12-9v9" stroke="#ffce75" stroke-width="3"/><rect x="9" y="21" width="18" height="9" rx="2" fill="#'+accent.toString(16).padStart(6,'0')+'"/></svg><div><b>'+name+'</b><small>容量 '+capacity()+' → '+(capacity()+size-loadout.bag)+' 格</small></div>'
   button(r,'换上',()=>{loadout.bag=Math.max(size,loadout.bag)},false,true)
   dialog.append(r)
  }
  function noteFind(key,earned=true){
   const credited=cache.credited??=[]
   if(credited.includes(key))return
   credited.push(key)
   if(earned)proficiency.gain('salvage',2)
  }
  cache?.items.forEach((k,i)=>{
   const r=row(k)
   const need=used()+catalog[k][1]-capacity()
   if(weapons[k])button(r,k===loadout.weapon?'已装备':'换上',()=>{
    const previous=loadout.weapon
    equipFrom(cache.items,i)
    noteFind(k)
    if(previous!=='bar')noteFind(previous,false)
   },k===loadout.weapon,true)
   button(r,need>0?'差 '+need+' 格':'拿走',()=>{
    pack.push(...cache.items.splice(i,1))
    noteFind(k)
    if(k==='tire'||k==='engine')factoryGear.learn('garage')
   },need>0,!weapons[k])
  })
  if(!cache){
   const tabs=document.createElement('nav')
   button(tabs,'背包 '+used()+'/'+capacity(),()=>{vehicle=false},false,!vehicle)
   button(tabs,'仓库 '+totalLoad()+'/'+cap(),()=>{vehicle=true},false,vehicle)
   dialog.append(tabs)
  }
  const heading=document.createElement('h3')
  heading.textContent=vehicle?space(roomLeft()):(cache?'背包':packName())+' · '+weaponName(loadout.weapon)
  if(!cache&&!vehicle&&used()&&nearby())button(heading,roomLeft()>0?'全部装车':'仓库已满',()=>unload(),roomLeft()<1,true)
  if(!cache&&!nearby()&&(vehicle||used()))heading.insertAdjacentHTML('beforeend','<small>回车旁存取</small>')
  dialog.append(heading)
  if(!vehicle){
   const equipped=document.createElement('small')
   equipped.textContent=weaponDetail(loadout.weapon)
   dialog.append(equipped)
  }
  function suppliesRows(at){
   for(const i of supplies.list(at)){
    const r=document.createElement('div'),info=supplies.info(i)
    r.className='kitRow'
    r.innerHTML='<div><b>'+info[0]+'</b><small>1 格 · '+info[2]+'</small></div>'
    if(!cache){
     button(r,'查看',()=>{dialog.close();supplies.open('',i)},at==='store'&&!nearby())
     if(!nearby()){dialog.append(r);continue}
     const loading=at==='pack'
     button(r,loading?'装车':'取出',()=>{
      journey.market.state.items[i].at=loading?'store':'pack'
      if(loading)journey.missions.mark('storeGoods')
      supplies.sync()
     },!nearby()||(loading?roomLeft()<1:used()>=capacity()))
    }
    dialog.append(r)
   }
  }
  if(!vehicle){
   suppliesRows('pack')
   if(!used())dialog.insertAdjacentHTML('beforeend','<small>背包是空的</small>')
   if(!cache&&free<=0&&loadout.bag<12){
    const hint=loadout.bag<6?'搜汽修厂工具柜':loadout.bag<7?'搜汽修厂零件柜':loadout.bag<11?'搜超市冰柜':'去工厂工作台'
    dialog.insertAdjacentHTML('beforeend','<small>背包已满 · '+hint+'换大包</small>')
   }
  eachStack(pack,(k,i,count)=>{
   const r=row(k,count)
   if(weapons[k]){
    const extra=catalog[loadout.weapon][1]-catalog[k][1]
    const blocked=loadout.weapon!=='bar'&&extra>0&&extra>free
    button(r,k===loadout.weapon?'已装备':blocked?'背包已满':'换上',()=>equipFrom(pack,i),blocked||k===loadout.weapon,true)
   }
   if((k==='meds'||k==='can'||k==='cleanWater')&&controls.health()<100)button(r,'回血',()=>{controls.heal(k==='meds'?36:k==='cleanWater'?10:14);pack.splice(i,1)})
   if(!cache&&nearby()&&fishKinds[k])button(r,'送进厨房',()=>transfer(i))
   else if(!cache&&nearby())button(r,catalog[k][1]>roomLeft()?'缺 '+(catalog[k][1]-roomLeft())+' 格':'装车',()=>transfer(i),!nearby()||catalog[k][1]>roomLeft())
   if(cache)button(r,'放回',()=>{noteFind(k,false);cache.items.push(...pack.splice(i,1))})
  })
  }else{
   suppliesRows('store')
   if(factoryGear.amount('kits')||factoryGear.amount('spare')||factoryGear.amount('wear')){
    const tools=document.createElement('div')
    tools.className='kitRow';dialog.append(tools)
    button(tools,'出行工具',()=>{dialog.close();factoryGear.open()})
   }
   const sorted=fleet.cargo?[...stored].sort():stored
   eachStack(sorted,(k,i,count)=>{
    const r=row(k,count)
    if(k==='can')button(r,'进厨房',()=>{stored.splice(stored.indexOf(k),1);livingRoom.addIngredient('can',1)},!nearby())
    if(k==='cleanWater')button(r,'给居民',()=>{stored.splice(stored.indexOf(k),1);livingRoom.addFood(2)},!nearby())
    button(r,'取出',()=>pack.push(...stored.splice(stored.indexOf(k),1)),!nearby()||catalog[k][1]+used()>capacity())
   })
   const order=bag.map((o,i)=>i)
   if(fleet.cargo)order.sort((a,b)=>bag[a].k-bag[b].k||bag[b].l-bag[a].l)
   order.forEach(i=>{
    const o=bag[i]
    const r=document.createElement('div')
    r.className='kitRow'
    r.innerHTML='<img alt="" width="40" src="'+partIcon(o.k)+'"><div><b>'+(o.rare?'★ ':'')+partName(o.k,o.l)+'</b><small>'+o.l+' 级 · '+partSlots(o.k)+' 格 · '+partQuality(o)+'</small></div>'
    button(r,'改装',()=>{dialog.close();openShop('',i)},!nearby())
    dialog.append(r)
   })
   const furniture=livingRoom.storedFurniture()
   if(furniture.length){
    const r=document.createElement('div')
    r.className='kitRow'
    r.innerHTML='<div><b>家具 · '+furniture.length+' 格</b><small>'+furniture.map(k=>types[k]).join('、')+'</small></div>'
    if(!wagon.visible)r.querySelector('small').append(' · 64 米接生活车厢')
    else button(r,'布置',()=>{dialog.close();$('houseBtn').click()},expedition.active&&!expedition.canArrange)
    dialog.append(r)
   }
   if(marketSlots()||workshop.reserved)dialog.insertAdjacentHTML('beforeend','<small>随车设备 '+marketSlots()+' 格 · 工厂预留 '+(workshop.reserved||0)+' 格</small>')
   if(!totalLoad())dialog.insertAdjacentHTML('beforeend','<small>仓库是空的</small>')
  }
  if(!cache&&vehicle&&(livingRoom.crew.joined||loadout.hull<100)){
   const service=document.createElement('div'),crew=livingRoom.crew
   service.className='kitRow'
   const detail=crew.joined?'阿岚 · 1 废钢修 20':'车旁修到 70 · 汽修厂修满'
   service.innerHTML='<div><b>车况 '+loadout.hull+' / 100 · 废钢 '+metal+'</b><small>'+detail+'</small></div>'
   if(crew.joined){
    const auto=!!loadout.autoRepair
    if(auto)service.querySelector('small').innerHTML=crew.order||crew.soup===1?'阿岚忙碌中':!metal?'缺 1 废钢':'停车 4 秒 · 1 废钢修 20 · 上限 90'
    button(service,auto?'停止代修':'自动修车',()=>{loadout.autoRepair=!auto},false,!auto)
   }
   dialog.append(service)
  }
  const contents=document.createElement('div'),inventory=document.createElement('div')
  contents.className='contents'
  const header=dialog.querySelector('h3')
  while(header.nextSibling)inventory.append(header.nextSibling)
  inventory.prepend(header)
  if(cache){
   const finds=document.createElement('div')
   finds.className='finds'
   for(const row of dialog.querySelectorAll('.kitRow'))finds.append(row)
   if(!finds.childElementCount)finds.textContent='已搜空'
   contents.append(finds)
  }
  contents.append(inventory)
  dialog.append(contents)
  button(dialog,controls.health()<100?'返回 · 生命 '+controls.health():'返回',()=>dialog.close())
  dialog.lastChild.className='leave'

 }
 function show(id,truck=false){
  if(dialog.open)return
  vehicle=truck;current=id;expedition.stopInput();render();dialog.showModal();dialog.scrollTop=0
 }
 dialog.onclose=()=>{expedition.stopInput();tripSave.write(true)}
 return {catalog,weapons,art,weaponName,weaponDetail,rollWeapon,upgradeInPack,receive,contains:key=>pack.includes(key),show,capacity,value,unload,tick,storedSlots,used,get equipped(){return loadout.weapon},get weapon(){return weapons[loadout.weapon]}}
}
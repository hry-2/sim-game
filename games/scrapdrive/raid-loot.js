function createRaidLoot(shop,controls,loadout){
 const root=shop.root,find=id=>shop.nodes.find(o=>o.id===id)
 const weapons={
  bar:{name:'撬棍',reach:1.67,period:.73,damage:1,tip:'中距离 · 迎击可一击放倒'},
  axe:{name:'消防斧',reach:1.48,period:1.04,damage:2,tip:'一击放倒，收招慢'},
  spear:{name:'长柄叉',reach:2.14,period:.86,damage:1,tip:'攻击距离远'}
 }
 const catalog={
  tire:['越野轮胎',2,115],engine:['发动机',3,218],
  fridge:['冰箱',3,150],
  meds:['急救包',1,35,'回血 36'],
  can:['午餐罐头',1,15,'回血 14'],
  cell:['蓄电池',2,64],wire:['铜线圈',1,27],lens:['镜片',1,58],
  radio:['军用电台',2,135],board:['精密电路板',1,96],safe:['密封保险箱',3,194]
 }
 const art={
  tire:'<circle cx="18" cy="18" r="13" stroke="#596767" stroke-width="6" fill="#181e20"/><circle cx="18" cy="18" r="7" stroke="#e7c280" stroke-width="3" fill="#394749"/>',
  engine:'<path d="M3 12h6V7h18v6h6v16H7v-6H3Z" fill="#ca6038"/><path d="M13 12v12m5-12v12m5-12v12" stroke="#f2c683" stroke-width="3"/>',
  meds:'<rect x="4" y="8" width="28" height="22" rx="5" fill="#cb523c"/><path d="M15 11h6v5h5v6h-5v5h-6v-5h-5v-6h5Z" fill="#fff1ce"/>',
  can:'<rect x="8" y="6" width="20" height="24" rx="3" fill="#bf5038"/><path d="M8 16h20v8H8z" fill="#f9d99a"/><ellipse cx="18" cy="7" rx="10" ry="3" fill="#aec1b4"/>',
  cell:'<path d="M9 5h5v6H9zm13 0h5v6h-5Z" fill="#dcb66f"/><rect x="4" y="10" width="28" height="20" rx="3" fill="#528e81"/><path d="M20 11l-8 10h6l-2 7 9-11h-7z" fill="#ffd173"/>',
  wire:'<rect x="9" y="6" width="18" height="24" rx="3" fill="#be653e"/><path d="M7 6h22M7 30h22" stroke="#bcc5bc" stroke-width="4"/><path d="M9 13l18-3M9 18l18-3M9 23l18-3M9 28l18-3" stroke="#ffb568" stroke-width="2"/>',
  lens:'<circle cx="18" cy="18" r="12" stroke="#e3ae67" stroke-width="4" fill="#226878"/><path d="M11 18q1-7 8-7" stroke="#b5f4ff" stroke-width="3" fill="none"/>',
  board:'<path d="M3 6h30v23H3z" fill="#4c9774"/><path d="M7 7v9h22v12M8 29v-7h14V6" stroke="#ffda80" fill="none" stroke-width="2"/><rect x="11" y="11" width="14" height="12" rx="2" fill="#183031"/>',
  radio:'<path d="M11 14V2" stroke="#c3bb95" stroke-width="3"/><rect x="7" y="10" width="22" height="23" rx="4" fill="#789450"/><path d="M11 16h14" stroke="#ffd376" stroke-width="5"/><path d="M12 23h12m-12 4h12" stroke="#25302a" stroke-width="2"/>',
  safe:'<rect x="3" y="8" width="30" height="22" rx="3" fill="#b6793a"/><path d="M4 17h28M9 8v22M27 8v22" stroke="#ffda82" stroke-width="3"/><rect x="15" y="13" width="6" height="10" fill="#393830"/>',
  bar:'<path d="M6 30L25 7q6-5 6 4" stroke="#e46a4c" stroke-width="5" fill="none"/>',
  axe:'<path d="M5 31L26 5" stroke="#db9e54" stroke-width="5"/><path d="M15 7L32 21l-8 5L11 13Z" fill="#ea603d"/><path d="M32 21l-8 5" stroke="#ffe3ac" stroke-width="4"/>',
  spear:'<path d="M4 32L23 13" stroke="#db9e54" stroke-width="4"/><path d="M16 10L26 20L32 14M16 10L22 4M21 15L27 9" stroke="#dce1cf" stroke-width="3" fill="none"/>'
 }
 const pick=items=>items[Math.floor(Math.random()*items.length)]
 const secret=pick(['ice','shelf']),first=pick(['axe','spear'])
 const caches={
  homeA:{title:'药柜',items:['meds',pick(['meds','lens','wire'])]},
  homeB:{title:'餐柜',items:['can',pick(['radio','can','axe'])]},
  garageA:{title:'工具柜',items:[pick(['axe','spear']),'board',pick(['wire','lens'])]},
  garageB:{title:'零件柜',items:[pick(['engine','tire']),'cell']},
  till:{title:'收银台',items:['meds',pick(['wire','can','lens'])]},
  shelf:{title:'杂货架',items:['can',pick(['cell','wire','lens']),first]},
  ice:{title:'冰柜',items:[pick(['meds','can']),pick(['cell','lens','wire']),first==='axe'?'spear':'axe']},
  motor:{title:'员工密室',items:['board',pick(['safe','radio'])]}
 }
 const pack=[...loadout.food],visited=new Set(),stored=[]
 let capacity=loadout.bag
 const space=()=>loadout.bed-[...loadout.goods,...stored].reduce((n,k)=>n+catalog[k][1],0)
 function receive(key,driving){
  if(catalog[key][1]>(driving?space():capacity-used()))return false
  const target=driving?stored:pack
  target.push(key)
  return true
 }
 const stash=()=>{
  const before=stored.length
  for(const k of [...pack]){
   if(k!=='meds'&&k!=='can'&&space()>=catalog[k][1])stored.push(...pack.splice(pack.indexOf(k),1))
  }
  guiding=false
  controls.tell(before===stored.length?'车斗装不下 · 放背包也能带走':'装好 '+(stored.length-before)+' 件 · 上车继续开')
 }
 let guiding=false
 let current=null,equipped=loadout.weapon,unlocked=false,hasCard=false
 const used=()=>pack.reduce((sum,k)=>sum+catalog[k][1],0)
 const value=()=>[...pack,...stored].reduce((sum,k)=>sum+catalog[k][2],0)
 const panel=$('raidPanel')
 const estimate=fridge=>value()+(fridge?150:0)+(equipped==='bar'?0:40)
 panel.querySelector('b').textContent='公路超市 · 搜刮撤离'
 panel.insertAdjacentHTML('beforeend','<div id="raidKit"><span id="raidGear"></span><button id="raidReturn" hidden>回车斗</button><button id="raidBag"></button></div>')
 document.body.insertAdjacentHTML('beforeend','<dialog id="raidLoot"></dialog>')
 const dialog=$('raidLoot')
 const css=document.createElement('style')
 css.textContent=`
 #raidKit{display:flex;align-items:center;justify-content:space-between;margin-top:5px;border-top:1px solid #eacb8d44;padding-top:5px;font-size:12px}
 #raidKit button,#raidLoot button,#raidEnd button{min-height:40px;padding:7px 13px;font:700 13px system-ui;color:#ffedcb;background:#305a51;border:1px solid #78aa94;border-radius:8px;pointer-events:auto;touch-action:manipulation}
 #raidKit button{min-height:36px;padding:5px 9px}
 #raidKit #raidReturn{color:#ffce7c}
 #raidLoot .kitRow svg{width:35px;height:35px;flex:none;padding:3px;border-radius:7px;background:#0e2426;box-shadow:0 1px #4b655c}
 #raidLoot .valuable b{color:#ffd27a}
 #raidLoot .valuable svg{box-shadow:inset 0 0 0 1px #b88946}
 @media(max-width:350px){#raidLoot .kitRow svg{display:none}#raidPanel{font-size:12px}#raidKit button{padding:4px}}

 #raidLoot,#raidEnd{box-sizing:border-box;width:min(94vw,415px);max-height:90dvh;padding:16px;border:2px solid #ca9854;border-radius:15px;color:#ffeac2;background:linear-gradient(#20433f,#102727);font:14px/1.5 system-ui;overscroll-behavior:contain}
 #raidLoot::backdrop{background:#081519a6}
 #raidLoot h2,#raidEnd h2{font-size:19px;color:#ffce7c;margin:0}
 #raidLoot .kitRow{display:flex;gap:7px;align-items:center;padding:7px 0;border-bottom:1px solid #c3dab122}
 #raidLoot .kitRow>div{flex:1}
 #raidLoot small,#raidEnd small{display:block;color:#b2d4c9;font-size:12px}
 #raidLoot h3{margin:14px 0 3px;color:#fed18c;font-size:14px}
 #raidLoot .golden,#raidEnd button{background:linear-gradient(#ffdc89,#e69b3d);border-color:#efd28d;color:#23332f}
 #raidLoot button:disabled{opacity:.53}
 #raidLoot .leave{width:100%;margin-top:14px;background:#204b43}
 #raidEnd .price{font-weight:900;font-size:28px;color:#ffca68}
 #raidLoot{display:none}
 #raidLoot[open]{display:flex;flex-direction:column}
 #raidLoot .contents{overflow:auto;min-height:0}
 #raidLoot .leave{flex:none}
 @media(orientation:landscape) and (max-height:540px){
  #raidLoot{width:min(94vw,760px);padding:11px 15px}
  #raidLoot .contents:has(.finds){display:grid;grid-template-columns:1fr 1fr;gap:17px}
  #raidLoot h3{margin:0}
  #raidLoot .kitRow{padding:4px 0}
  #raidLoot .leave{margin-top:6px}
  #raidKit{margin:0;padding-top:2px}#raidKit button{min-height:30px}#raidPanel{width:270px}}
 `
 document.head.append(css)
 // A false wall conceals the south half of the stockroom.
 const gate=group(root,6.43,0,.99),cover=group(root,6.43,2.35,2.78)
 box(cover,0,0,0,2.5,.12,3.49,petrol)
 for(let i=-3;i<=3;i++)box(cover,i*.346,.079,0,.06,.065,3.41,steel)
 for(let i=0;i<12;i++)box(gate,0,.102+i*.185,0,2.42,.176,.15,i%2?steel:graphite)
 box(gate,0,1.3,-.11,.74,.46,.086,paint)
 badge(gate,'STAFF',.68,.24,0,1.31,-.161,PI)
 batchParts(cover);batchParts(gate)
 const wall={x:6.43,z:.99,w:1.21,d:.087}
 shop.solids.push(wall)
 const gem=mesh(root,new T.OctahedronGeometry(.148),6.39,1.64,.76,1,1.36,1,amberLamp)
 const lock={id:'staff',x:6.43,z:.99,market:true,kind:'search',gem}
 const state=shop.site.state
 const nearTruck=a=>Math.hypot(a.x-1.8,a.z-1.6)<1.72
 const canLeave=()=>visited.size>0
 const labels={shelf:'搜杂货架',ice:'搜冰柜',till:'搜收银台',gate:'开仓库',motor:'搜密室',fridge:'抱起冰箱',staff:'刷员工卡'}
 const priority=()=>!state.key?find('till'):!state.open?find('gate'):hasCard&&!unlocked?lock:unlocked&&!visited.has('motor')?find('motor'):find('fridge')
 function options(){
  const choices=[find('till'),find('shelf'),find('ice')]
  if(!state.open){if(state.key)choices.push(find('gate'))}
  else{
   if(!controls.loadedFridge())choices.push(find('fridge'))
   if(unlocked)choices.push(find('motor'))
   else if(hasCard)choices.push(lock)
  }
  return choices.filter(n=>!visited.has(n.id)||caches[n.id]?.items.length)
 }
 function choose(a,alarm,clear){
  const x=a.x-root.position.x,z=a.z-root.position.z
  if(pack.some(k=>!['meds','can'].includes(k)&&catalog[k][1]<=space())&&nearTruck(a))return {raid:true,market:true,id:'leave',kind:'search',label:'装货 · 剩'+space()+'格',x:-root.position.x,z:1.6-root.position.z}
  let best=Infinity,choice
  for(const n of options()){
   const dropped=n.id==='fridge'&&alarm
   if(dropped){if(!clear(x,z,n.x,n.z))continue}
   else{
    if(x<.15)continue
    if(n.id!=='gate'&&(x>5.16)!==(n.x>5.16))continue
    if(n.id==='motor'&&z<1.07)continue
   }
   const d=Math.hypot(Math.max(0,Math.abs(x-n.x)-(n.w||0)),Math.max(0,Math.abs(z-n.z)-(n.d||0)))
   if(d>1.18)continue
   const score=d+(visited.has(n.id)?.21:0)
   if(score<best){best=score;choice=n}
  }
  if(choice)return {...choice,raid:true,label:visited.has(choice.id)?'查看'+caches[choice.id].title:labels[choice.id]}
 }
 function refresh(){
  $('raidReturn').hidden=!canLeave()||!expedition.active
  setHudText('raidReturn',guiding?'去探索':'回车斗')
  setHudText('raidGear',weapons[equipped].name+' · ¥'+estimate(controls.carrying())+(hasCard&&!unlocked?' · 员工卡':''))
  setHudText('raidBag','背包 '+used()+'/'+capacity)
 }
 function button(row,label,fn,disabled=false,primary=false){
  const b=document.createElement('button')
  b.textContent=label;b.disabled=disabled
  if(primary)b.className='golden'
  b.onclick=()=>{fn();if(dialog.open)render()}
  row.append(b)
 }
 function render(){
  const cache=caches[current]
  const clue=current===secret&&!unlocked?'拿到员工卡，去仓库右下角刷卡':
   current==='till'?'拿到钥匙，去货架或冰柜找卡':
   current==='motor'?'警报响了，小心追兵':
   cache?'换下的武器留在这里':'开到交易站卖货'
  dialog.innerHTML='<h2>'+(cache?cache.title:'随身背包')+'</h2><small>'+clue+'</small>'
  function row(k){
   const r=document.createElement('div'),w=weapons[k],item=catalog[k]
   r.className='kitRow'+(w||item[2]>80?' valuable':'')
   r.innerHTML='<div><b>'+(w?w.name:item[0])+'</b><small>'+(w?w.tip+(k==='bar'?'':' · ¥40'):item[1]+' 格 · ¥'+item[2]+(item[3]?' · '+item[3]:''))+'</small></div>'
   r.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 36 36">'+art[k]+'</svg>')
   dialog.append(r);return r
  }
  cache?.items.forEach((k,i)=>{
   const r=row(k)
   if(weapons[k])button(r,'换上',()=>{cache.items[i]=equipped;equipped=k;controls.reset()},false,true)
   else{
    const need=used()+catalog[k][1]-capacity
    button(r,need>0?'差 '+need+' 格':'拿取',()=>pack.push(...cache.items.splice(i,1)),need>0,true)
   }
  })
  dialog.insertAdjacentHTML('beforeend','<h3>背包 '+used()+' / '+capacity+' · 估价 ¥'+estimate(controls.carrying())+' · '+weapons[equipped].name+'</h3>')
  if(!pack.length)dialog.insertAdjacentHTML('beforeend','<small>武器不占格</small>')
  pack.forEach((k,i)=>{
   const r=row(k)
   if(k==='meds'||k==='can')button(r,'使用',()=>{controls.heal(k==='meds'?36:14);pack.splice(i,1)},controls.health()>=100)
   if(cache)button(r,'放回',()=>cache.items.push(...pack.splice(i,1)))
  })
  const contents=document.createElement('div'),inventory=document.createElement('div')
  contents.className='contents'
  const header=dialog.querySelector('h3')
  while(header.nextSibling)inventory.append(header.nextSibling)
  inventory.prepend(header)
  if(cache){
   const finds=document.createElement('div')
   finds.className='finds'
   for(const row of dialog.querySelectorAll('.kitRow'))finds.append(row)
   if(!cache.items.length)finds.textContent='已搜空'
   contents.append(finds)
  }
  contents.append(inventory)
  dialog.append(contents)
  button(dialog,'继续探索 · 生命 '+controls.health(),()=>dialog.close())
  dialog.lastChild.className='leave'
  refresh()
 }
 function show(id){
  if(dialog.open||$('raidEnd').open)return
  current=id;expedition.stopInput();render();dialog.showModal();dialog.scrollTop=0
 }
 $('raidReturn').onclick=()=>{guiding=!guiding;refresh()}
 $('raidBag').onclick=()=>show(null)
 dialog.onclose=()=>{expedition.stopInput();refresh()}
 function search(n){
  if(n.id==='staff'){
   shop.solids.splice(shop.solids.indexOf(wall),1)
   unlocked=true;gate.visible=cover.visible=false
   controls.tell('搜红色机组旁边')
   return
  }
  if(n.id==='gate'){shop.complete(n);controls.tell(hasCard?'右下角刷卡进密室，或去上方搬冰箱':'仓库已开 · 冰箱 ¥150');return}
  if(n.id==='till'&&!state.key)shop.complete(n)
  if(n.id==='ice')state.ice=true
  if(n.id===secret)hasCard=true
  if(n.id==='motor'&&!visited.has(n.id))controls.alarm()
  visited.add(n.id)
  guiding=false
  controls.reward(()=>show(n.id))

 }
 function tick(outside){
  const active=outside?options():[]
  for(const n of [...shop.nodes,lock])n.gem.visible=active.includes(n)&&(n.x<5.16||state.open)
  gem.rotation.y+=.04
  refresh()
 }
 function results(win,fridge){
  const names=win?[...[...stored,...pack].map(k=>catalog[k][0]),...(fridge?['冰箱']:[]),...(equipped!=='bar'?[weapons[equipped].name]:[])]:[]
  return win?'<div class="price">总估价 ¥'+estimate(fridge)+'</div><small>'+names.join(' · ')+'</small>':'<small>战利品已丢失</small>'
 }
 refresh()
 return {receive,stash,space,stored,visited,expand(){capacity+=2},catalog,weapons,art,pack,get returning(){return guiding},resetGuide(){guiding=false},choose,search,priority,tick,results,canLeave,get weapon(){return weapons[equipped]},get equipped(){return equipped},get open(){return dialog.open}}
}

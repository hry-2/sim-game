// Keep the simulation's original actions and shortcuts. The drawer only
// presents the actions currently available to the driver or pedestrian.
if(journey&&$('missionBtn')&&$('roadFight')){
 const wardrobe=document.querySelector('a[href="outfit.html"]')
 wardrobe.addEventListener('click',()=>{wardrobe.hash='pack='+tripSave.supplies.bag})
 const bar=$('roadFight')
 document.body.classList.add('tour')
 const paths={
  menu:'M4 6h16M4 12h16M4 18h16',
  roadPerk:'M4 17l8-7 8 7M4 10l8-7 8 7M12 10v11',
  mapBtn:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
  houseBtn:'M2 17V6h16v11H9m-4 0H2m16 0h4m-12 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M6 10h4m4 0v7',
  factoryBtn:'M3 20V9l6 4V9l6 4 1-10h3l2 17zM7 17h1m4 0h1m4 0h1',
  raidBag:'M8 6V3h8v3M4 20V9q0-3 4-3h8q4 0 4 3v11zM8 20v-7h8v7M8 10h8',
  dayDial:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  melee:'M5 20l4-4m-3-3 5 5m-3-3L19 4l1 1-6 12',
  auto:'M4 5v9a8 8 0 0 0 16 0V5h-5v9a3 3 0 0 1-6 0V5zM4 9h5m6 0h5',
  close:'M6 6l12 12M6 18 18 6'
 }
 const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(paths[id]?'<path d="'+paths[id]+'"/>':'<use href="#'+id+'"/>')+'</svg>'
 const menu=document.createElement('dialog')
 menu.id='driveMenu'
 menu.innerHTML='<div class="row"><h2>车队</h2><button aria-label="关闭">'+icon('close')+'</button></div><section></section><nav></nav>'
 document.body.append(menu)
 $('garage').insertAdjacentHTML('afterend','<button id="driveMore" aria-label="车队菜单" aria-haspopup="dialog">'+icon('menu')+'</button>')
 $('garage').setAttribute('aria-label','改装')
 $('garage').title='改装'
 bar.append($('exitTruck'),$('turbo'))
 const close=()=>menu.close()
 menu.querySelector('button').onclick=close
 menu.onclick=e=>{if(e.target===menu){
  const r=menu.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }}
 $('driveMore').onclick=()=>{
  if(modal())return
  keys.clear();clearPressed();expedition.stopInput()
  const list=menu.querySelector('nav'),walk=expedition.active
  menu.querySelector('section').innerHTML='<span>'+icon('flag')+$('dist').textContent+'</span><span>'+icon('box')+'仓库 '+$('load').textContent+'</span><span>'+icon('nut')+'废钢 '+metal+'</span>'
  list.replaceChildren()
  function entry(id,title,symbol=id,enabled=true){
   const source=$(id)
   if(!source||source.hidden||!enabled)return
   const btn=document.createElement('button')
   btn.dataset.action=id
   btn.innerHTML=icon(symbol)
   btn.append(title||source.textContent.replace(/\s*[A-Z]$/,""))
   btn.disabled=source.disabled
   btn.onclick=()=>{close();source.click()}
   list.append(btn)
  }
  entry('roadPerk','熟练度')
  entry('missionBtn',$('missionBtn').textContent,'flag')
  entry('mapBtn','路线','mapBtn',!walk)
  entry('raidBag','随身背包')
  const melee=document.createElement('button')
  melee.dataset.action='meleeMode'
  const setMeleeLabel=()=>{
   const automatic=marketRaid.autoMelee()
   melee.innerHTML=icon('melee')+(automatic?'近战 · 自动':'近战 · 手动')
   melee.setAttribute('aria-pressed',String(automatic))
  }
  setMeleeLabel()
  melee.onclick=()=>{marketRaid.setAutoMelee(!marketRaid.autoMelee());setMeleeLabel()}
  list.append(melee)
  entry('garage','车辆改装','tool',!walk)
  entry('houseBtn','生活车厢','houseBtn',!walk||$('houseBtn').classList.contains('atDoor'))
  entry('factoryBtn',null)
  if(!walk&&(fleet.count()||travel>48)){
   const tow=document.createElement('button')
   tow.innerHTML=icon('houseBtn')+'牵引 '+fleet.count()+' 节'
   tow.onclick=()=>{close();fleet.show()}
   list.append(tow)
  }
  entry('deviceEntry',null,'tool')
  entry('auto',null,'auto',!walk)
  entry('dayDial',null)
  if(!walk&&marketRaid?.nightLightsAvailable){
   const light=document.createElement('button')
   light.dataset.action='nightLights'
   light.innerHTML=icon('dayDial')+(marketRaid.lightsOut?'开车灯':'熄灯等待')
   light.disabled=Math.abs(v)>=1
   light.onclick=()=>{close();marketRaid.toggleNightLights()}
   list.append(light)
  }
  entry('resetCam','重置视角','aim')
  menu.showModal()
 }
 $('goal').onclick=()=>$('missionBtn').click()
}

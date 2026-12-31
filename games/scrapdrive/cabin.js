'use strict'
const livingRoom=(()=>{
 if(location.hash==='#preview')return {has:()=>false}
 const room=group(wagon,0,1.85,0),shell=group(room),inside=group(room)
 const showcase=new T.Scene()
 showcase.background=new T.Color(0x24363b);showcase.environment=scene.environment
 const fill=add(showcase,new T.HemisphereLight(0xfff1de,0xc3a18b,1.41))
 const windowLight=lit.clone()
 const lamp=new T.DirectionalLight(0xffdcaa,3.47)
 lamp.position.set(-3,6,2);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.normalBias=.007
 showcase.add(lamp)
 const floorShop=workshopRoom(showcase)
 let dorm=null,sleeper,visitor
 let factoryMode=false,walkOrder=null,workshopEnv
 const platform=model(5);platform.position.y=-1.42;showcase.add(platform)
 const placed=new Map(),owned=new Set(),layout=new Map()
 const mealVisitors=[]
 const mealRoad=document.createElement('output')
 mealRoad.id='mealRoad';mealRoad.hidden=true
 $('hud').querySelector('main').append(mealRoad)
 let opened=false,demo=false,previous,active=0,selected=null,elapsed=0,gardenGrowth=0,recycling=0,furthest=0
 const sampleLayout=new Map()
 const slots=()=>demo?sampleLayout:layout
 function fridgeAboard(){
  const market=journey?.market.state,device=market?.devices?.fridge
  return demo||factoryGear.amount('saltCooler')>0||factoryGear.amount('kitchenFridge')>0||levels[3]>0||(device?!!device.aboard:!!market?.taken?.includes('fridge'))
 }
 const collected=k=>k===3?fridgeAboard():demo||owned.has(k)
 const trayItems=()=>[6+active*3,7+active*3,8+active*3,...(active===4?[3]:[])]
 function cabinModel(k){
  if(k!==3)return model(k)
  const root=new T.Group()
  root.userData.size=[.59,.98,.54]
  rolledPanel(root,0,0,-.035,.55,.92,.47,.045,petrol)
  for(const y of [-.21,.14,.35])box(root,0,y,.033,.49,.031,.31,steel)
  const door=group(root,-.272,0,.211)
  door.name='kitchenFridgeDoor'
  rolledPanel(door,.276,0,0,.552,.906,.064,.035,ivory)
  box(door,.277,.185,.04,.501,.015,.017,steel)
  hose(door,graphite,.018,[.461,-.093,.064],[.461,-.039,.096],[.461,.094,.096],[.461,.151,.064])
  box(door,.146,.294,.044,.132,.07,.009,petrol)
  box(door,.149,.295,.051,.036,.013,.005,lit)
  return root
 }
 let doorFrame=0
 function fridgeDoor(open){
  const door=placed.get(3)?.getObjectByName('kitchenFridgeDoor')
  if(!door)return
  cancelAnimationFrame(doorFrame)
  const from=door.rotation.y,to=open?-1.37:0,start=performance.now()
  const finish=now=>{
   const u=Math.min(1,(now-start)/210)
   door.rotation.y=from+(to-from)*smooth(u);dirty=true
   if(u<1)doorFrame=requestAnimationFrame(finish)
  }
  doorFrame=requestAnimationFrame(finish)
 }
 const complete=n=>[0,1,2].every(j=>slots().has(6+n*3+j))
 const scale=.74
 const stoveTop=.038+.256*scale
 const potMounted=()=>slots().has(18)&&slots().has(19)
 const shapes=new Map()
 function shape(k){
  if(!shapes.has(k)){
   const [w,h,d]=(k===3?cabinModel(k):model(k)).userData.size
   const x=w*scale/2,z=d*scale/2
   shapes.set(k,{w:k===27?Math.hypot(x,z):x,d:k===27?Math.hypot(x,z):z,h:h*scale})
  }
  return shapes.get(k)
 }
 function footprint(k,x,z,a=0){return {...shape(k),x,z,a}}
 // Project each rectangle onto both pairs of local axes.
 function radius(p,a){return Math.abs(cos(p.a-a))*p.w+Math.abs(sin(p.a-a))*p.d}
 function overlaps(p,q){
  return [p.a,p.a+PI/2,q.a,q.a+PI/2].every(a=>
   Math.abs((p.x-q.x)*cos(a)-(p.z-q.z)*sin(a))<radius(p,a)+radius(q,a)+.009)
 }
 const entry={x:0,z:1.246,w:.185,d:.139,a:0}
 function fridgeClearance(p){
  const offset=p.d+.14
  return {x:p.x+sin(p.a)*offset,z:p.z+cos(p.a)*offset,a:p.a,w:p.w+.025,d:.14}
 }
 function conflict(k,p,list=slots()){
  if(Math.abs(p.x)+radius(p,0)>.934||Math.abs(p.z)+radius(p,PI/2)>1.37)return '超出车厢边界'
  if(k===11)return ''
  if(k===19&&slots().has(18))return '汤锅装在煤气灶上'
  if(overlaps(p,entry))return '请给车门留出入口'
  const clearance=k===3?fridgeClearance(p):null
  if(clearance&&(Math.abs(clearance.x)+radius(clearance,0)>.934||Math.abs(clearance.z)+radius(clearance,PI/2)>1.37||overlaps(clearance,entry)))return '冰箱门前要留空间'
  for(const [other,q] of list){
   if(other===k||other===11||other===19&&list.has(18))continue
   if(overlaps(p,q))return '与「'+types[other]+'」重叠'
   if(clearance&&overlaps(clearance,q)||other===3&&overlaps(p,fridgeClearance(q)))return '冰箱门前要留空间'
  }
  return ''
 }
 function findSpace(k,list){
  for(const a of [0,PI/2]){
   const p=footprint(k,0,0,a)
   const x=.928-radius(p,0),z=1.36-radius(p,PI/2)
   for(let i=0;i<=Math.ceil(x/.025);i++)for(let j=0;j<=Math.ceil(z/.025);j++){
    const q={...p,x:-x+i*.05,z:-z+j*.05}
    if(!conflict(k,q,list))return q
   }
  }
 }
 for(const [k,x,z,a] of [[9,-.68,-1.07,0],[10,-.289,-1.104,0],[12,.619,-1.121,0],[13,.69,-.738,.31],[14,.675,-.436,0],[11,-.42,-.39,-.18],[6,-.601,.19,-.27],[7,-.589,.629,0],[8,-.764,.951,0],[24,.649,.722,-.75],[25,.7,.248,.05],[26,.708,-.086,0]]){
  const p=footprint(k,x,z,a)
  sampleLayout.set(k,conflict(k,p,sampleLayout)?findSpace(k,sampleLayout):p)
 }
 const has=n=>!demo&&wagon.visible&&(n===1?life.rested:n===6?layout.has(25):complete(n))
 // The lower deck still holds the six freight slots.
 box(room,0,-.055,0,2.075,.11,3.05,iron)
 // The same outer shell sits on the parked and hitched chassis.
 const spruce=patina(0x17645d),canvas=patina(0xe0b46c),awning=patina(0xb44226)
 box(shell,0,-.065,0,2.12,.126,3.112,graphite)
 rolledPanel(shell,0,-.01,0,2.058,1.098,3.014,.185,ivory)
 rolledPanel(shell,0,.95,0,2.158,.197,3.131,.147,spruce)
 rolledPanel(shell,0,1.022,0,2.132,.164,3.104,.13,ivory)
 // Lower deck lockers leave the centre free for cargo.
 for(const d of [-1,1]){
  box(room,d*1.004,.112,0,.075,.221,3.04,petrol)
  for(let j=-1;j<=1;j++)box(room,d*.998,.272,j*1.431,.087,.528,.073,brass)
  box(shell,d*1.033,-.408,0,.072,.615,3.017,spruce)
  for(const z of [-.984,0,.984]){
   box(shell,d*1.08,-.403,z,.042,.453,.894,steel)
   box(shell,d*1.111,-.401,z,.031,.391,.837,petrol)
   box(shell,d*1.135,-.291,z,.034,.065,.215,graphite)
   box(shell,d*1.155,-.287,z,.024,.025,.15,alloy)
  }
  for(const z of [-1.45,1.45]){
   box(shell,d*1.056,.1,z,.093,1.61,.081,brass)
   for(const y of [-.58,-.18,.15,.847])cyl(shell,d*1.108,y,z,.026,.018,alloy,'x')
  }
  box(shell,d*1.059,.132,0,.049,.312,3.042,spruce)
  box(shell,d*1.087,.29,0,.032,.054,3.026,paint)
  // Recessed lights, split panes and tied curtains.
  for(const z of [-.7,.668]){
   box(shell,d*1.054,.643,z,.057,.548,1.072,petrol)
   box(shell,d*1.086,.643,z,.028,.471,.99,graphite)
   box(shell,d*1.105,.643,z,.018,.412,.918,windowLight)
   box(shell,d*1.122,.643,z,.027,.43,.035,oak)
   for(const sign of [-1,1]){
    const curtain=box(shell,d*1.125,.651,z+sign*.383,.034,.42,.105,awning)
    curtain.rotation.x=-sign*.19
    box(shell,d*1.145,.599,z+sign*.393,.023,.049,.132,canvas)
   }
   box(shell,d*1.128,.379,z,.167,.064,1.118,oak)
  }
  // Narrow herb box strapped below the back window.
  box(shell,d*1.174,.321,.675,.192,.143,.794,oak)
  box(shell,d*1.178,.399,.675,.164,.027,.758,0x412f23)
  for(const z of [.389,.96])box(shell,d*1.278,.324,z,.021,.155,.052,brass)
  for(let j=0;j<7;j++){
   const z=.37+j*.1,y=.462+.024*sin(j*5)
   mesh(shell,houseOrb,d*1.18,y-.027,z,.092,.079,.088,j%2?0x417747:0x65913d)
   mesh(shell,houseOrb,d*1.22,y,z,.039,.106,.046,0x809e42).rotation.z=-d*.47
   if(j%2===0)mesh(shell,houseOrb,d*1.255,y+.05,z,.042,.041,.042,j%4?paint:scarlet)
  }
  // Folded canvas shade with a scalloped striped edge.
  cyl(shell,d*1.15,.979,0,.079,2.82,canvas,'z')
  for(let j=-7;j<=7;j++){
   const color=j%2?ivory:awning
   box(shell,d*1.2,.925,j*.18,.208,.041,.179,color).rotation.z=-d*.31
   cyl(shell,d*1.283,.881,j*.18,.086,.036,color,'x').scale.x*=.73
  }
  for(const z of [-1.36,1.36])cyl(shell,d*1.152,.982,z,.095,.085,brass,'z')
  box(shell,d*.94,1.222,0,.058,.067,2.884,alloy)
 }
 // The rear entrance faces the chase camera.
 for(const d of [-1,1]){
  box(shell,0,-.358,d*1.5,2.079,.67,.095,petrol)
  box(shell,0,.117,d*1.536,2.081,.274,.079,spruce)
  box(shell,0,.279,d*1.54,2.073,.047,.077,paint)
  for(const x of [-.898,.898]){
   box(shell,x,.969,d*1.55,.209,.094,.066,graphite)
   box(shell,x,.973,d*1.59,.137,.054,.033,amberLamp)
  }
 }
 box(shell,0,.489,1.573,.784,1.039,.103,spruce)
 for(let j=-2;j<=2;j++)box(shell,j*.13,.473,1.642,.122,.92,.062,j%2?oak:0xbf7846)
 box(shell,0,.673,1.69,.52,.431,.04,graphite)
 box(shell,0,.672,1.717,.439,.35,.028,windowLight)
 box(shell,0,.673,1.737,.038,.36,.031,oak)
 box(shell,0,.673,1.737,.441,.037,.031,oak)
 cyl(shell,.235,.391,1.707,.043,.085,brass,'z')
 badge(shell,'HOME',.413,.114,0,.208,1.681,0)
 for(const d of [-1,1]){
  box(shell,d*.401,-.42,1.606,.063,.955,.061,graphite)
  cyl(shell,d*.729,.65,1.539,.208,.081,brass,'z')
  cyl(shell,d*.729,.65,1.591,.166,.042,graphite,'z')
  cyl(shell,d*.729,.65,1.619,.135,.022,windowLight,'z')
  for(let j=0;j<3;j++)box(shell,d*.766,-.273-j*.083,1.567,.331,.035,.041,iron)
  box(shell,d*.796,-.69,1.576,.254,.119,.082,scarlet)
 }
 for(let j=0;j<4;j++)box(shell,0,-.093-j*.229,1.637,.881,.065,.173,oak)
 box(shell,0,.997,1.632,.876,.07,.359,spruce)
 box(shell,0,.965,1.736,.45,.063,.075,amberLamp)
 box(room,0,.487,-1.485,2,.998,.079,jade)
 box(room,0,.581,-1.441,1.315,.601,.052,linen)
 for(let j=-1;j<=1;j++)box(room,j*.409,.58,-1.402,.376,.517,.034,glass)
 box(shell,0,.619,-1.549,1.493,.51,.055,graphite)
 box(shell,0,.623,-1.59,1.36,.405,.043,glass)
 box(shell,0,.623,-1.623,.062,.424,.034,ivory)
 // Roof: a small solar array, vent and luggage lashed to a raised rack.
 for(const x of [-.78,.78])box(shell,x,1.218,0,.045,.041,2.914,cream)
 box(shell,-.286,1.241,-.638,1.017,.085,1.355,alloy)
 for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)
  box(shell,-.286+i*.322,1.292,-.638+j*.253,.302,.024,.232,0x24415a)
 cyl(shell,.563,1.244,-.903,.245,.1,petrol)
 cyl(shell,.563,1.316,-.903,.193,.061,steel)
 for(let j=-2;j<=2;j++)box(shell,.563+j*.062,1.36,-.903,.028,.035,.306-Math.abs(j)*.04,alloy)
 for(const d of [-1,1]){
  box(shell,d*.861,1.337,.798,.052,.059,1.162,graphite)
  box(shell,0,1.337,.798+d*.55,1.749,.062,.054,graphite)
  for(const z of [.251,1.348])box(shell,d*.86,1.272,z,.056,.176,.06,brass)
 }
 for(let j=-4;j<=4;j++)box(shell,j*.18,1.234,.797,.161,.059,1.052,oak)
 rolledPanel(shell,-.369,1.273,.604,.797,.341,.552,.07,awning)
 box(shell,-.369,1.474,.604,.841,.046,.591,brass)
 rolledPanel(shell,.428,1.273,.604,.566,.271,.529,.07,petrol)
 for(const x of [-.625,-.132,.282,.596]){
  const h=x<0?.382:.31
  box(shell,x,1.271+h/2,.604,.064,h,.602,graphite)
  box(shell,x,1.271+h,.604,.071,.014,.599,brass)
 }
 cyl(shell,0,1.465,1.089,.183,1.441,canvas,'x')
 for(const d of [-1,1]){
  cyl(shell,d*.477,1.465,1.089,.196,.079,oak,'x')
  cyl(shell,d*.727,1.465,1.089,.116,.026,cream,'x')
  cyl(shell,d*.745,1.465,1.089,.067,.021,canvas,'x')
 }
 batchParts(shell);batchParts(room)
 camperTemplate=shell
 for(let i=0;i<14;i++){
  const x=(i-6.5)*.137
  box(inside,x,.011,0,.135,.028,2.836,i%3===0?0xac7147:0xb77f51)
  for(const z of [-1.31,1.31])cyl(inside,x,.026,z,.009,.004,steel)
 }
 batchParts(inside)
 const cat=group(room)
 const blob=(x,y,z,a,b,c,m)=>mesh(cat,houseOrb,x,y,z,a,b,c,m)
 blob(0,.199,0,.154,.112,.114,paint)
 blob(.062,.24,.072,.093,.083,.081,paint)
 for(const d of [-1,1]){
  mesh(cat,new T.ConeGeometry(.035,.064,6),.062+d*.054,.312,.076,1,1,1,paint)
  blob(.062+d*.034,.244,.148,.017,.005,.006,iron)
  blob(.062+d*.038,.187,.147,.029,.026,.024,cream)
 }
 blob(.062,.222,.152,.011,.009,.009,berry)
 hose(cat,paint,.025,[-.134,.184,0],[-.164,.186,.094],[-.109,.186,.133],[-.031,.205,.13])
 const light=add(room,new T.PointLight(0xffad53,0,1.87),0,.6,0)
 const effects=group(room)
 const steam=Array.from({length:5},()=>mesh(effects,houseOrb,0,0,0,.024,.024,.024,new T.MeshBasicMaterial({color:0xffefd4,transparent:true,opacity:.6,depthWrite:false})))
 const stove=add(room,new T.PointLight(0xff7119,0,.84))
 const flash=add(room,new T.PointLight(0xfffbd8,0,1.5))
 const marker=new T.MeshBasicMaterial({color:0xffd273,transparent:true,opacity:.78,depthWrite:false})
 const lines=group(room)
 for(const d of [-1,1]){
  box(lines,d*.304,.04,0,.019,.01,.669,marker)
  box(lines,0,.04,d*.328,.619,.01,.018,marker)
 }
 cat.userData.key=6
 function setPose(item,k,p){
  item.position.set(p.x,(k===11?.026:.038)+p.h/2,p.z)
  item.rotation.y=p.a
  if(k===11)item.scale.y=.23
  if(k===19&&potMounted())item.position.y=stoveTop+shape(19).h/2
  if(k===6)cat.position.set(p.x,.059,p.z)
  if(k===10)light.position.set(p.x,.446,p.z)
 }
 function rebuild(){
  const layout=slots(),base=layout.get(18)
  if(base&&collected(19))layout.set(19,{...base,h:stoveTop+shape(19).h-.038})
  else if(layout.has(19)){
   const pot=layout.get(19)
   layout.set(19,footprint(19,pot.x,pot.z,pot.a))
  }
  cat.scale.setScalar(scale)
  for(const [k,m] of placed)if(!slots().has(k)||k===3&&!fridgeAboard()){m.removeFromParent();placed.delete(k)}
  for(const [k,p] of slots()){
   if(k===3&&!fridgeAboard())continue
   let item=placed.get(k)
   if(!item){item=cabinModel(k);item.userData.key=k;room.add(item);placed.set(k,item)}
   item.scale.setScalar(scale)
   setPose(item,k,p)
  }
  outline(slots().get(selected))
  const live=demo||wagon.visible
  cat.visible=live&&complete(0)
  if(cat.visible){const p=placed.get(6).position;cat.position.set(p.x,.059,p.z)}
  light.intensity=placed.has(10)?.62:0
  if(light.intensity)light.position.copy(placed.get(10).position).y=.524
  effects.visible=live&&complete(9)
  stove.intensity=0
  if(stove.intensity)stove.position.copy(placed.get(18).position).y=.332
  flash.intensity=0
  if(placed.has(30))flash.position.copy(placed.get(30).position).y=.428
 }
 const ui=document.createElement('section')
 ui.id='cabinUI';ui.hidden=true
 ui.innerHTML=`<div class="homeHead"><b id="homeTitle"></b><button id="visitDorm" hidden>宿舍</button><button id="roam">自由走动<kbd>B</kbd></button><button id="leaveRoom" class="gold">返回公路<kbd>H</kbd></button></div>
 <div id="roomControls" hidden><div id="indoorPad"><b></b></div><output>WASD / 方向键移动　·　B 布置</output><button id="roomUse" class="gold" hidden></button></div>
 <aside><div class="homeRow"><strong id="roomTotal"></strong><button id="sample"></button></div>
 <div id="album"></div><div id="wish"></div><div id="roomItems"></div>
 <div id="rotation"><button id="quarter">旋转<kbd>R</kbd></button><input id="turn" type="range" min="-180" max="359" aria-label="家具角度"><span id="degrees"></span></div>
 <div id="homeTip"></div><div class="homeRow"><button id="putBack">收回</button><button id="autoPlace">摆放本组</button></div></aside>`
 document.body.append(ui)
 const movement=new Set(),stick=new T.Vector2()
 const life=cabinLife(room,placed,slots,cat,()=>demo,fridgeDoor)
 let walker,walking=false,phase=0,stride=0,nearby=null,petTime=0
 $('roomControls').insertAdjacentHTML('beforeend','<button hidden id="alanChat"></button><button hidden id="crewOrder"></button><button hidden id="factoryMake">制造</button><output id="residentMeals" hidden></output><progress hidden max="1" id="lineProgress" aria-label="生产进度"></progress>')
 $('roomControls').insertAdjacentHTML('beforeend','<section id="lineCard"><div class="row"><b>沙地宽胎 · 2 级</b><small id="lineTotal"></small></div><div id="lineStages"><span>备料</span><span>粉碎</span><span>熔炼</span><span>压胎</span><span>入库</span></div></section>')
 const product=document.createElement('button')
 product.id='showTire';product.hidden=true
 $('roomControls').append(product)
 const finishedIndex=()=>bag.findLastIndex(o=>o.forged&&o.k===1&&o.l===2)
 product.onclick=()=>{
  const i=finishedIndex()
  if(!factoryMode||i<0)return
  toggle();openShop('新胎已入库 · 可预览、安装或合成',i)
 }
 const pad=$('indoorPad'),use=$('roomUse')
 const stop=()=>{movement.clear();stick.set(0,0);pad.firstChild.style.transform=''}
 function cancelDrag(){if(grip)endDrag({pointerId:grip.id,type:'pointercancel'})}
 function mode(on){
  cancelDrag()
  if(walker)life.finish(walker)
  walking=on
  stop()
  if(on){
   if(!walker){
    walker=createScavenger(journey?()=>tripSave.supplies.bag:null)
    room.add(walker.hero)
   }
   const look=readLook()||walker.look
   walker.applyLook(look)
   walker.hero.scale.set(walker.hero.scale.x*.25,.25,.25)
   if(factoryMode){
    walker.hero.scale.multiplyScalar(1.62)
    walker.head.scale.multiplyScalar(1.28)
    walker.parts[5].forEach(pack=>pack.scale.set(1.17,1,1.08))
   }else walker.parts[5].forEach(pack=>pack.scale.setScalar(1))
   walker.hero.position.set(0,.038,1.246)
   walker.hero.rotation.y=PI
   stride=petTime=0
   selected=null
   yaw=0;pitch=factoryMode?.854:.97
   view.target=()=>(crew.joined||fleet.cabins().length)&&!demo?[0,.21,0]:[walker.hero.position.x*.42,.18,walker.hero.position.z*.68]
  }else{
   yaw=-.145;pitch=1.058
   view.target=()=>[0,.22,0]
  }
  nearby=null;use.hidden=true
  if(walker)walker.hero.visible=on
  ui.classList.toggle('roaming',on)
  $('roam').innerHTML=(on?'布置家具':'自由走动')+'<kbd>B</kbd>'
  ui.querySelector('aside').hidden=on
  $('roomControls').hidden=!on
  render();frame()
  if(factoryMode){
   if(!workshopEnv)workshopEnv=workshopReflections()
   showcase.environment=workshopEnv
   platform.visible=false
   ui.classList.add('factory')
   walker.hero.position.set(-.051,.038,1.19)
   walker.hero.rotation.y=2.53
   floorShop.room.add(walker.hero);room.visible=false;floorShop.room.visible=true
   $('roam').hidden=true;$('homeTitle').textContent='工厂车厢'
   $('lifeNote').hidden=$('nextUse').hidden=true
   ui.querySelector('#roomControls output').textContent='WASD 移动 · F 操作设备'
  }
 }
 let berth,bedMoved=false
 const clock=journeyClock({room,showcase,fill,lamp,windowLight,life,stop})
 let catSleep=0
 const repairs=journey?(journey.market.repairs=deviceWorkshop(floorShop.room)):null
 const crew=floorShop.crew
 const routine=cabinRoutine(room,layout,life,floorShop)
 const trips=document.createElement('div')
 trips.id='residentTrips';trips.hidden=true;ui.append(trips)
 for(const place of ['主车厢','工厂']){
  const button=document.createElement('button')
  button.onclick=()=>{
   if(!dorm||sleeper.editingNow)return
   toggle();toggle(false,place==='工厂')
   if(opened&&!walking)mode(true)
  }
  trips.append(button)
 }
 function showTrips(visits){
  trips.hidden=!dorm||sleeper.editingNow
  if(trips.hidden)return
  const [main,factory]=trips.children
  for(const [button,place] of [[main,'主车厢'],[factory,'工厂']]){
   const who=visits.find(v=>v.place===place)
   const label=place+(who?' · '+who.name:'')+' ›'
   if(button.textContent!==label)button.textContent=label
   button.hidden=place==='工厂'&&!workshop.attached
  }
 }
 const talk=document.createElement('dialog')
 talk.id='alanTalk'
 talk.innerHTML='<div class="homeRow"><strong>阿岚　·　机械师</strong><button aria-label="关闭">×</button></div><h2></h2><p></p><div id="mealKit"></div><button class="gold" id="mealAction"></button>'
 document.body.append(talk)
 talk.querySelector('button').onclick=()=>talk.close()
 const chat=$('alanChat')
 chat.onclick=()=>{
  if(!walking||factoryMode||demo||!crew.joined||talk.open)return
  stop()
  const s=life.suppliesState,kit=[18,19],missing=kit.find(k=>!owned.has(k))
  const place=kit.some(k=>!layout.has(k))
  const where=missing&&journey.find(missing)
  const reward=Math.min(40,Math.ceil(100-s.energy))
  const action=$('mealAction')
  function show(title,line,label,fn){
   talk.querySelector('h2').textContent=title
   talk.querySelector('p').textContent=line
   action.textContent=label
   action.onclick=()=>{talk.close();if(fn)fn();tripSave.write()}
  }
  $('mealKit').textContent=crew.soup>=2?'':kit.map(k=>types[k]+(layout.has(k)?' ✓':owned.has(k)?' · 待摆放':journey.find(k)?' · '+journey.find(k).s+' 米':' · 外出搜寻')).join('　')
  if(crew.soup===2){
   show('给你留了一碗','趁热喝！我顺手把炉架剩下的边角料收好了，拿去改车吧。','喝汤 · 体力 +'+reward+'，废钢 +2',()=>{
    crew.soup=3;s.energy=Math.min(100,s.energy+40);metal+=2;s.meal=5
   })
  }else if(crew.order)show('我在工厂呢','这批轮胎交给我。收工了咱们再聊！','好，辛苦了')
  else if(crew.soup===3)show('这顿吃得真暖和','以前在修车铺，师傅总说机油味最亲切。现在我觉得，还是咱们车里的汤香。','好啊')
  else if(missing)show('想喝碗热汤','罐头吃腻啦。'+where.name+'可能有'+types[missing]+'，搬回来我给咱俩做顿饭。','标记'+where.name+' · '+where.s+' 米',()=>{
   journey.pinFurniture(missing);toggle()
  })
  else if(place)show('给我腾个灶台吧','把煤气灶和汤锅摆好，锅旁留条能走过去的路。','去布置厨房',()=>{
   active=4;mode(false);$('album').children[4].scrollIntoView({block:'nearest',inline:'center'})
  })
  else if(crew.soup===1&&routine.blocked)show('我够不着锅','麻烦挪一挪家具，给我留条路吧。','调整厨房',()=>{active=4;mode(false)})
  else if(crew.soup===1)show('汤快好啦','我来掌勺，你歇一会儿。','等你开饭')
  else if(!s.food||!s.fuel)show('还缺点补给','需要食材和燃料各一份。往前探索新的路段，每 60 米都有补给。','返回公路',toggle.bind(null,false,false))
  else show('一起喝碗热汤？','我来做两人份。给我一份食材和一份燃料就够了。','开火 · 食材 −1，燃料 −1',()=>{
   s.food--;s.fuel--;crew.soup=1;crew.elapsed=0;crew.routine=0;routine.replan()
  })
  talk.showModal()
 }
 $('crewOrder').onclick=()=>{
  if(!factoryMode)return
  if(!layout.has(9)&&!crew.order){
   if(!berth)return
   if(!owned.has(9))collect(9)
   layout.set(9,berth);rebuild()
  }else if(!crew.joined)crew.joined=true
  else{
   walkOrder=null
   floorShop.assign()
  }
  tripSave.write()
 }
 function interact(){
  if(dorm)return
  if(factoryMode){
   if(crew.order||floorShop.busy()||walkOrder)return
   if(floorShop.batch.step>=9||use.hidden)return
   walkOrder={...floorShop.waypoint(),time:0}
   return
  }
  if(nearby===6&&cat.visible&&!life.active){petTime=1.45;return}
  petTime=0
  if(!demo&&!life.active&&nearby!=null&&(nearby===routine.occupied||crew.soup===1&&[18,19].includes(nearby)))return
  life.use(walker)
 }
 function indoorWalk(dt){
  const h=walker.hero,p=h.position,old=p.clone()
  const dir=new T.Vector2(+movement.has('d')-movement.has('a'),+movement.has('s')-movement.has('w')).add(stick).clampLength(0,1)
  let operatePose=0,progress=0
  if(factoryMode&&walkOrder){
   if(dir.lengthSq())walkOrder=null
   else{
    dir.set(walkOrder.x-p.x,Math.abs(p.x)>.227?0:walkOrder.z-p.z)
    if(dir.length()<.035||walkOrder.time){
     dir.set(0,0)
     walkOrder.time+=dt
     const a=Math.sign(walkOrder.x)*PI/2-h.rotation.y
     h.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-16*dt))
     progress=Math.min(1,walkOrder.time/.82)
     operatePose=sin(PI*progress)
     if(progress===1){progress=0;walkOrder=null;floorShop.act(life.suppliesState,h)}
    }
    else dir.normalize()
   }
  }
  if(!dorm&&!factoryMode&&life.animate(walker,dt,elapsed,dir.lengthSq()>.01))return
  const collision=(x,z)=>{
   if(Math.abs(x)>.858||Math.abs(z)>1.297)return true
   if(dorm)return sleeper.blocked(x,z)
   if(visitor?.blocked(x,z,p))return true
   if(factoryMode)return floorShop.blocked(x,z,p)
   for(const [k,p] of slots()){
    if(k===11||k===19&&potMounted()||k===3&&!fridgeAboard())continue
    const u=x-p.x,v=z-p.z
    const dx=Math.max(0,Math.abs(u*cos(p.a)-v*sin(p.a))-p.w)
    const dz=Math.max(0,Math.abs(u*sin(p.a)+v*cos(p.a))-p.d)
    if(dx*dx+dz*dz<.104**2)return p
   }
   return false
  }
  const steps=Math.max(1,Math.ceil(dt/.015))
  for(let i=0;i<steps;i++){
   const dx=dir.x*.783*dt/steps,dz=dir.y*.783*dt/steps
   const obstacle=collision(p.x+dx,p.z+dz)
   if(!obstacle){p.x+=dx;p.z+=dz;continue}
   // Slide along the local edge of angled furniture instead of a world axis.
   const a=obstacle===true?0:obstacle.a
   for(const angle of [a,a+PI/2]){
    const x=cos(angle),z=-sin(angle),amount=x*dx+z*dz
    if(!collision(p.x+x*amount,p.z+z*amount)){
     p.x+=x*amount;p.z+=z*amount
    }
   }
  }
  const moved=p.distanceTo(old)
  if(moved>.0001){
   petTime=0
   const a=Math.atan2(p.x-old.x,p.z-old.z)-h.rotation.y
   h.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-20*dt))
  }
  phase+=moved*PI/.151
  stride+=((moved>.0001?1:0)-stride)*(1-Math.exp(-21*dt))
  let loaded=false
  if(factoryMode){
   if(walkOrder&&!walkOrder.time&&moved<.00001&&dt>0)walkOrder=null
   product.hidden=!!floorShop.batch.step||finishedIndex()<0
   if(!product.hidden)setHudText('showTire','查看成品 ↗')
   floorShop.prompt(h,life.suppliesState)
   floorShop.crewPrompt(layout.has(9),berth,life.suppliesState)
   if(walkOrder){use.hidden=true;setHudText('vitals',walkOrder.time?floorShop.label()+'…':'正在前往设备 · 推摇杆取消')}
   loaded=floorShop.animate(elapsed)
  }else if(!dorm){
   life.updateTargets(p,h.rotation.y)
   nearby=life.target
   if(!demo&&!life.active&&nearby!=null&&(nearby===routine.occupied||crew.soup===1&&[18,19].includes(nearby)))setHudText('roomUse','阿岚正在使用')
  }
  petTime=Math.max(0,petTime-dt)
  const pet=Math.min(1,petTime*4,(1.45-petTime)*4)
  if(pet>0)h.rotation.y=Math.atan2(cat.position.x-p.x,cat.position.z-p.z)
  walker.animate({phase,stride,pace:stride*3.2,clock:elapsed,load:loaded?1:0,bend:pet+operatePose*.42,reach:pet+operatePose,stroke:(pet+operatePose)*sin(elapsed*14),raise:0,stepOff:0,working:true,focus:operatePose,haul:+loaded,...(progress?floorShop.jobPose(progress,loaded):{})})
  if(factoryMode){
   walker.head.rotation.x-=.18*(1-operatePose)
   floorShop.gripCargo(walker,progress,dt)
  }
 }
 function enterDorm(info){
  if(!sleeper)sleeper=sleeperInterior(showcase,inside,overlaps,radius)
  dorm=info
  sleeper.enter(info)
  room.visible=false;stop()
  const h=walker.hero
  showcase.add(h);h.position.set(.323,.038,1.24);h.rotation.set(0,PI,0)
  $('visitDorm').hidden=false;$('visitDorm').textContent='布置'
  ui.classList.add('sleeper')
  $('homeTitle').textContent=info.name
  $('roam').textContent=fleet.cabins().length>info.index+1?'下一节':'回主车厢'
  $('lifeNote').hidden=$('nextUse').hidden=use.hidden=chat.hidden=true
  view.target=()=>[0,.18,0];yaw=0;pitch=.89
  showTrips(residentShifts(clock.minutes,fleet.cabins()).visits)
  sleeper.tick(0,clock.minutes);frame();dirty=true
 }
 $('visitDorm').onclick=()=>{
  if(dorm){
   const on=!sleeper.editingNow
   stop();sleeper.editing(on);walker.hero.visible=!on
   $('roomControls').hidden=on;$('roam').hidden=on
   $('visitDorm').textContent=on?'完成':'布置'
   ui.classList.toggle('arranging',on)
   if(!on)walker.hero.position.set(.323,.038,1.24)
   frame();dirty=true;return
  }
  const info=fleet.cabins()[0]
  if(!info||dorm||demo||grip)return
  if(factoryMode){toggle();visit(info);return}
  if(!walking)mode(true)
  else life.finish(walker)
  enterDorm(info)
 }
 function visit(info){
  if(opened)return
  toggle()
  if(!opened)return
  if(!walking)mode(true)
  enterDorm(info)
 }
 $('roam').onclick=()=>{
  if(!dorm)return mode(!walking)
  const next=fleet.cabins()[dorm.index+1]
  if(next)return enterDorm(next)
  toggle();toggle()
 }
 use.onclick=interact
 function steer(e){
  const rect=pad.getBoundingClientRect()
  stick.set(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2).multiplyScalar(1/34).clampLength(0,1)
  pad.firstChild.style.transform='translate('+stick.x*31+'px,'+stick.y*31+'px)'
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
 pad.onlostpointercapture=stop
 addEventListener('blur',stop)
 addEventListener('keyup',e=>movement.delete(key(e)))
 function render(){
  $('visitDorm').hidden=demo||!!dorm||!fleet.cabins().length
  if(!walking&&!factoryMode)routine.replan()
  rebuild()
  $('homeTitle').textContent=demo?'样板间 · 不消耗物资':'生活车厢'
  $('roomTotal').textContent=demo?'试摆全部 30 件':'已找到 '+owned.size+' / 30'
  $('sample').textContent=demo?'我的车厢':'试住样板间'
  $('album').replaceChildren()
  roomSets.forEach(([name],i)=>{
   const btn=document.createElement('button')
   btn.textContent=(complete(i)?'✓ ':'')+name
   btn.classList.toggle('chosen',i===active)
   btn.onclick=()=>{active=i;selected=null;render()}
   $('album').append(btn)
  })
  $('wish').textContent=life.hints[active]||(complete(active)?(demo||wagon.visible?'已生效 · ':'挂车后 · '):'摆齐三件 · ')+roomSets[active][1]
  $('roomItems').replaceChildren()
  for(const k of trayItems()){
   const btn=document.createElement('button')
   btn.disabled=!collected(k)
   const drop=roadside.find(o=>o.k===k)
   const meter=drop?Math.round(drop.s):300*Math.floor(travel/300)+dropDistance(furnishedRoute.indexOf(k-6))
   const status=k===3&&!collected(k)?'先装车载冰箱':k===19&&potMounted()?'已装在灶上':placed.has(k)?'已摆放':collected(k)?'可摆放':journey?(journey.find(k)?journey.find(k).s+' m':'外出搜寻'):cottageKeys.has(k)&&travel<300?'起点民宅':(meter<travel-45?meter+300:meter)+' m'
   btn.innerHTML='<img alt="" src="'+partIcon(k)+'">'+(!demo&&journey?.wanted(k)?'★ ':'')+types[k]+'<small>'+status+'</small>'
   btn.classList.toggle('chosen',selected===k)
   if(!btn.disabled)btn.onpointerdown=e=>begin(e,k)
   btn.onclick=()=>{selected=selected===k?null:k;render()}
   $('roomItems').append(btn)
  }
  angle=slots().get(selected)?.a??0
  $('rotation').hidden=selected==null||selected===19&&potMounted()
  $('turn').value=Math.round(angle*180/PI);$('degrees').textContent=$('turn').value+'°'
  $('homeTip').textContent=controlHint(selected!=null?'拖动「'+types[selected]+'」或点地板放置，滑动调角度。':!demo&&!owned.size?(journey?'按 M 查看地点，Q 下车进屋，F 搬家具回车。':'开车靠近物资，按 F 吊回。家具单独收纳。'):'直接拖动家具，或选中后点地板。按 R 旋转。')
  $('putBack').disabled=!placed.has(selected)||selected===19&&potMounted()
  $('autoPlace').disabled=!trayItems().some(k=>collected(k)&&!placed.has(k))
  dirty=true
 }
 let grip=null,angle=0
 function outline(p,invalid=false){
  lines.visible=opened&&!walking&&!!p
  if(!lines.visible)return
  marker.color.setHex(invalid?0xff4f3f:0xffd273)
  lines.position.set(p.x,.012,p.z);lines.rotation.y=p.a
  lines.scale.set((p.w+.015)/.304,1,(p.d+.015)/.328)
 }
 function rotate(deg){
  if(selected==null||walking||selected===19&&potMounted())return
  const a=deg*PI/180
  const p=slots().get(selected)
  if(p){
   const q={...p,a},reason=conflict(selected,q)
   if(reason){$('homeTip').textContent=reason+'，请先挪开再旋转';$('turn').value=Math.round(p.a*180/PI);return}
   if(!demo&&p.a!==a){
    journey?.missions.mark('arrange')
    journey?.missions.mark('rotateFurniture')
   }
   slots().set(selected,q)
   rebuild()
  }
  $('homeTip').textContent='拖动「'+types[selected]+'」或点地板放置，滑动调角度。'
  angle=a;$('turn').value=deg;$('degrees').textContent=deg+'°'
 }
 $('turn').oninput=e=>rotate(+e.target.value)
 function quarter(){rotate((Math.round(angle*180/PI)+450)%360)}
 $('quarter').onclick=quarter
 $('putBack').onclick=()=>{if(selected===19&&potMounted())return;slots().delete(selected);selected=null;render()}
 $('autoPlace').onclick=()=>{
  const list=new Map(slots())
  for(const k of trayItems()){
   if(!collected(k)||list.has(k))continue
   const q=k===19&&list.has(18)?list.get(18):findSpace(k,list)
   if(!q){$('homeTip').textContent='空间不足，请先移动或收回几件家具';return}
   list.set(k,q)
  }
  if(!demo&&list.size>slots().size)journey?.missions.mark('arrange')
  list.forEach((p,k)=>slots().set(k,p))
  selected=null;render()
 }
 $('sample').onclick=()=>{cancelDrag();demo=!demo;active=0;selected=null;render()}
 function frame(){
  if(!opened)return
  const w=innerWidth,h=innerHeight
  if(factoryMode){
   cam.clearViewOffset()
   view.frame=()=>Math.max(6.34,4.34/cam.aspect,h>w?4.95*h/Math.max(250,h-253):0)
   view.target=()=>[0,.26,0]
   dirty=true;return
  }
  if(dorm){cam.clearViewOffset();view.frame=()=>Math.max(sleeper.editingNow?7.21:6.48,3.84/cam.aspect);return}
  if(walking){
   cam.clearViewOffset()
   const shared=fleet.cabins().length&&!demo
   view.frame=()=>shared?Math.max(6.48,3.84/cam.aspect):Math.max(crew.joined&&!demo?5.96:3.54,2.68/cam.aspect)
   return
  }
  const panel=ui.querySelector('aside').getBoundingClientRect()
  const bottomSheet=panel.width>=w-1
  const visibleW=bottomSheet?w:panel.left,visibleH=bottomSheet?panel.top:h
  cam.setViewOffset(w,h,(w-visibleW)/2,(h-visibleH)/2-24,w,h)
  view.frame=()=>Math.max(4.1*h/visibleW,(touchUI.matches?6.38:5.82)*h/Math.max(100,visibleH-58))
  dirty=true
 }
 function toggle(trial=false,factory=false){
  if(opened){
   trips.hidden=true;visitor?.hide();mealVisitors.forEach(a=>a.hide())
   chat.hidden=true;cancelDrag()
   if(dorm){
    sleeper.exit();$('roam').hidden=false;$('visitDorm').textContent='宿舍'
    ui.classList.remove('arranging');dorm=null;room.visible=true;room.add(walker.hero)
    ui.classList.remove('sleeper');$('vitals').textContent=''
   }
   if(factoryMode){
    showcase.environment=scene.environment
    walker.soil(0)
    platform.visible=true
    ui.classList.remove('factory');product.hidden=true;factoryMode=false;walkOrder=null;$('crewOrder').hidden=true;$('lineProgress').hidden=true;floorShop.room.visible=false;room.visible=true;room.add(walker.hero)
    $('roam').hidden=false;$('lifeNote').hidden=true
    ui.querySelector('#roomControls output').textContent='WASD / 方向键移动　·　B 布置'
   }
   if(walking)mode(false)
   opened=demo=false;ui.hidden=true;$('hud').hidden=false
   ;[yaw,pitch,zoom,view.frame,view.target]=previous
   cam.clearViewOffset();view.stage=null;wagon.add(room);room.position.set(0,1.85,0)
   shell.visible=true;selected=null;rebuild();dirty=true;return
  }
  if(!trial&&!(factory?workshop.attached:wagon.visible))return
  if(job||(expedition.active&&!(factory?expedition.atFactory:expedition.canArrange))||modal())return
  v=side=0;run=false;keys.clear();clearPressed()
  window.marketRaid?.field.recall()
  previous=[yaw,pitch,zoom,view.frame,view.target]
  demo=trial;opened=true;ui.hidden=false;$('hud').hidden=true
  showcase.add(room);room.position.set(0,0,0);shell.visible=false
  view.stage=showcase;view.target=()=>[0,.22,0]
  yaw=-.145;pitch=1.058;zoom=1
  render();frame()
  if(!factory&&!trial&&(crew.joined||fleet.cabins().some(c=>c.people.length)))mode(true)
  if(factory){berth=layout.has(9)?null:findSpace(9,layout);factoryMode=true;mode(true)}
 }
 $('factoryMake').onclick=()=>factoryGear.open(true)
 $('factoryBtn').onclick=()=>{if(workshop.attached&&!opened)toggle(false,true)}
 addEventListener('resize',frame)
 $('houseBtn').onclick=()=>toggle()
 $('leaveRoom').onclick=()=>toggle()
 addEventListener('keydown',e=>{
  if(location.hash==='#preview')return
  if(talk.open||clock.open||$('devicePanel')?.open||$('cookbook')?.open){e.stopImmediatePropagation();return}
  const k=key(e)
  if(k==='g'&&workshop.attached&&!e.repeat&&(!expedition.active||expedition.atFactory)&&(!opened||factoryMode)){
   toggle(false,true);e.stopImmediatePropagation();return
  }
  if(opened){
   if(grip){e.stopImmediatePropagation();return}
   if(!dorm&&!e.repeat&&k==='r')quarter()
   if(!factoryMode&&!e.repeat&&k==='b')dorm?$('visitDorm').click():mode(!walking)
   if(walking&&['w','a','s','d'].includes(k)){e.preventDefault();movement.add(k)}
   if(!dorm&&!factoryMode&&walking&&k==='t'&&!e.repeat)life.cycle()
   if(walking&&k==='f'&&!e.repeat)interact()
  }
  if(opened||k==='h'){
   if(!e.repeat&&(k==='h'||opened&&k==='escape'))toggle()
   if(opened||k==='h')e.stopImmediatePropagation()
  }
 },true)
 const ray=new T.Raycaster(),floorPlane=new T.Plane(new T.Vector3(0,1,0),-.038)
 function point(e){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  return ray.ray.intersectPlane(floorPlane,new T.Vector3())
 }
 function begin(e,fromTray=null){
  if(!opened)return
  e.stopImmediatePropagation()
  if(dorm&&sleeper.editingNow)return sleeper.begin(e,ray,point(e))
  if(walking&&!chat.hidden&&!crew.order){
   point(e)
   if(ray.intersectObject(floorShop.resident().hero,true).length)chat.click()
  }
  if(walking||grip||e.button!==0)return
  const p=point(e)
  if(!p)return
  let target=fromTray
  if(target==null){
   const targets=[...placed.values()]
   if(cat.visible)targets.push(cat)
   let hit=ray.intersectObjects(targets,true)[0]?.object
   while(hit&&hit.userData.key==null)hit=hit.parent
   target=hit?.userData.key
   if(target===11&&selected!=null&&selected!==11)target=null
  }
  const k=target??selected
  if(k===19&&potMounted()){
   selected=18;render();$('homeTip').textContent='汤锅固定在灶上 · 拖动煤气灶可以一起移动'
   return
  }
  if(k==null||!collected(k))return
  const old=slots().get(k),shift=fromTray==null&&target!=null&&old
  grip={k,layout:slots(),id:e.pointerId,x:e.clientX,y:e.clientY,dx:shift?old.x-p.x:0,dz:shift?old.z-p.z:0,
   a:old?.a??(k===selected?angle:0),tray:fromTray!=null,move:false}
  e.currentTarget.setPointerCapture(e.pointerId)
  if(!grip.tray&&target==null)dragItem(e)
 }
 function dragItem(e){
  if(!grip||grip.id!==e.pointerId)return
  const p=point(e)
  if(!p)return
  const g=grip,k=g.k
  g.move=true
  g.pose=footprint(k,p.x+g.dx,p.z+g.dz,g.a)
  g.error=conflict(k,g.pose)
  let m=placed.get(k)
  if(!m){
   if(!g.preview){g.preview=cabinModel(k);room.add(g.preview);g.preview.scale.setScalar(scale)}
   m=g.preview
  }
  setPose(m,k,g.pose)
  outline(g.pose,!!g.error)
  $('homeTip').textContent=g.error||'松开放置「'+types[k]+'」'
 }
 addEventListener('pointermove',e=>{
  if(dorm&&sleeper.editingNow)return sleeper.move(e,point(e))
  if(grip&&grip.id===e.pointerId&&(grip.move||Math.hypot(e.clientX-grip.x,e.clientY-grip.y)>4))dragItem(e)
 })
 function endDrag(e){
  if(dorm&&sleeper.editingNow)return sleeper.end(e)
  if(!grip||grip.id!==e.pointerId)return
  const g=grip
  grip=null;g.preview?.removeFromParent()
  if(!opened||walking||g.layout!==slots()||!collected(g.k))return
  if(g.tray&&!g.move)return
  if(e.type==='pointerup'){
   selected=g.k;active=Math.floor((g.k-6)/3)
   if(g.move&&!g.error){
    slots().set(g.k,g.pose)
    if(!demo)journey?.missions.mark('arrange')
   }
  }
  render()
  if(g.error)$('homeTip').textContent=g.error+'，未移动'
 }
 addEventListener('pointerup',endDrag)
 addEventListener('pointercancel',endDrag)
 addEventListener('blur',()=>{cancelDrag();sleeper?.cancel()})
 cv.addEventListener('pointerdown',e=>begin(e),true)
 cv.addEventListener('wheel',e=>{if(opened)e.stopImmediatePropagation()},true)
 let attached=false
 function tick(dt){
  if(talk.open||clock.open||$('devicePanel')?.open||$('factoryGear')?.open||$('cookbook')?.open)return
  repairs?.tick(dt,factoryMode,opened)
  clock.tick(dt,opened,factoryMode,demo)
  if(journey&&!demo){
   const wasted=life.ageFood(clock.minutes)
   if(wasted){say(wasted+' 份食物变质 · 已清理',3);tripSave.write(true)}
   const growth=fleet.grow(clock.minutes)
   if(wagon.visible&&has(2)){
    gardenGrowth+=growth
    const harvested=Math.floor(gardenGrowth/120)
    if(harvested){
     gardenGrowth%=120;livingRoom.addIngredient('veg',harvested)
     say('车厢菜园收获 · 蔬菜 +'+harvested)
    }
   }
   if(wagon.visible&&journey.perk(3)){
    recycling+=growth
    const batches=Math.floor(recycling/60)
    if(batches){recycling%=60;metal+=batches*2;say('回收工坊 · 废钢 +'+batches*2)}
   }
   fleet.rest(clock.minutes);fleet.recover(dt,window.marketRaid?.field.away);fleet.prepareMeals(dt,clock.minutes,window.marketRaid?.field.away);fleet.mealTick(clock.minutes,window.marketRaid?.field.away)}
  const hour=clock.hour(),asleep=hour>=22||hour<6
  room.rotation.z=opened?0:sin(elapsed*4.3)*Math.min(.012,Math.abs(v)*.0012)
  chat.hidden=!!dorm||!(opened&&walking&&!factoryMode&&!demo&&crew.joined)
  if(!chat.hidden)setHudText('alanChat',crew.soup===2?'开饭了！':crew.order?'联系阿岚':crew.soup===1?'看看汤锅':crew.soup===3?'聊聊天':'阿岚的心愿')
  $('factoryMake').hidden=!journey||!factoryMode
  const visits=fleet.extra?residentShifts(clock.minutes,fleet.cabins()).visits:[]
  showTrips(visits)
  $('residentMeals').hidden=!journey||demo||!opened||!fleet.population
  if(!$('residentMeals').hidden)setHudText('residentMeals',fleet.mealSummary(clock.minutes)+' · '+fleet.chefStatus())
  const mealAlert=fleet.chefAlert()
  mealRoad.hidden=!journey||demo||opened||(!mealAlert&&!fleet.atMeal(clock.minutes))
  if(!mealRoad.hidden)setHudText('mealRoad',mealAlert||fleet.mealSummary(clock.minutes))
  const visitors=opened&&walking&&!dorm&&!demo?visits.filter(v=>v.place===(factoryMode?'工厂':'主车厢')):[]
  const guest=visitors[0]
  if(guest){
   visitor??=visitingResident()
   visitor.show(guest,factoryMode,factoryMode?floorShop.room:room,layout,routine.route,routine.occupied,life.using)
  }else visitor?.hide()
  for(let i=0;i<2;i++){
   const diner=visitors[i+1]
   if(!diner?.meal){mealVisitors[i]?.hide();continue}
   mealVisitors[i]??=visitingResident()
   mealVisitors[i].show(diner,false,room,layout,routine.route,routine.occupied,life.using)
  }
  if(workshop.attached){
   floorShop.advance(dt,visits.find(v=>v.place==='工厂'&&v.working)?.boost||0)
   floorShop.crewTick(dt,layout.has(9),life.suppliesState)
   routine.tick(dt,demo,hour)
   if(!dorm&&opened&&walking&&!factoryMode&&!demo&&crew.joined)setHudText('homeTitle','阿岚 · '+(crew.order?'工厂值班':routine.activity))
   const step=floorShop.batch.step
   setHudText('factoryBtn',floorShop.recent?'宽胎已入库':floorShop.busy()?'工厂 '+floorShop.seconds()+'s':step>=9?'工厂 · 入库':crew.order?'阿岚 · 作业':step?'工厂 · 待办':crew.joined?'工厂':'工厂 · 招募')
  }
  if(attached!==wagon.visible){
   attached=wagon.visible;rebuild()
   if(attached&&complete(0))say('生活车厢已解锁 · 橘猫入住了！',4)
  }
  if(!opened){
   $('houseBtn').hidden=!wagon.visible
   $('houseBtn').disabled=!!job||(expedition.active&&!expedition.canArrange)
   life.road()
   if(travel>furthest){
    life.gainDistance(travel-furthest)
    if(Math.floor(travel/60)>Math.floor(furthest/60))life.supplies((journey&&levels[3]>=2?2:1)+fridgeBonus()+(fork?.benefit()==='farm'?1:0))
    furthest=travel
   }
   if(attached&&!journey&&!docking&&!expedition.active&&!job&&!expedition.ready&&life.state().signal==null){
    const missing=[6,7,8].find(k=>!owned.has(k))
    if(near?.k>=6)setHudText('goal',roomSets[Math.floor((near.k-6)/3)][0]+' · F 收取，H 布置')
    else if(!missing&&!complete(0)&&travel<51)setHudText('goal','物资齐了 · H 摆好猫咪的家')
    else if(owned.size&&missing&&travel<28){
     const found=roadside.find(o=>o.k===missing)
     if(found)setHudText('goal','领养橘猫 · '+found.s+' 米处找'+types[missing])
    }else if(complete(0)&&!attached&&travel<64)setHudText('goal','猫窝已备好 · 64 米对接拖车')
   }
   if(!attached)return
  }
  elapsed+=dt
  const t=elapsed
  if(dorm){if(sleeper.editingNow){dirty=true;return} sleeper.tick(dt,clock.minutes);indoorWalk(dt);dirty=true;return}
  if(factoryMode){indoorWalk(dt);dirty=true;return}
  const cooking=!demo&&crew.soup===1&&routine.occupied===19
  life.update(dt,walking,cooking)
  if(walking)indoorWalk(dt)
  if(cat.visible){cat.scale.y=scale*(1+.045*sin(t*3)+(petTime>0?.16:0));cat.rotation.y=.16*sin(t*.7)+(petTime>0?.27*sin(t*8):0)}
  life.catAt(t)
  if(cat.visible&&!demo&&!life.active){
   const pillow=slots().get(9),nest=slots().get(6)
   catSleep=clamp(catSleep+(asleep&&pillow?1:-1)*dt*.75,0,1)
   const u=pillow?smooth(catSleep):0
   cat.position.set(nest.x+(pillow?pillow.x+.43*sin(pillow.a)-nest.x:0)*u,.059+.06*sin(u*PI),nest.z+(pillow?pillow.z+.43*cos(pillow.a)-nest.z:0)*u)
   cat.scale.setScalar(scale-.19*u)
  }
  const state=life.state(),hot=state.fire>0||cooking
  if(placed.has(10))light.intensity=state.lamp?.68+.03*sin(t*3):0
  stove.intensity=hot?.45+.05*sin(9*t):0
  if(hot&&placed.has(18))stove.position.copy(placed.get(18).position).y=.286
  const steaming=placed.has(19)&&(hot||state.meal>0)
  effects.visible=steaming||complete(9)
  if(effects.visible)steam.forEach((m,i)=>{
   const p=placed.get(steaming?19:35).position,u=(t*.59+i/5)%1
   m.position.set(p.x+.036*sin(i+u*4),p.y+.165+u*.321,p.z)
   m.material.opacity=.59*(1-u);m.scale.setScalar(.022+.037*u)
  })
  if(demo||attached){
   if(complete(2))placed.get(12).scale.y=scale*(.84+.38*gardenGrowth/120)
   if(complete(5)){placed.get(22).rotation.y=t*3.4;placed.get(23).scale.z=scale*(1+.09*sin(t*14))}
   if(complete(7)){
    const fan=placed.get(27)
    fan.rotation.y=slots().get(27).a+.61*sin(t*1.83)
    fan.getObjectByName('rotor').rotation.z=t*9
   }
   if(complete(8)){placed.get(32).rotation.y=slots().get(32).a+t*.58;flash.intensity=t%6<.17?.36:0}
  }
  if(opened)dirty=true
 }
 function collect(k){
  if(!owned.has(k))life.refill(k)
  owned.add(k);active=Math.floor((k-6)/3);selected=k
  $('houseBtn').innerHTML='<span>生活</span>车厢 '+owned.size+' <kbd>H</kbd>'
  say(types[k]+(wagon.visible?'已收纳 · 进车厢布置':'已入库 · 64 米接生活车厢'),3.5)
 }
 if(location.search==='?life'){
  for(const k of [12,13,14])sampleLayout.delete(k)
  for(const [k,x,z,a] of [[18,.654,-1.179,0],[19,.712,-.799,0],[20,.681,-.467,0]]){
   const q=footprint(k,x,z,a)
   sampleLayout.set(k,conflict(k,q,sampleLayout)?findSpace(k,sampleLayout):q)
  }
  toggle(true);mode(true)
 }
 if(location.search==='?cabin'||location.search==='?walk')toggle(true)
 if(location.search==='?walk')mode(true)
 function snapshot(){
  return {bedMoved,minutes:clock.minutes,crew:{...crew},production:{...floorShop.batch},owned:[...owned],layout:[...layout].map(([k,{x,z,a}])=>[k,x,z,a]),gardenGrowth,recycling,furthest,life:life.suppliesState}
 }
 function restore(s){
  bedMoved=!!s.bedMoved
  for(const k of s.owned)owned.add(k)
  for(const [k,x,z,a] of s.layout)if(k===3||owned.has(k))layout.set(k,footprint(k,x,z,a))
  gardenGrowth=s.gardenGrowth||0;recycling=s.recycling||0;furthest=s.furthest;attached=wagon.visible
  Object.assign(life.suppliesState,s.life)
  clock.restore(s.minutes)
  if(s.crew)Object.assign(crew,s.crew)
  routine.replan()
  if(s.production)Object.assign(floorShop.batch,s.production)
  if(owned.size)$('houseBtn').innerHTML='<span>生活</span>车厢 '+owned.size+' <kbd>H</kbd>'
  rebuild()
 }
 return {visit,get kitchenReady(){return layout.has(19)},get kitchenInUse(){return [18,19].includes(life.using)||crew.soup===1},planResidentMeal:n=>life.planResidentMeal(n,layout.has(18)),finishResidentMeal:dish=>life.finishDish(dish),previewKitchen(){if(walking&&!life.active&&layout.has(19))life.menus(walker,layout.get(19))},addIngredient(k,n){life.addIngredient(k,n,clock.minutes)},takeIngredient(k,n){return life.takeIngredient(k,n,clock.minutes)},serveMeal(){return life.serveMeal(clock.minutes)},availableMeals(until=0){return life.availableMeals(clock.minutes,until)},previewFoodTime(minutes){
  if(!journey?.productionTrial)return
  clock.restore(clock.minutes+minutes)
  life.ageFood(clock.minutes)
  if(walking&&layout.has(19))life.menus(walker,layout.get(19))
 },deliveredBlock:()=>floorShop.deliveredBlock(life.suppliesState),pressDelivered:()=>floorShop.pressDelivered(life.suppliesState),get storedBed(){return owned.has(9)&&!layout.has(9)&&!crew.joined},takeStoredBed(){
   if(!this.storedBed)return false
   owned.delete(9);bedMoved=true;return true
  },storedFurniture:()=>[...owned].filter(k=>!wagon.visible||!layout.has(k)),
  storageBonus:()=>wagon.visible?Number(layout.has(17))+2*Number(layout.has(26)):0,
  crew,get minutes(){return clock.minutes},get hour(){return clock.hour()},supplies:life.suppliesState,fridgeCapacity:life.fridgeCapacity,batch:floorShop.batch,eat(n){const s=life.suppliesState,gain=Math.min(100-s.energy,n);s.energy+=gain;return gain},addFood(n){life.suppliesState.food+=n},previewFarmDay(){if(journey?.productionTrial){clock.restore(clock.minutes+1440);fleet.grow(clock.minutes)}},previewClock:clock.preview,snapshot,restore,tick,collect,owns:k=>owned.has(k)||(k===9&&bedMoved),placed:k=>wagon.visible&&layout.has(k),has,get open(){return opened}}
})()

if(journey){journey.init();tripSave.init()}

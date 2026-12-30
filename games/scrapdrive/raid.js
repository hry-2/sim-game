// Standalone encounter. Coordinates are relative to the market entrance.
if(journey&&tripSave.outing&&tripSave.convoy)window.marketRaid=(()=>{
 travel=352;pos=1.4;autoCollect=false
 offset.value=travel
 verge.position.z=(travel+20)%60-20
 nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
 journey.update(0);updateWorld(0);expedition.tick(0)
 const shop=journey.market.cottage,data=shop.site.state,root=group(scene)
 const road=makeRaidRoad()
 travel=road.stops[0].s-18;offset.value=travel
 verge.position.z=(travel+20)%60-20
 nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
 function align(){root.position.set(5.72-pos,0,travel-road.market.s+1.45)}
 align();journey.update(0);updateWorld(0);expedition.tick(0)
 let aboard=false,guard=0,bonus=0,tempo=1
 const earned=new Set()
 const node=id=>shop.nodes.find(n=>n.id===id)
 const fridge=node('fridge'),actor=expedition.actor
 const crowd=[],sphere=new T.SphereGeometry(1,12,9)
 const redEye=new T.MeshBasicMaterial({color:0xff4328})
 const trade=createRaidTrade()
 let started=false,hp=100,hull=trade.state.hull,kills=0,loaded=false,alarm=false,ended=false,clock=0
 let swing=0,weapon,immune=0,hit=false,target,entering=false,note='',notice=0
 document.title='废土车队 · 外出搜刮'
 const css=document.createElement('style')
 css.textContent=`
 #hud :is(#destination,#missionBtn,#mapBtn,#garage,#turbo,#auto,#houseBtn,#factoryBtn,#resetCam,#salvageMark,#homeGuide,#dayDial,#focus,#tripStats,#hint,#goal,#load,#metal,#dist,#gear,#speed,#progress),body :is(#dayDial,#deviceEntry,#packBtn){display:none!important}
 #hud>header,#hud .dial,#hud #packButton{display:none!important}
 #hud #exitTruck,#hud #parkCart{position:fixed;left:auto;top:auto;right:18px;bottom:max(42px,env(safe-area-inset-bottom));min-width:100px;min-height:52px;pointer-events:auto;font-size:15px}
 #hud #parkCart{bottom:calc(112px + env(safe-area-inset-bottom));background:#953d29}
 #hud.walking #exitTruck{bottom:calc(112px + env(safe-area-inset-bottom))}
 #raidPanel{position:fixed;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));width:min(360px,92vw);padding:10px 14px;box-sizing:border-box;color:#ffe8bb;background:linear-gradient(145deg,#243f3bf5,#112828ed);border:1px solid #d2a85e;border-radius:12px;box-shadow:0 3px 0 #1118;pointer-events:none;z-index:21;font:bold 14px/1.5 system-ui}
 #raidPanel .raidTitle{display:flex;justify-content:space-between;color:#ffce77}
 #raidPanel small{color:#afe3ce;font-size:12px}
 #raidPanel meter{height:12px;width:23%;margin:0 5px}
 #raidPanel .hurt{color:#ff977f}
 #raidEnd{background:#18332f;color:#ffe7b4;border:2px solid #dbaa5e;border-radius:16px;padding:24px;text-align:center}
 #raidEnd::backdrop{background:#081a1dc9}
 #raidEnd button{background:#f8bc55;color:#182926;border:none;padding:12px 28px;border-radius:8px;font-weight:900}
 #raidFlash{position:fixed;inset:0;box-shadow:inset 0 0 60px #ff3415;z-index:19;pointer-events:none}
 @media(orientation:landscape) and (max-height:540px){#raidPanel{left:12px;transform:none;width:255px;font-size:12px;padding:7px 10px}#raidPanel small{font-size:11px}}
 `
 $('hud').append($('exitTruck'))
 document.head.append(css)
 document.body.insertAdjacentHTML('beforeend','<section id="raidPanel"><div class="raidTitle"><b>荒野商路</b><span id="raidCount"></span></div><div>生命 <meter id="lifeBar" max="100" low="35" optimum="100"></meter><b id="lifeVal"></b>　车况 <meter id="carBar" max="100" low="35" optimum="100"></meter><b id="carVal"></b></div><small id="raidTip"></small></section><div id="raidFlash"></div><dialog id="raidEnd"><h2></h2><p></p><button>再试一次</button></dialog>')
 const end=$('raidEnd')
 end.oncancel=e=>e.preventDefault()
 end.querySelector('button').onclick=()=>{end.close();trade.show(loot)}
 function finish(win,withFridge=aboard){
  if(ended)return
  trade.settle(loot,win,withFridge,hull)
  if(rumble)rumble.gain.setTargetAtTime(0,audio.currentTime,.04)
  ended=true;v=0;run=false;expedition.stopInput()
  end.querySelector('h2').textContent=win?'成功撤离':hp<=0?'被尸群围住了':'车辆抛锚'
  end.querySelector('p').textContent='击倒 '+kills+' 只 · 生命 '+hp+' · 车况 '+hull
  end.querySelector('p').insertAdjacentHTML('afterend',loot.results(win,withFridge))
  end.querySelector('button').textContent='去交易站'
  end.showModal()
 }
 function tell(text){note=text;notice=2}
 // Keep worn metal on the truck, not on skin or cloth.
 const fabric=new Map()
 function dress(part){
  if(!part.isMesh||!part.material.map||part.material.transparent)return
  const old=part.material
  if(!fabric.has(old))fabric.set(old,new T.MeshStandardMaterial({color:old.color,roughness:.81}))
  part.material=fabric.get(old)
 }
 const biteRange=1.61,biteAngle=Math.acos(.67)
 const fan=new T.RingGeometry(.18,biteRange,24,1,-PI/2-biteAngle,biteAngle*2)
 const rim=new T.RingGeometry(biteRange-.055,biteRange,24,1,-PI/2-biteAngle,biteAngle*2)
 function spawn(x,z,color){
  const g=group(root,x,0,z),pivot=group(g,0,.83,0),hips=group(pivot,0,-.83,0)
  const body=group(hips,0,.84,0),head=group(body,0,.585,.126)
  const skin=0x91aa76,hair=0x37433d,denim=0x28434b,sole=0x302923
  const oval=(p,x,y,z,w,h,d,c)=>mesh(p,sphere,x,y,z,w,h,d,c)
  const feet=[],arms=[],knees=[],elbows=[]
  const clerk=color===0xad4629||color===0xb34b30
  const shade=add(g,new T.Mesh(new T.PlaneGeometry(1.52,1.22),contactMat),0,.063,0)
  shade.rotation.x=-PI/2
  // Shaped polo, apron, half-tucked badge and torn hem.
  const profile=[[.21,-.22],[.278,-.18],[.287,-.08],[.247,.015],[.306,.21],[.333,.294],[.298,.353],[.134,.416]]
  mesh(body,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16),0,0,0,1,1,.78,color)
  cyl(body,0,.39,0,.16,.14,skin)
  cyl(body,0,-.081,0,.287,.074,sole).scale.z=.225
  box(body,0,-.08,.22,.108,.061,.024,brass)
  box(body,0,.126,.21,.374,.322,.052,denim)
  box(body,0,.063,.244,.244,.122,.032,0x42616a)
  box(body,-.072,.219,.247,.183,.094,.025,ivory).rotation.z=-.12
  box(body,-.126,.226,.262,.045,.062,.014,scarlet)
  for(let j=-2;j<=2;j++)box(body,j*.087,-.18,.18,.091,.16+.061*cos(j*4),.054,denim).rotation.z=.12*j
  oval(head,0,.014,-.014,.345,.337,.319,skin)
  oval(head,0,-.142,.078,.268,.189,.236,skin)
  oval(head,0,-.139,.306,.134,.063,.028,0x40252a)
  for(const j of [-2,-1,1])box(head,j*.038,-.111,.332,.033,.048,.023,0xf0dfa7)
  oval(head,0,-.058,.311,.052,.039,.036,0x708658)
  oval(head,0,.154,-.079,.36,.226,.298,hair)
  for(let j=-2;j<=2;j++)oval(head,j*.106,(clerk?.146:.203)-.019*j,.208,.081,clerk?.079:.109,.08,hair).rotation.z=-.56
  if(clerk){
   const cap=group(head,0,.204,-.01)
   cap.rotation.z=-.14
   oval(cap,0,.065,0,.39,.181,.377,color)
   oval(cap,0,.001,.239,.337,.035,.249,0x8f3524)
   cyl(cap,0,.245,0,.036,.024,cream)
   box(cap,0,.096,.343,.188,.083,.022,ivory)
   box(cap,0,.096,.362,.109,.041,.012,0x287c78)
   batchParts(cap)
  }else{
   box(head,.211,.214,.172,.178,.073,.048,ivory).rotation.z=-.46
   for(let j=-1;j<=1;j++)oval(head,.094*j,.345,-.088,.061,.082,.059,hair).rotation.x=-.65
  }
  for(const d of [-1,1]){
   const y=d<0?.036:.012
   oval(head,d*.133,y,.275,.103,.093,.058,0x313730)
   oval(head,d*.133,y,.329,d<0?.051:.039,.045,.024,redEye)
   oval(head,d*.133-.012,y+.016,.351,.011,.011,.008,ivory)
   box(head,d*.137,y+.078,.305,.169,.044,.046,hair).rotation.z=d*.32
   oval(head,d*.338,-.026,0,.06,.081,.066,skin)
   for(let i=0;i<3;i++)oval(head,d*(.17+i*.022),-.074+.015*(i%2),.267-i*.016,.013,.012,.012,0x5d7450)
   box(body,d*.153,.31,.167,.063,.189,.052,denim).rotation.x=-.6
   cyl(body,d*.151,.25,.245,.022,.016,brass,'z')
   const leg=group(hips,d*.142,.736,0),knee=group(leg,0,-.316,0)
   const arm=group(body,d*.312,.294,0),elbow=group(arm,0,-.298,0)
   feet.push(leg);arms.push(arm);knees.push(knee);elbows.push(elbow)
   oval(leg,0,-.135,0,.144,.241,.158,denim)
   oval(knee,0,-.109,0,.118,.211,.13,denim)
   box(knee,0,-.008,.125,.155,.131,.024,d<0?0x866745:0x496271).rotation.z=.19*d
   oval(knee,0,-.289,.048,.14,.139,.204,0x634330)
   box(knee,0,-.367,.055,.272,.076,.397,sole)
   for(const y of [-.232,-.265])box(knee,0,y,.211,.15,.022,.023,brass)
   oval(arm,0,-.087,0,.142,.203,.14,color)
   cyl(arm,0,-.203,0,.132,.052,ivory)
   cyl(arm,0,-.266,0,.098,.127,skin)
   oval(elbow,0,-.114,0,.094,.192,.095,skin)
   oval(elbow,0,-.32,0,.105,.12,.072,skin)
   for(let i=-1;i<=1;i++)oval(elbow,i*.061,-.412,.018,.032,.078,.033,skin).rotation.x=-.28
   oval(elbow,-d*.092,-.312,.049,.039,.073,.036,skin).rotation.z=-d*.59
   batchParts(knee);batchParts(elbow)
  }
  batchParts(head);batchParts(body)
  pivot.traverse(dress)
  const ring=mesh(g,fan,0,.072,0,1,1,1,new T.MeshBasicMaterial({color:0xff5524,side:T.DoubleSide,transparent:true,opacity:.24,depthWrite:false}))
  ring.rotation.x=-PI/2
  mesh(ring,rim,0,0,.004,1,1,1,new T.MeshBasicMaterial({color:0xffb24b,side:T.DoubleSide}))
  const bar=group(g,0,2.15,0)
  box(bar,0,0,0,.77,.097,.06,iron)
  const fill=box(bar,0,.008,.036,.7,.066,.018,redEye)
  crowd.push({homeX:x,homeZ:z,g,pivot,shade,body,head,feet,arms,knees,elbows,ring,bar,fill,x,z,hp:2,wait:0,wind:0,stun:0,fall:0,phase:crowd.length*2})
 }
 for(const site of road.stops){
  const points=[[-1.22,1.67],[2.65,-.63],[-1.6,-1.92],[-3.95,-.54],[2.81,1.67],[-4.25,3.1],[-2.8,3.6]]
  for(const [i,[x,z]] of points.slice(0,site.count).entries()){
   spawn(x,z+road.market.s-site.s,[0xad4629,0x46706d,0xa17a39][i%3])
  }
 }
 const cargo=fridge.obj.clone()
 scene.add(cargo);cargo.scale.setScalar(.54);cargo.visible=false
 const drops=new Set()
 const glint=new T.OctahedronGeometry(.115)
 function scatter(enemy,speed){
  const roll=Math.random()
  const key=roll<.38?'wire':roll<.68?'can':roll<.85?'meds':roll<.96?'lens':'board'
  const obj=group(root,enemy.x,1,enemy.z),parcel=group(obj)
  const color={wire:0xb86435,can:0xbe5339,meds:0xd34329,lens:0x338da3,board:0x39815d}[key]
  box(parcel,0,0,0,.57,.38,.42,color)
  box(parcel,0,.17,0,.606,.085,.456,graphite)
  if(key==='meds'){
   box(parcel,0,.224,0,.31,.025,.088,ivory)
   box(parcel,0,.224,0,.088,.026,.31,ivory)
  }else{
   for(const sign of [-1,1])box(parcel,sign*.19,.008,0,.057,.44,.468,brass)
   box(parcel,0,.015,.226,.14,.13,.04,steel)
  }
  const gem=mesh(obj,glint,0,.68,0,1,1.55,1,amberLamp)
  const sign=enemy.x+root.position.x>0?1:-1
  const x=enemy.x+(speed?sign*1.64:.38*sign),z=enemy.z+(speed?-Math.sign(v)*1.68:.2)
  const valid=!road.active().blocked(x+root.position.x,z+root.position.z)&&clear(enemy.x,enemy.z,x,z)
  const item={key,obj,parcel,gem,t:0,x:valid?x:enemy.x,z:valid?z:enemy.z,from:obj.position.clone(),sign}
  drops.add(item)
  if(speed)collect(item,true)
 }
 function collect(item,driving){
  if(!drops.has(item)||item.flight)return
  const [name,size,price]=loot.catalog[item.key]
  if(!loot.receive(item.key,driving)){
   if(!item.warned||!driving)tell(driving?'车斗已满 · 下车捡':'背包已满')
   item.warned=true
   return
  }
  item.flight={t:0,from:item.obj.position.clone(),driving}
  item.gem.visible=false
  tell((driving?'车斗':'背包')+' + '+name+' · ¥'+price)
 }
 function updateDrops(dt,onFoot){
  for(const item of drops){
   const {obj,parcel,gem,x,z,flight}=item
   item.t+=dt
   if(flight){
    const t=Math.min(1,(flight.t+=dt)/(flight.driving ? .68 : .3))
    const dx=flight.driving?1.6*sin(rig.rotation.y):actor.x
    const dz=flight.driving?1.6*cos(rig.rotation.y):actor.z
    const arc=4*t*(1-t)
    obj.position.set(
     (1-t)*flight.from.x+t*(dx-root.position.x)+item.sign*arc*1.85,
     (1-t)*flight.from.y+t*1.13+arc*(flight.driving?2.45:.68),
     (1-t)*flight.from.z+t*(dz-root.position.z))
    parcel.rotation.x=t*PI*2
    parcel.scale.setScalar(1.22*(1-t*t*t))
    if(t>=1){obj.removeFromParent();drops.delete(item)}
    continue
   }
   const t=Math.min(1,item.t/.55)
   obj.position.set((1-t)*item.from.x+t*x,1-.73*t+4*t*(1-t), (1-t)*item.from.z+t*z)
   parcel.rotation.z=PI*2*t
   gem.position.y=.7+.1*sin(clock*4)
   gem.rotation.y=clock*3
   if(t===1&&!onFoot&&Math.hypot(x+root.position.x,z+root.position.z)<3.3)collect(item,true)
  }
 }
 function groundItem(a){
  let best=null,range=1.6
  const local=road.active().root.position
  for(const item of drops){
   if(item.flight||item.t<.55)continue
   const x=item.x+root.position.x,z=item.z+root.position.z
   const d=Math.hypot(x-a.x,z-a.z)
   if(d<range&&clear(a.x-root.position.x,a.z-root.position.z,item.x,item.z)){
    best={market:true,raid:true,kind:'search',id:'ground',item,x:x-local.x,z:z-local.z,label:'捡'+loot.catalog[item.key][0]}
    range=d
   }
  }
  return best
 }
 function choose(a){
  const x=a.x-root.position.x,z=a.z-root.position.z
  if(loaded)return Math.hypot(a.x-1.8,a.z-1.6)<1.72?{raid:true,market:true,id:'load',kind:'search',label:'装入车斗',x:-root.position.x,z:1.6-root.position.z}:null
  const site=road.nearest()
  if(site!==road.market){
   const local=site.cottage
   for(const n of local.nodes){
    if(a.x>local.root.position.x+.1&&Math.hypot(a.x-local.root.position.x-n.x,a.z-local.root.position.z-n.z)<1.85)return n
   }
   const near=loot.choose(a,false,clear)
   return near?.id==='leave'?near:groundItem(a)
  }
  return loot.choose(a,alarm,clear)||groundItem(a)
 }
 function complete(n){
  if(n.id==='ground'){collect(n.item,false);return}
  if(n.id==='leave'){loot.stash();return}
  if(n.id==='load'){data.load=[];data.taken.push('fridge');marketDevice('fridge').aboard=true;cargo.visible=loaded=alarm=false;aboard=true;loot.resetGuide();tell('冰箱已装车 · 上车继续开');return}
  if(n.id!=='fridge'){loot.search(n);return}
  loaded=true
  if(!data.load.includes("fridge"))data.load.push("fridge")
  if(!alarm){
   alarm=true;spawn(-2.95,-2.15,0xb34b30);spawn(-2.6,2.72,0x477373)
   tell('警报响了！放下冰箱才能还击')
  }
 }
 function drop(){
  if(!loaded||$('parkCart').hidden)return
  loaded=false;cargo.visible=false;grace=.38
  fridge.x=actor.x-root.position.x;fridge.z=actor.z-root.position.z
  for(const angle of [expedition.facing+PI,expedition.facing+PI/2,expedition.facing-PI/2]){
   const dx=.68*sin(angle),dz=.68*cos(angle)
   if(!road.active().blocked(actor.x+dx,actor.z+dz)&&Math.abs(actor.x+dx)>1.55){
    fridge.x+=dx;fridge.z+=dz;break
   }
  }
  fridge.obj.position.set(fridge.x,0,fridge.z);fridge.obj.scale.setScalar(.54)
  fridge.gem.position.set(fridge.x,1.4,fridge.z)
  tell('已放下 · 清理追兵后再抱起')
 }
 function clear(x,z,X,Z){
  const n=Math.ceil(Math.hypot(x-X,z-Z)/.21)
  for(let i=1;i<n;i++)if(road.active().blocked(root.position.x+x+(X-x)*i/n,root.position.z+z+(Z-z)*i/n))return false
  return true
 }
 // Short synthesized contact sounds, unlocked by a game input.
 let audio,noise,rumble,engine
 function unlock(){
  if(!audio){
   const Context=window.AudioContext||window.webkitAudioContext
   if(!Context||ended)return
   audio=new Context()
   engine=audio.createOscillator();engine.type='triangle'
   rumble=audio.createGain();rumble.gain.value=0
   engine.connect(rumble).connect(audio.destination);engine.start()
   noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.36),audio.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  if(audio.state==='suspended')audio.resume()
 }
 for(const input of ['pointerdown','keydown'])addEventListener(input,unlock,{passive:true})
 addEventListener('blur',()=>{if(rumble)rumble.gain.setTargetAtTime(0,audio.currentTime,.04)})
 function impact(speed){
  if(!audio||audio.state!=='running')return
  const start=audio.currentTime,duration=speed?.29:.14
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  source.buffer=noise
  filter.frequency.setValueAtTime(speed?950:3100,start)
  filter.frequency.exponentialRampToValueAtTime(120,start+duration)
  gain.gain.setValueAtTime(.35,start);gain.gain.exponentialRampToValueAtTime(.001,start+duration)
  source.connect(filter).connect(gain).connect(audio.destination);source.start()
  const hit=audio.createOscillator(),volume=audio.createGain()
  hit.frequency.setValueAtTime(speed?113:183,start)
  hit.frequency.exponentialRampToValueAtTime(42,start+duration)
  volume.gain.setValueAtTime(speed?.23:.13,start);volume.gain.exponentialRampToValueAtTime(.001,start+duration)
  hit.connect(volume).connect(audio.destination);hit.start();hit.stop(start+duration)
 }
 let hitPause=0,shock=0,attackAngle=0,grace=0
 function strike(e,power,speed=0){
  impact(speed)
  e.hp=Math.max(0,e.hp-power);e.stun=.39;e.wind=0
  spray(e.g.position.clone().add(root.position).setY(1.03),speed?14:6)
  if(!speed){
   hitPause=.054
   e.wait=.46
  }
  if(!e.hp){
   kills++
   scatter(e,speed)
   const lateral=(e.x+root.position.x)*cos(rig.rotation.y)-(e.z+root.position.z)*sin(rig.rotation.y)
   const angle=speed?rig.rotation.y+(v>0?PI:0)-Math.sign(v)*clamp(lateral*.53,-.68,.68):attackAngle
   e.g.rotation.y=angle+PI
   e.roll=(e.x+root.position.x>0?1:-1)*.32
   e.bar.visible=e.ring.visible=false
   collapse(e,speed,angle)
  }
 }
 // Keep fallen bodies in store coordinates; the road moves under the camera.
 const falls=new C.World()
 falls.gravity.set(0,-12,0)
 falls.solver.iterations=9
 falls.defaultContactMaterial.friction=.63
 falls.defaultContactMaterial.restitution=.14
 function obstacle(x,y,z,w,h,d){
  const body=new C.Body({mass:0,position:new C.Vec3(x,y,z),collisionFilterGroup:1,collisionFilterMask:2})
  body.addShape(new C.Box(new C.Vec3(w/2,h/2,d/2)))
  falls.addBody(body)
  return body
 }
 obstacle(0,-.46,0,80,1,420)
 for(const site of road.stops)for(const b of site.cottage?.blocks||[])obstacle(b.x,1,b.z+road.market.s-site.s,b.w*2,2,b.d*2)
 for(const wall of shop.solids)obstacle(wall.x,1,wall.z,wall.w*2,2,wall.d*2)
 for(const item of shop.nodes)if(['till','shelf','ice','motor'].includes(item.id))
  obstacle(item.x,.54,item.z,item.w*2,1.08,item.d*2)
 const hingeAxis=new C.Vec3(1,0,0)
 const truck=obstacle(0,.87,0,2.44,1.67,5.42)
 truck.type=C.Body.KINEMATIC
 const ragdolls=new Set()
 function collapse(e,speed,angle){
  const bones=[],joints=[]
  const origin=root.getWorldPosition(new T.Vector3())
  // Joint anchors use the live pose, including a half-finished lunge.
  function bone(part,parent,center,radius,length,mass,hinge=false){
   const anchor=part.getWorldPosition(new T.Vector3()).sub(origin)
   const q=part.getWorldQuaternion(new T.Quaternion())
   const p=new T.Vector3(0,center,0).applyQuaternion(q).add(anchor)
   const body=new C.Body({mass,collisionFilterGroup:2,collisionFilterMask:1,linearDamping:.17,angularDamping:.58})
   body.position.copy(p);body.quaternion.copy(q)
   body.addShape(new C.Box(new C.Vec3(radius,length,radius)))
   if(!parent)body.addShape(new C.Sphere(.33),new C.Vec3(0,.45,.13))
   const launch=speed?1.3+speed*.91:2.7
   body.velocity.set(sin(angle)*launch,speed?.84+speed*.34:.54,cos(angle)*launch)
   body.angularVelocity.set(parent?-.6:-3.4-speed*.83,0,parent?0:e.roll*6)
   falls.addBody(body)
   if(parent){
    const local=new C.Vec3(anchor.x,anchor.y,anchor.z)
    const opts={pivotA:parent.pointToLocalFrame(local),pivotB:body.pointToLocalFrame(local),collideConnected:false}
    const joint=hinge?new C.HingeConstraint(parent,body,{...opts,axisA:hingeAxis,axisB:hingeAxis}):
     new C.ConeTwistConstraint(parent,body,{...opts,axisA:new C.Vec3(0,-1,0),axisB:new C.Vec3(0,-1,0),angle:1.05,twistAngle:.48})
    falls.addConstraint(joint);joints.push(joint)
   }
   bones.push({part,parent,body})
   return body
  }
  e.body.rotation.set(0,0,0);e.body.position.y=.84
  const torso=bone(e.pivot,null,.14,.239,.34,7)
  for(let i=0;i<2;i++){
   const thigh=bone(e.feet[i],torso,-.158,.117,.156,1.35)
   bone(e.knees[i],thigh,-.207,.126,.207,1,true)
   const upper=bone(e.arms[i],torso,-.148,.104,.148,.82)
   bone(e.elbows[i],upper,-.194,.087,.191,.65,true)
  }
  const localQ=new T.Quaternion(),offset=new T.Vector3()
  let landed=false
  function update(dt){
   e.fall+=dt
   if(e.fall>=3.4){
    e.g.visible=false
    for(const j of joints)falls.removeConstraint(j)
    for(const b of bones)falls.removeBody(b.body)
    ragdolls.delete(update);return
   }
   offset.set(0,.14,0).applyQuaternion(torso.quaternion)
   e.g.position.set(torso.position.x-offset.x,-.8*smooth((e.fall-2.95)/.45),torso.position.z-offset.z)
   e.pivot.position.y=torso.position.y-offset.y
   e.shade.scale.setScalar(clamp(1.3-.32*torso.position.y,.52,1.16))
   for(const {part,parent,body} of bones){
    localQ.copy(parent?parent.quaternion:e.g.quaternion).invert()
    part.quaternion.copy(body.quaternion).premultiply(localQ)
   }
   if(!landed&&torso.position.y<.47){
    landed=true
    spray(e.g.position.clone().add(root.position).setY(.11),speed?7:3)
   }
  }
  ragdolls.add(update)
 }
 const slash=mesh(root,new T.RingGeometry(1.3,1.37,28,1,-.81,1.62),0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xffd27c,transparent:true,depthWrite:false,side:T.DoubleSide}))
 slash.visible=false
 let period=.73
 function pose(avatar,dt,transition,busy){
  if(entering&&!transition)grace=.66
  entering=transition
  if(!weapon){
   weapon=group(avatar.hands[1])
   const kind=loot.equipped
   if(kind==='axe'){
    cyl(weapon,0,0,.29,.048,1.01,oak,'z')
    box(weapon,0,.05,.703,.125,.475,.237,scarlet)
    box(weapon,0,.302,.703,.144,.09,.311,chrome)
    box(weapon,0,-.193,.703,.124,.136,.128,steel)
   }else if(kind==='spear'){
    cyl(weapon,0,0,.616,.033,1.68,oak,'z')
    box(weapon,0,0,1.26,.336,.061,.076,alloy)
    for(let i=-1;i<=1;i++)cyl(weapon,i*.147,0,1.397,.021,.34,chrome,'z')
    cyl(weapon,0,0,1.153,.055,.21,steel,'z')
   }else{
    cyl(weapon,0,0,.29,.04,.97,0xb33521,'z')
    hose(weapon,chrome,.047,[0,0,.72],[0,0,.865],[0,.095,.934],[0,.198,.894])
    box(weapon,0,.214,.87,.126,.071,.087,alloy).rotation.x=.54
   }
   cyl(weapon,0,0,0,.052,.254,rubber,'z')
   for(let j=-2;j<=2;j++)cyl(weapon,0,0,j*.049,.056,.014,steel,'z')
   batchParts(weapon)
  }
  slash.visible=false
  weapon.visible=!transition&&!loaded&&!busy
  if(!weapon.visible){swing=0;hitPause=0;return}
  const x=actor.x-root.position.x,z=actor.z-root.position.z
  let best=Infinity,enemy
  for(const e of crowd){
   const d=Math.hypot(x-e.x,z-e.z)
   // Prefer an incoming bite over a slightly closer recovering enemy.
   const priority=d-(e.wind?.52:0)+(e.stun?.32:0)
   if(e.hp&&d<loot.weapon.reach&&priority<best&&clear(x,z,e.x,e.z)){best=priority;enemy=e}
  }
  if(swing<=0&&enemy){
   period=loot.weapon.period*tempo; swing=period;hit=false;target=enemy
   attackAngle=Math.atan2(target.x-x,target.z-z)
  }
  if(swing<=0){weapon.rotation.set(.58,0,0);return}
  const u=1-swing/period
  if(hitPause>0)hitPause-=dt
  else swing=Math.max(0,swing-dt)
  const wind=smooth(u/.25),cut=smooth((u-.25)/.23),rest=smooth((u-.49)/.51)
  const tension=wind-rest,arc=1.06*wind-2.4*cut+1.34*rest
  if(u<.24)attackAngle=Math.atan2(target.x-x,target.z-z)
  avatar.hero.rotation.y=attackAngle+.29*arc
  const hand=avatar.hands[1]
  // Aim the bar in the horizontal plane independently of the bent wrist.
  const grip=hand.getWorldQuaternion(new T.Quaternion()).invert()
  weapon.quaternion.copy(grip).multiply(new T.Quaternion().setFromEuler(new T.Euler(.51-.97*tension+.62*cut*(1-rest),attackAngle+arc,0,'YXZ')))
  slash.visible=u>.28&&u<.55
  slash.scale.setScalar(loot.weapon.reach/1.67)
  slash.position.set(x,1.06,z)
  slash.rotation.set(-PI/2,attackAngle+.52*arc-PI/2,0,'YXZ')
  slash.material.opacity=.78*sin(PI*clamp((u-.28)/.27,0,1))
  if(!hit&&u>=.36){
   hit=true
   const dx=target.x-x,dz=target.z-z
   const distance=Math.hypot(dx,dz)
    if(target.hp&&distance<loot.weapon.reach+.17&&dx*sin(attackAngle)+dz*cos(attackAngle)>.42*distance&&clear(x,z,target.x,target.z)){
     // At full extension the hook catches a lunging enemy before it closes.
     const counter=target.wind>.09&&distance>1.24
     strike(target,counter?2:loot.weapon.damage+bonus)
     if(counter)tell('迎击成功 · 一击放倒')
    }
  }
 }
 function combatPose(){
  if(swing<=0||loaded)return {}
  const u=1-swing/period,wind=smooth(u/.25),cut=smooth((u-.25)/.23),rest=smooth((u-.49)/.51)
  return {reach:wind-rest,stroke:wind-2*cut+rest,bend:.23*(cut-rest),focus:wind-rest}
 }
 function tick(dt){
  if(rumble){
   const rpm=Math.abs(v)
   engine.frequency.setTargetAtTime(54+rpm*9,audio.currentTime,.063)
   rumble.gain.setTargetAtTime(document.hidden?0:Math.min(.068,rpm*.009),audio.currentTime,.04)
  }
  grace=Math.max(0,grace-dt)
  if(shock>0){
   shock=Math.max(0,shock-dt)
   chassis.rotation.x-=.085*shock*sin((.48-shock)*20)
  }
  clock+=dt;notice-=dt;immune=Math.max(0,immune-dt)
  shop.cart.visible=false
  const onFoot=expedition.active
  if(onFoot||Math.abs(v)>.12)started=true
  if(!onFoot){loot.resetGuide();slash.visible=false;entering=false;$('pick').hidden=true}
  const x=(onFoot?actor.x:0)-root.position.x,z=(onFoot?actor.z:0)-root.position.z
  const goal=loaded?null:loot.priority()
  updateDrops(dt,onFoot)
  loot.tick(onFoot)
  fridge.obj.visible=!aboard&&!loaded&&!alarm
  cargo.visible=alarm
  if(loaded){
   cargo.position.set(actor.x+.56*sin(expedition.facing),.53+.028*sin(clock*7),actor.z+.56*cos(expedition.facing))
   cargo.rotation.y=expedition.facing+PI
  }else if(alarm)cargo.position.copy(fridge.obj.position).add(root.position)
  if(ragdolls.size){
   truck.position.set(-root.position.x,.87,-root.position.z)
   truck.velocity.set(side,0,-v)
   truck.quaternion.setFromAxisAngle(new C.Vec3(0,1,0),rig.rotation.y)
   truck.aabbNeedsUpdate=true
   falls.step(1/90,dt,8)
   for(const update of ragdolls)update(dt)
  }
  let danger=false
  for(const e of crowd){
   if(!e.hp||Math.abs(z-e.z)>22)continue
   e.wait=Math.max(0,e.wait-dt);e.stun=Math.max(0,e.stun-dt)
   const d=Math.hypot(x-e.x,z-e.z)
   const dx=e.x+root.position.x,dz=e.z+root.position.z
   const tx=dx*cos(rig.rotation.y)-dz*sin(rig.rotation.y),tz=dx*sin(rig.rotation.y)+dz*cos(rig.rotation.y)
   const bumper=Math.abs(tx)<1.52&&Math.abs(tz)<3.16
   if(!onFoot&&bumper&&Math.abs(v)>2.25&&tz*v<0){
    const speed=Math.abs(v),damage=trade.damage(Math.round(4+speed*.72))
    strike(e,2,speed);hull=Math.max(0,hull-damage)
    shock=.48;v*=speed<4?.57:.79;springV=-.24-speed*.069
    tell(note+' · 车况 −'+damage)
    continue
   }
   const awake=onFoot?d<(alarm?19:5.35):started&&e.x<0&&d<3.7+Math.abs(v)*.86
   let X=x,Z=z
   if(awake){
    const center=road.market.s-road.nearest().s
    if(road.nearest()===road.market&&(x>5.16)!==(e.x>5.16)&&Math.abs(e.z)>.52){X=e.x<5.16?4.35:6;Z=0}
    if((x>0)!==(e.x>0)&&(!clear(e.x,e.z,x,z)||Math.abs(e.z-center)>.81)){
     X=e.x<0?-.72:.71;Z=center
    }
   }
   const patrolX=e.homeX+.58*sin(clock*.32+e.homeZ),patrolZ=e.homeZ+.48*cos(clock*.38+e.homeX)
   const aim=awake?Math.atan2(X-e.x,Z-e.z):Math.atan2(patrolX-e.x,patrolZ-e.z)
   const a=e.wind?e.lock:aim
   e.g.rotation.y=a;e.bar.rotation.y=yaw-a
   const bite=onFoot&&!entering&&!grace&&!e.wait&&!e.stun&&(e.wind>0||d<1.53&&clear(e.x,e.z,x,z))
   if(started&&!onFoot&&bumper&&Math.abs(v)<1&&!e.wait&&clock>2){
    hull=Math.max(0,hull-trade.damage(4));e.wait=2.2
    tell('丧尸砸车 · 加速撞开或下车还击')
   }
   if(bite){
    if(!e.wind)e.lock=Math.atan2(x-e.x,z-e.z)
    e.wind+=dt
    if(e.wind>=.63){
     const aligned=(x-e.x)*sin(a)+(z-e.z)*cos(a)>cos(biteAngle)*d
     if(aligned&&d<biteRange&&clear(e.x,e.z,x,z)&&!immune){
      hp=Math.max(0,hp-16+guard);immune=.85;impact(0)
      tell(loaded?'受伤！点放下冰箱再还击':'被咬伤 · 生命 −'+(16-guard))
     }
     e.wind=0;e.wait=1.22
    }
   }else e.wind=0
   if(onFoot&&d<2.8)danger=true
   const speed=e.stun?0:awake?(bite||onFoot&&d<1.14||(!onFoot&&bumper)?0:alarm?1.62:1.07):.15
   let vx=sin(a)*speed,vz=cos(a)*speed
   if(e.stun){
    vx-=sin(a)*e.stun*7.6
    vz-=cos(a)*e.stun*7.6
   }
   for(const b of crowd){
    if(e===b||!b.hp)continue
    const gap=Math.hypot(e.x-b.x,e.z-b.z)
    if(gap<.86&&gap>.001){vx+=(e.x-b.x)*(.86-gap)*4;vz+=(e.z-b.z)*(.86-gap)*4}
   }
   const free=(xx,zz)=>!(Math.abs(xx+root.position.x)<1.51&&Math.abs(zz+root.position.z)<3.05)&&!road.active().blocked(xx+root.position.x,zz+root.position.z)
   // Project crowded enemies away from the player, sliding along the truck.
   if(onFoot&&d<1.14){
    const nx=(e.x-x)/(d||1),nz=(e.z-z)/(d||1)
    const slide=1.14-d
    if(free(e.x+nx*slide,e.z))e.x+=nx*slide
    if(free(e.x,e.z+nz*slide))e.z+=nz*slide
    if(Math.hypot(e.x-x,e.z-z)<.84){
     const shift=(e.phase%2>1?1:-1)*dt*3
     if(free(e.x,e.z+shift))e.z+=shift
    }
   }
   if(free(e.x+vx*dt,e.z))e.x+=vx*dt
   if(free(e.x,e.z+vz*dt))e.z+=vz*dt
   e.g.position.set(e.x,0,e.z)
   e.phase+=dt*(1+speed*5)
   const lunge=smooth((e.wind-.41)/.15)
   e.body.rotation.x=.15-.46*e.wind+.69*lunge-1.24*e.stun
   e.body.position.y=.84+.026*sin(e.phase*2)-.14*e.wind
   e.body.rotation.z=.079*sin(e.phase);e.head.rotation.z=.16*cos(e.phase*.51)
   for(let i=0;i<2;i++){
    e.feet[i].rotation.x=(i?-1:1)*sin(e.phase)*.31*speed
    e.knees[i].rotation.x=.34*Math.max(0,sin(e.phase+i*PI))*speed
    e.arms[i].rotation.x=-.87-.19*sin(e.phase+i)-.26*i+.62*e.wind-1.06*lunge
    e.elbows[i].rotation.x=-.42-.25*sin(e.phase+i)-.49*e.wind+.44*lunge
   }
   e.ring.visible=!!e.wind
   e.ring.material.opacity=.14+.45*e.wind
   e.ring.children[0].material.color.setHex(e.wind>.4?0xff532a:0xffb24b)
   e.ring.material.color.setHex(e.wind>.4?0xff321b:0xff8742)
   e.bar.visible=awake
   e.fill.scale.x=.35*e.hp
   e.fill.position.x=-.175*(2-e.hp)
  }
  $('raidFlash').style.opacity=String(immune*.82)
  for(const [id,value] of [['life',hp],['car',hull]]){
   $(id+'Bar').value=value;setHudText(id+'Val',String(value))
  }
  const site=onFoot?road.nearest():road.guide(),gap=site.s-travel,near=Math.abs(gap)<=7
  const atPost=site===road.post
  const remaining=crowd.filter(e=>e.hp&&Math.abs(e.z-road.market.s+site.s)<16).length
  $('raidPanel').querySelector('b').textContent=site.name+' · '+(near?'已到达':Math.ceil(Math.abs(gap))+' m')
  setHudText('raidCount',atPost?'安全区':remaining+' 敌 · 车斗余 '+loot.space()+' 格')
  $('cashOut').hidden=onFoot||!near||!atPost
  $('abandon').hidden=onFoot||!$('cashOut').hidden
  let tip
  if(!onFoot)tip=near?(atPost?'点进站卖货 · 也可倒车回去搜':'右侧下车 · 或继续开往'+road.stops[road.stops.indexOf(site)+1].name):
   (!started?'上推开车 · ':gap<0?'倒车 · ':'前进 · ')+road.stops.map(s=>s.name.replace('废弃','').replace('公路','')).join(' → ')
  else if(atPost)tip='上车后点进站卖货'
  else if(danger)tip=loaded?'有追兵！放下冰箱才能还击':'侧移躲避 · 后退迎击'
  else if(!near&&Math.abs(gap)>11)tip='回到驾驶室旁上车 · 靠近建筑再下车'
  else if(site!==road.market){
   const local=site.cottage
   const next=local.nodes.find(n=>!loot.visited.has(n.id))
   const back=loot.returning||!next
   const door=back?actor.x>local.root.position.x:actor.x<local.root.position.x
   const dx=(door?local.root.position.x:back?1.65:local.root.position.x+next.x)-actor.x
   const dz=(door?local.root.position.z:back?(loot.returning?1.55:0):local.root.position.z+next.z)-actor.z
   const angle=Math.atan2(dz,dx)-yaw
   tip='→↘↓↙←↖↑↗'[(Math.round(angle*4/PI)+8)%8]+' '+(door?(back?'出口':'入口'):back?(loot.returning?'车斗':'回驾驶室上车'):next.label)+' '+Math.hypot(dx,dz).toFixed(1)+' m'
  }
  else{
   const returning=loaded||loot.returning||aboard
   let [gx,gz,label]=returning?[1.8-root.position.x,1.6-root.position.z,'车斗']:[goal.x,goal.z,!data.key?'收银台':!data.open?'仓库门':goal.id==='staff'||goal.id==='motor'?'密室':'冰箱']
   if((x>5.16)!==(gx>5.16)&&Math.abs(x-5.16)>.42){gx=5.16;gz=0;label='仓库门'}
   if((x>0)!==(gx>0)&&Math.abs(x)>.44){gx=0;gz=0;label=returning?'超市出口':'超市入口'}
   const angle=Math.atan2(gz-z,gx-x)-yaw
   tip='→↘↓↙←↖↑↗'[(Math.round(angle*4/PI)+8)%8]+' '+label+' '+Math.hypot(gx-x,gz-z).toFixed(1)+' m · '+(loaded?'冰箱 ¥150 · 不能攻击':returning?'装货后上车':loot.canLeave()?'可上车离开':'搜发光处')
  }
  setHudText('raidTip',notice>0?note:tip)
  $('raidTip').classList.toggle('hurt',danger)
  if(!hp||!hull)finish(false)
 }
 // Keep a little more space in front of the player for incoming attackers.
 const perks=document.createElement('dialog')
 perks.id='raidPerks'
 perks.oncancel=e=>e.preventDefault()
 document.body.append(perks)
 css.textContent+=`
 #raidKit #cashOut,#raidPerks button{background:#ffc261;color:#142e29;font-weight:bold}
 #raidPerks{width:min(360px,92vw);background:#193733;color:#ffe0a3;border:2px solid #dfaa59;text-align:center}
 #raidPerks::backdrop{background:#081519bf}
 #raidPerks button{display:block;width:100%;margin-top:12px}
 `
 const pool=[['攻击间隔缩短 25%',()=>tempo=.75],['背包 +2 格',()=>loot.expand()],['近战伤害 +1',()=>bonus++],['被咬伤害减半',()=>guard=8],['车况 +40',()=>hull=Math.min(100,hull+40)],['生命 +45',()=>hp=Math.min(100,hp+45)]]
 function reward(done){
  const site=road.nearest()
  if(earned.has(site))return done()
  earned.add(site)
  const picks=pool.filter(([name])=>!(name.startsWith('生命')&&hp===100||name.startsWith('车况')&&hull===100))
  if(!picks.length)return done()
  perks.textContent=site.name+' · 本局选一项'
  for(let i=0;i<2&&picks.length;i++){
   const [entry]=picks.splice(Math.floor(Math.random()*picks.length),1)
   const btn=document.createElement('button')
   btn.textContent=entry[0]
   btn.onclick=()=>{pool.splice(pool.indexOf(entry),1);entry[1]();perks.close();done()}
   perks.append(btn)
  }
  expedition.stopInput();perks.showModal()
 }
 const loot=createRaidLoot(shop,{
  reward,loadedFridge:()=>aboard,
  carrying:()=>loaded||aboard,health:()=>hp,heal:n=>{hp=Math.min(100,hp+n)},tell,
  reset(){
   if(weapon){weapon.removeFromParent();weapon=null}
   swing=hitPause=0
  },
  alarm(){spawn(-1.6,.63,0xb34b30);spawn(1.63,-.71,0x477373)},
 },trade.state)
 $('raidKit').insertAdjacentHTML('beforeend','<button id="cashOut" hidden>进站卖货</button>')
 $('raidBag').insertAdjacentHTML('afterend','<button id="abandon">返回</button>')
 $('abandon').onclick=()=>{
  if(ended||!confirm('放弃本次搜刮？新拿的物品会丢失。'))return
  trade.settle(loot,false,false,hull)
  trade.home()
 }
 $('cashOut').onclick=()=>{if(!expedition.active&&Math.abs(travel-road.post.s)<=7)finish(true)}
 if(trade.state.station){ended=true;trade.show(loot)}
 const simulate=view.simulate,frame=view.frame
 const targetCamera=view.target
 let roadsideFocus=0
 view.target=()=>{
  const center=targetCamera()
  center[0]+=roadsideFocus*(1-expedition.blend)*3.25
  return center
 }
 view.frame=()=>frame()+1.45+(1-expedition.blend)*(2.15+roadsideFocus*6)
 view.simulate=dt=>{
  if(ended||perks.open||loot.open){run=false;if(rumble)rumble.gain.setTargetAtTime(0,audio.currentTime,.02);return}
  if(travel<285||travel>road.post.s+3){travel=clamp(travel,285,road.post.s+3);v=0;view.speed=0}
  const focus=clamp((21-Math.abs(road.nearest().s-travel))/12,0,1)
  roadsideFocus+=(focus-roadsideFocus)*(1-Math.exp(-dt*5))
  align();simulate(dt)
  if(rumble&&modal())rumble.gain.setTargetAtTime(0,audio.currentTime,.04)
  if(!ended&&!loot.open&&!modal()&&dt>0)tick(dt)
 }
 addEventListener('keydown',e=>{
  if(ended||perks.open||loot.open){e.stopImmediatePropagation();return}
  if((!expedition.active&&key(e)==="f")||['e','m','h','g','b'].includes(key(e)))e.stopImmediatePropagation()
  if(e.key==='Escape'&&loaded&&!ended){e.stopImmediatePropagation();drop()}
 },true)
 return {choose,complete,pose,combatPose,drop,get loaded(){return loaded}}
})()

if(new URLSearchParams(location.search).has('salvage')){
 document.body.classList.add('salvage')
 document.title='盐风公路 · 拾荒'
 presets[2]=11;selectStage(2)
 document.querySelector('small').innerHTML='<a style="color:inherit" href="growth.html">‹ 返回成长展示</a>'
 const status=document.createElement('div');status.id='status';document.body.append(status)
 const pull=$('front'),lift=$('rear'),drive=$('play')
 drive.parentNode.append(drive)
 const reset=document.createElement('button');reset.textContent='重来';reset.onclick=()=>location.reload()
 drive.after(reset)
 pull.textContent='磁吸 · F';lift.textContent='吊装 · G'
 const C=CANNON,world=new C.World()
 world.gravity.set(0,-9.81,0);world.solver.iterations=15
 world.defaultContactMaterial.friction=.54;world.defaultContactMaterial.restitution=.23
 // Simulate in the truck frame. The sides and tailgate retain real rigid bodies.
 function block(m,x,y,z,w,h,d){
  const b=new C.Body({mass:m,position:new C.Vec3(x,y,z)})
  b.addShape(new C.Box(new C.Vec3(w/2,h/2,d/2)))
  world.addBody(b);return b
 }
 block(0,0,-.12,0,30,.24,80)
 const bed=block(0,0,1.35,1.32,1.85,.12,2.1)
 for(const d of [-1,1]){
  block(0,d*.946,1.53,1.34,.115,.43,2.15)
  block(0,0,1.54,1.34+d*1.02,1.9,.46,.1)
 }
 block(0,0,1.18,-.57,1.93,2.36,1.65)
 block(0,1.64,1.77,1.36,1.5,.55,1.28)
 const items=[],sizes=[[.47,.33,.37,4],[.44,.21,.44,3],[.64,.59,.57,16],[.45,.32,.3,5]]
 function scrap(kind,x,z){
  const [w,h,d,m]=sizes[kind],p=group(scene)
  const b=block(m,x,h/2+.04,z,w,h,d)
  b.quaternion.setFromEuler(0,rand()*.65,0);b.angularDamping=.32
  if(kind===2){
   box(p,0,0,0,.6,.48,.51,slate)
   for(let j=-2;j<=2;j++)box(p,j*.12,.219,0,.074,.137,.56,red)
   for(let side of [-1,1]){
    cyl(p,0,0,side*.272,.174,.041,steel,'z')
    cyl(p,0,0,side*.299,.098,.039,alloy,'z')
    for(let j=-1;j<=1;j++)cyl(p,side*.311,0,j*.146,.058,.067,copper,'x')
   }
   mesh(p,new T.TorusGeometry(.072,.018,8,18),0,.32,0,1,1,1,steel)
  }else if(kind===1){
   cyl(p,0,0,0,.184,.17,rust)
   for(let i=0;i<12;i++)box(p,.186*sin(i*PI/6),0,.186*cos(i*PI/6),.06,.16,.073,steel).rotation.y=i*PI/6
   cyl(p,0,.076,0,.116,.06,chrome);cyl(p,0,.11,0,.069,.02,iron)
  }else{
   cyl(p,0,0,0,.15,.38,kind?green:steel,'x')
   for(let j=-2;j<=2;j++)cyl(p,j*.076,0,0,.164,.036,kind?brass:copper,'x')
   for(let side of [-1,1])cyl(p,side*.209,0,0,.078,.055,alloy,'x')
  }
  batchParts(p)
  items.push({p,b,h,kind,m,state:'road',z})
 }
 let stop=0,job=null,remaining=0,score=0,kg=0
 function spawn(){
  scrap(stop%2,3.54,.76);scrap(stop?0:3,3.97,1.89);scrap(2,-3.11,1.71)
 }
 spawn()
 const arcs=Array.from({length:2},()=>{
  const geo=new T.BufferGeometry().setFromPoints(Array.from({length:17},()=>new T.Vector3()))
  const a=add(scene,new T.Line(geo,new T.LineBasicMaterial({color:0x62fff4})))
  a.frustumCulled=false;a.visible=false;return a
 })
 const streaks=arcs.map(()=>Array.from({length:16},()=>{
  const m=mesh(scene,tube,0,0,0,.013,1,.013,flux)
  m.castShadow=m.receiveShadow=m.visible=false
  return m
 }))
 const axis=new T.Vector3(0,1,0),from=new T.Vector3(),to=new T.Vector3()
 const sparks=Array.from({length:56},()=>{
  const o=mesh(scene,new T.SphereGeometry(.022,5,4),0,0,0,1,1,1,lit)
  o.castShadow=false;o.visible=false;return {o,v:new T.Vector3(),ttl:0}
 })
 let cursor=0
 function burst(b){
  for(let i=0;i<14;i++){
   const a=sparks[cursor++%sparks.length];a.o.position.copy(b.position)
   a.v.set(rand()*4-2,rand()*3,rand()*4-2);a.ttl=.22+rand()*.21
  }
 }
 const light=add(chassis,new T.PointLight(0x44ffff,0,3),2.58,1.94,1.36)
 const work=add(chassis,new T.SpotLight(0xffdf9b,28,10,.54,.56),0,2.49,-1.42)
 work.target=add(scene,new T.Object3D(),0,0,-5)
 let lastHud=''
 function hud(){
  const key=[job?.message,run,score,kg,stop,items.map(o=>o.state)].join('|')
  if(lastHud===key)return
  lastHud=key
  const loose=items.filter(o=>o.state==='road')
  pull.disabled=!!job||run||!loose.some(o=>o.kind!==2)
  lift.disabled=!!job||run||!loose.some(o=>o.kind===2)
  drive.disabled=!!job||run
  drive.textContent=stop===2?'卸货重来':'下一堆 →'
  $('title').textContent='已装 '+score+' 件 · '+kg+' kg'
  $('speed').textContent='第 '+(stop+1)+' / 3 处'
  status.textContent=run?'驶往下一堆废料':job?job.message:loose.length===3?'左侧吊发动机 · 右侧吸废铁':loose.length?loose[0].kind===2?'还剩发动机 · 按 G 吊装':'还剩废铁 · 按 F 磁吸':stop===2?'拾荒结束 · '+kg+' kg 已装车':'本处清空 · 去下一堆'
 }
 function start(big){
  if(run||job)return
  const queue=items.filter(o=>o.state==='road'&&(o.kind===2)===big)
  if(!queue.length)return
  job={big,queue,t:0,message:big?'放下吊钩':'线圈通电'}
  yaw=big?-.63:.64;pitch=.69;zoom=1;hud()
 }
 pull.onclick=()=>start(false);lift.onclick=()=>start(true)
 drive.onclick=()=>{
  if(job||run)return
  if(stop===2)return location.reload()
  remaining=13;run=true;yaw=.35;pitch=.77;zoom=1;hud()
 }
 onkeydown=e=>{
  if(e.repeat)return
  if(e.code==='KeyF')pull.click()
  if(e.code==='KeyG')lift.click()
  if(e.code==='KeyN')drive.click()
 }
 const smooth=v=>{v=T.MathUtils.clamp(v,0,1);return v*v*(3-2*v)}
 function spring(b,x,y,z,k){
  const p=b.position,v=b.velocity,c=1.9*Math.sqrt(k)
  b.force.set(b.mass*(k*(x-p.x)-c*v.x),b.mass*(k*(y-p.y)-c*v.y+9.81),b.mass*(k*(z-p.z)-c*v.z))
 }
 function hoist(t,o){
  const lower=smooth(t/.97)-smooth((t-1.08)/1.08)
  const swing=smooth((t-2.17)/1.65)-smooth((t-4.42)/1.51)
  const drop=smooth((t-3.82)/.29)-smooth((t-4.16)/.25)
  jib.rotation.y=PI*swing
  jib.scale.x=1-.51*swing
  hook.position.y=-1.56*lower+.74*smooth((t-1.08)/1.05)-.74*smooth((t-5.93)/.58)-.42*drop
  for(const r of ropes){
   const bottom=2.86+hook.position.y
   r.scale.y=3.95-bottom;r.position.y=(3.95+bottom)/2
  }
  if(t>=.97&&t<4.14){
   const a=1.99*jib.scale.x
   spring(o.b,-1.12-a*cos(jib.rotation.y),1.89+hook.position.y,1.71+a*sin(jib.rotation.y),485)
   job.message=t<2.17?'绞盘收绳':t<3.82?'回转吊臂':'下放发动机'
  }else if(t>=4.14){job.message='松钩 · 吊臂复位';release(o)}
  return t>=6.51
 }
 function attract(t,o){
  const b=o.b,p=b.position
  const up=smooth((t-.57)/.64),across=smooth((t-1.09)/.75)
  const z=o.z<1? .97:1.75
  if(t<2.22){
   spring(b,2.73-2.25*across,1.81+1.08*up,z,590/b.mass)
   if(t<.25)b.torque.z=1.1
   job.message=t<.65?'磁吸牵引':t<1.1?'抬升废铁':'送入车斗'
   if(t>.47&&!o.flash){o.flash=true;burst(b)}
   light.intensity=4+sin(t*38)*1.7;flux.emissiveIntensity=4+sin(t*32)
   arcs.forEach((a,i)=>{
    const pos=a.geometry.attributes.position
    a.visible=true
    for(let j=0;j<=16;j++){
     const f=j/16,s=sin(f*PI)
     pos.setXYZ(j,2.42+(p.x-2.42)*f,1.8+(p.y-1.8)*f+s*(.15+rand()*.055),(.967+i*.786)*(1-f)+p.z*f+s*(rand()-.5)*.09)
    }
    streaks[i].forEach((m,j)=>{
     from.fromBufferAttribute(pos,j);to.fromBufferAttribute(pos,j+1)
     m.visible=true;m.position.lerpVectors(from,to,.5)
     to.sub(from);m.scale.y=to.length()+.008
     m.quaternion.setFromUnitVectors(axis,to.normalize())
    })
    pos.needsUpdate=true
   })
  }else{
   release(o);job.message='断电 · 自由落下'
   arcs.forEach(a=>a.visible=false);streaks.forEach(row=>row.forEach(m=>m.visible=false));light.intensity=0;flux.emissiveIntensity=1.7
  }
  return t>2.91
 }
 function release(o){
  if(o.state==='road')o.state='fall'
 }
 function advance(dt){
  if(job){
   job.t+=dt
   const o=job.queue[0]
   if(job.big?hoist(job.t,o):attract(job.t,o)){
    job.queue.shift();job.t=0
    if(!job.queue.length)job=null
   }
  }
  world.step(dt)
  const supported=new Set([bed])
  for(let pass=0;pass<items.length;pass++){
   const before=supported.size
   for(const {bi,bj} of world.contacts){
    if(supported.has(bi)&&bj.mass)supported.add(bj)
    if(supported.has(bj)&&bi.mass)supported.add(bi)
   }
   if(before===supported.size)break
  }
  for(const o of items){
   const p=o.b.position
   if(o.state==='fall'&&supported.has(o.b)&&Math.abs(p.x)<.97&&p.z>.26&&p.z<2.43){
    o.state='loaded';score++;kg+=o.m;burst(o.b)
   }
   if(o.state==='loaded'&&p.y<1.15){o.state='lost';score--;kg-=o.m}
  }
 }
 let accumulator=0
 view.simulate=dt=>{
  dirty=true
  if(run){
   view.speed=Math.min(7,Math.sqrt(remaining*14),remaining/dt||0)
   const step=view.speed*dt
   remaining-=step
   for(const o of items)if(o.state!=='loaded')o.b.position.z+=step
   if(remaining<.001){
    run=false
    for(let i=items.length-1;i>=0;i--)if(items[i].state!=='loaded'){
     world.removeBody(items[i].b);scene.remove(items[i].p);items.splice(i,1)
    }
    stop++;spawn()
   }
  }
  accumulator+=dt
  while(accumulator>=1/120){advance(1/120);accumulator-=1/120}
  for(const o of items){o.p.position.copy(o.b.position);o.p.quaternion.copy(o.b.quaternion)}
  for(const a of sparks){
   a.ttl-=dt;a.o.visible=a.ttl>0
   if(a.o.visible){a.v.y-=9.81*dt;a.o.position.addScaledVector(a.v,dt);a.o.scale.setScalar(a.ttl*3)}
  }
  hud()
 }
 view.frame=()=>Math.max(13.8,16/cam.aspect)
 view.target=()=>[0,1.39,.33]
 yaw=.23;pitch=.76;hud()

}

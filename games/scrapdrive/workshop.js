'use strict'
function buildWorkshop(){
 const rear=1.89,pivot=group(wagon,0,0,rear),p=new T.Group()
 const stop={p,k:5,x:3.45,s:124,passed:false,factory:true,name:'工厂车厢'}
 const pin=group(wagon)
 box(pin,0,.66,1.708,.158,.128,.47,steel)
 cyl(pin,0,.744,rear,.105,.146,brass)
 const hull=group(p),safety=patina(0xce5927)
 p.visible=false;scene.add(p);contact(p,4.56)
 // Tandem running gear shares the hitch coordinates with the driving model.
 box(hull,0,.65,0,2.06,.34,3.01,graphite)
 for(const z of [-.47,.56])cyl(hull,0,.43,z,.105,2.18,iron,'x')
 cyl(hull,0,.686,-drawbar,.131,.134,steel)
 cyl(hull,0,.77,-drawbar,.104,.055,brass)
 const workLight=new T.MeshBasicMaterial({color:0x693927})
 rolledPanel(hull,0,.8,0,2.03,1.27,3.01,.12,safety)
 rolledPanel(hull,0,1.97,-.838,1.97,.513,1.314,.096,steel)
 box(hull,0,2.492,-.83,2.012,.088,1.352,safety)
 box(hull,0,2.075,.702,2.02,.137,1.584,graphite)
 for(const d of [-1,1]){
  beam(hull,[0,.66,-drawbar],[d*.79,.57,-1.4],.122,steel)
  for(const z of [-.47,.56]){
   const wheel=model(1)
   wheel.name='trailerWheel';wheel.position.set(d*1.04,.43,z)
   wheel.rotation.z=PI/2;wheel.scale.setScalar(1.37);p.add(wheel)
  }
  box(hull,d*1.09,.937,.045,.419,.123,1.98,steel)
  for(const end of [-1,1]){
   box(hull,d*1.09,.813,.045+end*1.101,.419,.111,.39,safety).rotation.x=end*.8
   box(hull,d*1.016,1.384,end*1.385,.148,1.47,.172,graphite)
   for(const y of [.81,1.92])cyl(hull,d*1.097,y,end*1.385,.05,.032,alloy,'x')
  }
  box(hull,d*1.049,1.457,-.56,.066,.852,1.184,iron)
  for(let j=0;j<6;j++)box(hull,d*1.102,1.164+j*.117,-.56,.121,.058,1.051,steel).rotation.z=d*.32
  box(hull,d*1.073,1.5,.64,.104,.883,.907,graphite)
  for(let j=-1;j<=1;j++)cyl(hull,d*1.158,1.5,.638+j*.224,.084,.656,j===0?brass:alloy)
  for(const y of [1.23,1.766])box(hull,d*1.234,y,.64,.065,.067,.818,iron)
  box(hull,d*1.045,1.986,.024,.046,.108,2.48,paint)
  for(let j=-6;j<=6;j++)box(hull,d*1.076,1.986,j*.18,.024,.121,.085,iron).rotation.x=.56
  for(let j=0;j<3;j++)box(hull,d*1.013,2.296,-1.2+j*.36,.044,.202,.292,workLight)
  // Exhaust stacks sit above the short, raised engine housing.
  const x=d*.774
  cyl(hull,x,2.849,-1.155,.162,.754,graphite)
  cyl(hull,x,2.768,-1.155,.188,.413,safety)
  for(const y of [2.594,2.947,3.23])cyl(hull,x,y,-1.155,.202,.062,alloy)
  cyl(hull,x,3.27,-1.155,.144,.035,iron)
  box(hull,d*.914,2.211,.708,.08,.167,1.507,safety)
  box(hull,d*.884,1.304,1.535,.191,1.433,.121,steel)
  cyl(hull,d*.887,1.846,1.621,.09,.062,workLight,'z')
  box(hull,d*.858,.729,1.594,.219,.122,.123,scarlet)
 }
 // Transverse compressor and feed pipes.
 cyl(hull,0,2.778,-.502,.244,1.48,scarlet,'x')
 for(const d of [-1,1]){
  cyl(hull,d*.493,2.778,-.502,.262,.091,graphite,'x')
  cyl(hull,d*.744,2.778,-.502,.185,.086,alloy,'x')
  hose(hull,copper,.047,[d*.765,2.779,-.5],[d*.93,2.77,-.484],[d*.946,2.73,-.114],[d*.833,2.24,.238])
 }
 for(let j=-2;j<=2;j++)box(hull,j*.176,2.558,-1.123,.105,.058,.52,iron)
 // Oversized cooling fan with a fixed safety cage.
 const fan=group(p,0,2.267,.687)
 cyl(hull,0,2.158,.687,.752,.128,steel)
 cyl(hull,0,2.226,.687,.689,.044,rubber)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  box(fan,.386*sin(a),0,.386*cos(a),.179,.052,.475,alloy).rotation.y=a+.35
 }
 cyl(fan,0,.043,0,.169,.099,safety)
 cyl(fan,0,.103,0,.088,.031,brass)
 for(const r of [.399,.677])mesh(hull,new T.TorusGeometry(r,.022,6,40),0,2.374,.687,1,1,1,graphite).rotation.x=PI/2
 for(const d of [-1,1])box(hull,0,2.377,.687,.036,.042,1.39,graphite).rotation.y=d*PI/4
 box(hull,0,1.35,1.549,1.53,1.176,.081,iron)
 for(let j=0;j<8;j++)box(hull,0,.898+j*.132,1.601,1.38,.108,.066,steel)
 badge(hull,'FORGE',1.14,.31,0,1.576,1.641,0)
 box(hull,0,.609,1.56,2.19,.134,.203,graphite)
 batchParts(fan)
 batchParts(hull)
 const rolling=[]
 for(const base of [wagon,p])base.traverse(m=>{if(m.name==='trailerWheel')rolling.push(m)})
 let attached=false
 function attach(angle=0){
  attached=true;pivot.add(p);p.position.set(0,0,drawbar);p.rotation.set(0,0,0)
  pivot.rotation.y=angle;p.visible=true;view.tail=hitchSpan+rear+drawbar
 }
 function update(dt){
  if(wagon.visible&&run)for(const wheel of rolling){
   if(!attached&&wheel.parent===p)continue
   wheel.rotateY(dt*view.wheelSpeed/.43)
  }
  if(!attached){
   p.position.set(stop.x-pos,0,travel-stop.s)
   p.visible=false
  }else{
   const working=livingRoom.batch?.left>0
   fan.rotation.y+=dt*(working?8.4:1.65)
   workLight.color.setHex(working?0xffb734:0x693927)
  }
 }
 function detach(){
  scene.add(p);attached=false;stop.passed=false;p.rotation.set(0,0,0)
  pivot.rotation.y=0;update(0)
 }
 return {stop,rear,pivot,attach,detach,update,get attached(){return attached}}
}

// Capture only the fixed surfaces and lights. Keep moving people out of reflections.
function workshopReflections(){
 const studio=new T.Scene(),geometry=new T.BoxGeometry()
 studio.background=new T.Color(.065,.059,.052)
 function panel(x,y,z,w,h,d,r,g,b){
  const material=new T.MeshBasicMaterial({color:new T.Color(r,g,b),toneMapped:false})
  add(studio,new T.Mesh(geometry,material),x,y,z).scale.set(w,h,d)
 }
 panel(0,-.65,0,2.3,.04,3.2,.095,.068,.05)
 panel(0,.74,0,2.2,.02,3.1,.33,.48,.69)
 panel(0,.03,-1.49,2.1,1.3,.04,.05,.14,.13)
 panel(0,.22,1.51,2.1,.84,.02,.43,.48,.56)
 for(const d of [-1,1]){
  panel(d,0,0,.02,1.22,3,.065,.11,.1)
  panel(.98*d,.17,0,.025,.16,2.85,1.37,1.26,1.06)
  panel(.64*d,.7,0,.17,.02,2.62,2.65,3.85,5.6)
  panel(.69*d,.35,-1.31,.17,.31,.13,7,3.1,.6)
 }
 panel(.62,.07,-.84,.46,.21,.45,3.5,.6,.08)
 const pmrem=new T.PMREMGenerator(renderer)
 try{return pmrem.fromScene(studio,0,.05,5).texture}
 finally{
  pmrem.dispose()
  geometry.dispose()
  studio.children.forEach(o=>o.material.dispose())
 }
}

// Local finishes keep the road vehicles and the inventory models unchanged.
function finishWorkshop(room){
 function surface(kind){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const c=canvas.getContext('2d')
  let seed=173
  function noise(){seed=seed*16807%2147483647;return seed/2147483647}
  const grain=kind==='wood',cast=kind==='cast'
  const wash=c.createLinearGradient(0,0,0,256)
  for(const [stop,tone] of [[0,'#947965'],[.045,'#ffeecf'],[.17,'#fff9ec'],[.72,'#dacbbb'],[.97,'#ad9276'],[1,'#71604c']])wash.addColorStop(stop,tone)
  c.fillStyle=wash;c.fillRect(0,0,256,256)
  for(let i=0;i<(grain?145:850);i++){
   const x=noise()*256,y=noise()*256
   c.strokeStyle=noise()>.6?'#fff2cc75':cast?'#24180f46':'#42261138'
   c.lineWidth=.5+noise()*1.7
   c.beginPath()
   if(grain){
    c.moveTo(0,y);c.bezierCurveTo(x,y+noise()*18,170,y-7,256,y+4)
   }else{
    c.moveTo(x,y);c.lineTo(x+noise()*(cast?4:12),y+noise()*2)
   }
   c.stroke()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 const maps={wood:surface('wood'),cast:surface('cast'),paint:surface('paint')}
 const finishes=new Map()
 function finish(src,color,kind,roughness,metalness){
  const map=maps[kind]
  const material=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.0015,roughness,metalness,envMapIntensity:1.12})
  // Use the existing surface sample for finish variation, including instanced parts.
  if(metalness>.2){
   material.onBeforeCompile=shader=>{
    shader.uniforms.shopMetal={value:metalness}
    shader.fragmentShader='uniform float shopMetal;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     vec2 border=min(vMapUv,1.-vMapUv);
     float edge=min(border.x,border.y);
     float grain=sampledDiffuseColor.g;
     float rubbed=(1.-smoothstep(.012,.083,edge)) * smoothstep(.24,.65,grain);
     float grime=1.-smoothstep(.18,.65,grain);
     roughnessFactor=clamp(roughnessFactor+.23*grime-.16*rubbed,.19,.91);
     diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.29*grime),vec3(.59,.55,.47),rubbed*.33);
     metalnessFactor=mix(metalnessFactor,.78,rubbed*(1.-shopMetal));
    `)
   }
   material.customProgramCacheKey=()=>'workshop-wear-v1'
  }
  finishes.set(mat(src),material)
 }
 finish(paint,0xffb334,'paint',.36,.32)
 finish(petrol,0x277b73,'paint',.39,.34)
 finish(green,0x39897b,'paint',.38,.32)
 finish(steel,0x5a5b5b,'cast',.49,.63)
 finish(iron,0x323235,'cast',.56,.49)
 finish(0x363b3c,0x514d47,'cast',.62,.44)
 finish(0x995632,0xad6941,'wood',.85,0)
 finish(0xb5743e,0xe29855,'wood',.79,0)
 finish(brass,0xcd8a45,'paint',.32,.7)
 finish(0xc47743,0xe2894b,'paint',.33,.73)
 finish(rust,0xb75531,'cast',.85,.06)
 finish(scarlet,0xa9321d,'paint',.44,.34)
 finish(rubber,0x242124,'cast',.91,0)
 finish(graphite,0x343032,'cast',.76,.08)
 finish(alloy,0xb6c6d3,'cast',.34,.65)
 finish(chrome,0xb4c1ce,'paint',.33,.74)
 room.traverse(o=>{if(finishes.has(o.material))o.material=finishes.get(o.material)})
}

function smithOutfit(npc){
 const sphereGeo=new T.SphereGeometry(1,16,12)
 const crown=group(npc.head),braid=group(crown,0,.014,-.168)
 const auburn=new T.MeshStandardMaterial({color:0x953819,roughness:.63})
 const glass=new T.MeshStandardMaterial({color:0x175768,roughness:.12,metalness:.58,envMapIntensity:1.9})
 function curl(parent,x,y,z,w,h,d,color){
  return mesh(parent,sphereGeo,x,y,z,w,h,d,color)
 }
 // Sweep tapered locks around a curved spine. Vertex tint darkens the roots
 // and the grooves between braided strands without adding separate meshes.
 const hair=new T.MeshStandardMaterial({vertexColors:true,roughness:.56})
 function strand(parent,color,width,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const geo=new T.TubeGeometry(curve,20,1,10,false)
  const pos=geo.attributes.position,tint=[],base=new T.Color(color)
  for(let k=0;k<=20;k++){
   const u=k/20,center=curve.getPointAt(u)
   const radius=width*(.04+.96*Math.pow(sin(PI*(.11+.89*u)),.56))*(1-.25*u)
   for(let j=0;j<=10;j++){
    const index=k*11+j,v=new T.Vector3().fromBufferAttribute(pos,index)
    v.sub(center).multiplyScalar(radius).add(center)
    pos.setXYZ(index,v.x,v.y,v.z)
    const tone=(.68+.32*sin(PI*u))*(.92+.08*cos(j*PI*.8))
    tint.push(base.r*tone,base.g*tone,base.b*tone)
   }
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.computeVertexNormals()
  mesh(parent,geo,0,0,0,1,1,1,hair)
 }
 curl(crown,0,.086,-.049,.187,.163,.18,auburn)
 for(let i=-3;i<=3;i++){
  const x=.047*i,y=.218-.008*i*i
  strand(crown,i%2?0xad411a:0xd76024,.056,[
   [x*.66+.04,.137,.138],[x+.02,y,.052],[x,y+.006,-.067],
   [x*.91,.133,-.174],[x*.32,.04,-.231]])
 }
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const z=.05-i*.067
   strand(crown,i%2?0x9f3415:0xc74c1a,.059,[
    [side*.124,.17,z+.04],[side*.17,.098,z],[side*.18,.02,z-.04],
    [side*.143,-.039,z-.095],[side*.061,-.068,-.212]])
  }
  strand(crown,0xd8581e,.047,[[side*.052,.133,.114],[side*.116,.083,.117],[side*.143,.039,.09],[side*.14,-.064,.087],[side*.122,-.112,.106]])
  const lens=group(crown,side*.084,.154,.156)
  lens.rotation.set(-.35,side*.36,0)
  cyl(lens,0,0,0,.081,.056,iron,'z')
  cyl(lens,0,0,.032,.073,.021,brass,'z')
  cyl(lens,0,0,.045,.058,.014,glass,'z')
  box(lens,-.017,.019,.055,.047,.01,.006,cream).rotation.z=.63
  batchParts(lens)
  hose(crown,0x45281f,.021,[side*.147,.147,.122],[side*.205,.115,0],[side*.182,.105,-.124],[side*.12,.126,-.186])
  cyl(crown,side*.22,.113,-.018,.026,.015,brass,'x')
  cyl(crown,side*.23,.113,-.018,.011,.012,iron,'x')
 }
 box(crown,0,.155,.17,.057,.032,.032,brass)
 for(const side of [-1,1]){
  const points=[]
  for(let i=0;i<=16;i++){
   const u=i/16
   points.push([side*.039*sin(PI*4*u),.035-.455*u,-.066-.216*u+side*.028*cos(PI*4*u)])
  }
  strand(braid,side>0?0xc9551e:0x963415,.064,points)
 }
 cyl(braid,0,-.367,-.255,.057,.048,brass)
 strand(braid,0xb94719,.061,[[0,-.379,-.26],[.007,-.429,-.284],[.018,-.495,-.287],[-.016,-.53,-.26]])
 batchParts(braid);batchParts(crown)
 let swing=0,speed=0,previousYaw=null
 function pose(on,phase=0,dt=0,stride=0){
  const yaw=npc.hero.rotation.y
  const delta=previousYaw===null?0:yaw-previousYaw
  previousYaw=on?yaw:null
  // Spring trails turns and settles as she comes to a stop.
  const goal=clamp(-Math.atan2(sin(delta),cos(delta))*1.9,-.49,.49)
  let remaining=Math.min(dt,.08)
  while(remaining>0){
   const step=Math.min(remaining,.008)
   speed+=((goal-swing)*160-speed*16)*step
   swing+=speed*step
   remaining-=step
  }
  if(!on)swing=speed=0
  crown.visible=on
  braid.rotation.x=-.33+.036*sin(phase*3)+.12*stride
  braid.rotation.y=swing+.035*sin(phase*2)
 }
 pose(false)
 return pose
}

// Cutaway at the same floor scale as the living trailer.
function workshopRoom(showcase){
 const room=group(showcase),machines=[]
 room.visible=false
 box(room,0,-.071,0,2.07,.144,3.04,steel)
 for(let i=-4;i<=4;i++)box(room,i*.212,.019,0,.203,.027,2.91,graphite)
 box(room,0,.405,-1.475,2.035,.869,.067,petrol)
 for(let i=-6;i<=6;i++)box(room,i*.146,.35,-1.431,.064,.678,.038,steel)
 for(const d of [-1,1]){
  box(room,d*.982,.188,0,.065,.361,2.987,petrol)
  box(room,d*.98,.389,0,.084,.046,3,paint)
  box(room,d*.284,.036,0,.025,.009,2.93,paint)
  for(let j=0;j<10;j++)box(room,d*.649,.049,1.246+j*.019,.55,.025,.012,iron)
 }
 badge(room,'FORGE',.429,.11,0,.663,-1.362,0)

 function machine(x,z,name,desc){
  const m=group(room,x,.046,z)
  box(m,0,.079,0,.586,.141,.652,steel)
  machines.push({x,z,name,desc,m})
  return m
 }
 const rollers=[]
 const mill=machine(-.614,-.836,'粉碎机','双辊料斗 · 拆分废旧零件')
 box(mill,0,.268,0,.529,.275,.564,paint)
 for(const d of [-1,1]){
  const roll=group(mill,.126*d,.495,0);rollers.push(roll)
  cyl(roll,0,0,0,.108,.445,graphite,'z')
  for(let i=0;i<5;i++)box(roll,.099*cos(i*1.257),.099*sin(i*1.257),0,.04,.04,.44,brass)
  for(let j=-2;j<=2;j++)cyl(roll,0,0,j*.084,.12,.044,alloy,'z')
  for(let i=0;i<9;i++)for(let j=-2;j<=2;j++){
   const a=i*2*PI/9+j*.23
   box(roll,.117*cos(a),.117*sin(a),j*.084,.036,.046,.041,chrome).rotation.z=a
  }
  batchParts(roll)
  box(mill,d*.256,.514,0,.053,.264,.541,scarlet).rotation.z=-d*.261
  box(mill,0,.495,d*.263,.538,.211,.042,paint)
 }
 const kiln=machine(.616,-.84,'熔炉','耐火炉膛 · 熔炼回收金属')
 cyl(kiln,0,.387,0,.263,.535,scarlet)
 for(const y of [.198,.562,.665])cyl(kiln,0,y,0,.281,.054,steel)
 cyl(kiln,0,.7,0,.213,.056,brass)
 box(kiln,0,.367,.257,.31,.227,.081,iron)
 box(kiln,0,.373,.299,.247,.156,.01,amberLamp)
 const gen=machine(-.614,.351,'发电机','燃油机组 · 为车厢供电')
 box(gen,0,.287,0,.481,.285,.561,green)
 box(gen,0,.447,0,.389,.058,.493,iron)
 for(let j=-4;j<=4;j++){
  box(gen,0,.481,j*.052,.354,.06,.026,alloy)
  box(gen,0,.512,j*.052,.341,.006,.012,chrome)
 }
 for(const d of [-1,1]){
  for(const z of [-.209,.21]){
   cyl(gen,d*.213,.439,z,.049,.043,steel)
   cyl(gen,d*.213,.468,z,.019,.021,brass)
  }
 }
 for(const d of [-1,1])cyl(gen,d*.224,.419,0,.036,.629,petrol,'z')
 const bench=machine(.616,.351,'加工台','台钳与钻床 · 加工车辆零件')
 box(bench,0,.234,0,.499,.269,.542,petrol)
 box(bench,0,.398,0,.605,.069,.661,brass)
 cyl(bench,0,.441,.052,.212,.018,iron)
 // Enamel, copper plumbing and bolted steel shared by all stations.
 const copper=0xc47743,wood=0x995632,edge=0xe3aa61
 const glow=new T.MeshBasicMaterial({color:0xffcb62})
 function hazard(p,x,y,z,n){
  box(p,x,y,z,n*.062,.068,.014,paint)
  for(let i=0;i<n;i++)box(p,x+(i-(n-1)/2)*.062,y,z+.009,.033,.074,.008,iron).rotation.z=-.48
 }
 function dial(p,x,y,z,r){
  cyl(p,x,y,z,r,.056,brass,'z')
  cyl(p,x,y,z+.031,r*.81,.012,cream,'z')
  box(p,x,y+r*.18,z+.041,r*.13,r,.009,scarlet).rotation.z=-.61
  cyl(p,x,y,z+.047,r*.16,.01,iron,'z')
 }
 // Raised tread plate along the aisle.
 for(let i=0;i<12;i++){
  const z=-1.34+i*.241
  box(room,0,.034,z,.531,.009,.237,0x363b3c)
  for(let j=-5;j<=5;j++)for(let k=-2;k<=2;k++)
   box(room,j*.045,.04,z+k*.044,.009,.004,.035,steel).rotation.y=(j+k)%2?.75:-.75
  for(const d of [-1,1])cyl(room,d*.244,.04,z-.095,.009,.005,brass)
 }
 for(const d of [-1,1]){
  const x=d*.975
  for(const z of [-.86,.39,1.1]){
   box(room,x*1.09,-.065,z,.178,.29,.46,rubber)
   for(let j=-4;j<=4;j++)box(room,x*1.09,.081,z+j*.051,.181,.027,.026,graphite)
  }
  for(const z of [-1.43,-.23,.79,1.45]){
   box(room,x,.233,z,.099,.418,.069,steel)
   cyl(room,x,.45,z,.022,.017,brass)
  }
  box(room,d*.703,-.065,1.532,.359,.17,.085,iron)
  for(const side of [-1,1])box(room,d*.703+side*.073,-.058,1.586,.129,.088,.03,side===d?amberLamp:new T.MeshBasicMaterial({color:0xff3617}))
  const lx=.69*d
  cyl(room,lx,.891,-1.31,.046,.185,glow)
  for(const y of [.785,.87,.985])cyl(room,lx,y,-1.31,.074,.021,iron)
  for(const s of [-1,1])box(room,lx+s*.053,.89,-1.275,.012,.196,.012,brass)
  add(room,new T.PointLight(0xff962c,.32,.88),lx,.91,-1.17)
  hose(room,copper,.024,[d*.92,.28,-1.34],[d*.92,.91,-1.34],[d*.856,.978,-1.34],[d*.69,.978,-1.34])
 }
 box(room,0,-.121,1.486,1.94,.254,.098,petrol)
 hazard(room,0,-.16,1.54,12)
 box(room,0,.671,-1.444,1.97,.683,.076,petrol)
 box(room,0,.871,-1.39,1.054,.292,.046,iron)
 for(let j=-3;j<=0;j++){
  const x=j*.098-.095
  cyl(room,x,.935,-1.341,.033,.028,chrome,'z')
  box(room,x,.862,-1.34,.027,.154,.024,alloy)
  box(room,x,.791,-1.34,.055,.038,.031,chrome)
 }
 dial(room,.151,.881,-1.337,.082);dial(room,.353,.881,-1.337,.069)
 for(const y of [.557,1.025]){
  cyl(room,0,y,-1.354,.024,1.26,copper,'x')
  for(const x of [-.47,0,.47])cyl(room,x,y,-1.354,.035,.036,brass,'x')
 }
 for(const m of machines){
  const shade=add(m.m,new T.Mesh(new T.PlaneGeometry(.92,1.05),contactMat),0,-.002,0)
  shade.rotation.x=-PI/2
  for(const d of [-1,1]){
   box(m.m,d*.274,.129,0,.047,.089,.682,iron)
   for(const z of [-.294,.294])cyl(m.m,d*.274,.179,z,.017,.017,chrome)
  }
 }
 hazard(mill,0,.568,.289,7)
 for(const d of [-1,1]){
  cyl(mill,d*.114,.451,.298,.082,.039,iron,'z')
  cyl(mill,d*.114,.451,.325,.043,.025,brass,'z')
  box(mill,d*.255,.309,.278,.035,.245,.053,steel)
 }
 for(const y of [.21,.52,.648,.714]){
  for(let i=0;i<14;i++){
   const a=i*PI/7
   box(kiln,.237*sin(a),y,.237*cos(a),.101,.067,.072,y>.69?copper:rust).rotation.y=a
  }
 }
 for(let i=0;i<10;i++){
  const a=i*PI/5
  if(i!==0)box(kiln,.268*sin(a),.412,.268*cos(a),.036,.433,.039,iron).rotation.y=a
 }
 cyl(kiln,0,.702,0,.206,.03,iron)
 for(const d of [-1,1])box(kiln,d*.067,.713,.256,.029,.077,.189,brass)
 box(kiln,0,.219,.344,.305,.116,.163,steel)
 box(kiln,0,.278,.344,.245,.011,.123,iron)
 box(gen,0,.287,.304,.437,.213,.05,petrol)
 dial(gen,.114,.294,.344,.076)
 for(let i=0;i<5;i++)box(gen,-.112,.227+i*.029,.335,.149,.014,.018,iron)
 for(const x of [-.16,.14]){
  cyl(gen,x,.494,-.15,.069,.21,steel)
  cyl(gen,x,.601,-.15,.074,.029,brass)
 }
 hose(gen,copper,.026,[-.21,.26,.299],[-.267,.51,.206],[-.244,.543,-.284],[.186,.559,-.272],[.234,.284,-.235])
 box(bench,0,.81,.084,.564,.111,.304,paint)
 hazard(bench,0,.806,.241,6)
 cyl(bench,0,.912,.06,.094,.124,steel)
 cyl(bench,0,.98,.06,.087,.023,alloy)
 hose(bench,rubber,.022,[.074,.934,.06],[.231,.984,.037],[.27,.844,-.176],[.252,.31,-.226])
 for(const d of [-1,1]){
  cyl(bench,d*.233,.868,.184,.026,.024,brass)
  cyl(bench,d*.233,.48,.184,.052,.103,paint)
  cyl(bench,d*.234,.615,-.21,.036,.413,steel)
 }
 for(const o of machines)batchParts(o.m)
 batchParts(room)
 function blocked(x,z,from){
  if(mechanic&&mechanic.hero.parent===room){
   const p=mechanic.hero.position
   const distance=Math.hypot(x-p.x,z-p.z)
   if(distance<.179&&distance<Math.hypot(from.x-p.x,from.z-p.z))return true
  }
  return machines.some(m=>Math.abs(m.x-x)<.387&&Math.abs(m.z-z)<.424)}
 // One batch travels through the shop. The save contains only the step and remaining time.
 const [crusher,furnace,,press]=machines
 const outfeed={name:'传送带',x:.616,z:1.04},dock={name:'装卸箱',x:-.59,z:1.04}
 const steps=[
  [dock,'启动并取旧胎','取出原料'],
  [crusher,'投入旧胎','搬运中 · 旧轮胎'],
  [crusher,'粉碎中','分离橡胶和废铁',4],
  [crusher,'取出碎料','橡胶 ×3 · 废铁 ×1'],
  [furnace,'放入废铁','橡胶已留存 · 废铁 ×1'],
  [furnace,'熔炼中','橡胶 ×3 · 废铁熔炼',6],
  [furnace,'取出钢锭','钢锭 ×1 · 橡胶 ×3'],
  [press,'制造强化轮胎','钢锭 ×1 + 橡胶 ×3'],
  [press,'加工中','正在压制新胎',7],
  [outfeed,'输送成品','已预留 1 格',2.4],
  [outfeed,'接收宽胎','成品离开压台'],
  [dock,'搬回仓库','正在入库']
 ]
 const batch={step:0,left:0,made:0}
 Object.defineProperty(workshop,'reserved',{get:()=>Number(batch.step>0)})
 const input=()=>bag.find(eligible)
 const useSorted=()=>factoryGear.materials()&&roomLeft()>0
 const busy=()=>batch.left>0
 const target=()=>steps[batch.step][0]
 const label=()=>!batch.step&&useSorted()?'取分拣材料':steps[batch.step][1]
 const arrived=actor=>Math.hypot(actor.position.x-target().x,actor.position.z-target().z)<.65
 // One explicit order per tyre. Returning to manual control preserves the current station.
 let mechanic,workTime=0,gait=0,walkBlend=0,armBlend=0,lean=0
 const crew={joined:false,order:false,routine:0,elapsed:0,soup:0}
 function worker(){
  if(!mechanic){
   mechanic=createScavenger()
   mechanic.poseSmith=smithOutfit(mechanic)
   mechanic.applyLook({code:'23121221',gender:1,dye:2})
   const h=mechanic.hero
   room.add(h);h.scale.set(.246,.265,.265);h.position.set(-.174,.038,.798)
   const tag=document.createElement('canvas')
   tag.width=240;tag.height=80
   const ctx=tag.getContext('2d')
   ctx.fillStyle='#113432';ctx.beginPath();ctx.roundRect(4,4,232,72,32);ctx.fill()
   ctx.strokeStyle='#83dbbf';ctx.lineWidth=5;ctx.stroke()
   ctx.fillStyle='#fff2bf';ctx.font='bold 52px sans-serif';ctx.textAlign='center'
   ctx.fillText('阿岚',120,59)
   const map=new T.CanvasTexture(tag)
   map.colorSpace=T.SRGBColorSpace
   const badge=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,toneMapped:false}))
   badge.renderOrder=12;badge.position.y=2.56;badge.scale.set(1.57,.52,1)
   h.add(badge);mechanic.badge=badge
   const scarf=group(mechanic.torso,0,1.348,.015)
   cyl(scarf,0,0,0,.209,.075,paint)
   box(scarf,.101,-.098,.192,.087,.211,.049,paint).rotation.z=.32
  }
  return mechanic.hero
 }
 function assign(){
  if(batch.step>=9||!crew.joined||crew.soup===1||factoryGear.lineOwnsPress())return
  crew.order=!crew.order
  workTime=0
 }
 const needsFuel=()=>!workingDevice('motor')
 const eligible=o=>o.k===1&&o.l===1&&!o.broken&&!o.rare
 const shortfall=fuel=>!input()&&!useSorted()?'需要普通 1 级旧胎 · 破损和稀有胎不会消耗':needsFuel()&&fuel.fuel<1?'缺燃料 · 行驶 60 米补给或接入发电机':''
 let lastResult=0
 function crewTick(dt,bed,fuel){
  clockWork+=dt
  lastResult=Math.max(0,lastResult-dt)
  if(crew.order&&!batch.step&&(!bed||shortfall(fuel))){crew.order=false;say('阿岚停工 · '+(!bed?'请重新摆床':shortfall(fuel)))}
  if(crew.joined&&!crew.order){
   if(mechanic?.protected){
    mechanic.applyLook({code:'23121221',gender:1,dye:2})
    mechanic.hero.scale.set(.246,.265,.265)
    mechanic.soil(0)
    mechanic.poseSmith(false)
    mechanic.protected=false
   }
   return
  }
  const active=crew.order
  if(!active&&!room.visible)return
  const h=worker(),p=h.position
  if((active||!crew.joined)&&!mechanic.protected){
   mechanic.applyLook({code:'23121021',gender:1,dye:2})
   for(const slot of [0,5,6])mechanic.parts[slot].forEach(o=>o.visible=false)
   mechanic.hideHair()
   mechanic.head.scale.set(1.68,1.62,1.62)
   mechanic.protected=true
   h.scale.set(.393,.404,.404)
  }
  if(h.parent!==room){
   room.add(h);p.set(-.18,.038,1.19);h.rotation.set(0,PI,0)
   h.visible=mechanic.badge.visible=true
  }
  mechanic.badge.visible=!active
  const goal=active?waypoint():{x:-.174,z:.798}
  if(active&&batch.step===5)goal.z+=.104
  // Stay in the centre aisle when walking out of the recruitment bay.
  const dx=goal.x-p.x,dz=p.x<-.225&&active?0:goal.z-p.z,d=Math.hypot(dx,dz)
  const moving=d>.009,operating=active&&!moving&&!busy()
  const tending=active&&!moving&&busy()&&batch.step<9
  if(moving){
   const f=Math.min(1,dt*.64/d)
   p.x+=dx*f;p.z+=dz*f;gait+=d*f*21
   workTime=0
  }
  const a=(moving?Math.atan2(dx,dz):active?Math.sign(goal.x)*(batch.step===5?1.02:1.31):.43)-h.rotation.y
  h.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-15*dt))
  let acting=operating
  if(operating){
   workTime+=dt
   if(workTime>=.9){
    workTime=0
    acting=false
    act(fuel,h)
   }
  }
  if(!room.visible)return
  const loaded=active&&[1,4,7,11].includes(batch.step)
  const blend=1-Math.exp(-dt*14)
  const stroke=acting?sin(PI*workTime/.9):0
  const pour=tending&&batch.step===5
  const cycle=tending?1-batch.left/steps[batch.step][3]:0
  const press=tending&&batch.step===8?sin(cycle*PI*3)**4:0
  const effort=pour?smooth((cycle-.32)*4)*(1-smooth((cycle-.83)*6)):press
  walkBlend+=(+moving-walkBlend)*blend
  armBlend+=((operating?.43+.55*stroke:pour?.82:tending?.41:0)-armBlend)*blend
  lean+=((operating?.28*stroke:tending?.045+.14*effort:.01)-lean)*blend
  const side=Math.sign(goal.x)
  const rest=tending&&!pour?sin(PI*smooth((cycle-.16)/.48)):0
  const inspect=tending&&batch.step===8?smooth((cycle-.74)*4):0
  mechanic.animate({phase:gait,stride:walkBlend,pace:3*walkBlend,clock:clockWork,load:+loaded,
   bend:lean,reach:armBlend,stroke:operating?sin(2*PI*workTime/.9):effort*.52,raise:0,stepOff:0,
   focus:armBlend,lookSide:side*armBlend,working:loaded||operating||tending,haul:+loaded,
   wipe:batch.step===8?rest:0,stretch:batch.step===2?rest:0,
   ...(acting?jobPose(workTime/.9,loaded):{})})
  mechanic.head.rotation.x+=inspect*.19
  mechanic.poseSmith(active||!crew.joined,clockWork,dt,+moving)
  if(mechanic.protected){
   mechanic.head.rotation.x-=.26-.17*armBlend+.035*sin(clockWork*3)
   if(tending)mechanic.head.rotation.y-=side*(.14+.095*sin(cycle*PI*2))
  }
 }
 let clockWork=0
 function crewPrompt(bed,space,fuel){
  const b=$('crewOrder'),s=batch.step
  b.hidden=s>=9;b.disabled=false
  if(crew.order){
   setHudText('crewOrder','我来接手')
   $('roomUse').hidden=true
  }else if(crew.soup===1){
   b.disabled=true;setHudText('crewOrder','阿岚在做饭')
  }else if(!bed){
   setHudText('crewOrder',space?(crew.joined?'重新安置床位':'安床招募 · 1/2'):'车厢缺床位')
   b.disabled=!space
  }else if(!crew.joined){
   setHudText('crewOrder','招募阿岚 · 2/2')
  }else{
   setHudText('crewOrder',s?'交给阿岚':'委托阿岚做 1 条')
   b.disabled=!s&&!!shortfall(fuel)
  }
 }
 function deliver(){
  // A legacy batch may not have reserved its slot. Never discard the tyre.
  if(job||roomLeft()<0)return
  const delegated=crew.order
  const part={k:1,l:2,forged:true,p:model(1)}
  batch.step=0;batch.left=0;batch.made++
  crew.order=false;workTime=0
  bag.push(part);bag.forEach(stow);selected=bag.length-1
  journey?.missions.mark('tire')
  if(!delegated&&!factoryGear.lineOwnsPress())proficiency.gain('making',5)
  if(delegated){
   journey?.missions.mark('shift')
   crew.routine=0;crew.elapsed=0
  }
  lastResult=5
  say((delegated?'阿岚 · ':'')+'2 级宽胎已入库 · 打开改装可安装',4)
  tripSave.write()
 }
 function deliveredBlock(fuel){
  if(batch.step||crew.order||job)return '压胎机忙'
  if(roomLeft()<1)return '仓库已满'
  if(needsFuel()&&fuel.fuel<1)return '等待燃料'
  return ''
 }
 function pressDelivered(fuel){
  if(deliveredBlock(fuel))return false
  if(needsFuel())fuel.fuel--
  batch.step=8;batch.left=steps[8][3];lastResult=0
  return true
 }
 function act(fuel,actor){
  if(arrived(actor))transfer(fuel,batch.step)
 }
 // A transport controller can request the same handoff as a worker.
 // Reject stale requests before taking stock or paying for power.
 function transfer(fuel,expected){
  if(expected!==batch.step||busy())return
  if(batch.step===0){
   const sorted=useSorted()
   if(shortfall(fuel))return
   if(sorted){
    factoryGear.takeMaterials();batch.step=7
   }else consume(input())
   if(needsFuel())fuel.fuel--
   selected=clamp(selected,0,Math.max(0,bag.length-1))
   bag.forEach(stow)
   lastResult=0
  }
  if(batch.step===11)return deliver()
  if(batch.step===9)return
  batch.step++
  batch.left=steps[batch.step][3]||0
  tripSave.write()
 }
 let assisted=0
 const rate=()=>{
  const manual=!crew.order&&!factoryGear.lineOwnsPress()
  const power=workingDevice('motor')&&marketDevice('motor').condition==='rare'?1.5:1
  return power*(1+assisted)/(manual?proficiency.makingPeriod():1)
 }
 function advance(dt,helper=0){
  assisted=helper
  if(busy()){
   batch.left=Math.max(0,batch.left-dt*rate())
   if(busy())return
   if(batch.step!==9){
    batch.step++
    batch.left=steps[batch.step][3]||0
    if(!crew.order&&!room.visible&&batch.step<9)say('工厂 · '+label(),3)
    tripSave.write()
    return
   }
  }
  if(batch.step===9&&!busy()){
   if(!crew.order)return deliver()
   batch.step=10;tripSave.write()
  }
 }
 const stage=()=>batch.step>=9?4:Math.ceil(batch.step/3)
 const seconds=()=>Math.ceil(batch.left/rate())
 function prompt(actor,fuel){
  const s=batch.step,phase=stage(),missing=!s&&shortfall(fuel)
  const stock=bag.filter(eligible).length
  const power=needsFuel()?'燃料 '+fuel.fuel:'发电机供电'
  const status=busy()?label()+' '+seconds()+' 秒':label()
  setHudText('vitals',s?(crew.order?'阿岚 · ':s===9?'自动 · ':'手动 · ')+status:'普通旧胎 '+stock+'　'+power)
  const tip=s>=9&&roomLeft()<0?'成品待入库 · 请回公路腾出仓库空间':
   s?steps[s][2]+(crew.order?' · 可离开':''):lastResult>0?'✓ 宽胎已入库 · 点查看成品可改装':
   missing||('消耗 1 条旧胎'+(needsFuel()?' + 1 燃料':'')+' · 沙地不减速')
  $('lifeNote').hidden=false
  setHudText('lifeNote',tip)
  setHudText('lineTotal','已制 '+batch.made+' 条')
  const stages=$('lineStages').children
  for(let i=0;i<stages.length;i++){
   const node=stages[i]
   const state=i<phase||!s&&lastResult>0?'done':i===phase?'current':''
   if(node.className!==state)node.className=state
  }
  const button=$('roomUse')
  button.hidden=!!missing||busy()||crew.order||s>=9
  if(!button.hidden)setHudText('roomUse',s?label():'亲手造胎')
  $('lineProgress').hidden=false
  $('lineProgress').value=s?(s>=10?1:(s+(busy()?1-batch.left/steps[s][3]:0))/10):lastResult>0?1:0
 }
 const beacon=mesh(room,new T.OctahedronGeometry(.061),0,0,0,1,1.4,1,amberLamp)
 const oldTire=model(1),newTire=model(1)
 mill.add(oldTire);bench.add(newTire)
 const tyreRim=cyl(newTire,0,.094,0,.165,.039,paint)
 cyl(newTire,0,.119,0,.079,.026,steel)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  cyl(newTire,.124*cos(a),.119,.124*sin(a),.024,.014,iron)
  cyl(newTire,.124*cos(a),.129,.124*sin(a),.012,.009,chrome)
 }
 const chips=group(mill),bar=group(kiln)
 for(let i=0;i<13;i++)box(chips,.145*sin(i*7),.031*(i%3),.113*cos(i*4),.083,.062,.077,i%3?rubber:alloy).rotation.y=i
 box(bar,0,0,0,.372,.112,.157,alloy)
 batchParts(chips)
 const fire=new T.MeshBasicMaterial({color:0xff8d27})
 const pilot=cyl(kiln,0,.735,0,.173,.022,fire)
 const rotor=group(gen,-.11,.292,.369)
 for(let j=0;j<5;j++){
  const a=j*2*PI/5
  box(rotor,.078*cos(a),.078*sin(a),0,.125,.046,.025,brass).rotation.z=a+.21
 }
 cyl(rotor,0,0,.019,.052,.056,graphite,'z')
 rotor.scale.setScalar(.69)
 const piston=cyl(gen,.14,.549,0,.055,.193,brass)
 const flecks=Array.from({length:14},()=>box(room,0,0,0,.014,.038,.016,lit))
 const smoke=Array.from({length:5},()=>mesh(gen,new T.IcosahedronGeometry(.04),0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xafb8ad,transparent:true,depthWrite:false})))
 const carry=group(room),carriedTire=model(1),bucket=group(carry)
 carry.add(carriedTire);carriedTire.scale.setScalar(.31);carriedTire.rotation.x=PI/2
 box(bucket,0,0,0,.177,.103,.117,paint)
 box(bucket,0,.056,0,.158,.032,.102,steel)
 const billet=box(carry,0,0,0,.187,.078,.086,alloy)
 // Short outfeed belt and a heavy sliding press plate.
 const belt=group(room,.616,.046,.964)
 for(const d of [-1,1]){
  box(belt,d*.24,.225,.05,.042,.376,.71,petrol)
  box(belt,d*.24,.431,.05,.043,.048,.71,paint)
  cyl(bench,d*.233,.628,.184,.029,.409,alloy)
  cyl(bench,d*.233,.798,.184,.049,.122,scarlet)
 }
 for(let i=0;i<9;i++)cyl(belt,0,.395,-.257+i*.079,.037,.456,steel,'x')
 batchParts(belt)
 const stripes=Array.from({length:4},()=>box(belt,0,.436,0,.386,.009,.018,brass))
 const ram=group(bench,0,.72,.06)
 cyl(ram,0,0,0,.226,.064,steel)
 cyl(ram,0,-.035,0,.202,.027,iron)
 cyl(ram,0,.079,0,.071,.144,alloy)
 box(ram,0,.028,.18,.298,.056,.043,paint)
 // Soft spill around the fixtures, with depth testing against the machinery.
 const disc=document.createElement('canvas')
 disc.width=disc.height=96
 const brush=disc.getContext('2d'),fade=brush.createRadialGradient(48,48,0,48,48,48)
 fade.addColorStop(0,'#fff');fade.addColorStop(.35,'#ffffff55');fade.addColorStop(1,'#ffffff00')
 brush.fillStyle=fade;brush.fillRect(0,0,96,96)
 const bloom=new T.CanvasTexture(disc)
 function halo(p,x,y,z,size,color){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:bloom,color,blending:T.AdditiveBlending,depthWrite:false}))
  add(p,sprite,x,y,z);sprite.scale.setScalar(size)
  return sprite
 }
 for(const d of [-1,1]){
  halo(room,d*.69,.91,-1.246,.51,0xff9b28)
  halo(room,d*.703,-.033,1.62,.29,0xff4513)
 }
 const heat=halo(kiln,0,.79,.05,.76,0xff6713)
 const splash=halo(kiln,0,.344,.367,.412,0xff8d22)
 const ember=add(kiln,new T.PointLight(0xff6a1b,0,1.48),0,.84,0)
 const spout=box(kiln,0,.511,.331,.048,.45,.043,fire)
 const pool=box(kiln,0,.29,.344,.235,.016,.109,fire)
 const bin=group(room,-.591,.04,1.09)
 for(const d of [-1,1]){
  for(let i=0;i<3;i++){
   box(bin,0,.062+i*.081,d*.218,.529,.076,.03,i===1?wood:0xb5743e)
   box(bin,d*.25,.062+i*.081,0,.03,.076,.432,wood)
  }
  for(const x of [-.243,.243]){
   box(bin,x,.151,d*.221,.047,.294,.049,iron)
   cyl(bin,x,.257,d*.252,.015,.012,edge,'z')
  }
 }
 hazard(bin,0,.11,.236,6)
 batchParts(bin)
 const supplies=[-.113,.107].map((x,i)=>{
  const tire=model(1)
  bin.add(tire);tire.position.set(x,.225,i?.036:-.036)
  tire.rotation.set(.14,i?.36:-.32,PI/2+(i?-.26:.26),'YXZ');tire.scale.setScalar(.56)
  return tire
 })
 const fragments=Array.from({length:17},(_,i)=>box(mill,0,0,0,.045,.034,.038,i%4?rubber:alloy))
 const finalHub=group(carriedTire)
 cyl(finalHub,0,.094,0,.165,.039,paint)
 cyl(finalHub,0,.119,0,.079,.026,steel)
 for(let j=0;j<6;j++)cyl(finalHub,.124*cos(j*PI/3),.119,.124*sin(j*PI/3),.024,.014,iron)
 batchParts(finalHub)
 const processLights=machines.map(m=>mesh(room,new T.RingGeometry(.115,.137,32),m.x*.324,.044,m.z,1,1,1,new T.MeshBasicMaterial({color:0xffcc55,side:T.DoubleSide})))
 processLights.forEach(m=>m.rotation.x=-PI/2)
 finishWorkshop(room)
 const powered=()=>batch.step>0&&batch.step<=9
 function animate(t){
  const s=batch.step,f=busy()?1-batch.left/steps[s][3]:s===9?1:0
  const station=target()
  beacon.position.set(station.x,.989+.038*sin(t*4),station.z)
  beacon.visible=!crew.order&&!busy()
  beacon.rotation.y=t*2
  let stock=0
  for(const part of bag)if(eligible(part)&&++stock===supplies.length)break
  supplies.forEach((tire,i)=>tire.visible=i<stock)
  ember.intensity=s===5?.18+f*.54+.08*sin(t*23):.17
  heat.material.opacity=s===5?.84+.16*sin(t*15):.43
  spout.visible=splash.visible=s===5&&f>.45
  const pour=smooth((f-.45)*5)
  spout.scale.y=.45*pour;spout.position.y=.738-.225*pour
  pool.visible=s===5&&f>.63
  pool.scale.x=.235*smooth((f-.63)*4)
  ram.position.y=s===8?.719-(.121-.063*smooth(f))*Math.pow(sin(PI*f*3),4):.719
  stripes.forEach((m,i)=>m.position.z=-.26+.65*((i/4+(s===9?f*1.16:0))%1))
  processLights.forEach((m,i)=>m.visible=station===machines[i])
  fragments.forEach((m,i)=>{
   const u=(f*4+i*.37)%1
   m.visible=s===2&&f>.12&&f<.94
   if(m.visible){
    m.position.set(.14*sin(i*8)+.126*u*cos(i),.49+.24*sin(PI*u),.14*cos(i*2))
    m.rotation.set(i+u*5,u*7,i+u*10)
   }
  })
  const loaded=s===1||s===4||s===7||s===11
  carriedTire.scale.setScalar(.39)
  carry.visible=loaded;carriedTire.visible=s===1||s===11;finalHub.visible=s===11;bucket.visible=s===4;billet.visible=s===7

  if(powered())rotor.rotation.z=t*13
  piston.position.y=.543+(powered() ? .046*sin(t*18) : 0)
  smoke.forEach((m,i)=>{
   m.visible=powered()
   const u=(t*.82+i*.2)%1
   m.position.set(-.16+u*.09,.491+.46*u,-.151)
   m.scale.setScalar(.5+u*1.24);m.material.opacity=.41*(1-u)
  })
  oldTire.visible=s===2;oldTire.position.y=.75-.28*f
  oldTire.rotation.x=PI/2;oldTire.rotation.y=s===2?f*8:0;oldTire.scale.setScalar(.72*(1-smooth(f)))
  if(s===2)rollers.forEach((r,i)=>r.rotation.z=t*(i?8:-8))
  chips.visible=s===3;chips.position.y=.608
  fire.color.setRGB(3,s===5?.28+.39*f+.12*sin(t*16):.115+.033*sin(t*6),.013)
  bar.visible=s===6;bar.position.set(0,.34,.344)
  newTire.visible=s>=8&&s<=10
  const slide=s===9?smooth(f):s===10?1:0
  newTire.position.set(0,.453+.064*(s>=9?1:smooth(f)),.052+.737*slide)
  newTire.scale.setScalar(s>=9?.64:.31+.33*smooth(f))
  tyreRim.visible=s>=9||f>.62
  flecks.forEach((m,i)=>{
   m.visible=busy()&&s!==9
   if(!m.visible)return
   const u=(t*2.4+i*.163)%1
   m.position.set(station.x+.321*u*cos(i*4),.592+.337*sin(u*PI),station.z+.32*u*sin(i*4))
   m.rotation.z=i+t*3;m.scale.set(.014*(1-u),.043*(1-u),.014*(1-u))
  })
  return loaded&&!crew.order
 }
 // Solve the scissor linkage in room coordinates so both jaws share one pivot.
 const pivot=new T.Vector3(),wrist=new T.Vector3(),up=new T.Vector3(0,1,0)
 const tongs=group(room)
 const pin=cyl(tongs,0,0,0,.017,.037,brass)
 const rods=[0,1].map(()=>({
  shank:cyl(tongs,0,0,0,.009,1,steel),
  grip:cyl(tongs,0,0,0,.014,1,0x763d23),
  tip:cyl(tongs,0,0,0,.011,1,iron)
 }))
 function positionTongs(npc,forging,lift,phase){
  tongs.visible=forging
  if(!forging)return
  const q=kiln.position
  pivot.set(q.x-.145,q.y+.334+.016*sin(phase*4),q.z+.345)
  pivot.lerp(forgeGrip,lift)
  pin.position.copy(pivot)
  npc.hands.forEach((hand,i)=>{
   room.worldToLocal(hand.getWorldPosition(wrist))
   const length=wrist.distanceTo(pivot)
   wrist.sub(pivot).normalize()
   const {shank,grip,tip}=rods[i]
   shank.scale.y=length+.123
   shank.position.copy(pivot).addScaledVector(wrist,(length-.123)/2)
   shank.quaternion.setFromUnitVectors(up,wrist)
   grip.position.copy(pivot).addScaledVector(wrist,length)
   grip.scale.y=.094;grip.quaternion.copy(shank.quaternion)
   tip.position.copy(pivot).addScaledVector(wrist,-.124)
   tip.scale.y=.034;tip.rotation.x=i?.75:-.75
  })
 }
 // Only visual progress lives here. Inventory changes at the existing handoff.
 function jobPose(u,loaded){
  const s=batch.step,weight=Number(loaded)
  const lift=smooth((u-.16)*2.1),release=smooth((u-.64)*3)
  const scoop=sin(PI*smooth(u*1.28))
  const pickup=[0,3,6,10].includes(s)
  const push=sin(PI*u)
  const high=s===1||s===3||s===4
  const pull=s===7?smooth((u-.57)*3):0
  const bend=pickup?scoop*(s===0?.62:.31):push*(high?.09:.24)
  return {load:pickup?lift:weight*(1-release),bend,reach:push,
   stroke:pull||push*.4,raise:high?(s===3?push:lift)*.92:0,
   focus:push,haul:weight,handle:pull,working:true}
 }
 const axisX=new T.Vector3(1,0,0),forgeGrip=new T.Vector3(.38,.48,-.63)
 const palmA=new T.Vector3(),palmB=new T.Vector3(),stationPos=new T.Vector3()
 const handRotation=new T.Quaternion(),stationRotation=new T.Quaternion()
 const lever=group(bench,-.293,.395,.087)
 cyl(lever,0,0,0,.048,.084,steel,'x')
 cyl(lever,0,.088,0,.013,.176,chrome)
 cyl(lever,0,.182,0,.027,.094,scarlet,'x')
 const hatch=group(kiln,-.147,.373,.308)
 box(hatch,.147,0,0,.288,.201,.026,steel)
 for(let j=-1;j<=1;j++)box(hatch,.147,j*.054,.017,.224,.026,.009,amberLamp)
 cyl(hatch,.254,0,.041,.016,.134,brass)
 batchParts(hatch)
 const dust=Array.from({length:8},()=>mesh(room,new T.IcosahedronGeometry(.012),0,0,0,1,1,1,0xd2a26a))
 const shiftTime=new WeakMap()
 let glance=0,near=false
 function gripCargo(player,manual,dt){
  const s=batch.step,active=crew.order,carrier=active?mechanic:player
  const u=active?Math.min(1,workTime/.9):manual
  const fraction=busy()?1-batch.left/steps[s][3]:0
  const inspecting=s===10?u:s===9&&!active?smooth((fraction-.65)/.35):0
  const inspect=sin(PI*inspecting)
  const pull=s===7?smooth((u-.57)*3):s===8?1-smooth(fraction*6):0
  lever.rotation.x=-.32+1.58*pull
  const open=s===4?smooth(u*3):s===5?1-smooth(fraction*4):0
  hatch.rotation.y=-1.27*open
  dust.forEach((p,i)=>{
   const v=inspecting*2.6-.5-i*.038
   p.visible=v>0&&v<1
   if(p.visible){
    p.position.set(.616+.22*v*cos(i*4),.65+.13*sin(PI*v),1.14+.21*v*sin(i*4))
    p.scale.setScalar(1.2-v)
   }
  })
  if(active){
   const close=player.hero.position.distanceTo(mechanic.hero.position)<.57
   if(close&&!near)glance=.75
   near=close
   glance=Math.max(0,glance-dt)
   if(glance&&busy()&&s!==5){
    const a=player.hero.position,b=mechanic.hero.position
    const turn=Math.atan2(a.x-b.x,a.z-b.z)-mechanic.hero.rotation.y
    mechanic.head.rotation.y+=clamp(Math.atan2(sin(turn),cos(turn)),-.91,.91)*sin(PI*glance/.75)
   }
  }else near=false
  const worked=(shiftTime.get(carrier)||0)+(s>0&&s<10?dt:0)
  shiftTime.set(carrier,Math.min(90,worked))
  carrier.soil(Math.min(1,worked/90))
  if(inspect){
   if(s===10||arrived(carrier.hero))carrier.head.rotation.x+=.34*sin(inspecting*PI*2)*inspect
   newTire.rotation.z=.16*inspect
  }else newTire.rotation.z=0
  const pickup=[0,3,6,10].includes(s)
  const take=smooth((u-(s===10?.52:.21))/(s===10?.48:.79))
  const put=s===7?smooth((u-.14)/.49):smooth((u-.31)/.69)
  const moving=pickup?take>0:carry.visible
  const tongLift=s===6&&u>0
  const atFurnace=s===5&&active&&Math.hypot(carrier.hero.position.x-.2,carrier.hero.position.z+.74)<.09
  positionTongs(carrier,tongLift||atFurnace,tongLift?take:0,clockWork)
  if(!moving)return
  room.worldToLocal(carrier.hands[0].getWorldPosition(palmA))
  room.worldToLocal(carrier.hands[1].getWorldPosition(palmB))
  carry.position.lerpVectors(palmA,palmB,.5)
  const span=palmB.sub(palmA)
  carry.rotation.set(0,Math.atan2(-span.z,span.x),Math.atan2(span.y,Math.hypot(span.x,span.z)),'YXZ')
  if(!u)return
  let src,scale=1
  if(s===0)src=supplies.filter(o=>o.visible).at(-1)
  if(s===3)src=chips
  if(s===6)src=bar
  if(s===10)src=newTire
  if(src){
   room.worldToLocal(src.getWorldPosition(stationPos))
   src.visible=false
  }else if(s===1)stationPos.set(mill.position.x,.796,mill.position.z)
  else if(s===4)stationPos.set(kiln.position.x,.445,kiln.position.z+.316)
  else if(s===7)stationPos.set(bench.position.x,.5,bench.position.z+.052)
  else if(s===11)stationPos.set(-.59,.29,1.09)
  else return
  const tire=s===0||s===1||s>=10
  carry.visible=true;carriedTire.visible=tire;finalHub.visible=s>=10
  bucket.visible=s===3||s===4;billet.visible=s===6||s===7
  const travel=pickup?1-take:put
  carry.position.lerp(stationPos,travel)
  carry.position.y+=(s===1?.125:.081)*sin(PI*travel)
  if(tire){
   if(src)src.getWorldQuaternion(stationRotation)
   else stationRotation.setFromAxisAngle(axisX,s===1?PI/2:0)
   handRotation.setFromAxisAngle(axisX,-PI/2)
   carry.quaternion.slerp(stationRotation.multiply(handRotation),travel)
   scale=s===1?.72:s===0?.56:.64
   carriedTire.scale.setScalar(.39+(scale-.39)*travel)
  }
 }
 function waypoint(){return {x:target().x*.324,z:target().z}}
 return {resident(){worker();return mechanic},crew,assign,crewTick,crewPrompt,room,blocked,act,transfer,deliveredBlock,pressDelivered,advance,prompt,animate,gripCargo,jobPose,waypoint,arrived,batch,busy,label,seconds,get recent(){return lastResult>0}}
}

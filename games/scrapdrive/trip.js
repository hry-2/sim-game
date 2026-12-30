'use strict'
const types=['电磁铁','旧轮胎','发动机','冰箱','钢板','拖车',...furnishings]
const mass=[5,6,16,10,8,0],levels=[0,0,0,0,0,0],bag=[],roadside=[],obstacles=[]
const clamp=T.MathUtils.clamp,keys=new Set()
let pos=0,v=0,side=0,bounce=0,springV=0,metal=0,shelves=0,selected=0
let next=5,barrier=43,finish=journey?.routeEnd??300,job=null,near=null,count=0,message='',timer=0
const camp=group(scene)
for(const d of [-1,1]){
 box(camp,d*4.65,2.48,0,.22,5,.22,steel)
 for(let j=0;j<5;j++)box(camp,d*4.65,.4+j*.77,0,.25,.37,.25,paint)
 depot(group(camp,d*6.84,0,-1.059),false)
 for(const x of [2.1,3.5])beam(camp,[d*4.65,3.88,0],[d*x,4.71,0],.101,steel)
 for(let i=0;i<3;i++)box(camp,d*(2.5+i*.79),5.546,0,.4,.134,.226,amberLamp)
}
box(camp,0,5.02,0,9.54,.88,.2,iron)
badge(camp,'SALT CAMP',4.35,.78,0,5.02,.136,0)
waterTower(group(camp,-9.98,0,-2.51))
for(const d of [-1,1]){
 for(let i=0;i<6;i++)box(camp,d*(2.63+i*.293),5.03,.119,.159,.625,.035,paint).rotation.z=d*.35
 box(camp,d*4.647,.42,0,.564,.84,.635,steel)
 for(let i=0;i<3;i++)box(camp,d*4.647,.225+.194*i,.328,.572,.099,.032,paint)
}
batchParts(camp)
const cap=()=>4+(journey?.missions?.effects.slots??0)+2*(levels[3]+shelves)+6*levels[5]
const say=(s,t=2.4)=>{message=s;timer=t}
const modal=()=>$('shop').open||$('end').open||!!journey?.active()
const stash=group(chassis),motor=group(chassis),fridge=group(chassis),wagon=group(rig,0,0,4.8)
const models=[],hoops=new Map()
function model(k){
 if(models[k])return models[k].clone()
 if(k>=6){
  const item=furnishing(k-6)
  heightOf[k]=item.userData.size[1]
  models[k]=item
  return item.clone()
 }
 const p=new T.Group()
 const ring=(x,y,z,r,t,c,axis='y')=>{
  const key=r+'/'+t
  if(!hoops.has(key))hoops.set(key,new T.TorusGeometry(r,t,10,36))
  const m=mesh(p,hoops.get(key),x,y,z,1,1,1,c)
  if(axis==='y')m.rotation.x=PI/2
  if(axis==='x')m.rotation.y=PI/2
  return m
 }
 const sides=[-1,1]
 if(k===0){
  // Twin cores in a chipped red yoke, with exposed windings.
  box(p,0,0,-.176,.547,.221,.14,scarlet)
  box(p,0,.111,-.176,.224,.022,.116,iron)
  ring(0,.134,-.174,.064,.015,brass,'z')
  for(const d of sides){
   const x=d*.145
   cyl(p,x,0,.021,.099,.347,iron,'z')
   for(let i=0;i<11;i++)ring(x,0,-.083+i*.019,.106,.011,copper,'z')
   for(const z of [-.113,.135])cyl(p,x,0,z,.136,.043,scarlet,'z')
   cyl(p,x,0,.184,.108,.071,steel,'z')
   ring(x,0,.192,.108,.009,flux,'z')
   cyl(p,x,0,.224,.094,.019,flux,'z')
   for(let i=-1;i<=1;i++)box(p,x+i*.042,0,.237,.012,.12,.01,alloy)
   hose(p,rubber,.012,[x,.116,-.17],[d*.246,.147,-.11],[d*.257,.096,.043],[d*.214,.1,.133])
   cyl(p,x,.121,-.187,.023,.024,alloy)
  }
 }else if(k===1){
  // Open bore and moulded sidewalls; keep the same axle as the donor car.
  ring(0,0,0,.225,.078,rubber).scale.z=1.31
  for(const d of sides){
   ring(0,d*.088,0,.199,.012,graphite)
   ring(0,d*.076,0,.164,.018,rust)
   ring(0,d*.086,0,.151,.009,alloy)
   for(let i=0;i<26;i++){
    const a=(i+d*.17)*PI/13
    box(p,.296*sin(a),d*.052,.296*cos(a),.057,.103,.035,graphite).rotation.set(0,a,d*.29,'YXZ')
   }
   for(let i=0;i<6;i++){
    const a=i*PI/3
    cyl(p,.079*sin(a),d*.085,.079*cos(a),.014,.029,chrome)
   }
  }
  for(let i=0;i<8;i++){
   const a=i*PI/4
   box(p,.12*sin(a),0,.12*cos(a),.064,.124,.086,steel).rotation.y=a
  }
  cyl(p,0,0,0,.098,.152,steel);cyl(p,0,0,0,.052,.202,brass)
  cyl(p,0,0,0,.034,.209,iron)
  for(let i=-3;i<4;i++){
   const a=i*.085
   box(p,.226*sin(a),.102,.226*cos(a),.014,.006,.028,cream).rotation.y=a
  }
 }else if(k===2){
  box(p,0,-.18,0,.462,.181,.412,graphite)
  box(p,0,-.043,0,.537,.274,.442,steel)
  box(p,0,.143,0,.135,.16,.401,iron)
  for(const d of sides){
   box(p,d*.174,.094,0,.203,.182,.453,alloy).rotation.z=-d*.27
   box(p,d*.177,.18,0,.186,.086,.477,scarlet).rotation.z=-d*.27
   for(let j=-1;j<=1;j++){
    const z=j*.143
    hose(p,brass,.026,[d*.239,.118,z],[d*.318,.084,z],[d*.327,-.039,z],[d*.297,-.102,z*.66])
    hose(p,rubber,.011,[0,.2,z*.76],[d*.073,.272,z],[d*.139,.23,z])
    cyl(p,d*.211,.234,z,.016,.025,chrome)
   }
   cyl(p,d*.292,-.114,0,.048,.407,iron,'z')
   for(const x of [-.132,.132]){
    cyl(p,x,-.041,d*.239,.093,.046,graphite,'z')
    ring(x,-.041,d*.266,.072,.01,alloy,'z')
    cyl(p,x,-.041,d*.27,.029,.031,brass,'z')
   }
   for(const y of [-.132,.048])box(p,0,y,d*.249,.29,.021,.026,rubber)
  }
  for(const d of sides){
   for(let i=0;i<4;i++)box(p,d*.174,.23,-.18+i*.036,.093,.018,.012,graphite).rotation.z=-d*.27
   box(p,d*.174,.228,.09,.081,.019,.117,iron).rotation.z=-d*.27
   for(let j=-1;j<=1;j++)box(p,d*.174,.239,.09+j*.024,.053,.006,.009,cream).rotation.z=-d*.27
  }
  for(let j=-2;j<=2;j++)box(p,0,.228,j*.078,.126,.033,.043,chrome)
  cyl(p,.185,.243,-.155,.04,.043,paint)
 }else if(k===3){
  // The appliance lies on its back, with a separate freezer and compressor vent.
  rolledPanel(p,0,-.211,0,.397,.395,.771,.069,petrol)
  box(p,0,.186,0,.401,.039,.784,rubber)
  for(const [z,len] of [[-.27,.236],[.127,.518]]){
   rolledPanel(p,0,.204,z,.383,.044,len-.034,.038,ivory)
   for(const sign of sides)cyl(p,.218,.196,z+len*.29*sign,.018,.054,steel,'z')
   const grip=z<0?-.253:.018
   hose(p,chrome,.017,[-.141,.26,grip-.069],[-.141,.299,grip-.057],[-.141,.299,grip+.057],[-.141,.26,grip+.069])
  }
  for(let i=-4;i<=4;i++)box(p,i*.038,-.106,.404,.019,.117,.013,iron)
  box(p,.088,.266,-.259,.128,.009,.063,petrol)
  for(let i=-1;i<=1;i++)box(p,.088+i*.031,.273,-.259,.016,.006,.038,cream).rotation.y=.39
  box(p,.072,.268,.125,.129,.004,.16,0xe8c07b).rotation.y=-.21
  cyl(p,.091,.279,.067,.026,.018,red)
  for(let i=0;i<3;i++)box(p,.072,.272,.116+i*.025,.083,.003,.007,steel).rotation.y=-.21
 }else if(k===4){
  for(let j=-1;j<=1;j++){
   const sheet=group(p,0,j*.052,0);sheet.rotation.y=j*.097
   box(sheet,0,0,0,.633,.038,.449,[rust,steel,petrol][j+1])
   for(const d of sides){
    box(sheet,0,.016,d*.206,.636,.023,.017,alloy)
    for(const x of [-.285,.285])cyl(sheet,x,.02,d*.163,.018,.013,iron)
   }
  }
  for(const d of sides){
   box(p,d*.193,0,0,.047,.174,.518,brass)
   box(p,d*.193,.091,.047,.068,.024,.082,steel)
   box(p,d*.193,.106,.047,.043,.011,.021,chrome)
  }
  for(let i=-2;i<=2;i++)box(p,i*.05,.074,0,.022,.01,.159,paint).rotation.y=.43
 }else{
  cyl(p,0,.686,-2.2,.131,.134,steel)
  cyl(p,0,.771,-2.2,.098,.051,brass)
  box(p,0,.82,-2.095,.079,.05,.283,red).rotation.x=-.22
  box(p,0,.55,0,2,.22,3.05,steel)
  for(let j=-4;j<=4;j++)box(p,j*.21,.7,0,.197,.106,2.9,0x965d3b)
  for(let d of [-1,1]){
   box(p,d*.97,.9,0,.11,.57,3.04,enamel)
   box(p,0,.93,d*1.48,2,.47,.09,green)
   for(let z of [-1.38,0,1.38])box(p,d*1.04,.94,z,.063,.62,.1,iron)
   const wheel=model(1);wheel.position.set(d*1.06,.43,.21);wheel.rotation.z=PI/2;wheel.scale.setScalar(1.37);p.add(wheel)
   box(p,d*1.127,.932,.21,.348,.083,1.14,petrol)
   for(const s of sides){
    box(p,d*1.124,.832,.21+s*.614,.347,.083,.279,petrol).rotation.x=s*.81
    box(p,d*1.034,.914,s*1.112,.054,.092,.297,cream)
    cyl(p,d*1.068,1.068,s*1.37,.029,.027,chrome,'x')
   }
   box(p,d*.741,.891,1.558,.381,.175,.057,iron)
   box(p,d*.79,.7,1.55,.24,.17,.07,red)
   beam(p,[0,.66,-2.2],[d*.75,.59,-1.47],.11,steel)
  }
 }
 batchParts(p);models[k]=p;return p.clone()
}
// Two couplers share a pivot after hitching. Distances are in truck-local metres.
const rearPin=2.77,drawbar=2.2,hitchSpan=rearPin+drawbar
const towPivot=group(rig,0,0,rearPin)
towPivot.add(wagon);wagon.position.z=drawbar
const guides=group(scene)
const pinPaint=new T.MeshBasicMaterial({color:0xffc050,depthTest:false,depthWrite:false})
const pinMarks=[.21,.32].map(r=>{
 const m=add(guides,new T.Mesh(new T.RingGeometry(r-.065,r,36),pinPaint))
 m.rotation.x=-PI/2;m.renderOrder=10;return m
})
const link=add(guides,new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineDashedMaterial({color:0xffcf63,dashSize:.16,gapSize:.1,depthTest:false,depthWrite:false})))
link.frustumCulled=false;link.renderOrder=9
guides.visible=false
let docking=null
function alignment(o){
 const yaw=rig.rotation.y
 const x=o.x-pos-rearPin*sin(yaw),z=travel-o.s-drawbar-rearPin*cos(yaw)
 const distance=Math.hypot(x,z)
 const ready=o.passed&&distance<=.35&&Math.abs(yaw)<.085&&Math.hypot(v,side)<.65
 const turn=x>0?'向右':'向左'
 const message=!o.passed?'从旁边开过拖车，再倒车对准':z<2.5&&(Math.abs(x)>.35||Math.abs(yaw)>=.085)?'先向前开远一点，回正再倒车':Math.abs(x)>.24?
  turn+'调整 '+Math.abs(x).toFixed(1)+' 米':z>.25?'倒车 '+z.toFixed(1)+' 米':z<-.25?'前进 '+(-z).toFixed(1)+' 米':touchUI.matches?'松开摇杆停稳':'松开方向，刹车停稳'
 return {ready,distance,message}
}
function guideTrailer(o){
 docking=alignment(o)
 const a=pinMarks[0].position.set(rearPin*sin(rig.rotation.y),.86,rearPin*cos(rig.rotation.y))
 const b=pinMarks[1].position.set(o.x-pos,.86,travel-o.s-drawbar)
 pinPaint.color.setHex(docking.ready?0x60ffc0:0xffc050)
 const points=link.geometry.attributes.position
 points.setXYZ(0,a.x,a.y,a.z);points.setXYZ(1,b.x,b.y,b.z)
 points.needsUpdate=true;link.computeLineDistances()
 guides.visible=!job&&travel-o.s>1
}
wagon.add(model(5));contact(wagon,4.3)
// Build once. Only installed equipment contributes, including after undo and restore.
const truckForms=['旧皮卡','拾荒皮卡','六轮重卡','公路巨兽']
const formThresholds=[0,2,5,9]
function truckForm(){
 const score=levels.reduce((sum,n)=>sum+n,shelves)
 // Retain the original reinforced chassis unlocks for existing journeys.
 const reinforced=levels[2]+levels[4]>=2||levels[5]
 const tier=Math.max(reinforced?2:0,formThresholds.filter(n=>score>=n).length-1)
 return {tier,score}
}
const roofKit=group(chassis),outriggers=group(chassis),expeditionKit=group(chassis)
const ochre=patina(0xd58920),oxideRed=patina(0xb7371d)
const induction=group(motor),turbos=group(motor),stacks=group(motor)
const coilGuard=group(magnet),coilBoost=group(magnet)
const blade=group(heavy,0,-.145,0),teeth=group(heavy,0,-.145,0)
box(induction,0,1.76,-1.84,.86,.24,.91,graphite)
box(induction,0,1.91,-1.84,.78,.12,.82,scarlet)
for(let d of [-1,1]){
 const x=d*.62
 cyl(turbos,x,1.86,-1.82,.19,.69,alloy,'z')
 cyl(turbos,x,1.86,-2.17,.16,.03,graphite,'z')
 for(const z of [-2,-1.63])cyl(turbos,x,1.86,z,.204,.06,copper,'z')
 hose(stacks,steel,.108,[x,1.88,-1.54],[d*.97,1.82,-1.47],[d*1.06,2.18,-1.45],[d*1.06,2.94,-1.45])
 for(const y of [2.28,2.69,2.92])cyl(stacks,d*1.06,y,-1.45,.135,.07,brass)
 cyl(stacks,d*1.06,2.96,-1.45,.094,.015,rubber)
 // Strapped roof boxes and a spare above the cab.
 box(roofKit,d*.47,2.56,-.38,.84,.15,1.21,steel)
 rolledPanel(roofKit,d*.47,2.61,-.38,.803,.171,1.093,.081,d>0?paint:green)
 for(const z of [-.71,-.05])box(roofKit,d*.47,2.72,z,.81,.19,.079,graphite)
 box(outriggers,d*1.19,1.31,2.57,.57,.21,.11,steel)
 box(outriggers,d*1.19,1.32,2.64,.43,.1,.04,scarlet)
 hose(expeditionKit,graphite,.064,[d*.86,2.421,-.891],[d*.98,2.711,-.897],[d*1.03,2.779,.102],[d*.87,2.431,.21])
 cyl(expeditionKit,d*1.03,2.824,.12,.126,.105,brass)
 cyl(expeditionKit,d*1.03,3.11,.12,.115,.04,graphite)
 hose(expeditionKit,steel,.051,[d*.932,1.75,-1.227],[d*.943,2.276,-1.073],[d*.908,2.425,-.875],[d*.88,2.491,-.614])
 const z=1.36+d*.393
 box(coilGuard,2.03,2.13,z,.83,.09,.39,paint)
 for(let j=0;j<3;j++)box(coilGuard,1.82+j*.2,2.18,z,.08,.02,.36,graphite).rotation.y=.28
 cyl(coilBoost,2.04,2.27,z,.117,.64,copper,'x')
 box(blade,d*1.46,.81,-2.84,.43,1.03,.18,ochre).rotation.y=-d*.56
}
// Replaceable hard-facing tips. Taper both the toe and the shoulder.
const toothGeo=new T.BoxGeometry()
const vertices=toothGeo.attributes.position
for(let i=0;i<vertices.count;i++){
 const t=vertices.getY(i)+.5
 vertices.setX(i,vertices.getX(i)*(.5+.5*t))
 vertices.setZ(i,vertices.getZ(i)*(.32+.68*t)-.92*(1-t))
}
toothGeo.computeVertexNormals()
// Keep the bead locks on the rotating wheels and the shocks on the sprung body.
const beadRing=new T.TorusGeometry(.316,.021,6,32)
const wheelTrim=wheels.slice(0,6).map(w=>{
 const side=Math.sign(w.position.x),trim=group(w)
 mesh(trim,beadRing,.246*side,0,0,1,1,1,paint).rotation.y=PI/2
 for(let j=0;j<12;j++){
  const a=j*PI/6
  cyl(trim,.257*side,.315*sin(a),.315*cos(a),.018,.025,steel,'x')
 }
 cyl(trim,.29*side,0,0,.073,.032,steel,'x')
 batchParts(trim)
 return trim
})
const tireShade=new T.PlaneGeometry(1.53,1.48)
for(const d of [-1,1]){
 for(const z of [-1.74,.7,2.06]){
  const shade=add(outriggers,new T.Mesh(tireShade,contactMat),1.36*d,.029,z)
  shade.rotation.x=-PI/2
 }
}
// The four-wheel pickup has a single rear arch. The tandem shares a scalloped skirt.
const narrowBody=group(chassis)
function makeArch(parent,d,z,wide,tandem=false){
 const half=wide ? .852 : .736,span=tandem ? .68 : 0
 const outer=wide?1.742:1.438,base=wide ? .923 : .764
 const sections=[[.83,-.085],[.87,0],[1,.055],[outer-.19,.073],[outer-.084,.058],[outer-.028,.022],[outer,-.04],[outer,-.14],[outer-.058,-.154],[outer-.078,-.074],[.83,-.085]]
 function edge(t){
  const offset=(2*t-1)*(half+span)
  const k=(Math.abs(offset)-span)/half
  return [base+half*.94*Math.sqrt(Math.max(0,1-k*k)),z+offset]
 }
 for(const [start,end,finish] of [[0,6,wide?ochre:petrol],[6,8,ivory],[8,10,graphite]]){
  panelSurface(parent,finish,end-start,tandem?56:32,(u,v)=>{
   const [x,h]=sections[start+Math.round((end-start)*u)]
   const [y,s]=edge(d===1?1-v:v)
   return [d*x,y+h,s]
  })
 }
 for(const t of [.09,.28,.72,.91]){
  const [y,s]=edge(t)
  cyl(parent,d*(outer+.006),y-.085,s,.022,.022,brass,'x')
 }
 if(wide&&!tandem){
  for(let j=-1;j<=1;j++){
   const s=j*.143
   box(parent,1.31*d,base+half*.94+.076-s*s*.56,z+s,.32,.03,.081,graphite).rotation.x=s*1.12
  }
 }
}
for(const d of [-1,1]){
 for(const z of [-1.74,2.06]){
  const shadow=add(narrowBody,new T.Mesh(tireShade,contactMat),d*1.18,.029,z)
  shadow.rotation.x=-PI/2
 }
 makeArch(narrowBody,d,-1.74,false)
 makeArch(narrowBody,d,2.06,false)
 makeArch(outriggers,d,-1.74,true)
 makeArch(outriggers,d,1.38,true,true)
 for(const z of [-2.427,-1.053,.013,2.747]){
  const x=1.407*d
  cyl(outriggers,x,.926,z,.065,.72,alloy)
  for(let i=0;i<7;i++)cyl(outriggers,x,.778+i*.066,z,.103,.042,scarlet)
  for(const y of [.603,1.226])cyl(outriggers,x,y,z,.115,.103,graphite)
  beam(outriggers,[x,.604,z],[d*.78,.604,z],.116,steel)
 }
 hose(outriggers,steel,.066,[d*.86,.79,-2.68],[d*.653,1.274,-2.805],[d*.468,1.468,-2.824],[0,1.493,-2.83])
}
for(const x of [-.324,0,.324]){
 cyl(outriggers,x,1.243,-2.801,.154,.135,graphite,'z')
 cyl(outriggers,x,1.243,-2.88,.126,.036,lens,'z')
 for(let j=-1;j<=1;j++)box(outriggers,x,1.243+j*.062,-2.906,.234,.011,.015,iron)
}
batchParts(narrowBody)
// Local ambient shadows stay attached to the parts even when the chassis tilts.
const occlusionPlane=new T.PlaneGeometry(1,1)
function contactPatch(parent,x,y,z,w,l,opacity){
 const material=contactMat.clone()
 material.opacity=opacity
 const patch=add(parent,new T.Mesh(occlusionPlane,material),x,y,z)
 patch.rotation.x=-PI/2
 patch.scale.set(w,l,1)
}
contactPatch(induction,0,1.761,-1.84,1.81,1.48,.86)
contactPatch(expeditionKit,0,2.498,-.4,1.97,1.47,.91)
contactPatch(rig,0,.043,0,4.31,6.47,.52)
for(const d of [-1,1]){
 contactPatch(outriggers,1.45*d,.046,1.39,1.86,3.79,.88)
 contactPatch(outriggers,1.45*d,.046,-1.74,1.82,1.89,.88)
}
const roofSpare=spare.clone()
roofSpare.visible=true;roofSpare.position.set(0,2.794,-.4);roofSpare.scale.set(.93,1.27,1.27)
expeditionKit.add(roofSpare)
for(const d of [-1,1]){
 box(expeditionKit,d*.442,2.519,-.41,.106,.125,1.19,steel)
 hose(expeditionKit,alloy,.042,[0,2.681,-1.125],[d*.733,2.681,-1.125],[d*.853,2.681,-.866],[d*.853,2.681,.006],[d*.716,2.681,.235],[0,2.681,.235])
}
for(const d of [-1,1]){
 // Tension straps and ratchets wrapped around the tire.
 const sx=d*.42
 box(expeditionKit,sx,3.012,-.4,.095,.034,1.09,0xb47432)
 for(const f of [-1,1]){
  beam(expeditionKit,[sx,3.014,-.4+f*.52],[sx,2.504,-.4+f*.645],.084,0xb47432)
  box(expeditionKit,sx,3.039,-.4+f*.4,.137,.04,.122,steel)
  box(expeditionKit,sx,3.064,-.4+f*.4,.102,.022,.05,brass)
 }
 // Roof rail, amber beacon and its wire cage.
 const bx=d*1.03
 cyl(expeditionKit,bx,2.89,.12,.144,.084,graphite)
 cyl(expeditionKit,bx,3.006,.12,.099,.168,amberLamp)
 for(let i=0;i<4;i++)cyl(expeditionKit,bx+.103*sin(i*PI/2),3,.12+.103*cos(i*PI/2),.013,.213,iron)
 hose(expeditionKit,steel,.041,[bx,2.67,-1.14],[d*1.19,2.82,-1.04],[d*1.19,2.83,.19],[bx,2.67,.33])
 for(let j=0;j<4;j++)box(expeditionKit,d*1.181,2.67,-.86+j*.28,.036,.09,.152,brass)
 // Turbo impellers and return lines.
 const x=d*.62
 cyl(turbos,x,1.86,-2.19,.183,.059,steel,'z')
 cyl(turbos,x,1.86,-2.226,.143,.028,graphite,'z')
 cyl(turbos,x,1.86,-2.252,.059,.065,brass,'z')
 for(let i=0;i<9;i++){
  const a=i*PI*2/9
  box(turbos,x+.092*sin(a),1.86+.092*cos(a),-2.248,.031,.087,.026,alloy).rotation.z=.35-a
 }
 hose(turbos,copper,.041,[x,2,-1.67],[x,2.14,-1.72],[d*.37,2.14,-1.91],[d*.31,1.94,-1.95])
 for(let j=0;j<6;j++)cyl(stacks,d*1.06,2.35+j*.055,-1.45,.126,.026,steel)
 cyl(stacks,d*1.06,2.99,-1.45,.126,.092,alloy)
 cyl(stacks,d*1.06,3.04,-1.45,.1,.012,iron)
 // Upper winding, ceramic terminals and feed cable.
 const z=1.36+d*.393
 for(let j=0;j<13;j++)cyl(coilBoost,1.831+j*.035,2.27,z,.123,.029,copper,'x')
 for(let f of [-1,1]){
  cyl(coilBoost,2.04+f*.266,2.27,z,.148,.076,graphite,'x')
  cyl(coilBoost,2.04+f*.216,2.27,z,.127,.026,flux,'x')
 }
 cyl(coilBoost,2.367,2.27,z,.102,.05,steel,'x')
 cyl(coilBoost,2.402,2.27,z,.055,.044,brass,'x')
 hose(coilBoost,rubber,.042,[1.73,2.27,z],[1.53,2.39,z],[1.38,2.28,z],[1.25,1.97,z])
 beam(coilGuard,[1.05,1.21,z],[2.19,1.565,z],.084,steel)
 // Plough wing hinges, pistons and tapered shoes.
 cyl(blade,d*1.297,.799,-3.088,.071,.813,steel)
 for(let j=0;j<3;j++)cyl(blade,d*1.297,.493+j*.296,-3.088,.087,.065,brass)
 beam(blade,[d*.91,.89,-2.49],[d*1.23,1.15,-2.84],.118,alloy)
 beam(blade,[d*.91,.89,-2.49],[d*1.11,1.05,-2.71],.172,scarlet)
 for(let j=0;j<3;j++){
  const tx=d*(.197+j*.422)
  box(teeth,tx,.59,-3.156,.31,.339,.173,steel).rotation.x=.22
  mesh(teeth,toothGeo,tx,.422,-3.249,.279,.42,.286,alloy)
  cyl(teeth,tx,.682,-3.237,.049,.062,brass,'z')
 }
}
rolledPanel(induction,0,1.935,-1.84,.69,.183,.633,.087,oxideRed)
box(induction,0,2.039,-2.17,.547,.107,.044,graphite)
for(let j=-3;j<=3;j++)box(induction,j*.068,2.038,-2.196,.021,.088,.021,alloy)
for(let j=-2;j<=2;j++)box(induction,0,2.139,-1.84+j*.088,.43,.024,.044,steel)
badge(induction,'V8',.235,.099,0,1.837,-2.3,PI)
for(const g of [roofKit,outriggers,expeditionKit,induction,turbos,stacks,coilGuard,coilBoost,blade,teeth])batchParts(g)
for(let d of [-1,1]){
 const p=model(3);p.rotation.x=PI/2;p.position.set(-1.27,1.86,1.22+d*.29);p.scale.setScalar(1.28);fridge.add(p)
}
for(let j=0;j<3;j++){
 const p=group(stash)
 for(const d of [-1,1])box(p,.95*d,1.85+j*.21,1.34,.075,.18,2.12,steel)
}
const chiller=group(fridge)
box(chiller,-1.28,2.26,1.22,.59,.17,1.2,green)
for(let i=0;i<6;i++)box(chiller,-1.28,2.36,.8+i*.17,.48,.04,.075,alloy)
batchParts(chiller)
// Keep both coolers forward of the rotating crane base.
fridge.scale.z=.83;fridge.position.z=-.22
const enamelPieces=chassis.children.filter(m=>m.material===enamel)
let displayedTier=0
function refresh(){
 const {tier}=truckForm(),reinforced=tier>=2
 displayedTier=tier
 roofKit.visible=tier>=1&&tier<3;outriggers.visible=reinforced;expeditionKit.visible=tier>=3
 coilGuard.visible=levels[0]>=2;coilBoost.visible=levels[0]>=3
 blade.visible=levels[4]>=2;teeth.visible=levels[4]>=3
 heavy.visible=!!levels[4];bumper.visible=!heavy.visible;scars.visible=tier===0
 enamelPieces.forEach(m=>m.material=reinforced?enamel:petrol)
 wheelTrim.forEach(g=>g.visible=levels[1]>=2)
 narrowBody.visible=!reinforced
 const radius=(reinforced ? .625 : .547)+levels[1]*.013
 wheels.slice(0,6).forEach(w=>{
  w.visible=!!reinforced||w.position.z!==.7
  w.position.y=radius
  w.position.x=Math.sign(w.position.x)*(reinforced?1.485:1.178)
  w.scale.set((reinforced?1.64:1.16)+levels[1]*.105,radius/.525,radius/.525)
 })
 rack.visible=tier>=1||!!levels[2];crane.visible=true;cargo.visible=spare.visible=false
 magnet.visible=!!levels[0];magnet.scale.setScalar(1+.055*Math.max(0,levels[0]-1))
 motor.children.forEach((m,i)=>m.visible=i<levels[2])
 fridge.children.forEach((m,i)=>m.visible=i<levels[3])
 stash.children.forEach((m,i)=>m.visible=i<shelves)
 wagon.visible=!!levels[5];view.tail=wagon.visible?4.8:0
}
refresh()
const heightOf=[.273,.22,.56,.46,.21,0]
function spawn(k,x,s){
 const p=model(k);scene.add(p);p.rotation.y=k===5?0:(Math.random()-.5)*.7
 if(k!==5)p.scale.setScalar(1.45)
 roadside.push({k,x,s,p})
}
function wreck(x,s){
 const donor=expedition.createDonor(obstacles.length%2?salvageRust:fadedSea)
 obstacles.push({x,s,p:donor.car,donor})
}
// Each 300 m leg offers every piece once. Teach the first collection in order.
let homeDrop=0
const furnishedRoute=[0,1,2]
const shuffledRooms=Array.from({length:9},(_,i)=>i+1)
while(shuffledRooms.length){
 const set=shuffledRooms.splice(Math.floor(Math.random()*shuffledRooms.length),1)[0]
 furnishedRoute.push(set*3,set*3+1,set*3+2)
}
const dropDistance=n=>n*10+([3,1,0,0,0,0,-3,6][n%30]??3)
function populate(){
 const random=journey?journey.roll:Math.random
 const reserved=s=>journey&&(journey.stations.some(t=>Math.abs(t.s-s)<11)||journey.houses.some(t=>Math.abs(t.s-s)<9))
 while(next<travel+55){
  const k=next===5?0:next===14||next===24?2:next===64?5:Math.floor(random()*5)
  const d=next===5?1:next===14?-1:random()>.5?1:-1
  if((next<=64||!reserved(next))&&(k!==5||!wagon.visible))spawn(k,d*(k===5?3.45:2+random()*1.45),next)
  if(next>66&&!reserved(next)&&random()<(journey ? .18 : .45))spawn((k+1+Math.floor(random()*4))%5,-d*3.35,next+.5)
  next=next===5?14:next===14?24:next===24?34:next===34?52:next===52?64:next+(journey?20+random()*15:9+random()*6)
 }
 while(!journey&&homeDrop*10<travel+48){
  const n=homeDrop++,j=n%30,k=6+furnishedRoute[j]
  const s=dropDistance(n)
  let x=j%2?-2.22:2.25
  if(roadside.some(o=>Math.abs(o.s-s)<1.7&&Math.sign(o.x)===Math.sign(x)))x*=-1
  if((n>=30||!cottageKeys.has(k))&&!livingRoom.owns(k))spawn(k,x,s)
 }
 while(barrier<travel+52){
  const d=random()<.5?-1:1
  const x=d*(barrier===43?2.43:1.25+random()*1.38)
  if((barrier<55||barrier>92)&&!reserved(barrier))wreck(x,barrier)
  barrier+=34+random()*19
 }
}
// Truck-relative rigid bodies. Acceleration and braking feed the cargo simulation.
const C=CANNON,world=new C.World()
world.gravity.set(0,-9.81,0);world.defaultContactMaterial.friction=.5;world.defaultContactMaterial.restitution=.17
function solid(m,x,y,z,w,h,d){
 const b=new C.Body({mass:m,position:new C.Vec3(x,y,z)})
 b.addShape(new C.Box(new C.Vec3(w/2,h/2,d/2)));world.addBody(b);return b
}
const bed=solid(0,0,1.34,1.33,1.88,.12,2.14)
for(const d of [-1,1]){
 solid(0,d*.96,1.65,1.33,.12,.65,2.17)
 solid(0,0,1.65,1.33+d*1.058,1.92,.65,.104)
}
// The slewing base stays fixed. Only the last boom section and its pulley extend.
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const vertical=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1)
const glow=add(rig,new T.PointLight(0x47ffed,0,4))
const current=group(rig)
const strands=[-1,1].map(()=>Array.from({length:20},()=>{
 const m=mesh(current,tube,0,0,0,.017,1,.017,flux)
 m.castShadow=m.receiveShadow=false
 return m
}))
const sparks=Array.from({length:52},()=>{
 const m=mesh(rig,cube,0,0,0,.025,.025,.095,lit)
 m.visible=m.castShadow=m.receiveShadow=false
 return {m,vel:new T.Vector3(),life:0}
})
let sparkIndex=0
function spray(pos,n){
 for(let i=0;i<n;i++){
  const a=sparks[sparkIndex++%sparks.length]
  a.life=.18+Math.random()*.32
  a.vel.set(Math.random()*4-2,Math.random()*3.2,Math.random()*4-2)
  a.m.position.copy(pos);a.m.visible=true
  a.m.quaternion.setFromUnitVectors(forward,a.vel.clone().normalize())
 }
}
function electricity(on,b,t){
 current.visible=on
 flux.emissiveIntensity=on?3.8+sin(t*40):1.7
 glow.intensity=on?6+sin(t*33)*2:0
 if(!on)return
 glow.position.copy(b.position)
 for(let i=0;i<2;i++){
  const origin=rig.worldToLocal(magnet.localToWorld(new T.Vector3(2.42,1.8,.967+.786*i)))
  const prev=origin.clone(),next=origin.clone()
  strands[i].forEach((m,j)=>{
   const f=(j+1)/20,w=sin(f*PI)
   next.lerpVectors(origin,b.position,f)
   next.x+=w*(.24*(2*i-1)+.095*sin(t*44+j*7))
   next.y+=w*(2.2+.19*sin(t*16+j*.6)+.067*cos(j*9+t*65))
   next.z+=w*(.28*(2*i-1)+.09*sin(t*53+j*3))
   m.position.lerpVectors(prev,next,.5)
   const dir=next.clone().sub(prev)
   m.scale.y=dir.length()+.015;m.quaternion.setFromUnitVectors(vertical,dir.normalize())
   prev.copy(next)
  })
 }
}
current.visible=false
const slings=[-1,1].map(()=>mesh(scene,tube,0,0,0,.022,1,.022,brass))
function rigLoad(){
 slings.forEach((line,i)=>{
  line.visible=!!job?.lift&&job.t-job.delay>=1.12&&job.t<job.drop
  if(!line.visible)return
  const a=hook.localToWorld(new T.Vector3(-1.99,2.29,0))
  const b=job.p.localToWorld(new T.Vector3(i ? .205 : -.205,0,0))
  line.position.lerpVectors(a,b,.5);line.scale.y=a.distanceTo(b)
  line.quaternion.setFromUnitVectors(vertical,b.sub(a).normalize())
 })
}
const home=-PI/2
const sleeves=[enamel,steel,brass].map((material,i)=>box(jib,0,0,0,.31-.026*i,.31-.026*i,1,material))
const bands=sleeves.map(()=>box(jib,0,0,0,.34,.34,.085,iron))
function pose(angle,radius,y){
 jib.rotation.y=angle
 const reach=Math.max(.72,radius)
 // Retract the knuckle close to the mast when placing cargo in the bed.
 jib.scale.x=Math.min(1,reach/1.99)
 tip.position.x=Math.min(0,1.99-reach)
 const a=new T.Vector3(-1.32,3.78,0),b=new T.Vector3(-1.99+tip.position.x,3.95,0)
 piston.position.lerpVectors(a,b,.5);piston.scale.z=a.distanceTo(b)
 piston.quaternion.setFromUnitVectors(forward,b.sub(a).normalize())
 sleeves.forEach((m,i)=>{
  const len=piston.scale.z*(3-i)/4
  m.position.copy(a).addScaledVector(b,len/2);m.scale.z=len
  m.quaternion.copy(piston.quaternion)
  bands[i].position.copy(a).addScaledVector(b,len);bands[i].quaternion.copy(m.quaternion)
  bands[i].visible=m.visible=tip.position.x<-.15
 })
 hook.position.y=y-2.24
 for(const rope of ropes){
  const bottom=2.87+hook.position.y
  rope.scale.y=3.95-bottom;rope.position.y=(bottom+3.95)*.5
 }
}
pose(home,1.67,3.04)
function guide(b,dest,k){
 for(const axis of ['x','y','z'])
  b.force[axis]=b.mass*(k*(dest[axis]-b.position[axis])-1.87*Math.sqrt(k)*b.velocity[axis]+(axis==='y'?9.81:0))
}
function operate(o,dt){
 o.t+=dt
 const t=o.t-o.delay,b=o.b
 if(t<0){
  const f=smooth(o.t/o.delay)
  const dest=o.origin.clone().lerp(o.start,f)
  dest.y+=sin(PI*f)*.29
  guide(b,dest,590);electricity(true,b,t)
  o.label='磁力拖拽'
  if(Math.random()<.2)spray(b.position,2)
  return
 }
 const dest=new T.Vector3((o.slot%2-.5)*.78,2.95,.91+Math.floor(o.slot/2)*.9)
 if(o.lift){
  const aim=smooth(t/.62),lower=smooth((t-.59)/.54),raise=smooth((t-1.15)/.67)
  const swing=smooth((t-1.82)/.96),down=smooth((t-2.78)/.27)
  const back=smooth((t-3.08)/.71)
  const targetAngle=Math.atan2(dest.z-boom.position.z,boom.position.x-dest.x)
  const end=targetAngle>0?targetAngle-2*PI:targetAngle
  const angle=T.MathUtils.lerp(T.MathUtils.lerp(home,o.angle,aim),end,swing)
  const r=T.MathUtils.lerp(T.MathUtils.lerp(1.67,o.radius,aim),Math.hypot(dest.x-boom.position.x,dest.z-boom.position.z),swing)
  const h=heightOf[o.k]*.5
  const y=3.04+(o.start.y+h-3.04)*lower*(1-raise)+.13*raise-.52*down
  pose(T.MathUtils.lerp(angle,home,back),T.MathUtils.lerp(r,1.67,back),T.MathUtils.lerp(y,3.04,back))
  o.label=t<.62?'伸臂定位':t<1.15?'放下双索':t<1.82?'绞盘起吊':t<2.78?'回转吊臂':t<3.05?'下放货物':'松钩复位'
  if(t<1.14)guide(b,o.start,450)
  else if(t<3.05){
   const point=new T.Vector3(boom.position.x-r*cos(angle),y-h,boom.position.z+r*sin(angle))
   guide(b,point,640)
  }
  if(o.magnetic&&t<1.13)electricity(true,b,t)
  else electricity(false,b,t)
 }else{
  const rise=smooth(t/.7),across=smooth((t-.69)/.87)
  const pole=new T.Vector3(2.93,1.93,1.37)
  const point=o.start.clone().lerp(pole,rise).lerp(dest,across)
  point.y+=sin(rise*PI)*2.27+sin(across*PI)*1.26
  o.label=t<.72?'磁吸牵引':t<1.71?'越过车斗':'断电落料'
  if(t<1.71){
   guide(b,point,350)
   if(t<.28)b.torque.z=1.8
   if(t>.73&&!o.flash){spray(b.position,24);o.flash=true}
  }
  electricity(t<1.71,b,t)
 }
}
const extraReach=()=>journey?.missions?.effects.reach??0
const power=()=>extraReach()+(levels[0]?4.6+levels[0]*1.55+(journey&&levels[0]>=2?1:0)+(livingRoom.has(7)?1.5:0):3.85)+(livingRoom.has(6)?1:0)
function pickup(automatic=false){
 if(job||modal()||!near)return
 if(near.station)return journey.openStation(near.station)
 if(near.k===5&&!alignment(near).ready)return
 if(journey&&!near.level&&!near.donor)tripSave.write()
 if(!automatic)releaseDrive()
 v=side=0
 if(near.k===5){
  guides.visible=false;docking=null;resetSteering()
  levels[5]=1;near.p.removeFromParent();roadside.splice(roadside.indexOf(near),1);near=null
  refresh();say('挂接成功 · 货位 +6，升级六轮底盘');return
 }
 if(near.k<6&&bag.length>=cap())return openShop('车斗已满，请安装或拆解零件')
 const {p,k}=near
 const index=roadside.indexOf(near)
 if(index>=0)roadside.splice(index,1)
 rig.attach(p)
 p.scale.setScalar(1);const a=p.position
 const b=solid(mass[k]??4,a.x,a.y,a.z,...(p.userData.size??[[.51,.26,.45],[.59,.22,.59],[.68,.56,.57],[.43,.5,.8],[.68,.21,.53]][k]))
 b.angularDamping=.6;b.quaternion.copy(p.quaternion)
 const lift=!levels[0]||k===2||k===3||k>=6
 const delay=levels[0]&&lift ? .78 : 0
 const start=delay?new T.Vector3((a.x<0?-1:1)*2.94,a.y,.18):a.clone()
 const angle=Math.atan2(start.z-boom.position.z,boom.position.x-start.x)
 job={donor:near.donor,level:near.level||1,p,k,b,t:0,start,origin:a.clone(),delay,slot:bag.length%4,lift,magnetic:!!levels[0],
  angle:angle>PI/2?angle-2*PI:angle,radius:Math.hypot(start.x-boom.position.x,start.z-boom.position.z),
  drop:delay+(lift?3.05:1.71),ready:delay+(lift?3.79:2.02)}
 turnWheels(0);chassis.rotation.x=chassis.rotation.z=0
 spray(a,12)
 near=null
}
function storagePose(i){
 const trailer=wagon.visible&&i>=4,index=trailer?i-4:i
 const xyz=new T.Vector3((index%2-.5)*.77,(trailer?1.02:1.68)+Math.floor(index/(trailer?6:4))*.48,(trailer?-.88:.85)+Math.floor(index/2)%(trailer?3:2)*.92)
 return {parent:trailer?wagon:chassis,xyz}
}
function stow(o){
 if(o.b){world.removeBody(o.b);o.b=null}
 const i=bag.indexOf(o)
 if(i<0)return
 const {parent,xyz}=storagePose(i)
 parent.add(o.p);o.p.scale.setScalar(o.door?.61:.82)
 o.p.rotation.set(0,0,o.door?PI/2:0);o.p.position.copy(xyz)
}
function physics(dt,accel,lateral){
 if(job)operate(job,dt)
 for(const o of bag)if(o.b){
  o.b.force.x-=o.b.mass*clamp(lateral,-6,6)*.7
  o.b.force.z+=o.b.mass*clamp(accel,-7,7)*.65
 }
 world.step(dt)
 for(const o of bag)if(o.b){
  o.p.position.copy(o.b.position);o.p.quaternion.copy(o.b.quaternion)
  if(o.b.position.y<1.18)stow(o)
 }
 if(!job)return
 const {k,p,b,t}=job;p.position.copy(b.position);p.quaternion.copy(b.quaternion)
 if(t>job.drop&&world.contacts.some(c=>c.bi===b||c.bj===b)&&!job.hit){
  job.hit=true;spray(b.position,19);bounce=-.055;springV=-.62
 }
 if(t>=job.ready&&(job.hit||t>job.drop+1.05)){
  if(k>=6){
   world.removeBody(b);p.removeFromParent();job=null;count++;livingRoom.collect(k)
   return
  }
  if(job.donor)journey?.missions.record(job.donor)
  const o={k,p,b,l:job.level};bag.push(o);count++;selected=bag.length-1
  if(bag.length>4||!job.hit||b.position.y<1.3)stow(o)
  bounce=-.04;springV=-.42
  say(partName(k,o.l)+' 已装车');job=null
 }
}
// Render each inventory icon from the corresponding roadside model.
const icons=new Map()
function partIcon(k){
 if(icons.has(k))return icons.get(k)
 const studio=new T.Scene(),lensCam=new T.OrthographicCamera(-.58,.58,.43,-.43,.01,12)
 studio.environment=scene.environment
 studio.add(model(k),new T.HemisphereLight(0xffffff,0xe7ba91,1.85))
 const keyLight=new T.DirectionalLight(0xffebcb,3.4)
 keyLight.position.set(3,4,2);studio.add(keyLight)
 lensCam.position.set(2.3,2.5,3.5);lensCam.lookAt(0,0,0)
 const target=new T.WebGLRenderTarget(192,144,{samples:4})
 target.texture.colorSpace=T.SRGBColorSpace
 const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
 renderer.setClearAlpha(0);renderer.setRenderTarget(target);renderer.render(studio,lensCam);renderer.setRenderTarget(prev);renderer.setClearAlpha(alpha)
 const bytes=new Uint8Array(192*144*4)
 renderer.readRenderTargetPixels(target,0,0,192,144,bytes);target.dispose()
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=144
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(192,144)
 for(let y=0;y<144;y++)pixels.data.set(bytes.subarray(y*768,(y+1)*768),(143-y)*768)
 ctx.putImageData(pixels,0,0)
 const url=canvas.toDataURL();icons.set(k,url);return url
}
const statName=['拾取距离','沙地速度','最高时速','总货位','撞开路障']
const partName=(k,l)=>journey?journey.rareName(k,l):types[k]
function stat(k,l){
 return [l?(extraReach()+4.6+l*1.55+(journey&&l>=2?1:0)).toFixed(1)+' 米':'手动 '+(3.85+extraReach()).toFixed(1)+' 米',(journey&&l>=2?100:48+16*l)+'%',Math.round((10+l*3)*3.6)+' km/h',cap()+2*(l-levels[3])+' 格',l?Math.round((7-l)*3.6)+' km/h':'无法撞开'][k]
}
const canUpgradeMounted=o=>!!o&&o.l<3&&levels[o.k]===o.l
function actions(){
 const o=bag[selected],match=o&&bag.find(a=>a!==o&&a.k===o.k&&a.l===o.l)
 $('undo').hidden=!historyStack.length
 $('summary').textContent=bag.length+' / '+cap()+' 格　·　材料 '+metal
 const {tier,score}=truckForm()
 const next=formThresholds[tier+1]
 $('installed').textContent=truckForms[tier]+(next?' · 改装 '+score+'/'+next+' → '+truckForms[tier+1]:' · 满阶')+'　｜　'+(levels.map((n,i)=>n?partName(i,n)+(i===5?'':' Lv.'+n):'').filter(Boolean).join('　')||'原厂四轮底盘')
 $('parts').replaceChildren()
 bag.forEach((a,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<img alt="" src="'+partIcon(a.k)+'"><span>'+partName(a.k,a.l)+' '+a.l+'级</span>'
  if(canUpgradeMounted(a)){b.classList.add('upgradeable');b.title='可与车上同级零件合成'}
  b.classList.toggle('on',i===selected);b.setAttribute('aria-pressed',i===selected)
  b.onclick=()=>{selected=i;$('note').textContent='';actions()};$('parts').append(b)
 })
 $('actions').hidden=!o
 if(!o)$('spec').textContent=count?'车斗已清空，可以继续拾荒。':'车斗是空的。靠近路边的废品，点它的名字装车。'
 else{
  const old=levels[o.k],better=o.l>old,mounted=canUpgradeMounted(o)
  const nextLevel=mounted?o.l+1:o.l
  const change=better||mounted?stat(o.k,old)+' → <strong>'+stat(o.k,nextLevel)+'</strong>':'已安装 '+old+' 级'
  const extra=mounted?'消耗这件备件，车上零件直接升至 '+nextLevel+' 级。':
   o.l===3?'已到最高等级':match?'两件备件合成后，'+statName[o.k]+' '+stat(o.k,o.l+1):
   o.k===0&&better?'安装后自动停车吸取废品，可随时关闭。':'再捡一件同级'+types[o.k]+'可合成。'
  $('spec').innerHTML='<b>'+partName(o.k,o.l)+' · '+o.l+' 级</b><br>'+statName[o.k]+'　'+change+'<br>'+(journey&&nextLevel>=2?controlHint(journey.mods[o.k][1])+' · ':'')+extra
  $('fit').hidden=!better;$('fit').textContent=old?'换装':'安装'
  $('upgradeMounted').hidden=!mounted;$('upgradeMounted').textContent='车上合成 '+nextLevel+' 级'
  $('merge').hidden=!match||o.l===3;$('merge').textContent='备件合成 '+(o.l+1)+' 级'
  $('breakup').textContent='拆解 +'+2**(o.l-1)+' 材料'
 }
 $('build').disabled=metal<3||shelves>=3
 $('build').textContent=shelves>=3?'已满级':metal<3?'还缺 '+(3-metal)+' 材料':'消耗 3 材料'
}
// Keep the original bodies while the game is paused so undo also restores load positions.
const historyStack=[]
function remember(){
 historyStack.push({levels:[...levels],bag:bag.map(o=>({...o})),selected,metal,shelves})
}
$('undo').onclick=()=>{
 const state=historyStack.pop()
 if(!state)return
 for(const o of [...bag])consume(o)
 levels.splice(0,levels.length,...state.levels)
 selected=state.selected;metal=state.metal;shelves=state.shelves
 for(const o of state.bag){
  bag.push(o)
  if(o.b){rig.add(o.p);world.addBody(o.b)}
  else stow(o)
 }
 updated('已撤销上一步')
}
let savedView
function frameShop(){
 const small=matchMedia('(max-width:780px),(pointer:coarse)').matches
 const w=innerWidth,h=innerHeight
 cam.setViewOffset(w,h,small?0:$('shop').offsetWidth*.5,small?$('shop').offsetHeight*.5:0,w,h)
 yaw=levels[2]?2.36:.86;pitch=.57
 zoom=Math.max(1,small?11/(1-$('shop').offsetHeight/h):13,12/(cam.aspect*(small?1:1-$('shop').offsetWidth/w)))/view.frame()
 if(wagon.visible)zoom*=1.44
 dirty=true
}
function openShop(note=''){
 if(job||modal())return
 if(!levels[0]&&bag.some(o=>o.k===0))selected=bag.findIndex(o=>o.k===0)
 historyStack.length=0;v=side=0;keys.clear();clearPressed()
 savedView=[yaw,pitch,zoom]
 $('back').textContent=expedition.active?'返回拆车':'继续驾驶'
 $('note').textContent=note;actions();$('shop').showModal()
 $('parts').querySelector('.on')?.scrollIntoView({block:'nearest'})
 frameShop()
}
new ResizeObserver(()=>{if($('shop').open)frameShop()}).observe($('shop'))
addEventListener('resize',()=>{if($('shop').open)frameShop()})
$('shop').onclose=()=>{
 cam.clearViewOffset();[yaw,pitch,zoom]=savedView
 if(historyStack.length&&$('note').textContent)say($('note').textContent)
 dirty=true
}
$('close').onclick=()=>$('shop').close()
$('shop').onclick=e=>{
 if(e.target!==$('shop'))return
 const r=$('shop').getBoundingClientRect()
 if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)$('shop').close()
}
function consume(o){
 if(o.b)world.removeBody(o.b)
 o.p.removeFromParent();bag.splice(bag.indexOf(o),1)
}
function updated(note){
 const previous=displayedTier
 selected=clamp(selected,0,Math.max(0,bag.length-1));refresh()
 bag.forEach(a=>{if(!a.b)stow(a)})
 const tier=displayedTier
 if(tier>previous)note='进化为'+truckForms[tier]+'！'+note
 $('note').textContent=note;actions();frameShop();dirty=true
}
$('fit').onclick=()=>{
 remember()
 const o=bag[selected],old=levels[o.k];levels[o.k]=o.l
 if(old)o.l=old;else consume(o)
 updated(types[o.k]+'已安装 · '+statName[o.k]+' '+stat(o.k,levels[o.k])+(old?'，旧件已放回':''))
}
$('upgradeMounted').onclick=()=>{
 const o=bag[selected]
 if(!canUpgradeMounted(o))return
 remember()
 consume(o)
 const level=++levels[o.k]
 updated(partName(o.k,level)+'已升至 '+level+' 级 · '+statName[o.k]+' '+stat(o.k,level))
}
$('merge').onclick=()=>{
 const o=bag[selected],pair=bag.find(a=>a!==o&&a.k===o.k&&a.l===o.l)
 if(!pair||o.l===3)return
 remember();consume(pair);o.l++;selected=bag.indexOf(o);updated(canUpgradeMounted(o)?'备件已合成，可继续与车上零件合成':o.l>levels[o.k]?'备件已合成，可安装到车上':'备件已合成，已留在车斗')
}
$('breakup').onclick=()=>{remember();const o=bag[selected];metal+=2**(o.l-1)+(livingRoom.has(3)?1:0);consume(o);updated('已回收材料')}
$('build').onclick=()=>{remember();metal-=3;shelves++;updated('焊接完成，货位 +2')}
$('back').onclick=()=>$('shop').close()
$('garage').onclick=()=>openShop()

$('more').onclick=()=>{finish+=300;$('end').close()}
function key(e){return ({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase()}
onkeydown=e=>{
 if(modal()){if(key(e)==='e'&&!e.repeat)$('shop').close();return}
 const k=key(e)
 if(k===' ')e.preventDefault()
 if(k==='q'&&!e.repeat)expedition.enterExit()
 else if(k==='f'&&!e.repeat)expedition.interact()
 else if(k==='e'&&!e.repeat&&!expedition.active)openShop()
 else keys.add(k)
}
onkeyup=e=>keys.delete(key(e))
onblur=()=>{keys.clear();clearPressed()}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('pressed')}
 b.onpointercancel=b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('pressed')}
 b.oncontextmenu=e=>e.preventDefault()
}
// Keep analog input separate from keyboard and pedal state for two-thumb driving.
const drivePad=$('drivePad'),driveStick=new T.Vector2()
let driveFinger=null
function releaseDrive(){
 driveFinger=null;driveStick.set(0,0)
 drivePad.classList.remove('held')
 drivePad.lastChild.style.transform=''
}
function steerDrive(e){
 if(e.pointerId!==driveFinger)return
 const rect=drivePad.getBoundingClientRect(),radius=rect.width*.32
 const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 const scale=1/Math.max(radius,Math.hypot(x,y))
 const axis=(n,dead)=>Math.sign(n)*Math.max(0,(Math.abs(n)-dead)/(1-dead))
 driveStick.set(axis(x*scale,.12),axis(-y*scale,.25))
 drivePad.lastChild.style.transform='translate('+x*scale*radius+'px,'+y*scale*radius+'px)'
}
drivePad.onpointerdown=e=>{
 if(driveFinger!==null||job||modal())return
 driveFinger=e.pointerId;drivePad.setPointerCapture(driveFinger)
 drivePad.classList.add('held');steerDrive(e)
}
drivePad.onpointermove=steerDrive
drivePad.onpointerup=drivePad.onpointercancel=drivePad.onlostpointercapture=e=>{
 if(e.pointerId===driveFinger)releaseDrive()
}
addEventListener('resize',releaseDrive)
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();clearPressed()}})
// The rig origin lies between the axles. Positive heading points right (-Z forward).
const frontWheels=wheels.slice(0,6).filter(w=>w.position.z<0)
const rearAxle=Math.max(...wheels.slice(0,6).map(w=>w.position.z))
const wheelbase=rearAxle-frontWheels[0].position.z
for(const wheel of frontWheels)wheel.rotation.order='YXZ'
let steerAngle=0
function turnWheels(angle){
 steerAngle=angle
 const curvature=Math.tan(angle)/wheelbase
 // Both front tyres turn about the same point on the rear axle line.
 for(const wheel of frontWheels){
  wheel.rotation.y=-Math.atan2(wheelbase*curvature,1-wheel.position.x*curvature)
 }
 return curvature
}
function resetSteering(){
 turnWheels(0)
 rig.rotation.y=towPivot.rotation.y=0
}
function driveArc(input,dt){
 const heading=-rig.rotation.y,speed=Math.abs(v),direction=v<0?-1:1
 const lock=.61/(1+.005*speed*speed)
 // On this narrow highway assist with unwinding the wheel as the stick centres.
 const headingLimit=.56/(1+.003*speed*speed)
 const desired=direction*input*headingLimit
 const unwind=direction>0&&Math.abs(desired)<Math.abs(heading)
 const gain=unwind?1.38:2.7
 const target=speed<.05?input*lock:clamp(direction*(desired-heading)*gain,-lock,lock)
 const curvature=turnWheels(steerAngle+(target-steerAngle)*(1-Math.exp(-dt*14)))
 const distance=v*dt,delta=distance*curvature
 const mid=heading+delta*.5,nextHeading=heading+delta
 const arc=distance*(1-delta*delta/24)
 const dx=arc*sin(mid)+rearAxle*(sin(nextHeading)-sin(heading))
 const ds=arc*cos(mid)+rearAxle*(cos(nextHeading)-cos(heading))
 return {dx,ds,nextHeading}
}
function controls(dt){
 const old=v,sx=side
 const steering=(Number(keys.has('d'))-Number(keys.has('a')))||driveStick.x
 const throttle=(Number(keys.has('w'))-Number(keys.has('s')))||driveStick.y
 const autoBrake=touchUI.matches&&!throttle
 const brake=keys.has(' ')||autoBrake,rough=Math.abs(pos)>3.9
 const max=(10+levels[2]*3)*(livingRoom.has(1)?1.15:1)*(expedition.boost?1.25:1)*(journey?.boost?1.38:1)*(rough&&!(journey&&levels[1]>=2) ? .48+.16*levels[1] : 1)
 const trailer=roadside.find(o=>o.k===5)
 const gap=trailer?travel-trailer.s:Infinity
 const backing=trailer&&trailer.passed&&gap>4.25&&gap<8
 if(!job){
  v=throttle&&!brake?clamp(v+throttle*(throttle*v<0?17:(5+levels[2])*(journey?.missions.effects.accel??1)*(livingRoom.has(9)?1.25:1))*dt,-4,max):Math.sign(v)*Math.max(0,Math.abs(v)-(autoBrake?36:brake?23:6)*dt)
  // Partial stick tilt sets a low cruising speed for precise hitch alignment.
  if(throttle&&Math.abs(throttle)<1&&!brake&&v*throttle>0){
   const limit=(v>0?max:4)*Math.abs(throttle)
   if(Math.abs(v)>limit)v=Math.sign(v)*Math.max(limit,Math.abs(old)-12*dt)
  }
  if(backing&&v<0)v=Math.max(v,-1.55)
  if(travel+v*dt<0)v=0
 }
 const arc=driveArc(job?0:steering,dt)
 const origin=pos,heading=-rig.rotation.y
 pos=clamp(pos+arc.dx,-4.47,4.47)
 if(trailer){
  if(gap>hitchSpan+.36)trailer.passed=true
  const lateral=Math.abs(trailer.x-pos)
  const stop=hitchSpan+rearPin*(cos(arc.nextHeading)-1)
  if(arc.ds<0&&gap>=stop-.001&&gap+arc.ds<stop&&lateral<2.16){
   const fraction=(stop-gap)/arc.ds
   pos=origin+(pos-origin)*clamp(fraction,0,1)
   arc.nextHeading=heading+(arc.nextHeading-heading)*clamp(fraction,0,1)
   arc.ds=Math.min(0,stop-gap);v=arc.ds/dt
  }
  if(arc.ds>0&&gap<=-4.499&&gap+arc.ds>-4.5&&lateral<2.16){
   arc.ds=Math.max(0,-4.5-gap);v=arc.ds/dt
  }
  if(gap>-4.499&&gap<stop-.001&&lateral<2.16){
   pos=trailer.x-Math.sign(trailer.x)*2.16
  }
 }
 // Rusted donor car beside the starting position.
 if(pos< -1.66){
  if(travel<6.24)pos=-1.66
  else if(travel+arc.ds<6.24)v=0
 }
 for(const w of obstacles){
  const gap=w.s-travel
  if(Math.abs(w.x-pos)>2.08||Math.abs(gap)>4.51||w.hit)continue
  if(levels[4]&&Math.abs(v)>=7-levels[4]){
   w.hit=1;v*=journey&&levels[4]>=2 ? .93 : .69;springV=1.1;say('撞开废车')
  }else if(gap*v>0){
   v=-Math.sign(v)*3.8;side=0;springV=.85;say('废车挡路 · 转向绕开或加装钢板')
  }
 }
 if(!v||Math.sign(v)!==Math.sign(arc.ds)){
  pos=origin;arc.ds=v*dt;arc.nextHeading=heading
 }
 const nextHeading=arc.nextHeading
 rig.rotation.y=-nextHeading
 side=(pos-origin)/dt
 // The drawbar turns at the rear pin, following its displacement rather than the steering input.
 if(wagon.visible){
  const pinX=pos-origin-rearPin*(sin(nextHeading)-sin(heading))
  const pinS=arc.ds-rearPin*(cos(nextHeading)-cos(heading))
  const trailerHeading=heading-towPivot.rotation.y
  const follow=Math.atan2(pinX+drawbar*sin(trailerHeading),pinS+drawbar*cos(trailerHeading))
  towPivot.rotation.y=clamp(nextHeading-follow,-.54,.54)
 }
 const acc=(v-old)/dt,lat=(side-sx)/dt
 const bump=sin(travel*3.6)*(rough?.093:.017)*Math.min(1,Math.abs(v)/4)
 springV+=((bump-bounce)*128-13*springV)*dt;bounce+=springV*dt
 chassis.position.y=bounce;chassis.rotation.z=clamp(-lat*.003,-.075,.075);chassis.rotation.x=clamp(acc*.003,-.055,.055)
 view.speed=arc.ds/dt;view.wheelSpeed=v;run=Math.abs(v)>.001
 for(const p of [ground,verge,nextStrip])p.position.x=-pos
 return [acc,lat]
}
const garage=group(scene)
depot(garage,true)
waterTower(group(garage,-4.336,0,-.892))
garage.rotation.y=-PI/2;garage.visible=false
function updateWorld(dt){
 const garageAt=journey?journey.nearest(journey.stations).s:98
 garage.position.set(10.913-pos,0,travel-garageAt)
 garage.visible=Math.abs(travel-garageAt)<32
 populate()
 camp.position.set(-pos,0,travel-finish)
 camp.visible=travel>finish-42
 let best=Infinity;near=null;docking=null;guides.visible=false
 for(const o of [...roadside,...obstacles]){
  const z=travel-o.s,p=o.p
  if(z>45&&o.k!==5&&!o.donor){
   p.removeFromParent();roadside.splice(roadside.indexOf(o),1);continue
  }
  p.visible=z>-34&&z<22
  if(o.donor){
   // Retain the parts for backtracking, without updating distant scene graphs.
   if(!p.visible){if(p.parent)p.removeFromParent();continue}
   if(!p.parent)scene.add(p)
   if(o.hit)o.x=Math.sign(o.x)*Math.min(6.65,Math.abs(o.x)+dt*5)
  }
  p.position.set(o.x-pos,o.k!==undefined?heightOf[o.k]*.73:0,z)
  if(o.k===undefined||o.k===5&&wagon.visible||o.k>=6&&livingRoom.owns(o.k))continue
  const d=Math.hypot(o.x-pos,z)
  if(d<best){best=d;near=o}
 }
 const offer=journey?.stationTarget()
 if(offer&&offer.d<best){near=offer;best=offer.d}
 const tow=roadside.find(o=>o.k===5&&travel-o.s>=-6&&travel-o.s<19)
 if(tow){near=tow;guideTrailer(tow);best=docking.distance}
 const tag=$('focus')
 tag.hidden=!near||!!job||best>13
 if(!tag.hidden){
  const q=near.p.position.clone();q.y+=near.k===5?1.55:.85;if(docking)q.z-=drawbar;q.project(cam)
  const narrow=innerWidth<=780
  const tx=clamp((q.x+1)*innerWidth*.5,74,innerWidth-74)
  const limit=narrow?(tx>innerWidth-155?208:145):145
  tag.style.left=tx+'px'
  tag.style.top=clamp((1-q.y)*innerHeight*.5,Math.min(limit,innerHeight*.48),innerHeight-100)+'px'
  if(q.z>1||Math.abs(q.x)>1.1||Math.abs(q.y)>1.12)tag.hidden=true
  setHudText('target',near.station?'稀有零件':types[near.k]);setHudText('distance',best.toFixed(1)+' m')
  tag.classList.toggle('ready',docking?docking.ready:near.k!==5&&best<=power())
 }
 if(near?.k===5 ? !docking?.ready : best>power())near=null
 if(!expedition.ready&&near&&!near.station&&autoCollect&&levels[0]&&near.k!==5&&(near.k>=6||bag.length<cap())&&!job&&run&&best<power()-.15)pickup(true)
 if(dt>0&&travel>=finish&&!job){
  keys.clear();v=side=0;run=false
  $('result').textContent='走了 '+finish+' 米，捡到 '+count+' 件废品，装上 '+levels.filter(Boolean).length+' 种配件。'
  if(journey)$('result').textContent=journey.report()
  $('end').showModal()
 }
}
let autoCollect=true
const pads=[...document.querySelectorAll('[data-key]')]
function clearPressed(){releaseDrive();pads.forEach(b=>b.classList.remove('pressed'))}
const touchUI=matchMedia('(pointer:coarse), (max-width:780px)')
function controlHint(text){
 if(!touchUI.matches||typeof text!=='string')return text
 return text.replace(/( · |  )F$/,'').replaceAll('Q 回驾驶室','点上车')
  .replaceAll('H 布置','生活车厢布置').replaceAll('按 生活车厢布置','打开生活车厢布置')
  .replaceAll('靠近后按 F','靠近后点挑选').replaceAll('按 M','点路线').replaceAll('按 R','点旋转')
  .replace(/按 H |H /g,'点车厢').replace(/按 Q |Q /g,'点').replace(/按 F |F /g,'点').replaceAll('E 改装','点改装')
  .replaceAll('点旋转 旋转','点旋转调整角度').replaceAll('按 Shift','点涡轮').replaceAll(' ⇧','')
}
function setHudText(id,text){
 if(['goal','hint','turbo','roomUse','salvageMark'].includes(id))text=controlHint(text)
 const el=$(id);if(el.textContent!==text)el.textContent=text
}
function aimCamera(){yaw=.12;pitch=.91;zoom=1;dirty=true}
$('resetCam').onclick=aimCamera
$('auto').onclick=()=>{autoCollect=!autoCollect;say(autoCollect?'靠近废品自动停车':'手动拾取已开启')}
let startTap
cv.addEventListener('pointerdown',e=>{startTap=[e.clientX,e.clientY]})
cv.addEventListener('pointerup',e=>{
 if(livingRoom.open||expedition.active||!startTap||!near||job||Math.hypot(e.clientX-startTap[0],e.clientY-startTap[1])>8)return
 const q=near.p.position.clone().project(cam)
 if(Math.hypot((q.x+1)*innerWidth*.5-e.clientX,(1-q.y)*innerHeight*.5-e.clientY)<54)pickup()
})
$('focus').onclick=()=>near?pickup():say('再靠近一些，标记变黄就能装车')
function hud(){
 const speed=Math.round(Math.abs(v)*3.6)
 setHudText('speed',String(speed));setHudText('gear',v<-.05?'R':v>.05?'D':'N')
 $('arc').setAttribute('stroke-dasharray',Math.min(273,speed/72*273)+' 365')
 setHudText('dist',Math.floor(travel)+' / '+finish+' m')
 $('progress').style.width=Math.min(100,travel/finish*100)+'%'
 const magnetInBag=bag.some(a=>a.k===0)&&!levels[0]
 const full=bag.length>=cap()
 setHudText('goal',wagon.visible?'拖车已挂接，前往营地':levels[0]?'在 64 米处挂接拖车':magnetInBag?'打开改装，安装电磁铁':travel>10?'沿路收集零件，前往营地':'靠近路边的电磁铁')
 if(!docking&&!wagon.visible&&travel>74)setHudText('goal','已驶过拖车，可倒车返回')
 setHudText('load',bag.length+' / '+cap());setHudText('metal',String(metal))
 $('load').style.color=full?'#ffba5b':''
 $('garage').classList.toggle('hot',!job&&(magnetInBag||full))
 $('auto').hidden=!levels[0];setHudText('auto',autoCollect?'磁吸 · 开':'磁吸 · 关')
 $('auto').setAttribute('aria-pressed',autoCollect)
 $('auto').disabled=$('garage').disabled=!!job
 $('hud').classList.toggle('busy',!!job)
 if(expedition.active)return
 $('work').hidden=!job
 if(job)$('work').firstElementChild.style.width=Math.min(100,job.t/job.ready*100)+'%'
 if(docking)setHudText('goal',docking.ready?'车钩已对准':'对接拖车 · 两个黄圈重合')
 const action=near?(near.station?'挑选稀有件':near.k===5?'挂接拖车':full&&near.k<6?'整理车斗':'收取'+types[near.k]):''
 $('pick').hidden=!!job||!action
 if(action){
  const key='F'
  if($('pick').dataset.name!==key+action){
   $('pick').innerHTML='<kbd>'+key+'</kbd>'+action
   $('pick').dataset.name=key+action
  }
 }
 const touch=touchUI.matches
 const text=job?job.label+' · '+types[job.k]:action?'':docking?docking.message:timer>0?message:magnetInBag?'打开改装，安装电磁铁':full?'车斗已满，打开改装整理货物':travel<.4?(touch?'上推前进 · 下拉倒车 · 松手停':'按住 W 出发'):run?'':bag.length? '打开改装，查看刚捡到的零件':''
 setHudText('hint',text)
 pads.forEach(b=>b.classList.toggle('pressed',keys.has(b.dataset.key)))
}
let remainder=0
view.suspension=true
view.simulate=dt=>{
 if(livingRoom.open){livingRoom.tick(dt);return}
 if(modal()||dt<=0){run=false;return}
 journey?.update(dt)
 dirty=true;timer-=dt
 const [a,l]=expedition.active?[0,0]:controls(dt)
 if(!expedition.active)updateWorld(dt)
 expedition.tick(dt)
 remainder+=dt
 while(remainder>=1/120){physics(1/120,a,l);remainder-=1/120}
 for(const a of sparks)if(a.m.visible){
  a.life-=dt;a.m.visible=a.life>0
  a.vel.y-=dt*9.81;a.m.position.addScaledVector(a.vel,dt)
 }
 rigLoad()
 hud();expedition.display(dt);livingRoom.tick(dt);journey?.hud()
}
view.frame=()=>T.MathUtils.lerp(Math.max(wagon.visible||docking?26:19,13.5/cam.aspect),Math.max(8.5+expedition.houseBlend*5.6,(6.1+expedition.houseBlend*3.2)/cam.aspect),expedition.blend)
view.target=()=>{
 const center=$('shop').open?[0,1.52,wagon.visible?1.55:0]:[0,.9,wagon.visible||docking?1.24:-.85]
 if(!expedition.blend)return center
 const a=expedition.actor
 return [a.x,.85,a.z].map((n,i)=>T.MathUtils.lerp(center[i],n,expedition.blend))
}
yaw=.12;pitch=.91

'use strict'
const palette=['#e99924','#b83e21','#347c76','#697042','#54729b','#ddd1ab']
const storageKey='saltroad.outfit.v1'
function readLook(){
 try{
  const data=JSON.parse(localStorage.getItem(storageKey))
  if(typeof data?.code==='string'&&/^[012][0-4][012]{6}$/.test(data.code)&&Number.isInteger(data.dye)&&palette[data.dye])return {...data,gender:data.gender===1?1:0}
 }catch{}
}
const trailPacks={
 4:['帆布包',0xaa7543,0x693d2b,.32,.30,.16],
 5:['邮差包',0x237478,0xdfa342,.40,.27,.17],
 6:['旅行包',0xcf5825,0x34544b,.36,.38,.20],
 7:['工具包',0x335477,0xd58629,.41,.36,.22],
 8:['登山包',0x55723e,0xb98952,.37,.44,.23],
 9:['补给包',0xc53829,0xf5d8a2,.42,.40,.24],
 10:['重型包',0x505f65,0xd69430,.43,.45,.25],
 11:['保温包',0x288ea2,0xbde5dd,.44,.46,.26],
 12:['动力背架',0x344049,0xe16b24,.45,.47,.27]
}
function createScavenger(packSize=null){
const hero=group(scene),sphereGeo=new T.SphereGeometry(1,32,20)
const clothMap=texture('#efeddf','cloth')
function cloth(color){
 const material=new T.MeshStandardMaterial({color,map:clothMap,roughness:.91,bumpMap:clothMap,bumpScale:.00088})
 material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 yarn=vMapUv*vec2(374.,244.);
   float weave=sin(yarn.x)*sin(yarn.y);
   float fade=1.-smoothstep(.7,3.,length(fwidth(yarn)));
   diffuseColor.rgb*=1.+.14*weave*fade;
  `).replace('#include <opaque_fragment>',`
   float fuzz=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   outgoingLight+=fuzz*(diffuseColor.rgb*.37+vec3(.044,.036,.023));
   #include <opaque_fragment>
  `)
 }
 return material
}
function metalFinish(color){return new T.MeshStandardMaterial({color,metalness:.72,roughness:.34,map:chip,bumpMap:chip,bumpScale:.001})}
const coat=cloth(0xffaf26),leather=cloth(0x5a3222),dark=cloth(0x262b2a),fabric=cloth(0x294253),khaki=cloth(0x89784f)
const copper=metalFinish(0xd99547),steelGrey=metalFinish(0x525d60),silver=metalFinish(0xaeb9bd),oxblood=cloth(0xcb3421),canvasWhite=cloth(0xd3c5a2)
const aqua=new T.MeshStandardMaterial({color:0x08687a,metalness:.55,roughness:.12,envMapIntensity:1.8})
const lightBlue=new T.MeshBasicMaterial({color:0x7effee}),bulb=new T.MeshBasicMaterial({color:new T.Color(3.2,2.4,1.13)})
const skin=new T.MeshStandardMaterial({color:0xd38b61,roughness:.84})
const shadow=add(hero,new T.Mesh(new T.PlaneGeometry(1.45,.94),contactMat),0,.004,0);shadow.rotation.x=-PI/2
function oval(p,x,y,z,a,b,c,m){return mesh(p,sphereGeo,x,y,z,a,b,c,m)}
function form(p,x,y,z,profile,depth,m){
 const path=profile.map(([r,h])=>new T.Vector2(r,h))
 const geo=new T.LatheGeometry([new T.Vector2(0,path[0].y),...path,new T.Vector2(0,path.at(-1).y)],32)
 return mesh(p,geo,x,y,z,1,1,depth,m)
}
function cord(p,m,r,...points){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),16,r,8)
 return mesh(p,g,0,0,0,1,1,1,m)
}
function hoop(p,x,y,z,r,t,m,axis='y'){
 const o=mesh(p,new T.TorusGeometry(r,t,10,36),x,y,z,1,1,1,m)
 if(axis==='y')o.rotation.x=PI/2
 if(axis==='x')o.rotation.y=PI/2
 return o
}
function pouch(p,x,y,z,w,h,m){
 box(p,x,y,z,w,h,.055,m)
 box(p,x,y+h*.21,z+.031,w*1.02,h*.42,.016,m)
 box(p,x,y+.002,z+.043,w*.24,h*.52,.012,leather)
 cyl(p,x,y-.009,z+.052,.008,.006,copper,'z')
}
const torso=group(hero),head=group(torso,0,1.61,.018)
head.scale.setScalar(1.21)
const parts=Array.from({length:8},(_,slot)=>Array.from({length:3},()=>group(slot<2?head:[2,5].includes(slot)?torso:hero)))
// Face, ears, hairline, padded collar and permanently worn neck scarf.
// Sculpt the jaw independently from the cranium. The eye sockets share one
// surface across hats and masks so a change of gear never shifts the gaze.
function sculptFace(female){
 const geo=new T.SphereGeometry(1,56,40),p=geo.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const jaw=T.MathUtils.smoothstep(-y,.19,1)
  const cheek=Math.exp(-((Math.abs(x)-.52)**2*19+(y+.22)**2*29))*Math.max(0,z)
  const socket=Math.exp(-((Math.abs(x)-.4)**2*35+y*y*68))*Math.max(0,z)
  p.setXYZ(i,x*(1-jaw*(female?.19:-.045)),y+jaw*(female?.18:.117),z+.235*jaw+.077*cheek-.035*socket)
  const beard=female?0:T.MathUtils.smoothstep(-y+.32*x*x,.44,.71)
  const shade=1-.27*socket-.12*jaw-.32*beard
  colors.push(shade,shade*(1-.47*cheek),shade*(1-.41*cheek))
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 return geo
}
const faces=[sculptFace(false),sculptFace(true)]
const complexion=new T.MeshStandardMaterial({color:0xd28a5f,vertexColors:true,roughness:.84})
const faceShape=mesh(head,faces[0],0,-.006,0,.161,.199,.158,complexion)
const hairCap=oval(head,0,.064,-.036,.169,.158,.155,dark)
for(let d of [-1,1]){
 oval(head,d*.157,-.013,0,.024,.048,.031,skin)
 oval(head,d*.139,.045,.032,.023,.087,.047,dark)
}
form(torso,0,1.31,0,[[.153,0],[.174,.03],[.145,.07],[.155,.11],[.121,.135]],.94,oxblood)
for(let j=0;j<3;j++)hoop(torso,0,1.338+j*.031,0,.143,.022,oxblood).rotation.z=j*.081
cord(torso,oxblood,.035,[-.093,1.393,.082],[-.13,1.31,.145],[-.142,1.216,.157])
for(let d of [-1,1]){
 const hand=group(hero,d*.352,.876,.155);hand.scale.setScalar(1.13)
 oval(hand,0,0,0,.063,.091,.065,leather)
 oval(hand,-d*.051,.006,.033,.032,.052,.032,dark)
 for(let n=0;n<4;n++)oval(hand,d*.022,-.033+n*.024,.046,.039,.016,.032,dark)
 cyl(hand,0,.082,-.028,.071,.067,steelGrey)
}
for(let k=0;k<3;k++){
 const [hat,mask,jacket,pants,boots,pack,tool,belt]=parts.map(arr=>arr[k])
 const clothLeg=[khaki,fabric,dark][k],trim=[leather,steelGrey,copper][k]
 // Headwear
 if(k===0){
  oval(hat,0,.107,-.005,.186,.129,.178,dark)
  cyl(hat,0,.076,0,.188,.059,fabric)
  for(let n=0;n<36;n++)cyl(hat,.188*cos(n*PI/18),.077,.188*sin(n*PI/18),.006,.054,fabric)
  box(hat,.056,.075,.18,.057,.037,.013,coat)
 }else{
  oval(hat,0,.101,-.009,.191,.139,.185,k===1?coat:steelGrey)
  oval(hat,0,.081,.027,.205,.025,k===1?.231:.189,k===1?coat:dark)
  for(let d of [-1,1]){
   cord(hat,k===1?coat:trim,.013,[d*.061,.091,-.18],[d*.06,.217,-.08],[d*.06,.227,.033],[d*.06,.106,.178])
   cyl(hat,d*.171,.011,-.016,.069,.047,trim,'x')
   cyl(hat,d*.199,.011,-.016,.048,.013,steelGrey,'x')
  }
  for(let d of [-1,1]){
   for(let n=0;n<4;n++)cyl(hat,d*.181,.098,-.06+n*.04,.009,.014,silver,'x')
  }
  if(k===1){
   const hardShell=new T.MeshPhysicalMaterial({color:coat.color,map:chip,roughness:.34,clearcoat:.52,clearcoatRoughness:.29})
   hardShell.color=coat.color
   for(const item of hat.children)if(item.material===coat)item.material=hardShell
   // Raised crown rib with a faded safety stripe and rear adjuster.
   cord(hat,hardShell,.015,[0,.106,-.19],[0,.206,-.128],[0,.242,-.009],[0,.207,.108],[0,.154,.16])
   cord(hat,canvasWhite,.006,[0,.12,-.198],[0,.219,-.133],[0,.255,-.009],[0,.22,.115],[0,.167,.166])
   box(hat,0,.077,-.189,.107,.048,.022,leather)
   box(hat,0,.078,-.202,.057,.03,.008,steelGrey)
   for(const d of [-1,1]){
    for(let j=0;j<3;j++){
     const a=.72+j*.165
     const vent=oval(hat,d*.162*sin(a),.174,-.009-.157*cos(a),.006,.017,.004,dark)
     vent.rotation.set(.72,-d*a,0,'YXZ')
    }
    cyl(hat,d*.04,.076,-.205,.007,.005,copper,'z')
   }
   // Rolled rim, reflective tape and a caged headlamp.
   hoop(hat,0,.083,-.007,.188,.009,dark)
   hoop(hat,0,.127,-.007,.184,.012,canvasWhite)
   for(const d of [-1,1]){
    cyl(hat,d*.212,.011,-.016,.033,.016,copper,'x')
    cyl(hat,d*.224,.011,-.016,.017,.014,dark,'x')
   }
   box(hat,0,.131,.176,.101,.063,.019,steelGrey)
   cyl(hat,0,.136,.192,.051,.043,dark,'z')
   hoop(hat,0,.136,.218,.041,.008,copper,'z')
   oval(hat,0,.136,.218,.035,.035,.013,bulb)
  }
  if(k===2){
   box(hat,0,.148,.155,.143,.082,.064,dark)
   for(let i=-1;i<=1;i++)cyl(hat,i*.043,.149,.195,.017,.024,bulb,'z')
   cyl(hat,-.176,.195,-.073,.006,.29,silver)
   oval(hat,-.176,.34,-.073,.012,.012,.012,lightBlue)
  }
 }
 // Eyewear and breathing apparatus
 cyl(mask,0,.009,0,.174,.045,leather)
 oval(mask,0,-.104,.058,.159,.107,.13,k===0?oxblood:dark)
 if(k===2){
  box(mask,0,.003,.15,.31,.133,.093,steelGrey)
  box(mask,0,.008,.2,.276,.084,.017,aqua)
  box(mask,0,.027,.21,.241,.009,.005,lightBlue)
  for(let i=-2;i<=2;i++)box(mask,i*.023,-.109,.186,.011,.06,.025,silver)
 }
 for(let d of [-1,1]){
  if(k<2){
   const eye=group(mask,d*.076,.006,.145);eye.rotation.y=d*.28
   cyl(eye,0,0,0,.078,.07,dark,'z')
   hoop(eye,0,0,.036,.063,.011,k?copper:silver,'z')
   oval(eye,0,0,.038,.059,.059,.021,aqua)
   oval(eye,-.019,.021,.056,.017,.006,.005,lightBlue).rotation.z=.48
   cord(eye,silver,.003,[-.04,.017,.052],[-.026,.035,.053],[-.007,.041,.054])
  }
  if(k>0){
   const filter=group(mask,d*.103,-.098,.132);filter.rotation.y=d*.63
   cyl(filter,0,0,0,.05,.072,trim,'z')
   cyl(filter,0,0,.04,.044,.014,dark,'z')
   for(let i=-2;i<=2;i++)box(filter,0,i*.014,.049,.068-Math.abs(i)*.008,.005,.007,steelGrey)
  }
 }
 // Layered jackets and shaped sleeves
 form(jacket,0,.849,0,[[.172,0],[.209,.023],[.202,.073],[.186,.124],[.196,.18],[.187,.206],[.225,.32],[.239,.41],[.222,.444],[.137,.497]],.72,k===2?steelGrey:coat)
 box(jacket,0,1.149,.149,.022,.323,.019,dark)
 for(let j=0;j<6;j++)cyl(jacket,.003,1.017+j*.051,.159,.005,.01,copper,'z')
 for(let d of [-1,1]){
  cord(jacket,leather,.026,[d*.135,1.008,.101],[d*.15,1.21,.132],[d*.16,1.32,.025],[d*.14,1.25,-.144])
  box(jacket,d*.151,1.239,.139,.057,.046,.023,silver)
  for(let j=0;j<6;j++)box(jacket,d*.154,1.043+j*.026,.143,.009,.011,.006,brass)
  if(k===1){
   // Bound shoulder seams, webbing and a reflective strip on each breast pocket.
   cord(jacket,khaki,.006,[d*.197,1.278,.088],[d*.181,1.261,.111],[d*.175,1.222,.125])
   for(let row=0;row<5;row++)box(jacket,d*.133,1.037+.038*row,.162,.009,.016,.007,canvasWhite)
   pouch(jacket,d*.082,1.156,.142,.109,.124,fabric)
   box(jacket,d*.082,1.18,.208,.081,.017,.007,canvasWhite)
   cord(jacket,dark,.012,[d*.142,.977,.115],[d*.164,1.178,.122],[d*.15,1.311,.045])
  }
  if(k===2){
   box(jacket,d*.098,1.211,.155,.154,.15,.044,coat).rotation.y=d*.21
   for(let i=0;i<3;i++)box(jacket,d*.077,1.018+i*.042,.142,.137,.034,.033,iron)
  }
  if(k===2){
   for(let j=0;j<3;j++)box(jacket,d*.082,1.239-j*.022,.186,.079,.01,.009,d===1?dark:lightBlue)
   for(let n=0;n<2;n++)cyl(jacket,d*.144,1.166+n*.095,.175,.009,.019,steelGrey,'z')
  }
  const arm=group(jacket,d*.232,1.253,.005)
  arm.rotation.z=d*.32
  oval(arm,0,0,0,.106,.107,.114,k===2?steelGrey:coat)
  form(arm,0,-.23,0,[[.079,0],[.089,.04],[.079,.065],[.088,.144],[.095,.23]],1.08,coat)
  if(k===1){
   for(const offset of [-.022,.022])cyl(arm,0,-.138+offset,0,.09,.008,dark)
   for(let i=0;i<2;i++)hoop(arm,0,-.189-i*.023,0,.084,.007,coat).rotation.z=d*(i?.12:-.11)
  }
  cyl(arm,0,-.138,0,.089,.034,k?canvasWhite:leather)
  if(k!==2){
   cyl(arm,d*.086,-.062,0,.048,.025,k?0x335c57:dark,'x')
   for(let n=-1;n<=1;n++)box(arm,d*.102,-.062+n*.015,0,.005,.007,.044,canvasWhite)
  }
  const fore=group(arm,0,-.223,0);fore.rotation.x=-.81
  oval(fore,0,-.078,0,.081,.143,.081,k?trim:coat)
  for(let j=0;j<3;j++)cyl(fore,0,-.045-j*.048,0,.081,.015,k===2?coat:dark)
  if(k===2){
   oval(arm,d*.034,.025,0,.115,.096,.139,coat)
   cyl(arm,d*.135,.018,0,.05,.028,steelGrey,'x')
   cyl(arm,d*.152,.018,0,.025,.009,lightBlue,'x')
   cyl(fore,d*.078,-.091,0,.019,.18,silver)
  }
  // Trouser pleats, knees and boot tread
  const leg=group(pants,d*.123,0,0)
  const shin=group(leg);shin.name='shin'
  form(shin,0,.157,0,[[.082,0],[.095,.07],[.082,.132],[.096,.23],[.086,.258],[.105,.32]],1.03,clothLeg)
  oval(shin,0,.455,0,.101,.097,.102,clothLeg)
  form(leg,0,.157,0,[[.101,.292],[.105,.32],[.094,.355],[.11,.52],[.117,.665],[.114,.741]],1.03,clothLeg)
  if(k===1){
   for(let n=0;n<3;n++)hoop(shin,0,.278+n*.043,0,.088+n*.003,.008,fabric).rotation.z=d*(n%2?.16:-.1)
   cord(leg,khaki,.003,[d*.068,.556,.083],[d*.071,.652,.089],[d*.068,.804,.093])
  }
  if(k>0){
   cyl(leg,0,.456,0,.104,.039,leather)
   oval(leg,0,.452,.087,.085,.105,.044,k===2?coat:steelGrey)
   for(let n=-1;n<=1;n++)box(leg,0,.451+.038*n,.13,.096,.012,.009,dark)
   const pocket=group(leg,d*.094,.651,0);pocket.rotation.y=d*1.27
   pouch(pocket,0,0,0,.139,.153,clothLeg)
  }
  if(k===2){box(leg,d*.098,.66,-.022,.046,.394,.059,steelGrey);box(shin,d*.098,.362,-.022,.046,.18,.059,steelGrey)}
  const foot=group(boots,d*.123,0,.016);foot.rotation.y=d*.13
  foot.scale.set(1.09,1.02,1.075)
  const hide=[fabric,leather,dark][k]
  for(let n=0;n<6;n++)box(foot,0,.022,-.091+n*.053,.178,.039,.039,dark)
  oval(foot,0,.065,.036,.109,.048,.19,rubber)
  oval(foot,0,.102,.042,.104,.086,.176,hide)
  cyl(foot,0,.172,-.011,.099,.143,hide)
  for(let n=0;n<3;n++)box(foot,0,.146+n*.034,.111-n*.009,.133,.018,.038,k===0?canvasWhite:trim)
  cyl(foot,0,.238,-.01,.104,.045,trim)
  if(k===1){
   oval(foot,0,.092,.164,.104,.067,.066,dark)
   for(const side of [-1,1])for(let i=0;i<3;i++)
    box(foot,0,.157+.032*i,.132-.012*i,.115,.011,.012,khaki).rotation.z=side*.32
  }
  if(k===2)oval(foot,0,.113,.137,.11,.062,.087,coat)
 }
 if(!packSize){
 const size=.34+k*.042
 box(pack,0,1.177,-.227,size,.36+k*.052,.198,k===2?steelGrey:khaki)
 if(k===2){
  for(const d of [-1,1]){
   cyl(pack,d*.116,1.16,-.332,.078,.387,coat)
   for(let y of [1.02,1.31])cyl(pack,d*.116,y,-.332,.085,.041,dark)
   cord(pack,copper,.018,[d*.116,1.35,-.332],[d*.136,1.47,-.27],[d*.166,1.34,-.104])
  }
  for(let n=0;n<4;n++)box(pack,0,1.115+n*.047,-.342,.046,.021,.034,lightBlue)
 }else{
  box(pack,0,1.245,-.338,size*.94,.181,.045,k?0x427462:leather)
  for(let d of [-1,1]){
   box(pack,d*.097,1.181,-.367,.04,.297,.017,leather)
   box(pack,d*.097,1.16,-.379,.05,.05,.015,brass)
  }
  if(k){
   box(pack,0,1.246,-.369,.108,.103,.017,oxblood)
   for(const a of [0,PI/2])box(pack,0,1.246,-.381,.072,.021,.009,canvasWhite).rotation.z=a
   cyl(pack,0,1.43,-.231,.079,.479,fabric,'x')
   for(const d of [-1,1]){
    for(let i=0;i<3;i++)hoop(pack,d*.24,1.43,-.231,.02+i*.024,.006,i===2?fabric:dark,'x')
    box(pack,d*.139,1.445,-.316,.048,.031,.012,copper)
    box(pack,d*.139,1.445,-.323,.028,.016,.004,leather)
    box(pack,d*.097,1.164,-.389,.031,.029,.006,leather)
    cyl(pack,d*.097,1.128,-.38,.009,.009,copper,'z')
    box(pack,d*.167,1.017,-.314,.055,.063,.054,leather)
   }
   cord(pack,leather,.009,[-.186,1.176,-.36],[-.133,1.165,-.36],[0,1.15,-.36],[.133,1.165,-.36],[.186,1.176,-.36])
   const pocket=group(pack,0,1.056,-.345)
   pocket.rotation.y=PI
   pouch(pocket,0,0,0,.144,.097,leather)
   batchParts(pocket)
   for(let d of [-1,1])cyl(pack,d*.139,1.43,-.231,.085,.041,leather,'x')
   cyl(pack,.245,1.149,-.218,.057,.195,0x427462)
   cyl(pack,.245,1.264,-.218,.04,.034,silver)
  }
 }
 }
 const waist=cyl(belt,0,.946,0,.22,.083,k?dark:leather)
 waist.scale.z*=.78
 box(belt,0,.947,.181,.104,.068,.022,copper)
 box(belt,0,.948,.194,.064,.038,.01,dark)
 if(k){
  pouch(belt,-.147,.923,.146,.124,.133,leather)
  for(let n=0;n<3;n++){
   cyl(belt,.088+n*.041,.945,.162,.018,.096,k===2?steelGrey:brass)
   cyl(belt,.088+n*.041,.988,.162,.02,.029,k===2?lightBlue:0xae4023)
  }
 }
 const grip=group(tool,.351,.873,.155);grip.rotation.y=.32
 grip.rotation.x=-.3
 cyl(grip,0,0,0,.029,.271,dark,'z')
 if(k===0){
  box(grip,0,0,.178,.038,.054,.31,silver)
  const jaw=mesh(grip,new T.TorusGeometry(.061,.023,8,26,PI*1.53),0,0,.352,1,1,1,silver)
  jaw.rotation.set(0,-PI/2,.72)
  hoop(grip,0,0,-.141,.034,.014,silver,'x')
 }else if(k===1){
  box(grip,0,.027,.193,.126,.147,.239,coat)
  cyl(grip,0,.044,.331,.068,.092,0x343b38,'z')
  cyl(grip,0,.044,.427,.024,.122,silver,'z')
  cyl(grip,0,.044,.49,.04,.062,steelGrey,'z')
  for(let i=0;i<4;i++)box(grip,.065,.031,.142+i*.027,.008,.059,.013,dark)
  box(grip,0,-.086,.175,.116,.09,.128,dark)
 }else{
  box(grip,0,0,.216,.16,.169,.283,coat)
  cyl(grip,0,.016,.409,.164,.028,steelGrey,'x')
  cyl(grip,.024,.016,.409,.084,.025,copper,'x')
  cyl(grip,.045,.016,.409,.037,.04,silver,'x')
  mesh(grip,new T.TorusGeometry(.174,.024,8,22,PI),0,.016,.409,1,1,1,coat).rotation.y=PI/2
  cord(grip,dark,.022,[0,.06,.158],[0,.155,.168],[0,.152,.309],[0,.064,.32])
  for(let n=-1;n<=1;n++)box(grip,.086,0,.208+.035*n,.019,.071,.017,dark)
 }
}
// Preserve the original three mask indices for saved outfits.
const bare=group(head),scarf=group(head),features=group(head)
parts[1].push(bare,scarf)
const brown=new T.MeshStandardMaterial({color:0x311e18,roughness:.83})
const highlight=new T.MeshBasicMaterial({color:0xfff2cc})
const eyes=[],gazes=[],brows=[],fringe=group(features)
const iris=new T.MeshStandardMaterial({color:0x653417,roughness:.32})
const white=new T.MeshStandardMaterial({color:0xffebce,roughness:.51})
const pupil=new T.MeshStandardMaterial({color:0x1a1210,roughness:.24})
for(const d of [-1,1]){
 const eye=group(features,d*.063,-.003,.142)
 eye.rotation.y=d*.406;eyes.push(eye)
 oval(eye,0,0,0,.034,.026,.011,white)
 const gaze=group(eye);gazes.push(gaze)
 oval(gaze,-d*.002,.001,.008,.022,.024,.007,iris)
 oval(gaze,-d*.002,.002,.013,.015,.018,.005,pupil)
 oval(gaze,-.007,.012,.018,.006,.006,.003,highlight)
 oval(gaze,.008,-.008,.018,.003,.003,.002,highlight)
 cord(eye,brown,.004,[-d*.034,.004,-.001],[0,.025,.003],[d*.033,.012,-.002])
 const brow=group(features,d*.064,.038,.144)
 brow.rotation.y=d*.42;brows.push(brow)
 cord(brow,brown,.008,[-d*.033,-.004,-.003],[d*.006,.005,.001],[d*.032,.002,-.005])
}
oval(features,0,-.039,.154,.021,.019,.018,skin)
const smile=group(bare,0,-.077,.148)
cord(smile,cloth(0x77362b),.004,[-.033,0,-.002],[-.004,-.008,.002],[.019,-.004,0],[.037,.005,-.002])
// Individual swept bangs under the helmet brim.
for(const [x,y,z,w,h,a] of [[-.113,.043,.105,.027,.068,-.52],[-.084,.065,.128,.032,.053,-.69],[-.035,.07,.15,.027,.047,-.88],[.099,.061,.115,.032,.052,.61],[.125,.028,.087,.024,.063,.29]]){
 oval(fringe,x,y,z,w,h,.017,brown).rotation.z=a
}
oval(scarf,0,-.112,.054,.16,.098,.125,oxblood)
for(let j=0;j<3;j++){
 const y=-.073-j*.032
 cord(scarf,oxblood,.011,[-.141,y+.021,.103],[0,y-.014,.172-j*.004],[.141,y+.018,.103])
}
const locks=group(head),freckles=group(bare)
const chestnut=cloth(0x572d1d),strand=cloth(0x783e21)
for(const d of [-1,1]){
 cord(locks,chestnut,.032,[d*.137,.065,.072],[d*.143,-.025,.077],[d*.157,-.092,.039],[d*.139,-.144,.014])
 cord(locks,strand,.012,[d*.128,.059,.093],[d*.134,-.018,.105],[d*.151,-.106,.058])
 cord(locks,chestnut,.05,[d*.131,.029,-.075],[d*.143,-.055,-.091],[d*.109,-.12,-.096])
 hoop(locks,d*.176,-.059,0,.018,.004,copper,'z')
 const lash=group(eyes[d<0?0:1])
 lash.name='lash'
 cord(lash,brown,.004,[-d*.018,.019,.003],[d*.012,.024,.004],[d*.041,.017,0])
 for(let i=0;i<3;i++){
  const x=.058+.014*i,y=-.034-.009*(i%2)
  oval(freckles,d*x,y,.158*Math.sqrt(1-(x/.161)**2-((y+.006)/.199)**2),.003,.003,.003,brown)
 }
}
const sideburns=group(head)
const patch=group(bare,.092,-.054,.125)
patch.rotation.set(.21,.62,-.32)
box(patch,0,0,0,.053,.018,.004,khaki)
box(patch,0,0,.003,.023,.017,.004,canvasWhite)
for(const x of [-.019,.019])oval(patch,x,0,.003,.002,.002,.002,brown)
for(const d of [-1,1]){
 oval(locks,d*.101,.027,.115,.025,.063,.021,chestnut).rotation.z=d*.56
 oval(locks,d*.118,-.014,.102,.018,.067,.014,strand).rotation.z=d*.29
}

for(const d of [-1,1]){
 for(let i=0;i<4;i++)oval(sideburns,d*(.139-i*.012),-.034-i*.013,-.075-i*.022,.027,.059,.028,brown).rotation.x=.36
}
oval(locks,0,-.036,-.16,.089,.084,.064,chestnut)
cyl(locks,0,-.023,-.217,.065,.056,oxblood,'z')
for(let i=0;i<7;i++){
 const t=i/6
 oval(locks,.02*sin(i*2),-.011-.028*i,-.243-.116*t,.065-.034*t,.06-.024*t,.052-.018*t,i%2?chestnut:strand)
}
cyl(locks,0,-.19,-.36,.034,.028,copper)
oval(locks,0,-.226,-.36,.04,.043,.037,chestnut)
parts.flat().forEach(batchParts)
const initial=readLook()||{code:'11111111',dye:0,gender:0}
const harness=group(torso,0,1.165,-.14),variants=new Map()
const trim=cloth(0x613725)
let worn=0
function buildPack(size){
 const [,color,accent,w,h,d]=trailPacks[size]
 const p=group(harness),body=cloth(color),edge=cloth(accent),z=-d-.018
 const hard=size>=10||size===7
 function shell(x,y,depth,width,height,length,material){
  const a=width/2,b=height/2,r=Math.min(hard?.022:.062,b*.68,a*.68)
  const path=new T.Shape()
  path.moveTo(-a+r,-b)
  path.lineTo(a-r,-b);path.quadraticCurveTo(a,-b,a,-b+r)
  path.lineTo(a,b-r);path.quadraticCurveTo(a,b,a-r,b)
  path.lineTo(-a+r,b);path.quadraticCurveTo(-a,b,-a,b-r)
  path.lineTo(-a,-b+r);path.quadraticCurveTo(-a,-b,-a+r,-b)
  const bevel=hard?.009:.016
  const geo=new T.ExtrudeGeometry(path,{depth:length,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:5})
  mesh(p,geo,x,y,depth-length/2,1,1,1,material)
 }
 shell(0,0,-d/2,w,h,d,body)
 cord(p,trim,.015,[-.066,h/2,-.085],[-.05,h/2+.052,-.085],[.05,h/2+.052,-.085],[.066,h/2,-.085])
 for(const a of [-1,1]){
  const x=a*w*.31
  cord(p,trim,.019,[x,-h*.4,.026],[a*.19,.115,.08],[a*.135,.19,.144],[a*.12,.137,.25])
  if(hard){
   box(p,a*w*.5,0,z,.034,h,.036,steelGrey)
   for(const b of [-1,1]){
    box(p,a*(w*.5-.013),b*(h*.5-.03),z,.082,.069,.05,edge)
    cyl(p,a*(w*.5-.013),b*(h*.5-.03),z-.028,.011,.009,silver,'z')
   }
  }
 }
 if(size===12){
  for(const a of [-1,1]){
   const x=a*.103
   cyl(p,x,0,z,.087,.36,steelGrey)
   for(const y of [-.17,.17])cyl(p,x,y,z,.09,.051,edge)
   for(let i=-1;i<=1;i++)box(p,x,i*.047,z-.087,.081,.014,.012,lightBlue)
   cord(p,dark,.018,[x,.18,z],[x,.253,z+.046],[a*.18,.21,-.084])
  }
  box(p,0,0,z-.069,.031,.415,.029,trim)
 }else if(size===11){
  shell(0,.013,z,w*.74,h*.67,.035,edge)
  for(let i=0;i<3;i++)box(p,0,.024,z-.042,.203,.024,.012,aqua).rotation.z=i*PI/3
  for(const y of [-.128,.155])box(p,0,y,z-.045,w*.86,.03,.019,trim)
 }else{
  shell(0,h*.237,z,w*.86,h*.33,.029,edge)
  const pair=size===7||size===10
  for(const a of pair?[-1,1]:[0]){
   const x=a*w*.206
   shell(x,-h*.215,z-.013,w*(pair?.32:.74),h*.294,.054,body)
   box(p,x,-h*.15,z-.071,w*(pair?.34:.76),.018,.012,edge)
   cyl(p,x,-h*.208,z-.076,.013,.012,copper,'z')
  }
  for(const a of size===4||size===5?[0]:[-1,1]){
   const x=a*w*.27
   box(p,x,h*.248,z-.037,.04,h*.48,.018,trim)
   box(p,x,h*.114,z-.052,.057,.05,.019,copper)
   box(p,x,h*.114,z-.064,.035,.023,.008,dark)
  }
  if(size===5)box(p,0,0,z-.089,.045,.406,.014,trim).rotation.z=.99
  if(size===6||size===8||size===10){
   const y=h/2+.058,r=size===6?.054:.073
   cyl(p,0,y,-.167,r,w+.092,size===10?fabric:canvasWhite,'x')
   for(const a of [-1,1]){
    cyl(p,a*w*.32,y,-.167,r+.004,.042,trim,'x')
    for(const f of [.42,.82])hoop(p,a*(w/2+.047),y,-.167,r*f,.004,leather,'x')
   }
  }
  if(size===9){
   box(p,0,.084,z-.049,.112,.115,.017,oxblood)
   for(const angle of [0,PI/2])box(p,0,.084,z-.062,.085,.025,.012,canvasWhite).rotation.z=angle
  }
  if(size===7){
   for(const a of [-1,1]){
    cyl(p,a*.064,.19,z,.012,.14,silver)
    cyl(p,a*.064,.253,z,.027,.094,a===1?oxblood:coat)
   }
  }
  if(size===8||size===10){
   cyl(p,w/2+.046,-.05,-.148,.052,.202,aqua)
   cyl(p,w/2+.046,.065,-.148,.033,.03,silver)
   cyl(p,w/2+.046,-.076,-.148,.056,.051,trim)
  }
 }
 batchParts(p)
 return p
}
function wearPack(size){
 if(!trailPacks[size]||worn===size)return
 if(worn)variants.get(worn).visible=false
 if(!variants.has(size))variants.set(size,buildPack(size))
 variants.get(size).visible=true
 worn=size
}
let currentDye
function applyLook(look){
 trim.color.setHex([0x543222,0xb16a2c,0x203139][+look.code[5]])
 if(packSize)wearPack(packSize())
 currentDye=look.dye
 const female=look.gender===1
 fringe.visible=true
 sideburns.visible=!female
 locks.visible=freckles.visible=female
 patch.visible=!female
 for(const eye of eyes)eye.getObjectByName('lash').visible=female
 iris.color.setHex(female?0x206358:0x633419)
 head.scale.set(female?1.19:1.23,1.21,1.21)
 hairCap.material=female?chestnut:dark
 faceShape.geometry=faces[+female]
 faceShape.scale.y=female ? .19 : .199
 brows.forEach((b,i)=>{b.rotation.z=(i?1:-1)*(female?-.06:.14);b.scale.y=female?.66:1.11})
 eyes.forEach(e=>e.scale.x=female?1.09:.89)
 hero.scale.x=female ? .93 : 1
 features.visible=+look.code[1]>=3
 coat.color.set(palette[look.dye])
 parts.forEach((arr,i)=>arr.forEach((p,j)=>p.visible=j===+look.code[i]))
}
applyLook(initial)
// All variants share joint angles while retaining their own visible mesh tree.
const legs=[],arms=[],waist=group(hero,0,.86,0)
waist.attach(torso)
for(const variant of parts[7])waist.attach(variant)
const toolJoint=group(waist,.352,.016,.155)
for(const variant of parts[6])toolJoint.attach(variant)
for(const d of [-1,1]){
 const hand=hero.children.find(o=>o.isGroup&&o.position.y===.876&&o.position.x*d>0)
 waist.attach(hand)
 const sleeves=[]
 for(const jacket of parts[2]){
  const sleeve=jacket.children.find(o=>o.isGroup&&o.position.x*d>0)
  const fore=sleeve.children.find(o=>o.isGroup)
  sleeves.push({sleeve,fore})
 }
 arms.push({d,hand,sleeves})
 for(const slot of [3,4])for(const variant of parts[slot]){
  const limb=variant.children.find(o=>o.isGroup&&o.position.x*d>0)
  const hip=group(variant,d*.123,.835,0),knee=group(hip,0,-.38,0),ankle=group(knee,0,-.30,0)
  if(slot===4)ankle.attach(limb)
  else{
   const shin=limb.children.find(o=>o.isGroup&&o.name==='shin')
   knee.attach(shin);hip.attach(limb)
  }
  legs.push({d,hip,knee,ankle})
 }
}
function animateFace(clock,focus=0,lookSide=0){
 const attentive=T.MathUtils.clamp(focus,0,1)
 const glance=.0025*sin(clock*1.4)+.004*lookSide
 for(const gaze of gazes)gaze.position.set(glance,-.004*attentive,0)
 for(const brow of brows){
  brow.position.y=.038-.008*attentive
  brow.rotation.z=Math.sign(brow.position.x)*((freckles.visible?-.06:.14)+.27*attentive)
 }
 smile.scale.y=1-.88*attentive

 const blink=Math.max(0,1-Math.abs((clock+1.4)%4.5-.105)/.104)
 for(const eye of eyes)eye.scale.y=(freckles.visible?1.13:.87)*(1-blink*.94)*(1-.13*attentive)
}
const mix=T.MathUtils.lerp
// Sagittal two-link solve. Feet stay level in stance and curl as they lift.
function animate({phase,stride,pace,clock,load,bend,reach,stroke,raise,stepOff,duck=0,working,sit=0,sleep=0,focus=0,lookSide=0,haul=0,handle=0,wipe=0,stretch=0,service=0}){
 if(packSize){
  wearPack(packSize())
  harness.rotation.z=.032*stride*sin(phase-.48)
  harness.position.y=1.165+.009*stride*cos(2*phase-.6)
 }
 animateFace(clock,focus,lookSide)
 if(sleep)for(const eye of eyes)eye.scale.y*=1-.96*sleep
 const wave=sin(phase),run=Math.max(0,(pace-2.6)/1.7)
 const length=Math.min(.385,pace*.116)*stride
 const drop=.029+.077*stride+.042*run*stride+.265*bend+.042*load+.14*stepOff+.31*duck
 const bob=.023*stride*cos(phase*2)+.004*sin(clock*2.9)
 const height=.835-drop+bob
 waist.position.set(.025*wave*stride,height+.025,-.16*bend)
 waist.rotation.set(.08*stride+.09*run*stride+.66*bend+.83*duck+.095*load-.21*haul-.18*raise-.13*stretch,.087*wave*stride*(1-load)+.098*stroke,.026*wave*stride)
 head.rotation.x=.23*bend+.25*duck-.08*stride-.1*raise
 const idle=1-Math.max(bend,stride,duck,reach)
 head.rotation.y=-waist.rotation.y*.65+.12*idle*sin(clock*1.12)
 head.rotation.z=.037*idle*sin(clock*1.77)
 head.rotation.x+=idle*.025*sin(clock*2.2)
 for(const {d,hip,knee,ankle} of legs){
  const u=((phase/(2*PI)+(d<0?.5:0))%1+1)%1
  const flight=Math.max(0,(u-.5)*2)
  const z=length*(u<.5?1-4*u:-cos(PI*flight))+.09*d*bend+.16*bend
  const lift=(.138+.096*run)*sin(PI*flight)**2*stride+stepOff*(d>0?.22:.04)
  const y=height-.155-lift,r=T.MathUtils.clamp(Math.hypot(y,z),.085,.68)
  hip.position.set(d*.123+waist.position.x,height,-.16*bend)
  hip.rotation.x=-Math.atan2(z,y)-Math.acos(T.MathUtils.clamp((.38**2+r*r-.3**2)/(.76*r),-1,1))
  knee.rotation.x=PI-Math.acos(T.MathUtils.clamp((.38**2+.3**2-r*r)/.228,-1,1))
  hip.rotation.x=mix(hip.rotation.x,-1.54,sit)
  knee.rotation.x=mix(knee.rotation.x,1.49,sit)
  ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.34*stride*sin(PI*flight*2)
 }
 for(const {hand,sleeves,d} of arms){
  // Aim each wrist at its grip, then bend the elbow toward the body.
  const take=Math.max(load,reach)
  let z=mix(.135+d*.212*wave*stride,.435+.041*stroke*d,take)
  let y=mix(-.364+.046*stride,-.13+.58*raise,load)-.018*reach+.235*reach*(1-load)
  const sweep=d>0?wipe:0
  z=mix(z,.19+.04*stroke,sweep)
  y=mix(y,.39,sweep)
  z=mix(z,.065,stretch);y=mix(y,.43,stretch)
  if(d>0){
   z=mix(z,.37,handle)
   y=mix(y,.29-.37*handle,handle)
  }
  if(service){
   y=mix(y,d>0 ? .285-.045*stroke : .19,service)
   z=mix(z,d>0 ? .34+.04*stroke : .41,service)
  }
  const r=T.MathUtils.clamp(Math.hypot(y,z),.05,.454)
  const upper=-Math.atan2(z,-y)+Math.acos(T.MathUtils.clamp((.223**2+r*r-.231**2)/(.446*r),-1,1))
  const elbow=Math.acos(T.MathUtils.clamp((.223**2+.231**2-r*r)/(.446*.231),-1,1))-PI
  const end=upper+elbow
  const spread=d*mix(.32,.066,take)+.38*sweep-d*.55*stretch
  const vertical=-.223*cos(upper)-.231*cos(end)
  for(const {sleeve,fore} of sleeves){
   sleeve.rotation.set(upper,0,spread,'ZXY');fore.rotation.x=elbow
  }
  hand.position.set(d*.232-vertical*sin(spread),.393+vertical*cos(spread),.005-.223*sin(upper)-.231*sin(end))
  hand.rotation.x=end*.78+.23*stroke
  hand.rotation.y=-d*.32*take
  hand.rotation.z=d*.18*take
  if(d>0){
   toolJoint.position.copy(hand.position)
   toolJoint.rotation.set(.46*bend+.25*stroke,-.31*reach,.56*stroke)
  }
 }
 toolJoint.visible=load<.13&&!working
}
const cleanGloves=leather.color.clone(),oil=new T.Color(0x281e18)
const cleanCoat=new T.Color()
function soil(amount){
 cleanCoat.set(palette[currentDye])
 coat.color.copy(cleanCoat).lerp(oil,.38*amount)
 leather.color.copy(cleanGloves).lerp(oil,.8*amount)
}
return {hero,torso,head,harness,soil,hideHair(){locks.visible=fringe.visible=false},hands:arms.map(arm=>arm.hand),parts,look:initial,applyLook,animate,animateFace}
}

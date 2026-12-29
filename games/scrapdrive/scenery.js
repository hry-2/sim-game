'use strict'
// Shared shell. The donor keeps its doors, wheels and lids as separate moving parts.
const salvageRust=patina(0xab4023), fadedSea=patina(0x4f8982)
function wreckShell(p,finish,donor){
 box(p,0,.41,0,1.7,.28,3.86,iron)
 box(p,0,.64,0,1.76,.29,3.82,finish)
 box(p,0,.856,-.195,1.71,.25,1.97,finish)
 box(p,0,1.177,-.214,1.55,.468,1.36,glass)
 for(const d of [-1,1]){
  const z=d>0?.623:-1.029
  box(p,0,1.184,z,1.55,.576,.046,glass).rotation.x=-d*.59
  for(const x of [-.792,.792])box(p,x,1.18,z,.067,.586,.069,finish).rotation.x=-d*.59
  box(p,d*.804,1.193,-.26,.05,.485,.079,steel)
  box(p,d*.822,.979,-.181,.041,.05,1.921,cream)
  box(p,d*.825,1.395,-.194,.049,.036,1.484,steel)
  for(const z0 of [-1.53,1.37])box(p,d*.825,.798,z0,.17,.32,.87,finish)
  for(const z0 of [-1.29,1.27]){
   const arch=mesh(p,new T.TorusGeometry(.439,.03,6,22,PI),d*.926,.382,z0,1,1,1,steel)
   arch.rotation.y=PI/2
  }
  box(p,d*.68,.743,1.947,.367,.256,.092,iron)
  cyl(p,d*.684,.743,2.005,.114,.063,alloy,'z')
  cyl(p,d*.684,.743,2.042,.092,.018,d<0?cream:rubber,'z')
  if(d>0)hose(p,copper,.009,[.68,.75,2.06],[.731,.629,2.085],[.81,.638,2.025])
  box(p,d*.71,.692,-1.94,.28,.15,.061,red)
  box(p,d*.754,.69,-1.98,.076,.125,.013,amberLamp)
  box(p,d*.78,.832,1.338,.171,.142,1.05,finish)
  box(p,d*.83,.854,-1.536,.134,.133,.81,finish)
  if(!donor){
   box(p,d*.883,.792,-.029,.054,.384,1.216,finish)
   box(p,d*.924,.894,-.421,.043,.043,.177,chrome)
  }
 }
 rolledPanel(p,0,1.403,-.207,1.726,.107,1.502,.095,ivory)
 box(p,0,.714,1.959,.933,.352,.073,graphite)
 for(let j=-2;j<=2;j++)box(p,0,.718+j*.063,2.008,.887,.018,.032,steel)
 box(p,0,.718,2.038,.118,.083,.032,brass).rotation.z=.12
 box(p,0,.459,2.015,1.888,.115,.112,steel).rotation.z=-.048
 box(p,0,.433,-1.99,1.889,.129,.12,steel)
 badge(p,'AZ  418',.423,.115,.15,.451,2.083,0)
 // Cracks follow the sloped windscreen.
 for(const [u,v] of [[-.215,-.12],[.164,-.159],[.07,.204],[.32,.084],[-.143,.099]]){
  const at=(x,y)=>[-.342+x,1.17+y,.666-y*.67]
  hose(p,chrome,.004,at(0,0),at(u*.32,v*.5),at(u*.62,v*.53),at(u,v))
 }
 box(p,.316,.991,.8,.52,.023,.021,rubber).rotation.z=.083
 for(const d of [-1,1]){
  box(p,d*.683,1.574,-.21,.046,.047,1.41,steel)
  for(const z of [-.74,.311])box(p,d*.683,1.53,z,.063,.102,.066,iron)
 }
 for(let i=0;i<4;i++)box(p,0,1.558,-.76+i*.363,1.375,.037,.066,steel)
 if(!donor){
  box(p,0,1.005,1.352,1.596,.078,1.128,finish).rotation.z=.11
  box(p,0,.93,-1.563,1.66,.076,.76,finish)
  for(let i=-1;i<2;i++)box(p,.07+i*.203,1.053,1.427,.089,.045,.586,iron).rotation.z=.11
  box(p,0,1.605,-.24,1.155,.113,.9,steel).rotation.y=.17
 }
 const shade=add(p,new T.Mesh(new T.PlaneGeometry(2.95,5.63),contactMat),0,.023,0)
 shade.rotation.x=-PI/2
}
function depot(parent,workshop){
 const wall=workshop?fadedSea:petrol
 const width=workshop?5.8:3.18
 box(parent,0,1.282,0,width,2.564,3.92,wall)
 box(parent,0,.188,0,width+.09,.37,4.012,steel)
 for(const d of [-1,1]){
  for(let i=0;i<19;i++)box(parent,d*width/2,1.399,-1.84+i*.202,.061,2.15,.047,wall)
  box(parent,d*(width/2-.084),1.272,1.981,.127,2.54,.135,ivory)
 }
 box(parent,0,2.612,0,width+.48,.164,4.39,rust)
 for(let x=-width/2;x<=width/2;x+=.238)box(parent,x,2.71,0,.053,.076,4.363,rust)
 box(parent,0,2.542,2.207,width+.5,.148,.104,ivory)
 const office=workshop?1.48:0
 box(parent,office,1.24,1.997,2.368,1.836,.095,iron)
 for(let i=-1;i<=1;i++)for(const y of [1.21,1.742]){
  box(parent,office+i*.749,y,2.052,.695,.479,.038,i===1&&workshop?glass:lit)
  for(let n=0;n<3;n++)box(parent,office+i*.749,y-.17+n*.151,2.076,.69,.017,.032,brass)
 }
 for(let j=-3;j<=3;j++)box(parent,office+j*.351,2.172,2.32,.349,.084,.775,j%2?ivory:scarlet).rotation.x=.21
 box(parent,office,.921,2.106,2.465,.097,.313,steel)
 box(parent,office,.633,2.058,2.33,.41,.058,wall)
 // Vented rooftop air unit and radio whip.
 box(parent,office,2.966,-.561,1.426,.513,1.149,ivory)
 cyl(parent,office,3.237,-.561,.44,.051,iron)
 for(let i=0;i<6;i++)box(parent,office,3.272,-.561,.077,.023,.809,steel).rotation.y=i*PI/6
 for(let i=0;i<5;i++)box(parent,office,2.81+i*.064,.023,1.213,.023,.044,steel)
 cyl(parent,office+.917,3.703,-1.436,.032,2.111,iron)
 for(let j=0;j<3;j++)box(parent,office+.917,4.314+j*.187,-1.436,.963-j*.17,.026,.028,alloy)
 if(workshop){
  box(parent,0,.026,1.02,6.42,.089,6.72,steel)
  for(const x of [-2.65,.169])for(const z of [2.76,3.86])box(parent,x,.408,z,.14,.8,.14,paint)
  for(let j=0;j<6;j++)box(parent,-1.21,.078,4.16-j*.15,2.98,.01,.045,j%2?iron:paint)
  box(parent,-1.216,2.526,3.054,3.352,.128,2.013,rust)
  box(parent,-1.216,2.519,4.075,3.362,.212,.08,ivory)
  for(const x of [-2.65,.169]){
   cyl(parent,x,1.552,3.86,.057,1.917,steel)
   box(parent,x,2.513,4.127,.344,.102,.036,amberLamp)
  }
  box(parent,-1.229,1.161,2.005,2.718,2.302,.076,rubber)
  for(let i=0;i<12;i++)box(parent,-1.229,2.238-i*.133,2.065,2.55,.119,.08,steel)
  for(const x of [-2.49,.03])box(parent,x,1.166,2.119,.079,2.33,.099,paint)
  box(parent,-1.229,3.141,1.799,3.098,.856,.15,scarlet)
  badge(parent,'GAS  87',2.91,.712,-1.229,3.141,1.883,0)
  for(const x of [-2.01,-.533]){
   box(parent,x,.115,3.282,.83,.23,.813,steel)
   rolledPanel(parent,x,.241,3.282,.59,1.21,.456,.11,scarlet)
   box(parent,x,1.042,3.523,.525,.551,.077,ivory)
   badge(parent,'0.00',.44,.212,x,1.109,3.565,0)
   hose(parent,rubber,.033,[x-.292,1.29,3.25],[x-.536,.933,3.312],[x-.502,.317,3.339],[x-.36,.723,3.507])
   box(parent,x-.338,.814,3.504,.066,.244,.089,iron).rotation.z=-.296
  }
  for(let i=0;i<3;i++){
   const tire=model(1);tire.position.set(1.18,.125+i*.212,2.695);parent.add(tire)
  }
  for(const x of [1.94,2.51]){
   cyl(parent,x,.424,2.664,.263,.848,scarlet)
   for(const y of [.105,.427,.784])cyl(parent,x,y,2.664,.275,.043,steel)
  }
 }
 batchParts(parent)
}

function waterTower(p){
 for(const x of [-.72,.72])for(const z of [-.72,.72]){
  box(p,x,1.74,z,.125,3.48,.125,steel)
  beam(p,[x,.46,z],[-x,2.94,z],.062,steel)
  beam(p,[x,.46,z],[x,2.94,-z],.062,steel)
 }
 box(p,0,3.32,0,2.26,.16,2.26,iron)
 cyl(p,0,4.419,0,1.046,2.048,fadedSea)
 for(let j=0;j<24;j++){
  const a=j*PI/12
  cyl(p,1.044*sin(a),4.41,1.044*cos(a),.024,1.996,steel)
 }
 for(const y of [3.485,3.821,4.984,5.412])cyl(p,0,y,0,1.088,.073,rust)
 cyl(p,0,4.41,0,1.073,.477,ivory)
 mesh(p,new T.ConeGeometry(1.21,.62,24),0,5.747,0,1,1,1,rust)
 cyl(p,0,6.07,0,.09,.12,amberLamp)
 hose(p,steel,.089,[.55,3.349,.09],[.55,2.981,.11],[.55,2.779,.89],[.55,.051,1.07])
 batchParts(p)
}

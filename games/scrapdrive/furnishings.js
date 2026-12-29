'use strict'
// All furniture uses a centred 60 cm pickup envelope. The room and road share meshes.
const furnishings='藤编猫窝 食盆 鲑鱼罐头 折叠床 床头灯 格纹地毯 花箱 浇水壶 种子袋 工具台 小台钳 螺丝盒 煤气灶 汤锅 调味架 留声机 黑胶碟 音箱 布沙发 收音机 书柜 电风扇 蓄电池 太阳能板 相机 老照片 地球仪 咖啡壶 磨豆机 马克杯'.split(' ')
const roomSets=[
 ['领养橘猫','橘猫入住，会在窝里打盹'],
 ['安睡角','出发时动力上限 +15%'],
 ['阳台菜园','植物生长，每前进 60 米收获 1 份材料'],
 ['修理间','拆解零件额外获得 1 份材料'],
 ['热汤厨房','炉火点亮，汤锅冒出热气'],
 ['唱片角','黑胶转动，音箱振膜跳动'],
 ['休息室','收音机亮起，拾取范围 +1 米'],
 ['太阳能组','风扇启动，磁吸范围再加 1.5 米'],
 ['旅行收藏','相机闪光，地球仪自转'],
 ['公路咖啡','咖啡出炉，起步加速 +25%']
]
const oak=0xa55a2e,linen=0xf7d8a0,jade=0x27776b,berry=0xc24330
const houseOrb=new T.SphereGeometry(1,20,14)
function furnishing(i){
 const p=new T.Group()
 const b=(...args)=>box(p,...args),c=(...args)=>cyl(p,...args)
 const ball=(x,y,z,w,h,d,m)=>mesh(p,houseOrb,x,y,z,w,h,d,m)
 function rim(x,y,z,r,t,m,vertical=false){
  const o=mesh(p,new T.TorusGeometry(r,t,8,32),x,y,z,1,1,1,m)
  if(!vertical)o.rotation.x=PI/2
  return o
 }
 function legs(h,w=.21,d=.157){
  for(const x of [-w,w])for(const z of [-d,d])b(x,h/2,z,.042,h,.042,oak)
 }
 function leaves(x,y,z){
  for(let j=0;j<5;j++){
   const a=j*1.257
   ball(x+.044*cos(a),y,z+.044*sin(a),.037,.093,.041,j%2?0x729738:0x37734c).rotation.set(.6*sin(a),0,-.6*cos(a))
  }
 }
 switch(i){
 case 0:
  c(0,.054,0,.24,.09,oak)
  for(let n=0;n<4;n++)rim(0,.065+n*.029,0,.226+n*.009,.021,n%2?brass:oak)
  ball(0,.14,0,.23,.056,.23,berry)
  for(let j=0;j<16;j++)c(.25*cos(j*PI/8),.115,.25*sin(j*PI/8),.009,.121,linen)
  break
 case 1:
  b(0,.017,0,.538,.034,.342,jade)
  for(const d of [-1,1]){
   c(d*.128,.08,0,.118,.115,berry);rim(d*.128,.142,0,.107,.015,chrome)
   c(d*.128,.142,0,.094,.009,d<0?0x58bad4:oak)
   if(d>0)for(let j=0;j<8;j++)ball(.127+.062*sin(j),.153,.052*cos(j),.021,.018,.021,brass)
  }break
 case 2:
  for(const [x,y,z] of [[-.105,.087,.055],[.105,.087,.055],[0,.243,0]]){
   c(x,y,z,.103,.16,chrome);c(x,y,z,.107,.12,berry)
   ball(x,y,z+.104,.062,.032,.011,linen);rim(x,y+.086,z,.078,.005,iron)
  }break
 case 3:
  legs(.146,.15,.245);b(0,.147,0,.403,.071,.592,oak)
  b(0,.206,0,.388,.093,.578,linen);b(0,.274,-.189,.323,.066,.153,cream)
  b(0,.253,.105,.406,.064,.366,jade)
  for(let j=0;j<3;j++)b(0,.289,.015+j*.039,.405,.012,.018,linen)
  b(0,.233,-.278,.426,.265,.041,oak);break
 case 4:
  c(0,.032,0,.142,.061,brass);c(0,.227,0,.023,.409,steel)
  mesh(p,new T.CylinderGeometry(.109,.191,.192,24),0,.404,0,1,1,1,lit)
  rim(0,.31,0,.19,.009,brass);c(0,.529,0,.024,.046,brass);break
 case 5:
  b(0,.019,0,.537,.037,.57,berry)
  for(let j=-3;j<=3;j++){
   b(j*.07,.041,0,.018,.006,.556,linen);b(0,.045,j*.072,.532,.005,.012,brass)
   for(const d of [-1,1])b(j*.067,.014,d*.289,.027,.025,.03,linen)
  }break
 case 6:
  b(0,.101,0,.54,.196,.36,oak);b(0,.203,0,.49,.01,.32,0x42251f)
  for(const d of [-1,1])b(0,.151,d*.18,.563,.039,.033,brass)
  for(let j=-1;j<=1;j++)leaves(j*.159,.293,0)
  break
 case 7:
  c(-.033,.151,0,.149,.29,jade);rim(-.033,.298,0,.142,.013,chrome)
  rim(-.161,.204,0,.119,.019,brass,true)
  beam(p,[.061,.082,0],[.272,.307,0],.058,jade);ball(.264,.31,0,.05,.039,.049,steel);break
 case 8:
  for(let j=-1;j<=1;j++){
   b(j*.157,.142,0,.148,.282,.13,linen);b(j*.157,.272,0,.153,.048,.144,jade)
   ball(j*.157,.127,.064,.053,.054,.021,j?berry:paint)
  }break
 case 9:
  legs(.312);b(0,.338,0,.56,.063,.417,oak);b(0,.455,-.192,.562,.221,.039,steel)
  for(let j=-2;j<=2;j++)b(j*.083,.471,-.16,.034,.144,.023,j%2?brass:alloy)
  b(0,.128,0,.493,.05,.37,oak);break
 case 10:
  c(0,.04,0,.158,.076,steel);b(0,.149,0,.367,.135,.192,jade)
  for(const x of [-.156,.156]){b(x,.235,0,.084,.196,.232,jade);b(x,.327,0,.096,.034,.254,chrome)}
  c(0,.133,0,.035,.526,alloy,'x');c(.25,.139,0,.015,.251,iron);break
 case 11:
  b(0,.096,0,.511,.182,.349,berry);b(0,.193,0,.496,.034,.331,iron)
  for(let j=-2;j<=2;j++)for(let l=-1;l<=1;l++)c(j*.092,.223,l*.097,.027,.066,(j+l)%2?chrome:brass)
  break
 case 12:
  b(0,.108,0,.552,.213,.38,ivory)
  for(const d of [-1,1]){c(d*.132,.221,0,.122,.029,iron);rim(d*.132,.246,0,.071,.01,steel);c(d*.132,.124,.201,.047,.045,rubber,'z')}
  break
 case 13:
  c(0,.17,0,.198,.29,scarlet);rim(0,.317,0,.19,.013,chrome);c(0,.319,0,.173,.008,0xc57627)
  for(let j=0;j<7;j++)ball(.133*cos(j),.326,.104*sin(j),.031,.011,.026,j%2?jade:cream)
  for(const d of [-1,1])b(d*.232,.251,0,.109,.037,.076,iron)
  break
 case 14:
  for(let l=0;l<2;l++){
   b(0,.029+l*.202,0,.54,.047,.216,oak)
   for(let j=-1;j<=1;j++){c(j*.154,.119+l*.2,0,.062,.137,[berry,cream,jade][j+1]);c(j*.154,.198+l*.2,0,.067,.028,brass)}
  }
  for(const d of [-1,1])b(d*.26,.21,0,.027,.422,.22,oak)
  break
 case 15:
  b(0,.1,0,.45,.18,.397,oak);c(0,.204,0,.147,.029,iron)
  hose(p,brass,.027,[-.151,.189,-.135],[-.165,.397,-.128],[.02,.44,-.011])
  mesh(p,new T.CylinderGeometry(.177,.031,.229,24,1,true),.046,.462,.056,1,1,1,brass).rotation.x=1.19
  rim(.046,.507,.159,.177,.012,brass,true);break
 case 16:
  c(0,.032,0,.251,.063,graphite);for(let j=0;j<6;j++)rim(0,.064,0,.125+j*.021,.004,steel)
  c(0,.068,0,.104,.016,berry);c(.045,.081,0,.021,.014,linen);break
 case 17:
  for(const x of [-.134,.134]){
   b(x,.216,0,.253,.431,.221,oak)
   for(const y of [.135,.326]){c(x,y,.116,.089,.025,iron,'z');c(x,y,.134,.048,.027,brass,'z')}
  }break
 case 18:
  legs(.088);b(0,.161,0,.524,.161,.413,jade);b(0,.302,-.163,.54,.316,.12,jade)
  for(const d of [-1,1]){b(d*.235,.258,0,.097,.227,.414,jade);b(d*.105,.251,.031,.191,.064,.28,0x53a197);ball(d*.141,.327,-.08,.067,.08,.051,paint)}
  break
 case 19:
  b(0,.166,0,.467,.332,.219,oak);c(-.094,.16,.116,.119,.034,steel,'z')
  for(let n=-3;n<=3;n++)b(-.094,.16+n*.026,.139,.19,.009,.015,cream)
  b(.12,.209,.118,.15,.077,.024,lit);c(.12,.092,.13,.034,.041,iron,'z')
  beam(p,[.15,.33,0],[.243,.556,0],.014,alloy);break
 case 20:
  b(0,.29,-.097,.49,.578,.035,oak)
  for(let n=0;n<3;n++)b(0,.036+n*.257,0,.52,.042,.241,oak)
  for(let n=0;n<2;n++)for(let j=-3;j<=3;j++)b(j*.066,.155+n*.257,0,.059,.178+.032*sin(j),.17,[berry,linen,jade,brass][(n+j+4)%4])
  break
 case 21:
  c(0,.034,0,.157,.061,steel);c(0,.2,0,.037,.356,jade)
  rim(0,.364,0,.204,.014,steel,true)
  {
   const rotor=group(p,0,.364,.019);rotor.name='rotor'
   for(let n=0;n<4;n++)mesh(rotor,houseOrb,.097*sin(n*PI/2),.097*cos(n*PI/2),0,.057,.089,.025,jade).rotation.z=-n*PI/2
   batchParts(rotor)
  }
  c(0,.364,.048,.048,.06,brass,'z');break
 case 22:
  b(0,.155,0,.419,.31,.275,iron);b(0,.315,0,.456,.056,.301,paint)
  for(const d of [-1,1])c(d*.152,.36,0,.037,.063,d<0?berry:alloy)
  b(0,.162,.141,.227,.116,.023,cream);b(0,.163,.16,.106,.033,.015,berry);break
 case 23:
  b(0,.046,0,.564,.091,.533,alloy)
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)b(x*.106,.099,z*.1,.099,.019,.091,0x1e3f63)
  break
 case 24:
  b(0,.138,0,.401,.272,.18,iron);b(0,.237,0,.414,.079,.194,alloy)
  c(0,.121,.121,.108,.134,steel,'z');c(0,.121,.197,.082,.028,glass,'z');b(.119,.282,0,.11,.084,.102,cream);break
 case 25:
  b(0,.2,0,.48,.401,.056,oak);b(0,.2,.039,.416,.342,.032,linen);b(0,.216,.058,.345,.248,.011,0x479991)
  ball(.073,.262,.074,.049,.05,.011,paint);b(0,.133,.075,.346,.087,.016,brass);break
 case 26:
  c(0,.039,0,.142,.07,oak);c(0,.169,0,.026,.25,brass);ball(0,.337,0,.182,.182,.182,0x3584ab)
  for(let n=0;n<6;n++)ball(.152*sin(n),.337+.063*cos(n*3),.15*cos(n),.067,.072,.05,jade)
  rim(0,.337,0,.219,.012,brass,true);break
 case 27:
  c(0,.185,0,.127,.367,steel);c(0,.381,0,.136,.036,brass);c(0,.42,0,.035,.063,iron)
  rim(-.138,.208,0,.088,.019,iron,true);beam(p,[.081,.188,0],[.228,.34,0],.054,alloy);break
 case 28:
  b(0,.121,0,.297,.238,.298,oak);c(0,.267,0,.123,.102,brass)
  c(0,.364,0,.02,.14,iron);b(.092,.431,0,.209,.023,.038,brass);c(.178,.472,0,.037,.08,oak)
  c(0,.12,.16,.031,.047,brass,'z');break
 case 29:
  c(0,.147,0,.136,.288,ivory);rim(.147,.156,0,.083,.023,ivory,true);c(0,.293,0,.124,.009,0x42251f)
  b(0,.148,.134,.09,.077,.013,berry);break
 }
 batchParts(p)
 const bounds=new T.Box3().setFromObject(p)
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 p.position.copy(center).negate()
 const root=new T.Group();root.add(p);root.userData.size=size.toArray()
 return root
}

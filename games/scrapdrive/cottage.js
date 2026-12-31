'use strict'
const houseTrial=location.search==='?house'
const cottageKeys=new Set([9,10,11,18,19,20,24,25,26])
// Check the segment to the closest point of the selected object, excluding its own box.
function reachableLoot(x,z,target,walls,props=[]){
 const dx=clamp(x,target.x-(target.w||0),target.x+(target.w||0))-x
 const dz=clamp(z,target.z-(target.d||0),target.z+(target.d||0))-z
 const n=Math.ceil(Math.hypot(dx,dz)/.06)
 for(let i=1;i<n;i++){
  const px=x+dx*i/n,pz=z+dz*i/n
  const hit=b=>b!==target&&Math.abs(b.x-px)<b.w&&Math.abs(b.z-pz)<b.d
  if(walls.some(hit)||props.some(b=>!b.done&&b.k!==11&&b.obj.visible&&hit(b)))return false
 }
 return true
}
function buildCottage(site=null){
 const root=group(scene,7,0,1.45),upper=group(root),roof=group(upper)
 const wall=patina(0xe1b978),tiles=patina(site?.color??0x9e3e24)
 const furniture=[],solids=[]
 const plank=0x975938
 let unlocked=false
 // Keep the foot of each wall visible in the cutaway.
 function partition(x,z,w,d,external=false){
  solids.push({x,z,w:w/2,d:d/2})
  box(root,x,.197,z,w,.39,d,petrol)
  box(root,x,.406,z,w+.015,.046,d+.015,ivory)
  box(upper,x,1.486,z,w,2.113,d,external?wall:ivory)
  if(external)box(upper,x,2.476,z,w+.063,.121,d+.063,plank)
 }
 for(let i=0;i<24;i++){
  const x=(i+.5)*.3
  box(root,x,.011,0,.296,.04,8,i%3===0?0xa9683c:0xb67b4d)
  for(let z=-3;z<4;z+=2)box(root,x,.032,z+.42*(i%2),.284,.004,.01,steel)
 }
 for(let i=0;i<6;i++)for(let j=0;j<7;j++)box(root,4.146+i*.539,.04,.405+j*.529,.53,.018,.52,(i+j)%2?0xdcca9a:0x458884)
 partition(0,-2.44,.15,3.12,true);partition(0,2.44,.15,3.12,true)
 partition(7.2,0,.15,8,true)
 for(const d of [-1,1])partition(3.6,d*4,7.32,.14,true)
 partition(3.85,-2.94,.115,2.12);partition(3.85,2.94,.115,2.12)
 partition(5.51,0,3.33,.112)
 // Road-facing porch, transom, shutters and a hinged front door.
 for(let j=0;j<6;j++)box(root,-.156-.235*j,.016,0,.23,.052,2.67,plank)
 box(root,-.57,.052,0,.59,.024,1.029,0x9b4229)
 for(let i=-3;i<=3;i++)box(root,-.57,.067,i*.13,.527,.012,.019,cream)
 for(const d of [-1,1]){
  box(upper,0,1.155,d*.932,.253,2.31,.135,steel)
  box(upper,-.086,1.52,d*2.476,.062,1.249,1.708,ivory)
  box(upper,-.13,1.52,d*2.476,.037,1.081,1.532,glass)
  for(let j=-1;j<=1;j++)box(upper,-.153,1.52,d*2.476+j*.445,.044,1.09,.041,cream)
  box(upper,-.193,1.534,d*2.476,.063,.044,1.579,cream)
  box(upper,-.183,1.429,d*2.498,.052,.136,1.921,oak).rotation.x=d*.28
  for(const x of [1.64,5.65]){
   box(upper,x,1.48,d*4.082,1.61,1.34,.081,petrol)
   box(upper,x,1.48,d*4.129,1.45,1.183,.041,glass)
   for(const y of [1.218,1.736])box(upper,x,y,d*4.172,1.77,.11,.049,oak).rotation.z=y>1.3?.255:-.12
  }
 }
 box(upper,0,2.421,0,.207,.373,1.8,wall)
 box(upper,-.356,2.274,0,.931,.107,2.42,petrol).rotation.z=.139
 box(upper,-.187,2.102,.5,.182,.193,.165,lit)
 // A faded threshold, cracked tile and a trail of torn wallpaper.
 for(const d of [-1,1]){
  for(let i=0;i<11;i++)box(root,.36+i*.648,.235,d*3.922,.56,.226,.018,0x28584e)
  for(let i=0;i<5;i++)box(root,7.116,.244,d*(.49+i*.75),.018,.228,.619,0x28584e)
 }
 for(const [x,z] of [[.41,2.87],[3.14,3.59],[5.122,-1.584],[.541,-.812]]){
  for(let i=0;i<4;i++)box(root,x+.22*sin(i*4),.049,z+.194*cos(i),.21,.009,.133,i===1?0x937045:0xd4bd8d).rotation.y=i*1.51
 }
 for(let j=0;j<5;j++)box(root,3.712+j*.037,.048,1.264,.036,.037,1.59,oak)
 const door=group(root,0,0,-.86)
 box(door,0,1.127,.855,.095,2.224,1.702,petrol)
 for(let j=0;j<7;j++)box(door,-.056,1.131,.146+j*.236,.031,2.135,.22,j%2?0x286860:0x366f65)
 for(const y of [.398,1.814])box(door,-.087,y,.846,.046,.105,1.692,steel)
 cyl(door,-.126,1.1,1.542,.079,.149,brass,'x')
 for(const d of [-1,1]){
  const side=group(roof,3.6+d*1.92,3.126,0)
  side.rotation.z=-d*.296
  box(side,0,0,0,4.105,.135,8.56,tiles)
  for(let j=-15;j<=15;j++)box(side,0,.08,j*.276,4.059,.116,.07,rust)
  for(let j=-3;j<4;j++)box(side,j*.574,.096,0,.051,.051,8.544,tiles)
 }
 box(roof,3.6,3.757,0,.254,.209,8.721,iron)
 box(roof,5.438,3.61,-2.283,.66,1.623,.741,tiles)
 box(roof,5.438,4.392,-2.283,.806,.157,.884,steel)
 box(roof,5.438,4.473,-2.283,.519,.039,.547,iron)
 function item(k,x,z,size,angle=0,maxWidth=x===1.86?1.85:1.24){
  const obj=model(k),[w,h,d]=obj.userData.size
  if(site)size=Math.min(size,maxWidth/Math.max(w,d))
  obj.scale.setScalar(size);obj.position.set(x,.06+h*size/2,z);obj.rotation.y=angle
  root.add(obj)
  const q=Math.abs(cos(angle)),r=Math.abs(sin(angle))
  const wanted=site&&journey.wanted(k)
  const n={kind:'furniture',label:(wanted?'★ 搬走':'搬走')+types[k],k,x,z,obj,w:(w*q+d*r)*size/2,d:(d*q+w*r)*size/2}
  const jewel=mesh(root,new T.OctahedronGeometry(wanted ? .135 : .075),x,h*size+.29,z,1,1,1,new T.MeshBasicMaterial({color:wanted?0xffba21:0x76ffce}))
  n.gem=jewel;furniture.push(n)
 }
 if(site){
  const spots=[[1.86,-1.87,3.2],[.74,2.74,2.3,PI/2],[5.92,-2.68,3.1],[6.35,1.21,2.5,-PI/2],[4.996,3.35,2.4,PI],
   [.82,-3.35,2.3,0,.88],[3.18,-3.35,2.3,0,.88]]
  site.goods.forEach((k,i)=>item(k,...spots[i]))
  box(roof,1.87,3.93,0,3.35,.14,1.05,brass)
  badge(roof,site.sign,3.22,.94,1.87,4.01,0,0).rotation.x=-PI/2
 }else{
 item(24,1.91,-1.73,3.35)
 item(25,.633,-3.31,1.63,.38)
 item(26,2.979,-3.436,2.27)
 item(11,1.98,.023,2.8,-.09)
 item(9,5.905,-2.692,3.238)
 item(10,4.55,-3.441,1.86)
 item(18,6.531,1.286,2.44,-PI/2)
 item(19,6.475,2.514,1.576)
 item(20,5.067,3.512,2.232,PI)
 }
 const front={kind:'unlock',label:'撬开民宅大门',x:0,z:0}
 batchParts(root);batchParts(upper);batchParts(door)
 const spot=n=>[root.position.x+n.x,root.position.z+n.z]
 function blocked(x,z){
  x-=root.position.x;z-=root.position.z
  if(!unlocked&&Math.abs(x)<.38&&Math.abs(z)<1)return true
  const collides=o=>Math.abs(x-o.x)<o.w+.29&&Math.abs(z-o.z)<o.d+.29
  return solids.some(collides)||furniture.some(n=>!n.done&&n.k!==11&&collides(n))
 }
 function choose(actor){
  const x=actor.x-root.position.x,z=actor.z-root.position.z
  if(!unlocked)return Math.abs(x)<1.52&&Math.abs(z)<1.02?front:null
  if(x<.12||x>7.1||Math.abs(z)>3.95)return null
  let nearest=null,best=.861
  for(const n of furniture){
   if(n.done||x<3.85&&n.x>3.85||x>3.85&&n.x<3.85||x>3.85&&n.z*z<0)continue
   const distance=Math.hypot(Math.max(0,Math.abs(n.x-x)-n.w),Math.max(0,Math.abs(n.z-z)-n.d))+(n.k===11?.39:0)
   if(distance<best&&reachableLoot(x,z,n,solids,furniture)){nearest=n;best=distance}
  }
  return nearest
 }
 function tick(actor,outside,held,clock){
  root.position.set(7-pos,0,travel-(site?.s??0)+1.45)
  root.visible=Math.abs(root.position.z-(outside?actor.z:0))<29
  const x=actor.x-root.position.x,z=actor.z-root.position.z
  upper.visible=!(outside&&unlocked&&x> -2.28&&x<8.7&&Math.abs(z)<5.61)
  door.visible=!unlocked||upper.visible
  for(const n of furniture){
   n.gem.visible=!upper.visible&&!held&&!n.done
   n.gem.rotation.y=clock*2
  }
 }
 function restore(){
  if(!site)return
  unlocked=site.visited
  door.rotation.y=unlocked?PI/2:0
  for(const n of furniture)if(livingRoom.owns(n.k)){
   n.done=true;n.obj.removeFromParent();n.gem.visible=false
  }
 }
 if(site?.visited)restore()
 function barriers(emit){
  for(const b of solids)emit(b.x,b.z,b.w,b.d,2.6,true)
  if(!unlocked)emit(0,0,.09,.91,2.4,true)
  for(const n of furniture)if(!n.done&&n.k!==11)emit(n.x,n.z,n.w,n.d,n.obj.position.y*2)
 }
 return {barriers,restore,site,get offset(){return travel-(site?.s??0)},root,blocked,choose,spot,tick,front,get open(){return unlocked},get left(){return furniture.filter(n=>!n.done).length},
  cut(f){door.rotation.y=f*PI/2},unlock(){unlocked=true;if(site)site.visited=true}}
}

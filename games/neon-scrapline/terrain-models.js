// Shared scenery for the perspective viewer and playable combat stages.
window.makeTerrainModels=function(T,scene,combat){
'use strict';
const setups=[
 ['千灯山城','穿过灯市，沿石阶登上第三层城楼。',0xffb565,0x48f3ea,0x172643,.53,.49,212],
 ['云海悬桥','长桥横跨断谷，下层轨道从桥底穿过。',0x7af7ee,0xff8954,0x133959,.54,.32,274],
 ['天机深井','悬空环廊围绕炉心，内外两环逆向转动。',0xff9761,0x70e6ff,0x311632,.39,.68,242]
];
const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,36),new T.SphereGeometry(1,10,8)];
const mats=[new T.MeshStandardMaterial({roughness:.55,metalness:.24}),new T.MeshBasicMaterial()];
const tmp=new T.Object3D(),pi=Math.PI,tau=2*pi;
const dark=0x111c2b,stone=0x344458,brass=0xb77337,red=0x992d29;
let mode=-1,built=-1;
let stage,turn,batches,flames,seed,accent,cold,fog;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function part(k,x,y,z,w,h,d,c,lit=false,a=0,tilt=0){
  const key=k*2+Number(lit);
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,a,tilt,'YXZ');tmp.updateMatrix();
  (batches[key]??=[]).push([tmp.matrix.clone(),c]);
}
const box=(...p)=>part(0,...p),cyl=(x,y,z,r,h,c,l)=>part(1,x,y,z,r,h,r,c,l);
function flush(parent){
  batches.forEach((list,k)=>{
    const m=new T.InstancedMesh(shapes[k>>1],mats[k%2],list.length);
    list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c))});
    m.receiveShadow=m.castShadow=!(k%2);parent.add(m);
  });batches=[];
}
function beam(x,y,z,X,Y,Z,w,c,lit=false){
  const a=Math.atan2(z-Z,X-x),len=Math.hypot(X-x,Z-z);
  box((x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(len,Y-y),w,w,c,lit,a,Math.atan2(Y-y,len));
}
function lamp(x,y,z,s=1){
  cyl(x,y+5*s,z,.22*s,10*s,brass);
  part(2,x,y,z,2.5*s,3*s,2.5*s,0xff5122,true);
  for(const d of [-1,1])cyl(x,y+d*2.6*s,z,1.65*s,.75*s,brass);
  cyl(x,y,z,2.54*s,1.2*s,0xffb455,true);
  cyl(x,y-4*s,z,.36*s,3*s,0xc53620);
}
function glow(x,y,z,c,power=4400,r=70){
  const l=new T.PointLight(c,power,r);l.position.set(x,y,z);stage.add(l);
}
function roof(x,y,z,w,d){
  for(let i=0;i<14;i++){
    const t=i/13,span=w*(1-t*.42),v=y+t*t*w*.19;
    box(x,v,z,span,1.7,d*(1-t*.92),i%2?0x24364a:dark);
    for(const side of [-1,1])box(x+side*span*.46,v+1.2,z,span*.13,1.4,d*(1-t*.92),dark,false,0,side*.28);
  }
  box(x,y-1,z,w,.9,d,brass);
  box(x,y-2,z,w*.96,.5,d*.98,accent,true);
  for(let side of [-1,1]){
    beam(x+side*w*.34,y+1,z+d/2,x+side*w*.56,y+5,z+d/2,1.2,brass);
    lamp(x+side*w*.37,y-7,z+d/2,1.1);
  }
}
function tower(x,y,z,w,n){
  const d=w*.78;
  box(x,y-90,z,w*.94,180,d,0x17263a);
  for(let j=0;j<n;j++){
    const b=y+j*27,s=w*(1-j*.095);
    box(x,b+12,z,s*.78,25,d*.78,dark);
    for(let k=-3;k<=3;k++){
      box(x+k*s*.1,b+11,z+d*.4,s*.075,10,.7,k%3?0xff9151:accent,true);
      box(x+k*s*.1,b+11,z+d*.42,.6,11,.6,red);
    }
    for(let side of [-1,1]){
      box(x+side*s*.39,b+12,z+d*.4,2,24,2,red);
      for(let k=-2;k<=2;k++)box(x+side*s*.4,b+12,z+k*d*.12,.7,9,d*.09,accent,true);
    }
    box(x,b+11,z+d*.42,s*.77,.8,1,brass);
    roof(x,b+22,z,s*1.13,d*1.18);
  }
  cyl(x,y+n*27+10,z,1,20,brass);
}
function sign(x,y,z,txt,c){
  const cv=document.createElement('canvas');cv.width=128;cv.height=512;
  const g=cv.getContext('2d');g.fillStyle='#0b1524';g.fillRect(0,0,128,512);
  g.fillStyle=g.strokeStyle='#'+c.toString(16).padStart(6,'0');g.lineWidth=4;g.strokeRect(6,6,116,500);
  g.font='bold 90px serif';g.textAlign='center';
  [...txt].forEach((t,i)=>g.fillText(t,64,110+i*109));
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(13,52),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  m.position.set(x,y,z);stage.add(m);
}
function deck(x,y,z,w,d){
  box(x,y-6,z,w,11.6,d,dark);
  const n=Math.round(w/12),k=Math.round(d/9);
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)
    box(x-w/2+(i+.5)*w/n,y-.4,z-d/2+(j+.5)*d/k,w/n-.18,.8,d/k-.14,[0x38485c,0x405367,0x34455c][~~(rand()*3)]);
  for(const s of [-1,1]){
    box(x,y+.06,z+s*(d/2-3),w,.16,.5,brass);
    box(x,y-3,z+s*d/2,w,1,.7,accent,true);
    box(x,y-9,z+s*d/2,w,2,1,brass);
    for(let k=0;k<w/10;k++)box(x-w/2+k*10,y-6,z+s*d/2,1,9,2,stone);
  }
}
function rail(x,y,z,w){
  for(const h of [4,8])box(x,y+h,z,w,.85,1.2,h===4?red:brass);
  const n=Math.ceil(w/15);
  for(let i=0;i<=n;i++){
    const u=x-w/2+i*w/n;
    box(u,y+4,z,1.8,10,2,red);
    box(u,y+9,z,2.4,1.2,2.4,accent,true);
  }
}
function stairs(x,y,z,w,n){
  for(let i=0;i<n;i++){
    box(x,y+i*1.65-3,z-i*2.4,w,6,2.45,i%2?stone:0x43546a);
    box(x,y+i*1.65-.34,z-i*2.4+1.2,w,.45,.25,brass);
    if(!(i%4))for(const s of [-1,1])box(x+s*(w/2-3),y+i*1.65-.6,z-i*2.4+1.23,3,.7,.3,cold,true);
  }
  for(const s of [-1,1]){
    const u=x+s*w/2;
    beam(u,y,z,u,y+n*1.65,z-n*2.4,3,red);
    beam(u,y+7,z,u,y+7+n*1.65,z-n*2.4,1,brass);
    for(let i=0;i<=n;i+=4)box(u,y+i*1.65+3,z-i*2.4,2,8,2,red);
  }
}
function market(){
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)tower(side*(185+j*43),-72+j*14,20-j*55,46,4);
    for(let i=0;i<9;i++)box(side*81,-15-i*12,5,33,2,44,stone);
  }
  for(let j=0;j<6;j++){
    box(-24+j*12,3,-83,10,60,5,dark);
    box(-23+j*12,11,-80,2,32,1,j%2?accent:cold,true);
  }
  deck(0,0,0,158,74);deck(-15,33,-112,275,58);deck(5,66,-204,360,48);
  for(const x of [-124,116])tower(x,3,-13,60,3);
  for(const x of [-113,90])tower(x,33,-122,57,2);
  tower(-28,66,-212,80,4);
  for(const x of [-130,112])tower(x,66,-212,51,2);
  stairs(-33,0,-37,44,20);stairs(27,33,-137,46,20);stairs(26,-33,84,44,20);
  deck(0,-33,113,232,58);
  for(const s of [-1,1]){
    box(s*93,-22,-59,65,103,52,stone);
    rail(s*91,30,-33,60);
    rail(s*53,0,35,44);
    for(let j=0;j<4;j++)lamp(s*93-23+j*15,19,-31);
    sign(s*69,20,-28,s<0?'千灯夜市':'机关商行',s<0?0xff8555:cold);
    glow(s*62,11,-19,s<0?0xff4215:cold);
    for(let i=0;i<4;i++)box(s*64,-56+i*12,36,21,2,1,cold,true);
    box(s*64,-60,0,27,100,65,dark);
  }
  for(let j=0;j<2;j++)for(let i=0;i<18;i++){
    const x=-90+i*10,y=49+16*j+.0027*x*x,z=-46-j*43;
    beam(x,y,z,x+10,49+j*16+.0027*(x+10)**2,z,.4,dark);
    if(i%2===0)lamp(x,y-6,z,.86);
  }
  glow(0,12,-50,0xff6738,7000);
}
function bridge(){
  deck(0,0,0,344,48);
  for(const s of [-1,1]){
    rail(s*115,0,22,111);rail(s*115,0,-22,111);
    for(const z of (combat?[-24]:[-19,19])){
      box(s*110,-50,z,9,204,10,dark);
      box(s*110,-24,z+5,2,131,.7,cold,true);
      if(z>0 && !combat)beam(s*110,50,z,s*66,0,z,1.6,brass);
      if(s===1 && z<0)for(let i=0;i<12;i++){
        const x=-110+i*18.33,curve=x=>7+.00355*x*x;
        beam(x,curve(x),z,x+18.33,curve(x+18.33),z,1.3,brass);
        box(x,curve(x)/2,z,.55,curve(x),.55,stone);
        if(i%2===0 && z<0)lamp(x,curve(x)-4,z,.72);
      }
    }
    if(!combat)roof(s*110,55,0,44,63);
    tower(s*(combat?219:186),-12,5,70,4);
    for(let i=0;i<8;i++)for(const z of [-22,22]){
      const x=i*13.75;
      beam(s*x,-10-.0045*x*x,z,s*(x+13.75),-10-.0045*(x+13.75)**2,z,4,red);
      box(s*x,-10-.00225*x*x,z,1.5,1+.0045*x*x,1.5,brass);
    }
  }
  for(const [x,z,y] of [[-145,-162,5],[54,-202,-58],[-70,-238,20],[190,-190,42],[-12,145,-116]]){
    cyl(x,y-145,z,30,290,dark);tower(x,y,z,55,3);
    for(let i=0;i<4;i++)box(x-12+i*8,y-67,z+30,1,124,1,accent,true);
  }
  for(let i=0;i<2;i++){
    const z=-110+i*(combat?150:161),y=-42-i*9;
    for(const dz of [-6,6])box(0,y,z+dz,620,2,2,accent,true);
    box(0,y-5,z,620,9,13,stone);
    for(let j=-3;j<=3;j++)box(80*j,y-108,z,8,210,12,dark);
  }
  flush(stage);
  for(let j=-1;j<=1;j++){
    const x=j*38;
    box(x,-44,51,36,10,11,stone);
    box(x,-40,51,35,2,11,brass);
    for(let k=-3;k<=3;k++)box(x+k*4.8,-43,51,4,3,11.5,accent,true);
    box(x,-47,51,36,.8,11.6,cold,true);
    for(const side of [-1,1])box(x+18.2,-46,51+side*3,1,1.6,2,0xffefb1,true);
  }
  flush(turn[0]);
  if(combat)turn[0].position.z=-11;
  glow(-46,9,-12,accent);glow(50,14,15,cold);
}
function ring(parent,r,y,width,depth,n){
  for(let j=0;j<n;j++){
    const a=j*tau/n,x=Math.sin(a)*r,z=Math.cos(a)*r,len=tau*r/n;
    box(x,y-depth/2,z,len+.3,depth,width,j%2?stone:dark,false,a);
    box(x,y+.15,z,len*.92,.3,width-.6,0x32425a,false,a);
    box(x,y-3,z,len*.8,1,width+1,accent,true,a);
    box(x,y+.42,z,len*.63,.4,1,brass,false,a);
    if(j%3===0)box(x,y-6,z,4,6,width+6,brass,false,a);
  }
  flush(parent);
}
function well(){
  cyl(0,-6,0,61,12,dark);cyl(0,.1,0,59,.3,stone);
  cyl(0,-100,0,15,190,0xff6a27,true);
  ring(stage,55,0,10,13,48);
  ring(turn[0],77,-18,17,16,48);
  ring(turn[1],112,-42,32,21,60);
  for(let i=0;i<6;i++)ring(stage,85,-75-i*23,14,7,44);
  for(let i=0;i<16;i++){
    const a=i*tau/16,x=147*Math.sin(a),z=147*Math.cos(a),h=z>30?-63:14+rand()*45;
    box(x,h-150,z,46,300,26,dark,false,a);
    for(const s of [-1,1])box(x+s*13*Math.cos(a),h-93,z-s*13*Math.sin(a),2,164,28,accent,true,a);
    if(z<24)tower(x,h,z,40,2);
    for(let k=0;k<7;k++){
      const r=132-k%2;
      box(r*Math.sin(a),h-18-k*22,r*Math.cos(a),26,1.5,2,k%3?brass:accent,k%3===0,a);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    box(36*Math.sin(a),.4,36*Math.cos(a),.8,.3,25,brass,false,a);
    for(let k=0;k<3;k++)box((44+k*3)*Math.sin(a),.6,(44+k*3)*Math.cos(a),12,.6,1,accent,true,a);
  }
  for(let k=0;k<3;k++)ring(stage,8+k*5,.5,1,.6,28);
  glow(0,13,0,0xff5221,7200);glow(-38,16,24,cold);
}
const bg=scene.background,oldFog=scene.fog;
let roofs=[];
function remove(){
  if(stage){
    stage.removeFromParent();
    stage.traverse(m=>{
      if(m.isInstancedMesh)m.dispose();
      else if(m.geometry){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}
    });
  }
  stage=null;roofs=[];scene.background=bg;scene.fog=oldFog;
}
function build(){
  remove();
  stage=new T.Group();scene.add(stage);batches=[];turn=[new T.Group(),new T.Group()];stage.add(...turn);
  seed=39;[,,accent,cold,fog]=setups[mode];
  scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,combat?.0017:.00215);
  for(let i=0;i<88;i++){
    const x=rand()*1050-525,z=-300-rand()*380,y=rand()*203-89,w=26+rand()*39;
    box(x,y-200,z,w,400,w,0x141728);
    for(let j=0;j<15;j++)box(x,y-j*13,z+w*.5,w*(.2+rand()*.75),1,1,j%4?0x417da2:accent,true);
    box(x,y+15,z,1,34,1,stone);box(x,y+33,z,1.6,2,1.6,cold,true);
  }
  const pts=[];
  for(let i=0;i<2100;i++)pts.push(rand()*660-330,rand()*340-190,rand()*520-340);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  flames=new T.Points(geo,new T.PointsMaterial({color:accent,size:.72,transparent:true,opacity:.74,depthWrite:false}));
  stage.add(flames);
  [market,bridge,well][mode]();flush(stage);built=mode;
  if(combat){
    if(mode===1)stage.scale.z=combat.halfWidth/24;
    if(mode===2)stage.scale.set(combat.radius/61,1,combat.radius/61);
  }
}

// Leave existing street-level walls, doors, supplies and breakable roofs in charge
// of gameplay. Each upper storey disappears with the roof supporting it.
let firstHome;
function district(root,buildings,closed,ground,theme){
  if(built!==0 || firstHome!==buildings[0]){
    remove();built=0;firstHome=buildings[0];
    stage=new T.Group();root.add(stage);
    batches=[];seed=39;accent=theme.trim;cold=theme.lamp;
    for(const house of buildings){
      if(house.barrier)continue;
      const group=new T.Group();
      stage.add(group);
      group.position.set(house.x,ground(house.x,house.y),house.y);
      const n=roofs.length;
      tower(0,34,0,house.w*.48,2+n%2);
      for(const side of [-1,1]){
        for(let j=0;j<6;j++)lamp((j-2.5)*house.w*.14,28,side*house.h*.49,1.45);
      }
      flush(group);
      roofs.push({house,group});
    }
  }
  for(const {house,group} of roofs)group.visible=closed.includes(house);
}
function show(next,t){
  mode=next;
  if(built!==mode)build();
  if(mode===1)turn[0].position.x=((t*44+300)%690)-345;
  else{turn[0].rotation.y=t*.105;turn[1].rotation.y=-t*.067;}
  flames.rotation.y=.03*t;flames.position.y=10*Math.sin(.42*t);
 }
return {show,district};
};

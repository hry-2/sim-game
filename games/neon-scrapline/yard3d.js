// Presentation only. All dimensions below use simulation units (x, ground y, height).
window.makeScrapYard = function (T, canvas) {
  'use strict';
  const renderer = new T.WebGLRenderer({canvas, antialias:true});
  const scene = new T.Scene(), root = new T.Group(), camera = new T.PerspectiveCamera(), parallel = new T.OrthographicCamera();
  scene.background = new T.Color('#070e1c');
  const sin = .52, cos = Math.sqrt(1-sin*sin);
  // Undo ground foreshortening so targeting, touch and Canvas overlays agree exactly.
  root.matrixAutoUpdate = false;
  root.matrix.set(1,-.065,0,0, 0,1,0,0, 0,0,1/sin,0, 0,0,0,1);
  scene.add(root,new T.HemisphereLight(0x91bdee,0x9b527c,1.32));
  const sun = new T.DirectionalLight(0xffd1a2,2.15);
  sun.position.set(-50,80,40);
  scene.add(sun,sun.target);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-.00035;
  sun.shadow.normalBias=.45;
  const rim=new T.DirectionalLight(0x27dfff,1.8);
  rim.position.set(1,.2,-.8);
  scene.add(rim);
  const pink=new T.PointLight(0xff126e,5200,125);
  root.add(pink);
  // Project the existing combat effects through the same lens as the ground.
  const overlay=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true, depthTest:false, depthWrite:false,
    uniforms:{fx:{value:null},zoom:{value:1},bend:{value:0},slant:{value:0}},
    vertexShader:`varying vec2 pos;
      void main(){pos=uv-.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 pos;
      uniform sampler2D fx;
      uniform float zoom,bend,slant;
      void main(){gl_FragColor=texture2D(fx,.5+vec2(pos.x+slant*pos.y,pos.y)/(zoom-bend*pos.y));}`
  }));
  overlay.frustumCulled=false;
  const uniforms=overlay.material.uniforms;
  function composite(cv){
    if(!uniforms.fx.value){
      const texture=new T.CanvasTexture(cv);
      texture.generateMipmaps=false;
      texture.minFilter=T.LinearFilter;
      uniforms.fx.value=texture;
    }
    uniforms.fx.value.needsUpdate=true;
    renderer.autoClear=false;
    renderer.render(overlay,camera);
    renderer.autoClear=true;
  }
  const lamp = new T.PointLight(0x29eaff,1250,65);
  root.add(lamp);
  const dummy = new T.Object3D(), color = new T.Color(), meshes = [];
  function batch(geo,limit,material=new T.MeshLambertMaterial()){
    const mesh = new T.InstancedMesh(geo,material,limit);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    mesh.castShadow=mesh.receiveShadow=!!material.isMeshLambertMaterial;
    meshes.push(mesh);
    root.add(mesh);
    return (x,y,z,w,d,h,tint,a=0,tilt=0)=>{
      if(mesh.count>=limit)return;
      dummy.position.set(x,z,y);
      dummy.scale.set(w,h,d);
      dummy.rotation.set(tilt,a,0,'YXZ');
      dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count,dummy.matrix);
      mesh.setColorAt(mesh.count++,color.set(tint));
    };
  }
  const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(.5,.5,1,12);
  const box=batch(cube,6000), light=batch(cube,1800,new T.MeshBasicMaterial());
  const cyl=batch(drum,1400);
  const shell=batch(new T.SphereGeometry(.5,10,7),120);
  const dark=0x101828,steel=0x415875,ice=0xb2d5ec,cyan=0x49faff,amber=0xffa132;
  function decal(add){
    const c=document.createElement('canvas');
    c.width=c.height=64;
    const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#fff');grad.addColorStop(add?.32:.61,'#ffffff80');grad.addColorStop(1,'#ffffff00');
    g.fillStyle=grad;g.fillRect(0,0,64,64);
    return batch(new T.PlaneGeometry().rotateX(-Math.PI/2),800,new T.MeshBasicMaterial({
      map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:add?.42:.95,
      blending:add?T.AdditiveBlending:T.NormalBlending
    }));
  }
  const shade=decal(false),glow=decal(true);
  // Local seeded wear keeps the combat random stream untouched.
  const tile=document.createElement('canvas');
  tile.width=tile.height=768;
  const g=tile.getContext('2d');
  let seed=79;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle='#101827';g.fillRect(0,0,768,768);
  for(let x=0;x<768;x+=192)for(let y=0;y<768;y+=128){
    g.fillStyle=['#18223a','#121f32','#192739'][Math.floor(rand()*3)];
    g.fillRect(x+2,y+2,189,125);
    g.fillStyle='#405271';g.fillRect(x+4,y+3,185,1);
    for(const u of [10,180])for(const v of [10,116])g.fillRect(x+u,y+v,4,4);
    if(rand()<.24){
      g.fillStyle='#101928';
      for(let j=0;j<12;j++)g.fillRect(x+20+j*5,y+14,3,18);
    }
  }
  for(let i=0;i<22000;i++){
    g.fillStyle=rand()<.55?'#080e1e34':'#7084a525';
    g.fillRect(rand()*768,rand()*768,rand()*5,2);
  }
  const map=new T.CanvasTexture(tile);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  const floor=new T.Mesh(new T.PlaneGeometry().rotateX(-Math.PI/2),new T.MeshLambertMaterial({map}));
  root.add(floor);floor.receiveShadow=true;
  // Broken ribbons of reflected light on rain-wet paving.
  const wet=new T.Mesh(new T.PlaneGeometry().rotateX(-Math.PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0},avenue:{value:0}},
    vertexShader:`varying vec2 ground;
      void main(){ground=(modelMatrix*vec4(position,1.)).xz;ground.y*=.52;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 ground;uniform float clock,avenue;
      float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
      void main(){
        vec2 p=ground;
        float y=p.y-avenue;
        float rip=hash(floor(p*vec2(.23,2.)));
        float wave=sin(p.y*3.+clock*.9)+sin(p.y*1.7-p.x*.18);
        float x=p.x+wave*1.8+(rip-.5)*8.;
        float u=mod(x+60.,120.)-60.;
        float streak=exp(-abs(u)*.086);
        float edge=exp(-abs(abs(u)-42.)*.13);
        vec3 col=mix(vec3(.01,.63,1.),vec3(1.,.016,.28),step(0.,sin(x*.02618+1.)));
        float strength=exp(-abs(y+28.)*.022);
        vec3 neon=col*(streak+edge*.65)*strength;
        neon+=vec3(.03,.29,.48)*exp(-abs(u)*.19)*.34;
        float mask=smoothstep(.05,.95,rip*.7+.25+.2*wave);
        gl_FragColor=vec4(neon,mask*.87);
      }`
  }));
  root.add(wet);
  // A soft screen-space mask keeps the gantry intact even when a crowd passes below.
  const mask=document.createElement('canvas');
  mask.width=mask.height=192;
  const ink=mask.getContext('2d'),occlusion=new T.CanvasTexture(mask);
  occlusion.generateMipmaps=false;
  occlusion.minFilter=T.LinearFilter;
  const viewport=new T.Vector2(),point=new T.Vector3();
  function overhead(material){
    material.transparent=true;
    material.onBeforeCompile=shader=>{
      shader.uniforms.actors={value:occlusion};
      shader.uniforms.viewport={value:viewport};
      shader.fragmentShader='uniform sampler2D actors; uniform vec2 viewport;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          float cover=texture2D(actors,gl_FragCoord.xy/viewport).a;
          diffuseColor.a *= 1.0 - .94*cover;
          #include <opaque_fragment>`);
    };
    return material;
  }
  const girder=batch(cube,256,overhead(new T.MeshLambertMaterial()));
  const beacon=batch(cube,128,overhead(new T.MeshBasicMaterial()));
  const post=batch(drum,48,overhead(new T.MeshLambertMaterial()));
  function maskActors(view,P,mobs,y,VH){
    viewport.set(canvas.width,canvas.height);
    view.updateMatrixWorld();
    ink.clearRect(0,0,mask.width,mask.height);
    function cover(o){
      if(o.y<y-120 || o.y>y+55 || o.dead)return;
      const radius=o===P?19:o.r*1.5+7;
      const height=o===P?11:o.type==='drone'?13:o.r;
      point.set(o.x,height,o.y).applyMatrix4(root.matrix).project(view);
      if(Math.abs(point.x)>1.4 || Math.abs(point.y)>1.4)return;
      const x=(point.x+1)*mask.width/2,v=(1-point.y)*mask.height/2;
      const scale=radius*mask.height/VH;
      ink.save();
      ink.translate(x,v);
      ink.scale(scale*viewport.y/viewport.x,scale);
      const fade=ink.createRadialGradient(0,0,0,0,0,1);
      fade.addColorStop(0,'#fff');fade.addColorStop(.55,'#fff');fade.addColorStop(1,'#fff0');
      ink.fillStyle=fade;ink.fillRect(-1,-1,2,2);
      ink.restore();
    }
    cover(P);
    for(const m of mobs)cover(m);
    occlusion.needsUpdate=true;
  }
  const signs=[],streetSigns=[];
  function makeSign(text,sub,tint){
    const c=document.createElement('canvas');
    c.width=768;c.height=160;
    const g=c.getContext('2d');
    g.fillStyle='#08091a';g.fillRect(0,0,768,160);
    g.shadowColor=tint;g.shadowBlur=18;
    g.fillStyle=tint;
    g.fillRect(0,3,768,5);g.fillRect(0,151,768,4);
    g.font='900 italic 94px sans-serif';g.fillText(text,20,105,540);
    g.font='bold 28px monospace';g.fillText(sub,28,139);
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(580+i*49,28);g.lineTo(617+i*49,28);
      g.lineTo(580+i*49,130);g.lineTo(543+i*49,130);g.fill();
    }
    for(let i=0;i<160;i+=5){g.fillStyle='#03041444';g.fillRect(0,i,768,1);}
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    const panel=new T.PlaneGeometry();
    for(const group of [signs,streetSigns]){
      const material=new T.MeshBasicMaterial({map});
      const sign=new T.InstancedMesh(panel,group===streetSigns?overhead(material):material,32);
      sign.frustumCulled=false;
      root.add(sign);group.push(sign);
    }
  }
  makeSign('夜 线 回 收','NIGHTSHIFT    //    SCRAP  09','#ff227d');
  makeSign('VOLT   06','高 压 输 电    +    EAST  GRID','#39faff');
  makeSign('锈 港 工 业','RUST  HARBOR    /    24 H','#ffbb24');
  function billboard(x,y,z,w,i,group=signs){
    const m=group[i%group.length];
    dummy.position.set(x,z,y);
    dummy.scale.set(w,w/4.8,1);dummy.rotation.set(0,0,0);
    dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix);
  }
  makeSign('赤 炉 重 工','FOUNDRY   /   HEAT  01','#ff952e');
  makeSign('极 寒 冷 储','CRYO   /   UNIT  02','#5feaff');
  makeSign('蔓 生 花 园','BOTANICA   /   LAB  03','#76ff99');
  makeSign('潮 汐 鱼 市','HARBOUR   /   PIER  04','#38ccff');
  makeSign('织 光 工 坊','LUMEN   /   LOOM  05','#ff77ce');
  const panels=signs.concat(streetSigns);
  let district=0;
  function viaduct(cx,cy,VW,VH,structures,h,P,mobs,time,theme,view){
    const y=h/2-42;
    if(Math.abs(y-cy)>VH/2+90)return;
    maskActors(view,P,mobs,y,VH);
    for(const base of structures){
      if(!base.barrier)continue;
      const {x,w,h:depth}=base;
      if(Math.abs(x-cx)>VW/2+70)continue;
      box(x,y,3,w,depth,6,dark);
      box(x,y,7,w,depth-1,2,steel);
      for(let j=5;j<w;j+=8){
        light(x-w/2+j,y,8.2,4,depth-3,.6,amber,.32);
        light(x-w/2+j,y+depth/2,4,4,.6,3,amber);
      }
      for(const side of [-1,1]){
        const edge=x+side*(w/2-3);
        girder(edge,y,15,5,depth,22,steel);
        beacon(edge,y+depth/2,14,2,1,12,0xff6845);
        for(const k of [-1,1])light(x+side*(w/2+18)+k*2,y,.6,1.3,6,.4,0x6dffb5,-k*.76);
      }
      const i=x/120,c=i%2?theme.c2:theme.c1;
      girder(x,y,30,79,8,12,0x101b32);
      girder(x,y,38,81,9,4,steel);
      girder(x,y,22,81,9,4,dark);
      beacon(x,y+5,21,78,.7,1,c);
      glow(x,y+6,.8,132,38,1,c);
      billboard(x,y+4.2,30,72,district?district+2:i%2?1:0,streetSigns);
      for(const s of [-1,1]){
        girder(x+s*38,y,44,1,1,12,dark);
        girder(x+s*55,y,47,4,4,5,steel);
        post(x+s*55,y,44,2,2,12,dark);
        beacon(x+s*55,y,50,2,2,2,0xff354e);
      }
      for(let j=0;j<12;j++){
        const u=j*10-55,z=48-7*Math.sin((j+.5)*Math.PI/12);
        girder(x+u,y,z,11,.65,.85,dark);
        if(j%3===0)beacon(x+u,y+5,38,6,1,1.4,c);
      }
      beacon(x-55+(time*50%110),y,41,10,2,1,0xffcc65);
    }
  }
  function shed(t,P,time,index,open){
    const {x,y,w,h}=t;
    box(x,y,0,w,h,.5,0x1b2b42);
    if(t.dead)return;

    for(const v of t.walls){
      if(v.dead){
        const horizontal=v.w>v.h,span=Math.max(v.w,v.h);
        for(let j=5;j<span;j+=11){
          const offset=j-span/2;
          box(v.x+(horizontal?offset:0),v.y+(horizontal?0:offset),.7,5,3,1.3,steel,j);
        }
        continue;
      }
      const height=open?(v.y>P.y-6?5:12):19;
      box(v.x,v.y,height/2,v.w,v.h,height,steel);
      box(v.x,v.y,height,v.w,v.h,1.3,dark);
      light(v.x,v.y,height+1,v.w*.86,v.h*.86,.6,t.c);
    }
    if(open){
      const axis=t.door==='n'||t.door==='s';
      const entryX=x+(t.door==='e'?1:t.door==='w'?-1:0)*(w-t.wall)/2;
      const entryY=y+(t.door==='s'?1:t.door==='n'?-1:0)*(h-t.wall)/2;
      const angle=axis?0:Math.PI/2;
      for(const s of [-1,1]){
        const u=entryX+(axis?s*11:0),v=entryY+(axis?0:s*11);
        light(u,v,1,2,12,.7,0x6dffb5,angle);
      }
      glow(entryX,entryY,1,31,29,1,0x32ff95);
      for(const room of t.rooms||[]){
        const accent=room.type==='kitchen'?amber:room.type==='bed'?0xff277d:cyan;
        const back=room.y-room.h/2+6;
        light(room.x,back,.65,room.w*.7,1,.5,accent);
        glow(room.x,back+6,.8,room.w,40,1,accent);
        for(let i=12;i<room.w-3;i+=12){
          box(room.x-room.w/2+i,room.y,.45,.6,room.h-3,.12,0x101e36);
        }
        for(let i=10;i<room.h-3;i+=16){
          box(room.x,room.y-room.h/2+i,.47,room.w-3,.45,.12,steel);
        }
        box(room.x,room.y,.32,room.w-3,room.h-3,.1,room.type==='bed'?0x4b3842:0x293e59);
      }
      glow(x,y,.72,w*.83,h*.9,1,t.c);
      for(const f of t.furn||[]){
        box(f.x,f.y,2,f.w,f.h,4,steel);
        box(f.x,f.y,4,f.w-2,f.h-2,1,f.type==='bed'?ice:0x825642);
      }
      return;
    }
    const front=y+h/2;
    for(let j=-2;j<=2;j++){
      const u=x+j*43;
      box(u,front,12,41,3,19,dark);
      for(let k=-2;k<=2;k++)light(u+k*7,front+1.6,13,5,.5,9,k%2?t.c:0x367295);
      box(u,front+2,18,42,4,2,steel);
    }
    billboard(x,front+3,15,80,district?district+2:index%3);
    glow(x,front+7,.65,149,54,1,t.c);
    box(x,y,20,w-6,h-6,3,0x233951);
    for(let u=12;u<w-8;u+=10)box(x-w/2+u,y,22,1,h-9,1,steel);
    for(const s of [-1,1]){
      const v=y+s*(h/2-7);
      box(x,v,23,w-6,5,4,dark);
      light(x,v,25.2,w-14,1,.5,t.c);
      glow(x,v,26,w,21,1,t.c);
      const u=x+s*(w/2-21);
      box(u,y,24,26,31,5,steel);
      cyl(u,y,27,21,21,3,dark);
      for(let j=0;j<3;j++)box(u,y,29,3,18,1,steel,time*1.5+j*Math.PI/3);
      cyl(u,y,30,5,5,2,ice);
    }
    for(const side of [-1,1]){
      const v=y+side*h*.32;
      box(x,v,24,w-44,8,4,steel);
      for(let u=-w/2+32;u<w/2-30;u+=28){
        box(x+u,v,27,18,6,3,dark);
        light(x+u,v,29,14,2,1,side===1?amber:t.c);
      }
      const u=x+side*w*.29;
      box(u,y,25,32,h*.47,7,dark);
      for(let j=-3;j<=3;j++){
        box(u,y+j*12,29,30,10,5,0x456580);
        box(u,y+j*12,32,25,6,2,0x1c2c42);
      }
      for(const offset of [22,29]){
        cyl(u+side*offset,y,27,6,6,h*.6,side===1?0xb75929:steel,0,Math.PI/2);
        for(const k of [-1,0,1])cyl(u+side*offset,y+k*h*.24,27,8,8,4,dark,0,Math.PI/2);
      }
    }
    if(district){
      for(const side of [-1,1]){
        const u=x+side*24;
        if(district===1 || district===2){
          const size=district===1?19:34;
          cyl(u,y,39,size,size,35,steel);
          for(const z of [28,43,56])emitter(u,y,z,size+2,size+2,2,t.c);
          cyl(u,y,58,size-3,size-3,2,dark);
          glow(u,y,60,size*2,size*2,1,t.c);
        }else if(district===3){
          cyl(u,y,34,8,8,24,0x314133);
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4;
            gem(u+Math.sin(a)*12,y+Math.cos(a)*12,46,14,36,17,j%2?0x278458:0x8ad762,a,.35);
          }
        }else if(district===4){
          for(let i=-3;i<=3;i++)box(u+i*6,y,32,6,57,4,i%2?0xf17752:ice,0,side*.18);
        }else{
          cyl(u,y,38,27,27,26,t.c);
          for(const z of [25,51])cyl(u,y,z,33,33,4,steel);
          for(let j=0;j<6;j++)emitter(u,y,28+j*4,28,28,1,t.c);
        }
      }
    }else if(index%2===0){
      // Roof-mounted travelling hoist.
      for(const s of [-1,1])box(x+s*21,y+14,38,5,7,32,0xcb6123);
      box(x,y+14,55,63,7,6,amber);
      for(let j=-25;j<30;j+=7)box(x+j,y+14,58.2,3,7,.6,dark,.35);
      const hook=x+Math.sin(time*.6)*13;
      box(hook,y+19,44,1,1,20,dark);
      box(hook,y+19,34,7,5,5,amber);
      light(hook,y+19,37,4,3,1,0xff435b);
    }
  }
  function salvage(p,used,tint){
    const {x,y}=p,c=used?steel:tint;
    shade(x+2,y+2,.5,44,30,1,0);
    if(!used)glow(x,y,.6,64,50,1,c);
    if(p.type===2){
      box(x,y,5,33,15,7,0x934641);
      box(x+9,y,11,11,14,6,steel);
      box(x+12,y,14,5,13,2,0x28455b);
      for(const s of [-1,1])for(const v of [-1,1])cyl(x+s*10,y+v*8,4,8,8,4,dark,0,Math.PI/2);
      light(x+16,y,7,1,12,2,c);
    }else if(p.type===1){
      box(x,y,10,17,12,20,steel);
      box(x,y+3,17,15,10,9,dark,0,-.35);
      light(x,y+5,20,12,6,2,c);
      for(let j=0;j<3;j++)box(x,y+6,4+j*2,10,1,1,dark);
    }else{
      const w=p.k==='pile'?26:20;
      box(x,y,4,w,14,8,steel);
      box(x,y,8,w-2,12,1,dark);
      if(!used && p.k==='pile'){
        for(let j=0;j<7;j++)box(x-10+j*3,y,10+j%3,3,11,4,j%2?ice:0xb26543,j*.7,j*.35);
      }else if(!used)box(x,y,10,w,15,4,steel);
      for(const s of [-1,1])light(x+s*w*.33,y,used?8:12,2,15,1,c);
      light(x,y+7,6,w,1,2,c);
    }
  }
  const gem=batch(new T.OctahedronGeometry(.5),1400);
  const emitter=batch(drum,1000,new T.MeshBasicMaterial());
  const bolt=batch(new T.OctahedronGeometry(.5),2000,new T.MeshBasicMaterial());
  function provisions({k,x,y},tint){
    glow(x,y,5,24,21,1,tint);
    if(k==='food'){
      cyl(x,y,7,12,12,4,ice);
      emitter(x,y,9,10,10,1,tint);
      for(let i=-1;i<=1;i++)box(x+i*3,y+i,10,2,3,2,i?0x76e945:amber,i);
    }else if(k==='bar'){
      box(x,y,7,13,6,4,tint,.35);
      light(x,y,9,6,6,1,0xffffa2,.35);
    }else{
      const can=k==='can', size=can?9:6;
      cyl(x,y,10,size,size,10,tint);
      emitter(x,y,10,size+.3,size+.3,3,tint);
      cyl(x,y,15,size,size,1.4,ice);
      cyl(x,y,16,can?3:4,can?3:4,2,can?dark:steel);
    }
  }
  function drop(d,time,buff,part){
    const {x,y,kind}=d, phase=time*2.6+(d.t||0);
    const z=6+Math.sin(phase)*1.25;
    if(buff){
      const c=buff.c;
      glow(x,y,1,32,29,1,c);
      cyl(x,y,z,13,13,3,dark);
      emitter(x,y,z+1,13.3,13.3,1,c);
      cyl(x,y,z+2,11,11,2,dark);
      if(kind==='rush'){
        for(const s of [-1,1])light(x+s,y-s*2,z+4,2.5,5,2,c,.55);
        light(x,y,z+4,6,1.8,2,c);
      }else if(kind==='magnet'){
        for(const s of [-1,1])light(x+s*3,y,z+4,2,7,2,c);
        light(x,y+3,z+4,8,2,2,c);
      }else if(kind==='ward'){
        gem(x,y,z+5,10,10,10,c,phase);
      }else if(kind==='surge'){
        for(let i=0;i<4;i++)light(x,y,z+4,1.5,10,1,c,i*Math.PI/4);
      }else if(kind==='slow'){
        for(const s of [-1,1]){
          light(x,y+s*3,z+4,8,1.4,2,c);
          light(x,y,z+4,1.5,8,2,c,s*.65);
        }
      }else{
        for(const s of [-1,1])emitter(x+2*s,y-1,z+4,5,5,2,c);
        light(x,y+1,z+4,5,5,2,c,.8);
      }
    }else if(kind==='coin'){
      const size=d.v>2?10:7;
      emitter(x,y,z,size,size,2,amber,phase,Math.PI*.38);
      cyl(x,y,z,size*.59,size*.59,2.3,0xba5e13,phase,Math.PI*.38);
    }else if(kind==='hp'){
      box(x,y,z,10,8,6,0xad164a);
      light(x,y,z+3,8,2,1,0xffffff);
      light(x,y,z+3,2,7,1,0xffffff);
    }else if(part){
      const a=.3*Math.sin(phase);
      light(x,y,z,9,9,3,part.c,a);
      box(x,y,z+2,6,6,2,dark,a);
      light(x,y,z+3,3,3,1,part.c,a);
    }else{
      gem(x,y,z,6,6,9,0x83ff3b,phase);
      bolt(x,y,z+1,3,3,8,0xbeff58,phase);
    }
  }
  function allies(G,time){
    if(G.pet){
      const {id,x,y,flip}=G.pet,s=flip?-1:1;
      const bird=id==='crow',cat=id==='cat',z=bird?12+Math.sin(time*6):5;
      const coat=bird?0x4358a1:cat?0xf0bc65:0xbd7042;
      shade(x,y,.8,15,10,1,0);
      shell(x,y,z,10,6,7,coat);
      shell(x+s*4,y,z+3,7,7,7,coat);
      light(x+s*6,y+2,z+4,2,2,1,cyan);
      box(x+s*7,y,z+2,3,3,2,bird?amber:dark);
      for(const side of [-1,1]){
        if(bird)box(x,y+side*4,z,7,8,2,dark,0,side*Math.sin(time*11)*.7);
        else{
          box(x+s*3,y+side*2,z+5,2,2,cat?5:3,coat);
          for(const u of [-3,3])box(x+u,y+side*2,2,2,2,4,steel);
        }
      }
      if(!bird)box(x-s*5,y,z+1,2,2,cat?8:5,coat,Math.PI/2,s*.55);
    }
    for(const e of G.escorts){
      const z=9+Math.sin(time*6+e.a);
      cyl(e.x,e.y,z,11,11,5,steel);
      emitter(e.x,e.y,z+3,6,6,2,e.fx>0?0xffffff:cyan);
      for(const s of [-1,1])light(e.x+s*5,e.y,z,2,8,2,cyan);
    }
  }
  function effects(G,visible,time){
    for(const m of G.mines)if(visible(m)){
      cyl(m.x,m.y,2,12,12,4,dark);
      emitter(m.x,m.y,4,7,7,1,m.arm<=0?0xff2453:amber);
    }
    for(const d of G.discs)if(visible(d)){
      cyl(d.x,d.y,5,9,9,2,steel);
      for(let i=0;i<3;i++){
        const a=d.spin+i*Math.PI*2/3;
        light(d.x+Math.sin(a)*6,d.y+Math.cos(a)*6,5,7,3,1,0x80ff4a,a+.45);
      }
    }
    for(const o of G.orbs||[])if(visible(o)){
      const z=4+Math.sin(Math.min(1,o.t/o.fly)*Math.PI)*12;
      shade(o.x,o.y,.8,10,8,1,0);
      gem(o.x,o.y,z,9,9,10,'rgb('+o.col+')',time*4);
    }
    for(const b of G.bullets)if(visible(b)){
      if(b.nade){
        const z=4+Math.sin(Math.PI*(b.life0?b.life/b.life0:.5))*10;
        shell(b.x,b.y,z,7,7,7,steel);
        light(b.x,b.y,z+3,3,3,2,amber);
      }else bolt(b.x,b.y,1,2,6,2,b.crit?amber:0xdbffff,Math.atan2(b.vx,b.vy));
    }
    for(const b of G.ebullets)if(visible(b))
      bolt(b.x,b.y,1,3.5,6,3.5,0xff4955,Math.atan2(b.vx,b.vy));
    if(G.phase==='evac' && G.evac){
      const {x,y,r,on}=G.evac;
      cyl(x,y,.1,r*2,r*2,2,steel);
      cyl(x,y,1,r*1.8,r*1.8,1,dark);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        light(x+Math.sin(a)*r*.9,y+Math.cos(a)*r*.9,2,r*.28,3,2,on?0x76ff55:amber,a);
      }
    }
  }
  function hazard(h,theme,time){
    const {x,y,r,k}=h;
    if(k==='tank'){
      cyl(x,y,9,15,15,18,steel);
      for(const z of [2,14,18])emitter(x,y,z,16,16,1.6,h.hp<h.max?0xff4141:cyan);
      cyl(x,y,20,8,8,4,dark);
      return;
    }
    const vine=k==='vine',slag=k==='slag',tide=k==='tide';
    cyl(x,y,-.1,r*2,r*2,1.3,slag?0xb53013:tide?0x0c577f:vine?0x14573a:0x442157);
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7, u=x+Math.sin(a)*r*.86,v=y+Math.cos(a)*r*.86;
      if(vine){
        gem(u,v,3,7,12,9,j%2?0x72e966:0x24ab89,a+time*.2,.6);
      }else if(slag){
        box(u,v,1.2,10,6,3,0x431e2c,a);
        light(u,v,3,6,2,1,amber,a);
      }else if(tide){
        emitter(u,v,1,4,4,2+Math.sin(time*3+j),cyan);
      }else{
        cyl(u,v,3,6,6,6,steel);
        emitter(u,v,6,5,5,1,theme.c1);
      }
    }
  }
  const themeColor=()=>[amber,0xff6024,cyan,0x7afa8d,0x37bdff,0xff5ada][district];
  function actor(m,hero,boss,time,P,tint){
    const {x,y}=m,r=hero?7:m.r;
    const angle=hero?P.ang:Math.atan2(P.y-y,P.x-x);
    const a=Math.PI/2-angle,co=Math.cos(a),si=Math.sin(a);
    const part=(u,v,z,w,d,h,c,fn=box)=>fn(x+u*co+v*si,y-u*si+v*co,z,w,d,h,c,a);
    shade(x+1,y+1,.65,r*3.6,r*2.8,1,0);
    if(hero){
      const step=Math.sin(time*18)*Math.min(3,Math.hypot(P.vx||0,P.vy||0)*.035);
      const z=P.dashT>0?-2:Math.abs(step)*.45;
      const armor=P.inv>0 && Math.floor(time*20)%2?cyan:0xf1f7ff;
      glow(x,y,.7,34,31,1,cyan);
      for(const s of [-1,1]){
        part(2.6*s,s*step+1,1.8,3.9,6,3,dark);
        part(2.6*s,s*step,4.5,3.4,4,6,steel,cyl);
        part(2.6*s,s*step+2,4,3,2,3,armor);
        part(2.6*s,s*step+3,2.2,3,1,.7,cyan,light);
      }
      part(0,0,10+z,9,7,10,0x13233d,cyl);
      part(0,0,8+z,10,8,2,dark);
      part(0,1,14+z,12,9,3,0xf9aa15,cyl);
      part(0,-5,11+z,9,5,10,dark);
      part(0,-7,11+z,7,2,8,0xff7422);
      part(0,-8,12+z,4,.6,2,amber,light);
      part(0,0,18+z,10.5,10,10,armor,shell);
      part(0,2,18+z,10.6,8,6,dark,shell);
      part(0,3,18.5+z,10,7,2,cyan,shell);
      part(0,6,18.5+z,7,1,1.3,cyan,light);
      for(const s of [-1,1]){
        part(s*5,0,18+z,1.6,4,5,dark);
        part(s*5.8,.4,18+z,1,3,2,cyan,light);
        part(s*5.6,1,12+z,4.5,6,5,armor,shell);
        part(s*5,3,10+z,3,5,4,steel);
        part(s*5,5,10+z,3,3,3,0xf4a314);
      }
      part(5,9,11+z,3,12,3,dark);
      part(5,8,12+z,3.5,6,2,steel);
      part(5,9,13+z,1.6,8,.8,cyan,light);
      return;
    }
    const c=m.flash>0?0xffffff:boss?(m.p2?0xff214a:themeColor()):tint;
    const z=m.type==='drone'?12+Math.sin(time*4)*2:r*.78;
    if(boss){
      if(m.type==='boss2'){
        for(const s of [-1,1]){
          part(s*r*1.1,r*.5,z,r*.65,r*2,z,steel);
          part(s*r*1.1,r*1.4,z,r,r*.75,r*1.35,c);
          part(s*r*1.1,r*1.8,z,r*.85,2,r,themeColor(),light);
        }
      }else if(m.type==='boss3'){
        for(const s of [-1,1])for(let i=0;i<4;i++){
          part(s*r*(1+i*.32),-i*4,z+5,8,r*(1.6-i*.2),r*.6,i%2?steel:themeColor(),gem);
        }
      }else for(let j=0;j<6;j++){
        const b=j*Math.PI/3+(m.spin||0)*(m.p2?.9:.35);
        const u=Math.sin(b)*r,v=Math.cos(b)*r;
        box(x+u,y+v,z,9,r,10,steel,b);
        cyl(x+u,y+v,z+6,8,8,4,c);
        light(x+u*1.43,y+v*1.43,z,9,4,8,c,b);
      }
      cyl(x,y,z,r*2,r*2,r*1.4,dark);
      cyl(x,y,z+r*.7,r*1.7,r*1.7,5,steel);
      cyl(x,y,z+r*.9,r,r,7,c);
      light(x,y,z+r*.9+4,r*.54,r*.54,2,0xfff6ac,time);
      glow(x,y,z+r+5,r*3,r*3,1,c);
      return;
    }
    if(m.region!=null){
      for(const s of [-1,1])part(s*r*.7,0,z+r*.9,2,r*1.2,2,themeColor(),light);
    }
    if(m.type==='shieldbot'||m.type==='tank'){
      part(0,r,z,r*2.2,3,r*1.7,steel);
      part(0,r,z+r*.9,r*2.2,2,1,c,light);
    }
    if(m.type==='rusher'){
      for(const s of [-1,1])part(s*r*.65,r,z+2,1,r*2.2,2,ice);
    }
    part(0,0,z,r*1.55,r*1.65,r*1.3,dark);
    part(0,-1,z+r*.55,r*1.4,r*1.2,r*.55,c);
    part(0,r*.83,z+2,r*1.24,2,3,c,light);
    for(const s of [-1,1]){
      const v=Math.sin(time*12+x)*s*2;
      if(m.type==='drone'){
        part(s*r,0,z,r,r,3,steel,cyl);
        part(s*r,0,z+2,r*.6,r*.6,1,c,light);
      }else{
        part(s*r*.86,v,z*.7,r*.52,r*1.3,z,steel);
        part(s*r*.86,v+r*.5,z,r*.52,r*.65,3,c);
      }
    }
  }
  return function frame({lens,REDUCE,G,P,VW,VH,ARENA,PROPS,STRUCTS,HAZ,PILES,isBoss,ox,oy,yardRoofs,underRoof,MOB,BUFFS,PART,PICKUPS,region}){
    if(renderer.getContext().isContextLost())return false;
    const scale=Math.min(4,1440/Math.max(VW,VH));
    const width=Math.round(VW*scale),height=Math.round(VH*scale);
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    const cx=G.cam.x+VW/2-ox,cy=G.cam.y+VH/2-oy;
    const view=lens.k>1e-6?camera:parallel;
    const distance=view===camera?cos/(sin*lens.k):1800;
    if(view===camera){
      camera.fov=2*Math.atan(VH/(2*distance*lens.zoom))*180/Math.PI;
      camera.aspect=VW/VH;
    }else Object.assign(view,{left:-VW/2,right:VW/2,top:VH/2,bottom:-VH/2});
    view.near=distance*.25;view.far=distance*1.8;
    view.updateProjectionMatrix();
    view.position.set(cx,distance*sin,cy/sin+distance*cos);
    view.lookAt(cx,0,cy/sin);
    // The diagonal street axis and the projected effect layer share this shear.
    root.matrix.elements[8]=lens.slant;
    root.matrix.elements[12]=-cy*lens.slant;
    root.matrixWorldNeedsUpdate=true;
    uniforms.slant.value=lens.slant*VH/VW;
    uniforms.zoom.value=lens.zoom;
    uniforms.bend.value=lens.k*VH;
    lens.composite=composite;
    const range=Math.min(640,Math.max(VW*.65,VH));
    sun.position.set(cx-300,550,cy/sin+250);
    sun.target.position.set(cx,0,cy/sin);
    Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:1600});
    sun.shadow.camera.updateProjectionMatrix();
    pink.position.set(cx+42,26,cy/sin-47);
    lamp.position.set(P.x,19,P.y);
    const visible=(o,pad=50)=>Math.abs(o.x-cx)<VW/2+pad && Math.abs(o.y-cy)<VH/2+pad;
    for(const mesh of meshes)mesh.count=0;
    const {w,h,a:theme}=ARENA;
    district=region;
    floor.material.color.set([0xffffff,0xff9977,0x90ccff,0x79ffc0,0x89d4ed,0xf59adc][region]);
    pink.color.set(theme.c1);
    rim.color.set(theme.c2);
    const time=REDUCE?0:G.t;
    wet.scale.set(w,1,h);wet.position.set(w/2,.04,h/2);
    wet.material.uniforms.clock.value=time;
    wet.material.uniforms.avenue.value=h/2;
    for(const sign of panels)sign.count=0;
    viaduct(cx,cy,VW,VH,STRUCTS,h,P,G.mobs,time,theme,view);
    floor.position.set(w/2,-.5,h/2);floor.scale.set(w,1,h);map.repeat.set(w/256,h/256);
    for(const s of [-1,1]){
      const v=h/2+s*27;
      box(w/2,v,0,w,3,.4,dark);
      for(let i=8;i<w;i+=24)if(Math.abs(i-cx)<VW/2+20){
        box(i,v,.3,16,1.5,.4,0xcd8138);
        if(i%96===8)light(i,v+s*3,.3,9,1,.5,cyan);
      }
    }
    for(const b of HAZ){
      if(b.gone||!visible(b,150))continue;
      if(b.k!=='belt'){if(!underRoof(b))hazard(b,theme,time);continue;}
      const horizontal=b.w>b.h,span=Math.max(b.w,b.h),depth=Math.min(b.w,b.h);
      box(b.x,b.y,0,b.w,b.h,1,dark);
      for(let j=-span/2+4;j<span/2;j+=8)
        box(b.x+(horizontal?j:0),b.y+(horizontal?0:j),1,7,depth-4,1,steel,horizontal?0:Math.PI/2);
    }
    STRUCTS.forEach((t,i)=>{if(!t.barrier && visible(t,Math.max(t.w,t.h)/2+50))shed(t,P,G.t,i,!yardRoofs.includes(t));});
    for(const p of PROPS)if(visible(p)&&!underRoof(p)){
      if(p.k==='pile'&&!G.practice)salvage(p,P.pileRecords?.[p.id]?.packed,PILES[p.type][1]);
      if(PICKUPS[p.k]&&!p.opened)provisions(p,PICKUPS[p.k].c);
      if(p.k==='cache')salvage(p,p.opened,p.c||0x7cff4f);
    }
    if(G.core){
      const {x,y}=G.core;
      cyl(x,y,4,25,25,8,steel);
      cyl(x,y,15,16,16,22,dark);
      for(let j=0;j<4;j++)light(x,y,10+j*5,15,15,2,cyan,G.t);
      glow(x,y,27,55,55,1,cyan);
    }
    for(const m of G.mobs)if(visible(m,80))actor(m,false,isBoss(m),G.t,P,MOB[m.type].col);
    actor(P,true,false,G.t,P);
    allies(G,time);
    effects(G,visible,time);
    for(const d of G.drops)if(visible(d))drop(d,time,BUFFS[d.kind],PART[d.pk]);
    for(const p of G.parts)if(visible(p)&&p.life>0){
      if(p.flash||p.flare)glow(p.x,p.y,12,28,28,1,amber);
      else if(!p.ring && p.vx && p.max)light(p.x,p.y,3+10*Math.sin(Math.PI*p.life/p.max),1,3,1,amber,Math.atan2(p.vx,p.vy));
    }
    for(const mesh of meshes){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
    for(const sign of panels)sign.instanceMatrix.needsUpdate=true;
    renderer.render(scene,view);
    return true;
  };
};

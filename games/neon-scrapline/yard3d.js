// Presentation only. All dimensions below use simulation units (x, ground y, height).
window.makeScrapYard = function (T, canvas, previewPass) {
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
  // Grade only the 3D street. Labels, attack warnings and ink strokes are
  // composited afterwards, so their values never get clipped by the glow.
  function nightPass(){
    const target=new T.WebGLRenderTarget(1,1,{samples:renderer.capabilities.isWebGL2?2:0});
    target.texture.colorSpace=T.SRGBColorSpace;
    const params={
      street:{value:target.texture},clock:{value:0},motion:{value:1},glare:{value:1},
      pixel:{value:new T.Vector2()}
    };
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      depthTest:false,depthWrite:false,uniforms:params,
      vertexShader:`varying vec2 p;
        void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
        varying vec2 p;
        uniform sampler2D street;
        uniform vec2 pixel;
        uniform float clock,motion,glare;
        float hash(vec2 q){
          vec3 a=fract(q.xyx*vec3(.1031,.1030,.0973));
          a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
        }
        float rain(float density,float speed){
          vec2 q=p*min(960.,1./pixel.x)*pixel.x/pixel*density;
          q.x-=q.y*.31;
          q.y+=clock*speed+hash(vec2(floor(q.x),0.))*90.;
          float n=hash(floor(q));
          return step(.91,n)*(1.-smoothstep(.0,.042,abs(fract(q.x)-.5)))*sin(fract(q.y)*3.14159);
        }
        vec3 sampleStreet(vec2 q){return texture2D(street,q).rgb;}
        void main(){
          vec3 base=sampleStreet(p);
          vec3 bloom=vec3(0.);
          vec3 near=vec3(0.);
          for(int i=0;i<8;i++){
            float a=float(i)*2.39996;
            vec2 dir=vec2(cos(a),sin(a));
            vec3 tap=sampleStreet(p+dir*pixel*(2.+float(i)*1.85));
            bloom+=max(tap-.18,0.);
            if(i<4)near+=sampleStreet(p+dir*pixel*1.3);
          }
          float edge=min(1.,length(near*.25-base)*2.);
          // Keep gilded brass and vermilion warm against the blue fill light.
          float gold=smoothstep(.025,.24,base.r-base.b)*smoothstep(.025,.28,base.g);
          vec3 tone=mix(vec3(.77,1.08,1.46),vec3(1.23,1.05,.79),gold);
          vec3 col=base*tone+.048*bloom*glare;
          col+=edge*mix(vec3(.012,.12,.20),vec3(.34,.185,.026),gold);
          col+=vec3(.005,.002,.011);
          col+=motion*vec3(.18,.32,.47)*(.38*rain(.029,21.)+.35*rain(.015,13.));
          col*=1.07-.66*dot(p-.5,p-.5);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    }));
    quad.frustumCulled=false;
    return (view,time,reduce,bloom)=>{
      const {width,height}=canvas;
      target.setSize(width,height);
      params.pixel.value.set(1/width,1/height);
      params.clock.value=time;
      params.motion.value=reduce?0:1;
      params.glare.value=bloom;
      renderer.setRenderTarget(target);
      renderer.render(scene,view);
      renderer.setRenderTarget(null);
      renderer.render(quad,view);
    };
  }
  const night=previewPass?null:nightPass();
  // The street, wet reflections and attack overlay share the same triangulation.
  // Each building column sits on one level. Fade out the rise in crowded columns
  // where the original map generator put a house across the main street.
  let land=null,anchor=null;
  function makeLand(w,h,structures,region){
    const mid=h/2,homes=structures.filter(t=>!t.barrier);
    const blocked=homes.filter(t=>Math.abs(t.y-mid)<t.h/2+36);
    const rise=previewPass || !structures.length?0:[18,24,16,20,13,22][region];
    const bands=[[mid-36,mid-12,rise],[mid+18,mid+36,rise*.76]];
    const north=Math.min(mid-84,...homes.map(t=>t.y-t.h/2))-22;
    const south=Math.max(mid+84,...homes.map(t=>t.y+t.h/2))+22;
    if(north>68)bands.unshift([north-42,north,rise*1.2]);
    if(h-south>68)bands.push([south,south+42,rise*1.2]);
    const walls=structures.filter(t=>t.barrier);
    const ys=[0,...bands.flatMap(([a,b])=>[a,b]),mid-41,mid-37,h].sort((a,b)=>a-b);
    const xs=[0,w];
    for(const t of walls)xs.push(t.x-40,t.x-34,t.x+34,t.x+40);
    // Merge overlapping footprints before placing transitions. Both edges
    // of every floor must share a height, even for a skewed street layout.
    const columns=[];
    for(const t of homes.slice().sort((a,b)=>a.x-a.w/2-(b.x-b.w/2))){
      const left=t.x-t.w/2-4,right=t.x+t.w/2+4;
      const last=columns[columns.length-1];
      if(last && left<=last.right+16){
        last.right=Math.max(last.right,right);
        if(blocked.includes(t))last.gain=0;
      }else columns.push({left,right,gain:blocked.includes(t)?0:1});
    }
    const ramps=[];
    columns.forEach(({left,right,gain},i)=>{
      if(gain)return;
      const lo=Math.max(columns[i-1]?.right??0,left-54);
      const hi=Math.min(columns[i+1]?.left??w,right+54);
      xs.push(lo,left,right,hi);
      ramps.push(x=>Math.max((left-x)/(left-lo),(x-right)/(hi-right)));
    });
    const X=[...new Set(xs.filter(x=>x>=0&&x<=w))].sort((a,b)=>a-b);
    const gain=X.map(x=>Math.max(0,Math.min(1,...ramps.map(r=>r(x)))));
    function profile(y){
      let z=0;
      for(const [a,b,d] of bands)z+=d*(Number(a<mid)-Math.max(0,Math.min(1,(y-a)/(b-a))));
      return z;
    }
    const Z=ys.map(y=>X.map((x,j)=>{
      const wall=walls.some(t=>Math.abs(t.x-x)<=34);
      return gain[j]*(wall && y>=mid-37 && y<mid ? 0 : profile(y));
    }));
    const geometry=new T.PlaneGeometry(1,1,X.length-1,ys.length-1);
    const {position,uv}=geometry.attributes;
    for(let i=0;i<ys.length;i++)for(let j=0;j<X.length;j++){
      const k=i*X.length+j;
      position.setXYZ(k,X[j],Z[i][j],ys[i]);
      uv.setXY(k,X[j]/w,1-ys[i]/h);
    }
    geometry.computeVertexNormals();
    function height(x,y){
      let i=0,j=0;
      while(i<ys.length-2 && y>ys[i+1])i++;
      let hi=X.length-1;
      while(hi>j+1){
        const k=(j+hi)>>1;
        if(x>X[k])j=k;else hi=k;
      }
      const u=Math.max(0,Math.min(1,(x-X[j])/(X[j+1]-X[j])));
      const v=Math.max(0,Math.min(1,(y-ys[i])/(ys[i+1]-ys[i])));
      // PlaneGeometry splits each cell from bottom left to top right.
      const b=Z[i][j+1],c=Z[i+1][j];
      return u+v<=1 ? Z[i][j]*(1-u-v)+b*u+c*v
        : Z[i+1][j+1]*(u+v-1)+b*(1-v)+c*(1-u);
    }
    return {height,geometry,bands,region,first:structures[0],w,h};
  }
  const elevation=(x,y)=>land.height(x,y);
  const footing=(x,y)=>anchor??elevation(x,y);
  // Use the ground mesh again for the transparent canvas. Projecting the
  // original world UVs keeps aim lines, bullets and ink on the same slope.
  const overlay=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,
    uniforms:{fx:{value:null},windowRect:{value:new T.Vector4()}},
    vertexShader:`varying vec2 pos;uniform vec4 windowRect;
      void main(){
        pos=(position.xz-windowRect.xy)/windowRect.zw;
        pos.y=1.-pos.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 pos;uniform sampler2D fx;
      void main(){
        if(any(lessThan(pos,vec2(0.)))||any(greaterThan(pos,vec2(1.))))discard;
        gl_FragColor=texture2D(fx,pos);
      }`
  }));
  overlay.matrixAutoUpdate=false;
  let effectView;
  overlay.frustumCulled=false;
  const uniforms=overlay.material.uniforms;
  const textures=new WeakMap();
  function composite(cv){
    // WebGL2 allocates immutable storage. A resized canvas needs a new texture.
    let entry=textures.get(cv);
    if(!entry || entry.width!==cv.width || entry.height!==cv.height){
      entry?.texture.dispose();
      const texture=new T.CanvasTexture(cv);
      texture.generateMipmaps=false;
      texture.minFilter=T.LinearFilter;
      entry={texture,width:cv.width,height:cv.height};
      textures.set(cv,entry);
    }
    uniforms.fx.value=entry.texture;
    uniforms.fx.value.needsUpdate=true;
    renderer.autoClear=false;
    renderer.render(overlay,effectView);
    renderer.autoClear=true;
  }
  const lamp = new T.PointLight(0x29eaff,1250,65);
  root.add(lamp);
  const dummy = new T.Object3D(), color = new T.Color(), meshes = [];
  function batch(geo,limit,material=new T.MeshLambertMaterial()){
    const mesh = new T.InstancedMesh(geo,material,limit);
    mesh.count=0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    mesh.castShadow=mesh.receiveShadow=!!material.isMeshLambertMaterial;
    meshes.push(mesh);
    root.add(mesh);
    return (x,y,z,w,d,h,tint,a=0,tilt=0)=>{
      if(mesh.count>=limit)return;
      dummy.position.set(x,z+footing(x,y),y);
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
  const shell=batch(new T.SphereGeometry(.5,10,7),320);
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
  // Cloud scrolls, bronze key borders and octagonal drain covers.
  for(let row=0;row<6;row++)for(let col=0;col<4;col++){
    g.save();
    g.translate(96+192*col,64+128*row);
    g.lineWidth=2;
    g.strokeStyle='#433629';
    for(const a of [-1,1])for(const b of [-1,1]){
      g.save();g.scale(a,b);g.beginPath();
      g.moveTo(46,54);g.lineTo(70,54);g.lineTo(70,38);g.lineTo(85,38);
      g.lineTo(85,48);g.lineTo(77,48);g.lineTo(77,54);g.lineTo(89,54);
      g.stroke();g.restore();
    }
    if((row+col*2)%4===0){
      g.fillStyle='#0c1626';g.strokeStyle='#303e50';g.lineWidth=4;
      g.beginPath();
      for(let i=0;i<8;i++){
        const a=(i+.5)*Math.PI/4;
        g.lineTo(42*Math.cos(a),42*Math.sin(a));
      }
      g.closePath();g.fill();g.stroke();
      for(let i=0;i<8;i++){
        g.rotate(Math.PI/4);g.fillStyle=i%2?'#493936':'#264152';
        g.fillRect(16,-5,17,3);g.fillRect(16,2,17,3);
      }
      g.strokeRect(-8,-8,16,16);
    }else if((row+col)%2){
      g.strokeStyle='#304256';g.lineWidth=3;
      g.beginPath();g.moveTo(-65,8);g.lineTo(-20,8);
      g.bezierCurveTo(-45,-3,-19,-26,-6,-14);
      g.bezierCurveTo(8,-38,43,-12,22,0);
      g.bezierCurveTo(7,7,0,-13,16,-9);
      g.moveTo(-50,18);g.lineTo(39,18);
      g.bezierCurveTo(66,17,51,-17,35,3);
      g.lineTo(9,9);g.stroke();
    }
    g.restore();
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
    uniforms:{clock:{value:0},avenue:{value:0},paper:{value:new T.Color()},strip:{value:new T.Color()}},
    vertexShader:`varying vec2 ground;
      void main(){ground=(modelMatrix*vec4(position,1.)).xz;ground.y*=.52;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 ground;uniform float clock,avenue;uniform vec3 paper,strip;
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
        vec3 col=strip;
        float strength=exp(-abs(y+28.)*.022);
        vec3 neon=(col*streak*.68+paper*edge*1.16)*strength;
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
  const girder=batch(cube,900,overhead(new T.MeshLambertMaterial()));
  const beacon=batch(cube,420,overhead(new T.MeshBasicMaterial()));
  const post=batch(drum,48,overhead(new T.MeshLambertMaterial()));
  function maskActors(view,P,mobs,y,VH){
    viewport.set(canvas.width,canvas.height);
    view.updateMatrixWorld();
    ink.clearRect(0,0,mask.width,mask.height);
    function cover(o){
      if(o.y<y-120 || o.y>y+55 || o.dead)return;
      const radius=o===P?19:o.r*1.5+7;
      const height=o===P?11:o.type==='drone'?13:o.r;
      point.set(o.x,height+elevation(o.x,o.y),o.y).applyMatrix4(root.matrix).project(view);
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
  // Mounted on existing barrier posts, with the same local occlusion mask.
  function hangingSign(name,tint){
    const panel=document.createElement('canvas');
    panel.width=96;panel.height=288;
    const g=panel.getContext('2d');
    g.fillStyle='#08132b';g.fillRect(0,0,96,288);
    g.fillStyle=g.strokeStyle=g.shadowColor=tint;g.shadowBlur=8;
    g.lineWidth=5;g.strokeRect(4,4,88,280);
    g.textAlign='center';g.font='bold 75px serif';
    g.fillText(name[0],48,102);g.fillText(name[1],48,188);
    for(let i=0;i<5;i++)g.fillRect(21,211+i*12,54,5);
    const map=new T.CanvasTexture(panel);
    map.colorSpace=T.SRGBColorSpace;
    return batch(new T.PlaneGeometry(),24,overhead(new T.MeshBasicMaterial({map})));
  }
  const shopSigns=previewPass?[]:['夜市','茶楼','当铺','酒肆','药坊','镖局'].map((name,i)=>
    hangingSign(name,i%2?'#ff4caa':'#64efff'));
  const ripple=batch(new T.RingGeometry(.44,.5,18).rotateX(-Math.PI/2),140,
    new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending}));
  function streetRain(cx,cy,w,h,time){
    // A stable grid in world coordinates avoids sliding ripples when the camera moves.
    for(let v=Math.floor((cy-h/2)/32);v<=(cy+h/2)/32;v++){
      for(let u=Math.floor((cx-w/2)/32);u<=(cx+w/2)/32;u++){
        const seed=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0;
        const age=(time*(1.15+(seed%13)*.054)+(seed%97)/97)%1;
        if(age>.63)continue;
        const x=u*32+((seed>>>12)%31),y=v*32+((seed>>>7)%31);
        const r=1+age*14;
        ripple(x,y,.18,r,r*.55,1,0x79cce9);
      }
    }
  }
  const signs=[],streetSigns=[];
  function makeSign(text,seal,tint){
    const c=document.createElement('canvas');
    c.width=768;c.height=160;
    const g=c.getContext('2d');
    g.fillStyle='#100e22';g.fillRect(0,0,768,160);
    g.strokeStyle='#e3a756';g.lineWidth=5;
    g.strokeRect(5,5,758,150);
    for(const side of [0,1]){
      g.save();g.translate(side*768,0);g.scale(side?-1:1,1);
      for(const y of [20,92]){
        g.strokeRect(20,y,48,48);g.strokeRect(33,y+13,22,22);
        g.fillStyle=tint;g.fillRect(40,y+20,8,8);
      }
      g.restore();
    }
    g.textAlign='center';g.textBaseline='middle';
    g.shadowColor=tint;g.shadowBlur=17;
    g.fillStyle=tint;g.font='900 114px "Songti SC","Noto Serif CJK SC",serif';
    Array.from(text).forEach((ch,i)=>g.fillText(ch,149+128*i,85));
    g.shadowBlur=0;g.fillStyle='#e43435';g.fillRect(612,46,69,69);
    g.fillStyle='#fff2bb';g.font='bold 51px serif';g.fillText(seal,646,84);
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
  makeSign('玄铁回收','铁','#ffc86e');
  makeSign('霓虹废市','夜','#68fff0');
  makeSign('机巧工坊','造','#ff9d72');
  function billboard(x,y,z,w,i,group=signs){
    const m=group[i%group.length];
    dummy.position.set(x,z+footing(x,y),y);
    dummy.scale.set(w,w/4.8,1);dummy.rotation.set(0,0,0);
    dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix);
  }
  makeSign('赤焰铸坊','炉','#ffba57');
  makeSign('寒玉冰窖','霜','#89faff');
  makeSign('青木药圃','春','#98ffbe');
  makeSign('龙门鱼市','潮','#a8efff');
  makeSign('云锦绣楼','织','#ff96d4');
  const panels=signs.concat(streetSigns);
  let district=0;
  // Glazed tiles share a curved roof profile. The ends sweep up independently
  // of the pitch so the silhouette holds at both camera elevations.
  function roofSurface(trim){
    const geo=new T.PlaneGeometry(1,1,96,trim?1:20);
    const vertices=geo.attributes.position,colors=[];
    for(let i=0;i<vertices.count;i++){
      const u=vertices.getX(i)*2,v=vertices.getY(i)*2;
      const edge=Math.abs(u)**7;
      const crest=(1-Math.abs(v))**2;
      const z=trim?v*.055:crest*.87+.045*Math.cos(u*24*Math.PI);
      vertices.setXYZ(i,u*(.5-.062*crest*(trim?0:1)),z+edge*1.08,trim?.5:v*.5);
      const value=trim?1:(.72+.27*Math.cos(u*24*Math.PI))*(i%97===0?.6:1);
      colors.push(value,value,value);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    return geo;
  }
  const tiles=roofSurface(false),lip=roofSurface(true);
  const tileMat=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const edgeMat=()=>new T.MeshBasicMaterial({side:T.DoubleSide});
  const tiled=batch(tiles,48,tileMat()),edging=batch(lip,48,edgeMat());
  const gateRoof=batch(tiles,24,overhead(tileMat())),gateEdge=batch(lip,24,overhead(edgeMat()));
  const silk=batch(new T.SphereGeometry(.5,16,10),128,overhead(new T.MeshBasicMaterial()));
  const brass=0xeeab50,lacquer=0x972636;
  const districts=[
    {lamp:0xff3341,trim:0x47fce1,tile:0x286883},
    {lamp:0xff5d18,trim:0xffc452,tile:0x924331},
    {lamp:0x41e9ff,trim:0xb6f7ff,tile:0x4561b7},
    {lamp:0xf9ac39,trim:0x62ffc6,tile:0x297760},
    {lamp:0xff5432,trim:0x54c6ff,tile:0x2958a6},
    {lamp:0xff58a3,trim:0xffbe62,tile:0x914587}
  ];
  function eaves(x,y,z,w,depth,rise,gate){
    const style=districts[district];
    (gate?gateRoof:tiled)(x,y,z,w,depth,rise,style.tile);
    (gate?gateEdge:edging)(x,y+.1,z,w,depth,rise,style.trim);
    const beam=gate?girder:box;
    beam(x,y,z+rise,w*.89,1.8,1.7,brass);
    beam(x,y,z-1,w*.84,depth*.64,2,lacquer);
    for(const side of [-1,1]){
      beam(x+side*w*.44,y,z+rise+1,2,2,3,brass);
      beam(x+side*w*.34,y,z-2,w*.12,depth*.76,2.4,brass);
    }
  }
  function lantern(x,y,z,time){
    const hue=districts[district].lamp;
    const drift=Math.sin(time*1.7+x)*.8;
    girder(x,y,z+8,.65,.65,8,brass);
    x+=drift;
    silk(x,y,z,9,6,11,hue);
    for(const side of [-1,1]){
      post(x,y,z+side*5,5,5,1.6,brass);
      beacon(x,y+2.6,z+side*3,6,.55,.6,0xffcd73);
    }
    beacon(x,y+3,z,1.4,.55,7,0xffedb3);
    beacon(x+drift,y,z-8,1,1,5,hue);
    glow(x,y+1,z,26,20,1,hue);
    glow(x,y+3,.7,28,29,1,hue);
  }
  // Thin, luminous jade band around the runner's split bamboo hat.
  const hat=batch(new T.CylinderGeometry(.07,.5,1,24),96);
  const bamboo=new T.CylinderGeometry(.11,.5,1,32,1,false);
  const hue=[];
  for(let i=0;i<bamboo.attributes.position.count;i++){
    const rib=i%33%4===0;
    hue.push(...(rib?[.65,.32,.07]:[.028,.095,.12]));
  }
  bamboo.setAttribute('color',new T.Float32BufferAttribute(hue,3));
  const runnerHat=batch(bamboo,1,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));
  const jade=batch(new T.TorusGeometry(.47,.026,5,32).rotateX(-Math.PI/2),64,new T.MeshBasicMaterial());
  function viaduct(cx,cy,VW,VH,structures,h,P,mobs,time,view){
    const y=h/2-42;
    if(Math.abs(y-cy)>VH/2+90)return;
    maskActors(view,P,mobs,y,VH);
    for(const base of structures){
      if(!base.barrier)continue;
      const {x,w,h:depth}=base;
      if(Math.abs(x-cx)>VW/2+70)continue;
      // Anchor the gate on the upper street. Its solid base contains the
      // vertical drop, leaving both adjacent stairways clear.
      anchor=elevation(x,y);
      const fall=anchor-elevation(x,y+6);
      if(fall>1){
        box(x,y+2,-fall/2,70,6,fall,0x142533);
        for(let k=-3;k<=3;k++){
          const u=x+k*10;
          box(u,y+5,-fall/2,9.6,1,fall-.6,k%2?0x263546:0x344358);
          for(const z of [-fall+2,-3])box(u,y+5.6,z,9.8,.8,1,0x785133);
          if(k%3===0){
            box(u,y+5.7,-fall/2,4,2,fall,0x152334);
            light(u,y+6.8,-fall/2,1,1,fall*.58,districts[district].trim);
          }else for(let b=0;b<3;b++)box(u,y+5.6,-fall/2-2+b*2,6,.6,.9,dark);
        }
        light(x,y+6,-fall+.4,64,.6,.52,districts[district].trim);
      }
      box(x,y,3,w,depth,6,dark);
      box(x,y,7,w,depth-1,2,steel);
      for(let j=5;j<w;j+=8){
        light(x-w/2+j,y,8.2,4,depth-3,.6,amber,.32);
        light(x-w/2+j,y+depth/2,4,4,.6,3,amber);
      }
      for(const side of [-1,1]){
        const edge=x+side*(w/2-3);
        girder(edge,y,15,5,depth,22,lacquer);
        beacon(edge,y+depth/2,14,2,1,12,0xff6845);
        for(const k of [-1,1])light(x+side*(w/2+18)+k*2,y,.6,1.3,6,.4,0x6dffb5,-k*.76);
      }
      const i=x/120,style=districts[district];
      if(!previewPass){
        // The ropes and lanterns stay on the solid shopfronts, never across
        // an open stairway or in front of a combatant.
        for(let j=-3;j<=3;j++){
          const offset=j*10;
          const high=11+.003*offset*offset;
          girder(x+offset,y+7,high,10.5,.55,.5,0x331624,0,0);
          if(!(j%2))lantern(x+offset,y+7,high-2.8,time);
        }
      }
      if(!previewPass){
        const side=i%2?-1:1,signX=x+side*34;
        const name=(i+district)%shopSigns.length;
        const color=name%2?0xff289c:0x23caff;
        girder(signX,y+7,30,11,3,35,dark);
        shopSigns[name](signX,y+9,30,10,1,34,0xffffff);
        glow(signX,y+9,1,53,47,1,color);
        beacon(signX,y+9,12,9,1,.8,color);
      }
      girder(x,y,19,78,6,14,0x29172a);
      girder(x,y,12,80,7,2,lacquer);
      beacon(x,y+4,11,78,.7,.9,style.trim);
      glow(x,y+6,.8,124,41,1,style.lamp);
      billboard(x,y+4.2,19,58,district?district+2:i%2?1:0,streetSigns);
      eaves(x,y,27,98,13,10,true);
      if(!previewPass){
        // Timber upper galleries use the same player cutaway mask as the gate.
        for(let level=0;level<1+i%2;level++){
          const z=39+level*17,span=64-level*13;
          girder(x,y,z,span,9,13,0x311828);
          for(let b=-3;b<=3;b++){
            const u=x+b*(span/8);
            beacon(u,y+4.7,z,span/10,.6,7,b%2?0xffbe6e:0xf77a3a);
            girder(u,y+5.1,z,.65,.6,9,lacquer);
          }
          girder(x,y+5.2,z,span,.5,.6,brass);
          eaves(x,y,z+6,span+18,15,6,true);
        }
      }
      for(let j=-11;j<=11;j++){
        const u=j*4,lift=Math.pow(Math.abs(u/49),7)*10.8;
        girder(x+u,y+5.5,26+lift,2.7,2.4,2.4,0x203857);
        beacon(x+u,y+6.8,26+lift,.95,.6,.95,brass);
      }
      for(const side of [-1,1]){
        girder(x+side*31,y+3,19,2,2,14,brass);
        for(let tier=0;tier<3;tier++){
          girder(x+side*34,y,23+tier*1.6,5+tier*4,9+tier,1.5,tier===1?brass:lacquer);
        }
        for(let j=0;j<4;j++)girder(x+side*32,y+4.7,14+j*2,4,1,1,brass);
        lantern(x+side*39,y+6,18,time);
      }
      anchor=null;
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
      box(v.x,v.y,height/2,v.w,v.h,height,open?0x763134:steel);
      if(open){
        const horizontal=v.w>v.h,length=horizontal?v.w:v.h;
        for(let j=5;j<length;j+=22){
          const u=j-length/2;
          box(v.x+(horizontal?u:0),v.y+(horizontal?0:u),height/2,8,8,height+2,lacquer);
          box(v.x+(horizontal?u:0),v.y+(horizontal?0:u),height+1.8,9,9,1.5,brass);
        }
      }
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
    billboard(x,front+3,13,68,district?district+2:index%3);
    for(const side of [-1,1]){
      for(const offset of [45,88]){
        const u=x+side*offset;
        box(u,front+2,11,4,5,22,lacquer);
        box(u,front+2,20,11,7,3,brass);
        lantern(u,front+6,13,time);
      }
    }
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
    for(const side of [-1,1]){
      const v=y+side*(h/2-(side<0?25:10));
      eaves(x,v,27,w+7,side<0?21:27,side<0?10:16,false);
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
    const wood=used?0x38303b:0x9b3d29,metal=used?steel:brass;
    shade(x+2,y+2,.5,44,30,1,0);
    if(!used)glow(x,y,.6,64,50,1,c);
    if(p.type===2){
      // A courier cart with a ribbed silk canopy and brass wheel hubs.
      box(x,y,5,33,14,5,wood);
      box(x+10,y,10,10,12,8,metal);
      box(x+11,y,13,9,11,4,dark);
      light(x+15,y,12,1,10,2,c);
      for(const s of [-1,1]){
        for(const v of [-1,1]){
          cyl(x+s*10,y+v*8,5,10,10,3,dark,0,Math.PI/2);
          cyl(x+s*10,y+v*9,5,6,6,2,metal,0,Math.PI/2);
        }
        box(x-5,y+s*7,9,21,2,4,wood);
        light(x-5,y+s*8,9,21,.6,1,c);
      }
      if(!used){
        for(let j=-3;j<=3;j++){
          const a=j*.45;
          box(x-5,y+Math.sin(a)*7,10+Math.cos(a)*7,22,3.6,1.4,0x802346,0,a);
          for(const off of [-14,-5,4])box(x+off,y+Math.sin(a)*8,10+Math.cos(a)*8,1,3.8,1,metal,0,a);
        }
        light(x-5,y+8,10,5,1,5,c);
      }
    }else if(p.type===1){
      // A dismantled clockwork shrine, with a jade dial in the front.
      box(x,y,3,20,14,5,dark);
      box(x,y,10,15,11,13,wood);
      for(const s of [-1,1])cyl(x+s*8,y,11,3,3,15,metal);
      box(x,y,17,21,13,2,metal);
      hat(x,y,20,28,18,6,used?steel:0x26617b);
      cyl(x,y,24,3,3,3,metal);
      cyl(x,y+6,11,12,12,2,dark,0,Math.PI/2);
      emitter(x,y+7,11,10,10,1,c,0,Math.PI/2);
      box(x,y+8,11,4,1,4,dark);
    }else if(p.type===0){
      // A salvage basket full of bronze fittings.
      cyl(x,y,4,27,16,8,wood);
      for(const z of [2,7])emitter(x,y,z,28,17,1.4,z===7?c:metal);
      cyl(x,y,8,24,14,1,dark);
      for(let j=-3;j<=3;j++){
        box(x+j*3,y+7-j*j*.34,4,1,1,7,metal);
        if(!used)cyl(x+j*3,y+j%2*2,11+Math.abs(j%3),4,4,8,j%2?steel:metal,j*.5,j*.27);
      }
      if(!used)cash(x+4,y+1,14,11,11,2,brass,.25,-.55);
    }else{
      box(x,y,4,20,14,8,used?dark:0x611f28);
      for(const s of [-1,1]){
        box(x+s*9,y,4,2,15,8,metal);
        box(x,y+s*7,1,20,1,1,metal);
      }
      box(x,y,8,18,12,1,dark);
      if(!used){
        box(x,y,10,20,15,4,0x8b2136);
        box(x,y,12,8,8,1,brass,Math.PI/4);
        light(x,y,13,6,6,.6,c,Math.PI/4);
        box(x,y,13.5,2,2,1,dark);
        box(x,y+7.5,7,4,2,5,brass);
        light(x,y+8.6,7,2,.5,2,c);
        for(const s of [-1,1])light(x+s*6.6,y,12,2,15,1,c);
      }
      light(x,y+7,6,20,1,2,c);
    }
  }
  const gem=batch(new T.OctahedronGeometry(.5),1400);
  const emitter=batch(drum,1000,new T.MeshBasicMaterial());
  const bolt=batch(new T.OctahedronGeometry(.5),2000,new T.MeshBasicMaterial());
  // Real cutouts keep the paving visible through the spinning coins.
  const coin=new T.Shape(),hole=new T.Path();
  coin.absarc(0,0,.5,0,Math.PI*2,false);
  hole.moveTo(-.17,-.17);hole.lineTo(-.17,.17);hole.lineTo(.17,.17);hole.lineTo(.17,-.17);hole.closePath();
  coin.holes.push(hole);
  const cash=batch(new T.ExtrudeGeometry(coin,{depth:1,bevelEnabled:false,curveSegments:8})
    .translate(0,0,-.5).rotateX(-Math.PI/2),800,new T.MeshBasicMaterial());
  const porcelain=batch(new T.SphereGeometry(.5,10,7),400);
  const jadeRing=batch(new T.TorusGeometry(.44,.065,5,14).rotateX(-Math.PI/2),1000,new T.MeshBasicMaterial());
  function gourd(x,y,z,tint){
    porcelain(x,y,z+4,9,7,9,tint);
    porcelain(x,y,z+10,6,5,6,tint);
    emitter(x,y,z+7,5,5,1.4,brass);
    cyl(x,y,z+13,3,3,2,0x814227);
    light(x+3,y+2,z+6,1,1,5,0xff4048,.4,.55);
  }
  function provisions({k,x,y},tint){
    glow(x,y,5,24,21,1,tint);
    if(k==='food'){
      cyl(x,y,7,14,12,5,0xbc7128);
      jadeRing(x,y,10,14,12,14,brass);
      for(const s of [-1,1])porcelain(x+s*3,y,11,6,6,6,0xfff3d8);
      porcelain(x,y+2,12,6,6,6,0xfff3d8);
    }else if(k==='can'){
      porcelain(x,y,10,11,10,11,tint);
      cyl(x,y,15,8,8,2,lacquer);
      emitter(x,y,16,7,7,1,brass);
      box(x,y+5,11,5,1,5,0xff462f);
    }else if(k==='bar'){
      // Two rice cakes wrapped in bamboo leaves and tied with silk.
      for(const s of [-1,1]){
        box(x+s*3,y,8,5,10,5,0x3d9758);
        light(x+s*3,y+5,8,4,1,4,tint);
      }
      box(x,y,8,11,2,6,brass);
      light(x,y,11,2,10,1,tint);
    }else if(k==='electro'){
      cyl(x,y,11,7,7,13,0x337a48);
      for(const z of [6,12,17])emitter(x,y,z,8,8,1,tint);
      cyl(x,y,18,5,5,2,brass);
    }else if(k==='pure'){
      porcelain(x,y,10,10,8,10,tint);
      cyl(x,y,16,4,4,6,tint);
      for(const z of [8,12,18])emitter(x,y,z,z===18?6:10,z===18?6:8,1,0x3166ed);
      cyl(x,y,20,4,4,2,brass);
    }else gourd(x,y,5,tint);
  }
  const seals=new Map();
  function talisman(x,y,z,buff){
    if(!seals.has(buff.seal)){
      const c=document.createElement('canvas');
      c.width=96;c.height=128;
      const g=c.getContext('2d');
      g.fillStyle='#180e1d';g.fillRect(0,0,96,128);
      g.strokeStyle=buff.c;g.lineWidth=6;g.strokeRect(3,3,90,122);
      g.fillStyle=buff.c;g.textAlign='center';g.textBaseline='middle';
      g.font='900 78px "Songti SC","Noto Serif CJK SC",serif';
      g.fillText(buff.seal,48,68,78);
      for(const y of [11,110])g.fillRect(29,y,38,6);
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;
      seals.set(buff.seal,batch(new T.PlaneGeometry().rotateX(-Math.PI/2),96,new T.MeshBasicMaterial({map})));
    }
    const face=seals.get(buff.seal);
    glow(x,y,1,29,26,1,buff.c);
    box(x,y,z,13,12,2,brass,0,.5);
    face(x,y+.8,z+1.5,12,11,1,0xffffff,0,.5);
    for(const s of [-1,1])box(x,y+s*5.5,z-s*3,15,1,1.5,brass);
    light(x,y+6,z-5,1.4,1,4,0xff4433);
  }
  function drop(d,time,buff,part){
    const {x,y,kind}=d,phase=time*2.6+(d.t||0);
    const z=7+Math.sin(phase)*1.25;
    if(buff){
      talisman(x,y,z,buff);
    }else if(kind==='coin'){
      const size=d.v>2?10:7;
      cash(x,y,z,size,size,1.4,0xffbd38,phase,-.3);
      if(d.v>2)jadeRing(x,y,z,11,11,11,0xffef86,phase,-.3);
    }else if(kind==='hp'){
      gourd(x,y,z-5,0xed2951);
      light(x,y+4,z,6,1,1.5,0xffffff);
      light(x,y+4,z,1.5,1,6,0xffffff);
      glow(x,y,1,21,19,1,0xff2858);
    }else if(part){
      // A jade pendant in a brass mount, with the salvage type set into its face.
      const c=part.c,a=.25*Math.sin(phase);
      light(x,y+4,z-3,1.5,2,5,0xdf2847);
      if(d.pk==='winch'||d.pk==='optic'||d.pk==='servo'){
        jadeRing(x,y,z,11,10,11,c,a,-.35);
        if(d.pk!=='optic')for(let j=0;j<3;j++)box(x,y,z,2,12,2,brass,a+j*Math.PI/3);
        if(d.pk!=='winch')porcelain(x,y,z+1,6,6,6,c);
      }else if(d.pk==='spore'||d.pk==='core'){
        for(const s of [-1,1])gem(x+3*s,y,z,5,6,8,c,a+s*.4);
        gem(x,y+1,z+2,7,7,10,c,a);
        jadeRing(x,y,z-2,11,10,11,brass);
      }else{
        box(x,y,z,9,9,3,brass,a+Math.PI/4);
        light(x,y,z+2,7,7,1,c,a+Math.PI/4);
        if(d.pk==='plate')box(x,y,z+3,4,4,1,dark,a+Math.PI/4);
        else for(const s of [-1,1])box(x+s*1.5,y,z+3,1,5,1,dark,a);
      }
    }else{
      jadeRing(x,y,z,6,5,6,0x82ff53,phase,-.3);
      bolt(x,y,z+1,2,2,4,0xe6ffa3,phase);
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
  // Bake the small pieces of each carved ornament into one instanced mesh.
  // All sculpt coordinates use +Y up, +Z toward the front of the face.
  function carving(build,limit=16){
    const positions=[],normals=[],colors=[];
    const matrix=new T.Matrix4(),normal=new T.Matrix3(),v=new T.Vector3(),tint=new T.Color();
    function add(geo,c,x,y,z,w=1,h=1,d=1,roll=0,yaw=0,pitch=0){
      matrix.makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
      matrix.scale(v.set(w,h,d));matrix.setPosition(x,y,z);
      normal.getNormalMatrix(matrix);tint.set(c);
      const attrs=geo.attributes,idx=geo.index;
      for(let i=0;i<(idx?idx.count:attrs.position.count);i++){
        const k=idx?idx.getX(i):i;
        v.fromBufferAttribute(attrs.position,k).applyMatrix4(matrix);
        positions.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attrs.normal,k).applyNormalMatrix(normal);
        normals.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b);
      }
    }
    // Swept horns, scrollwork and whiskers have tapered tips.
    function curve(c,points,r,end=r){
      const spline=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      const count=points.length*3,tube=new T.TubeGeometry(spline,count,r,7,false);
      const pos=tube.attributes.position;
      for(let j=0;j<=count;j++){
        const mid=spline.getPointAt(j/count);
        for(let k=0;k<=7;k++){
          const i=j*8+k;
          v.fromBufferAttribute(pos,i).lerp(mid,(1-end/r)*j/count);
          pos.setXYZ(i,v.x,v.y,v.z);
        }
      }
      tube.computeVertexNormals();
      add(tube,c,0,0,0);
    }
    const ball=new T.SphereGeometry(.5,12,8);
    const ring=new T.TorusGeometry(.44,.06,6,20);
    build(add,curve,ball,ring);
    const geometry=new T.BufferGeometry();
    for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(data,3));
    return batch(geometry,limit,new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x514738}));
  }
  const gilt=0xffbc50,bronze=0x9f501e,obsidian=0x11152b,red=0xc72235,ivory=0xffedba;
  const lion=carving((add,curve,ball,ring)=>{
    add(ball,obsidian,0,0,0,29,24,16);
    add(ball,red,0,2,2,26,21,14);
    add(ball,obsidian,0,-7,7,16,10,7);
    add(ball,0x83102a,0,-8,10,11,5,2);
    curve(gilt,[[-7,-7,9],[-5,-11,9],[0,-12,10],[5,-11,9],[7,-7,9]],.95);
    for(const s of [-1,1]){
      const stroke=(col,pts,r,end)=>curve(col,pts.map(([x,y,z])=>[x*s,y,z]),r,end);
      // Two curved antlers and their secondary tines.
      stroke(bronze,[[8,8,0],[13,12,-1],[16,16,-3],[15,22,-4]],3.4,.12);
      stroke(gilt,[[8,8,2],[13,12,1],[16,16,-1],[15,22,-4]],1.7,.08);
      stroke(gilt,[[13,12,0],[18,13,-1],[21,16,-2]],1.65,.1);
      for(let j=0;j<4;j++){
        const y=6-4.3*j;
        stroke(j%2?0x872032:red,[[10,y,2],[15,y,1],[19-j,y+3,0],[19-j,y+5,-1]],3.5,.1);
        stroke(gilt,[[10,y-1,4],[15,y-1,3],[18-j,y+2,1]],.75,.08);
      }
      add(ball,obsidian,s*6,1.5,8,13,10,5,s*.2);
      add(ring,gilt,s*6,1.5,10,10.5,9.5,10,s*.2);
      add(ball,ivory,s*6,1.5,10.5,7,6,2);
      add(ball,obsidian,s*5.5,1.5,11.5,4.5,5,1.5);
      add(ball,0xffffff,s*5.5-.65,2.5,12.3,1.25,1.25,.5);
      // Folded eyebrows, scroll-shaped cheek plates and curved tusks.
      stroke(red,[[1,4,12],[6,7,11],[11,8,8],[14,12,5]],2.6,.15);
      stroke(gilt,[[1,3.9,14],[6,6,13],[11,7.8,10],[14,12,5]],.85,.12);
      stroke(ivory,[[8,-4,10],[8,-8,12],[7,-12,14]],1.75,.08);
      stroke(gilt,[[3,-4,12],[9,-3,10],[13,-5,7],[12,-8,7],[10,-7,8]],1.2,.32);
      stroke(ivory,[[4,-5,12],[11,-5,11],[16,-2,8],[20,-3,4]],.38,.05);
      add(ball,gilt,s*3,-3.2,10,8,5,5);
      add(ball,obsidian,s*2.4,-3,12.4,3,2,1,s*.5);
      for(let j=0;j<3;j++)add(ball,ivory,s*(1+j*1.95),-6,11,1.7,2,1.4);
      add(ring,gilt,s*14,-8,4,4.7,5.7,5);
      stroke(red,[[14,-10,4],[15,-13,3],[15,-17,1]],1.6,.75);
    }
    add(ring,gilt,0,-6.4,14,5,5,5);
    add(ball,obsidian,0,9,7,9,10,4);
    add(ring,gilt,0,9,9,8,9,9);
    add(ball,0x36ddd6,0,9,9.6,4,5,2);
  });
  const pauldron=carving((add,curve,ball,ring)=>{
    for(let j=0;j<3;j++){
      add(ball,j===0?0x35455e:obsidian,0,-j*1.15,0,6.4-j*.55,3.3,6-j*.35);
      curve(gilt,[[-2.5+j*.3,-j*1.15,1],[0,-j*1.15-.5,3-j*.15],[2.5-j*.3,-j*1.15,1]],.21);
    }
    add(ring,gilt,0,0,2.9,2.5,2.5,2.5);
    add(ball,red,0,0,3,1.8,1.8,.7);
  },8);
  // A low-poly bronze crest shared by the smaller sentries.
  const crest=carving(add=>{
    const fin=new T.ConeGeometry(.5,1,5);
    add(drum,obsidian,0,0,0,1.45,.42,1.4);
    add(drum,gilt,0,.17,0,1.26,.13,1.25);
    add(drum,obsidian,0,.25,0,1.08,.14,1.08);
    for(const s of [-1,1]){
      add(fin,brass,s*.56,.4,-.22,.38,.74,.42,-s*.48,0,-.42);
      add(cube,ivory,s*.36,.1,.58,.64,.15,.2,s*.32);
    }
  },420);
  const helmet=carving((add,curve,ball,ring)=>{
    add(ball,obsidian,0,0,0,10,9,9);
    add(ball,0x222f43,0,0,1,10.4,6.5,8.3);
    for(const s of [-1,1]){
      add(ball,bronze,s*4.7,0,.2,2.1,4.7,4.6);
      add(ball,gilt,s*5.2,.1,.3,1.6,3.4,3.4);
      curve(ivory,[[s*4.7,2,2],[s*4.1,-.9,3.5],[s*2.1,-2.6,4.1],[0,-3.1,4.6]],.96,.35);
      curve(gilt,[[s*4.6,2.1,2.5],[s*3.6,1.6,4.7],[0,.8,5.5]],.45,.16);
      for(let j=0;j<3;j++)add(cube,bronze,s*(.6+j*.6),-2+j*.18,5,.28,1,.5,s*.28);
    }
  },1);
  // A continuous cloth strip with a separate gold hem. The free end lags the collar.
  function scarfStrip(){
    const geo=new T.PlaneGeometry(1,1,4,18),pos=geo.attributes.position;
    const rgb=[];
    for(let i=0;i<pos.count;i++){
      const f=i%5;
      rgb.push(...(f===0||f===4?[1,.46,.04]:f===2?[.54,.006,.026]:[1,.025,.046]));
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    const scarf=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    scarf.frustumCulled=false;root.add(scarf);
    return (x,y,z,a,time,speed)=>{
      scarf.position.set(x,z+footing(x,y),y);scarf.rotation.y=a;
      for(let j=0;j<=18;j++){
        const f=j/18,t=time*5.8-f*5;
        for(let k=0;k<5;k++){
          const u=(k-2)*.5;
          pos.setXYZ(j*5+k,-3-5*f+Math.sin(t)*2.8*f+u*(2-f),
            .9-5*f+2.1*f*Math.cos(t)+u*Math.sin(t)*1.35,
            -2-(15+speed*4)*f+u*f*.8+f*f*Math.abs(u)*-2);
        }
      }
      pos.needsUpdate=true;
    };
  }
  const scarf=scarfStrip();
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
        const lift=Math.max(0,-s*step*.6);
        part(2.65*s,s*step+1,1.1+lift,4.2,6.1,2.1,obsidian,cyl);
        part(2.65*s,s*step+1.6,2.3+lift,4.3,5.7,3.1,steel,shell);
        part(2.65*s,s*step,4.5+lift,3.5,4,5,obsidian,cyl);
        part(2.65*s,s*step+1.7,4.6+lift,3,2,3,armor,shell);
        part(2.65*s,s*step+3.8,2.2+lift,2.5,.7,.55,cyan,light);
        part(2.65*s,s*step+.8,1.8+lift,4.3,5.8,.55,bronze,cyl);
      }
      part(0,0,10+z,9,7,10,0x13233d,cyl);
      part(0,0,8+z,10,8,2,dark);
      part(0,1,14+z,12,9,3,red,cyl);
      part(0,1,14.4+z,12.5,9.5,6,0xf43242,jade);
      scarf(x,y,14+z,a,time,Math.min(1,Math.hypot(P.vx||0,P.vy||0)/80));
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          part(s*(3.1+j*.36),-.6,9.4+z-j*1.3,3.6,7,1.5,0x17273d);
          part(s*(3.1+j*.36),2.9,9+z-j*1.3,3.7,.5,.52,gilt);
        }

      }
      for(const side of [-1,1]){
        part(side*5.9,1.7,13.7+z,4.5,4,.55,brass,cyl);
        part(side*5.9,1.7,14+z,3,3,.55,lacquer,cyl);
        part(side*5.9,1.7,14.4+z,1.5,1.5,.5,0xffca5a,light);
      }
      part(0,3.9,9+z,3.2,1.2,2.8,gilt);
      part(0,4.6,9+z,1.5,.5,1.6,cyan,light);
      // Tip the brim away from the camera to leave the luminous visor exposed.
      const hx=x-si*.65, hy=y-co*.6-1;
      runnerHat(hx,hy,24+z,17,11,5,0xffffff,0,-.24);
      jade(hx,hy+.5,21.6+z,17,11,17,0x55ffe2,0,-.24);
      jade(hx,hy-.3,25+z,6.6,4.6,6.6,brass,0,-.24);
      jade(hx,hy+.4,22.5+z,14.6,9.3,14.6,brass,0,-.24);
      cyl(hx,hy-.6,26.5+z,4,3,1.4,brass);
      emitter(hx,hy-.6,27.3+z,2,1.5,.5,cyan);
      part(0,-5,11+z,9,5,10,dark);
      part(0,-7,11+z,7,2,8,lacquer);
      for(const s of [-1,1])part(3*s,-7.5,11+z,1,1.7,9,brass);
      part(0,-8,12+z,4,.6,2,amber,light);
      part(0,0,18+z,1,1,1,armor,helmet);
      for(const s of [-1,1]){
        for(let j=0;j<4;j++)
          part(s*(.48+j*.91),5.38-j*j*.085,18+z+j*.21,1.08,.66,.72,cyan,light);
        part(s*5.7,0,18.4+z,.9,1.6,1.3,cyan,light);
        part(s*5.8,.6,13+z,1,.85,1,0xffffff,pauldron);
        part(s*5,3,10+z,3,5,4,steel);
        part(s*5,4,10+z,3.4,1,4.3,brass);
        part(s*5,5,10+z,3,3,3,obsidian,shell);
      }
      part(5,9,11+z,3.4,11,3.6,dark);
      part(5,8,12+z,4,7,2,steel);
      for(const u of [5.5,10.5,13.5])part(5,u,11+z,3.9,.9,4.1,brass);
      part(5,8,13+z,1.4,5,.6,cyan,light);
      part(5,14.7,11+z,2.5,1.4,2.6,obsidian);
      part(5,15.5,11+z,1.5,.45,1.5,cyan,light);
      return;
    }
    const c=m.flash>0?0xffffff:boss?(m.p2?0xff214a:themeColor()):tint;
    const z=m.type==='drone'?12+Math.sin(time*4)*2:r*.78;
    if(boss){
      // The face tracks the player through a limited arc while the chassis spins.
      const tilt=-.79,headYaw=Math.max(-.45,Math.min(.45,(P.x-x)/75));
      const scale=r/17,headZ=z+r*.66+Math.sin(time*2.8)*.65;
      lion(x,y+2,headZ,scale,scale*.69,scale,m.p2?0xff938c:0xffffff,headYaw,tilt);
      const brow={y:9*Math.cos(tilt)-11*Math.sin(tilt),z:9*Math.sin(tilt)+11*Math.cos(tilt)};
      gem(x+brow.z*Math.sin(headYaw)*scale*.69,y+2+brow.z*Math.cos(headYaw)*scale*.69,
        headZ+brow.y*scale,4*scale,3*scale,5*scale,c,time);

      if(m.type==='boss2'){
        for(const s of [-1,1]){
          part(s*r*1.1,r*.5,z,r*.65,r*2,z,steel);
          part(s*r*1.1,r*1.4,z,r,r*.75,r*1.35,c);
          part(s*r*1.1,r*1.4,z+r*.65,r*.83,r*.7,3,brass,cyl);
          part(s*r*1.1,r*1.4,z+r*.78,r*.55,r*.45,2,obsidian,cyl);
          for(const offset of [-.32,0,.32])part(s*r*1.1+r*offset,r*1.93,z*.7,5,r*.6,6,ivory,gem);
          part(s*r*1.1,r*1.8,z,r*.85,2,r,themeColor(),light);
        }
      }else if(m.type==='boss3'){
        for(const s of [-1,1])for(let i=0;i<4;i++){
          const flap=Math.sin(time*3-i*.55)*3;
          part(s*r*(1+i*.32),-i*4,z+5+flap,8,r*(1.6-i*.2),r*.6,i%2?steel:themeColor(),gem);
          part(s*r*(1+i*.32),-i*4,z+8+flap,1.7,r*(1.6-i*.2),4,gilt,gem);
        }
      }else for(let j=0;j<6;j++){
        const b=j*Math.PI/3+(m.spin||0)*(m.p2?.9:.35);
        const u=Math.sin(b)*r,v=Math.cos(b)*r;
        const lift=Math.max(0,Math.sin(time*5+j*Math.PI))*2;
        box(x+u,y+v,z*.63,7,r*.83,7,obsidian,b);
        cyl(x+u,y+v,z*.78,8,8,5,bronze);
        emitter(x+u,y+v,z*.78+3,5,5,1,c);
        const px=x+u*1.37,py=y+v*1.37;
        shell(px,py,6+lift,10,12,9,steel,b);
        cyl(px,py,8+lift,9,9,2,gilt);
        shell(px,py,10+lift,8,9,4,obsidian,b);
        cyl(px,py,12+lift,4.3,4.3,1,bronze);
        emitter(px,py,12.6+lift,2.4,2.4,.6,c);
        for(let k=-1;k<=1;k++){
          const tx=px+Math.sin(b)*5+Math.cos(b)*k*3,ty=py+Math.cos(b)*5-Math.sin(b)*k*3;
          gem(tx,ty,3+lift,3.2,8,4,ivory,b,.35);
        }
      }
      cyl(x,y,z*.72,r*1.93,r*1.93,r,dark);
      cyl(x,y,z,r*1.97,r*1.97,2,gilt);
      cyl(x,y,z+2,r*1.91,r*1.91,3,0x6e2030);
      jade(x,y,z+4,r*1.84,r*1.84,r*1.84,c);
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
    part(0,-r*.12,z+r*.54,r,r,r,0xffffff,crest);
    part(0,-r*.12,z+r*.9,r*.86,r*.88,r*.3,c,cyl);
    part(0,-r*.12,z+r*1.04,r*.38,r*.42,r*.16,obsidian,cyl);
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
  // Broad bluestone flights alternate with smooth cargo ramps. Trim is flush
  // with the paving, so the existing barrier gaps remain fully traversable.
  function terraces(cx,cy,VW,VH,w,theme){
    if(previewPass){
      for(const s of [-1,1]){
        const v=land.h/2+s*27;
        box(w/2,v,0,w,3,.4,dark);
        for(let i=8;i<w;i+=24)if(Math.abs(i-cx)<VW/2+20){
          box(i,v,.3,16,1.5,.4,0xcd8138);
          if(i%96===8)light(i,v+s*3,.3,9,1,.5,cyan);
        }
      }
      return;
    }
    for(const [start,end] of land.bands){
      if(start>cy+VH*.65+38||end<cy-VH*.65-38)continue;
      const depth=end-start,rows=depth/3;
      for(let j=-Math.ceil(w/120);j<=Math.ceil(w/120);j++){
        const x=(start===land.h/2-36?Math.round(w/240)*120:w/2)+j*60;
        if(x<0||x>w||Math.abs(x-cx)>VW*.7+48)continue;
        for(let s=-1;s<=1;s++){
          const u=x+s*20;
          if(u<0||u>w)continue;
          const upper=start===land.h/2-36;
          if(upper && s && j%2!==0)continue;
          const dz=elevation(u,start)-elevation(u,end);
          if(dz<1)continue;
          // Keep rigid tread panels out of the tapered ends of a ramp.
          const half=upper?19:10;
          if([start,end].some(v=>Math.abs(elevation(u-half,v)-elevation(u+half,v))>1))continue;
          const tilt=Math.atan(dz/depth),len=Math.hypot(depth,dz);
          const y=(start+end)/2;
          if(j%2===0){
            if(upper)continue;
            // Leave the wet paving visible between brass guide strips.
            if(s)light(u+s*7,y,.28,.55,len,.24,theme.trim,0,tilt);
            else for(const off of [-5,5]){
              for(const side of [-1,1])light(u+side*2.6,y+off,.42,6,1,.4,theme.trim,-side*.45,tilt);
            }
          }else{
            const width=upper?38:19.9;
            for(let i=0;i<rows;i++){
              const v=start+(i+.5)*3;
              box(u,v,-.6,width,3,1.7+dz/rows,i%2?0x344353:0x3b4958);
              box(u,v+1.4,.08,width,.5,dz/rows,0x172535);
              if(upper)for(const sign of [-1,1]){
                box(u+sign*17,v,1,3.2,3,3.1,0x88603b);
                light(u+sign*17,v,2.6,.7,3,.4,theme.trim);
              }
              if(s && !(i%2))light(u+s*7,v+1.51,.12,3,.4,.56,theme.trim);
            }
          }
          for(const edge of [start,end])box(u,edge,.25,upper?38:19.9,1.3,.8,0x977154);
        }
      }
    }
  }
  let models;
  const projected=new T.Vector3();
  // Use a real pitched camera for the open combat decks. The DOM labels and
  // transparent attack layer share its exact projection, including shake.
  function deckView(kind,view,lens,cx,cy,w,h,VW,VH){
    const bridge=kind==='bridge',x=cx-w/2,y=cy-h/2;
    const pitch=bridge?.57:.81,angle=bridge?.21:.12;
    const distance=Math.min(365,Math.max(222,VH*1.14));
    view.fov=2*Math.atan(VH*(VW<VH?.43:.54)/distance)*180/Math.PI;
    view.near=2;view.far=distance+1450;
    view.aspect=VW/VH;view.updateProjectionMatrix();
    view.position.set(x+Math.sin(angle)*distance*Math.cos(pitch),distance*Math.sin(pitch),y+Math.cos(angle)*distance*Math.cos(pitch));
    view.lookAt(x,0,y);view.updateMatrixWorld();
    root.matrix.makeTranslation(-w/2,.7,-h/2);
    root.matrixWorldNeedsUpdate=true;
    overlay.matrix.copy(root.matrix);overlay.matrixWorldNeedsUpdate=true;
    lens.project=(dx,dy)=>{
      projected.set(x+dx,.7,y+dy).project(view);
      const px=(1+projected.x)*VW/2,py=(1-projected.y)*VH/2;
      projected.set(x+dx+1,.7,y+dy).project(view);
      return {x:px,y:py,scale:(1+projected.x)*VW/2-px};
    };
    sun.position.set(x+90,200,y+95);sun.target.position.set(x,0,y);
    pink.position.set(cx+44,34,cy-39);
  }
  return function frame({lens,stageSize,REDUCE,bloom=1,G,P,VW,VH,ARENA,PROPS,STRUCTS,HAZ,PILES,isBoss,ox,oy,yardRoofs,underRoof,MOB,BUFFS,PART,PICKUPS,region}){
    if(renderer.getContext().isContextLost())return false;
    const scale=Math.min(4,1440/Math.max(VW,VH));
    const width=Math.round(VW*scale),height=Math.round(VH*scale);
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    const cx=G.cam.x+VW/2-ox,cy=G.cam.y+VH/2-oy;
    if(!previewPass && !models && window.makeTerrainModels)models=window.makeTerrainModels(T,scene,stageSize);
    const special=!!(G.terrain && models);
    const view=(special||lens.k>1e-6)?camera:parallel;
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
    root.matrix.set(1,-.065,0,0, 0,1,0,0, 0,0,1/sin,0, 0,0,0,1);
    root.matrix.elements[8]=lens.slant;
    root.matrix.elements[12]=-cy*lens.slant;
    const {w,h,a:theme}=ARENA;
    if(!land||land.first!==STRUCTS[0]||land.region!==region||land.w!==w||land.h!==h){
      const next=makeLand(w,h,STRUCTS,region);
      for(const g of new Set([floor.geometry,wet.geometry,overlay.geometry]))g.dispose();
      floor.geometry=wet.geometry=overlay.geometry=next.geometry;
      land=next;
    }
    // Compress only the north/south axis around the camera. Near the arena
    // limits ease back to the old framing, which keeps corner exits visible.
    const depthScale=previewPass?1:1-.29*Math.min(1,lens.k*VH/.36);
    root.matrix.elements[10]=depthScale/sin;
    root.matrix.elements[14]=(1-depthScale)*cy/sin;
    const baseZ=elevation(cx,cy);
    root.matrix.elements[13]=-baseZ;
    root.matrix.elements[12]+=.065*baseZ;
    root.matrixWorldNeedsUpdate=true;
    overlay.matrix.copy(root.matrix);
    overlay.matrixWorldNeedsUpdate=true;
    effectView=view;
    uniforms.windowRect.value.set(cx-VW/2,cy-VH/2,VW,VH);
    lens.height=elevation;
    lens.project=(dx,dy)=>{
      const z=elevation(cx+dx,cy+dy)-baseZ;
      const scale=lens.zoom/(1-lens.k*(dy*depthScale+z*sin*sin/cos));
      return {x:VW/2+(dx+lens.slant*dy-.065*z)*scale,y:VH/2+(dy*depthScale-cos*z)*scale,scale};
    };
    lens.composite=composite;
    const range=Math.min(640,Math.max(VW*.65,VH));
    sun.position.set(cx-300,550,cy/sin+250);
    sun.target.position.set(cx,0,cy/sin);
    Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:1600});
    sun.shadow.camera.updateProjectionMatrix();
    pink.position.set(cx+42,26,cy/sin-47);
    lamp.position.set(P.x,19+elevation(P.x,P.y),P.y);
    const visible=(o,pad=50)=>special||Math.abs(o.x-cx)<VW/2+pad && Math.abs(o.y-cy)<VH*.72+pad;
    for(const mesh of meshes)mesh.count=0;
    district=region;
    floor.material.color.set([0xffffff,0xff9977,0x90ccff,0x79ffc0,0x89d4ed,0xf59adc][region]);
    pink.color.set(theme.c1);
    rim.color.set(theme.c2);
    const time=REDUCE?0:G.t;
    floor.visible=wet.visible=!special;
    if(special){
      deckView(G.terrain,view,lens,cx,cy,w,h,VW,VH);
      models.show(G.terrain==='well'?2:1,time);
    }else if(models){
      models.district(root,STRUCTS,yardRoofs,elevation,districts[region]);
    }
    wet.position.y=.04;
    wet.material.uniforms.paper.value.set(districts[region].lamp);
    wet.material.uniforms.strip.value.set(districts[region].trim);
    wet.material.uniforms.clock.value=time;
    wet.material.uniforms.avenue.value=h/2;
    for(const sign of panels)sign.count=0;
    if(!special&&!previewPass&&!REDUCE)streetRain(cx,cy,VW,VH,time);
    viaduct(cx,cy,VW,VH,STRUCTS,h,P,G.mobs,time,view);
    floor.position.y=-.5;map.repeat.set(w/256,h/256);
    if(!special)terraces(cx,cy,VW,VH,w,districts[region]);
    for(const b of HAZ){
      if(b.gone||!visible(b,150))continue;
      if(b.k!=='belt'){if(!underRoof(b))hazard(b,theme,time);continue;}
      // Split the conveyor at the grade changes so a single long slab
      // cannot float above the lower street.
      const horizontal=b.w>b.h;
      const nx=Math.ceil(b.w/8),ny=Math.ceil(b.h/8);
      const dx=b.w/nx,dy=b.h/ny;
      for(let row=0;row<ny;row++)for(let col=0;col<nx;col++){
        const x=b.x-b.w/2+dx*(col+.5),y=b.y-b.h/2+dy*(row+.5);
        const dz=elevation(x,y-dy/2)-elevation(x,y+dy/2);
        const tilt=Math.atan2(dz,dy),span=Math.hypot(dy,dz);
        box(x,y,.2,dx,span,1,dark,0,tilt);
        box(x,y,1,dx-(horizontal?1:0),span-(horizontal?0:1),1,steel,0,tilt);
      }
    }
    STRUCTS.forEach((t,i)=>{if(!t.barrier && visible(t,Math.max(t.w,t.h)/2+50))shed(t,P,G.t,i,!yardRoofs.includes(t));});
    for(const p of PROPS)if(visible(p)&&!underRoof(p)){
      anchor=elevation(p.x,p.y);
      if(p.k==='pile'&&!G.practice)salvage(p,P.pileRecords?.[p.id]?.packed,PILES[p.type][1]);
      if(PICKUPS[p.k]&&!p.opened)provisions(p,PICKUPS[p.k].c);
      if(p.k==='cache')salvage(p,p.opened,p.c||0x7cff4f);
      anchor=null;
    }
    if(G.core){
      const {x,y}=G.core;
      cyl(x,y,4,25,25,8,steel);
      cyl(x,y,15,16,16,22,dark);
      for(let j=0;j<4;j++)light(x,y,10+j*5,15,15,2,cyan,G.t);
      glow(x,y,27,55,55,1,cyan);
    }
    for(const m of G.mobs)if(visible(m,80)){
      anchor=elevation(m.x,m.y);
      actor(m,false,isBoss(m),time,P,MOB[m.type].col);
    }
    anchor=elevation(P.x,P.y);
    actor(P,true,false,time,P);
    anchor=null;
    allies(G,time);
    effects(G,visible,time);
    for(const d of G.drops)if(visible(d)){
      anchor=elevation(d.x,d.y);
      drop(d,time,BUFFS[d.kind],PART[d.pk]);
      anchor=null;
    }
    for(const p of G.parts)if(visible(p)&&p.life>0){
      if(p.flash||p.flare)glow(p.x,p.y,12,28,28,1,amber);
      else if(!p.ring && p.vx && p.max)light(p.x,p.y,3+10*Math.sin(Math.PI*p.life/p.max),1,3,1,amber,Math.atan2(p.vx,p.vy));
    }
    for(const mesh of meshes){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
    for(const sign of panels)sign.instanceMatrix.needsUpdate=true;
    if(previewPass)previewPass({T,renderer,scene,view,root,floor,wet,time});
    else night(view,time,REDUCE,bloom);
    return true;
  };
};

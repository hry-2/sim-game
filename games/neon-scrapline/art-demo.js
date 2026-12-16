// Standalone look development scene. Never starts a run or accesses player storage.
(()=>{
  const T=window.THREE,canvas=document.querySelector('#world');
  const buttons=[...document.querySelectorAll('nav button')];
  const notes=[
    ['#f19b75','宣纸留白，墨竹与朱砂。用笔触勾出人物和屋脊，红色集中在战斗主体。'],
    ['#68e3fe','冷蓝雨夜，悬空灯箱与落雨涟漪。用霓虹边光和积水倒影拉开远近。'],
    ['#edbf67','黑漆描金，红绸与金箔。用戏台的聚光和层叠轮廓突出交锋。'],
    ['#8bf1cd','当前游戏的三维场景，保留原有材质与灯光，隐藏战斗界面便于比较。']
  ];
  let style=Math.max(0,['a','b','c','original'].indexOf(location.hash.slice(1)));
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause=document.querySelector('#pause');
  function select(i){
    style=i;
    document.body.style.setProperty('--accent',notes[i][0]);
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    document.querySelector('#caption').textContent=notes[i][1];
    pause.textContent=paused?'播放画面':'暂停画面';
    dirty=true;
  }
  let dirty=true;
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  pause.onclick=()=>{paused=!paused;select(style)};
  addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')select((style+(e.key==='ArrowLeft'?3:1))%4);
    if(/^[1-4]$/.test(e.key))select(+e.key-1);
  });
  select(style);
  if(!T)return unavailable();
  const target=new T.WebGLRenderTarget(1024,576,{samples:2});
  const screen=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const post=new T.ShaderMaterial({
    uniforms:{image:{value:target.texture},look:{value:0},clock:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D image;
      uniform int look;
      uniform float clock;
      float hash(vec2 q){return fract(sin(dot(mod(q,512.),vec2(41.37,289.1)))*43758.5453);}
      float noise(vec2 q){
        vec2 a=floor(q),f=fract(q);f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      vec3 readAt(vec2 q){return pow(max(vec3(0.),texture2D(image,q).rgb),vec3(.45455));}
      float lum(vec3 c){return dot(c,vec3(.27,.6,.13));}
      float rain(vec2 uv,float size,float speed){
        vec2 q=uv*vec2(1.77,1.)*size;q.x-=q.y*.34;
        q.y+=clock*speed+hash(vec2(floor(q.x),0.))*90.;
        float n=hash(floor(q));
        return step(.92,n)*(1.-smoothstep(.0,.042,abs(fract(q.x)-.5)))*sin(fract(q.y)*3.14159);
      }
      void main(){
        vec2 pix=vec2(1./1024.,1./576.);
        vec2 q=p;
        float paper=hash(gl_FragCoord.xy);
        float wash=noise(p*vec2(33,19))*.65+noise(p*vec2(140,80))*.35;
        if(look==0)q+=pix*vec2(noise(p*160.),noise(p*230.))*.95;
        vec3 base=readAt(q),col=base;
        float l=lum(base);
        float dx=lum(readAt(q+vec2(pix.x,0)))-lum(readAt(q-vec2(pix.x,0)));
        float dy=lum(readAt(q+vec2(0,pix.y)))-lum(readAt(q-vec2(0,pix.y)));
        float edge=length(vec2(dx,dy));
        float red=smoothstep(.06,.31,base.r-max(base.g,base.b)*.93);
        float vign=dot(p-.5,p-.5);
        if(look==0){
          vec3 rice=vec3(.983,.934,.82)+.12*(wash-.5);
          float ink=smoothstep(.09,.54,l+.11*(wash-.5));
          ink=max(ink,.84*(1.-smoothstep(.01,.078,l)));
          col=mix(rice,vec3(.115,.157,.165),ink*.93);
          col=mix(col,vec3(.79,.119,.065),red*smoothstep(.05,.32,base.r));
          col=mix(col,vec3(.046,.068,.073),smoothstep(.09,.41,edge)*.88);
          if(base.g>.65 && base.b>.64)col=mix(col,vec3(.16,.43,.39),.65);
          col+=.074*(paper-.5)-vign*.17;
        }else if(look==1){
          vec3 bloom=vec3(0.);
          for(int i=0;i<12;i++){
            float a=float(i)*2.4;
            vec2 uv=q+vec2(cos(a),sin(a))*pix*(3.+float(i)*1.65);
            bloom+=max(vec3(0.),readAt(uv)-.42);
          }
          col=pow(base,vec3(1.13))*vec3(.86,1.08,1.33)+bloom*.077;
          col+=vec3(.08,.7,1.)*edge*.26+vec3(.35,.73,1.)*(.32*rain(q,28.,23.)+.6*rain(q,14.,16.));
          col+=vec3(.19,.045,.19)*wash*.53;
          col*=1.02-vign*.86;
        }else{
          float metal=smoothstep(.13,.67,l+.04*wash);
          vec3 gold=mix(vec3(.59,.31,.072),vec3(1.,.88,.49),wash);
          col=mix(vec3(.047,.033,.058),vec3(.33,.065,.047),smoothstep(.08,.39,l));
          col=mix(col,gold,metal);
          col=mix(col,vec3(.78,.054,.025)*(.40+l),red*.95);
          col+=gold*smoothstep(.07,.47,edge)*(.36+.54*paper);
          col*=1.18-vign*.92;
          col+=.045*(paper-.5);
        }
        gl_FragColor=vec4(col,1.);
      }`
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
  const groups=[],particles=[];
  let seed=618;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const mats=new Map();
  const cube=new T.BoxGeometry(),leaf=new T.OctahedronGeometry(.5),orb=new T.SphereGeometry(.5,12,8);
  function mesh(parent,geometry,color,x,y,z,w,h,d,angle=0){
    if(!mats.has(color))mats.set(color,new T.MeshBasicMaterial({color}));
    const obj=new T.Mesh(geometry,mats.get(color));
    obj.position.set(x,z,y);obj.scale.set(w,h,d);obj.rotation.z=angle;
    parent.add(obj);return obj;
  }
  function dress(root){
    for(let i=0;i<3;i++){
      const set=new T.Group();set.position.set(840,0,540);root.add(set);groups.push(set);

      const shape=i===1?new T.RingGeometry(.42,.5,18).rotateX(-Math.PI/2):leaf;
      const bits=new T.InstancedMesh(shape,new T.MeshBasicMaterial({transparent:i===1,opacity:i===1?.28:1}),i===1?65:94);
      bits.frustumCulled=false;
      const locations=[];
      for(let j=0;j<bits.count;j++){
        locations.push([random()*270-135,random()*130-70,random()*58,random()]);
        bits.setColorAt(j,new T.Color(i===0?(j%3?0xb91c1b:0x253036):i===1?0x77eaff:j%2?0xff9d09:0xff5214));
      }
      set.add(bits);particles.push({bits,locations});
      for(const s of [-1,1]){
        if(i===0){
          // Bamboo branches frame the street, with individually curved leaf sprays.
          for(let j=0;j<3;j++){
            const twig=new T.Group();
            set.add(twig);twig.position.set(s*(98+j*12),0,26-j*22);
            twig.rotation.z=s*(.33+j*.12);
            for(let k=0;k<5;k++){
              mesh(twig,cube,0x72857d,0,0,k*12,1.4,11,.8);
              const sign=k%2?1:-1;
              mesh(twig,cube,0x475953,sign*5,0,k*12+2,13,.7,.6,sign*.5);
              for(let n=0;n<6;n++){
                const a=(n-2.5)*.42;
                mesh(twig,leaf,n%3?0x879793:0x515e57,sign*(11+Math.cos(a)*6),random()*3,k*12+5+Math.sin(a)*6,14,1.6,1,sign*a);
              }
            }
          }
        }else if(i===1){
          for(let j=0;j<3;j++){
            const x=s*(81+j*15),y=-34+j*5;
            const shade=j===1?0xff188c:0x12caff;
            mesh(set,cube,0x142a5b,x,y,20,12,40,4);
            for(const v of [-1,1])mesh(set,cube,shade,x+v*6,y+2,20,.6,42,.5);
            for(let k=0;k<7;k++)mesh(set,cube,shade,x,y+2.5,6+k*1.7,7,.45,.5);
            const c=document.createElement('canvas');c.width=96;c.height=256;
            const g=c.getContext('2d');g.fillStyle='#091333';g.fillRect(0,0,96,256);
            g.fillStyle=j===1?'#ff67d4':'#95ffff';g.font='bold 77px serif';
            [...['夜市','茶楼','当铺'][j]].forEach((t,k)=>g.fillText(t,8,100+k*107));
            const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
            const sign=new T.Mesh(new T.PlaneGeometry(11,27),new T.MeshBasicMaterial({map}));
            sign.position.set(x,27,y+2.2);set.add(sign);
          }
        }else{
          for(let j=0;j<7;j++){
            const x=s*(82+j*6),z=11+j*5;
            mesh(set,cube,j%2?0x9e1114:0xd3251a,x,-39,z+17,7,29+j*2,3,s*.12);
            mesh(set,cube,0xfab74b,x+1,-37,z+1,6,1,1);
            mesh(set,cube,0xfab74b,x+1,-37,z-2,.6,5,1);
          }
          for(let j=0;j<4;j++){
            const x=s*(67+j*11),y=-32+j*2,z=23+j*4;
            mesh(set,cube,0xd89132,x,y,z+12,.55,14,.6);
            mesh(set,orb,0xeb2419,x,y,z,10,13,6);
            for(const k of [-1,1])mesh(set,cube,0xffbf51,x,y,z+k*6,6,1,3);
            mesh(set,cube,0xffbd49,x,y,z-9,.8,5,1);
          }
        }
      }
    }
  }
  const dummy=new T.Object3D();
  function pass({renderer,scene,view,root,time,wet}){
    if(!groups.length)dress(root);
    groups.forEach((set,i)=>set.visible=i===style);
    wet.visible=style===1||style===3;
    if(style===3){renderer.render(scene,view);return;}
    const {bits,locations}=particles[style];
    locations.forEach(([x,y,z,n],j)=>{
      const t=time*(.7+n);
      if(style===1){
        dummy.position.set(x,.6,y);
        const r=(t*9+z)%10;
        dummy.scale.set(r,.06,r*.37);
        dummy.rotation.set(0,0,0);
      }else{
        dummy.position.set(x+6*Math.sin(t+z),((z+58-t*5%58)%58),y);
        dummy.rotation.set(t+j,j+t*.7,t*2+n);
        dummy.scale.set(1+4*n,.4,1+n);
      }
      dummy.updateMatrix();bits.setMatrixAt(j,dummy.matrix);
    });
    bits.instanceMatrix.needsUpdate=true;
    renderer.setRenderTarget(target);
    renderer.render(scene,view);
    renderer.setRenderTarget(null);
    post.uniforms.clock.value=time;post.uniforms.look.value=style;
    renderer.render(screen,quadCam);
  }
  function unavailable(){document.querySelector('#error').textContent='此预览需要 WebGL，请使用支持硬件加速的浏览器打开。'}
  const P={x:824,y:538,ang:.65,inv:0,vx:0,vy:0};
  const G={cam:{x:712,y:449},t:0,mobs:[{type:'boss',x:886,y:540,r:14,spin:.2}],escorts:[],parts:[],bullets:[],ebullets:[],mines:[],discs:[],
    drops:[{kind:'rush',x:786,y:546},{kind:'coin',x:844,y:554,v:4},{kind:'hp',x:798,y:554}]};
  const state={lens:{zoom:1.12,k:.0019,slant:.13},REDUCE:false,G,P,VW:256,VH:144,region:0,
    ARENA:{w:1680,h:1080,a:{c1:'#ff2ea6',c2:'#45f0ff'}},
    PROPS:[{k:'cache',x:772,y:522,c:'#ffb543'},{k:'pile',x:918,y:517,type:1}],
    STRUCTS:[720,840,960].map(x=>({x,y:498,w:80,h:10,barrier:true})),
    HAZ:[],PILES:[[],['机关匣','#55faff']],isBoss:()=>true,ox:0,oy:0,yardRoofs:[],underRoof:()=>false,
    MOB:{boss:{col:'#ff5632'}},BUFFS:{rush:{c:'#fee456',seal:'疾'}},PART:{},PICKUPS:{}};
  const focus=document.querySelector('#focus');
  let close=false;
  focus.onclick=()=>{
    close=!close;
    state.lens.zoom=close?1.8:1.12;
    G.cam.x=close?731:712;
    G.cam.y=close?460:449;
    focus.textContent=close?'返回全景':'模型近景';
    focus.setAttribute('aria-pressed',close);
    dirty=true;
  };
  let render;
  try{render=makeScrapYard(T,canvas,pass);}catch(e){console.error(e);unavailable();return}
  let last=0;
  function tick(t){
    if(!paused || dirty){
      if(!paused)G.t+=Math.min(.06,(t-last)/1000);
      G.mobs[0].spin=G.t*.55;
      P.ang=.76+.24*Math.sin(G.t*1.2);
      render(state);dirty=false;
    }
    last=t;requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

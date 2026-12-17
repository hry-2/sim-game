#!/usr/bin/env node
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
  require("./neon-assets")();
  const options={args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']};
  const browser=await chromium.launch(options).catch(()=>chromium.launch({...options,channel:'chrome'}));
  const errors=[];
  try{
    for(const disabled of [false,true]){
      const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:disabled});
      page.on('pageerror',error=>errors.push(error.message));
      page.on('console',m=>{if(m.text().includes('GL_INVALID_VALUE'))errors.push(m.text());});
      if(disabled)await page.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(kind,...args){
          return kind.includes('webgl')?null:get.call(this,kind,...args);
        };
      });
      await page.goto(pathToFileURL(path.resolve(__dirname,'../games/neon-scrapline/index.html')).href);
      await page.click('#startBtn');
      await page.evaluate(disabled=>{
        const check=(ok,label)=>{if(!ok)throw Error(label);};
        const canvas=document.getElementById('yardView');
        const make=window.makeScrapYard;
        let covered,lens,modelsOnly=false,layers=0;
        window.makeScrapYard=(...args)=>{
          const frame=make(...args);
          return state=>{covered=state.underRoof;lens=state.lens;const active=frame(state);layers=0;
            const emit=lens.composite;
            lens.composite=cv=>{if(!modelsOnly){layers++;emit(cv);}};
            return active;};
        };
        NS.showHQ(false);
        NS.start(77);
        NS.G.paused=true;
        NS.render();
        check(canvas.hidden===disabled,'WebGL fallback');
        const boxes=NS.PROPS.filter(p=>p.k==='cache' && p.local);
        const [first,second]=boxes;
        NS.G.paused=false;
        NS.keys.KeyE=false;
        Object.assign(NS.P,{x:first.x+18,y:first.y,vx:80,vy:0});
        NS.updateSearch(1.3);
        check(!first.opened && !first.prog,'passing a crate');
        NS.P.vx=0;
        NS.updateSearch(.6);
        NS.render();
        check(!first.opened && first.prog===.5,'stationary progress');
        NS.P.x+=40;
        NS.updateSearch(.1);
        check(!first.prog,'leave range');
        NS.P.x-=40;
        NS.updateSearch(1.2);
        check(first.opened,'auto open');
        const count=NS.G.mobs.length;
        NS.updateSearch(1.3);
        check(NS.G.mobs.length===count,'no duplicate reward');
        Object.assign(NS.P,{x:second.x,y:second.y,vx:80});
        NS.keys.KeyE=true;
        NS.updateSearch(1.2);
        check(second.opened,'hold E');
        NS.keys.KeyE=false;
        NS.start(77);
        NS.G.paused=true;
        NS.render();
        // Use real geometry and entry points in both render modes.
        for(let i=0;i<NS.ARENAS.length;i++){
          NS.setArena(i,false);
          const {P,G,keys}=NS;
          G.paused=false;
          G.mobs.length=0;
          NS.HAZ.length=0;
          const barriers=NS.STRUCTS.filter(t=>t.barrier);
          const base=barriers.find(t=>t.x===120);
          check(base && barriers.length>1,'road barriers present '+i);
          const front=base.y+base.h/2+P.r;
          Object.assign(P,{x:base.x,y:front+4,dashT:0});
          keys.KeyW=true;
          for(let j=0;j<8;j++)NS.update(.02);
          check(Math.abs(P.y-front)<1e-6,'walk through barrier '+i);
          keys.Space=true;P.dashCdT=0;
          NS.update(.1);
          keys.Space=keys.KeyW=false;
          check(Math.abs(P.y-front)<1e-6,'dash through barrier '+i);
          Object.assign(P,{kind:'lunge',ang:-Math.PI/2,dash:60,iframe:.22,bounce:0,dashT:0});
          NS.fire();
          check(Math.abs(P.y-front)<1e-6,'lunge through barrier '+i);
          NS.spawn('grunt');
          const pushed=G.mobs.at(-1);
          Object.assign(pushed,{x:base.x,y:base.y+22});
          NS.hurtMob(pushed,1,0,-60);
          check(pushed.y>=base.y+base.h/2+pushed.r-1e-6,'enemy through barrier '+i);
          G.mobs.length=0;
          P.x=base.x-60;
          NS.fire();
          check(P.y<base.y-base.h/2-P.r,'clear gap blocked '+i);
          const t=NS.STRUCTS[0],w=t.walls.find(v=>v.w===t.w);
          const approach=()=>Object.assign(P,{x:w.x,y:w.y-18,ang:Math.PI/2});
          const blocked=()=>Math.abs(P.y-(w.y-w.h/2-P.r))<1e-6;
          approach();
          keys.KeyS=true;
          for(let j=0;j<10;j++)NS.update(.02);
          check(blocked(),'walk into wall '+i);
          approach();
          keys.Space=true;P.dashCdT=0;
          NS.update(.1);
          keys.Space=keys.KeyS=false;
          check(blocked(),'dash into wall '+i);
          approach();
          Object.assign(P,{kind:'lunge',dash:118,iframe:.22,bounce:0});
          NS.fire();
          check(blocked(),'lunge into wall '+i);
          Object.assign(P,{x:w.x,y:w.y+18,ang:Math.PI/2,kind:'melee',bladeKick:1});
          NS.fire();
          check(Math.abs(P.y-w.y-w.h/2-P.r)<1e-6,'recoil into wall '+i);
          const dx=t.door==='e'?1:t.door==='w'?-1:0;
          const dy=t.door==='s'?1:t.door==='n'?-1:0;
          Object.assign(P,{kind:'lunge',dash:48,x:t.x+dx*(t.w/2+14),
            y:t.y+dy*(t.h/2+14),ang:Math.atan2(-dy,-dx)});
          NS.fire();
          check(Math.abs(P.x-t.x)<t.w/2-P.r && Math.abs(P.y-t.y)<t.h/2-P.r,'open door '+i);
          NS.spawn('grunt');
          const mob=G.mobs.at(-1);
          Object.assign(mob,{x:w.x,y:w.y-18});
          NS.hurtMob(mob,1,0,90);
          check(mob.y<=w.y-4-mob.r+1e-6,'knockback blocked '+i);
          G.mobs.length=0;
          G.openingDelay=0;
          P.dashT=0;
          const hp=w.hp;
          const shot={x:w.x,y:w.y-20,vx:0,vy:1800,life:1,dmg:2};
          G.bullets.push({...shot,hits:[]});
          G.ebullets.push({...shot});
          NS.update(.025);
          check(w.hp===hp-3,'fast projectiles hit wall '+i);
          approach();
          Object.assign(P,{kind:"lunge",dash:48,bounce:0});
          w.dead=1;
          NS.fire();
          check(P.y>w.y+P.r,'broken passage '+i);
        }
        NS.start(77);
        NS.G.paused=true;
        NS.render();
        if(disabled)return;
        const gl=canvas.getContext('webgl2');
        function pixels(){
          NS.render();
          check(!canvas.hidden,'renderer remained active');
          const data=new Uint8Array(128*128*4);
          gl.readPixels((canvas.width-128)>>1,(canvas.height-128)>>1,128,128,gl.RGBA,gl.UNSIGNED_BYTE,data);
          check(gl.getError()===gl.NO_ERROR,'GL error');
          check(new Set(new Uint32Array(data.buffer)).size>10,'empty frame');
          return data.reduce((a,b)=>a+b,0);
        }
        pixels();
        const {P,G}=NS;
        // Hold the camera and scenery fixed. A passing actor must never remove
        // a gantry span (or its cables, sign and lights) from the scene.
        const buildings=NS.STRUCTS.splice(0);
        NS.STRUCTS.push(...buildings.filter(t=>t.barrier));
        check(NS.STRUCTS.some(t=>t.x===P.x),'missing center barrier');
        let instanceCount;
        const draw=THREE.InstancedMesh.prototype.onBeforeRender;
        THREE.InstancedMesh.prototype.onBeforeRender=function(...args){
          instanceCount+=this.count;
          return draw.apply(this,args);
        };
        const instances=()=>{instanceCount=0;pixels();return instanceCount;};
        const startY=P.y;
        const clear=instances();
        P.y=startY-60;
        check(instances()===clear,'player crossing removes gantry');
        P.y=startY;
        NS.spawn('grunt');
        const walker=G.mobs.at(-1);
        Object.assign(walker,{x:P.x,y:startY});
        const approach=instances();
        walker.y=startY-60;
        check(instances()===approach && approach>clear,'enemy crossing removes gantry');
        G.mobs.pop();
        THREE.InstancedMesh.prototype.onBeforeRender=draw;
        NS.STRUCTS.splice(0,NS.STRUCTS.length,...buildings);
        pixels();
        // Verify actual compositing, including perspective and the diagonal ground axis.
        const probe=NS.cv;
        // Reuse the canvas bound to the WebGL texture.
        const ctx=probe.getContext('2d');
        const dx=34,dy=24;
        ctx.fillStyle='#00ff00';
        ctx.fillRect(NS.VW/2+dx-2,NS.VH/2+dy-2,4,4);
        lens.composite(probe);
        const {x:px,y:py}=lens.project(dx,dy);
        check(py>lens.project(dx,12).y+12,'lower street perspective');
        check(lens.height(P.x,P.y)===0 && lens.height(P.x,P.y-42)>0 &&
          lens.height(P.x,P.y+36)<0,'three walkable elevations');
        const stairX=P.x-60;
        let lastZ=0;
        for(let i=12;i<=36;i++){
          const z=lens.height(stairX,P.y-i);
          check(z>=lastZ && z-lastZ<1.1,'continuous stairs '+i);
          lastZ=z;
        }
        check(lastZ===lens.height(P.x,P.y-42),'upper landing');
        const pixel=new Uint8Array(4);
        gl.readPixels(canvas.width*px/NS.VW,
          canvas.height*(1-py/NS.VH),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        check(pixel[1]>240 && pixel[0]<16 && pixel[2]<16,'ground effect projection');
        P.x=NS.ARENA.w-12;P.y=NS.ARENA.h-12;
        G.cam.x=NS.ARENA.w-NS.VW;G.cam.y=NS.ARENA.h-NS.VH;
        pixels();
        check(lens.zoom===1 && !lens.k && !lens.slant,'edge camera');
        const t=NS.STRUCTS[0];
        G.mobs.length=0;
        G.cam.x=t.x-NS.VW/2;G.cam.y=t.y-NS.VH/2;
        P.x=t.x-t.w;P.y=t.y;
        const roof=pixels();
        check(covered(t),'closed roof');
        P.x=t.x;
        check(pixels()!==roof && !covered(t),'entry');
        P.x=t.x-t.w;
        t.walls[0].dead=1;
        check(pixels()!==roof && !covered(t),'broken wall');
        // Compare the WebGL scene before the flat HUD pass so an icon cannot
        // accidentally satisfy the model visibility check.
        NS.setArena(0,false);
        modelsOnly=true;
        const base={x:P.x-6,y:P.y+8,t:0};
        for(const [list,items] of [
          [G.drops,['coin','hp','xp','part','rush','magnet','ward','slow','vamp','surge'].map(kind=>({kind,pk:NS.PART_IDS[0]}))],
          [G.drops,NS.PART_IDS.map(pk=>({kind:'part',pk}))],
          [NS.PROPS,[0,1,2].map(type=>({k:'pile',type,id:type}))],
          [NS.PROPS,['food','water','can','electro','bar','pure'].map(k=>({k}))],
          [G.escorts,[{a:0,fx:0}]],
          [G.mines,[{arm:1,r:20}]],
          [G.discs,[{spin:1}]]
        ]){
          for(const item of items){
            const baseline=pixels();
            list.push({...base,...item});
            check(pixels()!==baseline,'missing 3D model '+JSON.stringify(item));
            list.pop();
          }
        }
        modelsOnly=false;
        const regions=new Set();
        for(let i=0;i<NS.ARENAS.length;i++){
          NS.setArena(i,false);
          regions.add(pixels());
          const h=NS.HAZ[0];
          G.cam.x=h.x-NS.VW/2;G.cam.y=h.y-NS.VH/2;
          P.x=h.x;P.y=h.y;
          NS.spawn(['boss','boss2','boss3'][i%3]);
          Object.assign(G.mobs.at(-1),{x:P.x+22,y:P.y,region:i});
          pixels();
          for(const t of NS.STRUCTS.filter(t=>!t.barrier)){
            const z=lens.height(t.x,t.y);
            for(const side of [-1,1])for(const edge of [-1,1]){
              const corner=lens.height(t.x+side*t.w/2,t.y+edge*t.h/2);
              check(Math.abs(corner-z)<.001,'level foundation '+i);
            }
          }
        }
        check(regions.size===6,'distinct districts');
        NS.setArena(0,false);
        NS.spawn('boss');
        const boss=G.mobs.at(-1);
        Object.assign(boss,{x:P.x,y:P.y,p2:false});
        const before=pixels();
        boss.p2=true;
        check(pixels()!==before,'boss phase');
        boss.hp=boss.max*.25;
        NS.render();
        check(!bossGauge.hidden && bossPhase.textContent==='狂暴 · 25%','boss HUD');
        NS.setArena(0,false);
        G.parts.length=G.slashes.length=G.beams.length=G.arcs.length=0;
        P.dashT=0;
        NS.render();check(layers===1 && bossGauge.hidden,'idle frame');
        G.parts.push({ring:true,x:P.x,y:P.y,s:48,c:'#ffbbbb',life:.3,max:.4});
        NS.render();check(layers===2,'ink blast');
        G.parts.length=0;
        NS.spawn('grunt');
        const victim=G.mobs.at(-1);
        Object.assign(victim,{x:P.x-20,y:P.y});
        NS.killMob(victim);
        G.parts.length=0;
        NS.render();check(layers===2,'ink fall');
        NS.setArena(0,false);
        NS.render();check(layers===1,'clear ink on arena change');
        NS.setOpt('yard',0);NS.render();
        check(canvas.hidden,'pixel option');
        NS.setOpt('yard',1);pixels();
      },disabled);
      if(!disabled){
        await page.evaluate(()=>{
          NS.G.inv.food=1;
          NS.G.slashes.push({x:NS.P.x,y:NS.P.y,a:.3,dir:1,t:.05,half:1.5,reach:46,col:'89,232,250'});
          NS.P.hp=NS.P.maxhp;
          NS.render();
          if(!fieldHp.hidden)throw Error('full health bar');
          NS.P.hp=NS.P.maxhp/2;
          NS.render();
          if(fieldHp.hidden || fieldHp.firstElementChild.style.transform!=='scaleX(0.5)')throw Error('half health bar');
          NS.P.hp=20;
          NS.useItem('food');
          NS.spawn('boss');
          NS.render();
        });
        assert.ok(await page.locator('#hudL.danger #hpTxt').count());
        assert.ok(await page.locator('#fieldHp.critical').isVisible());
        for(const [width,height] of [[640,360],[320,640],[390,844]]){
          await page.setViewportSize({width,height});
          await page.waitForFunction(()=>Math.abs(NS.VW/NS.VH-innerWidth/innerHeight)<.01);
          assert.ok(await page.evaluate(()=>{
            NS.render();
            if(yardView.getContext('webgl2').getError()!==0)return false;
            const [left,right,boss]=[hudL,hudR,bossGauge].map(e=>e.getBoundingClientRect());
            return left.right<right.left && (boss.top>=Math.max(left.bottom,right.bottom)
              || (boss.left>left.right && boss.right<right.left));
          }), 'HUD overlap at '+width);
        }
        await page.waitForFunction(()=>!yardView.hidden && yardView.height>yardView.width);
      }
      await page.close();
    }
    assert.deepEqual(errors,[]);
    console.log('六区路障、通道、墙体碰撞、3D 出图、进屋、破墙、区域、首领、画面切换、竖屏和 WebGL 回退通过');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

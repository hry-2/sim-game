#!/usr/bin/env node
// Exercise the real route / evacuation controls and resume from each checkpoint.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']}).catch(()=>chromium.launch({channel:'chrome'}));
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:960,height:540}});
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname,'../games/neon-scrapline/index.html')).href);
    await p.click('#startBtn');
    await p.evaluate(()=>{
      const check=(value,name)=>{if(!value)throw Error(name)};
      const {start,G,keys,update,render,saveRun,loadRun,nextWave}=NS;
      const click=selector=>document.querySelector(selector).click();
      const resume=()=>{saveRun();start(null,loadRun());render()};
      const dash=key=>{
        NS.P.dashCdT=0;keys[key]=keys.Space=true;update(.12);
        keys[key]=keys.Space=false;
      };
      NS.showHQ(false);
      start(77);G.wave=4;nextWave();render();
      check(G.terrain==='well'&&!yardView.hidden,'well entry');
      NS.P.x=NS.ARENA.w/2-96;
      dash('KeyA');
      check(NS.P.x>=NS.ARENA.w/2-108+NS.P.r,'well perimeter');
      G.mobs=[];NS.openShop();resume();
      check(G.terrain==='well'&&G.phase==='shop'&&!NS.STRUCTS.length,'resume well');
      const shop=loadRun();
      click('#shopGo');click('[data-route="0"]');
      update(.25);render();
      const progress=NS.P.x,remaining=G.waveT;
      resume();
      check(G.terrain==='bridge'&&G.phase==='break'&&NS.P.x===progress&&G.waveT===remaining,'resume crossing');
      const destination=G.route.arena;
      G.waveT=.001;update(.02);render();
      check(!G.terrain&&NS.ARENA_I===destination&&NS.STRUCTS.length&&!yardView.hidden,'return to district');
      start(null,shop);click('[data-exit=lift]');click('[data-exit=lift]');
      check(G.terrain==='bridge'&&G.phase==='evac','evacuation bridge');
      NS.P.y=NS.ARENA.h/2+35;
      dash('KeyS');render();
      check(NS.P.y<=NS.ARENA.h/2+46-NS.P.r,'bridge edge');
      for(let i=0;i<14;i++)NS.spawn('grunt');
      check(G.mobs.every(m=>Math.abs(m.y-NS.ARENA.h/2)<=46-m.r),'reinforcements');
      NS.setOpt('yard',0);render();check(yardView.hidden,'pixel fallback');
      NS.setOpt('yard',1);render();check(!yardView.hidden,'3D restored');
      check(!yardView.getContext('webgl2').getError(),'WebGL error');
      NS.setMode('daily');start(77);G.wave=4;nextWave();render();
      check(!G.terrain&&NS.STRUCTS.length,'fixed challenge isolation');
    });
    assert.deepEqual(errors,[]);
    console.log('深井、悬桥、冲刺边界、跨区、守梯、续玩、像素切换和固定挑战通过');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

#!/usr/bin/env node
// 真实浏览器加载异步存储。只跳过前置波次，选专精、撤离和结算走游戏代码。
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      // 不含新字段的旧档
      localStorage.setItem('ns.prof', JSON.stringify({ fame: 67, block:{day:1, jobs:[1,1,1], price:1, stock:0, home:0, shop:0, sign:0, plan:'home', last:''} }));
    });
    await page.goto(pathToFileURL(path.resolve(__dirname, '../games/neon-scrapline/index.html')).href,
      { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.NS, null, { timeout: 5000 });
    await page.evaluate(() => {
      const { G, update, start, setMode, spawn, killMob, loadRun, keys } = NS;
      const ok = (v, msg) => { if (!v) throw Error(msg); };
      const click = selector => document.querySelector(selector).click();
      function shop(wave, mode = 'free') {
        setMode(mode);
        start(17);
        Object.assign(G, { wave, budget: 0, waveT: 0, mobs: [], drops: [], scrap: 80 });
        update(.016);
        ok(G.phase === 'shop', '首领清场后进入回收站');
      }
      function lift() {
        click('[data-exit=lift]');
        ok(G.phase === 'shop', '呼叫需要确认');
        click('[data-exit=lift]');
        ok(G.phase === 'evac' && G.terrain==='bridge', '进入悬桥守梯战');
        ok(Math.abs(G.evac.x-NS.P.x)===110 && G.evac.y===NS.P.y,'守梯目标在桥面前方');
        NS.render();
      }
      ok(NS.PROF.fame === 67 && NS.PROF.block.day === 1, '旧档保留原数据');
      shop(5);
      ok(!document.querySelector('[data-path]'), '第 5 波只开放返程');
      const before = NS.PROF.scrap;
      const hunger = G.hunger;
      update(1);
      ok(G.hunger === hunger, '商店冻结生存消耗');
      click('[data-exit=safe]');
      click('[data-exit=safe]');
      ok(G.state === 'over' && NS.PROF.scrap - before === 210, '安全收工');
      shop(10);
      click('[data-path=frost]');
      lift();
      const save = loadRun();
      start(null, save);
      ok(NS.P.path === 'frost' && G.phase === 'shop' && !G.core, '续玩保留专精与回收站');
      lift();
      const e = G.evac;
      Object.assign(NS.P, { x: e.x, y: e.y, pathTimer: .01 });
      spawn('tank');
      const mob = G.mobs[0];
      Object.assign(mob, { x: e.x + 42, y: e.y });
      update(.02);
      ok(mob.frozen > 0 && e.t > 0, '冻结与守梯进度');
      NS.P.x += 60;
      const progress = e.t;
      update(.02);
      ok(e.t === progress && e.away < 20, '离圈保留进度');
      NS.P.x = e.x;
      e.t = e.need - .01;
      const bank = NS.PROF.scrap;
      update(.02);
      ok(G.won && G.liftBonus === 90 && NS.PROF.scrap - bank === 390 && !loadRun(), '撤离奖励与清档');
      shop(20);
      click('[data-path=drive]');
      lift();
      keys.Space = true;
      update(.016);
      keys.Space = false;
      for (let i=0;i<12;i++) update(.016);
      ok(G.buffs.ward > .9 && G.parts.filter(p => p.ring && p.s === 62).length === 2, '相位双爆');
      G.evac.away = .01;
      NS.P.x = G.evac.x + 55;
      update(.02);
      ok(G.endReason === 'missed' && !G.won && !G.liftBonus, '错过货梯无加成');
      shop(20);
      click('[data-path=rush]');
      lift();
      NS.P.hp = 50;
      for (let i=0;i<4;i++) { spawn('grunt'); killMob(G.mobs.at(-1)); }
      ok(NS.P.hp === 54 && G.buffs.rush === 2, '杀戮循环强化');
      for (const mode of ['daily','weekly']) {
        setMode(mode); start(17); G.wave = 10; NS.openShop();
        ok(document.getElementById('checkpoint').hidden && !NS.P.path, mode + ' 保留原规则');
      }
    });
    await page.evaluate(() => {
      const { PROF, G, start, setMode, loadProf, spawn, killMob } = NS;
      const ok = (v, msg) => { if (!v) throw Error(msg); };
      const click = selector => {
        document.querySelector(selector).click();
        if(selector==='#runBlock'){
          document.querySelector('#shiftFinish').click();
          document.querySelector('#shiftClose').click();
        }
      };
      setMode('free');
      Object.assign(PROF, { scrap: 0, parts: {}, fame: 60 });
      click('#retryBtn');
      const b = PROF.block;
      for(let i=0;i<4;i++) click('#runBlock');
      ok(PROF.scrap===80 && !PROF.parts.cap && b.stock===0, '维修单只给收入，不产建材');
      click('[data-build=home]');
      ok(!b.home && PROF.scrap===80, '只有废钢不能盖宿舍');
      click('#hqLaunch');
      ok(NS.P.targetPart==='cap', '默认追踪宿舍材料');
      spawn('grunt'); killMob(G.mobs.at(-1));
      ok(G.drops.some(d=>d.pk==='cap'),'首个目标必掉');
      NS.sweepDrops(true); NS.endRun();
      click('#retryBtn');
      click('#runBlock');
      ok(b.supplies.repair===1 && b.last.includes('翻修 1'),'首杀带回两包，营业扣一包');
      ok(PROF.parts.cap===1 && b.stock===0, '默认加工预留扩建零件');
      const beforeHome = PROF.scrap;
      click('[data-build=home]');
      ok(b.home===1 && !PROF.parts.cap && PROF.scrap===beforeHome-80, '宿舍扣料');
      click('[data-job="0"][data-by="1"]');
      click('[data-job="0"][data-by="1"]');
      ok(b.jobs[0]===2,'不能超额排班');
      // 为生产和摆摊单独准备测试库存，验证制作只扣不增。
      PROF.parts.cap=6;
      click('[data-job="2"][data-by="-1"]');
      click('#runBlock');
      ok(b.stock===3 && loadProf().block.stock===3 && PROF.parts.cap===3, '熟练装灯按实耗扣件');
      click('[data-job="2"][data-by="1"]');
      click('[data-price="0"]');
      click('#runBlock');
      ok(b.stock===2 && !PROF.parts.cap && PROF.fame===63, '惠民价售灯与库存守恒');
      click('#hqLaunch');
      ok(NS.P.targetPart === 'optic' && NS.P.maxhp === 100 && NS.P.mul.dmg === 1, '扩建目标不增强角色');
      spawn('drone'); killMob(G.mobs.at(-1));
      ok(G.drops.some(d=>d.pk==='optic'), '首次拆解目标敌人必掉');
      NS.sweepDrops(true); NS.endRun();
      ok(PROF.parts.optic >= 1 && PROF.block.stock === 2, '战利品回仓，经营库存保留');
      // 继续用本局带回的镜组扩建，避免只验证测试预置库存。
      click('#retryBtn');
      const first = PROF.parts.optic;
      click('#hqLaunch');
      spawn('drone'); killMob(G.mobs.at(-1));
      NS.sweepDrops(true); NS.endRun();
      click('#retryBtn');
      click('[data-price="1"]');
      for (let i=0; PROF.scrap<320 && i<4; i++) click('#runBlock');
      click('[data-build=home]');
      ok(b.home === 2 && PROF.parts.optic === first-1, '两次外出带回镜组用于扩建');
      for (const id of ['shop','sign','home','farm','cafe','inn','power','tailor']) {
        click('[data-plan="'+id+'"]');
        PROF.scrap = 5000;
        Object.assign(PROF.parts, { cap:10, optic:8, core:9, servo:6, fuse:6, node:6, plate:6, spore:6 });
        while (b[id]<3) {
          const prev = b[id];
          click('[data-plan="'+id+'"]');
          click('[data-build="'+id+'"]');
          ok(b[id] === prev+1,'逐级扩建 '+id);
        }
      }
      ok(!document.querySelector('[data-build=home]') && loadProf().block.home===3 && b.plan==='smelt', '三级上限');
      PROF.scrap=50000;
      PROF.parts={};
      for(const id of NS.HQ_IDS){
        for (const level of NS.HQ[id].lv) {
          const balance = PROF.scrap;
          const [part,need] = level.parts;
          ok(!NS.buyHQ(id) && PROF.scrap===balance, '缺材料不能升级 '+id);
          PROF.parts[part]=need;
          ok(NS.buyHQ(id) && !PROF.parts[part] && PROF.scrap===balance-level.c, '基地扣款扣件 '+id);
        }
        ok(!NS.buyHQ(id),'基地满级保护');
      }
      ok(!NS.craft('cell') && !NS.craft('bomb'), '只有经营资金不能制作补给');
      // 缺餐、休息、居民轮班和升级。这里保留真实的日结过程，仅预置测试库存。
      ok(b.people.length===8 && b.jobs.length===8, '宿舍和旅店共引入五位居民');
      click('[data-town=people]');
      function assign(i, job) {
        const select = document.querySelector('[data-person="'+i+'"]');
        select.value = String(job);
        select.dispatchEvent(new Event('change', { bubbles:true }));
      }
      for (let i=0;i<8;i++) assign(i,-1);
      Object.assign(b,{meals:0,veg:0,garden:false,autoBuy:false,stock:0,light:0,stage:0,streak:0});
      b.people[2].energy = 0;
      assign(2,2);
      const mood = b.people[2].mood;
      click('#runBlock');
      ok(b.people.every(p=>p.hungry) && b.people[2].mood<mood && b.people[2].energy===55,'缺餐降心情，疲惫自动休息');
      ok(b.stage===1 && b.jobs[2]===1, '灯火街坊与岗位保留');
      b.people.forEach(p=>Object.assign(p,{energy:100,mood:86,practice:0}));
      Object.assign(b,{day:4,stock:2,streetlight:true,sellFood:true,light:0});
      b.supplies.room=10;
      assign(2,-1);
      assign(3,3); assign(4,4); assign(5,5);
      const cash = PROF.scrap;
      click('#runBlock');
      ok(b.stage===2 && b.veg===4 && b.meals===0 && b.light===2 && b.stock===1,'温室、食堂、点灯和集市晋级');
      ok(b.people.every(p=>!p.hungry) && PROF.scrap-cash===4*48-18,'居民先吃饭，四位旅客入住');
      click('#runBlock');
      ok(b.streak===1 && b.light===1 && b.last.includes('外卖 1 份'), '余饭卖给街坊');
      click('#runBlock');
      ok(b.streak===2 && b.light===0,'一盏灯照三晚');
      click('#runBlock');
      ok(b.stage===3 && b.stock===0 && b.light===2 && loadProf().block.stage===3,'连续三天达标，霓虹小镇存档');
      ok(b.people[1].wishesMet===3 && loadProf().block.diary.some(line=>line.includes('巷口路灯')), '居民心愿写入街坊手记');
      const balance = PROF.scrap;
      click('#runBlock');
      ok(PROF.scrap-balance===4*60-18 && b.stage===3, '小镇旅店获得更高房价');
      click('[data-town=work]');
      Object.assign(b,{meals:0,veg:0,autoBuy:true});
      PROF.scrap=9;
      for (const p of b.people) p.energy=0;
      click('#runBlock');
      ok(PROF.scrap===1 && b.people.filter(p=>p.hungry).length===6, '补购不透支，缺粮时轮流分餐');
      for (const p of b.people) p.energy=0;
      Object.assign(b,{garden:true,autoBuy:false,day:4,meals:0,veg:0,light:0,stock:0});
      click('#runBlock');
      ok(b.people.filter(p=>p.hungry).length===5,'窗台菜免费供三人');
      for (const p of b.people) Object.assign(p,{energy:100,mood:85});
      for (const k in b.supplies) b.supplies[k]=2;
      click('[data-town=people]');
      assign(0,0); assign(6,6); assign(7,7);
      b.day=4;
      click('[data-town=supply]');
      click('[data-focus=fuel]');
      ok(Object.values(b.supplies).every(n=>n===2),'预估不扣原料');
      click('#runBlock');
      ok(b.supplies.repair===1 && b.supplies.grow===1 && !b.supplies.food && !b.supplies.room,'四种生产原料扣减');
      ok(!b.supplies.fabric && !b.supplies.fuel && b.light===5 && b.people.filter(p=>p.dressed===4).length===2,'发电与制衣');
      ok(loadProf().block.focus==='fuel','优先原料存档');
      const streetDay = b.day;
      for (const id of ['repair','shop','sign','home','farm','cafe','inn','power','tailor']) {
        click('[data-door="'+id+'"]');
        const panel = document.querySelector('#doorPanel');
        ok(!panel.hidden && panel.textContent.includes(id==='repair'?'维修铺':'Lv.3'),'店铺面板 '+id);
      }
      click('[data-door=power]');
      click('[data-shift="-1"]');
      ok(!b.jobs[6],'街景减员');
      click('[data-shift="1"]');
      ok(b.jobs[6]===1,'街景增员');
      click('[data-door=farm]');
      const transfer = document.querySelector('[data-transfer]');
      transfer.value='0';
      transfer.dispatchEvent(new Event('change',{bubbles:true}));
      ok(loadProf().block.people[0].job===3,'点店调岗存档');
      click('[data-door=sign]');
      click('[data-rate="0"]');
      ok(b.price===0 && b.day===streetDay,'店铺定价不推进时间');
      click('[data-close-door]');
      click('#hqLaunch');
      spawn('grunt'); killMob(G.mobs.at(-1));
      ok(NS.P.cargo.fuel===2 && !b.supplies.fuel,'原料返程前不入库');
      NS.endRun();
      ok(loadProf().block.supplies.fuel===2,'能源返程入库');
      setMode('daily'); start(4);
      spawn('grunt'); killMob(G.mobs.at(-1));
      ok(!NS.P.targetPart && !NS.P.cargo, '挑战隔离');
    });
    await page.evaluate(() => {
      const {G,spawn,render,hurtMob,update} = NS;
      NS.setMode('free');
      NS.start(35);
      const {P} = NS;
      G.mobs = [];
      for (const type of Object.keys(NS.MOB)) {
        spawn(type);
        const m = G.mobs.at(-1);
        m.x=P.x+48; m.y=P.y+35;
      }
      render();
      for (const m of G.mobs.filter(NS.isBoss)) {
        hurtMob(m,m.max*.55,0,0,P.x,P.y);
      }
      update(.016);
      if (G.mobs.filter(m=>m.p2).length!==3 || !G.parts.some(p=>p.impact===2))
        throw Error('首领转阶段和碎甲');
      const col='122,214,255';
      G.slashes.push({x:P.x,y:P.y,a:0,half:1,reach:32,dir:-1,t:.12,col});
      G.beams.push({x1:P.x,y1:P.y,x2:P.x+60,y2:P.y,t:.14,col});
      G.arcs.push({pts:[[P.x,P.y],[P.x+15,P.y-20],[P.x+45,P.y+10]],t:.11,col});
      render();
      for (let i=0;i<30;i++) update(1/60);
      if(G.parts.some(p=>p.impact===2)) throw Error('碎甲未按时回收');
      render();
    });
    await page.evaluate(() => {
      const {G,PROF,start,render,nextWave,update,killMob,setMode,waveSpawn,lootCache} = NS;
      const want=(ok,label)=>{if(!ok)throw Error(label);};
      setMode('free');
      for(const [i,key] of ['repair','fuel','room','grow','food','fabric'].entries()){
        document.querySelector('[data-area="'+i+'"]').click();
        want(PROF.block.focus===key,'目的地联动 '+key);
        start(77);
        want(NS.ARENA_I===i && NS.HAZ.every(h=>h.k===NS.ARENAS[i].haz),'地形 '+i);
        const cache=NS.PROPS.find(p=>p.local && p.tier==='common');
        want(cache,'街头箱 '+key);
        G.budget=3;G.spawnT=0;waveSpawn(.02);
        const unit=G.mobs.find(m=>m.region===i);
        want(unit && !NS.isBoss(unit),'区域怪 '+key);
        killMob(unit);
        want(NS.P.cargo[key]===2,'首杀 '+key);
        lootCache(cache);
        want(NS.P.cargo[key]===4 && Object.keys(NS.P.cargo).length===1,'区域开箱 '+key);
        G.mobs=[];G.wave=4;nextWave();
        const boss=G.mobs.find(NS.isBoss);
        want(boss?.region===i && G.terrain==='well','深井首领 '+key);
        want(!NS.STRUCTS.length&&!NS.HAZ.length&&!NS.PROPS.length,'清除原区碰撞 '+key);
        Object.assign(boss,{x:NS.P.x+64,y:NS.P.y,hp:boss.max*.45});
        update(.016);render();
        want(boss.p2 && G.mobs.filter(NS.isBoss).length===1,'二阶段 '+key);
        killMob(boss);
        want(NS.P.cargo[key]===8,'首领掉落 '+key);
        NS.openShop();
        document.getElementById('shopGo').click();
        want(G.phase==='route','第五波选路');
        const route=G.routes.findIndex(r=>r.arena===(i+1)%6);
        document.querySelector('[data-route="'+route+'"]').click();
        want(G.phase==='break'&&G.terrain==='bridge','选路后进入悬桥');
        const from=NS.P.x;
        update(.016);render();
        want(NS.P.x>from,'悬桥自动前进');
        G.waveT=.001;
        update(.016);render();
        want(!G.terrain && NS.STRUCTS.length && NS.ARENA_I===(i+1)%6 && NS.P.cargo[key]===8,'换区保留背包 '+key);
      }
      for(const mode of ['weekly','daily']){
        setMode(mode);start(77);
        want(NS.ARENA_I===0 && !NS.PROPS.some(p=>p.local||p.k==='pile'),'固定挑战地图隔离');
        lootCache(NS.PROPS.find(p=>p.k==='cache'));
        want(!NS.P.cargo,'固定挑战原料隔离');
      }
    });
    await page.evaluate(()=>{
      const {G,PROF,start,keys,updateSearch,render,PROPS}=NS;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const click=id=>document.querySelector(id).click();
      NS.setMode('free');
      for(const key of ['repair','fuel','room','grow','food','fabric']){
        PROF.block.focus=key;
        for(const seed of [6,11,16,19,77]){
          start(seed);
          check(PROPS.filter(p=>p.k==='pile').length===3,'三种回收点 '+key+seed);
        }
      }
      const supply=PROF.block.supplies.fabric;
      const move=p=>{
        Object.assign(NS.P,{x:p.x,y:p.y,vx:0,vy:0});
        keys.KeyE=true;
      };
      for(const p of PROPS.filter(p=>p.k==='pile')){
        move(p);render();
        const cash=G.scrap;
        updateSearch(.5);
        check(G.scrap===cash+5,'快速拾取');
        NS.P.x+=40;updateSearch(.1);move(p);
        updateSearch(.5);
        check(G.scrap===cash+5,'快速拾取不可重复');
        updateSearch(1.2);
        check(G.state==='salvage','翻找暗格');
        const time=G.t;NS.update(.5);check(G.t===time,'翻找暂停战斗');
        click('#pileScan');click('[data-pick="0"]');
        check(document.querySelector('#pileScan').disabled,'只能扫描一次');
        click('#pileLeave');
        updateSearch(2);check(G.state==='play','离开后不重复弹出');
        NS.P.x+=40;updateSearch(.1);move(p);updateSearch(2);
        check(document.querySelector('#pileScan').disabled,'扫描状态保留');
        click('[data-pick="1"]');click('[data-pick="1"]');
        check(document.querySelector('#pilePack').disabled,'取消选择');
        click('[data-pick="0"]');click('[data-pick="3"]');click('#pilePack');
        check(G.state==='play'&&NS.P.pileRecords[p.id].packed,'成功装包');
      }
      check(NS.P.setBonus&&NS.P.cargo.fabric>=3&&PROF.block.supplies.fabric===supply,'原料待入库');
      NS.saveRun();start(null,NS.loadRun());
      const qty=NS.P.cargo.fabric;
      for(const p of PROPS.filter(p=>p.k==='pile')){
        move(p);updateSearch(2);check(G.state==='play','续玩不可重复回收');
      }
      keys.KeyE=false;
      NS.endRun();
      check(PROF.block.supplies.fabric===supply+qty,'回收奖励正确返程');
      check(document.querySelector('#overGain').textContent.includes('装包 6 件'),'回收明细');
    });
    // 新档只点任务给出的操作，不预置任何资源。中途刷新验证接续。
    const fresh=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    fresh.on('pageerror',e=>errors.push(e.message));
    fresh.setDefaultTimeout(5000);
    await fresh.goto(page.url(),{waitUntil:'domcontentloaded'});
    await fresh.click('#startBtn');
    async function practiceRun(){
      await fresh.evaluate(()=>{
        const {G,update,takeUpgrade}=NS;
        if(!G.practice)throw Error('练习未启动');
        for(let j=0;j<900&&G.phase!=='shop';j++){
          if(G.state==='levelup')takeUpgrade(G.offer[0]);else update(1/60);
        }
        if(G.phase!=='shop'||!G.loot.cap)throw Error('练习未带回电容');
      });
      assert.ok(await fresh.isVisible('#lessonShop'));
      await fresh.click('#goalReturn');
      await fresh.click('#goalReturn');
      assert.ok(await fresh.isVisible('#lessonOver'));
      await fresh.click('#retryBtn');
    }
    const next=fresh.locator('.lessonBody button');
    const progress=()=>fresh.evaluate(()=>{
      const {PROF:p}=NS,b=p.block;
      return [b.sites,b.people.length,b.day,b.opening];
    });
    assert.deepEqual(await progress(),[0,0,1,0]);
    assert.ok(await fresh.evaluate(()=>{
      const p=NS.PROF,b=p.block;
      return !p.scrap&&!p.fame&&!p.ingot&&!b.meals&&!b.stock&&!b.veg&&!Object.values(b.supplies).some(Boolean)
        &&!Object.keys(p.parts).length&&!document.querySelector('#runBlock');
    }));
    assert.equal(await fresh.locator('#avenueDoors button:disabled').count(),9);
    assert.equal(await next.getAttribute('data-teach'),'launch');
    await next.click();
    await practiceRun();
    const before=await fresh.evaluate(()=>[NS.PROF.scrap,NS.PROF.parts.cap]);
    await fresh.click('[data-teach=found]');
    assert.deepEqual(await progress(),[1,0,1,0]);
    await fresh.reload({waitUntil:'domcontentloaded'});
    await fresh.click('#contBtn');
    await fresh.click('[data-profile="1"]');
    assert.deepEqual(await progress(),[1,0,1,0]);
    assert.deepEqual(await fresh.evaluate(()=>[NS.PROF.scrap,NS.PROF.parts.cap]),[before[0]-10,before[1]-1]);
    await fresh.click('[data-teach=invite]');
    assert.deepEqual(await progress(),[1,1,1,0]);
    await fresh.click('[data-teach=post]');
    await fresh.click('[data-teach=day]');
    await skipDay(fresh);
    assert.deepEqual(await progress(),[1,1,2,1]);
    for(let i=0;i<10&&await fresh.evaluate(()=>NS.PROF.block.opening!=null);i++){
      const k=await next.getAttribute('data-teach');
      await next.click();
      if(k==='launch')await practiceRun();
    }
    assert.deepEqual(await progress(),[3,3,2,undefined]);
    assert.deepEqual(await fresh.evaluate(()=>NS.PROF.block.people.map(p=>p.job)),[0,1,2]);
    const level=id=>fresh.locator('[data-stage="'+id+'"]');
    const info=fresh.locator('#stageInfo');
    await level(0).click();
    assert.match(await info.innerText(),/初始设施/);
    await level(1).click();
    assert.match(await info.innerText(),/居民 3 \/ 4[\s\S]*温室每天多收/);
    await fresh.click('[data-stage-go="farm"]');
    assert.equal(await fresh.getAttribute('[data-plan="farm"]','aria-pressed'),'true');
    await level(2).click();
    assert.match(await info.innerText(),/街角食堂[\s\S]*夜市灯牌/);
    await level(3).click();
    assert.match(await info.innerText(),/连续达标 0 \/ 3 晚[\s\S]*今晚缺灯/);
    await fresh.click('[data-stage-go="lighting"]');
    assert.ok(await fresh.evaluate(()=>document.activeElement.dataset.policy==='streetlight'));
    await level(3).click();
    assert.ok(await info.isHidden());
    await level(1).click();
    await fresh.click('[data-stage-go="home"]');
    await fresh.click('[data-stage-go="work"]');
    assert.equal(await fresh.evaluate(()=>NS.PROF.block.day),2);
    await level(1).click();
    async function skipDay(p){
      await p.click('#shiftFinish');
      await p.click('#shiftClose');
    }
    const resumeAction=await next.getAttribute('data-teach');
    await fresh.click('[data-teach=hide]');
    await fresh.reload({waitUntil:'domcontentloaded'});
    await fresh.click('#contBtn');
    await fresh.click('[data-profile="1"]');
    await fresh.click('[data-teach=resume]');
    assert.equal(await next.getAttribute('data-teach'),resumeAction);
    for(let i=0;i<24;i++){
      const k=await next.getAttribute('data-teach');
      await next.click();
      if(k==='day')await skipDay(fresh);
      if(k==='finish')break;
      if(k!=='launch')continue;
      await practiceRun();
    }
    assert.ok(await fresh.evaluate(()=>{
      const b=NS.loadProf().block;
      return b.firstHarvest&&b.lessonOff&&b.home&&b.farm&&b.jobs[3]&&b.day>1;
    }));
    await fresh.click('[data-teach=fold]');
    await fresh.reload({waitUntil:'domcontentloaded'});
    await fresh.click('#contBtn');
    await fresh.click('[data-profile="1"]');
    await fresh.click('[data-teach=expand]');
    const town=await fresh.evaluate(()=>{
      const {PROF,G}=NS,b=PROF.block,chapters=new Set();
      let lamp=false,blackout=false;
      for(let i=0;i<100;i++){
        if(!blackout&&b.inn>=2){
          blackout=true;
          b.stock=b.light=PROF.parts.cap=0;
          document.querySelector('[data-teach=fold]').click();
          document.querySelector('[data-teach=expand]').click();
        }
        const btn=document.querySelector('.lessonBody button'),action=btn.dataset.teach;
        chapters.add(document.querySelector('.lessonTop b').textContent);
        if(action==='diary')break;
        const plan=b.plan;
        btn.click();
        if(action==='day'){
          document.querySelector('#shiftFinish').click();
          document.querySelector('#shiftClose').click();
        }
        if(!action.startsWith('sortie'))continue;
        if(G.practice)throw Error('主线误入练习');
        if(action==='sortie:lamp'){
          lamp=true;
          if(NS.P.targetPart!=='cap')throw Error('街灯未追踪电容');
        }
        const kind={cap:'grunt',optic:'drone',servo:'tank',core:'boss'}[NS.P.targetPart];
        NS.spawn(kind);NS.killMob(G.mobs.at(-1));NS.sweepDrops(true);NS.endRun();
        document.querySelector('#retryBtn').click();
        if(b.plan!==plan)throw Error('出战覆盖扩建计划');
      }
      const saved=NS.loadProf().block;
      return [saved.stage,saved.streak,chapters.size,saved.storyStarted,lamp];
    });
    assert.deepEqual(town,[3,3,5,true,true]);
    await level(3).click();
    assert.match(await info.innerText(),/已解锁[\s\S]*3 \/ 3 晚[\s\S]*12 废钢/);
    await level(3).click();
    // 使用同一手机页面，通过实际任务按钮推进边界存档。
    const edge=await fresh.evaluate(()=>{
      const {PROF,syncHQ}=NS,b=PROF.block;
      const button=()=>document.querySelector('.lessonBody button');
      const chapter=()=>document.querySelector('.lessonTop b').textContent;
      function setup(jobs,fields={},energy=100){
        PROF.parts={cap:1};
        PROF.scrap=0;
        Object.assign(b,{stage:2,streak:0,firstSupper:true,home:2,inn:2,cafe:1,sign:1,farm:1,
          stock:0,light:0,meals:20,veg:10,streetlight:true,plan:'inn',...fields});
        b.people=jobs.map(job=>({job,energy,mood:80,practice:0}));
        b.jobs=Array.from({length:8},(_,i)=>jobs.filter(j=>j===i).length);
        syncHQ();
      }
      function advance(btn=button()){
        btn.click();
        if(document.querySelector('#business').open){
          document.querySelector('#shiftFinish').click();
          document.querySelector('#shiftClose').click();
        }
      }
      const tired=[{}, {meals:0,veg:0}].map(fields=>{
        setup([0,1,2,3,4,5],fields,5);
        const day=b.day,action=button().dataset.teach;
        advance();
        const recovered=b.people.every(p=>p.energy>=12);
        advance();
        return [action,recovered,b.day-day,b.streak];
      });
      setup([0,1,2,3,-1],{stage:1,inn:0,firstSupper:false});
      advance(document.querySelector('#runBlock'));
      const early=[b.stage,chapter(),b.firstSupper];
      advance();
      advance();
      early.push(NS.loadProf().block.firstSupper,chapter());
      setup([0,1,3,4,5],{home:1});
      const route=[button().dataset.teach];
      advance();
      route.push(b.plan);
      PROF.parts.optic=2;
      PROF.scrap=320;
      syncHQ();
      advance();
      route.push(b.home,b.people.length,PROF.scrap,chapter());
      // 只剩厨师和种植员能上班时，不能把他们调去装灯再调回来。
      setup([0,1,2,3,4,5],{},5);
      b.people[3].energy=b.people[4].energy=80;
      syncHQ();
      const partial=button().dataset.teach;
      // 若高价方案已经能直接开工，优先使用现有库存。
      setup([0,1,3,4,5],{home:1});
      PROF.parts.core=2;
      PROF.scrap=980;
      syncHQ();
      return {tired,early,route,partial,ready:button().dataset.teach};
    });
    assert.deepEqual(edge.tired,[['day',true,2,1],['day',true,2,1]]);
    assert.equal(edge.partial,'day');
    assert.equal(edge.ready,'build:inn');
    assert.deepEqual(edge.early,[2,'主线 1 / 4 · 第一桌热饭',false,true,'主线 3 / 4 · 车站来客']);
    assert.deepEqual(edge.route,['plan:home','home',2,6,0,'主线 4 / 4 · 三夜灯火']);
    await fresh.click('#hqLaunch');
    assert.equal(await fresh.evaluate(()=>NS.G.practice),false);
    await fresh.close();
    // 旧版单据点 + 未结算战斗。开新档、刷新，再从选档页直接读旧战斗。
    const slots=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    slots.setDefaultTimeout(5000);
    slots.on('pageerror',e=>errors.push(e.message));
    await slots.addInitScript(()=>{
      if(!localStorage.getItem('ns.bundle.v1'))localStorage.setItem('ns.prof',JSON.stringify({
        scrap:321,parts:{optic:4},block:{day:12,home:1,farm:1,shop:0,sign:0,price:1,stock:2,
          stage:1,firstHarvest:true,storyStarted:true,plan:'cafe',jobs:[1,1,1,1],supplies:{food:6}}
      }));
    });
    await slots.goto(page.url(),{waitUntil:'domcontentloaded'});
    const openTown=async id=>{
      await slots.click('#contBtn');
      if(id===10)assert.match(await slots.innerText('[data-profile="10"]'),/未开发空地[\s\S]*0 人/);
      await slots.click('[data-profile="'+id+'"]');
    };
    const snapshot=()=>slots.evaluate(()=>{
      const {scrap,parts,block:b}=NS.PROF;
      return [scrap,parts,b.supplies.food,b.day,b.home,b.farm,b.people.map(p=>p.job),b.stage,!!b.storyStarted,NS.loadSaves().length];
    });
    await openTown(1);
    const legacy=[321,{optic:4},6,12,1,1,[0,1,2,3],1,true,0];
    assert.deepEqual(await snapshot(),legacy);
    await slots.click('#hqLaunch');
    await slots.evaluate(()=>{
      NS.G.loot.optic=2;
      NS.P.cargo={food:3};
      if(!NS.saveRun())throw Error('旧战斗未保存');
      NS.backToTitle();
    });
    // 模拟只有 ns.run、尚无多战斗列表的早期版本。
    await slots.addInitScript(()=>{
      if(sessionStorage.getItem('singleRunTest'))return;
      const bundle=JSON.parse(localStorage.getItem('ns.bundle.v1'));
      if(!bundle['ns.run'])throw Error('缺少旧版战斗记录');
      delete bundle['ns.saves.v1'];
      localStorage.setItem('ns.bundle.v1',JSON.stringify(bundle));
      sessionStorage.setItem('singleRunTest','1');
    });
    await slots.reload({waitUntil:'domcontentloaded'});
    await slots.click('#startBtn');
    const empty=[0,{},0,1,0,0,[],0,false,0];
    const initial=[0,{},0,1,0,0,[0,1,2],0,false,0];
    // 单独预置三人班次测结算和切档。上方开荒流程使用真实战利品。
    const seedWorkers=async()=>{
      assert.deepEqual(await snapshot(),empty);
      await slots.evaluate(()=>{
        const b=NS.PROF.block;
        delete b.opening;
        Object.assign(b,{sites:3,people:[0,1,2].map(job=>({job,energy:100,mood:70,practice:0})),jobs:[1,1,1,0,0,0,0,0]});
        NS.PROF.fame=60;
        NS.saveProf();NS.syncHQ();
      });
    };
    await seedWorkers();
    assert.deepEqual(await snapshot(),initial);
    assert.equal(await slots.getAttribute('.lessonBody button','data-teach'),'day');
    await slots.click('.lessonBody button');
    await slots.click('#shiftPause');
    assert.deepEqual(await snapshot(),initial);
    const paused=await slots.textContent('#shiftTime');
    await slots.click('[data-speed="4"]');
    await slots.waitForTimeout(350);
    assert.equal(await slots.textContent('#shiftTime'),paused);
    await slots.click('#shiftPause');
    await slots.waitForFunction(()=>document.querySelector('#shiftCash').textContent==='+38');
    assert.deepEqual(await snapshot(),initial);
    await slots.click('#shiftPause');
    await slots.reload({waitUntil:'domcontentloaded'});
    await openTown(2);
    assert.equal(await slots.textContent('#shiftPause'),'继续');
    assert.equal(await slots.textContent('#shiftCash'),'+38');
    await slots.click('#shiftFinish');
    assert.match(await slots.textContent('#shiftBook'),/净收入 \+20/);
    await slots.evaluate(()=>document.querySelector('#shiftFinish').click());
    await slots.click('#shiftClose');
    const second=await snapshot();
    assert.ok(second[0]>0&&second[3]===2);
    await slots.reload({waitUntil:'domcontentloaded'});
    await slots.click('#contBtn');
    assert.equal(await slots.locator('[data-profile]').count(),2);
    await slots.click('[data-town-slot="1"] [data-save]');
    await slots.evaluate(()=>NS.endRun());
    await slots.click('#retryBtn');
    const returned=await snapshot();
    assert.ok(returned[0]>=321);
    assert.deepEqual(returned.slice(1),[{optic:6},9,...legacy.slice(3)]);
    await slots.click('#hqBack2');
    await openTown(2);
    assert.deepEqual(await snapshot(),second);
    await slots.click('#hqBack2');
    await slots.click('#startBtn');
    assert.deepEqual(await snapshot(),empty);
    for(let i=4;i<=10;i++){
      await slots.click('#hqBack2');
      await slots.click('#startBtn');
      assert.equal(await slots.textContent('#hqScrap'),'0');
    }
    await slots.reload({waitUntil:'domcontentloaded'});
    await openTown(1);
    assert.deepEqual(await snapshot(),returned);
    await slots.click('#hqBack2');
    await openTown(10);
    await seedWorkers();
    assert.deepEqual(await snapshot(),initial);
    // 新档缺电容。换岗只改计划，撤销恢复原岗位，营业才结算。
    await slots.click('[data-town="people"]');
    const shift=slots.locator('.shiftGuide');
    assert.match(await shift.innerText(),/缺电容[\s\S]*小满[\s\S]*入 \+20 → \+58/);
    await slots.click('[data-suggest="1"]');
    assert.equal(await slots.inputValue('[data-person="1"]'),'0');
    assert.deepEqual(await snapshot(),[0,{},0,1,0,0,[0,0,2],0,false,0]);
    await slots.click('[data-undo-shift]');
    assert.deepEqual(await snapshot(),initial);
    await slots.selectOption('[data-person="1"]','-1');
    assert.match(await shift.innerText(),/装灯 → 休息/);
    await slots.click('[data-undo-shift]');
    await slots.click('[data-town="work"]');
    await slots.click('[data-suggest="1"]');
    await slots.click('#runBlock');
    await slots.click('[data-speed="2"]');
    assert.equal(await slots.getAttribute('[data-speed="2"]','aria-pressed'),'true');
    await slots.click('[data-speed="4"]');
    await slots.waitForSelector('#shiftClose',{timeout:20000});
    await slots.click('#shiftClose');
    assert.deepEqual(await snapshot(),[58,{},0,2,0,0,[0,0,2],0,false,0]);
    assert.equal(await slots.locator('[data-undo-shift]').count(),0);
    await slots.click('#runBlock');
    await slots.click('[data-speed="4"]');
    await slots.waitForSelector('#shiftOffer',{timeout:8000});
    await slots.click('#shiftOffer');
    await slots.click('#shiftPause');
    await slots.click('[data-pan="1"]');
    assert.equal(await slots.getAttribute('#shiftFollow','aria-pressed'),'false');
    const expected=Number(await slots.textContent('#shiftNet'));
    await slots.click('#shiftFinish');
    assert.match(await slots.textContent('#shiftBook'),/小费 8/);
    assert.equal((await snapshot())[0],58+expected);
    await slots.click("#shiftClose");
    // 首日停电，摊主最多卖 3 盏。常价卖 3 盏比高价卖 1 盏收入高。
    await slots.evaluate(()=>{
      const {PROF}=NS,b=PROF.block;
      Object.assign(b,{day:1,stock:3,light:0,meals:0,veg:0,streetlight:false,plan:'home'});
      b.people.forEach((p,i)=>Object.assign(p,{job:i,energy:100,mood:70}));
      b.jobs=[1,1,1,0,0,0,0,0];
      PROF.scrap=50; PROF.parts.cap=1; PROF.fame=60;
      NS.syncHQ();
    });
    await slots.click('[data-strategy="1"]');
    assert.equal(await slots.getAttribute('[data-price="1"]','aria-pressed'),'true');
    assert.equal(await slots.isChecked('[data-policy="streetlight"]'),false);
    assert.match(await slots.innerText('[data-price="1"]'),/灯款 174/);
    assert.match(await slots.innerText('[data-price="2"]'),/灯款 78/);
    assert.match(await slots.innerText('.businessOptions'),/预留 1 组/);
    await slots.click('[data-strategy="0"]');
    assert.ok(await slots.isChecked('[data-policy="streetlight"]'));
    assert.match(await slots.innerText('[data-price="1"]'),/灯款 116/);
    await slots.click('[data-strategy="2"]');
    assert.equal(await slots.getAttribute('[data-price="0"]','aria-pressed'),'true');
    await slots.click('[data-policy="garden"]');
    assert.match(await slots.innerText('.businessOptions'),/买 3 份，花 12/);
    assert.match(await slots.innerText('.strategyPanel'),/自定义/);
    assert.deepEqual(await slots.evaluate(()=>{
      const p=NS.loadProf();
      return [p.block.price,p.block.day,p.scrap,p.parts.cap,p.block.stock,p.block.garden,p.block.sellFood];
    }),[0,1,50,1,3,false,false]);
    await slots.evaluate(()=>{
      const b=NS.PROF.block;
      Object.assign(b,{inn:1,cafe:1,tailor:1,meals:12,veg:5});
      b.supplies.fabric=1;
      b.people.forEach((p,i)=>p.job=[4,5,7][i]);
      b.jobs=[0,0,0,0,1,1,0,1];
      NS.syncHQ();
    });
    await slots.click('[data-strategy="1"]');
    assert.match(await slots.innerText('.businessOptions'),/卖出 1 件/);
    assert.match(await slots.innerText('.businessOptions'),/卖 4 份，收入 64/);
    await slots.click('[data-strategy="2"]');
    assert.match(await slots.innerText('.businessOptions'),/自用 1 件/);
    assert.equal(await slots.isChecked('[data-policy="sellFood"]'),false);
    const projected=Number((await slots.innerText('.strategyNow')).match(/净收入 ([+-]?\d+)/)[1]);
    await slots.click('#runBlock');
    await skipDay(slots);
    assert.deepEqual(await slots.evaluate(()=>[NS.PROF.scrap,NS.PROF.block.day,NS.PROF.block.supplies.fabric]),[50+projected,2,0]);
    await slots.evaluate(()=>{
      const b=NS.PROF.block;
      Object.assign(NS.PROF,{scrap:80,parts:{cap:1}});
      b.home=0;
      NS.syncHQ();
    });
    await slots.click('[data-door="home"]');
    await slots.click('[data-construct]');
    assert.equal(await slots.textContent('[data-build="home"]'),'确认建造宿舍');
    assert.equal(await slots.evaluate(()=>NS.PROF.scrap),80);
    await slots.click('[data-build="home"]');
    assert.match(await slots.innerText('.builtNotice'),/消耗 80 废钢/);
    assert.deepEqual(await slots.evaluate(()=>[NS.PROF.block.home,NS.PROF.scrap,NS.PROF.parts.cap]),[1,0,0]);
    await slots.click('[data-visit="home"]');
    assert.match(await slots.innerText('#doorPanel'),/升级宿舍 Lv.2/);
    await slots.click('[data-construct]');
    assert.ok(await slots.isDisabled('[data-build="home"]'));
    await slots.click('[data-find-part="2"]');
    assert.equal(await slots.evaluate(()=>NS.PROF.block.focus),'room');
    await slots.click('[data-base-list]');
    assert.ok(await slots.isVisible('#hqBuild'));
    await slots.click('[data-track-hq="smelt"]');
    await slots.click('[data-track-hq="smelt"]');
    assert.ok(await slots.isVisible('[data-build="smelt"]'));
    await slots.click('[data-base-list]');
    await slots.click('#toNeighborhood');
    await slots.click('[data-plan="farm"]');
    await slots.click('[data-earn]');
    assert.ok(await slots.isVisible('.shiftGuide'));
    await slots.close();

    assert.deepEqual(errors, []);
    console.log('霓虹废钢线 · 回收点、扫描装包、零资源开荒、招募与首日营业、街区建造、基地跳转、三种经营方案、定价和策略试算、实时营业、暂停续营、倍速打烊、指路小费、独立据点、旧档续战、跨档结算、手机新手教学、等级详情与跳转、换岗预估与撤销、四章建镇主线、疲劳轮休、提前扩建、路线选择、六区搜刮、首领两阶段、技能渲染、战斗建材、基地升级、小镇晋级、居民供餐、产业联动、专精、回收站、续玩、返程结算和固定挑战检查通过');
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });

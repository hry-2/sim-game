const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch().catch(()=>chromium.launch({channel:'chrome'}));
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(4000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      if(localStorage.getItem('ns.bundle.v1'))return;
      const data={'ns.activeTown':'2'};
      for(const suffix of ['', '.2']){
        const run={v:2,saveId:'test'+suffix,G:{wave:3},P:{lv:2}};
        data['ns.prof'+suffix]=JSON.stringify({scrap:suffix?222:111});
        data['ns.run'+suffix]=JSON.stringify(run);
        data['ns.saves.v1'+suffix]=JSON.stringify([run]);
      }
      localStorage.setItem('ns.bundle.v1',JSON.stringify(data));
    });
    const bundle=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ns.bundle.v1')));
    const click=s=>page.click(s);
    const remove=async selector=>{
      await click(selector);
      await click('#confirmDelete');
      await page.locator(selector).waitFor({state:'detached'});
    };
    await page.goto(pathToFileURL(path.resolve(__dirname,'../games/neon-scrapline/index.html')).href);
    await click('#contBtn');
    await click('[data-delete-town="2"]');
    await click('#saveDelete [value="cancel"]');
    assert.equal(await page.locator('[data-profile]').count(),2);
    await remove('[data-town-slot="1"] [data-del]');
    assert.equal((await bundle())['ns.run'],undefined);
    assert.equal(await page.locator('[data-profile]').count(),2);
    await remove('[data-delete-town="2"]');
    const data=await bundle();
    assert.equal(data['ns.activeTown'],'1');
    for(const key of ['ns.prof.2','ns.run.2','ns.saves.v1.2'])assert.equal(data[key],undefined);
    await page.reload();
    await click('#contBtn');
    assert.match(await page.innerText('[data-profile="1"]'),/111 废钢/);
    await remove('[data-delete-town="1"]');
    await page.reload();
    await click('#contBtn');
    assert.equal(await page.locator('[data-profile]').count(),0);
    await click('#saveBack');
    await click('#startBtn');
    await page.waitForSelector('#hqScrap');
    assert.equal(await page.textContent('#hqScrap'),'0');
    assert.deepEqual(errors,[]);
    console.log('取消、单删战斗、删除当前据点、旧档保留、清空后刷新和重新开荒通过');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

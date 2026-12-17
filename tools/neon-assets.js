// Run node tools/neon-assets.js --write after changing the game page or its scripts.
const {readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const game='games/neon-scrapline/';

function versionNeonAssets(write=false){
  // Process the entry link last so its hash includes the updated script URLs.
  for(const [page,assets] of [
    [game+'index.html',['./terrain-models.js','./yard3d.js']],
    [game+'art-demo.html',['yard3d.js','art-demo.js']],
    [game+'terrain-demo.html',['terrain-models.js','yard3d.js','terrain-demo.js']],
    ['index.html',[game+'index.html']],
  ]){
    const file=path.resolve(root,page);
    const original=readFileSync(file,'utf8');
    let html=original;
    for(const asset of assets){
      const bytes=readFileSync(path.resolve(path.dirname(file),asset));
      const hash=createHash('sha256').update(bytes).digest('hex').slice(0,12);
      const prefix=(asset.endsWith('.js')?'src':'href')+'="'+asset;
      const start=html.indexOf(prefix);
      if(start<0)throw Error('Missing '+asset+' in '+page);
      const end=html.indexOf('"',start+prefix.length);
      if(end<0 || !/^(?:\?v=[a-f0-9]+)?$/.test(html.slice(start+prefix.length,end)))
        throw Error('Unexpected URL for '+asset);
      html=html.slice(0,start)+prefix+'?v='+hash+html.slice(end);
    }
    if(html===original)continue;
    if(!write)throw Error(page+' 引用版本过期，请运行 node tools/neon-assets.js --write');
    writeFileSync(file,html);
  }
}
module.exports=versionNeonAssets;
if(require.main===module)versionNeonAssets(process.argv.includes('--write'));

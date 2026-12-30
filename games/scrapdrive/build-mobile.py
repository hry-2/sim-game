"""Bundle the journey and its wardrobe for offline play without a web server."""
from pathlib import Path
import json
import re
import sys

root = Path(__file__).resolve().parent

def inline(page):
    html = (root / page).read_text()
    def script(match):
        js = (root / match[1].split('?')[0]).read_text().replace('</script', r'<\/script')
        return '<script>' + js + '</script>'
    return re.sub(r'<script src="([^"]+)"></script>', script, html)

game = inline('trip.html')
game = re.sub(r'<link rel="stylesheet" href="trip\.css(?:\?v=[a-f0-9]+)?">', lambda _:
                    '<style>' + (root / 'trip.css').read_text() + '</style>', game)
game = game.replace('new URLSearchParams(location.search)', "new URLSearchParams(location.search || '?journey')")
soup = '--soup' in sys.argv[2:]
sunset = '--sunset' in sys.argv[2:]
daily = sunset or soup or '--daily' in sys.argv[2:]
if daily or '--mechanic' in sys.argv[2:]:
    game = game.replace('salt-road.journey.v1', 'salt-road.mechanic.v1')
    game += '''<script>
if(!tripSave.open){
 travel=136
 levels[5]=1
 refresh()
 workshop.attach()
 for(let i=0;i<2;i++){
  const tire={k:1,p:model(1),l:1}
  bag.push(tire)
  stow(tire)
 }
 journey.update(0)
 updateWorld(0)
 expedition.tick(0)
 $('factoryBtn').click()
}
</script>'''
if daily:
    game = game.replace('salt-road.mechanic.v1','salt-road.daily.v1')
    game = game.replace(" $('factoryBtn').click()\n}\n</script>", ''' const state=livingRoom.snapshot()
 state.crew.joined=true
 state.layout=[[9,-.64,-.96,0],[10,-.24,-1.13,0],[24,.62,-.23,-1.57],[19,-.64,.44,1.57],[26,.62,-1.1,0],[11,0,.24,0],[6,.63,.71,0],[7,.65,1.05,0],[8,-.57,1.09,0]]
 state.owned=state.layout.map(a=>a[0]).concat(18)
 livingRoom.restore(state)
 $('houseBtn').click()
}
</script>''')
if soup:
    game = game.replace('salt-road.daily.v1','salt-road.soup.v1')
if sunset:
    game = game.replace('salt-road.daily.v1','salt-road.sunset.v1')
    game = game.replace(" $('houseBtn').click()\n}\n</script>", "}\nlivingRoom.previewClock()\n</script>")
repair = '--repair' in sys.argv[2:]
if repair or '--market' in sys.argv[2:] or '--loot' in sys.argv[2:]:
    game = game.replace('salt-road.journey.v1','salt-road.market.v1')
    game += '''<script>
if(!tripSave.open){
 travel=360
 const tire={k:1,p:model(1),l:1}
 bag.push(tire)
 stow(tire)
 journey.update(0)
 updateWorld(0)
 expedition.tick(0)
 expedition.enterExit()
}
</script>'''
if '--loot' in sys.argv[2:]:
    game = game.replace('salt-road.market.v1','salt-road.loot.v1')
if repair:
    game = game.replace('salt-road.market.v1','salt-road.repair.v1')
    game = game.replace(' travel=360\n const tire=', ''' travel=360
 levels[5]=1
 refresh()
 workshop.attach()
 for(const id of ['motor','fridge'])marketDevice(id).condition='fault'
 const tire=''')
if '--fork' in sys.argv[2:]:
    game = game.replace('salt-road.journey.v1','salt-road.fork.v1')
    game += '''<script>
const retryFork=document.createElement('button')
retryFork.id='forkRetry';retryFork.hidden=true
retryFork.textContent='重试岔路'
retryFork.onclick=()=>{if(confirm('重置本试玩存档，回到同一个岔路口？'))tripSave.restart(journey.number)}
$('hud').append(retryFork)
if(!tripSave.open){
 travel=220
 livingRoom.restore({...livingRoom.snapshot(),furthest:travel})
 offset.value=travel
 verge.position.z=(travel+20)%60-20
 nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
 levels[5]=1
 refresh()
 journey.update(0)
 updateWorld(0)
 expedition.tick(0)
}
</script>'''
if '--tire' in sys.argv[2:]:
    game = game.replace('salt-road.journey.v1','salt-road.tire.v1')
    game = game.replace('tripSave.read()||', '929917||').replace('journey.init();tripSave.init()', 'journey.init()')
    game += '''<script>
travel=136;offset.value=travel;levels[5]=1;refresh();workshop.attach()
for(let i=0;i<2;i++){
 const tire={k:1,p:model(1),l:1}
 bag.push(tire);stow(tire)
}
const trialRoom=livingRoom.snapshot()
trialRoom.crew.joined=true
trialRoom.owned=[9];trialRoom.layout=[[9,-.64,-.96,0]]
trialRoom.furthest=travel
livingRoom.restore(trialRoom)
journey.update(0);updateWorld(0);expedition.tick(0)
$('factoryBtn').click()
</script>'''
if '--raid' in sys.argv[2:]:
    game = game.replace("new URLSearchParams(location.search || '?journey')", "new URLSearchParams('?journey')")
    game = game.replace('tripSave.read()||', '929917||').replace('journey.init();tripSave.init()', 'journey.init()')
    game = game.replace('salt-road.journey.v1','salt-road.raid.v1')
    for source in ('raid-road.js', 'raid-trade.js', 'raid-loot.js', 'raid.js'):
        game += '<script>' + (root / source).read_text() + '</script>'
if '--cargo' in sys.argv[2:]:
    game = game.replace('salt-road.journey.v1', 'salt-road.cargo.v1')
    game = game.replace('tripSave.read()||', '929917||').replace('journey.init();tripSave.init()', 'journey.init()')
    game += '''<script>
travel=52
offset.value=travel
verge.position.z=(travel+20)%60-20
nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
for(let i=0;i<2;i++){
 const part={k:2,l:1,p:model(2)}
 bag.push(part);stow(part)
}
count=2
journey.update(0)
updateWorld(0)
expedition.tick(0)
openShop('试装 · 车斗已满，试试合成或拆解',0)
</script>'''
if '--wreck' in sys.argv[2:]:
    game = game.replace('salt-road.journey.v1','salt-road.wreck.v1')
    game = game.replace('tripSave.read()||', '929919||').replace('journey.init();tripSave.init()', 'journey.init()')
    game += '''<script>
travel=44.4
pos=-1.16
offset.value=travel
verge.position.z=(travel+20)%60-20
nextStrip.position.z=verge.position.z+(verge.position.z>10?-60:60)
journey.update(0)
updateWorld(0)
expedition.tick(0)
expedition.enterExit(true)
</script>'''
if '--garage' in sys.argv[2:]:
    # Disposable workbench. Never read, save or restart the player's journey.
    game = game.replace('salt-road.journey.v1', 'salt-road.garage.v1')
    game = game.replace('tripSave.read()||', '0||').replace('journey.init();tripSave.init()', 'journey.init()')
    game += '''<script>
levels[1]=levels[3]=1
shelves=2
refresh()
for(const [k,l] of [[2,3],[1,1],[0,3],[4,3],[3,3],[1,3]]){
 const part={k,l,p:model(k)}
 bag.push(part);stow(part)
}
journey.update(0)
updateWorld(0)
openShop('试装台 · 点车上标记选件，刷新重置',0)
</script>'''
wardrobe = json.dumps(inline('outfit.html'), ensure_ascii=False).replace('<', r'\u003c')
game += """<script>
const wardrobePage = new Blob([%s], {type:'text/html;charset=utf-8'})
document.querySelector('a[href="outfit.html"]').href = URL.createObjectURL(wardrobePage)
</script>""" % wardrobe
Path(sys.argv[1] if len(sys.argv)>1 else 'salt-road-mobile.html').write_text(game)

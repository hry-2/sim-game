'use strict'
// Journey-local progress. Furniture comes from the real layout, never the showroom.
function createMissions(route,pause,clearRoute){
 const board=$('missionBoard'),button=$('missionBtn'),list=$('missionList')
 const effects={slots:0,reach:0,carry:1,tools:1,accel:1}
 const salvaged=new Set()
 const shelter=route.find(6)
 const cats=[6,7,8]
 const wish=route.wish
 const itemNames=items=>items.map(k=>types[k]).join('、')
 const placed=items=>items.filter(k=>livingRoom.placed(k)).length
 const nearbyWreck=()=>[...route.wrecks()].filter(w=>!salvaged.has(w.donor)).sort((a,b)=>Math.abs(a.s-travel)-Math.abs(b.s-travel))[0]
 function at(s,name){
  const delta=s-travel
  return Math.abs(delta)<7?name+' · 已到达':(delta<0?'回程 ':'前方 ')+Math.round(Math.abs(delta))+' m · '+name
 }
 function furnitureHint(items){
  const missing=items.filter(k=>!livingRoom.owns(k)).sort((a,b)=>Math.abs(route.find(a).s-travel)-Math.abs(route.find(b).s-travel))[0]
  if(missing!=null){
   const h=route.find(missing)
   return Math.abs(travel-h.s)<7?'右侧进屋拿'+types[missing]:at(h.s,h.name)
  }
  if(placed(items)<items.length)return '打开车厢摆放'+types[items.find(k=>!livingRoom.placed(k))]
  return at(64,'挂上生活拖车')
 }
 function salvageHint(){
  const wreck=nearbyWreck()
  if(!wreck)return '沿路找下一辆废车'
  return Math.abs(wreck.s-travel)<7?'拆轮胎或车门，搬回车斗':at(wreck.s,'废车')
 }
 const rewards={
  rack:['折叠货架','车斗多 2 格',()=>effects.slots+=2],
  wrench:['电动扳手','拆车用时缩短 35%',()=>effects.tools=.65],
  boots:['搬运背带','负重步速提高 50%',()=>effects.carry=1.5],
  arm:['加长吊臂','拾取距离增加 1.5 米',()=>effects.reach+=1.5],
  gear:['低速齿轮','起步加速提高 25%',()=>effects.accel*=1.25],
  steel:['回收钢材','立即获得 4 材料',()=>metal+=4],
  crates:['车顶箱','车斗多 3 格',()=>effects.slots+=3],
  cable:['加长绞索','拾取距离增加 2 米',()=>effects.reach+=2],
  fuel:['高效燃料','加速提高 20%',()=>effects.accel*=1.2],
  kit:['工具包','立即获得 6 材料',()=>metal+=6]
 }
 const jobs=[
  {name:'第一件战利品',desc:'从任意废车拆下轮胎或车门，亲手搬回车斗。吊回发动机也算。',count:()=>salvaged.size,total:1,hint:salvageHint,offers:['rack','wrench']},
  {name:'把家挂上车',desc:'64 米处，从拖车旁开过去，再倒车让两个黄圈重合，停稳挂接。',count:()=>+wagon.visible,total:1,hint:()=>at(64,'生活拖车'),offers:['boots','arm']},
  {name:'告别原厂',desc:'安装任意 2 级或更好的零件。可在 98、398、698 米的紫箱里挑选，也可以合成。',count:()=>+levels.slice(0,5).some(l=>l>=2),total:1,hint:()=>{
   const station=route.stations.find(s=>s.claimed==null&&s.s>=travel-8)
   return bag.some(o=>o.l>=2)?'打开改装，安装高级零件':station?at(station.s,'稀有零件箱'):'改装里合成并安装 2 级件'
  },offers:['gear','steel']},
  {name:'新家的两件宝',desc:'把这两件家具摆进自己的车厢。'+wish.map(k=>types[k]+'在 '+route.find(k).s+' 米的'+route.find(k).name).join('，')+'。',items:wish,count:()=>placed(wish),total:2,hint:()=>furnitureHint(wish),offers:['crates','cable']},
  {name:'公路拆车匠',desc:'从 3 辆不同废车各运回至少一个零件。同一辆拆多次只算一次。',count:()=>salvaged.size,total:3,hint:salvageHint,offers:['fuel','kit']},
  {name:'给橘猫一个家',desc:shelter.s+' 米的橘猫寄养所有'+itemNames(cats)+'。摆齐三件并挂好拖车，橘猫就会入住。',items:cats,count:()=>placed(cats)+Number(wagon.visible),total:4,hint:()=>furnitureHint(cats),offers:[]}
 ]
 let tracked=jobs[0],manual=false,lastTitle=''
 function sync(){
  for(const j of jobs){
   j.progress=Math.min(j.total,j.count())
   if(j.progress===j.total)j.done=true
   if(j.items===cats)j.done=j.progress===j.total
  }
  if(!tracked||tracked.done){tracked=jobs.find(j=>!j.done);manual=false}
 }
 const completed=()=>jobs.filter(j=>j.done).length
 const pending=()=>jobs.find(j=>j.done&&j.offers.length&&!j.claim)
 function render(){
  sync()
  list.replaceChildren()
  setHudText('missionCount',completed()+' / '+jobs.length)
  for(const j of jobs){
   const row=document.createElement('section')
   row.className=j.done?'achieved':j===tracked?'tracking':''
   const head=document.createElement('button')
   const state=j.claim?rewards[j.claim][0]:j.done?(j.offers.length?'选奖励':'已入住'):j===tracked?'追踪中':'追踪'
   head.innerHTML='<b>'+j.name+'</b><small>'+(j.done?'✓':j.progress+' / '+j.total)+'</small><span>'+state+'</span>'
   head.disabled=!!j.done
   head.onclick=()=>{tracked=j;manual=true;clearRoute();board.close()}
   row.append(head)
   const desc=document.createElement('p')
   desc.textContent=j.desc
   row.append(desc)
   if(j.items&&!j.done){
    const checks=document.createElement('div')
    checks.className='checklist'
    checks.textContent=j.items.map(k=>(livingRoom.placed(k)?'✓ ':livingRoom.owns(k)?'待摆放 ':'缺 ')+types[k]).join('　')+(j.items===cats&&!wagon.visible?'　缺拖车':'')
    row.append(checks)
   }
   if(j.done&&!j.claim&&j.offers.length){
    const group=document.createElement('div')
    group.className='prizes'
    for(const key of j.offers){
     const [title,detail,apply]=rewards[key]
     const pick=document.createElement('button')
     pick.innerHTML='<b>'+title+'</b><span>'+detail+'</span>'
     pick.onclick=()=>{
      if(j.claim)return
      j.claim=key;apply();board.close();say('已获得'+title+' · '+detail,3)
     }
     group.append(pick)
    }
    row.append(group)
   }
   list.append(row)
  }
 }
 function toggle(){
  if(board.open){board.close();return}
  if(modal()||livingRoom.open)return
  pause();expedition.stopInput();render();board.showModal()
  const row=list.children[jobs.indexOf(pending()||tracked)]||list.firstChild
  list.scrollTop=row.offsetTop-list.firstChild.offsetTop
 }
 button.hidden=false;button.onclick=toggle
 $('missionClose').onclick=()=>board.close()
 addEventListener('keydown',e=>{if(key(e)==='j'&&!e.repeat)toggle()})
 function hud(navigating){
  sync()
  const reward=pending()
  const title=reward?'领取奖励':tracked?'任务 '+completed()+'/'+jobs.length:'安家完成'
  if(title!==lastTitle){
   button.textContent=lastTitle=title
   button.classList.toggle('prize',!!reward)
  }
  if(navigating||expedition.active||job||docking||expedition.ready||near?.station)return
  const house=route.houses.find(h=>Math.abs(travel-h.s)<10)
  const local=house?.goods.filter(k=>(cats.includes(k)||wish.includes(k))&&!livingRoom.owns(k))
  let hint=tracked?tracked.hint():'开往 840 米盐湖营地'
  if(!manual&&local?.length)hint=house.name+' · ★ '+local.length+' 件'
  if(!manual&&reward)hint=reward.name+' ✓ 点上方领奖'
  setHudText('goal',hint)
 }
 function report(){
  sync()
  const home=wagon.visible&&placed(cats)===3
  const title=completed()===jobs.length&&home?'五星移动之家！':home?'橘猫和你在盐湖安家了！':wagon.visible?'带着拖车抵达盐湖。':'独自抵达盐湖。'
  return title+' 任务 '+completed()+' / '+jobs.length+'，拆过 '+salvaged.size+' 辆废车。'
 }
 function snapshot(){
  sync()
  return {jobs:jobs.map(j=>[!!j.done,j.claim]),tracked:jobs.indexOf(tracked),manual,effects,
   salvaged:route.wrecks().filter(w=>salvaged.has(w.donor)).map(w=>w.s)}
 }
 function restore(s){
  jobs.forEach((j,i)=>{[j.done,j.claim]=s.jobs[i]})
  tracked=jobs[s.tracked];manual=s.manual
  Object.assign(effects,s.effects)
  for(const w of route.wrecks())if(s.salvaged.includes(w.s))salvaged.add(w.donor)
 }
 return {snapshot,restore,effects,hud,report,toggle,record:car=>salvaged.add(car),get open(){return board.open}}
}

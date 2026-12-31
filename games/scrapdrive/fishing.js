'use strict'
const fishingStop=journey?(()=>{
 function buildPond(site){
 const root=group(scene),bank=0xb99b68
 function ground(radius,x,y,z,sx,sz,color){
  const flat=mesh(root,new T.CircleGeometry(radius,40),x,y,z,sx,sz,1,color)
  flat.rotation.x=-PI/2
  return flat
 }
 ground(1,0,.027,0,4.12,4.0,bank)
 ground(1,0,.036,0,3.47,3.36,site.water)
 const ripples=[]
 for(let i=0;i<3;i++){
  const ring=mesh(root,new T.RingGeometry(.97,1,38),.8,.046+i*.001,-.25,1,1,1,
   new T.MeshBasicMaterial({color:0xb6ece0,transparent:true,opacity:.34,depthWrite:false}))
  ring.rotation.x=-PI/2;ripples.push(ring)
 }
 for(let i=0;i<16;i++){
  const angle=i*PI/8
  mesh(root,houseOrb,3.91*cos(angle),.12,3.78*sin(angle),.21+(i%3)*.085,.19,.25, i%2?0xb4a58a:0x9d865d)
 }
 box(root,4.06,.76,0,.11,1.52,.11,oak)
 badge(root,site.name,1.42,.35,4.13,1.26,0,PI/2)
 box(root,3.84,.11,-.41,.85,.22,1.41,oak)
 for(let i=0;i<5;i++)box(root,3.84,.225,-1.02+i*.28,.85,.036,.25,0xd3ac75)
 const float=group(root,1.54,0,-.35)
 cyl(float,0,.091,0,.061,.18,scarlet)
 cyl(float,0,.185,0,.037,.046,cream)
 const action={id:'pondFishing',kind:'search',label:'钓'+fishKinds[site.fish].name,x:4.12,z:-.45,origin:root.position,raid:true,pond:site}
 return {site,root,ripples,float,action}
 }
 const ponds=journey.ponds.map(buildPond)
 let site=null
 const dialog=document.createElement('dialog')
 dialog.id='fishing'
 dialog.innerHTML='<header><b>水塘钓鱼</b><button type="button" aria-label="关闭">×</button></header><p role="status"></p><div class="biteTrack"><i></i><em></em></div><button type="button" class="gold" id="fishAction">抛竿</button>'
 document.body.append(dialog)
 const status=dialog.querySelector('p'),needle=dialog.querySelector('em'),button=dialog.querySelector('#fishAction')
 dialog.querySelector('header button').onclick=()=>dialog.close()
 let started=0,castTime=0,visualTime=0,frame=0
 const rested=()=>Math.max(0,Math.ceil((tripSave.supplies.fishPonds?.[site.key]??(site===journey.ponds[journey.short?0:1]?tripSave.supplies.fishReady:0)??0)-livingRoom.minutes))
 const inventory=()=>window.marketRaid?.inventory
 const space=()=>{const bag=inventory();return !!bag&&bag.used()<bag.capacity()}
 const biteRange=()=>fishKinds[site.fish].bite
 function render(){
  let line
  if(rested())line='鱼群散了 · '+rested()+' 游戏分钟后再来'
  else if(!space())line='背包已满 · 先装车腾 1 格'
  else line='可钓'+fishKinds[site.fish].name+' · 等浮标进入浅色区再收杆'
  status.textContent=line;button.textContent='抛竿';button.disabled=!!rested()||!space()
  needle.style.left='0%'
 }
 function animate(now){
  if(!dialog.open||!started)return
  const p=(now-started)/castTime
  needle.style.left=Math.min(100,p*100)+'%'
  if(p>=1){
   started=0;render();status.textContent='鱼跑了 · 可以再抛一次';return
  }
  const [start,end]=biteRange()
  const bite=p>=start&&p<=end
  status.textContent=bite?'浮标下沉 · 现在收杆':'盯住浮标'
  button.classList.toggle('biting',bite)
  frame=requestAnimationFrame(animate)
 }
 button.onclick=()=>{
  if(!started){
   if(rested()||!space())return render()
   castTime=3000+Math.random()*450;started=performance.now()
   button.textContent='收杆'
   animate(started)
   return
  }
  const p=(performance.now()-started)/castTime
  started=0;cancelAnimationFrame(frame);button.classList.remove('biting')
  const [start,end]=biteRange()
  if(p<start||p>end){
   render();status.textContent=p<start?'收早了 · 等浮标下沉':'收晚了 · 可以再抛一次'
   return
  }
  if(!inventory().receive(site.fish,false))return render()
  ;(tripSave.supplies.fishPonds??={})[site.key]=livingRoom.minutes+90
  journey.missions.mark('caughtFish')
  tripSave.write(true)
  render();status.textContent='钓到 1 条'+fishKinds[site.fish].name+' · 回车后送进厨房'
  say(fishKinds[site.fish].name+' +1 · 已放进背包')
 }
 dialog.addEventListener('close',()=>{started=0;cancelAnimationFrame(frame);button.classList.remove('biting')})
 function tick(dt){
  visualTime+=dt
  for(const {site,root,float,ripples} of ponds){
   root.position.set(site.x-pos,0,travel-site.s)
   root.visible=Math.abs(travel-site.s)<32
   if(!root.visible)continue
   float.position.y=.018*sin(visualTime*4.6)
   ripples.forEach((ring,i)=>{
    const progress=(visualTime*.53+i/3)%1
    ring.scale.setScalar(.28+progress*2.7)
    ring.material.opacity=.32*(1-progress)
   })
  }
 }
 function choose(actor){
  return ponds.find(({root,action})=>root.visible&&Math.hypot(actor.x-root.position.x-action.x,actor.z-root.position.z-action.z)<1.45)?.action||null
 }
 function blocked(x,z){
  return ponds.some(({root})=>root.visible&&((x-root.position.x)/3.44)**2+((z-root.position.z)/3.32)**2<1)
 }
 function open(selected){
  if(!expedition.active||choose(expedition.actor)!==selected)return
  site=selected.pond
  dialog.querySelector('header b').textContent=site.name+' · '+fishKinds[site.fish].name
  const [start,end]=biteRange(),zone=dialog.querySelector('.biteTrack i')
  zone.style.left=start*100+'%';zone.style.width=(end-start)*100+'%'
  if(window.marketRaid?.nearThreat())return say('先避开身边的怪物')
  expedition.stopInput();render()
  if(!dialog.open)dialog.showModal()
 }
 return {tick,choose,blocked,open}
})():null

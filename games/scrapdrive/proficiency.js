'use strict'
const proficiency=(()=>{
 const oldThresholds=[0,6,16,32,56,88,128,180]
 const thresholds=[0,8,20,38,64,100,150,220]
 const driveStep=21
 const maximum=thresholds.at(-1)
 const tracks={
  melee:{name:'近战',practice:'实际打掉几格生命，就练几点'},
  driving:{name:'驾驶',practice:'开过 21 米新公路练 1 点'},
  salvage:{name:'拾荒',practice:'拆车、搜柜、捡掉落或钓鱼'},
  making:{name:'制造',practice:'亲手加工轮胎，或制造配件'},
  cooking:{name:'烹饪',practice:'亲手做菜，配料越丰富练得越快'}
 }
 function progress(){
  const supplies=tripSave.supplies
  if(!supplies.proficiency){
   const xp={}
   const old=supplies.upgrades||[]
   const legacyMelee=Math.max(old.includes('speed')?7:1,old.includes('power')?4:1,old.includes('guard')?5:1)
   if(legacyMelee>1)xp.melee=thresholds[legacyMelee-1]
   if(old.includes('bag'))xp.salvage=thresholds[3]
   supplies.proficiency={version:2,xp,road:(journey?.miles||0)+Math.max(0,travel)}
  }
  const saved=supplies.proficiency
  if(saved.version!==2){
   for(const key of Object.keys(tracks)){
    const points=saved.xp[key]||0
    const index=oldThresholds.findLastIndex(step=>points>=step)
    if(index===oldThresholds.length-1){saved.xp[key]=maximum;continue}
    const fraction=(points-oldThresholds[index])/(oldThresholds[index+1]-oldThresholds[index])
    saved.xp[key]=thresholds[index]+Math.floor((thresholds[index+1]-thresholds[index])*fraction)
   }
   saved.version=2
  }
  return supplies.proficiency
 }
 const xp=key=>journey?(progress().xp[key]??0):0
 function level(key){
  const points=xp(key)
  return thresholds.findLastIndex(value=>points>=value)+1
 }
 const meleePeriod=(at=level('melee'))=>1-(at-1)*.02
 const packBonus=(at=level('salvage'))=>Math.floor(at/2)
 const searchPeriod=(at=level('salvage'))=>1-(at-1)*.02
 const tireWear=(at=level('driving'))=>1-(at-1)*.04
 const makingPeriod=(at=level('making'))=>1-(at-1)*.03
 const makingCost=(cost,at=level('making'))=>cost-Math.floor(cost*(at-1)*.04)
 const cookingBonus=(at=level('cooking'))=>at-1
 const makingXp=(baseCost,rareMaterial=false)=>2+Math.floor(baseCost/2)+Number(rareMaterial)
 const cookingXp=(ingredientKinds,hot)=>2+Number(hot)+Math.min(2,Math.max(0,ingredientKinds-1))
 let toast,timer
 function gain(key,amount){
  if(!journey||!tracks[key]||!Number.isFinite(amount)||amount<=0)return
  const before=level(key),state=progress()
  state.xp[key]=Math.min(maximum,xp(key)+amount)
  const current=level(key)
  if(current===before)return
  if(!toast){
   toast=document.createElement('div')
   toast.id='skillToast';toast.setAttribute('role','status')
   $('hud').append(toast)
  }
  toast.textContent=tracks[key].name+' 升到 '+current+' 级'
  toast.hidden=false
  clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,1900)
 }
 function drive(meters){
  if(!journey)return
  const state=progress()
  if(meters<=state.road)return
  const gained=Math.floor(meters/driveStep)-Math.floor(state.road/driveStep)
  state.road=meters
  gain('driving',gained)
 }
 const percent=factor=>Math.round((1-factor)*100)
 const effects={
  melee:at=>'攻击间隔 −'+percent(meleePeriod(at))+'%',
  driving:at=>'轮胎磨损 −'+percent(tireWear(at))+'%',
  salvage:at=>'背包 +'+packBonus(at)+' 格 · 搜刮耗时 −'+percent(searchPeriod(at))+'%',
  making:at=>'8 废钢配件花 '+makingCost(8,at)+' · 手动加工耗时 −'+percent(makingPeriod(at))+'%',
  cooking:at=>'亲手做的菜每份体力 +'+cookingBonus(at)
 }
 function nextBenefit(key,current){
  const next=current+1
  if(!thresholds[current])return null
  if(key==='salvage'){
   const milestone=thresholds.findIndex((_,i)=>i>=current&&packBonus(i+1)>packBonus(current))
   if(milestone>=0)return {at:milestone+1,label:'背包 +1 格'}
  }
  if(key==='making'){
   const cost=makingCost(8,current)
   const milestone=thresholds.findIndex((_,i)=>i>=current&&makingCost(8,i+1)<cost)
   if(milestone>=0)return {at:milestone+1,label:'厨房冰箱 '+cost+' → '+makingCost(8,milestone+1)+' 废钢'}
  }
  const labels={
   melee:'挥击间隔再缩短 2%',
   driving:'轮胎磨损再少 4%',
   salvage:'搜刮耗时再少 2%',
   making:'手动加工耗时再少 3%',
   cooking:'每份菜体力再 +1'
  }
  return {at:next,label:labels[key]}
 }
 let panel
 function show(){
  if(!panel){
   panel=document.createElement('dialog');panel.id='proficiencyPanel'
   panel.innerHTML='<header><strong>熟练度</strong><button type="button" aria-label="关闭">×</button></header><section></section>'
   document.body.append(panel)
   panel.querySelector('button').onclick=()=>panel.close()
  }
  const list=panel.querySelector('section')
  list.replaceChildren()
  for(const [key,track] of Object.entries(tracks)){
   const points=xp(key),current=level(key),floor=thresholds[current-1],next=thresholds[current]
   const benefit=nextBenefit(key,current)
   const row=document.createElement('article')
   const title=document.createElement('b'),detail=document.createElement('small'),nextEffect=document.createElement('small'),bar=document.createElement('progress')
   title.textContent=track.name+' '+current+' 级'
   detail.textContent=effects[key](current)+' · '+track.practice
   nextEffect.className='skillBenefit'
   nextEffect.textContent=benefit?'再 '+(thresholds[benefit.at-1]-points)+' 点升到 '+benefit.at+' 级 · '+benefit.label:''
   nextEffect.hidden=!benefit
   bar.max=next?next-floor:1
   bar.value=next?points-floor:1
   bar.setAttribute('aria-label',next?track.name+'进度 '+bar.value+'/'+bar.max:track.name+'已满级')
   const value=document.createElement('span')
   value.textContent=next?'下一级差 '+(next-points)+' 点':'已满级'
   row.append(title,value,bar,detail,nextEffect);list.append(row)
  }
  journey.missions.mark('viewProficiency')
  tripSave.write(true)
  panel.showModal()
 }
 return {gain,drive,level,xp,show,meleePeriod,packBonus,searchPeriod,tireWear,makingPeriod,makingCost,makingXp,cookingBonus,cookingXp,
  get trained(){return Object.keys(tracks).some(key=>xp(key)>0)},
  get open(){return !!panel?.open}}
})()

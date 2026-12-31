'use strict'
// Device records are created on first inspection. Older shipments retain their original rewards.
function marketDevice(id){
 const state=journey.market.state
 const devices=state.devices??={}
 if(!devices[id]){
  const roll=(Math.imul(journey.number,id==='fridge'?73:37)+(id==='fridge'?11:23))%100
  const n=(roll+100)%100
  devices[id]={condition:n<18?'wreck':n<40?'good':n<91?'fault':'rare',left:0}
 }
 return devices[id]
}
function workingDevice(id){
 const device=journey?.market.state.devices?.[id]
 return !!device?.aboard&&!device.left&&device.condition!=='fault'
}
function fridgeBonus(){
 const state=journey?.market.state
 if(!state?.taken.includes('fridge'))return 0
 if(state.devices?.fridge&&!workingDevice('fridge'))return 0
 return 1+Number(!!state.chilled)+Number(state.devices?.fridge?.condition==='rare')
}
function deviceWorkshop(room){
 // Fold-out testing jig at the front wall, away from the walking aisle.
 const jig=group(room,0,.36,-1.24)
 box(jig,0,0,0,.58,.08,.32,graphite)
 const spin=group(jig,0,.066,0)
 cyl(spin,0,0,0,.146,.035,brass)
 const parts=['coil','cell'].map(kind=>{
  const m=supplyModel(kind)
  spin.add(m);m.scale.setScalar(.41);m.position.y=.135
  return m
 })
 const jaws=[-1,1].map(d=>box(jig,d*.21,.18,0,.075,.23,.184,paint))
 const flash=Array.from({length:9},()=>box(jig,0,0,0,.011,.038,.011,lens))
 const ticks=Array.from({length:6},(_,i)=>box(jig,(i-2.5)*.084,0,.17,.068,.038,.024,flux))
 jig.visible=false
 function operateJig(id,left){
  jig.visible=!!id
  if(!id)return
  const t=6-left,u=.5+.5*cos(t*PI*2)
  parts[0].visible=id==='fridge';parts[1].visible=!parts[0].visible
  spin.rotation.y=Math.floor(t)*PI/2+smooth((t%1-.76)*4.17)*PI/2
  jaws.forEach((m,i)=>m.position.x=(i?1:-1)*(.135+.087*u))
  ticks.forEach((m,i)=>m.visible=i<=t)
  flash.forEach((m,i)=>{
   const a=(t*2+i*.17)%1
   m.visible=u<.39
   m.position.set(.123+.17*a*cos(i*3),.19+.25*a-.18*a*a,.052+.16*a*sin(i*3))
   m.rotation.z=i+t*4
  })
 }
 const state=journey.market.state
 const names={fridge:'冰箱',motor:'发电机'}
 const spec={
  fridge:['coil','压缩机','冰柜','制冷回路','每 60 米额外补充 1 份食材'],
  motor:['cell','旧电池','货架','启动电路','轮胎生产无需消耗燃料']
 }
 const panel=document.createElement('dialog')
 panel.id='devicePanel'
 panel.innerHTML='<div class="homeRow"><strong></strong><button aria-label="关闭">×</button></div><article></article>'
 document.body.append(panel)
 const entry=document.createElement('button')
 entry.id='deviceEntry';entry.hidden=true;document.body.append(entry)
 const article=panel.querySelector('article')
 const close=()=>{panel.close();tripSave.write()}
 panel.querySelector('button').onclick=close
 entry.onclick=()=>show()
 const available=id=>state.devices?.[id]?.aboard
 const part=kind=>state.items?.find(o=>o.kind===kind&&['pack','store'].includes(o.at))
 let inFactory=false
 function show(field=null){
  expedition.stopInput();v=side=0;run=false
  panel.querySelector('strong').textContent=field?'仓库 · 设备检查':inFactory?'工作台':'仓库 · 随车设备'
  article.replaceChildren()
  if(inFactory&&!field){
   fleet.housing(article,show)
   const s=tripSave.supplies,inv=window.marketRaid.inventory
   const section=document.createElement('section')
   article.append(section)
   if(s.bag>=12)section.innerHTML='<h2>动力背架 <small>已装备 · '+inv.capacity()+' 格</small></h2>'
   else{
    const [size,cost]=s.bag<8?[8,5]:s.bag<10?[10,9]:[12,14]
    const name=trailPacks[size][0]
    const before=inv.capacity(),after=before+size-s.bag
    section.innerHTML='<h2>'+name+' <small>'+before+' → '+after+' 格</small></h2><p>需要 '+cost+' 废钢 · 已有 '+metal+'</p><div class="deviceChoices"><button class="gold"></button></div>'
    const make=section.querySelector('button')
    make.disabled=metal<cost
    make.textContent=make.disabled?'还差 '+(cost-metal)+' 废钢':'制造并换上'
    make.onclick=()=>{
     if(!inFactory||!workshop.attached||metal<cost||s.bag>=size)return
     metal-=cost;s.bag=size
     tripSave.write(true);show()
     if(size===12)return
     const notice=document.createElement('aside')
     notice.textContent='已装备'+name+' · '+after+' 格'
     article.prepend(notice)
    }
   }
  }
  for(const id of field?[field]:Object.keys(names).filter(available)){
   const d=marketDevice(id),[kind,partName,place,system,benefit]=spec[id]
   const broken=d.condition==='fault',wreck=d.condition==='wreck',rare=d.condition==='rare'
   const status=d.left?'维修中':({fault:'故障',wreck:'严重损毁',good:'完好',rare:'稀有型号',fixed:'已修复'})[d.condition]
   const slot=partSlots(id==='fridge'?3:2)
   const effect=rare?(id==='fridge'?'每 60 米额外补充 2 份食材':'免燃料造胎 · 加工速度 +50%'):benefit
   const section=document.createElement('section')
   section.innerHTML='<h2>'+names[id]+' <small>'+status+'</small></h2><p></p><div class="deviceChoices"></div>'
   const msg=section.querySelector('p')
   msg.textContent=wreck?system+'烧毁，整机无法修复。':(broken?system+'故障 · 需'+partName+' ×1\n修好后':'')+(id==='fridge'&&state.chilled?'每 60 米额外补充 '+fridgeBonus()+' 份食材':effect)+' · 占仓库 '+slot+' 格'
   article.append(section)
   function button(text,fn,disabled=false,primary=false){
    const el=document.createElement('button')
    el.textContent=text;el.disabled=disabled;el.classList.toggle('gold',primary)
    el.onclick=fn;section.lastElementChild.append(el)
   }
   function hint(text){
    const line=document.createElement('aside');line.textContent=text
    section.insertBefore(line,section.lastElementChild)
   }
   if(d.left){hint('剩余 '+Math.ceil(d.left)+' 秒 · 关闭面板继续加工');continue}
   if(broken)hint(part(kind)?'已备好'+partName:'到超市'+place+'找'+partName+'，也可用 5 废钢代修')
   if(field){
    if(!wreck){
     const ok=state.pushing&&!state.load.length
     button(!state.pushing?'先推购物车':state.load.length?'先清空购物车':'整机装上推车',()=>{
      state.load.push(id);journey.market.cottage.sync();close();say('整机已装车 · 回卡车右后侧卸货')
     },!ok,true)
    }
    const scrap=broken?'废钢 ×4':wreck?'废钢 ×2':partName+' + 废钢 ×2'
    button('现场拆解 · '+scrap,e=>{
     const el=e.currentTarget
     if(!el.dataset.confirm){el.dataset.confirm='1';el.textContent='确认拆解，整机会消失';return}
     if(!broken&&!wreck&&roomLeft()<1)return say('仓库已满 · 先腾出 1 格')
     if(!broken&&!wreck)(state.items??=[]).push({kind,src:id,at:'store'})
     metal+=broken?4:2;state.taken.push(id);d.scrapped=true
     close();say('拆解完成 · '+scrap,4)
    })
   }else if(broken){
    if(Object.values(state.devices).some(o=>o.left>0)){hint('维修台已占用，稍后再来');continue}
    if(!inFactory)hint(workshop.attached?'进入工厂，点「工作台」开工':'先挂接 124 米处的工厂拖车')
    else{
     function start(usePart){
      if(usePart){const item=part(kind);if(!item)return;item.at='used'}
      else{if(metal<5)return;metal-=5}
      d.left=6;close();say('开始维修'+names[id])
     }
     button('用'+partName+'修复',()=>start(true),!part(kind),true)
     button('代修 · 废钢 '+metal+'/5',()=>start(false),metal<5)
    }
   }else if(id==='motor'){
    button('拆出 2 级发动机',e=>{
     const el=e.currentTarget
     if(!el.dataset.confirm){el.dataset.confirm='1';el.textContent='确认拆机 · 失去供电';return}
     d.aboard=false;d.scrapped=true
     const item={k:2,l:2,p:model(2)}
     bag.push(item);bag.forEach(stow);selected=bag.length-1
     close();say('已拆出 2 级发动机 · 去改装安装')
    })
   }
  }
  if(!panel.open)panel.showModal()
 }
 function tick(dt,factory,inside){
  inFactory=factory
  const aboard=Object.keys(names).filter(available)
  let repair
  for(const id of aboard){
   const d=state.devices[id]
   if(!d.left)continue
   d.left=Math.max(0,d.left-dt)
   if(d.left)repair=id
   else{d.condition='fixed';say(names[id]+'已修好 · '+spec[id][4],4);tripSave.write()}
  }
  operateJig(repair,repair&&state.devices[repair].left)
  entry.hidden=!factory&&(!aboard.length||inside||expedition.active||job||Math.abs(v)>.05)
  entry.classList.toggle('inFactory',factory)
  setHudText('deviceEntry',repair?names[repair]+' '+Math.ceil(state.devices[repair].left)+' 秒':factory?'工作台':'随车设备')
 }
 return {show,tick}
}

function createRaidTrade(){
 const state=tripSave.supplies
 const defaults={stop:0,cash:0,hp:100,hull:100,armor:false,weapon:'bar',bag:4,bed:6,food:[],goods:[],dead:[],drops:[],upgrades:[],shops:{}}
 for(const [key,value] of Object.entries(defaults))state[key]??=value
 let persistent=true
 function save(){persistent=tripSave.write(true)}
 function show({catalog,weapons,art,weaponName,weaponDetail,rollWeapon,capacity,used:packUsed},meter){
  if(!state.shops[meter]){
   const grade=journey.region>=3?2:1
   const seed=journey.number+meter
   const supplies=journey.short&&journey.heavyGarage?['meds','meds']:['meds','can']
   state.shops[meter]=state.stock||[rollWeapon(seed),rollWeapon(seed+37,grade),...supplies]
   delete state.stock
   state.stop++
  }
  const stock=state.shops[meter]
  if(!$('depot'))
  document.body.insertAdjacentHTML('beforeend',`<style>
 #depot{padding:0;background:#162e2c;color:#ffebc6;border:2px solid #c99854;width:min(440px,95vw);text-align:left;font-size:15px}
 #depot::backdrop{background:#091a1cc9}
 #depot[open]{display:flex;flex-direction:column}
 #depot section{overflow:auto;overscroll-behavior:contain;padding:0 14px 8px;min-height:0}
 #depot strong,#depot nav,#depot label,#depot article{display:flex;align-items:center;gap:8px}
 #depot strong{justify-content:space-between;font-size:19px;padding:14px 16px 5px}
 #depot em{color:#ffca68;font-style:normal}
 #depot small{display:block;color:#b6d3c6;font-size:13px;line-height:1.5}
 #depot>small{padding:0 16px}
 #depot nav,#depot label{padding:10px 14px}
 #depot button{background:#32504b;color:#ffeccc;border:0;padding:7px 12px;border-radius:9px;font-size:14px;font-weight:800;touch-action:manipulation;box-shadow:none}
 #depot button:disabled{opacity:.55}
 #depot button.active,#depot label button{background:#ffc061;color:#172d29}
 #depot nav button{flex:1;padding-inline:4px;white-space:nowrap}
 #depot article{padding:9px 0;border-top:1px solid #ffffff22}
 #depot article button:first-of-type,#depot label button{margin-left:auto}
 #depot svg{width:34px;height:34px}
 #depot label{background:#0f2422;color:#ffcf80;font-size:13px}
 @media(max-height:480px){#depot{width:min(600px,95vw)}#depot strong{padding:5px 14px 0;font-size:16px}#depot nav,#depot label{padding:4px 14px}}
 </style><dialog id="depot"><strong></strong><small></small><nav></nav><section></section><label></label></dialog>`)
  const d=$('depot'),list=d.querySelector('section'),foot=d.querySelector('label'),nav=d.querySelector('nav')
  const home=()=>d.close()
  d.onclose=()=>{expedition.stopInput();save()}
  const yard=meter===journey.yard.s
  let tab=yard?'修车':'卖货'
  function button(parent,title,action,disabled=false){
   const b=document.createElement('button')
   b.textContent=title;b.disabled=disabled;b.onclick=action
   parent.append(b);return b
  }
  function render(){
   const s=state
   d.querySelector('strong').innerHTML=(yard?'汽修厂':'交易站')+'<em>¥'+s.cash+'</em>'
   button(d.querySelector('strong'),'×',home).setAttribute('aria-label','关闭')
   d.querySelector('small').textContent='车况 '+s.hull+'　仓库 '+totalLoad()+'/'+cap()+'　背包 '+packUsed()+'/'+capacity()
   nav.replaceChildren();list.replaceChildren()
   for(const t of ['卖货','装备','修车','车队']){
    const b=button(nav,t,()=>{tab=t;render();list.scrollTop=0})
    if(t===tab)b.className='active'
   }
   function row(k,name,hint,title,cost,fn,blocked=''){
    const a=document.createElement('article')
    a.innerHTML=(art[k]?'<svg viewBox="0 0 36 36">'+art[k]+'</svg>':'')+'<div><b>'+name+'</b><small>'+hint+'</small></div>'
    list.append(a)
    button(a,blocked||title+' ¥'+Math.abs(cost),()=>{
     s.cash-=cost;fn();if(cost<0&&!yard)journey.missions.mark('tradeSale');save();render()
    },!!blocked||cost>s.cash)
    return a
   }
   if(tab==='车队'){
    row('','废钢 ×5','已有 '+metal,'买',50,()=>metal+=5)
    row('','车辆仓库','增加 3 格','扩容',70+(s.bed-6)*15,()=>s.bed+=3,s.bed>=18?'已满级':'')
   }else if(tab==='卖货'){
    for(const o of bag){
     if(!o.tradeKey)continue
     const k=o.tradeKey
     row(k,catalog[k][0],'仓库 · '+partSlots(o.k)+' 格','卖',-catalog[k][2],()=>{
      consume(o);bag.forEach(stow);selected=Math.max(0,Math.min(selected,bag.length-1))
     })
    }
    for(const arr of [s.goods,s.food]){
     for(const k of new Set(arr)){
      const [name,size,price]=catalog[k]
      const detail=(arr===s.goods?'仓库 · '+size+' 格':'背包')+(weapons[k]?' · '+weaponDetail(k):'')
      const line=row(k,name+' ×'+arr.filter(x=>x===k).length,detail,'卖',-price,()=>arr.splice(arr.indexOf(k),1))
      if(k==='meds'||k==='can'){
       const store=arr===s.food
       button(line,store?'装车':'带上',()=>{
        ;(store?s.goods:s.food).push(...arr.splice(arr.indexOf(k),1))
        save();render()
       },store?roomLeft()<1:packUsed()>=capacity())
      }
     }
    }
    if(s.weapon!=='bar')row(s.weapon,weaponName(s.weapon),'已装备 · '+weaponDetail(s.weapon),'卖',-weapons[s.weapon].sell,()=>s.weapon='bar')
    if(!list.childElementCount)list.textContent='没有可卖的物品'
   }else if(tab==='装备'){
    const worn=document.createElement('small')
    worn.textContent='已装备 '+weaponName(s.weapon)+' · '+weaponDetail(s.weapon)
    list.append(worn)
    stock.forEach((k,i)=>{
     const w=weapons[k],item=catalog[k]
     if(!item)return
     row(k,item[0],w?weaponDetail(k)+' · '+w.slots+' 格':item[3]+' · 背包','买',w?w.buy:k==='meds'?45:20,()=>{
      s.food.push(k)
      stock.splice(i,1)
     },packUsed()+item[1]>capacity()?'背包空间不足':'')
    })
    row('','防撞板','车辆受损减半','安装',120,()=>s.armor=true,s.armor?'已安装':'')
   }else{
    const limit=yard?100:90
    row('',yard?'整车翻修':'修车',yard?'修到 100 · 每点 ¥1':'修到 90 · 每点 ¥1','修理',Math.max(0,limit-s.hull),()=>{
     if(s.hull>=limit)return
     s.hull=limit
     if(yard)journey.missions.mark('overhaul')
    },s.hull>=limit?'无需维修':'')
    row('',s.bag>=8?'背包':trailPacks[s.bag+1][0],'多装 1 格','扩容',90+(s.bag-4)*50,()=>s.bag++,s.bag>=8?'去工厂':'')

   }
   foot.textContent=!persistent?'无法存档':'废钢 '+metal
   button(foot,'返回',home)
  }
  render();d.showModal()
 }
 return {state,show,damage:n=>Math.max(1,Math.ceil(n*(state.armor ? .5 : 1))-levels[4])}
}

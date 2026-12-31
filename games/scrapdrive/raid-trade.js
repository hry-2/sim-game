function createRaidTrade(){
 const state=tripSave.supplies
 const defaults={stop:0,cash:0,hp:100,hull:100,armor:false,weapon:'bar',bag:4,bed:6,food:[],goods:[],dead:[],drops:[],upgrades:[],shops:{}}
 for(const [key,value] of Object.entries(defaults))state[key]??=value
 let persistent=true
 function save(){persistent=tripSave.write(true)}
 function show({catalog,weapons,art,capacity},meter){
  if(!state.shops[meter]){
   state.shops[meter]=state.stock||[Math.random()<.5?'axe':'spear','meds',Math.random()<.5?'can':'meds']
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
   const s=state,used=s.goods.reduce((n,k)=>n+catalog[k][1],0),over=used-s.bed
   d.querySelector('strong').innerHTML=(yard?'汽修厂 · ':'交易站 · ')+meter+' m<em>¥'+s.cash+'</em>'
   button(d.querySelector('strong'),'关闭',home)
   d.querySelector('small').textContent='车况 '+s.hull+'　货箱 '+used+'/'+s.bed+'　背包 '+s.food.reduce((n,k)=>n+catalog[k][1],0)+'/'+capacity()+'　'+weapons[s.weapon].name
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
     s.cash-=cost;fn();save();render()
    },!!blocked||cost>s.cash)
    return a
   }
   if(tab==='车队'){
    const info=document.createElement('small')
    info.textContent='车队剩 '+roomLeft()+' 格 · 材料 '+metal
    list.append(info)
    row('','改装材料 ×5','直接送回车队','买',50,()=>metal+=5)
    for(const [k,part] of [['tire',1],['engine',2],['fridge',3]]){
     const source=s.goods.includes(k)?s.goods:s.food
     if(!source.includes(k))continue
     const size=partSlots(part)
     const line=row(k,catalog[k][0],'占 '+size+' 格 · 放进车斗','',0,()=>{
      const o={k:part,l:1,p:model(part)}
      bag.push(o);stow(o)
      source.splice(source.indexOf(k),1)
     },roomLeft()<size?'空间不足':'')
     if(roomLeft()>=size)line.lastChild.textContent='装车'
    }
    if(list.children.length===2)info.textContent+=' · 可带回轮胎、发动机、冰箱'
   }else if(tab==='卖货'){
    for(const arr of [s.goods,s.food]){
     for(const k of new Set(arr)){
      const [name,size,price]=catalog[k]
      const line=row(k,name+' ×'+arr.filter(x=>x===k).length,arr===s.goods?'货箱 · '+size+' 格':'随身携带','卖',-price,()=>arr.splice(arr.indexOf(k),1))
      if(k==='meds'||k==='can'){
       const store=arr===s.food
       button(line,store?'存货箱':'带上',()=>{
        ;(store?s.goods:s.food).push(...arr.splice(arr.indexOf(k),1))
        save();render()
       },store?used>=s.bed:s.food.reduce((n,k)=>n+catalog[k][1],0)>=capacity())
      }
     }
    }
    if(s.weapon!=='bar')row(s.weapon,weapons[s.weapon].name,'卖掉后用撬棍','卖',-40,()=>s.weapon='bar')
    if(!list.childElementCount)list.textContent='没有可卖的物品'
   }else if(tab==='装备'){
    stock.forEach((k,i)=>{
     const w=weapons[k]
     row(k,w?w.name:catalog[k][0],w?w.tip:catalog[k][3]+' · 随身携带','买',w?75:k==='meds'?45:20,()=>{
      if(w)s.weapon=k
      else s.food.push(k)
      stock.splice(i,1)
     },w?s.weapon!=='bar'?'先卖武器':'':s.food.reduce((n,k)=>n+catalog[k][1],0)>=capacity()?'背包已满':'')
    })
    row('','防撞板','车辆受损减半','安装',120,()=>s.armor=true,s.armor?'已安装':'')
   }else{
    const limit=yard?100:90
    row('',yard?'整车翻修':'修车',yard?'修到 100 · 每点 ¥1':'修到 90 · 49 米汽修厂能修满','修理',Math.max(0,limit-s.hull),()=>{
     if(s.hull>=limit)return
     s.hull=limit
     if(yard)journey.missions.mark('overhaul')
    },s.hull>=limit?'无需维修':'')
    row('','背包','多装 1 格','扩容',90+(s.bag-4)*50,()=>s.bag++,s.bag>=8?'已满级':'')
    row('','货箱','多装 3 格','扩容',70+(s.bed-6)*15,()=>s.bed+=3,s.bed>=18?'已满级':'')
   }
   foot.textContent=!persistent?'无法存档':'车队材料 '+metal+' · 车斗剩 '+roomLeft()+' 格'
   button(foot,'继续上路',home)
  }
  render();d.showModal()
 }
 return {state,show,damage:n=>Math.max(1,Math.ceil(n*(state.armor ? .5 : 1))-levels[4])}
}

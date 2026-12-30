function createRaidTrade(){
 const convoy=tripSave.convoy
 let persistent=true
 const state={stop:0,cash:0,hull:100,armor:false,weapon:'bar',bag:4,bed:6,food:[],goods:[],station:false}
 if(convoy.outing)Object.assign(state,convoy.outing)
 function save(){
  persistent=tripSave.settle(state)
  return persistent
 }
 function home(){
  state.returned=true
  if(save())tripSave.home()
  else{delete state.returned;alert('保存失败，请检查存储或刷新页面')}
 }
 function settle(loot,win,fridge,hull){
  state.station=true
  state.stop++
  state.hull=Math.max(30,hull)
  state.rescue=hull<30
  state.food=[]
  if(win){
   state.weapon=loot.equipped
   state.goods.push(...loot.stored)
   for(const k of loot.pack)(k==='meds'||k==='can'?state.food:state.goods).push(k)
   state.goods.push(...state.food.splice(state.bag))
   if(fridge)state.goods.push('fridge')
  }
  state.stock=[Math.random()<.5?'axe':'spear','meds',Math.random()<.5?'can':'meds']
  save()
 }
 function show({catalog,weapons,art}){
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
  d.oncancel=e=>e.preventDefault()
  let tab='卖货'
  function button(parent,title,action,disabled=false){
   const b=document.createElement('button')
   b.textContent=title;b.disabled=disabled;b.onclick=action
   parent.append(b);return b
  }
  function render(){
   const s=state,used=s.goods.reduce((n,k)=>n+catalog[k][1],0),over=used-s.bed
   d.querySelector('strong').innerHTML='交易站 · '+s.stop+'<em>¥'+s.cash+'</em>'
   button(d.querySelector('strong'),'回车队',home)
   d.querySelector('small').textContent='车况 '+s.hull+'　车斗 '+used+'/'+s.bed+'　背包 '+s.food.length+'/'+s.bag+'　'+weapons[s.weapon].name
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
    info.textContent='车队剩 '+convoy.freeSlots+' 格 · 材料 '+convoy.metal
    list.append(info)
    row('','改装材料 ×5','直接送回车队','买',50,()=>convoy.metal+=5)
    for(const [k,part] of [['tire',1],['engine',2],['fridge',3]]){
     if(!s.goods.includes(k))continue
     const size=partSlots(part)
     const line=row(k,catalog[k][0],'占 '+size+' 格 · 回车队安装','',0,()=>{
      convoy.bag.push({k:part,l:1})
      convoy.freeSlots-=size
      s.goods.splice(s.goods.indexOf(k),1)
     },convoy.freeSlots<size?'空间不足':'')
     if(convoy.freeSlots>=size)line.lastChild.textContent='带回'
    }
    if(list.children.length===2)info.textContent+=' · 可带回轮胎、发动机、冰箱'
   }else if(tab==='卖货'){
    for(const arr of [s.goods,s.food]){
     for(const k of new Set(arr)){
      const [name,size,price]=catalog[k]
      const line=row(k,name+' ×'+arr.filter(x=>x===k).length,arr===s.goods?'车斗 · '+size+' 格':'下局带上','卖',-price,()=>arr.splice(arr.indexOf(k),1))
      if(k==='meds'||k==='can'){
       const store=arr===s.food
       button(line,store?'存车斗':'带上',()=>{
        ;(store?s.goods:s.food).push(...arr.splice(arr.indexOf(k),1))
        save();render()
       },store?used>=s.bed:s.food.length>=s.bag)
      }
     }
    }
    if(s.weapon!=='bar')row(s.weapon,weapons[s.weapon].name,'卖掉后用撬棍','卖',-40,()=>s.weapon='bar')
    if(!list.childElementCount)list.textContent='没有可卖的物品'
   }else if(tab==='装备'){
    s.stock.forEach((k,i)=>{
     const w=weapons[k]
     row(k,w?w.name:catalog[k][0],w?w.tip:catalog[k][3]+' · 下局带上','买',w?75:k==='meds'?45:20,()=>{
      if(w)s.weapon=k
      else s.food.push(k)
      s.stock.splice(i,1)
     },w?s.weapon!=='bar'?'先卖武器':'':s.food.length>=s.bag?'背包已满':'')
    })
    row('','防撞板','车辆受损减半','安装',120,()=>s.armor=true,s.armor?'已安装':'')
   }else{
    row('','修车','车况恢复到 100','修理',100-s.hull,()=>{s.hull=100;s.rescue=false},s.hull===100?'已修好':'')
    row('','背包','多装 1 格','扩容',90+(s.bag-4)*50,()=>s.bag++,s.bag>=8?'已满级':'')
    row('','车斗','多装 3 格','扩容',70+(s.bed-6)*15,()=>s.bed+=3,s.bed>=18?'已满级':'')
   }
   const cost=Math.min(10,s.cash)
   foot.textContent=!persistent?'无法存档':over>0?'车斗超出 '+over+' 格':s.rescue?'已抢修到 30':cost<10?'油费不足，站长补贴':'下一段 · 随机公路'
   button(foot,'加油出发 ¥'+cost,()=>{
    s.cash-=cost
    s.station=false;save()
    if(persistent)location.reload()
    else{s.cash+=cost;s.station=true;foot.textContent='存档失败，请刷新'}
   },over>0)
  }
  render();d.showModal()
 }
 return {state,settle,show,home,damage:n=>Math.max(1,Math.ceil(n*(state.armor ? .5 : 1))-levels[4])}
}

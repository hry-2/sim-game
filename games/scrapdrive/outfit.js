'use strict'
// The turntable rotates the character independently of the parked truck.
rig.position.set(-3.64,0,-4.32);rig.rotation.y=.91
sun.position.set(-5,7,5)
sun.shadow.camera.left=sun.shadow.camera.bottom=-4
sun.shadow.camera.right=sun.shadow.camera.top=4
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.002
// Leave a clear wedge of road behind the helmet.
ground.position.x=1.78;verge.position.x=nextStrip.position.x=1.78
const rim=add(scene,new T.DirectionalLight(0xffdf9c,3.5),3,4,-4)
const fill=add(scene,new T.DirectionalLight(0xbadaff,1.22),3,2,3)
post.children[0].material.fragmentShader=post.children[0].material.fragmentShader.replace('max(2.1,focus*.16)','0.52').replace('*1.13,0.,7.','*5.,0.,14.')
const equippedSize=Number(new URLSearchParams(location.hash.slice(1)).get('pack'))
let previewSize=trailPacks[equippedSize]?equippedSize:0
const {hero,torso,head,parts,applyLook,animateFace}=createScavenger(previewSize?()=>previewSize:null)
const slots=[
 ['头部',['针织帽','矿工帽','通讯头盔'],['粗纺毛线','旧车顶板','车载电台'],'M3 16v-3a9 9 0 0 1 18 0v3M2 16h20v4H2zM12 4v6'],
 ['面部',['护目镜＋围巾','双滤面罩','焊接面屏','不佩戴','只戴围巾'],['旧布料','引擎滤芯','车窗玻璃','露出全脸','露出眼睛'],'M2 6h20l-1 9-6 1-3-4-3 4-6-1zM5 9h3m8 0h3'],
 ['上衣',['帆布夹克','维修工装','动力外骨骼'],['旧篷布','工具袋','液压杆'],'M8 3 2 7l3 6 2-1v9h10v-9l2 1 3-6-6-4q-4 6-8 0Z'],
 ['下装',['旧长裤','护膝工装裤','助力腿甲'],['粗布','轮胎胶皮','悬挂支架'],'M6 3h12l2 18h-6l-2-11-2 11H4zM6 7h12'],
 ['鞋子',['帆布鞋','皮革工靴','钢头重靴'],['橡胶底','旧座椅皮','保险杠'],'M4 4h8v7l8 3 1 6H3zM3 17h17M9 8h3'],
 ['背部',['信差包','远行背包','动力背架'],['旧挎包','帐篷卷','蓄电池'],'M5 6h14v15H5zM9 6V3h6v3M8 14h8v4H8zM5 10h14'],
 ['手持',['开口扳手','电动扳手','切割机'],['旧工具','雨刷电机','角磨机'],'M20 5a6 6 0 0 1-6 8L6 21l-3-3 8-8a6 6 0 0 1 7-7l-4 4 3 2z'],
 ['腰带',['皮腰带','工具腰带','电池腰封'],['旧皮革','螺栓包','电池组'],'M2 8h20v9H2zM9 6h6v13H9zM18 12h1']
]
const fitting=document.createElement('select')
if(previewSize){
 slots[5][0]='饰带'
 slots[5][1]=['深棕','焦糖','墨绿']
 slots[5][2]=['皮革','织带','帆布']
 fitting.setAttribute('aria-label','试背背包，不改变装备')
 fitting.style.cssText='margin-left:auto;color:#ffda90;background:#213935;border:1px solid #b78948;border-radius:6px;padding:4px;font:inherit'
 for(const [size,[name]] of Object.entries(trailPacks))fitting.add(new Option((+size===equippedSize?'已装备':'试背')+' · '+name+' '+size+' 格',size))
 fitting.value=equippedSize
 fitting.onchange=()=>{previewSize=+fitting.value;update()}
}
const sets=[
 ['流浪者','03000000',3],['拾荒者','14011101',0],['机械师','11111111',0],['重装拾荒者','21222222',1],['城主','22222212',5]
]
let saved=readLook(),look=saved||{code:sets[2][1],dye:0,gender:0},active=0
const undoStack=[]
const make=(id,html,fn)=>{
 const b=document.createElement('button');b.innerHTML=html;b.onclick=fn;$(id).append(b);return b
}
function update(next){
 if(next&&(next.code!==look.code||next.dye!==look.dye||next.gender!==look.gender)){undoStack.push(look);look=next}
 $('feedback').textContent=''
 applyLook(look)
 const outfit=sets.findIndex(([,code,dye])=>look.code===code&&look.dye===dye)
 $('look').textContent=sets[outfit]?.[0]||'自定义造型'
 $('part').textContent=slots[active][0]+' · '+slots[active][1][look.code[active]]
 if(active===5&&previewSize)$('part').append(fitting)
 const values={gender:look.gender,sets:outfit,slots:active,colors:look.dye,choices:active===1?[3,4,0,1,2].indexOf(+look.code[1]):+look.code[active]}
 for(const [id,index] of Object.entries(values))Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 $('undo').disabled=!undoStack.length;$('restore').disabled=!saved
 dirty=true
}
function select(i){
 active=i;$('choices').replaceChildren()
 const order=i===1?[3,4,0,1,2]:[0,1,2]
 order.forEach(n=>make('choices',slots[i][1][n]+'<span>'+slots[i][2][n]+'</span>',()=>update({...look,code:look.code.slice(0,i)+n+look.code.slice(i+1)})))
 update()
}
;['男','女'].forEach((name,gender)=>make('gender',name,()=>update({...look,gender})))
sets.forEach(([name,code,dye])=>make('sets',name,()=>{update({...look,code,dye});fullView()}))
slots.forEach(([name,,,path],i)=>make('slots','<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name,()=>{select(i);hero.rotation.y=i===5?PI+.43:.49;zoom=1;dirty=true}))
palette.forEach((c,dye)=>{
 const b=make('colors','',()=>update({...look,dye}));b.style.background=c
 b.setAttribute('aria-label',['沙金','铁锈红','松石绿','军绿','靛蓝','象牙白'][dye])
})
$('undo').onclick=()=>{look=undoStack.pop();update()}
$('save').onclick=()=>{
 try{localStorage.setItem(storageKey,JSON.stringify(look));saved=look;update();$('feedback').textContent='造型已保存在当前浏览器'}
 catch{$('feedback').textContent='当前浏览器无法保存造型'}
}
$('restore').onclick=()=>update(saved)
function fullView(){hero.rotation.y=.49;pitch=.25;zoom=1;dirty=true}
$('whole').onclick=fullView
$('turn').onclick=()=>{hero.rotation.y+=PI;dirty=true}
function indicateSide(){
 const name=cos(hero.rotation.y)<0?'正面':'背面'
 if($('turn').textContent!==name)$('turn').textContent=name
}
function magnify(factor){zoom=T.MathUtils.clamp(zoom*factor,.46,1.24);dirty=true}
$('plus').onclick=()=>magnify(.81)
$('minus').onclick=()=>magnify(1/.81)
cv.onwheel=e=>magnify(Math.exp(e.deltaY*.001))
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,hero.rotation.y,pitch]}
cv.onpointermove=e=>{
 if(!drag)return
 hero.rotation.y=drag[2]+(e.clientX-drag[0])*.012
 pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.005,.23,.91);dirty=true
}
const portrait=matchMedia('(max-width:820px) and (orientation:portrait)')
let span=0
function layout(){
 const w=innerWidth,h=innerHeight
 const side=portrait.matches?0:document.querySelector('aside').offsetWidth+.02*w
 const base=h-document.querySelector('nav').getBoundingClientRect().top+(portrait.matches?6:56)
 cam.setViewOffset(w,h,side/2,base/2,w,h)
 span=Math.max(3.91*h/(h-base),2.48*h/(w-side))
 dirty=true
}
view.frame=()=>span
view.target=()=>[0,.95+(1-zoom)*[1.12,1.02,.52,-.65,-1.28,.48,.04,.02][active],0]
yaw=0;fullView();select(previewSize?5:0)
if(previewSize){hero.rotation.y=PI+.51;zoom=.8}
layout()
addEventListener('resize',layout)
const still=matchMedia('(prefers-reduced-motion: reduce)')
const torsoRestY=torso.position.y
let breathing=0
view.simulate=dt=>{
 indicateSide()
 if(still.matches||drag)return
 breathing+=dt
 animateFace(breathing)
 const inhale=sin(breathing*2)
 torso.position.y=torsoRestY+.005*inhale
 head.rotation.y=.066*sin(breathing*.83)
 head.rotation.x=.021*inhale
 dirty=true
}

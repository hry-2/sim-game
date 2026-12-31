'use strict'
function journeyClock({room,showcase,fill,lamp,windowLight,life,stop}){
 let minutes=journey?.short&&!journey.cargoTrial&&!journey.productionTrial?1080:480
 const hour=()=>minutes%1440/60
 const display=()=>String(Math.floor(hour())).padStart(2,'0')+':'+String(Math.floor(minutes)%60).padStart(2,'0')
 const dial=document.createElement('button'),panel=document.createElement('dialog')
 dial.id='dayDial';dial.hidden=true
 panel.id='nightCamp'
 panel.innerHTML='<div class="homeRow"><strong></strong><button aria-label="关闭">×</button></div><h2>公路露营</h2><p></p><button class="gold" id="overnight">睡到早上 06:00</button><section hidden><small>试玩 · 切换时段</small><div></div></section>'
 document.body.append(dial,panel)
 panel.querySelector('button').onclick=()=>panel.close()
 function jump(h,rest=false){
  if(rest){
   journey?.missions.mark('night')
   life.suppliesState.energy=100
   life.suppliesState.fire=life.suppliesState.meal=0
   if(hour()>=20)minutes+=1440
  }
  minutes=Math.floor(minutes/1440)*1440+h*60
  panel.close();dirty=true;tripSave.write()
 }
 function preview(breakTime=false){
  const section=panel.querySelector('section')
  section.hidden=false
  for(const [name,h] of [['清晨',6],['白天',12],...(breakTime?[['午后',15.2]]:[]),['黄昏',18],['夜晚',22]]){
   const b=document.createElement('button')
   b.textContent=name;b.onclick=()=>jump(h)
   section.querySelector('div').append(b)
  }
  if(!tripSave.open)minutes=18*60
 }
 dial.onclick=()=>{
  if(modal()||job||expedition.active||Math.abs(v)>.05)return
  stop();keys.clear();clearPressed()
  panel.querySelector('strong').textContent='第 '+(1+Math.floor(minutes/1440))+' 天　'+display()
  const evening=hour()>=20||hour()<6
  $('overnight').disabled=!evening
  panel.querySelector('p').textContent=evening?'睡到天亮，体力回满。加工和做饭会保留当前进度。':'20:00 至次日 06:00 可停车过夜。天黑后车灯和手电会自动开启。'
  panel.showModal()
 }
 $('overnight').onclick=()=>jump(6,true)
 const beams=[]
 for(const side of [-1,1]){
  const beam=add(rig,new T.SpotLight(0xffdc94,0,14,.41,.65,1.25),side*.74,1.29,-2.7)
  beam.target=group(rig,side*1.16,0,-9);beams.push(beam)
 }
 const torch=add(scene,new T.SpotLight(0xffedb5,0,8,.58,.63,1.15))
 torch.target=group(scene)
 const ambient=add(showcase,new T.PointLight(0xffb55f,0,3.2),0,1.39,.34)
 const gold=new T.Color(0xff893c),day=new T.Color(0xffe5c2),moon=new T.Color(0x89acff)
 const blue=new T.Color(0x172c50),mist=new T.Color(journey?.theme.sky??0xf4d1a1),rose=new T.Color(0xf18e66)
 const skyDay=sky.color.clone(),cold=new T.Color(0x6485c2)
 const canvas=document.createElement('canvas')
 canvas.width=288;canvas.height=112
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const outside=new T.MeshBasicMaterial({map})
 const glassView=mesh(room,new T.PlaneGeometry(1.214,.506),0,.58,-1.378,1,1,1,outside)
 glassView.castShadow=false
 for(const x of [-.205,.205])box(room,x,.58,-1.371,.023,.525,.018,iron)
 let last=''
 function horizon(dusk,dark){
  const key=Math.floor(minutes/3)+'/'+Math.floor(travel)
  if(key===last)return
  last=key
  const gradient=ctx.createLinearGradient(0,0,0,98)
  gradient.addColorStop(0,dark>.55?'#101933':dusk>.43?'#944d69':'#579cc4')
  gradient.addColorStop(1,dark>.55?'#486795':dusk>.43?'#ffb654':'#f9ddb4')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,288,112)
  ctx.fillStyle='#ffefbb'
  if(dark>.55)for(let i=0;i<27;i++)ctx.fillRect(i*113%288,i*79%59,1.6,1.6)
  ctx.beginPath();ctx.arc(236,24+dusk*33,12,0,PI*2);ctx.fill()
  for(let i=0;i<3;i++){
   ctx.fillStyle=(dark>.55?['#38486a','#283956','#142336']:['#b27b6b','#845753','#513f41'])[i]
   ctx.beginPath();ctx.moveTo(0,112)
   for(let x=0;x<=296;x+=8){
    const u=x+travel*(i+1)*.38
    ctx.lineTo(x,65+i*17+(12-i*4)*sin(u*.041+i)+5*sin(u*.117))
   }
   ctx.lineTo(296,112);ctx.fill()
  }
  ctx.fillStyle='#322d37'
  const x=286-(travel*5%320+320)%320
  ctx.fillRect(x,36,4,76);ctx.fillRect(x-12,44,28,4)
  map.needsUpdate=true
 }
 function tick(dt,inside,factory,demo){
  if(!journey)return
  minutes+=dt*2
  const h=hour(),dusk=Math.max(0,1-Math.min(Math.abs(h-6),Math.abs(h-18))/2)
  const dark=smooth((Math.abs(h-12)-5.8)/1.74)
  const lights=smooth((Math.abs(h-12)-5.1)/1.4)
  const phase=h<5||h>=20?'夜':h<8?'晨':h<17?'昼':'暮'
  const parked=inside||Math.abs(v)<=.05
  dial.hidden=demo||modal()||!!job||expedition.active
  dial.disabled=!parked
  dial.classList.toggle('indoors',inside)
  setHudText('dayDial',phase+' '+display()+(parked&&(h>=20||h<6)?' · 露营':''))
  sun.color.copy(day).lerp(gold,dusk).lerp(moon,dark)
  sun.position.set(-9*cos((h-6)*PI/12),5+6*Math.max(0,cos((h-12)*PI/12)),-4)
  sun.intensity=3.92-3.3*dark-.76*dusk
  sky.color.copy(skyDay).lerp(cold,dark);sky.intensity=.88-.64*dark
  rimLight.intensity=1.54+.64*dusk-1.23*dark
  scene.background.copy(mist).lerp(rose,dusk).lerp(blue,dark)
  scene.fog.color.copy(scene.background);scene.fog.density=.009+.009*dark
  uniforms.moonlight.value=dark*(inside?.32:1)
  for(const beam of beams)beam.intensity=window.marketRaid?.lightsOut?0:lights*206
  torch.intensity=expedition.active?lights*55:0
  const a=expedition.actor,y=expedition.facing
  torch.position.set(a.x,1.24,a.z);torch.target.position.set(a.x+sin(y)*3,.15,a.z+cos(y)*3)
  windowLight.color.setRGB(1+lights*2,.62+lights*.71,.19+lights*.09)
  fill.intensity=1.41-.91*dark;fill.color.copy(day).lerp(cold,dark)
  lamp.color.copy(day).lerp(gold,dusk).lerp(moon,dark)
  lamp.intensity=3.47-2.98*dark
  ambient.intensity=lights*(factory?2.8:life.state().lamp?1.46:.32)
  showcase.background.setHex(0x24363b).lerp(blue,dark)
  if(inside&&!factory)horizon(dusk,dark)
 }
 return {tick,preview,hour,get open(){return panel.open},get minutes(){return minutes},restore(n){if(Number.isFinite(n)&&n>=0)minutes=n}}
}

import {sin,cos,HALF,max,clamp,damp,smooth,abs,dist,angle} from './math.js'
import {env} from './paint.js'
import {Battle} from './battle.js'
import {plan} from './tactics.js'
import {forms} from './green-road.js'
import {habitat} from './bestiary.js'

const heights=[1.22,1.174,2.331,1.19,1.811,2.094,2.241,2.133,2.76,2.134,2.444,3.381,2.612,3.96,3.788,3.997,4.378,5.68,3.846,1.761,2.126]
const range=[1.56,4.837,2.035,1.687,3.977,4.819,2.14,3.145,2.021,4.41,2.332,2.63,2.51,3.919,3.633,4.08,2.87,3.772,4.712,2.162,4.842]
const special=[4.326,5.651,4.156,5.814,4.532,5.911,3.881,5.817]
const specialMove=['跳起','向前冲','站到雷光之间','贴近首领','斜向走出火圈','移到两针之间','移到侧翼','两次跳起']
export function bindWatch(l,el){
 l.showCase=el?el.dataset.monster:null
 if(l.showCase==null)return
 l.wild=forms[el.dataset.animal]
 const animal=l.wild
 l.bodyHeight=animal?animal.scale*(animal.artCode==='sauta'?2.203:{ox:2.026,gob:1.727,witch:2.01,dead:1.929,cat:1.47}[animal.form]):heights[Number(l.showCase)]
 l.card=Number(l.showCase);l.behavior=l.state.study||0
 l.aim=l.state.angle??-.256;l.zoom=l.state.closeView?1:0
 const box=el.closest('.record-display')
 l.counter=box.querySelector('#card-clock');l.gauge=box.querySelector('#card-progress')
 if(l.behavior)return
 let pointer,pos
 el.onpointerdown=e=>{
  if(pointer!=null||e.button!==0)return
  pointer=e.pointerId
  pos=e.clientX
  el.setPointerCapture(pointer)
 }
 el.onpointermove=e=>{
  if(e.pointerId!==pointer)return
  const dx=(e.clientX-pos)/max(1,el.getBoundingClientRect().width)
  pos=e.clientX
  l.state.angle=(l.state.angle??l.aim)+dx*6.12
 }
 el.onpointercancel=el.onpointerup=el.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null}
}
function start(l){
 const i=l.card,mode=l.behavior
 l.company.clear();l.fx.clear()
 l.life=l.wounds=0;l.commanded=false;l.second=false;l.last=null
 const b=l.b=new Battle({...l.sample,focus:100},l.w,(ev,q)=>{
  if(ev==='hurt')l.wounds++
  l.fx.on(ev,q,b)
 })
 const o=l.wild
 const reach=o?.far?4.621:o?.style==='rush'||o?.style==='charge'||o?.chain?.[0]==='charge'?3.672:Math.min(2.563,(o?.range||1)*.846)
 const d=l.span=mode?(o?(mode===2?({plague:5.26,winter:6.211,grave:5.461,stampede:6.12}[o.special]||4.719):reach):mode===2?special[i-11]:range[i]):0
 const z=mode?-.581:0
 b.warp(mode?d*.5:6,z,-HALF);b.a.ready=1;b.a.inv=0
 const u=l.target=b.spawn(i,habitat(i).lv,-d*.5,z,{...(o?{data:o}:{}),arena:true,display:true,mult:80,yaw:mode?HALF:l.aim})
 u.seed=.733;u.aggro=0;u.cd=120;u.phase=mode===2?1:0
 l.x=l.z=0;l.y=l.bodyHeight/2;l.distance=l.bodyHeight*2.162
}
// These are ordinary directional movements in an isolated Battle. The
// hitboxes, follow-up delays, jump height and dash invulnerability are live.
function evade(l){
 const {card:i,target:u,b,behavior:mode,last:m,span:d}=l,a=b.a
 const lead=m.t-m.wind
 const input={dir:-HALF,yaw:-HALF,move:false}
 const dash=(at,dir,key='dash')=>{
  if(!l.commanded&&lead>=at){b.press(key,dir);l.commanded=true}
 }
 const go=(at,x,z)=>{
  if(lead<at)return
  const pt={x:x-d*.5,z:z-.581}
  if(dist(a,pt)>.054){input.move=true;input.dir=angle(a,pt);l.commanded=true}
 }
 if(l.wild&&mode===2){
  switch(l.wild.special){
   case 'quake':dash(-.263,-HALF,'jump');break
   case 'thunder':go(-.701,d,2.077);break
   case 'winter':go(-1.033,2.023,.579);break
   case 'plague':go(-.77,d+3.259,3.114);break
   case 'hunt':go(-.825,d-3.557,.863);break
   case 'stampede':go(-1.145,d-1.869,4.741);break
   case 'grave':
    if(lead<-.085){go(-.934,d-1.531,3.414);l.commanded=false}
    else dash(.207,-HALF,'jump')
    if(!l.second&&lead>=.998){b.press('jump',-HALF);l.second=true}
    break
   case 'slag':go(-1.018,.756,1.893);break
  }
 }else if(l.wild){
  if(m.name==='pyre')go(-.726,d,.881)
  else if(['ice','volt','venom'].includes(m.name))go(-.756,d-2.092,2.237)
  else if(['rush','charge','stone','bolt'].includes(m.name))go(-.382,d,2.517)
  else dash(-.163,.223)
 }else if(mode===2){
  if(i===11)dash(-.274,-HALF,'jump')
  if(i===12)dash(-.251,-HALF)
  if(i===13)go(-.673,d,2.097)
  if(i===14)go(-.996,2.053,.521)
  if(i===15)go(-1.018,.756,1.893)
  if(i===16)go(-.637,5.771,1.321)
  if(i===17)go(-1.281,1.115,4.167)
  if(i===18){
   dash(-.154,-HALF,'jump')
   if(!l.second&&lead>=.839){b.press('jump',-HALF);l.second=true}
  }
 }else if(i===17)go(-.829,d+2.391,3.374)
 else if(i===1||i===5||i===9)go(-.116,d,2.12)
 else if(i===4||i===15||i===18||i===20)dash(-.141,0)
 else if(i===13||i===14)dash(-.156,.764)
 else dash(-.165,i===16?.512:.257)
 if(l.commanded&&!input.move&&!a.dash)a.yaw=angle(a,u)
 return input
}
function modelView(l,dt){
 const {b,target:u,card:i,company:t,view:{camera},state}=l
 l.aim=damp(l.aim,state.angle??-.256,dt,21)
 l.zoom=damp(l.zoom,+!!state.closeView,dt,13)
 const k=l.zoom
 u.yaw=l.aim
 t.paint(b,l.time,dt,camera,true)
 t.rig.shade.visible=t.rig.node.visible=false
 const r=t.actors.get(u)
 const h=l.bodyHeight
 const focus=i===19?r.point(0,0,.192,.187):i===20?r.point(2,0,0,.076):r.point(2,0,i===7||i===14?.123:.089,.015)
 const y=h*.495
 const rad=l.wild?h*(l.wild.form==='cat'?2.536:2.201):h*([3,12].includes(i)?2.79:i===4?2.32:2.135)
 const close=l.wild?h*1.029:[1.32,1.28,1.944,1.691,1.38,1.5,1.464,1.224,2.046,1.5,1.515,2.648,3.101,2.42,1.933,2.811,2.465,2.688,1.973,2.766,1.689][i]
 const z=focus.z*k
 camera.position.set(focus.x*k,y+.154*h+(focus.y+.069-y-.154*h)*k,z+rad+(close-rad)*k)
 camera.lookAt(focus.x*k,y+(focus.y-y)*k,z)
 camera.updateMatrixWorld()
 l.fx.tick(b,dt,0,0,0,1)
}
function fightView(l,dt){
 const {target:u,b,view:{camera},behavior:mode,card:i}=l
 const a=b.a,n=max(1,Math.ceil(dt*120))
 let elapsed=0
 for(let j=0;j<n;j++){
  if(!l.last&&l.life>=.386){
   u.chargeNext=mode===2
   u.display=false;plan(b,u)
   l.last=u.act
  }
  if(l.last){
   elapsed+=b.step(dt/n,evade(l))
   if(!u.act){u.display=true;l.last.t+=dt/n}
  }else elapsed+=dt/n
 }
 const t=l.last
 const extra=l.wild&&mode===2?2.636:i===16&&mode===2?2.42:i===17&&mode===2?1.791:i===18&&mode===2?2.267:1.36
 if(t&&t.t>t.wind+extra)l.done=true
 const action=t?t.t-t.wind:-1
 const cue=l.wild?mode===2?({quake:'起跳',thunder:'走到雷光之间',winter:'靠近中心',grave:'连续起跳',stampede:'让开直道',plague:'跑出毒池',hunt:'绕出爪击范围',slag:'斜向跑出火圈'}[l.wild.special]):['ice','pyre','volt','venom','rush','charge','stone','bolt'].includes(t?.name)?'横移':'侧闪':mode===2?specialMove[i-11]:i===1||i===5||i===9?'横移':i===17?'跑出落点':'侧闪'
 const info=!t?'观察起手':action<0?'出招前 '+(-action).toFixed(2)+' 秒'+(l.commanded?'　'+cue:''):l.wounds?'受击':l.commanded?cue+(action>(l.wild&&mode===2?2.128:i===18&&mode===2?1.485:.516)?'　避开了':''):'留意落点'
 if(l.counter.textContent!==info)l.counter.textContent=info
 l.gauge.style.transform='scaleX('+(t?clamp(t.t/t.wind):0)+')'
 l.gauge.style.background=action>=0?'#a7feff':'#ffcb62'
 const elevation=mode===2?.729:i===4||i===17?.457:.348
 const apex=i===17&&mode===1?1.74*(smooth(.36,1.05,l.life)-smooth(1.36,1.9,l.life)):0
 const h=max(1.994,l.bodyHeight)+.149
 const span=abs(u.x-a.x)
 const x=damp(l.x,(u.x+a.x)*.5,dt,8.4)
 const soon=mode===1&&![1,5,9,17].includes(i)?smooth(-.403,-.16,action):0
 const z=damp(l.z,max((u.z+a.z)*.5,-.581+1.64*soon),dt,9.6)
 l.x=x;l.z=z
 const y=.434*h+apex
 const radius=max(mode===2?i===16?15.5:13.964:6.32+2.084*soon,(h+max(2.81*soon,abs(a.z-u.z))*.437+apex*.542)*2.299,(span+2.892)*1.28)
 const d=l.distance=l.life<.171?radius:damp(l.distance,radius,dt,radius>l.distance?17:5.5)
 camera.position.set(x+.04,y+sin(elevation)*d,z+cos(elevation)*d)
 camera.lookAt(x,y,z);camera.updateMatrixWorld()
 l.company.paint(b,l.time,elapsed,camera,true)
 l.fx.tick(b,elapsed,0,0,0,1)
}
export function watch(l,dt){
 env.focus.value.set(0,1,0)
 env.fogRange.value.set(16,42)
 if(!l.b||l.done){start(l);l.done=false}
 l.time+=dt;l.life+=dt
 if(l.behavior)fightView(l,dt)
 else modelView(l,dt)
 l.renderer.render(l.view.scene,l.view.camera)
}


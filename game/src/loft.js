import {V,TAU,PI,sin,cos,hypot,abs,min,max,mix,clamp,angle,dist,damp,turn} from './math.js'
import {npcBy} from './places.js'
import {placeRig} from './rig.js'
import {people,personPose} from './cast.js'
import {plinths} from './mementos.js'
import {OakHall} from './oakhall.js'
import {remaining} from './parcels.js'
import {lockers} from './safe.js'
import {sendAlong} from './homecoming.js'

const floor=()=>0
const host={...npcBy.lia,x:.027,z:-2.014,yaw:-.276}
const chest={type:'strongbox',x:-4.287,z:-2.178,h:1.67,name:'旧铁金库',action:'存取'}
const box={type:'inbox',x:4.363,z:-2.093,h:2.641,name:'飞鸟邮箱',action:'查收'}
const stairs={type:'out',x:.01,z:2.976,h:.58,name:'榆铃村',action:'前往'}
const wardrobe={type:'ward',x:-6.265,z:-2.346,h:2.757,name:'旅人衣柜',action:'试穿'}
const hearth={type:'fire',x:-7.119,z:1.458,h:2.718,name:'暖炉',action:'歇脚'}
const stops=[host,chest,box,stairs,wardrobe,hearth]
const place=['晴空阁','炉边小屋','栖铃树屋']
const radius={npc:2.933,strongbox:2.376,inbox:2.32,out:1.817,ward:1.642,fire:1.814,memorial:1.982}
function avoid(o,x,z,r){
 let dx=o.x-x,dz=o.z-z
 const d=hypot(dx,dz)
 if(d<r){o.x=x+(d?dx*r/d:0);o.z=z+(d?dz*r/d:r)}
}
export class Loft{
 constructor(app,state){
  const {b,c,p,a,lens}=app
  this.app=app;this.lodge=true;this.field=floor
  this.old={x:a.x,z:a.z,yaw:a.yaw,look:lens.yaw,pitch:lens.pitch,zoom:lens.zoom,side:lens.side}
  this.source={w:b.w,units:b.units,boxes:b.boxes,hazards:b.hazards,homeward:b.homeward}
  this.near=stops;this.spent=0
  this.outside={sector:c.sector,auto:c.auto,drops:c.drops}
  c.lodge=this;c.drops=[];c.auto=null
  Object.assign(b,{units:[],boxes:[],hazards:[],w:this,homeward:null})
  c.world.root.visible=false
  app.residents.hide()
  app.fx.clear();app.team.clear();app.restoreInput(true)
  this.swap()
  this.rig=app.concierge??=app.team.make(people(0))
  this.rig.node.rotation.y=-.21
  const x=state?.x??-1.217,z=state?.z??.296
  const yaw=state?.yaw??(lens.side?1.253:PI-.034)
  b.warp(x,z,yaw)
  this.push(a);a.inv=0;b.rest=0
  lens.snap(lens.side?(state?.look??.001):yaw-PI,5.61,lens.side?.178:.174)
  this.frame(lens,0)
  c.nearby=this.closest()
  this.armed=dist(a,stairs)>1.65
  p.waiting=this.outside.drops
  app.hud.clear();app.hud.init();app.warpTimer=.421
  c.badge('榆铃旅馆',c.sector)
  app.audio.line(p.main===0?'guestHello':'guestAgain',.63)
  c.save()
 }
 swap(){
  let {app}=this,{p,c}=app
  let style=p.innStyle||0
  const rooms=app.interior??=[]
  this.hall?.hide()
  this.hall=rooms[style]??=new OakHall(app.view,style)
  this.hall.open();c.sector=place[style]
  this.near=style?stops:stops.slice(0,4).concat(plinths)
  this.hall.memories?.adorn(p)
  this.rename()
 }
 get chestLabel(){return lockers[this.app.p.safeLv||0]}
 rename(){
  chest.name=lockers[this.app.p.safeLv||0]
 }
 push(o,r=.336){
  o.x=clamp(o.x,-6.797+r,6.74-r)
  o.z=clamp(o.z,-3.958+r,3.875-r)
  const span=max(0,abs(o.x)-2.62)
  o.z=clamp(o.z,-3.929+r+span*.552,3.954-r-max(0,span-1.184)*.256)
  if(this.hall.airy===false){
   if(o.x>5.44)o.x=5.44
   if(o.z>2.996&&abs(o.x)<1.658)o.z=2.996
  }
  avoid(o,host.x,host.z,r+.347)
  for(let d of [-.49,0,.49])avoid(o,chest.x+d,chest.z-d*.19,r+.542)
  avoid(o,box.x,box.z,r+.471)
  o.x=clamp(o.x,-6.82+r,6.92-r)
  o.z=max(o.z,-3.929+r+max(0,abs(o.x)-2.62)*.552)
 }
 sight(){return true}
 ray(){return 1}
 update(){}
 closest(){
  const c=this.app.c,a=c.a
  let best=null,pick=1e8
  for(let n of this.near){
   let d=dist(a,n)
   if(d>radius[n.type]+(n===c.nearby?.162:0))continue
   const s=d-.23*cos(a.yaw-angle(a,n))-(n===c.nearby?.142:0)
   if(s<pick){best=n;pick=s}
  }
  return best
 }
 capture(){
  const {p,a,lens}=this.app
  p.lodge={x:a.x,z:a.z,yaw:a.yaw,look:lens.yaw}
  p.waiting=this.outside.drops
  p.x=this.old.x;p.z=this.old.z;p.yaw=this.old.yaw
 }
 tick(dt,input){
  const {c,p,a,b}=this.app
  const time=b.step(dt,input)
  this.spent+=dt
  p.clock=(p.clock+dt/23.8)%24;p.played+=dt
  c.nearby=this.closest()
  c.tick+=dt
  if(!this.armed)this.armed=dist(stairs,a)>1.8
  if(this.armed&&this.spent>.517&&input.move&&a.z>2.596&&abs(a.x)<1.42&&cos(input.dir)>.278&&!a.dash){
   this.depart()
  }else if(c.tick>6.707||c.needSave&&c.tick>1.58){c.tick=0;c.needSave=false;c.save()}
  return time
 }

 camera(x,y,z,ray,len){return len}
 frame(l,dt){
  const {a,b}=this.app,c=l.camera
  const s=sin(l.yaw),co=cos(l.yaw),phi=clamp(l.pitch,-min(.161,.73/max(1,l.dist)),.946)
  const x=a.x,z=a.z,tall=clamp(1.39-c.aspect)
  let focusX=mix(x*(.07+.697*clamp((abs(x)-1.4)/2.58)),x,clamp(.73*abs(s)+smoothZoom(l.zoom)))
  let focusZ=mix(z*.739,z,.369)
  let detail=0
  if(!l.side){
   // Move the eye to the shoulder only on a close approach. Never steer yaw.
   const n=this.app.c.nearby
   if(n?.type==='memorial'&&!b.party?.alive){
    const facing=-n.sign*s
    detail=clamp((facing-.44)*2.73)*clamp((4.729-l.zoom)*.597)*clamp((2.242-dist(a,n))*1.326)
   }
   const shoulder=(.493+detail*.715)*(1-.63*tall)
   focusX=x+co*shoulder-s*(.415+detail*.579)
   focusZ=z-s*shoulder-co*(.415+detail*.579)
  }
  let spread=0
  if(b.party?.alive){
   let v=b.party.a
   focusX=mix(focusX,v.x,.425)
   focusZ=mix(focusZ,v.z,.443)
   spread=clamp((dist(a,v)-2.197)*.512,0,5.17)
  }
  if(tall){focusX=mix(focusX,x,tall*.782);focusZ=mix(focusZ,z,tall*.263)}
  const linger=1-clamp((4.83-l.zoom)*.545)
  const raised=1.143+(l.side?.373:.213)*linger+min(.84,a.air*.56)-.174*tall+.224*detail
  let d=(l.zoom+(l.side?.991:.115)+spread)*min(2.169,max(1,(1.442/c.aspect)**.812))
  const wide=1+(l.side?.817:.042)*linger
  const alpha=l.first?1:1-Math.exp(-dt*11.82)
  l.focus.set(mix(l.focus.x,focusX,alpha),mix(l.focus.y,raised,alpha),mix(l.focus.z,focusZ,alpha))
  l.shake=damp(l.shake,0,dt,23);l.impact=damp(l.impact,0,dt,18)
  l.pause=max(0,l.pause-dt)
  l.dist=l.first?d:damp(l.dist,d,dt,13.39)
  l.first=false;l.cut=0;b.broad=l.side
  const ray=l.ray.set(s*cos(phi),sin(phi),co*cos(phi))
  c.position.copy(l.focus).addScaledVector(ray,(l.dist-l.impact*.41)*wide)
  c.lookAt(l.focus)
  if(abs(c.zoom-wide)>.0001){c.zoom=wide;c.updateProjectionMatrix()}
  c.updateMatrixWorld()
 }
 get waiting(){return this.app.c.quest?.npc==='lia'&&[0,6].includes(this.app.p.main)}
 receive(){if(this.waiting)this.talk(host)}
 talk(n){
  const {app}=this,{p,c}=app
  if(!n){app.open('lodge');return}
  if(n===host){
   if(this.waiting)app.open('talk',{o:n,q:c.quest})
   else app.open('lodge',{o:n})
  }
  else if(n.type==='memorial')app.open('log',{tab:5,record:n.i+11})
  else if(n===chest)app.open('strongbox')
  else if(n===box)app.open('inbox')
  else if(n===stairs)this.depart()
  else if(n===wardrobe)app.open('wardrobe',{weave:p.weave?.slice()||[0,0,0]})
  else if(n===hearth){c.rest();if(app.modal)app.close();else app.restoreInput(true)}
 }
 draw(camera,t,dt,talk,speech){
  const {rig,hall,app}=this,{c}=app
  const target=angle(host,c.a),meeting=talk===host
  const phi=meeting?target:turn(rig.node.rotation.y,dist(c.a,host)<3.241?target*.667:-.19,clamp(dt*3.11))
  placeRig(rig,host.x,0,host.z,phi,floor)
  rig.node.visible=rig.shade.visible=!(meeting&&speech?.single&&speech.hero)&&camera.position.distanceTo(rig.node.position)>1.245
  if(rig.node.visible){
   personPose(rig,t,meeting,meeting&&!speech?.hero&&speech?.mouth>0,speech)
  }
  if(hall.style!==c.p.innStyle)this.swap()
  this.hall.storage.tick(app,dt)
  this.hall.memories?.tick(app,t,dt)
 }
 lights(e,t){
  const {dust:d,f}=e
  const hue=0x83f8ff
  if(this.hall.hollow){
   const s=.37+.169*cos(t*2.814)
   f.ring(.009,.071,2.816,1.311,.642,0x54e9ff,1,TAU,0,.36,true)
   f.ring(.009,.074,2.812,1.061,.486,0x75faff,s,TAU,0,.54,true)
   for(let j=0;j<45;j++){
    const a=t*.24+j*TAU/45,phase=(t*.538+j*.377)%1
    d.fire.add(1.159*cos(a),.071+phase*.91,2.814+sin(a)*.534,.041,.233,0x4acafa,(1-phase)*.765)
   }
  }
  for(let sign of [-1,1]){
   const x=1.618*sign,y=.681+.116*cos(t*2.728+sign*.35),z=2.791
   f.ring(x,.061,z,.326,.282,0xc6b8ff,.844,TAU,0,.38,true)
   f.ring(x,.085,z,.26,.226,hue,.753,TAU,0,.34,true)
   d.solid.add(x,y,z,.268,.264,0x499cfb,.981)
   d.fire.add(x,y,z,.72,.762,hue,.36)
   d.fire.add(x-.031,y+.039,z,.156,.156,0xd8ffff,.766,0,4)
   for(let j=0;j<12;j++){
    let a=t*1.866+j*TAU/12+sign*2.3
    d.fire.add(x+.15*cos(a),y+.177*sin(a),z+.116*cos(a),.046,.049,hue,.821)
   }
  }
  for(let j=0;j<27;j++){
   let phase=(j*.717+t*.631)%1
   d.fire.add(sin(71.183*j)*1.485,.149+phase*.956,2.639+cos(j*12.151)*.334,.024,.073,0xc9d7ff,.894*sin(phase*PI))
  }
  for(let j=0;j<2;j++)for(let k of [-1,1]){
   let z=2.323+j*.379+sin(t*3.13)*.073
   const rise=.049+.096*(1+cos(t*2.9+j))
   const fade=.686+.249*sin(t*2.9+j)
   f.beam(V(k*.371,rise,z),V(0,rise,z+.234),.019,.09,hue,fade)
   f.beam(V(k*.268,rise+.019,z+.083),V(0,rise+.017,z+.241),.018,.045,0xedffff,fade)
  }
 }
 drawTags(hud){
  const app=this.app
  if(app.modal)return
  const options=this.near
  for(let n of options){
   const d=dist(n,app.a)
   if(n===hearth&&d>3.7||n===wardrobe&&d>3.219||n===stairs&&d>1.974)continue
   if(n===stairs&&app.c.nearby===n)continue
   const on=app.c.nearby===n
   if(n.type==='memorial'&&!on)continue
   const v=hud.project(n.x,n.h||2.106,n.z)
   if(!v||v[0]<44||v[0]>hud.W-44||v[1]<55||v[1]>hud.H-118||v[0]>hud.W-171&&v[1]<166)continue
   let label=n===chest?lockers[app.p.safeLv||0]:n.name
   const x=v[0],y=v[1]
   hud.word(label,x,y,on?'#ffea72':'#ffdc79','bold 17px "Microsoft YaHei",sans-serif',4,'#1e1539')
   if(n===host&&this.waiting)hud.word('!',x,y-22,'#ffe942','bold 32px Impact',5,'#5a1f10')
   if(n===box&&remaining(app.p))hud.word('✉',x,y-24,'#f9ffad','26px serif',4,'#533042')
  }
 }
 depart(silent=false,travel=false){
  const {app,old}=this,{c,b,lens}=app
  if(c.lodge!==this)return
  this.rig.node.visible=this.rig.shade.visible=false;this.hall.hide()
  c.world.root.visible=true
  Object.assign(b,this.source);Object.assign(c,this.outside)
  c.lodge=null
  app.team.clear();app.fx.clear()
  if(silent)return
  delete c.p.lodge
  if(c.p.chapter===2&&c.p.main===1&&!travel)old.yaw=angle(old,npcBy.smith)
  b.warp(old.x,old.z,old.yaw);b.rest=0;b.a.inv=0
  c.nearby=c.nearest();c.campTime=0
  sendAlong(c,true)
  if(lens.side)lens.snap(old.side?old.look:.065,old.zoom,old.pitch)
  else lens.snap(old.yaw-PI,old.side?5.34:old.zoom,old.side?.214:old.pitch)
  lens.step(b,0)
  if(app.modal)app.close();else app.restoreInput(true)
  app.hud.clear();app.hud.init()
  app.warpTimer=.427
  if(!travel)c.badge('榆铃村',c.p.main<2?'序章　树屋的来信':'榆铃旅馆')
  c.save();app.audio.ui('open')
  if(!travel)app.audio.line(c.p.main===1?'guestBye':'guestLater',.115)
 }
}
function smoothZoom(n){return clamp((5.11-n)/3.1)}

import {V,PI,sin,cos,atan2,hypot,round,min,max,clamp} from './math.js'
import {jobName} from './book.js'
import {region} from './valley.js'
import {personPose} from './cast.js'
import {playerPose} from './motion.js'
import {env} from './paint.js'
import {act,esc,text} from './widgets.js'

const moods=['得意','凝神','静听','笑意']
const faces=[[0,0],[0,1],[1,1],[1,0]]
const poses=['闲立','招牌动作','迎战','凯旋']
const cn='"Microsoft YaHei UI","Microsoft YaHei",sans-serif',ink='KaiTi,"Kaiti SC",SimSun,serif'
const gild='#d7ad63'
function script(g,s,x,y,font,fill,align='left',space=0){
 g.save()
 g.font=font;g.textAlign=align;g.fillStyle=fill;g.textBaseline='middle'
 if('letterSpacing' in g)g.letterSpacing=space+'px'
 g.shadowColor='#140909';g.shadowBlur=4;g.shadowOffsetY=2
 g.fillText(s,x,y);g.restore()
}
// The world canvas is composited over the night-blue body in the client.
// Keep the same backing on export, including translucent light and fog.
export function photographicPaper(dst,source){
 const g=dst.getContext('2d')
 g.fillStyle='#10101b'
 g.fillRect(0,0,dst.width,dst.height)
 g.drawImage(source,0,0,dst.width,dst.height)
 return g
}
// Render again at print resolution. Enlarging the preview would enlarge
// its pixels too. The coach and boat stay on this exact simulation tick.
export function landscape(view){
 const r=view.renderer,src=r.domElement,ratio=r.getPixelRatio()
 const scale=min(3840/innerWidth,2560/innerHeight,max(ratio,min(1920/innerWidth,1240/innerHeight)))
 const canvas=document.createElement('canvas')
 try{
  if(scale!==ratio)r.setPixelRatio(scale)
  view.draw()
  canvas.width=src.width;canvas.height=src.height
  const g=photographicPaper(canvas,src)
  return {canvas,g}
 }finally{
  if(scale!==ratio){r.setPixelRatio(ratio);view.draw()}
 }
}
// This transparent canvas is also used for export, so the composition on
// screen and the saved postcard share the same margins and typesetting.
export function imprint(g,w,h,album){
 const size=min(w/1280,h/760),W=w/size,H=h/size
 const {app,message}=album,p=app.p
 g.save();g.scale(size,size)
 for(let [a,b] of [[1,0],[0,1]]){
  const top=a===1,d=top?124:205
  const shade=g.createLinearGradient(0,H*b,0,top?d:H-d)
  shade.addColorStop(0,'rgba(17,7,11,.886)')
  shade.addColorStop(.442,top?'rgba(21,8,9,.171)':'rgba(24,11,15,.36)')
  shade.addColorStop(1,'rgba(28,12,15,0)')
  g.fillStyle=shade;g.fillRect(0,top?0:H-d,W,d)
 }
 g.lineWidth=2;g.strokeStyle=gild;g.strokeRect(17,17,W-34,H-34)
 g.lineWidth=.68;g.strokeStyle='#f6d78f';g.strokeRect(22,22,W-44,H-44)
 for(let sx of [-1,1])for(let sy of [-1,1]){
  g.save()
  g.translate(sx===1?0:W,sy===1?0:H);g.scale(sx,sy)
  g.fillStyle='#33232a';g.strokeStyle='#ffcc72'
  g.lineWidth=1.31
  g.beginPath()
  g.moveTo(12,12);g.lineTo(78,12);g.lineTo(62,17);g.lineTo(38,17);g.lineTo(33,25)
  g.lineTo(26,26);g.lineTo(17,39);g.lineTo(17,62);g.lineTo(12,78);g.closePath();g.fill();g.stroke()
  g.beginPath();g.moveTo(17,17);g.lineTo(41,31);g.lineTo(49,30);g.lineTo(41,34);g.lineTo(34,34)
  g.lineTo(34,41);g.lineTo(30,49);g.lineTo(31,41);g.closePath();g.fill();g.stroke()
  g.translate(21,21);g.rotate(PI/4);g.fillStyle=gild;g.fillRect(-4,-4,8,8)
  g.restore()
 }
 const area=album.journey|| (album.party?'风炉城':app.c.lodge?'榆铃旅馆':app.c.run?app.c.run.gate.name:region(app.a.x,app.a.z))
 const tr=album.voyage?'小满号 · 航海留影':album.journey?'旧驿邮车 · 沿途留影':album.party?'邮路酒馆 · 旅人合影':app.c.lodge?app.c.sector:app.c.run?app.c.run.current.name:app.c.season
 script(g,area,55,56,'bold 33px '+ink,'#ffeabe','left',3)
 script(g,tr,56,87,'14px '+cn,'#ecd8ac','left',2)
 script(g,'归风战记',W-53,48,'bold 23px '+ink,'#ffe396','right',4)
 script(g,'◆  没寄出的信',W-56,75,'14px '+cn,'#f1d9ae','right',2)
 let note=message.trim()
 if(note){
  script(g,note,W/2,H-94,'bold 32px '+ink,'#fff2d1','center',3)
  g.beginPath();g.moveTo(W/2-168,H-71);g.lineTo(W/2+168,H-71)
  let line=g.createLinearGradient(W/2-168,0,W/2+168,0)
  line.addColorStop(0,'transparent');line.addColorStop(.5,gild);line.addColorStop(1,'transparent')
  g.strokeStyle=line;g.stroke()
 }
 const who=album.party||[p.name]
 if(album.mate&&app.b.party)who.push(app.b.party.p.name)
 if(album.guest)who.push('岑')
 const line=album.party?who.join('　·　'):who.length>1?who.join('　与　')+'　·　Lv.'+p.lv:p.name+'   ·   Lv.'+p.lv+'   '+jobName(p)
 g.font='bold 18px '+cn
 const scale=min(1,(W-128)/max(g.measureText(line).width,1))
 g.translate(W*.5,H-52);g.scale(scale,1)
 script(g,line,0,0,'bold 18px '+cn,'#f2d696','center',1)
 g.restore()
}
const kept=r=>({emotion:r.main.uniforms.expression.value.clone(),yaw:r.node.rotation.y,visible:r.node.visible,pos:r.pos.map(o=>o.clone()),rot:r.rot.map(o=>o.clone())})
function restore(r,saved){
 for(let i=0;i<r.pos.length;i++){
  r.pos[i].copy(saved.pos[i])
  r.rot[i].copy(saved.rot[i])
 }
 r.main.uniforms.expression.value.copy(saved.emotion)
 r.node.rotation.y=saved.yaw;r.node.visible=saved.visible;r.fresh=false;r.update()
}
const ribbon=active=>active?'◆　纪念边框':'◇　原画面'
export class Album{
 constructor(app){
  const {a,view,team}=app,camera=view.camera,rig=team.rig
  this.app=app;this.still=!a.act&&!a.death&&!a.hurt&&!a.air&&!a.dash&&!app.b.combat&&!app.c.match
  this.message=app.inscription??'说好了，下次还在这里见。'
  this.frame=app.showFrame??true
  team.coat.show(false)
  this.rig=rig;this.hidden=false;this.pose=-1;this.drag=null;this.stale=true
  this.initial={pos:camera.position.clone(),turn:camera.quaternion.clone(),fov:camera.fov,cut:env.cutaway.value.clone()}
  this.saved=kept(rig)
  this.guest=app.b.homeward&&!app.c.match&&!app.c.run&&team.npc.find(r=>r.def.look===16)
  if(this.guest){
   this.homeSaved=kept(this.guest)
   const h=app.b.homeward
   this.homePoint=V(h.x,h.y+1.042,h.z)
  }
  this.bystanders=[...team.npc,...app.residents.rigs,app.c.lodge?.rig].filter(r=>r?.node.visible&&r!==this.guest)
  for(let r of this.bystanders)r.main.uniforms.obscure.value=0
  this.origins=this.bystanders.map(r=>r.node.position.clone().add(V(0,1.08,0)))
  this.mate=(app.b.party&&team.friend)||this.guest
  this.three=this.guest&&this.mate!==this.guest
  if(this.mate){
   this.mateSaved=kept(this.mate)
   const u=app.b.party?.a||app.b.homeward
   this.matePoint=V(u.x,u.y+1.042+u.air,u.z)
   if(u.act||u.air||u.hurt||u.death||u.dash)this.still=false
  }
  this.anchor=V(a.x,a.y+1.042+a.air,a.z)
  this.yaw=a.yaw
  this.canvas=document.createElement('canvas')
  this.canvas.id='postcard-art';document.body.append(this.canvas)
  this.controls=new AbortController()
  this.dragging()
  document.body.classList.add('camera-on')
  this.reset()
 }
 reset(){
  const a=this.app.a,{pos,turn,fov}=this.initial
  const axis=V(0,0,-1).applyQuaternion(turn)
  const front=clamp(axis.dot(this.anchor.clone().sub(pos)),1.26,13.76)
  this.target=pos.clone().addScaledVector(axis,front)
  const dx=pos.x-this.target.x,dz=pos.z-this.target.z
  this.pitch=atan2(pos.y-this.target.y,hypot(dx,dz))
  this.heading=atan2(dx,dz);this.len=front;this.fov=fov
  this.pose=-1;this.yaw=a.yaw;this.restoreRig()
  this.mood=this.saved.emotion.y>.5?1:0
  this.frameSubject=0
  this.ui()
 }
 restoreRig(){
  restore(this.rig,this.saved)
  if(this.three)restore(this.guest,this.homeSaved)
  if(this.mate){
   restore(this.mate,this.mateSaved);this.second=-1
  }
 }
 together(){
  // Stage the camera on the nearest side of the line between both heroes.
  // We never move the characters or alter their world-space facing.
  const v=this.matePoint.clone().sub(this.anchor),h=atan2(v.x,v.z)+PI*.5
  this.heading=h+(cos(h-this.heading)<0?PI:0)
  this.pitch=.085
  const subjects=[this.anchor,this.matePoint]
  if(this.three)subjects.push(this.homePoint)
  this.target=subjects.reduce((a,b)=>a.add(b),V()).divideScalar(subjects.length)
  this.target.y-=.14
  const cam=this.app.view.camera,f=Math.tan(cam.fov*PI/360)
  this.len=clamp(max(1.618/f,(1.317+v.length()*.65)/f/cam.aspect),3.9,15.47)
  if(this.three){
   const radius=max(...subjects.map(a=>this.target.distanceTo(a)))
   this.len=clamp(max(1.683/f+radius*.375,(.932+radius*1.28)/f/cam.aspect),4,23)
  }
  const w=this.app.c.w
  let highest=-1e5,best=this.heading,tilt=this.pitch
  for(let flip of [0,PI])for(let offset of this.three?[0,-.2,.2,-.4,.4,-.7,.7,-1,1,-1.31,1.31]:[0,-.19,.19,-.38,.38])for(let el of [.086,.24,.401,.633]){
   const heading=this.heading+flip+offset
   const eye=V(sin(heading)*cos(el),sin(el),cos(heading)*cos(el)).multiplyScalar(this.len).add(this.target)
   let score=-(flip?.711:0)-Math.abs(offset)*2.65-el*3.614
   if(this.three){
    const axis=subjects.map(a=>a.x*cos(heading)-a.z*sin(heading)).sort((x,y)=>x-y)
    const room=min(axis[1]-axis[0],axis[2]-axis[1])
    score-=19*max(0,.88-room)
   }
   for(let at of subjects){
    const ray=eye.clone().sub(at),length=ray.length()
    const gap=w.camera(at.x,at.y,at.z,ray.normalize(),length)
    if(gap<length-.04)score-=9.7+(length-gap)*1.618
    for(let o of this.origins){
     const along=o.clone().sub(at).dot(ray)
     if(along>.05&&along<length&&at.clone().addScaledVector(ray,along).distanceTo(o)<.879)score-=1.715
    }
   }
   if(score>highest){highest=score;best=heading;tilt=el}
  }
  this.heading=best;this.pitch=tilt
  const side=Math.sign(v.x*cos(best)-v.z*sin(best))||1
  this.yaw=this.rig.node.rotation.y=this.heading+.374*side
  this.mate.node.rotation.y=this.heading-.374*side
  if(this.three){
   personPose(this.guest,1.43)
   this.guest.node.rotation.y=this.heading-.17
  }
  if(this.pose<0){this.pose=0;this.action('pose')}
  if(this.second<0){this.second=0;this.action('other')}
 }
 portrait(){
  const rig=this.frameSubject&&this.mate?this.mate:this.rig
  const h=rig.point(2,0,.082,.029),face=rig.point(2,0,.082,1).sub(h)
  this.target=h
  this.target.y-=.074
  this.heading=atan2(face.x,face.z)+.39
  this.pitch=.013
  this.len=1.194
  this.frameSubject=this.mate?(this.frameSubject+1)%2:0
  text('[data-do="photo:portrait"]',this.frameSubject?'同伴特写':'人物特写')
 }
 ui(){
  const actor=this.still?act('photo:pose',this.pose<0?'换个姿势':poses[this.pose]+'　›','blue')+(this.mate?act('photo:other','同伴姿势','blue')+act('photo:pair',this.three?'三人合影':this.guest?'故友合影':'双人合影'):act('photo:turn','面向镜头')):''
  this.app.box.innerHTML='<div class="shutter-help">拖动旋转　 ·　右键平移　 ·　滚轮缩放　 ·　Tab 隐藏操作</div>'+
   '<section class="shutter">'+
   '<div class="shutter-msg"><label>题字</label><input aria-label="题字" id="write-note" maxlength="22" placeholder="给那年的自己留一句话" value="'+esc(this.message)+'"></div>'+
   '<div class="mid shutter-bar">'+actor+act('photo:portrait','人物特写','blue')+act('photo:face',moods[this.mood]+'　›','blue')+act('photo:style',ribbon(this.frame),'','id="gilt-btn"')+
   act('photo:reset','复位')+act('photo:hide','隐藏')+act('photo:save','存为 PNG','hot')+act('photo:back','返回')+'</div></section>'
  this.style()
 }
 style(){
  const show=this.frame
  this.canvas.hidden=!show
  this.app.box.querySelector('.shutter-msg').hidden=!show
  text('#gilt-btn',ribbon(show))
  this.stale=true
 }
 dragging(){
  let c=this.app.view.renderer.domElement
  const option={signal:this.controls.signal},cancel=()=>{this.drag=null}
  c.addEventListener('pointerdown',e=>{
   if(e.button!==0&&e.button!==2)return
   this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey}
   c.setPointerCapture(e.pointerId)
  },option)
  for(let ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,e=>{
   if(this.drag?.id!==e.pointerId)return
   if(this.hidden&&!this.drag.moved)this.toggle()
   cancel()
  },option)
  c.addEventListener('pointermove',e=>{
   if(this.drag?.id!==e.pointerId)return
   const a=this.drag,dx=e.clientX-a.x,dy=e.clientY-a.y
   a.x=e.clientX;a.y=e.clientY
   if(dx||dy)a.moved=true
   if(a.pan){
    const f=this.len/innerHeight*.93
    this.target.x-=cos(this.heading)*dx*f
    this.target.z+=sin(this.heading)*dx*f
    this.target.y+=dy*f
    this.target.sub(this.anchor).clampLength(0,4.289).add(this.anchor)
   }else{
    this.heading-=dx*.00593;this.pitch=clamp(this.pitch+dy*.00471,-.943,1.278)
   }
  },option)
  c.addEventListener('wheel',e=>{
   e.preventDefault()
   this.len=clamp(this.len*2**(Math.sign(e.deltaY)*.129),.718,15.47)
  },{...option,passive:false})
  window.addEventListener('resize',()=>{this.stale=true},option)
  window.addEventListener('blur',cancel,option)
 }
 toggle(){
  this.hidden=!this.hidden;this.app.box.hidden=this.hidden
  if(this.hidden){this.app.toastTimer=0;this.app.toast.style.opacity=0}
 }
 key(command){
  if(command==='pause'||command==='photo')this.exit()
  else if(command==='lock')this.toggle()
  else if(command==='ok')this.save()
 }
 action(key){
  if(key==='hide')this.toggle()
  if(key==='style'){
   this.frame=!this.frame;this.style()
  }
  if(key==='back')this.exit()
  if(key==='save')this.save()
  if(key==='reset')this.reset()
  if(key==='portrait')this.portrait()
  if(key==='face'){
   this.mood=(this.mood+1)%4
   text('[data-do="photo:face"]',moods[this.mood]+'　›')
  }
  if(key==='pair'&&this.still&&this.mate)this.together()
  if(key==='other'&&this.still&&this.mate){
   this.second=(this.second+1)%4
   const r=this.mate
   r.fresh=false
   if(this.mate===this.guest){
    // A shy salute, an open invitation, then the old starting pose.
    personPose(r,[.45,1.16,2.91,4.761][this.second],this.second===2)
    if(this.second===3){
     r.rot[4].set(.093,.063,-.307);r.rot[5].set(-1.218,.29,.708)
     r.rot[7].set(-.544,-.192,.231);r.rot[8].set(-1.896,-.129,-.463)
     r.rot[2].z=.139;r.update()
    }
   }else playerPose(r,{...this.app.b.party.a,walk:0,ready:.24,poseId:this.second,poseBlend:1},this.app.tm,0)
   text('[data-do="photo:other"]',this.guest===r?'岑 · '+['闲立','招手','应答','约定'][this.second]:'同伴 · '+poses[this.second])
  }
  if(key==='turn'&&this.still){
   const {position}=this.app.view.camera
   this.yaw=atan2(position.x-this.anchor.x,position.z-this.anchor.z)-.341
   this.rig.node.rotation.y=this.yaw
  }
  if(key==='pose'&&this.still){
   this.pose=(this.pose+1)%4
   const r=this.rig
   r.fresh=false
   playerPose(r,{...this.app.a,walk:0,ready:.24,poseId:this.pose,poseBlend:1},this.app.tm,0)
   r.node.rotation.y=this.yaw
   text('[data-do="photo:pose"]',poses[this.pose]+'　›')
  }
 }
 note(s){
  this.message=s;this.stale=true
 }
 draw(){
  const app=this.app,c=app.view.camera
  const k=cos(this.pitch),d=V(sin(this.heading)*k,sin(this.pitch),cos(this.heading)*k)
  c.position.copy(this.target).addScaledVector(d,this.len)
  const {x,z}=c.position
  c.position.y=max(c.position.y,app.c.w.field(x,z)+.172)
  c.lookAt(this.target);c.updateMatrixWorld()
  app.c.lodge?.hall.cut(c)
  const a=app.a
  env.cutaway.value.set(a.x,this.anchor.y,a.z,max(.031,this.initial.cut.w))
  this.rig.node.visible=c.position.distanceTo(this.anchor)>.784
  if(this.mate)this.mate.node.visible=c.position.distanceTo(this.matePoint)>.784
  if(this.three)this.guest.node.visible=c.position.distanceTo(this.homePoint)>.784
  const overlaps=(at,v)=>{
   const line=c.position.clone().sub(at),distance=line.length()
   const depth=v.clone().sub(at).dot(line.normalize())
   if(depth<.13||depth>=distance+1.1)return false
   const span=at.clone().addScaledVector(line,depth).sub(v)
   return hypot(span.x,span.z)<.783&&Math.abs(span.y)<1.9
  }
  this.bystanders.forEach((r,i)=>{
   const q=this.origins[i]
   r.node.visible=!(overlaps(this.anchor,q)||this.mate&&overlaps(this.matePoint,q)||this.three&&overlaps(this.homePoint,q))
   if(r.shade)r.shade.visible=r.node.visible
  })
  this.rig.main.uniforms.expression.value.set(...faces[this.mood])
  if(this.mate)this.mate.main.uniforms.expression.value.set(...faces[this.mood])
  if(this.guest)this.guest.main.uniforms.expression.value.set(...faces[this.mood])
  app.view.draw()
  if(this.stale&&this.frame){
   const el=this.canvas
   el.width=round(innerWidth*min(devicePixelRatio,2));el.height=round(innerHeight*min(devicePixelRatio,2))
   imprint(el.getContext('2d'),el.width,el.height,this)
   this.stale=false
  }
 }
 save(){
  if(this.busy)return
  const {renderer}=this.app.view,src=renderer.domElement
  const dst=document.createElement('canvas')
  const scale=min(3840/innerWidth,2560/innerHeight,max(1920/innerWidth,renderer.getPixelRatio()))
  this.busy=true
  let px=renderer.getPixelRatio()
  try{
   renderer.setPixelRatio(scale)
   this.draw()
   dst.width=src.width;dst.height=src.height
   const g=photographicPaper(dst,src)
   if(this.frame)imprint(g,dst.width,dst.height,this)
   const file='归风战记_'+this.app.p.name.replace(/[\\/:*?"<>|]/g,'')+'_'+Date.now()+'.png'
   this.app.audio.ui('page')
   dst.toBlob(b=>{
    this.busy=false
    if(!b){this.app.notify('保存失败，请重新拍摄。');return}
    const a=document.createElement('a'),url=URL.createObjectURL(b)
    a.download=file;a.href=url;document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    this.app.notify('纪念照已生成　'+dst.width+' × '+dst.height,'#ffdc94')
   },'image/png')
  }catch{
   this.busy=false;this.app.notify('保存失败，请缩小窗口后再试。')
  }finally{
   renderer.setPixelRatio(px);this.draw()
  }
 }
 exit(){
  const a=this.app,c=a.view.camera
  a.showFrame=this.frame;a.inscription=this.message
  this.controls.abort();this.canvas.remove()
  this.restoreRig();this.rig.node.visible=this.saved.visible
  for(let r of this.bystanders){
   r.node.visible=true
   if(r.shade)r.shade.visible=true
  }
  c.position.copy(this.initial.pos);c.quaternion.copy(this.initial.turn);c.updateMatrixWorld()
  env.cutaway.value.copy(this.initial.cut)
  document.body.classList.remove('camera-on')
  a.box.hidden=false;a.album=null;a.close()
 }
}

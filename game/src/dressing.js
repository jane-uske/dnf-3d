import {T,TAU,clamp,sin,max,min} from './math.js'
import {Workshop} from './smithy.js'
import {env} from './paint.js'
import {Rig,stand,hero} from './rig.js'
import {playerPose} from './motion.js'
import {adorn} from './outfit.js'
export function modelCard(hint){
 return '<div class="fit-stage"><canvas id="fit" width="504" height="640" aria-label="拖动旋转人物，滚轮缩放"></canvas><div class="fit-caption">'+hint+'</div><div class="fit-marker">◇　拖动旋转　◇</div></div>'
}
// The same skeleton and meshes as the game, lit independently, rendered before the world.
function studio(){
 const c=document.createElement('canvas'),w=c.width=504,h=c.height=640,x=w/2,y=h*.4
 const g=c.getContext('2d'),back=g.createRadialGradient(x,y,6,x,y,421)
 back.addColorStop(0,'#70627a');back.addColorStop(.48,'#393041');back.addColorStop(1,'#100e18')
 g.fillStyle=back;g.fillRect(0,0,w,h)
 const ring=(d,col,wide)=>{g.strokeStyle=col;g.lineWidth=wide;g.beginPath();g.arc(0,0,d,0,TAU);g.stroke()}
 g.save();g.translate(x,y)
 let a='#ccad7b55',b='#efd0a62a'
 for(let r of [193,206,211,255,269])ring(r,b,r===211?4:1.7)
 for(let j=0;j<48;j++){
  g.rotate(TAU/48)
  g.fillStyle=a;g.fillRect(0,195,1.5,j%4?5:10)
  if(j%4===0){
   g.beginPath();g.moveTo(0,219);g.lineTo(6,231);g.lineTo(0,244);g.lineTo(-6,231);g.closePath()
   g.stroke()
   g.beginPath();g.moveTo(0,171);g.lineTo(-81,154);g.lineTo(-159,117);g.stroke()
  }
 }
 g.restore()
 g.save();g.translate(x,h*.849);g.scale(1,.216)
 let f=g.createRadialGradient(0,0,0,0,0,261)
 f.addColorStop(0,'#08060ad9');f.addColorStop(.62,'#dc986036');f.addColorStop(1,'#04051100')
 g.fillStyle=f;g.fillRect(-252,-252,504,504)
 for(let r of [182,214,224,243])ring(r,r===214?'#c8985899':'#d6ad6775',r===214?7:2.3)
 g.restore()
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return map
}
export class Turntable{
 constructor(view){
  this.view=view;this.scene=new T.Scene();this.scene.background=studio()
  this.camera=new T.PerspectiveCamera(33,504/640,.04,25)
  this.rig=new Rig(hero(0));this.scene.add(this.rig.node)
  this.yaw=-.381;this.zoom=1;this.time=0;this.acc=0
 }
 bind(canvas,app){
  if(this.working)this.workshop.settle()
  this.canvas=canvas;this.acc=1;this.working=false
  if(!canvas)return
  if(app.modal==='forge'&&!app.data.fitting){
   this.working=true
   this.workshop??=new Workshop(this.view)
   this.workshop.select(app,canvas)
   return
  }
  this.ctx=canvas.getContext('2d',{alpha:false})
  const p=app.modal==='party'?app.data.fitting:app.p
  this.initial=p.k===0?.477:p.k===3?-.316:p.k===4?.07:-.381
  if(this.type!==p.k){
   this.yaw=this.initial;this.zoom=1;this.type=p.k
  }
  let down=false,x=0
  canvas.onpointerdown=e=>{x=e.clientX;down=true;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
   if(!down)return
   this.yaw+=(e.clientX-x)*.017;x=e.clientX
   this.acc=1
  }
  canvas.onlostpointercapture=()=>{down=false}
  canvas.onwheel=e=>{e.preventDefault();this.zoom=clamp(this.zoom-Math.sign(e.deltaY)*.11,.74,1.81);this.acc=1}
  canvas.ondblclick=()=>{this.yaw=this.initial;this.zoom=1}
  let e=app.win.current,kit=p.equip.slice(),job=p.job
  if(app.modal==='job'){
   job=app.data.job;kit[0]={tier:4,plus:max(3,p.equip[0].plus)}
  }else if(e&&app.data.pot==null)kit[e.slot]=e
  const def=hero(p.k,kit[0].tier,job)
  if(def!==this.rig.def)this.rig.change(def)
  adorn(this.rig,p.k,kit,job,app.modal==='wardrobe'?app.data.weave:p.weave)
 }
 paint(dt){
  const {canvas,rig:r,scene,camera}=this
  if(!canvas)return
  this.time+=dt
  if(this.working)return this.workshop.paint(dt,this.time)
  this.acc+=dt
  if(this.acc<.031)return
  this.acc=0
  const {renderer}=this.view,dc=renderer.domElement,px=renderer.getPixelRatio()
  const z=min(dc.width/504,dc.height/640,1),w=Math.floor(504*z),h=Math.floor(640*z)
  renderer.setViewport(0,0,w/px,h/px)
  renderer.setScissor(0,0,w/px,h/px);renderer.setScissorTest(true)
  const t=this.time,k=r.def.k
  r.node.rotation.y=this.yaw+.058*sin(t*.921)
  if(k===4)playerPose(r,{ready:.49,walk:0,stride:0,air:0,dash:0,hurt:0,death:0,poseId:1,poseBlend:1},t,dt)
  else stand(r,t,k===1?.51:.323)
  if(k===0){r.rot[4].z=-.324;r.rot[5].x=-.568;r.rot[21].x=.402;r.rot[21].y=.708;r.rot[21].z=-.34}
  if(k===3){r.rot[4].z=-.395;r.rot[21].y=-.414}
  r.update()
  const h0=k===4?1.041+(this.zoom-1)*.79:.95+(this.zoom-1)*.68
  camera.position.set(.014,h0+.177,(k===4?5.193:k===3?4.465:4.333)/this.zoom)
  camera.lookAt(0,h0,0)
  env.sunTint.value.set(1.071,1.014,.963);env.shadeTint.value.set(.712,.729,.879)
  env.sunD.value.set(.418,.723,.61).normalize()
  env.clockT.value=t;env.day.value=1;env.fogRange.value.set(12,80)
  let saved=env.spotLightRGB.value.clone();env.spotLightRGB.value.setScalar(0)
  renderer.render(scene,camera)
  env.spotLightRGB.value.copy(saved)
  this.ctx.drawImage(dc,0,dc.height-h,w,h,0,0,504,640)
  renderer.setScissorTest(false)
  renderer.setViewport(0,0,innerWidth,innerHeight)
 }
}

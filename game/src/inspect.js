import {T,V,min,max,sin,cos,clamp,damp,diff} from './math.js'
import {width,height,atelier} from './patina.js'
import {finds} from './finds.js'
import {Engraving,swordNote,equal} from './notch.js'
import {quiet,handle} from './handling.js'
import {act,frame,keycap,esc} from './widgets.js'

export function itemWindow(d,help,p){
 const pages=d.review&&p.visited.length>1
 const {o}=d,i=d.detail||0,list=o.i===9&&p.notched?equal:finds[o.i].spots
 const bar=list.map(([s],j)=>act('lookAt:'+j,keycap(j+1)+' '+s,'mini'+(i===j?' on':''),'aria-pressed="'+(i===j)+'"')).join('')
 return frame('沿途手记　·　'+o.name,
  '<div class="examine"><div class="in-hand"><canvas id="inspect" width="'+width+'" height="'+height+'" aria-label="拖动旋转，滚轮或双指缩放'+o.name+'"></canvas><div class="glass-tools">'+
  act('studySize:-1','−','mini','aria-label="缩小"')+act('studySize:0','复位','mini')+act('studySize:1','＋','mini','aria-label="放大"')+'</div></div>'+
  '<article class="fieldnote letter-paper"><i>手记　/　'+String(o.i+1).padStart(2,'0')+'</i><h2>'+esc(o.title)+'</h2><p>'+esc(o.i===9?swordNote(p)||o.body:o.body)+'</p><div class="rubbed"><b>'+list[i][0]+'</b><span>'+list[i][1]+'</span></div></article></div>'+
  '<div class="spread glass-nav"><div class="flex">'+bar+'</div><span>'+(help?'拖动旋转　·　双指缩放':'拖动或 WASD 旋转　·　滚轮或 Q E 缩放')+'</span></div>'+
  '<div class="mid actions">'+(pages?act('fold:-1','◀　上一件'):'')+act('examine',help?'看插画':keycap('T')+' 看插画')+act('read',d.review?'收好':'记下线索','hot big')+(pages?act('fold:1','下一件　▶'):'')+'</div>','study-frame')
}
export function examineAction(a,op,i){
 const d=a.data,info=finds[d.o?.i]
 if(a.modal!=='read'||d.o.type!=='relic'||!info)return false
 if(op==='examine'){
  d.inspect=!d.inspect;d.detail=0
  if(!d.inspect)a.audio.ui('page')
  a.redraw()
  return true
 }
 if(!d.inspect)return false
 if(op==='lookAt'&&info.spots[i]){
  handle(a.audio,d.o.i,i);d.detail=i;a.redraw();return true
 }
 if(op==='studySize'){
  if(!i)a.loupe?.select(d.detail||0)
  else a.loupe?.zoom(i)
  return true
 }
 return false
}
export function bindGlass(app,canvas){
 if(!canvas&&!app.loupe)return
 const glass=app.loupe??=new Table(app.view.renderer)
 glass.bind(canvas,app)
}

class Table{
 constructor(r){
  this.r=r;Object.assign(this,atelier())
  this.vp=new T.Vector4();this.sc=new T.Vector4()
  this.center=V();this.goal=V();this.touches=new Map()
 }
 bind(canvas,app){
  this.touches.clear()
  this.canvas=canvas
  this.carving=false
  if(this.engraving)this.engraving.group.visible=false
  if(!canvas){
   quiet(app.audio)
   this.scene.clear();this.object=null;this.cut=null;this.geom=null;this.g=null;this.drag=false
   return
  }
  const find=app.world.finds[app.data.o.i]
  this.g=canvas.getContext('2d',{alpha:false})
  const fresh=this.geom!==find.body.geometry
  if(fresh){
   this.scene.clear()
   this.geom=find.body.geometry
   this.object=new T.Mesh(this.geom,this.material)
   this.scene.add(this.object);this.item=find.item;this.cut=null
   if(find.cut){
    this.cut=new T.Mesh(find.cut.geometry,this.material)
    this.cut.position.copy(find.cut.position)
    this.cut.rotation.copy(find.cut.rotation)
    this.scene.add(this.cut)
   }
   handle(app.audio,app.data.o.i,0)
  }
  if(this.cut){
   this.cut.visible=find.cut.visible;this.cut.scale.setScalar(1)
   if(app.modal==='carve'){
    this.carving=true
    this.engraving??=new Engraving(this)
    this.engraving.begin(app,this,canvas)
    return
   }
  }
  this.select(app.data.detail||0,fresh)
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   this.touches.set(e.pointerId,[e.clientX,e.clientY])
   this.vx=0;this.drag=true
  }
  canvas.onpointermove=e=>{
   const old=this.touches.get(e.pointerId)
   if(!old)return
   const d=canvas.getBoundingClientRect().width
   const x=e.clientX,y=e.clientY
   if(this.touches.size>1){
    const second=Array.from(this.touches.values()).find(t=>t!==old)
    const length=(x,y)=>Math.hypot(x-second[0],y-second[1])
    if(length(x,y)>12&&length(...old)>12)this.zoom(Math.log(length(x,y)/length(...old))/.213)
   }else{
    this.vx=clamp((x-old[0])*5.1/d,-.196,.196)
    this.yawTo-=this.vx
    this.tiltTo=clamp(this.tiltTo+(y-old[1])*4.46/d,-1.418,1.418)
   }
   this.touches.set(e.pointerId,[x,y]);this.acc=1
  }
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
   this.touches.delete(e.pointerId);this.drag=this.touches.size>0
  }
  canvas.onwheel=e=>{e.preventDefault();e.stopPropagation();this.zoom(-Math.sign(e.deltaY)*.753)}
  canvas.ondblclick=()=>this.select(app.data.detail||0)
 }
 turn(key){
  if(key==='KeyQ'||key==='KeyE')return this.zoom(key==='KeyQ'?-1:1)
  if(key==='KeyR')return this.select(this.detail)
  if(key==='KeyA'||key==='KeyD')this.yawTo+=key==='KeyA'?.362:-.362
  if(key==='KeyW'||key==='KeyS')this.tiltTo=clamp(this.tiltTo+(key==='KeyW'?.22:-.22),-1.418,1.418)
  this.acc=1
 }
 zoom(i){
  this.spanTo=clamp(this.spanTo*Math.exp(-i*.213),.188,this.item.spots[0][5]*1.798)
  this.acc=1
 }
 select(i,fresh=false){
  this.detail=i
  const [,,x,y,z,h,yaw,pitch]=this.item.spots[i]
  this.goal.set(x,y,z);this.spanTo=h
  this.yawTo=yaw;this.tiltTo=pitch;this.vx=0;this.drag=false;this.acc=1
  if(fresh){
   this.yaw=yaw;this.tilt=pitch;this.span=h;this.center.copy(this.goal)
  }
  this.changed=true
 }
 paint(dt){
  if(!this.canvas)return
  if(this.carving)this.engraving.frame(Math.min(dt,.072))
  const f=1-Math.exp(-dt*(this.drag?36:11))
  this.center.lerp(this.goal,f)
  this.yaw+=diff(this.yaw,this.yawTo)*f
  this.tilt+=(this.tiltTo-this.tilt)*f
  this.span=damp(this.span,this.spanTo,dt,12.2)
  this.acc+=dt
  if(!this.changed&&!this.drag&&Math.abs(diff(this.yaw,this.yawTo))+Math.abs(this.tilt-this.tiltTo)+Math.abs(this.span-this.spanTo)+this.center.distanceTo(this.goal)<.00014)return
  if(this.acc<.017)return
  this.acc=0;this.changed=false
  const {view,r}=this,cam=view.position
  const range=this.span/(2*Math.tan(view.fov*Math.PI/360))
  cam.set(sin(this.yaw)*cos(this.tilt),sin(this.tilt),cos(this.yaw)*cos(this.tilt)).multiplyScalar(range).add(this.center)
  view.lookAt(this.center);view.updateMatrixWorld()
  const dc=r.domElement,px=r.getPixelRatio(),z=min(1,dc.width/width,dc.height/height)
  const w=max(1,Math.floor(z*width)),h=max(1,Math.floor(z*height))
  const before=r.getRenderTarget(),test=r.getScissorTest()
  r.getViewport(this.vp);r.getScissor(this.sc)
  try{
   r.setScissorTest(false)
   r.setRenderTarget(this.target)
   r.render(this.scene,view)
   r.setRenderTarget(null)
   r.setViewport(0,0,w/px,h/px);r.setScissor(0,0,w/px,h/px);r.setScissorTest(true)
   r.render(this.plate,this.lens)
   this.g.drawImage(dc,0,dc.height-h,w,h,0,0,width,height)
  }finally{
   r.setRenderTarget(before)
   r.setScissorTest(test);r.setScissor(this.sc);r.setViewport(this.vp)
  }
 }
}


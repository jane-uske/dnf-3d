// Workbench portrait. The anvil surface and the striking face of the
// mallet are in the same coordinate system as the shopkeeper's skeleton.
import {T,V,PI,TAU,sin,cos,abs,max,min,smooth,mix,clamp,rng,tint,tone} from './math.js'
import {art,env} from './paint.js'
import {Pen} from './mesh.js'
import {Rig,weapon,iron,gold,brass,cream,stand} from './rig.js'
import {shoulder} from './tailor.js'
import {people} from './cast.js'
import {lookAt} from './residents.js'
import {holdTool} from './gestures.js'

const ox=-.111,oz=.608,table=.961
const ash=0x603c38,lead=0x3e3847,rust=0x874531,peach=0xffd494,soot=0x291e2c
const sides=[-1,1]
const blank=geo=>({geo,scale:1,ink:.0027,pos:Array.from({length:32},()=>V()),joints:Array(32).fill(0)})
const bevel=([x,y,z],a)=>[Math.sign(x)*abs(sin(a))**.24*hyp(x,z,a),y,Math.sign(z)*abs(cos(a))**.24*depth(x,z,a)]
const hyp=(x,z,a)=>abs(sin(a))>.000001?x/sin(a):0
const depth=(x,z,a)=>abs(cos(a))>.000001?z/cos(a):0

function bench(){
 const p=new Pen()
 p.at(-.018,0,oz,0,()=>{
  p.rings(0,0,0,[[.006,.259],[.051,.25],[.425,.196],[.643,.251],[.66,.268],[.704,.268],[.711,.256],[.713,0]],ash,8,39,1,1)
  for(let j=0;j<21;j++){
   const a=j*TAU/21
   p.tube([[.235*sin(a),.208,.235*cos(a),.015],[.219*sin(a),.426,.217*cos(a),.01],[.252*sin(a),.653,.255*cos(a),.016]],j%2?rust:ash,1,7)
  }
  for(let y of [.537,.578,.675]){
   const r=y>.6?.266:.244
   p.rings(0,0,0,[[y-.014,r],[y-.011,r+.008],[y+.012,r+.008],[y+.017,r]],y>.61?iron:lead,20,37)
   for(let j=0;j<15;j++){
    let a=TAU*j/15
    p.sphere(sin(a)*(r+.011),y,cos(a)*(r+.011),.011,.01,.011,y>.61?gold:brass,20,8,4)
   }
  }
  // Broad feet, narrow waist, mild-steel body and laminated tool-steel top.
  p.rings(0,0,0,[[.688,.271,.187],[.742,.267,.18],[.763,.218,.147],[.822,.172,.112],[.881,.188,.137],[.907,.236,.133]],0x3f485e,23,40,2,.8,0,bevel)
  p.rings(0,0,0,[[.706,.284,.191],[.719,.282,.188],[.73,.272,.184]],brass,20,32,1,1,0,bevel)
  p.rings(0,0,0,[[.855,.263,.112],[.884,.326,.132],[.931,.345,.141],[.947,.339,.14],[table,.332,.128],[table,0,0]],0x515d7e,20,40,1,.8,0,bevel)
  p.rings(0,0,0,[[.884,.324,.132],[.897,.337,.137],[.901,.338,.137]],0xe0a563,20,40,1,.8,0,bevel)
  p.tube([[.3,.911,0,.047,.131],[.372,.922,0,.034,.101],[.479,.941,0,.02,.037],[.54,.952,0,.007,.013]],0x596781,20,19)
  p.box(-.368,.923,0,.165,.069,.231,0x626784,20)
  // Maker's stamp and two bands of tiny broken file marks.
  p.matrix(0,.814,.126,0,0,.785,1,()=>{
   p.box(0,0,0,.088,.088,.018,soot)
   p.box(0,0,.009,.072,.072,.012,gold,20)
   p.box(0,0,.015,.041,.041,.012,rust,20)
   p.box(0,0,.022,.019,.019,.012,peach,20)
  })
  for(let f of sides)for(let j=0;j<5;j++){
   const x=f*(.097+.031*j)
   p.rod([x,.903,.132],[x+f*.014,.928,.139],.0037,lead,20,5)
  }
  // A loose horseshoe suspended by a nail.
  p.hoop(-.151,.614,.258,.062,.013,brass,20,19,4.79,2.246)
  p.rod([-.146,.655,.229],[-.146,.655,.292],.008,iron,20)
  p.sphere(-.146,.655,.292,.013,.013,.011,cream,20)
 })
 return blank(p.toGeo())
}


const metal=[0x885346,0x7897bd,0x745189,0xb63d4d,0xcb842b]
const enamel=[0x975149,0x5fc5fe,0xf897ff,0xff4163,0xffda47]
const parts=new Map()
function fitting(p,e){
 const {slot,tier}=e,gem=enamel[tier],band=metal[tier]
 if(slot===1){
  // The shell is laid on its open side.
  p.at(.042,0,0,PI/2,()=>shoulder(p),1.284)
  p.tube([[-.116,-.052,0,.015],[-.083,.069,.012,.023],[.01,.112,.013,.019],[.046,.139,.006,.012],[.123,.097,.008,.027],[.166,.013,.014,.019]],band,20)
 }else if(slot===2){
  // Articulated metal lames of the shinguard.
  for(let j=-2;j<=2;j++){
   const x=j*.071,l=.105-.013*j
   p.rings(x,0,0,[[0,.048,l],[.028,.047,l*1.06],[.063,.038,l*.69],[.084,.023,l*.31],[.09,0]],j%2?band:tint(band,1.344),20,24,1,1,0,bevel)
   p.rings(x,0,0,[[.02,.049,l*1.08],[.031,.049,l*1.08]],gold,20,19)
   for(let f of sides)p.sphere(x,.057,.073*f,.014,.014,.016,brass,20)
  }
 }else if(slot===3){
  p.cyl(0,.012,0,.164,.024,lead,20,28)
  p.cyl(0,.024,0,.119,.018,band,20,19)
  p.matrix(0,.041,0,PI/2,0,0,1,()=>p.hoop(0,0,0,.059,.014,gold,20,29))
  p.sphere(.05,.057,.018,.028,.019,.023,gem,20,12,8)
  for(let i=0;i<16;i++)p.sphere(.142*sin(TAU*i/16),.022,.142*cos(TAU*i/16),.006,.009,.006,brass,20,6,4)
 }else{
  p.matrix(0,.024,0,PI/2,0,0,1,()=>{
   for(let j=0;j<=28;j++){
    const a=TAU*j/29
    p.matrix(.227*cos(a),.097*sin(a),0,j%2?.366:.86,.011,a,1,()=>p.hoop(0,0,0,.024,.0066,j%3?brass:gold,20,11))
   }
   p.hoop(0,0,0,.061,.013,gold,20,19)
   p.hoop(0,0,0,.083,.007,band,20,16)
  })
  p.sphere(0,.022,0,.053,.025,.055,gem,20)
 }
}
// Extract the part to work on, keeping the actual weapon profile and
// colour. Paired guns and gauntlets are held on the block one at a time.
function workpiece(k,e,job){
 const id=[k,e.slot,e.tier,job].join('/')
 if(parts.has(id))return parts.get(id)
 const p=new Pen()
 if(!e.slot){
  const scale=[.744,1.16,1.173,.665,.598][k]
  const center=[.641,0,.204,.166,.004][k]
  p.matrix(-center*scale,0,0,0,k===1?0:PI/2,k===1?-PI/2:PI/2,scale,()=>weapon(p,k,e.tier,job))
 }else fitting(p,e)
 let bottom=2,top=-2,grip=0
 const g=p.toGeo(),a=g.attributes.position,paint=g.attributes.paint
 const keep=i=>![5,8,9,22].includes(paint.getW(i))
 const indices=[]
 for(let j=0;j<p.count;j+=3){
  if(keep(p.i[j]))indices.push(p.i[j],p.i[j+1],p.i[j+2])
 }
 g.setIndex(indices)
 for(let j=0;j<a.count;j++){
  if(!keep(j))continue
  let x=a.getX(j),y=a.getY(j),z=a.getZ(j)
  if(abs(x+ox)<.335&&abs(z)<.138)bottom=min(bottom,y)
  if(x*x+z*z<.107**2)top=max(top,y)
  if(x>.033&&x<.221)grip=max(grip,x)
 }
 // Sample the intersection of the projected edges with the circular
 // hammer face. A long straight edge may have neither end on the anvil.
 for(let j=0;j<indices.length;j++){
  const m=indices[j],n=indices[j%3===2?j-2:j+1]
  const x=a.getX(m),y=a.getY(m),z=a.getZ(m)
  const dx=a.getX(n)-x,dy=a.getY(n)-y,dz=a.getZ(n)-z
  if(dx*dx+dz*dz<.00036)continue
  const t=clamp(-(x*dx+z*dz)/(dx*dx+dz*dz))
  if((x+dx*t)**2+(z+dz*t)**2<.105**2)top=max(top,y+t*dy)
  for(let l=1;l<14;l++){
   const u=l/14
   if(abs(x+dx*u+ox)<.335&&abs(z+dz*u)<.138)bottom=min(bottom,y+dy*u)
  }
 }
 for(let j=0;j<a.count;j++)paint.setW(j,0)
 if(top<bottom)throw Error('Missing forge face '+id)
 g.translate(ox,table+.0015-bottom,oz)
 const def={...blank(g),contact:table+.0015+top-bottom,hold:ox+min(.186,grip||.071),ink:.0022}
 parts.set(id,def)
 return def
}


const gripAt=V(.304,1.134,.342)
function tongs(def){
 const p=new Pen()
 const tip=V(def.hold,min(1.086,(table+def.contact)*.5),oz)
 const axis=tip.sub(gripAt)
 const len=axis.length()
 const grip=new T.Quaternion().setFromUnitVectors(V(0,0,1),axis.normalize())
 const e=new T.Euler().setFromQuaternion(grip,'YXZ')
 p.matrix(...gripAt.toArray(),e.x,e.y,e.z,1,()=>{
  for(let s of sides){
   const y=.024*s
   p.tube([[0,y,-.143,.014],[0,y,.018,.013],[0,y*.915,len*.41,.012],[0,0,len*.63,.009],[0,-y*1.274,len*.81,.014],[0,-y*.997,len*.961,.011],[0,-y*.467,len,.009]],iron,20,8)
   p.rod([0,y,-.126],[0,y,.081],.018,ash,23,8)
   p.sphere(0,y,-.138,.023,.022,.018,brass,20)
  }
  p.rod([-.032,0,len*.63],[.032,0,len*.63],.022,gold,20,8)
 })
 return {...blank(p.toGeo()),grip}
}

const tool=new T.Quaternion(),origin=V(),turn=new T.Euler()
const arcTime=.487
function forgePose(rig,t,stroke,reach,pinch){
 const {rot:r,pos:p}=rig,i=rig.def.look
 const z=i===8?.374:.344
 const shift=sin(t*2.414)
 const lifting=clamp(stroke)
 stand(rig,t,0)
 p[0].y-=.043+.014*(1-lifting)
 r[0].y=-.123;r[1].set(.211-.179*lifting,.218+.14*lifting,.031+.065*lifting)
 r[2].set(.063+.026*shift,-.109-.042*lifting,-.036+.011*sin(t*1.4))
 lookAt(rig,t,false)
 rig.update()
 // The grip leans toward the left elbow on the backswing. At contact,
 // the negative Y face of this particular shopkeeper's hammer is flat.
 const swing=sin(lifting*PI*.5)
 origin.set(ox-.218*swing,mix(reach+.2505,1.793,lifting),oz-z-.121*lifting+.068*sin(lifting*PI))
 tool.setFromEuler(turn.set(-1.091*swing,-.686*swing,.193*lifting,'YXZ'))
 holdTool(rig,-1,origin,tool)
 holdTool(rig,1,gripAt,pinch)
 rig.update()
}
const workLight=0xffac3b
function room(i){
 const map=art.anvils.clone()
 map.repeat.set(.327,.674)
 map.offset.set(i/3+.003,.195)
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 return map
}
function flare(g,x,y,r,opacity,hot){
 g.globalAlpha=clamp(opacity)
 let tint=g.createRadialGradient(x,y,.01,x,y,r)
 tint.addColorStop(0,hot?'#fff7b7':'#ffbb4e')
 tint.addColorStop(.16,hot?'#ffbf5c':'#de6126')
 tint.addColorStop(.53,hot?'#da4c204f':'#92221c30')
 tint.addColorStop(1,'#db441400')
 g.fillStyle=tint;g.fillRect(x-r,y-r,r*2,r*2)
}
function streaks(g,pulse,x,y,age,success,points,t){
 g.save();g.globalCompositeOperation='lighter'
 flare(g,51,381,157,.216+.061*sin(10*t)+.034*cos(t*17),false)
 for(let j=0;j<13;j++){
  const k=(t*.617+j*.396)%1
  g.globalAlpha=.86*sin(k*PI)
  g.fillStyle='#ff9c38';g.fillRect(51+sin(j*4.781+k*2.19)*44,426-k*(247+27*cos(2.12*j)),1.7,2.74)
 }
 flare(g,x,y,64+82*pulse,.172+.444*pulse,true)
 if(age>=0&&age<1){
  const light=smooth(.237,0,age)
  if(light>0){
   g.save();g.translate(x,y);g.scale(1,.106)
   flare(g,0,0,305,.83*light,true);g.restore()
  }
  g.lineCap='round'
  for(let s of points){
   if(age>=s.life)continue
   const f=age/s.life
   const x0=x+age*s.dx,y0=y+age*(s.dy+age*724)
   const past=max(0,age-.019-.018*s.size)
   g.globalAlpha=(1-f*f)*.93
   g.lineWidth=s.size*2.6
   g.strokeStyle=success&&s.blue?'#33aaff':'#ff8228'
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x+past*s.dx,y+past*(s.dy+past*724));g.stroke()
   g.lineWidth=max(.85,s.size)
   g.strokeStyle=success?'#fbffca':'#ffb94b'
   g.stroke()
  }
 }
 g.restore()
}


export class Workshop{
 constructor(view){
  this.view=view
  this.scene=new T.Scene();this.backdrops=[]
  this.camera=new T.PerspectiveCamera(34,504/640,.035,15)
  this.bench=this.add(bench())
  this.sparkles=[]
  const r=rng(3827)
  for(let i=0;i<58;i++){
   const theta=r(-PI*.97,-.078),speed=r(253,1007)
   this.sparkles.push({dx:speed*cos(theta),dy:speed*sin(theta)*.791,life:r(.217,.685),size:r(.374,1.24),blue:r()<.131})
  }
 }
 add(def){
  const r=new Rig(def)
  this.scene.add(r.node)
  return r
 }
 select(app,canvas){
  const {p,data}=app,e=app.win.current||p.equip[0]
  const i=data.o?.look===12?2:data.o?.look===8?1:0
  const worker=people([1,8,12][i],false,true)
  if(!this.worker)this.worker=this.add(worker)
  else if(this.worker.def!==worker)this.worker.change(worker)
  this.worker.node.scale.setScalar(1)
  this.scene.background=this.backdrops[i]??=room(i)
  const def=workpiece(p.k,e,p.job)
  if(!this.item){
   this.item=this.add(def)
   this.tongs=this.add(def.tongs??=tongs(def))
  }else if(def!==this.item.def){
   this.item.change(def)
   this.tongs.change(def.tongs??=tongs(def))
  }
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false})
  canvas.setAttribute('aria-label','拖动转动炉前视角，双击还原')
  this.audio=app.audio
  if(!this.struck){this.age=99;this.knock=false;this.acc=1;this.angle=.357}
  this.magnitude=app.settings.shake
  this.tint=tone(enamel[e.tier],workLight,.43)
  let x=0,initial=0
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   x=e.clientX;initial=this.angle
  }
  canvas.onpointermove=e=>{
   if(canvas.hasPointerCapture(e.pointerId))this.angle=clamp(initial-(e.clientX-x)*.0058,-.93,.753)
  }
  canvas.ondblclick=()=>{this.angle=.357}
 }
 // The transaction has already been committed. Let the player see the
 // effect at the point of impact. Closing early only skips the animation.
 start(app,success,report){
  this.app=app
  this.report=report
  this.success=success;this.acc=0;this.age=0;this.knock=true
  this.audio.sample('rattle',.131,1.411)
  app.box.querySelector('.forge-result')?.remove()
  const action=app.box.querySelector('[data-do="smith"]')
  if(action){action.disabled=true;action.textContent='锻 造 中 …'}
 }
 settle(){
  if(!this.knock)return
  this.knock=false
  this.report();this.report=null;this.app=null
 }
 pose(t){
  const age=this.age,impact=age-arcTime
  const idle=.332+.033*sin(t*1.834)+.024*cos(t*3.12)
  const beat=age<.294?mix(idle,1,smooth(0,.294,age)):age<arcTime?1-((age-.294)/(arcTime-.294))**2:
   .117*sin(PI*smooth(.006,.164,impact))+idle*smooth(.158,.541,impact)
  const contact=this.item.def.contact
  forgePose(this.worker,t,beat,contact,this.tongs.def.grip)
  return {beat,contact,impact}
 }
 paint(dt,t){
  this.acc+=dt
  if(this.acc<.025&&this.age>1.537)return
  const rise=this.age;this.age+=this.acc;this.acc=0
  if(this.knock&&rise<arcTime&&this.age>=arcTime){
   this.age=arcTime
   const app=this.app
   this.settle()
   this.audio.ui(this.success?'forge':'fail')
   app.data.result=this.success
   this.struck=true
   app.redraw()
   this.struck=false
  }
  const {impact,contact}=this.pose(t)
  const {camera,scene,ctx,canvas}=this
  const pulse=impact<0?0:smooth(.362,0,impact)*(this.success?1:.584)
  const n=pulse*this.magnitude
  const dist=3.038-.291*smooth(.302,.531,this.age)*smooth(1.687,.569,this.age)
  camera.position.set(this.angle*dist+.009*sin(108*impact)*n,2.101+.021*n*cos(132*impact),.359+dist*Math.sqrt(1-this.angle**2))
  const up=.133*smooth(.014,.254,this.age)*smooth(.499,.284,this.age)
  camera.lookAt(-.084,1.318+up,.31)
  const {renderer}=this.view,dc=renderer.domElement,px=renderer.getPixelRatio()
  const z=min(dc.width/504,dc.height/640,1),w=Math.floor(504*z),h=Math.floor(640*z)
  renderer.setViewport(0,0,w/px,h/px)
  renderer.setScissor(0,0,w/px,h/px);renderer.setScissorTest(true)
  env.sunTint.value.set(1.035,.893,.789);env.shadeTint.value.set(.796,.659,.727)
  env.sunD.value.set(-.522,.676,.672).normalize()
  env.clockT.value=t;env.day.value=1;env.fogRange.value.set(12,80)
  const rgb=env.spotLightRGB.value.clone(),spot=env.spot.value.clone()
  env.spot.value.set(ox,contact,oz)
  env.spotLightRGB.value.set(.036+.018*sin(t*13)+.191*pulse,.013+.11*pulse,.007+.031*pulse)
  const u=this.item.main.uniforms
  u.burn.value=.322+pulse*.228
  u.flash.value=.023+.227*pulse
  u.forging.value.set(...this.tint,.224+.963*pulse)
  renderer.render(scene,camera)
  env.spotLightRGB.value.copy(rgb);env.spot.value.copy(spot)
  ctx.drawImage(dc,0,dc.height-h,w,h,0,0,canvas.width,canvas.height)
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
  const strike=V(ox,contact,oz).project(camera)
  streaks(ctx,pulse,(1+strike.x)*252,(1-strike.y)*320,impact,this.success,this.sparkles,t)
 }
}


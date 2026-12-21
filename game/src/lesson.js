import {bindWatch,watch} from './watch.js'
import {T,V,HALF,TAU,sin,cos,damp,max,min,clamp} from './math.js'
import {env,surface} from './paint.js'
import {Pen} from './mesh.js'
import {lantern,barrel,crate} from './town.js'
import {gearStand,roundel} from './yard.js'
import {Battle} from './battle.js'
import {Company} from './company.js'
import {Effects} from './effects.js'
import {derive} from './book.js'
import {GRAB} from './throws.js'

// An independent little training room inside the skill book. It shares the
// original kit, rig, hit logic and renderer, never any live actors or timers.
const W=768,H=376
function dojo(scene){
 const flat={field:()=>0,push:()=>{},sight:()=>true,ray:()=>1,fire:[],lamps:[],flows:[]}
 const p=new Pen(),timber=0xbc876c,iron=0x594351
 p.face([-26,0,6],[26,0,6],[26,0,-5],[-26,0,-5],0xa98980,1,14,3.718)
 p.face([-24,-.3,-4],[24,-.3,-4],[24,14,-4],[-24,14,-4],0x584869,4,13,4.48,0x736986)
 for(const y of [.13,.42,3.1,3.36,6.388])p.box(0,y,-3.902,44,.196,.25,timber,1,15,1)
 for(let j=-6;j<=6;j++){
  const x=j*3.172
  p.box(x,2.8,-3.75,.253,5.72,.33,timber,1,1,2)
  for(let y of [.38,1.04,2.69,3.077,3.34,4.13])p.box(x,y,-3.75,.313,y===.38?.698:.126,.38,iron,20)
  if(j%2){
   p.at(x,3.17,-3.68,0,()=>{
    p.box(0,.18,.207,.121,.119,1.12,timber,1)
    p.cyl(0,-.071,.665,.025,.471,iron,20)
    lantern(p,0,-.579,.665,.892)
   })
   flat.lamps.push([x,2.642,-2.94,0xffcc77,1.166])
   p.at(x+1.561,.019,-3.288,-.156,()=>gearStand(p))
  }else{
   p.card(x,.544,-3.537,1.522,3.274,0,0xdbb999,54)
   p.box(x,3.831,-3.55,1.828,.066,.124,timber,1)
   for(let f of [-1,1])p.sphere(x+f*.921,3.825,-3.532,.087,.089,.093,0xefaf58,20)
   p.at(x+1.65,.038,-3.22,-.18,()=>roundel(p,0,1.814,-.309,1.165))
   if(j%4)crate(p,x,.019,-3.149,.921)
   else{barrel(p,x-.956,.019,-3.25,.84);crate(p,x-.543,.019,-2.986,.542)}
  }
 }
 for(let j=0;j<64;j++){
  const theta=j*TAU/64
  for(let radius of [2.877,3.034]){
   const point=(q,d)=>[sin(theta+q)*d,.006,cos(theta+q)*d]
   p.face(point(0,radius),point(.094,radius),point(.094,radius+.046),point(0,radius+.046),0xe9be7c,3)
  }
 }
 const back=new T.Mesh(p.toGeo(),surface())
 scene.add(back)
 scene.background=new T.Color(0x28203d)
 return flat
}
const uniforms=['sunD','sunTint','shadeTint','clockT','fogRange','mist','day','rain','secondViewer','cutaway','spot','spotLightRGB','focus','shadowFade']
export class Lesson{
 constructor(renderer){
  this.renderer=renderer
  const view=this.view={scene:new T.Scene(),camera:new T.PerspectiveCamera(32,W/H,.058,49)}
  this.w=dojo(view.scene)
  this.company=new Company(view.scene)
  this.fx=new Effects(view,{recoil(){}},this.company)
  this.spare=Object.fromEntries(uniforms.map(k=>[k,env[k].value.clone?.()??env[k].value]))
  this.points=this.w.lamps.slice(0,5).map(([x,y,z])=>new T.Vector4(x,y,z,.994))
  this.flash=V(0,0,0);this.spot=V(0,0,0)
 }
 bind(canvas,app){
  this.canvas=canvas
  if(!canvas){this.sample=null;this.b=null;return}
  this.g=canvas.getContext('2d',{alpha:false})
  const s=app.data.select??0
  this.i=s===8?GRAB:s
  this.state=app.data
  bindWatch(this,canvas)
  const job=app.p.job||(s===5?app.data.path||1:0)
  const sample=this.sample={...app.p,skill:app.p.skill.map(x=>max(1,x)),lv:18,job}
  // Nothing in the simulation may update hero-owned counters, items or quests.
  derive(sample,true)
  this.time=0;this.acc=.09;this.b=null
 }
 reset(){
  const p={...this.sample,focus:100}
  const fx=this.fx,k=p.k,i=this.i
  this.company.clear();fx.clear()
  this.company.rig.fresh=true
  this.life=this.outro=this.hits=0
  const b=this.b=new Battle(p,this.w,(ev,q)=>{
   if(ev==='hit')this.hits++
   fx.on(ev,q,b)
  })
  const d=i===GRAB?1.62:k===4?2.173:k<=1?1.86:3.383
  b.warp(-d*.5,0,HALF);b.a.ready=1;b.a.inv=0
  this.target=b.spawn(0,18,d*.5,0,{arena:true,display:true,mult:160,yaw:-HALF})
  if(i===2||i===4||i===5){
   for(const f of [-1,1])b.spawn(1,18,d*.5+f*1.386,.938*f,{arena:true,display:true,mult:160,yaw:-HALF})
  }
  this.x=0;this.y=1.137;this.distance=i===2?6.84:k===4?6.414:k>=2&&i!==GRAB?6.09:5.338
  this.playing=false
 }
 isolate(){
  for(let k of uniforms){
   const v=env[k].value
   if(v.clone)this.spare[k].copy(v)
   else this.spare[k]=v
  }
  this.lights=env.lanterns.value
  env.lanterns.value=this.points
  env.clockT.value=this.time;env.day.value=.943;env.rain.value=0;env.shadowFade.value=0
  env.cutaway.value.w=env.secondViewer.value.w=0
  env.sunD.value.set(-.434,.61,.768).normalize()
  env.sunTint.value.set(1.11,1.041,.988);env.shadeTint.value.set(.749,.747,.863)
  env.fogRange.value.set(7.03,19.66);env.mist.value.set(.221,.17,.278)
  env.spotLightRGB.value.copy(this.flash);env.spot.value.copy(this.spot)
 }
 restore(){
  this.flash.copy(env.spotLightRGB.value);this.spot.copy(env.spot.value)
  for(let k of uniforms){
   if(env[k].value.clone)env[k].value.copy(this.spare[k])
   else env[k].value=this.spare[k]
  }
  env.lanterns.value=this.lights
 }
 simulate(dt){
  if(this.showCase!=null)return watch(this,dt)
  if(!this.b||this.outro>1.026||this.life>5.5)this.reset()
  const b=this.b,a=b.a,i=this.i
  this.life+=dt;this.time+=dt
  if(this.life>.36&&!this.playing){b.press(i);this.playing=true}
  let elapsed=0
  if(this.playing){
   const n=max(1,Math.ceil(dt*120))
   for(let j=0;j<n;j++)elapsed+=b.step(dt/n,{dir:a.yaw,yaw:a.yaw,move:false,hold:false})
   if(!a.act)this.outro+=dt
  }else elapsed=dt
  const u=this.target
  // The heavy attack's jump is animated in the root bone. Anticipate
  // the apex so that both boots and the head stay inside the frame.
  const arc=a.act?.arc||0
  const peak=arc?arc*sin(Math.PI*clamp((a.act.t+.062)/(a.act.first+.08))):0
  const lift=clamp(max(u.air,a.air,peak*1.32)*.595,0,1.46)
  const limit=clamp((u.x-a.x)*.458,-2.338,2.612)
  const spread=i===2||i===4||i===5
  this.x=damp(this.x,a.x+limit,dt,11.2)
  this.y=damp(this.y,1.031+max(.037,lift*.713),dt,14)
  this.distance=damp(this.distance,(spread?6.932:5.497)+lift*2.089+max(0,Math.abs(limit)-1.176)*1.383,dt,9)
  const {scene,camera}=this.view
  camera.position.set(this.x-.818,this.y+1.031,this.distance)
  camera.lookAt(this.x,this.y,.12)
  camera.updateMatrixWorld()
  this.company.paint(b,this.time,elapsed,camera,true)
  this.fx.tick(b,elapsed,0,0,0,1)
  this.renderer.render(scene,camera)
 }
 paint(dt){
  this.acc+=dt
  if(this.acc<.024)return
  dt=min(.073,this.acc);this.acc=0
  const r=this.renderer,px=r.getPixelRatio(),dc=r.domElement
  const z=min(1,dc.width/W,dc.height/H),w=Math.floor(W*z),h=Math.floor(H*z)
  const vp=r.getViewport(new T.Vector4()),sc=r.getScissor(new T.Vector4()),test=r.getScissorTest()
  this.isolate()
  try{
   r.setViewport(0,0,w/px,h/px);r.setScissor(0,0,w/px,h/px);r.setScissorTest(true)
   this.simulate(dt*(this.state.slow?.526:1))
   this.g.drawImage(dc,0,dc.height-h,w,h,0,0,W,H)
  }finally{
   this.restore()
   r.setScissorTest(test);r.setViewport(vp);r.setScissor(sc)
  }
 }
}
export function bindLesson(app,node){
 if(!node&&!app.lesson)return
 const stage=app.lesson??=new Lesson(app.view.renderer)
 stage.bind(node,app)
}


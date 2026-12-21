import {angle,sin,cos,min,mix,smooth,damp,clamp} from './math.js'
import {Battle} from './battle.js'
import {classes,derive,skillName,newHero,gear} from './book.js'

// A self-contained encounter. It uses the same battle clock, movement, enemy pose,
// hit-stop, equipment and FX as live combat. It has no connection to the save slot.
export class Showcase{
 constructor(app,id,job=0){
  const k=app.k,p=newHero(k,classes[k].nickname)
  this.app=app;this.id=id;this.k=k;this.job=job
  this.t=0;this.stageTime=0;this.trail=0;this.start=false;this.endTime=0;this.hits=0
  this.restoreYaw=app.rotation
  this.anchor=app.c.a.z
  p.skill=[1,1,1,1,1,job?1:0,0,0];p.job=job;p.lv=18
  p.focus=100;p.weave=app.c.p.weave
  if(job){
   p.equip[0]=gear(p,0,18,4)
   p.equip[1]=gear(p,1,18,3);p.equip[2]=gear(p,2,18,3)
  }
  derive(p,true)
  this.b=new Battle(p,app.world,(event,q)=>{
   if(event==='hit')this.hits++
   if(event==='impact')this.trail=q.h.heavy?.098:.051
   app.fx.on(event,q,this.b)
   app.audio.on(event,q,this.b,app.lens,false)
  })
  const b=this.b
  b.warp(.59,this.anchor-.151,-1.28);b.a.ready=1;b.a.inv=0
  this.rival=b.spawn(0,13,(k<2||k===4)?-1.37:-2.331,this.anchor+.47,{display:true,yaw:1.832,mult:15,arena:true})
  this.rival.scaleIn=0
  this.name=(id<0?'普通连击':skillName(p,id))
  this.heroName=job?classes[k].jobs[job-1][0]:classes[k].name
  const root=document.querySelector('.creation')
  root.classList.add('trying')
  const name=document.querySelector('#try-title')
  name.textContent=this.heroName+'　·　'+this.name
  this.focus=0
 }
 step(dt){
  let b=this.b,u=this.rival,a=b.a
  this.t+=dt
  this.trail=damp(this.trail,0,dt,21)
  let e=smooth(0,.257,this.t)*(1-smooth(0,.31,this.endTime))
  this.e=e
  if(this.t<.291){
   a.yaw=mix(this.restoreYaw,angle(a,u),smooth(0,.272,this.t))
  }
  if(!this.start&&this.t>.252){
   this.start=true
   b.press(this.id)
  }
  if(this.start){
   const wait=(this.id<0&&this.stageTime<(this.k===1?.733:this.k===4?.938:.759))
   const rt=dt*(a.act&&a.act.t<a.act.first ? .797 : .884)
   const n=Math.max(1,Math.ceil(rt*120))
   for(let i=0;i<n;i++)this.stageTime+=b.step(rt/n,{dir:a.yaw,yaw:a.yaw,move:false,hold:wait})
   if(!a.act&&!wait)this.outro=(this.outro||0)+dt
   if(this.outro>.286||this.t>4.91)this.endTime+=dt
  }
  if(this.endTime){
   const f=smooth(0,.317,this.endTime)
   a.x=mix(a.x,0,.171*f);a.z=mix(a.z,this.anchor,.171*f)
   a.yaw=mix(a.yaw,this.restoreYaw,.184*f)
   a.ready=mix(a.ready,.62,f)
  }
  this.focus=damp(this.focus,clamp((a.x+u.x)*.43,-1.04,.25),dt,12)
  u.scaleIn=smooth(.051,.23,this.t)*(1-smooth(0,.185,this.endTime))
  return this.endTime<.313
 }
 camera(cam){
  const e=this.e||0,t=this.t,id=this.id
  const d=(id===0?6.315:id>=2?6.563:this.k===4?5.987:this.k<2?5.26:5.9)+(cam.aspect<1.41?.81:0)
  const n=this.trail*this.app.settings.shake
  const arc=e*sin(min(t,3)*1.73)*.389
  cam.position.set(.314+arc+sin(t*173)*n,1.078+e*(id>=2?1.16:.75)+n*cos(127*t),this.anchor+mix(3.871,d,e))
  cam.lookAt(.024+this.focus*e,.918+e*(id===0?.562:.194),this.anchor)
  cam.updateMatrixWorld()
 }
 finish(){
  const a=this.app
  document.querySelector('.creation')?.classList.remove('trying')
  a.fx.clear();a.team.clear();a.lens.shake=a.lens.impact=0
 }
}

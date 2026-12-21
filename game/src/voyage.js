import {V,cos,sin,min,max,damp,clamp,smooth,diff,PI} from './math.js'
import {env} from './paint.js'
import {Passage,seaLog,letters,lane} from './seamap.js'
import {Skiff} from './skiff.js'
import {Fairway} from './fairway.js'
import {SeaDial,canvasUnlocked} from './nautical.js'
import {landscape,imprint} from './album.js'
const axes={KeyW:'go',KeyD:'right',KeyA:'left',KeyS:'brake',ArrowUp:'go',ArrowRight:'right',ArrowLeft:'left',ArrowDown:'brake'}
export class Voyage{
 constructor(app){
  this.app=app
  this.buttons=new Map()
  window.addEventListener('keyup',e=>{if(axes[e.code])this.buttons.delete(e.code)})
 }
 change(i){
  const a=this.app,p=seaLog(a.p)
  if(canvasUnlocked(p,i)){p.sail=i;a.c.save();a.redraw();a.audio.ui('page')}
  return true
 }
 begin(auto){
  const a=this.app,c=a.c,p=c.p,w=a.world
  if(c.run||c.battle||c.match||!p.hp||this.play||a.modal!=='voyage')return
  this.boat??=new Skiff(w);this.fair??=new Fairway(w)
  this.log=seaLog(p)
  this.old=this.log.record
  c.gather(true);c.save()
  this.play=true;this.mode='';this.paused=false;this.pointer=null
  this.buttons.clear()
  const s=this.s=new Passage(this.log.found,auto)
  this.yaw=s.yaw;this.tilt=.218;this.gap=9.013;this.pan=0
  this.hold=0;this.gust=0;this.nextSpray=0;this.report=0
  this.tip=0;this.lastNote=null
  a.toastTimer=0;a.toast.style.opacity=0
  a.close()
  a.modal='voyaging';a.ui.hidden=true;w.atSea=true
  this.mate=!!a.b.party?.alive
  this.boat.board(this.mate?[p,a.b.party.p]:[p],this.log.sail)
  document.body.classList.add('riding')
  this.dial=new SeaDial(this)
  this.pointerInput(a.box.firstElementChild)
  a.lens.resetZoom();a.team.clear();a.team.rig.node.visible=a.team.rig.shade.visible=false
  a.residents.hide();a.fx.clear();a.team.coat.show(false);a.fx.f.finish();a.fx.g.finish()
  a.aviary.paint(c.a,a.tm,0,false,true);a.fleet.clear()
  a.audio.sample('toll',.226,1.346)
  this.render(0)
 }
 pointerInput(el){
  el.oncontextmenu=e=>e.preventDefault()
  el.onpointerdown=e=>{
   const button=e.target.closest('[data-helm]')
   if(button){
    el.setPointerCapture(e.pointerId)
    this.buttons.set(e.pointerId,button.dataset.helm);e.preventDefault()
    return
   }
   if(e.target.closest('button')||e.target.closest('.pilot-panel'))return
   this.pointer=e.pointerId;el.setPointerCapture(e.pointerId)
   this.prev=[e.clientX,e.clientY]
  }
  el.onpointermove=e=>{
   if(e.pointerId!==this.pointer)return
   this.pan-=(e.clientX-this.prev[0])*.0059*this.app.settings.sense
   this.tilt=clamp(this.tilt+(e.clientY-this.prev[1])*.0047,-.136,1.192)
   this.prev=[e.clientX,e.clientY];this.hold=2.679
   if(this.paused)this.render(0)
  }
  el.onpointerup=el.onpointercancel=e=>{
   this.buttons.delete(e.pointerId)
   if(this.pointer===e.pointerId)this.pointer=null
  }
  el.onwheel=e=>{
   e.preventDefault();this.gap=clamp(this.gap+.489*Math.sign(e.deltaY),3.351,13.779)
   if(this.paused)this.render(0)
  }
 }
 key(cmd,key){
  if(cmd==='photo'){this.action('capture');return}
  if(cmd==='pause'){this.action(this.s.done?'leave':'pause');return}
  if(this.paused){
   if(cmd==='ok'||cmd==='talk')this.action(this.s.done?'leave':'pause')
   if(key==='KeyR')this.action('leave')
   return
  }
  if(axes[key])this.buttons.set(key,axes[key])
  else if(key==='KeyQ')this.action('help')
  else if(cmd==='talk'||cmd==='ok')this.action('align')
  else if(cmd==='behind')this.action('rear')
  else if(cmd==='jump'||cmd==='dash')this.action('gust')
  else if(cmd==='map')this.action('map')
 }
 action(op){
  const s=this.s,a=this.app
  if(op==='pause'){
   if(s.done)return
   this.paused=!this.paused;this.buttons.clear()
   this.mode=this.paused?'pause':''
   this.dial.panel(this.mode)
   a.audio.ui('page')
  }else if(op==='leave')this.stop()
  else if(op==='again'){this.stop();a.open('voyage')}
  else if(op==='capture')this.photo()
  else if(op==='map')this.dial.big()
  else if(op==='rear'){this.pan=this.hold=0;this.tilt=.218;this.gap=9.013}
  else if(this.paused)return
  else if(op==='align'){
   s.align();this.hold=0;this.pan=0
   a.audio.sample('ding',.17,.831)
  }else if(op==='help'){
   s.help()
   a.notify(this.dial.touch?s.auto?'船长接舵　转动船舵可随时接手':'你接过了船舵　长按扬帆前进':s.auto?'船长接舵　按 A 或 D 可随时接手':'你接过了船舵　长按 W 扬帆')
  }else if(op==='gust'&&!s.push()){
   if(!s.boost)a.notify('蓄风不足，经过下一座铃标可加快恢复。')
  }
 }
 respond({key,i}){
  const a=this.app,s=this.s,log=this.log
  if(key==='pass'){
   const pitch=2**([0,2,4,7,9,7,4,2,4,2,0][i]/12)
   a.audio.sample('toll',.29,1.38*pitch);a.audio.sample('ding',.12,.531*pitch,.045)
   this.report=1.166
  }
  if(key==='speed'){
   a.audio.sample('swish',.27,.67)
   a.audio.sample('surf',.178,1.613)
  }
  if(key==='letter'){
   log.found.push(i)
   this.lastNote=letters[i];this.tip=4.584
   a.audio.ui('learn')
   a.c.save()
  }
  if(key==='bump'||key==='edge'){
   a.audio.sample('splash',.435,.647);a.audio.sample('rattle',.191,.773)
   a.notify(key==='edge'?'前面有暗流，请船长领航或转向。':'碰到浅礁了，先倒船，或请船长领航。')
  }
  if(key==='land'){
   log.laps++
   if(!s.assist){
    log.manual++
    if(!log.record||s.time<log.record)log.record=+s.time.toFixed(3)
   }
   a.audio.ui('level');a.c.save();this.buttons.clear()
   this.mode='done';this.paused=true;this.dial.panel(this.mode)
  }
 }
 stop(){
  if(!this.play)return
  const a=this.app,c=a.c
  this.play=false;this.paused=false
  a.world.atSea=false
  this.buttons.clear();this.boat.hide();this.fair.hide()
  a.ui.hidden=false;document.body.classList.remove('riding')
  a.close();a.team.clear();a.fx.clear()
  a.fx.f.finish();a.fx.g.finish()
  a.lens.snap(a.a.yaw-PI,5.58,.206)
  if(a.lens.side)a.lens.flank(a.b,c.waypoint)
  a.lens.step(a.b,0)
  c.nearby=c.nearest();a.hud.changed=true;c.save()
  a.audio.sample('ding',.19,1.14)
  a.notify(this.s.done?'小满号靠岸　航海簿已记下这趟旅程':'已在潮灯港靠岸　拾到的漂流信已保留')
 }
 tick(dt){
  if(this.paused){this.render(0);return}
  const a=this.app,p=a.p,s=this.s
  a.tm+=dt;p.played+=dt;p.clock=(p.clock+dt/23.8)%24
  const w=p.played%411,goal=w>81&&w<134?.846:w>273&&w<327?.446:0
  a.c.rain=damp(a.c.rain,goal,dt,.218)
  let gas=0,steer=0
  for(let k of this.buttons.values()){
   if(k==='go')gas++
   if(k==='brake')gas--
   if(k==='left')steer++
   if(k==='right')steer--
  }
  const n=Math.ceil(dt*120)||1
  for(let j=0;j<n;j++)s.step(dt/n,clamp(steer,-1,1),clamp(gas,-1,1))
  for(let e of s.events)this.respond(e)
  s.events.length=0
  this.tip=max(0,this.tip-dt);this.report=max(0,this.report-dt)
  if(s.t>this.nextSpray&&s.v>2){
   a.audio.sample('splash',.012*s.v,1.104+.384*cos(s.t*1.386),0,.489*cos(s.t*3.86))
   this.nextSpray=s.t+.416+.149*cos(s.t)
  }
  this.render(dt)
 }
 render(dt){
  const a=this.app,c=a.c,{camera}=a.view,w=a.world,t=a.tm,s=this.s
  this.gust=damp(this.gust,+(s.boost>0),dt,4.628)
  const far=this.gap+1.021*this.gust+min(3,max(0,1.176-camera.aspect)*3.326)
  this.hold=max(0,this.hold-dt)
  if(this.pointer===null&&this.hold<=0&&s.v>.58)this.pan+=diff(this.pan,0)*min(1,dt*2.976)
  this.yaw+=diff(this.yaw,s.yaw)*min(1,dt*5.732)
  const yaw=this.yaw+this.pan
  const left=.971*clamp((far-4.05)/4.267)*smooth(.071,.989,cos(this.pan))
  const focus=V(s.x+cos(yaw)*left,1.391+.499*smooth(4,8.359,far)+.142*this.gust,s.z-sin(yaw)*left)
  const eye=camera.position
  eye.set(focus.x-sin(yaw)*cos(this.tilt)*far,max(.067,focus.y+sin(this.tilt)*far),focus.z-cos(yaw)*cos(this.tilt)*far)
  camera.lookAt(focus);camera.updateMatrixWorld()
  a.view.light(s.x,.122,s.z,t,c.p.clock,c.rain)
  env.fogRange.value.y+=56
  env.fogRange.value.x+=13.24
  env.mist.value.lerp(V(.59,.877,.969),.36*env.day.value)
  const clear=s.x> -176&&cos(this.pan)>.782&&Math.abs(s.z-26)<2.51&&sin(s.yaw)<-.75?0:1
  env.cutaway.value.set(s.x,1.199,s.z,1.081*clear)
  env.secondViewer.value.set(s.x-sin(s.yaw),.841,s.z-cos(s.yaw),.844*clear)
  w.update(s.x,s.z,t,[.73,.872,1.061,1.173][a.settings.quality])
  this.boat.paint(s,t,dt)
  const {dust,f,g}=a.fx
  this.fair.paint(s,t,camera,f,g);f.finish();g.finish()
  dust.update(dt);dust.ambient(w,s.x,.12,s.z,t,c.rain);dust.finish()
  w.mirror.prepare(a.view,a.team,a.settings.quality)
  a.view.draw()
  this.dial.refresh()
 }
 photo(){
  const a=this.app,{canvas,g}=landscape(a.view)
  imprint(g,canvas.width,canvas.height,{app:a,journey:this.s.next?.name||lane.at(-1).name,voyage:true,mate:this.mate,
   message:this.mate?'回去时，记得把这片海也带给他们。':'走了这么远，还能听见那支曲子。'})
  canvas.toBlob(blob=>{
   if(!blob){a.notify('未能保存图片，请重试。');return}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob);link.download='归风战记_小满号_'+Date.now()+'.png'
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
  },'image/png')
  a.audio.ui('equip')
 }
}


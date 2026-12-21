// Window look is the default. Only the explicit 360° command may request
// relative input. Focus changes, navigation and menu close never request it.
const lockLabels={
 window:'点击锁定鼠标　F3',drag:'右键拖动中 · 点击锁定',pending:'正在请求锁定…',
 locked:'已锁定　Esc 释放',denied:'未锁定 · 点击重试',exiting:'正在释放…'
}
export class MouseLook{
 constructor(canvas,lens,playing,held){
  Object.assign(this,{canvas,lens,playing,held})
  this.allowed=()=>true
  this.auto=false;this.active=false;this.alt=false
  this.pending=null;this.locked=false;this.exiting=false;this.denied=false
  this.notify=()=>{}
  this.onUnlock=()=>{}
  document.addEventListener('pointerlockchange',()=>{
   if(document.pointerLockElement===canvas){
    if(this.exiting||this.locked)return
    if(!this.pending||!this.ready()){
     this.pending=null;this.releaseLock();return
    }
    this.pending=null;this.locked=true
    this.reset();this.arm()
    this.notify('360° 转向　右键挑空　Esc 释放鼠标')
   }else{
    const escape=this.locked&&!this.exiting
    this.exiting=false;this.locked=false
    this.reset();held.delete('Mouse')
    if(escape&&this.ready())this.onUnlock()
   }
  })
  document.addEventListener('pointerlockerror',()=>this.failed(this.pending))
  // Locked mousemove events may have constant client coordinates.
  document.addEventListener('mousemove',e=>{
   if(!this.locked||document.pointerLockElement!==canvas||!this.ready())return
   const x=e.movementX,y=e.movementY
   if(!Number.isFinite(x+y)||Math.abs(x)>Math.max(480,innerWidth*.49)||
      Math.abs(y)>Math.max(350,innerHeight*.52))return
   if(x||y)lens.orbit(x*.729,y*.729)
  })
  this.reset()
  const reset=()=>this.reset()
  const exit=e=>{
   if(this.locked&&e.type!=='pointercancel')return
   if(e.pointerType==='mouse'||e.pointerType==='pen')held.delete('Mouse')
   this.reset()
  }
  canvas.addEventListener('pointerenter',reset)
  canvas.addEventListener('pointerleave',exit)
  canvas.addEventListener('pointercancel',exit)
  canvas.addEventListener('pointermove',e=>{
   if(!this.active||this.locked||this.exiting)return
   if(e.pointerType!=='mouse'||!this.ready()||e.buttons&4){this.reset();return}
   if(!(e.buttons&1))held.delete('Mouse')
   this.motion(e,true)
  })
  window.addEventListener('resize',reset)
  window.addEventListener('keydown',e=>{
   if(!['AltLeft','AltRight'].includes(e.code)||e.ctrlKey||e.metaKey)return
   if(this.active&&playing()&&!e.repeat){
    e.preventDefault();this.alt=true;this.leave()
   }
  })
  window.addEventListener('keyup',e=>{
   if((e.code==='AltLeft'||e.code==='AltRight')&&this.alt){
    e.preventDefault();this.alt=false;this.arm()
   }
  })
  const release=()=>{this.alt=false;this.leave()}
  window.addEventListener('blur',release)
  window.addEventListener('pagehide',release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
 }
 get state(){
  if(this.exiting)return 'exiting'
  if(this.locked&&document.pointerLockElement===this.canvas)return 'locked'
  if(this.pending)return 'pending'
  if(!this.auto)return 'drag'
  return this.denied?'denied':'window'
 }
 showStatus(panel,visible){
  const state=visible?this.state:'hidden'
  if(panel.dataset.state===state)return
  panel.dataset.state=state
  panel.hidden=!visible
  if(!visible)return
  const button=panel.firstElementChild
  button.textContent=lockLabels[state]
  button.disabled=['locked','pending','exiting'].includes(state)
  panel.lastElementChild.hidden=state!=='denied'
 }
 toggleLock(){
  if(this.pending||this.locked||this.exiting){
   this.releaseLock();this.reset()
   this.notify('已退出 360° 转向');return
  }
  if(!this.ready())return
  this.arm()
  this.denied=false
  const request=this.pending={deadline:performance.now()+4000}
  try{
   const result=this.canvas.requestPointerLock()
   result?.catch?.(()=>this.failed(request))
  }catch{this.failed(request)}
 }
 failed(request){
  if(!request||this.pending!==request)return
  this.pending=null;this.denied=true
  if(this.ready())this.notify('未锁定鼠标。可按 F4 改用右键拖动，或用独立浏览器打开游戏。')
 }
 releaseLock(){
  this.pending=null;this.locked=false
  if(!this.exiting&&document.pointerLockElement===this.canvas){
   this.exiting=true
   document.exitPointerLock()
  }
 }
 // The first event after a discontinuity establishes an origin. A jump to
 // a screen corner must discard BOTH the inbound and outbound deltas, even
 // if the original point was close enough to look like a normal movement.
 motion(e,direct){
  const drag=!direct&&this.lens.drag
  const x=drag?Math.max(0,Math.min(innerWidth-1,e.clientX)):e.clientX
  const y=drag?Math.max(0,Math.min(innerHeight-1,e.clientY)):e.clientY
  if(!Number.isFinite(x+y)||x<0||y<0||x>=innerWidth||y>=innerHeight||
     (x<2||x>=innerWidth-2)&&(y<2||y>=innerHeight-2)){
   this.reset();return
  }
  const dx=x-this.x,dy=y-this.y,first=this.x==null
  this.x=x;this.y=y
  if(first){this.edge=0;return}
  const jump=Math.abs(dx)>.49*innerWidth||Math.abs(dy)>.52*innerHeight
  if(jump&&!drag){this.edge=0;return}
  if(!dx&&!dy)return
  const factor=direct?.729:1
  if(!jump)this.lens.orbit(dx*factor,dy*factor)
  const border=Math.min(32,Math.max(14,innerWidth*.021))
  const side=x<border?-1:x>innerWidth-border?1:0
  if(!side||y<10||y>innerHeight-10||dx*side<0){this.edge=0;return}
  if(this.edge!==side&&dx*side>0){
   this.edge=side;this.until=performance.now()+122
  }
 }
 reset(){this.x=null;this.y=null;this.edge=0;this.until=0}
 ready(){
  return this.auto&&!this.alt&&!this.lens.side&&this.playing()&&this.allowed()&&
   !document.hidden&&document.hasFocus()
 }
 arm(){
  if(this.active||!this.ready())return
  this.reset()
  this.lens.drag=false
  this.active=true;this.lens.mouse=true
  document.body.classList.add('relative-mouse')
 }
 tick(dt){
  if(!this.active){
   this.arm()
   if(!this.lens.drag||!this.playing()||!this.allowed()||document.hidden||!document.hasFocus())return
  }else if(!this.ready()){this.leave();return}
  if(this.pending&&performance.now()>=this.pending.deadline)this.failed(this.pending)
  if(this.locked||this.exiting)return
  if(this.edge){
   const k=(performance.now()-this.until)/174
   if(k>0)this.lens.orbit(this.edge*dt*400*Math.min(1,k),0)
  }
 }
 resume(){
  // Closing one window can directly open another or begin a cutscene.
  queueMicrotask(()=>this.arm())
 }
 leave(){
  this.releaseLock()
  this.reset()
  this.active=false;this.lens.mouse=false
  document.body.classList.remove('relative-mouse')
  this.held.delete('Mouse');this.lens.drag=false
 }
}

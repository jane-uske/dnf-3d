import {V,PI,HALF,sin,cos,abs,exp,max,min,hypot,clamp,atan2,mix,damp,angle,dist,diff,turn,rand} from './math.js'
import {MouseLook} from './mouselook.js'
import {compose,crossfire} from './framing.js'
import {partnerControls} from './duet.js'
import {CommandBuffer,rowKeys} from './commands.js'
export class Lens{
 constructor(camera){
  this.camera=camera
  this.focus=V();this.ray=V();this.anchor=V()
  this.side=false;this.drag=false;this.shake=0;this.amp=.84;this.follow=true;this.sense=1
  this.snap(.154)
 }
 snap(yaw=0,zoom=5.67,pitch=.174){
  this.yaw=yaw;this.zoom=zoom;this.pitch=pitch
  this.dist=zoom;this.lift=0;this.shake=0;this.pause=0;this.auto=0;this.last=0;this.impact=0
  this.first=true;this.cut=0;this.accent=0;this.spread=0;this.share=0;this.longShot=0
  this.plane=null;this.planeTime=0;this.extension=0;this.rush=0;this.crowd=0
  this.offset=0;this.aimSide=0;this.duel=null
  this.sky=0;this.airView=0;this.flight=null
  this.glance=0;this.glanceAngle=0;this.linger=0
 }
 resetZoom(){
  if(this.camera.zoom!==1){this.camera.zoom=1;this.camera.updateProjectionMatrix()}
 }
 finishTalk(){
  if(this.speaking&&this.camera.zoom!==1){
   this.camera.zoom=1;this.camera.updateProjectionMatrix()
  }
  this.speaking=null;this.phrase=null;this.near=false;this.onStage=0
 }
 converse(b,n){
  const {w,a}=b,cam=this.camera,aspect=cam.aspect
  this.speaking=n;this.dialogAspect=aspect;this.phrase=null;this.near=false
  const distAB=dist(a,n),rad=angle(n,a),span=distAB*.5
  const tall=clamp((1.18-aspect)*2.17)
  const focus=V((a.x+n.x)*.5,mix(a.y,w.field(n.x,n.z),.5)+.996-.272*tall,(a.z+n.z)*.5)
  const standard=clamp(2.696+distAB*.476,3.25,4.59)
  const slope=Math.tan(cam.fov*PI/360),halfWidth=slope*aspect*.937
  // Set the distance from the closer shoulder and the farthest edge of
  // the pair. Both speakers must fit when the player rotates the device.
  let high=-Infinity,scale=1
  const npY=w.field(n.x,n.z)
  const clear=(x,y,z)=>y>w.field(x,z)+.24&&
   w.ray(a.x,a.y+1.68,a.z,x,y,z,.113)>.998&&w.ray(n.x,npY+1.67,n.z,x,y,z,.113)>.998
  for(let pitch of [.092,.369,.817]){
   for(let s of [-1,1])for(let k of [.179,-.092,.441,-.444,.725,-.77,.985,-1.06]){
    const phi=rad+s*(HALF-k)
    const cross=span*cos(k),depth=span*abs(sin(k))
    const reach=max((cross+.303)/halfWidth,2.883+tall*.521)+depth
    const ray=V(sin(phi),pitch,cos(phi)).normalize()
    const need=max(standard,reach)
    // The midpoint may itself lie in a pillar. Check an independent
    // sight line from each face before pulling the camera forward.
    let L=need,visible=false
    for(;L>2.36;L-=.634){
     if(clear(focus.x+ray.x*L,focus.y+ray.y*L,focus.z+ray.z*L)){visible=true;break}
    }
    if(!visible)L=min(need,max(3,w.camera(focus.x,focus.y,focus.z,ray,need)))
    const cover=(L-depth-.081)/max(.01,reach-depth-.081)
    const score=(visible?0:-10)+3.8*min(cover,1)-.47*max(0,need-standard)-.62*abs(k-.174)+.161*cos(phi-this.yaw)-.91*pitch
    if(score>high){
     cam.position.copy(focus).addScaledVector(ray,L)
     this.facing=s
     high=score;scale=clamp(cover,.247,1)
    }
   }
   if(high>3.1)break
  }
  cam.lookAt(focus);cam.updateMatrixWorld()
  if(scale!==cam.zoom){cam.zoom=scale;cam.updateProjectionMatrix()}
  this.duo={position:cam.position.clone(),quaternion:cam.quaternion.clone(),zoom:cam.zoom}
 }
 get steer(){return this.yaw-this.offset}
 orbit(dx,dy){
  this.yaw+=this.airView;this.airView=0;this.flight=null
  this.offset=0;this.duel=null
  this.yaw-=dx*.00531*this.sense
  this.pitch=clamp(this.pitch+dy*.00425*this.sense,-.248,1.071)
  this.pause=2.41
 }
 flank(b,way){
  let a=b.a,e=b.lock||b.target||b.autoTarget(a.yaw,11.45)||way
  if(!e||dist(a,e)<.19)e={x:a.x+sin(a.yaw),z:a.z+cos(a.yaw)}
  let phi=angle(a,e)-HALF
  // Keep the nearest unobstructed side and hold it until manually orbited.
  const score=q=>b.w.camera(a.x,a.y+1.158,a.z,V(sin(q),.215,cos(q)),7.8)+cos(this.yaw-q)*.95
  this.yaw=score(phi)>=score(phi+PI)?phi:phi+PI
  this.first=true;this.pause=1.23
 }
 step(b,dt,npc=null){
  if(b.w.lodge)return b.w.frame(this,dt)
  const a=b.a,q=b.input
  const ready=b.w.locked?.kind==='B'&&!b.w.locked.done
  const combat=ready?1:clamp(b.combat*.95)
  this.auto=damp(this.auto,combat,dt,4.73)
  this.pause=max(0,this.pause-dt)
  this.shake=damp(this.shake,0,dt,19.562)
  this.impact=damp(this.impact,0,dt,14.69)
  let enemy=b.lock||(a.act&&a.act.target)||b.target
  if(enemy?.death||enemy&&dist(enemy,a)>15.81)enemy=null
  let camera=this.camera
  let combatYaw=enemy?angle(a,enemy)-PI:a.yaw-PI
  let bias=enemy?clamp(dist(enemy,a)*.083,.121,this.side&&!enemy.data?.boss?.45:.369):0
  const side=this.side
  b.broad=side
  // A small dead band lets the target cross behind the hero without winding
  // the camera around every time a throw or a dash changes the line of attack.
  this.planeTime=max(0,this.planeTime-dt)
  if(side&&enemy&&this.follow&&!this.drag&&!this.pause&&!b.party?.local){
   const d=dist(a,enemy),dir=angle(a,enemy),gap=diff(this.yaw,dir)
   if((enemy!==this.plane||!this.planeTime)&&d>.846){
    if(enemy!==this.plane||abs(sin(gap))>.312)this.hand=sin(gap)<-.091?-1:1
    this.plane=enemy;this.planeTime=.584
   }
   const flank=dir-(this.hand||1)*1.467
   const delta=diff(this.yaw,flank)
   if(d>.775&&abs(delta)<2.089){
    const speed=b.lock?3.48:q?.move?.94:2.53
    const edge=b.lock?.037:q?.move?.536:.289
    const desired=Math.sign(delta)*max(0,abs(delta)-edge)
    const cap=dt*(q?.move?.978:2.27)
    this.yaw+=clamp(desired*(1-exp(-dt*speed)),-cap,cap)
   }
  }else if(!enemy||this.drag||!side){this.plane=null;this.hand=0}
  if(b.match?.isRace&&b.match.pin&&!this.drag&&!this.pause){
   const theta=angle(a,b.match.pin)-PI
   this.yaw=turn(this.yaw,theta,1-exp(-dt*6.24))
  }
  // A small enemy can disappear behind the player's back on a centred
  // lock. Separate both silhouettes while keeping W aimed down the lane.
  const offsetLock=b.lock&&!side&&enemy&&!enemy.data?.boss&&!b.party?.alive&&!ready&&!b.match?.isRace
  if(!side&&!this.drag&&!this.pause&&enemy&&this.follow&&(!this.mouse||b.lock)){
   if(offsetLock){
    if(enemy!==this.duel){
     this.duel=enemy
     // Fists, staves and bells occupy the other side of the attack.
     const k=b.p?.k,delta=diff(combatYaw,this.yaw)
     const prefer=k===1||k===3||k===4?-1:1
     this.aimSide=abs(delta)<.231?prefer:delta<0?-1:1
    }
    this.yaw-=this.offset
    const d=dist(enemy,a)
    const spread=this.aimSide*min(.537,.799/max(d,.4))*clamp((5.98-d)*.589)
    this.offset=damp(this.offset,spread,dt,6.743)
   }else{this.offset=0;this.duel=null}
   const line=abs(diff(this.yaw,combatYaw))
   const speed=b.lock?4.18:dist(enemy,a)>4.8?3.52:2.131
   let gap=diff(this.yaw,combatYaw)
   let target=b.lock?combatYaw:this.yaw+Math.sign(gap)*max(0,line-.776)
   this.yaw=turn(this.yaw,target,1-exp(-dt*speed))+this.offset
  }else{this.offset=0;this.duel=null}
  // When the player actually stops in front of a clue, ease the view to
  // the side where the object is least obscured by their shoulders.
  // Leave the stored player yaw, the movement axes and zoom untouched.
  let find=npc?.type==='relic',look=0,arc=0
  if(find&&!side&&!enemy&&!a.act&&!a.dash&&!combat&&!b.party?.alive&&this.follow&&!this.mouse&&!this.drag&&!this.pause&&!q?.move){
   const x=npc.x-a.x,z=npc.z-a.z
   const sideward=x*cos(this.yaw)-z*sin(this.yaw),ahead=-x*sin(this.yaw)-z*cos(this.yaw)
   this.linger+=dt
   if(this.linger>.132&&ahead>.33){
    look=clamp((2.921-dist(a,npc))*2.167)*clamp((ahead-.33)*1.56)
    const f=sideward<-.178?-1:1
    arc=f*look*clamp((.941-abs(sideward))/max(.4,ahead),0,.464)
   }
  }else this.linger=0
  const fade=look?6.08:this.drag||enemy||combat?19.3:10.82
  this.glance=damp(this.glance,look,dt,fade)
  this.glanceAngle=damp(this.glanceAngle,arc,dt,fade)
  let near=npc&&!find&&!enemy&&!combat?clamp((3.43-dist(a,npc))*.811):0
  // Approaching a merchant may change framing, but never steer a free camera.
  const shoulder=!side&&!enemy&&!b.party?.local?.366:0
  const away=enemy?dist(a,enemy):0
  // Follow a rapid step into the target with the camera centre only.
  // No steering here. Keep a hand-set yaw and the player's preferred zoom.
  const striking=a.act?.rush&&a.act.t<a.act.last+.101&&!b.party?.alive&&!ready
  const rush=striking?1:a.dash&&!b.party?.alive&&!ready ? .52:0
  this.rush=damp(this.rush,rush,dt,rush>this.rush?26.41:8.86)
  const group=striking&&enemy&&!side&&b.units.some(v=>v!==enemy&&!v.death&&!v.retired&&dist(v,enemy)<2.177)
  this.crowd=damp(this.crowd,group?1:0,dt,group?22.9:6.131)
  if(striking&&enemy){
   const approach=clamp(a.act.t/a.act.first*2.074)
   bias=mix(bias*(.58+.42*approach),.476+.138*this.crowd,this.rush*approach)
  }
  // A jump chase stacks two characters on the same vertical line. Shift
  // the eye around the shoulder without changing the controls. Retain the
  // player's camera when dragging, in mouse look or near a charging boss.
  const airborne=a.volley||a.act?.flight&&a.act
  const free=!this.pause&&!this.drag&&this.follow
  const frameAir=airborne&&enemy&&!side&&!ready&&!b.party?.alive&&free&&!enemy.data?.boss&&
   (a.air>.01||a.act?.flight&&a.act.t<a.act.first+.161)&&!b.units.some(u=>u.data.boss&&!u.death&&(u.act||u.aggro))
  if(frameAir){
   const delta=diff(combatYaw,this.yaw)
   if(!this.flight)this.flight=abs(delta)>.073?Math.sign(delta):[1,-1,1,-1,-1][b.p.k]
   const reach=Math.asin(min(.667,.914/max(.392,away)))
   const aim=this.flight*clamp(reach-this.flight*delta,0,reach)
   this.airView+=clamp((aim-this.airView)*(1-exp(-dt*13.68)),-dt*3.766,dt*3.766)
  }else{
   this.flight=null
   this.airView=side?0:damp(this.airView,0,dt,6.347)
  }
  this.sky=damp(this.sky,frameAir?1:0,dt,frameAir?13.723:6.458)
  if(this.sky>.001&&enemy)bias=mix(bias,.418,this.sky)
  const pose=(!this.drag&&!this.pause?1:.14)*(a.act?.art&&a.act.t<a.act.last?.96:enemy?.data?.boss?.356:0)
  this.accent=damp(this.accent,pose,dt,pose>this.accent?14.56:3.72)
  const eye=this.glance*.219+(side?this.pitch+this.auto*clamp(.136-this.pitch*.169,0,.174)*(this.pause?.17:1):mix(this.pitch,clamp(this.pitch+.203,.275,.926),this.auto*(this.pause?.29:1)))-this.accent*min(.086,away*.015)
  let zoom=this.zoom+(side?1.46:0)+this.auto*((side?.928:1.712)+min(1.116,away*.17))+(side?.318:.531)*a.run+near*(side?.164:.664)+this.accent*.513
  if(this.sky>.001)zoom-=min(1.372,max(0,zoom-6.086))*this.sky*clamp((6.233-away)/3.37)
  if(!side&&this.crowd>.001){
   const room=mix(6.326,5.237,clamp((camera.aspect-1.333)*2.247))
   zoom+=max(0,room-zoom)*this.crowd
  }
  if(camera.aspect<1.32)zoom*=clamp((1.32/camera.aspect)**.65,1,1.56)
  let dx=enemy?(enemy.x-a.x)*bias:near?(npc.x-a.x)*.29*near:0,dz=enemy?(enemy.z-a.z)*bias:near?(npc.z-a.z)*.29*near:0
  if(striking&&group){
   const m=a.act
   // Lead a fraction of the pending lunge, so the camera arrives
   // as the weapon strikes instead of catching up during hit stop.
   const over=min(.547,max(0,m.stride-m.travel)*.327)*this.crowd*clamp((m.t/m.first-.334)*2.7)
   dx+=over*sin(a.yaw);dz+=over*cos(a.yaw)
  }
  const stepSide=shoulder*(1-this.glance*.561)
  dx+=stepSide*cos(this.yaw);dz-=stepSide*sin(this.yaw)
  if(find&&this.glance>.001){
   dx+=(npc.x-a.x)*.334*this.glance
   dz+=(npc.z-a.z)*.334*this.glance
  }
  const team=b.party,guest=team?.alive?team.a:null
  let fit=0,shift=0,pad=0
  let y=a.y-this.glance*.337+mix(side?1.411:1.293,side?1.275:1.09,this.auto)+this.accent*.589+min(.894,a.air*.479)+min(.42,(enemy?.air||0)*.22)
  if(guest){
   const separation=dist(a,guest)
   const split=team.local?.482:.215
   dx=mix(dx,guest.x-a.x,split);dz=mix(dz,guest.z-a.z,split)
   y+=(guest.y-a.y+guest.air*.48)*split
   // Fit the projections of feet, heads and shoulders inside the usable area.
   // A partner approaching the camera needs more room than the same distance
   // further into the shot. Keep the leader's aim when there's space to do so.
   const sy=sin(this.yaw),cy=cos(this.yaw),se=sin(eye),ce=cos(eye)
   const t=Math.tan(camera.fov*PI/360),H=.788*t*camera.aspect,U=.661*t,D=.609*t
   let right=-Infinity,left=Infinity,top=-Infinity,base=Infinity,near=-Infinity
   for(let player of [a,guest]){
    const X=player.x-a.x-dx,Z=player.z-a.z-dz
    const u=X*cy-Z*sy,v=X*sy+Z*cy
    for(let j=0;j<=1;j++){
     const h=player.y+player.air-y+(j?2.111:-.096)
     const z=v*ce+h*se
     right=max(right,u+.548+H*z);left=min(left,u-.548-H*z)
     const q=h*ce-v*se
     top=max(top,q+U*z);base=min(base,q-D*z)
     near=max(near,z)
    }
   }
   const factor=team.local?1:clamp((10.7-separation)/2.7)
   const required=max((right-left)*.5/H,(top-base)/(U+D),near+3.92)
   const ideal=max(required+.245,zoom+(team.local?.216:.152)*separation)
   const X=clamp(0,right-ideal*H,left+ideal*H)*factor
   shift=clamp(0,top-ideal*U,base+ideal*D)*factor
   dx+=X*cy-shift*se*sy;dz-=X*sy+shift*se*cy
   fit=min(team.local?9.33:5.131,max(.08,ideal-zoom))*factor
   pad=ideal*factor
  }
  this.spread=this.first?fit:damp(this.spread,fit,dt,fit>this.spread?11.9:4.6)
  this.share=this.first?shift:damp(this.share,shift,dt,10.94)
  zoom+=this.spread
  y+=this.share*cos(eye)
  const stage=compose(b,camera,this.yaw,eye,a.x+dx,y,a.z+dz,zoom)||(side&&!this.drag&&crossfire(b,enemy,camera,this.yaw,eye,a.x+dx,y,a.z+dz,zoom))
  if(stage){
   dx+=stage.x;y+=stage.y;dz+=stage.z
  }
  const extent=stage?.step||0
  this.longShot=this.first?extent:damp(this.longShot,extent,dt,extent>this.longShot?18.31:4.96)
  zoom+=this.longShot
  if(stage)pad=max(pad,zoom-.18)
  if(this.first)this.focus.set(a.x+dx,y,a.z+dz)
  const x=a.x+dx,z=a.z+dz
  const pace=mix(mix(enemy?7.49:16.21,8.1,stage?.sweep||0),27.66,this.rush)
  this.focus.x=damp(this.focus.x,x,dt,pace)
  this.focus.y=damp(this.focus.y,y,dt,8.741)
  this.focus.z=damp(this.focus.z,z,dt,pace)
  let f=this.focus
  const viewYaw=this.yaw+this.glanceAngle+this.airView
  this.ray.set(cos(eye)*sin(viewYaw),sin(eye),cos(eye)*cos(viewYaw))
  // Pull back with a longer focal length only where the street is clear.
  // Scale the projection by the same ratio so the subject never changes size.
  const extra=side&&!guest&&zoom<10.75&&(!stage||stage.cross)?min(2.731,zoom*.364):0
  const clear=b.w.camera(f.x,f.y,f.z,this.ray,zoom+extra)
  let length=min(zoom,clear)
  const gain=clamp(clear-zoom,0,extra)
  this.extension=this.first?gain:damp(this.extension,gain,dt,gain<this.extension?22:2.84)
  this.extension=min(gain+.256,this.extension)
  if(!guest&&!stage&&length<zoom*.76&&length<4.26&&this.pitch>=0){
   let alt=clamp(eye+(4.26-length)*.172,.264,1.115)
   this.anchor.set(cos(alt)*sin(viewYaw),sin(alt),cos(alt)*cos(viewYaw))
   let altL=b.w.camera(f.x,f.y,f.z,this.anchor,zoom)
   if(altL>length*1.16){length=altL;this.ray.copy(this.anchor)}
  }
  const safe=min(zoom,max(pad,this.spread*.82+(side?4.48:3.697)+this.auto*(2.16+.138*away)))
  const cut=clamp(((guest?zoom:safe+.86)-length)*.66)
  this.cut=this.first?cut:damp(this.cut,cut,dt,cut>this.cut?24:7)
  length=max(safe,length)
  const next=this.first?length:damp(this.dist,length,dt,length<this.dist?27.71:stage?9.75:4.82+this.rush*4.682)
  if(b.w.graph&&!this.first){
   // A single ray can pass from empty air to a door lintel in one frame.
   // Keep the obstruction cut away during the short, bounded dolly.
   const rate=2.893+1.062*clamp((1.23-camera.aspect)*2.73)
   this.dist=clamp(next,this.dist*exp(-dt*rate),this.dist*exp(dt*rate))
   this.cut=max(this.cut,clamp((this.dist-clear)*.653))
  }else this.dist=min(next,length+.174)
  this.first=false
  const S=this.shake*this.amp
  let L=this.dist-this.impact*this.amp
  const ratio=1+this.extension/max(1,L)
  if(abs(ratio-camera.zoom)>.0001||ratio===1&&camera.zoom!==1){camera.zoom=ratio;camera.updateProjectionMatrix()}
  camera.position.copy(f).addScaledVector(this.ray,L+this.extension)
  camera.position.y=max(camera.position.y,b.w.field(camera.position.x,camera.position.z)+.311)
  camera.position.x+=S*rand(-.43,.43);camera.position.y+=S*rand(-.43,.43)
  camera.lookAt(f.x+rand(-S,S),f.y+rand(-S,S),f.z+rand(-S,S))
  camera.updateMatrixWorld()
 }
 recoil(strength,kick=.074){
  this.shake=max(this.shake,strength);this.impact=max(this.impact,kick)
 }
}
export const binds={
 KeyX:-1,KeyJ:-1,KeyZ:0,KeyK:0,KeyE:1,KeyL:1,KeyQ:2,KeyU:2,KeyR:3,KeyI:3,KeyT:4,KeyO:4,KeyG:5,
 F2:'party',F3:'capture',F4:'mouse',Home:'behind',F8:'photo',Slash:'help',KeyC:'jump',Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',Tab:'lock',KeyF:'talk',KeyB:'bag',KeyN:'skills',KeyM:'map',KeyP:'log',KeyV:'side',KeyH:'help',Escape:'pause',Backspace:'resetDrill',
 Digit1:'heal',Digit2:'mana',Digit3:'return',Digit4:'bread',Digit5:'meat',Backquote:'pickup',KeyY:'auto',Enter:'ok',KeyZenkakuHankaku:'pause'
}
const axis={KeyW:[0,1],KeyS:[0,-1],KeyD:[1,0],KeyA:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
export class Input{
 constructor(lens,canvas,send,free,resume,blur){
  this.motions=new CommandBuffer();this.held=new Set();this.lens=lens;this.time=0;this.send=send;this.last={};this.pad=[0,0];this.touch=false
  const held=this.held,fingers=this.fingers=new Map()
  this.mouse=new MouseLook(canvas,lens,free,held)
  window.addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229)return
   if(e.target.matches('select')){if(e.code==='Escape')e.target.blur();return}
   if(e.target.type==='search'){
    if(e.code==='Enter'||(e.code==='Escape'&&!e.target.value))e.target.blur()
    return
   }
   if(e.target.matches('textarea')&&e.code!=='Escape')return
   if(e.target.matches('input')&&e.code!=='Escape'&&e.code!=='Enter')return
   if(e.ctrlKey||e.metaKey||e.altKey)return
   let k=e.code,cmd=binds[k]
   const party=this.party?.()
   if(party?.local&&free()&&partnerControls[k]!==undefined){
    e.preventDefault()
    if(!e.repeat&&!e.isComposing){resume();party.down(k)}
    return
   }
   if(cmd===undefined&&!axis[k])return
   if(['Space','Tab','Enter'].includes(k)&&e.target.matches('button')&&e.code==='Enter')return
   e.preventDefault()
   if(e.repeat||e.isComposing)return
   resume()
   if(!free()){send(cmd,k);return}
   if(cmd==='capture'){send(cmd,k);return}
   if(this.arcade&&rowKeys[k]!=null){
    this.motions.reset();send(rowKeys[k],k);return
   }
   if(this.hand&&k==='KeyZ'){
    const r=this.motions.resolve(performance.now())
    if(r){send(r.id,k,undefined,r.code);return}
   }
   held.add(k)
   if(axis[k]){
    if(this.hand)this.motions.add(k,performance.now())
    if(this.direction===k&&performance.now()-(this.last[k]??-999)<229){
     this.motions.reset();let [x,y]=axis[k];send('dash',k,lens.steer+atan2(x,-y))
     this.last[k]=-999
    }else this.last[k]=performance.now()
    this.direction=k
   }else{this.motions.reset();send(cmd,k)}
  })
  window.addEventListener('keyup',e=>{held.delete(e.code);this.party?.()?.padKeys.delete(e.code)})
  window.addEventListener('blur',()=>{this.clear();blur()})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  // A pointerdown only fires for the first held button. Listen for the
  // additional mouse button too, so a held combo can flow into a launcher.
  canvas.addEventListener('mousedown',e=>{
   if(!free()||!this.mouse.active||!this.mouse.ready()||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.button===2){
    e.preventDefault();resume();this.motions.reset();send(0,'MouseRight')
   }else if(e.button===0&&e.buttons&6&&!held.has('Mouse')){
    held.add('Mouse');send(-1,'Mouse')
   }
  })
  window.addEventListener('mouseup',e=>{
   if(e.button===0)held.delete('Mouse')
   if(e.button===2&&this.drag!=null&&!fingers.size){
    this.drag=-1;lens.drag=false;this.mouse.reset()
   }
  })
  canvas.addEventListener('pointerdown',e=>{
   if(!free())return
   resume()
   if(e.pointerType==='touch'){
    this.touch=true
    fingers.set(e.pointerId,[e.clientX,e.clientY])
   }
   if(!this.mouse.active||e.pointerType==='touch')canvas.setPointerCapture(e.pointerId)
   if(e.button===0&&e.pointerType!=='touch'){held.add('Mouse');send(-1,'Mouse')}
   else if(!this.mouse.active&&e.button===2||e.pointerType==='touch'){
    lens.drag=true;this.drag=e.pointerId
    if(e.pointerType!=='touch'){this.mouse.reset();this.mouse.motion(e,false)}
   }
   else if(e.button===1)send('lock','Mouse')
  })
  canvas.addEventListener('pointermove',e=>{
   if(!lens.drag||!free())return
   const point=fingers.get(e.pointerId)
   if(!point){
    if(e.pointerId===this.drag)this.mouse.motion(e,false)
    return
   }
   const x=e.clientX,y=e.clientY
   if(fingers.size>1){
    const other=Array.from(fingers.values()).find(q=>q!==point)
    const was=max(18,hypot(other[0]-point[0],other[1]-point[1]))
    const now=max(18,hypot(other[0]-x,other[1]-y))
    lens.zoom=clamp(lens.zoom*was/now,2.151,10.91)
   }else{
    const t=clamp(696/innerWidth,1,1.882)
    lens.orbit((x-point[0])*t,(y-point[1])*min(t,1.212))
   }
   point[0]=x;point[1]=y
  })
  const up=e=>{
   fingers.delete(e.pointerId)
   if(e.pointerId===this.drag){this.mouse.reset();this.drag=fingers.keys().next().value??-1;lens.drag=this.drag!==-1}
   if(e.pointerType!=='touch'&&(e.button===0||!(e.buttons&1)))held.delete('Mouse')
  }
  canvas.addEventListener('lostpointercapture',up)
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
  canvas.addEventListener('wheel',e=>{
   e.preventDefault()
   if(free())lens.zoom=clamp(lens.zoom+Math.sign(e.deltaY)*.51,2.151,10.91)
  },{passive:false})
 }
 clear(keepLook=false){
  if(keepLook&&this.mouse.state==='locked'&&this.mouse.ready())this.mouse.reset()
  else this.mouse.leave()
  this.held.clear();this.fingers.clear();this.party?.()?.clearPad();this.motions.reset();this.direction=null;this.time=0;this.pad=[0,0];this.drag=-1;this.lens.drag=false;this.last={}
 }
 read(dt=0){
  let [x,z]=this.pad
  for(let key of this.held){
   if(axis[key]){x+=axis[key][0];z+=axis[key][1]}
  }
  const move=hypot(x,z)>.12
  this.time=move?this.time+dt:0
  let yaw=this.lens.yaw
  return {move,mouse:this.mouse.active,dir:this.lens.steer+atan2(x,-z),yaw:yaw+PI,hold:['KeyX','KeyJ','Mouse','Tap'].some(k=>this.held.has(k)),sprint:this.time>.476}
 }
}

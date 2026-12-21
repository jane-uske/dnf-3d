import {Battle} from './battle.js'
import {meleeClass,classes,newHero,derive,mpCost} from './book.js'
import {PI,sin,cos,min,max,clamp,round,angle,dist,turn} from './math.js'
import {arrival} from './tactics.js'

export const partnerKeys=['K','L','U','I','O',';']
export const partnerControls={
 ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',
 Comma:-2,Numpad8:-2,KeyJ:-1,KeyK:0,KeyL:1,KeyU:2,KeyI:3,KeyO:4,Semicolon:5,ShiftRight:'dash',Slash:'jump',Period:'potion',
 Numpad0:-1,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3,Numpad5:4,Numpad6:5,NumpadEnter:'dash',NumpadDecimal:'jump',Numpad7:'potion'
}
const waiting=(angle)=>({move:false,dir:angle,yaw:angle,sprint:false,hold:false})
const short=(p,index)=>!!p.skill[index]&&p.mp>=mpCost[index]&&(index!==4||p.focus>=60)
export function invitation(k,local=false,file=null){
 return {k,local,name:file?.name||classes[k].nickname,job:file?.job||1,weave:file?.weave?.slice()||[0,0,0],
  life:1,mana:1,drive:0,rest:0,bottle:0,gripCd:0,cd:Array(6).fill(0)}
}
// Only an appearance snapshot is copied from a guest slot. The controlled
// hero supplies equipment bonuses and level. Joining never edits another save.
export function join(c,spec){
 const leader=c.b
 if(c.match||c.run||c.battle||!c.p.hp)return false
 if(!spec){
  leader.party=null;delete c.p.partner
 }else{
  leader.party?.record()
  const was=c.p.partner
  if(was)for(const k of ['life','mana','drive','rest','bottle','cd','gripCd'])spec[k]=was[k]
  leader.party=new Companion(leader,c.p.partner=spec)
 }
 return true
}
export class Companion extends Battle{
 constructor(leader,spec){
  super(newHero(spec.k,spec.name),leader.w)
  this.leader=leader;this.spec=spec
  this.fire=(k,q)=>{
   if(k==='notice'||k==='finish'||k==='lock'||k==='step')return
   q.guest=true
   if(k==='down'){
    this.spec.rest=18
    this.cancel()
    this.a.air=this.a.dy=this.a.flash=0
    this.a.dash=this.a.armor=0
    leader.fire('fell',q)
    return
   }
   leader.fire(k,q)
  }
  this.readyIn=0;this.evade=0;this.routeAt=0
  this.clearPad()
  this.p.weave=spec.weave
  this.tune()
  this.p.hp=this.p.stat.hp*spec.life;this.p.mp=this.p.stat.mp*spec.mana;this.p.focus=spec.drive
  this.a.cd=spec.cd.slice();this.a.gripCd=spec.gripCd||0
  this.regroup()
 }
 get local(){return this.spec.local}
 get alive(){return this.p.hp>0}
 tune(){
  const h=this.leader.p,p=this.p,j=h.job?this.spec.job:0
  if(this.equipped===h.stat&&p.job===j&&p.lv===h.lv)return
  const gain=h.lv>p.lv||j&&!p.job
  this.equipped=h.stat
  const health=p.hp/p.stat.hp,magic=p.mp/p.stat.mp
  p.lv=h.lv;p.job=j
  p.equip=h.equip.map(e=>e?{...e,relic:null}:null)
  p.skill=h.skill.slice()
  derive(p,true)
  if(!gain||!health){p.hp=p.stat.hp*health;p.mp=p.stat.mp*magic}
 }
 record(){
  this.tune()
  const q=this.spec,p=this.p
  q.life=clamp(p.hp/p.stat.hp);q.mana=clamp(p.mp/p.stat.mp);q.drive=clamp(p.focus,0,100)
  q.cd=this.a.cd.slice();q.gripCd=this.a.gripCd||0
 }
 refresh(){
  const p=this.p
  p.hp=p.stat.hp;p.mp=p.stat.mp;this.spec.rest=0
  this.a.death=this.a.gripCd=0;this.a.cd.fill(0)
  this.regroup()
 }
 regroup(auto=false){
  const h=this.leader.a,w=this.w=this.leader.w
  let best=h,maxScore=-999
  for(let i=0;i<8;i++){
   const yaw=h.yaw+2.004+(i%2?-1:1)*Math.ceil(i/2)*.7854
   let s={x:h.x+sin(yaw)*1.79,z:h.z+cos(yaw)*1.79}
   w.push(s,.37)
   s.y=w.field(s.x,s.z)
   const d=dist(h,s),score=d>2.08||!w.sight(h,s)?-999:Math.min(d,1.754)-i*.049
   if(score>maxScore){best=s;maxScore=score}
  }
  const old=this.a.inv
  this.warp(best.x,best.z,h.yaw)
  if(!this.alive)this.a.death=1.7
  if(auto)this.a.inv=old
  this.following=false;this.routeAt=0;this.path=null;this.stalled=0
 }
 clearPad(){
  this.padKeys=new Set();this.stretch=0;this.cancel()
 }
 down(key){
  const action=partnerControls[key]
  if(!this.local||action===undefined)return false
  this.padKeys.add(key)
  if(this.alive){
   if(action==='potion')this.drink()
   else if(typeof action==='number'||action==='dash'||action==='jump')this.press(action)
  }
  return true
 }
 drink(){
  const p=this.p,q=this.spec
  if(!this.alive||q.bottle>0||p.hp>=p.stat.hp&&p.mp>=p.stat.mp)return
  const old=p.hp
  p.hp=min(p.stat.hp,p.hp+p.stat.hp*.39)
  p.mp=min(p.stat.mp,p.mp+p.stat.mp*.39)
  q.bottle=21
  this.fire('mend',{a:this.a,value:round(p.hp-old)})
 }
 control(dt){
  const yaw=this.view??0,k=this.padKeys
  const x=Number(k.has('ArrowRight'))-Number(k.has('ArrowLeft')),z=Number(k.has('ArrowDown'))-Number(k.has('ArrowUp'))
  const move=!!(x||z)
  this.stretch=move?this.stretch+dt:0
  return {move,dir:yaw+Math.atan2(x,z),yaw:yaw+PI,hold:k.has('KeyJ')||k.has('Numpad0'),sprint:this.stretch>.476}
 }
 cast(u,q,dt){
  const p=this.p,a=this.a,d=dist(a,u),melee=meleeClass(p.k)
  const yaw=q.yaw=q.dir=angle(a,u)
  q.hold=d<(melee?(p.k===1?2.061:p.k===4?2.892:2.57):10.02)
  q.move=d>(p.k===4?2.031:melee?1.533:6.81)
  this.readyIn=max(0,this.readyIn-dt)
  this.evade=max(0,this.evade-dt)
  if(!this.evade&&!a.dashCd&&!a.dash&&!a.hurt){
   const risk=e=>arrival(this,e,e.from?.act&&!e.from.act.done?e.from.act.t:e.time)<.145
   const danger=this.units.some(m=>m.act&&!m.act.done&&m.act.marks.some(risk))||this.leader.hazards.some(risk)
   if(danger){
    this.press('dash',yaw+(sin(this.time*8)<0?1:-1)*PI*.524)
    this.evade=2.71;this.readyIn=.253
    return
   }
  }
  if(this.readyIn||a.hurt||a.dash)return
  const count=this.units.reduce((n,e)=>n+(!e.death&&dist(e,a)<6.1?1:0),0)
  const lead=this.leader
  const urgent=p.k===4&&min(lead.p.hp/lead.p.stat.hp,p.hp/p.stat.hp)<.58
  const order=urgent&&p.job===1?[5,4,1,0,2,3]:
   urgent&&!a.ward?[4,1,0,2,3,5]:u.air>.16?[1,0,3,4]:u.data.boss&&u.breakTime?[5,4,3,1,0]:count>1?[2,0,3,1,4,5]:[0,1,3,4,5]
  for(const s of order)if(short(p,s)&&a.cd[s]<.125&&d<(melee?[2.991,4.6,5.71,4.21,3.471,5.984][s]:10.42)){
   this.press(s)
   this.readyIn=.312
   break
  }
 }
 pilot(dt){
  const b=this.leader,h=b.a,a=this.a,q=waiting(a.yaw),d=dist(a,h)
  // Wait for an initiating hit from the leader. Standing in town or leaving
  // the game idle cannot generate an endless supply of kills.
  let u=null,top=Infinity
  if(b.helpTime>0&&d<8.41&&!b.grace){
   for(let e of this.units){
    if(e.death||e.retired||!(e.aggro||e.arena||e===b.target))continue
    if(dist(h,e)>11.327)continue
    const score=dist(a,e)-(e.air>.2?2.02:0)-(e===b.target?1.81:0)
    if(score<top&&this.w.sight(a,e)){top=score;u=e}
   }
  }
  if(u){
   this.cast(u,q,dt)
   if(this.p.hp<this.p.stat.hp*.32)this.drink()
   return q
  }
  if(d>2.334)this.following=true
  if(d<1.774)this.following=false
  if(this.following){
   let next=h
   if(!this.w.sight(a,h)&&this.w.navigator){
    if(this.routeAt<this.time){
     this.path=this.w.navigator.find(a,h)
     this.routeAt=this.time+.319
    }
    next=this.path?.find(g=>dist(a,g)>.523)||h
   }
   q.move=true;q.dir=angle(a,next);q.sprint=d>3.4||h.run>.44
  }else if(!a.act){
   a.yaw=turn(a.yaw,h.yaw,dt*3.74)
   if(d<1.368&&!this.combat){q.move=true;q.dir=angle(h,a)}
  }
  return q
 }
 // Select between two live heroes with hysteresis so enemies do not spin
 // each update while the two players run past one another.
 targetFor(u){
  const h=this.leader.a
  if(!this.alive||!this.local&&!u.aggro&&!u.arena)return h
  const g=this.a
  const closer=dist(u,g)+(u.pursuing?.034:.93)<dist(u,h)+(u.pursuing?.936:0)
  u.pursuing=closer&&this.w.sight(g,u)
  return u.pursuing?g:h
 }
 tick(dt){
  const b=this.leader,p=this.p,a=this.a,h=b.a,s=this.spec
  this.tune()
  if(this.w!==b.w)this.regroup()
  this.units=b.units;this.boxes=b.boxes;this.time=b.time
  s.bottle=max(0,s.bottle-dt)
  if(!this.alive){
   a.death+=dt
   s.rest=max(0,s.rest-dt*(dist(h,a)<2.36?3:1))
   if(!s.rest){
    p.hp=p.stat.hp*.637;p.mp=p.stat.mp*.734
    this.regroup()
    this.fire('returned',{a})
   }
   return
  }
  if(this.local)this.input=this.control(dt)
  else this.input=this.pilot(dt)
  if(!this.local&&b.combat>0)this.combat=max(.18,this.combat)
  this.updateHero(dt)
  // A soft tether keeps both players on the same screen. Snapping is
  // reserved for a blocked door, a warp or being separated by geometry.
  const d=dist(a,h)
  if(d>(this.local?7.8:6.6)){
   let t=angle(a,h),f=min(d-5.91,dt*(6.91+(d-6.6)*3))
   a.x+=sin(t)*f;a.z+=cos(t)*f
   this.w.push(a,.336,a.air);a.y=this.w.field(a.x,a.z)
  }
  const lost=d>9.46||!this.local&&d>3.92&&!this.w.sight(a,h)
  this.stalled=lost?this.stalled+dt:0
  if(this.stalled>1.098||d>14.61)this.regroup(true)
  if(this.local&&this.combat>b.combat)b.combat=this.combat
 }
}


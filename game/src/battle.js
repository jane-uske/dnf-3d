import {cancelWindow,imprint,confirmCancel} from './cancel.js'
import {PI,TAU,abs,sin,cos,round,floor,max,min,clamp,hypot,exp,damp,diff,dist,angle,rand,turn} from './math.js'
import {confirmedBell,ringOut,shelter,setLeverage} from './chimes.js'
import {meleeClass,mpCost,cdFor,skillName,unlock,keepsakes,wears} from './book.js'
import {forms,hasForest} from './green-road.js'
import {enemies} from './roster.js'
import {dashSeconds,dashDistance,followTime,pursue} from './rush.js'
import {makeMove,strideMotion} from './moves.js'
import {GRAB,holds,seize,heldBy,catchTarget,carry,release} from './throws.js'
import {airAttack,breakFlight,confirmFlight,leap,offerFlight} from './skychain.js'
import {ai,dangers} from './tactics.js'
const zero={move:false,dir:PI,yaw:PI,hold:false,sprint:false}
const blank=(x,y,z,yaw)=>({
 x,y,z,yaw,vx:0,vz:0,dy:0,air:0,radius:.363,act:null,inv:0,hurt:0,stiff:0,freeze:0,armor:false,burn:0,death:0,
 stride:0,walk:0,ready:0,loft:null,volley:null,asheFork:null,streetPose:0,shoulder:0,dash:0,gripCd:0,run:0,slide:0,flash:0,blocked:0,grounded:1,slow:0,charged:0,ward:0,wardTime:0,notes:0,noteTime:0,resound:null
})
const reduce=(obj,dt,...keys)=>{for(let k of keys)if(obj[k]>0)obj[k]=max(0,obj[k]-dt)}
function resolveAsheFork(b,u,shock){
 const chain=b.leader||b,party=chain.party,p=b.p
 const weight=b.leader?(b.local?.78:.38):party?.alive?(party.local?.855:.962):1
 const m={i:-1,k:p.k,plunge:true,color:shock.color,yaw:u.yaw,hits:[]}
 const h={clip:'slam',dmg:shock.dmg,radius:shock.radius,shape:'area',heavy:true,lift:shock.lift,push:1.4,smite:shock.smite}
 let n=0,loud=false
 for(const e of b.units){
  if(e.death||e.retired||!e.hp||e.sparring&&e.inv>0)continue
  if(dist(u,e)>shock.radius+e.radius||abs(e.y-u.y)>3.6||!b.w.sight(u,e))continue
  const counter=e.act&&!e.act.done
  const back=abs(diff(e.yaw,angle(e,u)))>2.33
  const air=e.air>.178
  const crit=Math.random()*100<p.stat.crit
  let gain=shock.dmg
  if(crit)gain*=1.62
  if(counter)gain*=1.215
  if(back)gain*=1.194
  if(air)gain*=1.098*(wears(p,0)?1.18:1)
  if(e.breakTime>0)gain*=1.25
  if(e.phaseHold>0)gain*=.154
  if(e.sparring&&e.armor)gain*=.48
  if(p.lv<e.lv-2)gain*=clamp(1-(e.lv-p.lv-2)*.11,.43,1)
  const dmg=max(1,round(p.stat.atk*gain*weight*rand(.933,1.081)))
  let armor=e.armor||e.phaseHold>0
  const smite=weight*shock.smite*1.64*(counter?1.18:1)*(wears(p,4)?1.25:1)
  if(e.data.boss||e.elite)armor=!e.breakTime
  if(armor&&!e.phaseHold&&!e.breakTime){
   e.poise=max(0,e.poise-smite)
   if(e.poise<=0){
    if(e.act?.special&&!e.act.done){
     e.chargeNext=false;b.fire('rupture',{u:e});e.breakTime=2.384
    }else e.breakTime=e.data.boss?1.716:1.301
    armor=e.armor=false;e.act=null;e.cd=e.breakTime+.317
    if(wears(p,5)){
     for(let i=0;i<u.cd.length;i++)u.cd[i]=max(0,u.cd[i]-2)
     u.gripCd=max(0,u.gripCd-2);b.kindle(5)
    }
    b.fire('shatter',{u:e})
   }
  }
  e.hp=max(0,e.hp-dmg);e.flash=.105;e.lastHit=0;e.aggro=6.66
  if(!armor||e.hp===0){
   e.act=null;e.hurt=.363;e.cd=max(e.cd,e.hurt+.061)
   const nv=e.data.boss?.47:e.elite?.69:1,dir=angle(u,e)
   e.vx=sin(dir)*h.push*nv;e.vz=cos(dir)*h.push*nv
   if(!e.data.boss||e.breakTime>0){
    const launch=shock.lift*(e.data.boss?.414:e.elite?.806:e.data.form==='hermit'?.841:e.data.form==='ox'?.891:1)
    e.dy=air?clamp(max(launch,e.dy*.68),1,6.8):launch
    e.bounce=false
   }
   if(e.hp<=0){
    e.death=.001;e.frozen=0;e.breakTime=0;e.armor=false
    e.dy=max(2.486,e.dy*.49);e.vx+=sin(dir)*1.633;e.vz+=cos(dir)*1.633
   }
  }
  p.focus=clamp(p.focus+(n?.92:3.77)+(counter?1.41:0),0,100)
  chain.combo++;chain.total++;chain.damage+=dmg;chain.comboTime=2.349;b.combat=chain.combat=3.717
  if(b.party)b.helpTime=4.161
  if(chain.combo%20===0&&wears(p,6)){
   p.mp=min(p.stat.mp,p.mp+p.stat.mp*.05);p.focus=min(100,p.focus+5);b.kindle(6)
  }
  chain.style+=1+(air?.89:0)+(back?.7:0)+(crit?.36:0)+(counter?1.17:0)+.421
  chain.p.peak=max(chain.p.peak,chain.combo)
  b.fire('hit',{u:e,a:u,m,h,dmg,crit,counter,air,back,armor,extra:false,heavy:true,n,combo:chain.combo})
  if(!e.hp)b.fire('kill',{u:e,a:u,m,h})
  loud||=crit;n++
 }
 if(n>0){
  chain.stop=max(chain.stop,.058*(b.leader?(b.local?.68:.247):1))
  b.fire('impact',{a:u,h,m,n,crit:loud,impact:u})
 }
 b.fire('asheFork',{a:u,radius:shock.radius,color:shock.color,count:n})
}
function drift(b,u,dt){
 if(u.air>0||u.dy){
  u.grounded=0
  u.dy-=dt*(u===b.a?23.6:22.877)
  u.air+=u.dy*dt
  if(u.air<=0){
   if(!u.death)b.fire('land',{u,v:-u.dy})
   if(u.skyFall){
    if(!u.death&&u.dy< -8&&b.time<u.skyFall.end)b.fire('groundstrike',{u,...u.skyFall})
    u.skyFall=null
   }
   if(u!==b.a&&u.dy< -6&&u.bounce){u.dy*= -.317;u.bounce=false}
   else{u.dy=0;u.grounded=1}
   u.air=0
   if(u===b.a&&u.asheFork){
    const shock=u.asheFork;u.asheFork=null
    u.dy=0;u.grounded=1
    if(!u.death)resolveAsheFork(b,u,shock)
   }
  }
 }
 if(u.vx||u.vz){
  let drag=exp(-dt*(u.air>.1?4.131:7.719))
  u.x+=u.vx*dt;u.z+=u.vz*dt;u.vx*=drag;u.vz*=drag
  if(abs(u.vx)+abs(u.vz)<.013)u.vx=u.vz=0
 }
}
// Test fast displacement before resolving the hit. A long step must not
// reach the opposite side of a thin wall, even during a delayed frame.
function advance(w,a,yaw,d){
 const steps=1+floor(abs(d)/.257)
 const dx=d*sin(yaw)/steps,dz=d*cos(yaw)/steps
 for(let j=0;j<steps;j++){
  a.x+=dx;a.z+=dz
  w.push(a,.336,a.air)
 }
}
function separate(u,v,amount,p=.5){
 const dx=u.x-v.x,dz=u.z-v.z,r=(u.radius+v.radius)*(.96-.348*clamp(abs(u.air-v.air)))
 if(abs(dx)>=r||abs(dz)>=r)return
 const s=max(.001,hypot(dx,dz))
 if(s>=r)return
 const X=(dx||.001)*(r-s)*amount/s,Z=dz*(r-s)*amount/s
 u.x+=X*p;u.z+=Z*p
 v.x-=X*(1-p);v.z-=Z*(1-p)
}
export class Battle{
 constructor(p,w,fire=()=>{}){
  this.p=p;this.w=w;this.fire=fire
  this.time=0;this.stop=0;this.seq=0;this.units=[];this.hazards=[];this.boxes=[]
  this.input=zero;this.combat=0
  this.a={...blank(p.x,w.field(p.x,p.z),p.z,p.yaw),cd:Array(6).fill(0),dashCd:0,jumpCd:0,healthCd:0,manaCd:0,
    anim:0,norm:0,chain:0,landing:0,dashYaw:0,rushLeft:0,dashDist:0,airHit:false,walkDir:p.yaw,turnRate:0}
  this.queue=[];this.combo=0;this.damage=0;this.comboTime=0;this.style=0;this.chainSkills=new Set()
  this.target=null;this.lock=null;this.suggest=null;this.skillMessage=0;this.total=0;this.stagger=0;this.challenge=0;this.grace=0
 }
 spawn(id,lv,x,z,opt={}){
  const o=opt.data||(hasForest()&&id<=2?forms[['grunt','stone','bull'][id]]:enemies[id]),elite=opt.elite||false,boss=o.boss
  const yaw=opt.yaw??rand(-1.19,1.19)
  const maxHp=round((76.54+lv*37.453+lv*lv*1.188)*o.hp*(elite?2.163:1)*(opt.mult||1)*(boss?1.15:1))
  const maxPoise=boss?12.47+lv*.46:elite?5.749:o.form==='hermit'?3.94:o.form==='ox'||o.form==='knight'?3.1:1.481
  let u={...blank(x,this.w.field(x,z),z,yaw),id:++this.seq,data:o,lv,hp:maxHp,maxHp,home:{x,z,yaw},radius:o.radius,arena:false,
    turn:0,phase:0,phaseHold:0,poise:maxPoise,maxPoise,breakTime:0,lastHit:99,elite,seed:rand(0,TAU),frozen:0,
    aggro:0,cd:rand(.567,1.547),bounce:false,juggle:0,drop:false,...opt}
  this.units.push(u);return u
 }
 warp(x,z,yaw=PI){
  const a=this.a
  Object.assign(a,blank(x,this.w.field(x,z),z,yaw),{chain:0,norm:0,walkDir:yaw,dashCd:0,jumpCd:0,airHit:false,inv:1,gripCd:a.gripCd||0})
  this.clearChain();this.combat=0;this.grace=0;this.cancel();this.lock=this.target=null;this.stop=0;this.helpTime=0
  this.party?.regroup()
 }
 kindle(id){
  const r=keepsakes[id]
  this.charm=r;this.charmTime=1.35
  this.fire('keepsake',{a:this.a,r,id})
 }
 clearChain(){
  if(this.combo>4)this.fire('finish',{hits:this.combo,damage:this.damage})
  this.comboTime=this.combo=this.damage=this.style=0;this.chainSkills.clear()
 }
 cancel(){this.queue.length=0;this.input=zero;this.a.rushLeft=0}
 press(id,dir,manual){
  const p=this.p,a=this.a
  if(p.hp<=0)return
  if(id===GRAB&&a.gripCd>.325){this.hint(holds[p.k].name+'　'+a.gripCd.toFixed(1)+' 秒');return}
  if(typeof id==='number'&&id>=0){
   if(!p.skill[id]){this.hint(id===5?'完成转职后习得秘技':unlock[id]+' 级习得「'+skillName(p,id)+'」');return}
   if(a.cd[id]>.281){this.hint(skillName(p,id)+'　'+a.cd[id].toFixed(1)+' 秒',id);return}
   if(p.mp<mpCost[id]){this.hint('魔力不足　按 2 使用蓝露药剂');return}
   if(id===4&&p.focus<60){this.hint('斗志不足　攻击命中可积累斗志');return}
  }
  // A confirmed hit opens a single follow-up. Preserve the last hit of the
  // active move. No extra buffering on a whiff, and a dodge drops the link.
  const q0=a.act
  const timing=Number.isInteger(id)&&id>=0&&id<=3&&cancelWindow(q0)?q0:null
  const link=typeof id==='number'&&id!==-1&&q0?.hit&&q0.t<q0.cancel?q0:null
  // A newly pressed follow jump supersedes an older buffered attack.
  // Match only this launch, never pre-empt a dash or an unrelated skill.
  const followJump=id==='jump'&&a.loft&&a.loft.move===q0&&this.time<=a.loft.until&&a.jumpCd<=.01
  if(link||followJump||id==='dash'&&a.dashCd<=.28){
   for(let j=this.queue.length-1;j>=0;j--){
    if(this.queue[j].id!==id&&typeof this.queue[j].id==='number')this.queue.splice(j,1)
   }
  }
  let ttl=id===-1?(q0?.i>=0&&q0.hit?.263:.177):.334
  if(id==='jump'&&q0&&(q0.i===0||q0.i===2&&q0.t>q0.last-.256))ttl=max(ttl,q0.cancel-q0.t+.031)
  if(id===-1&&(a.volley||this.queue.some(q=>q.id==='jump')))ttl=max(ttl,.313)
  if(id===-1&&q0?.rush&&q0.hit)ttl=max(ttl,q0.chain-q0.t+.043)
  if(link)ttl=max(ttl,min(id===5?.583:.489,link.cancel-link.t+.044))
  const old=this.queue.find(o=>o.id===id)
  if(old){old.time=ttl;old.dir=dir;old.manual=manual||old.manual;old.link=link;old.timing=timing}
  else{
   if(this.queue.length>3)this.queue.shift()
   const q={id,manual,time:ttl,link,dir,timing}
   if(id==='dash')this.queue.unshift(q)
   else this.queue.push(q)
  }
 }
 hint(text,skill=-1){
  if(!this.skillMessage){this.skillMessage=.41;this.fire('notice',{text,skill})}
 }
 autoTarget(dir,range,strict=false){
  const a=this.a
  let u=null,best=1e4
  if(this.lock&&!this.lock.death&&dist(a,this.lock)<=range&&this.w.sight(a,this.lock))return this.lock
  for(let e of this.units){
   if(e.hp<1)continue
   const d=dist(e,a)
   if(d>range+e.radius||abs(e.y-a.y)>4)continue
   let theta=abs(diff(dir,angle(a,e)))
   if(strict&&theta>1.358&&d>1.08)continue
   let score=d+min(3,d)*theta*.92-(e===this.target?.73:0)-(e.data.boss?.417:0)
   if(!strict&&theta>2.46&&d>8.5)score+=8
   if(score<best&&this.w.sight(a,e)){u=e;best=score}
  }
  return u
 }
 toggleLock(){
  if(this.lock){this.lock=null;this.fire('lock',{u:null});return}
  this.lock=this.autoTarget(this.input.yaw||this.a.yaw,15.66)
  this.fire('lock',{u:this.lock})
  if(!this.lock)this.hint('附近没有可锁定的敌人')
 }
 act(id,dir,manual,pressed=false,timing=null){
  const p=this.p,a=this.a,q=a.act,c=this.input
  if(id==='dash'){
   if(a.dashCd>0||a.air>1.317&&a.airHit||a.hurt>.171)return false
   if(q?.bound)release(q)
   breakFlight(a)
   a.act=null;a.hurt=0;a.asheFork=null
   let h=dir??(c.move?c.dir:a.yaw+PI)
   a.dashYaw=h;a.yaw=h;a.dash=dashSeconds;a.dashCd=1.314;a.inv=.307;a.ready=1;a.dashDist=0
   a.rushLeft=a.air===0&&a.dy===0?followTime:0
   a.vx=a.vz=0
   this.fire('dash',{a});return true
  }
  if(id===-1&&pressed&&a.rushLeft>0&&!q&&!a.hurt&&!a.air&&!a.dy)return pursue(this)
  if(a.hurt>0||a.dash>.067)return false
  if(id==='jump'){
   if(a.air>0||a.jumpCd>0||q&&q.t<q.cancel)return false
   a.dy=8.73;a.jumpCd=.694;a.airHit=false;a.landing=0
   leap(this);a.act=null;a.rushLeft=0
   this.fire('jump',{a})
   return true
  }
  if(id===GRAB){
   if(q&&q.t<q.cancel)return false
   if(!seize(this,manual))return false
   breakFlight(a)
   a.rushLeft=0;return true
  }
  let normal=id<0
  const timed=timing&&timing===q&&!normal&&cancelWindow(q)
  // Leave the full launch window for a jump which may arrive a few frames
  // after a queued skill. A grounded chain can still earn the damage bonus.
  const early=timed&&a.loft?.move!==q
  if(q&&q.t<(normal?q.chain:early?Math.min(q.cancel,q.last+.038):q.cancel))return false
  if(normal&&a.volley){const next=airAttack(this);if(next!==null)return next}
  if(a.air>.074&&a.airHit&&normal)return false
  if(!normal){
   if(a.cd[id]>0||!p.skill[id]||p.mp<mpCost[id]||id===4&&p.focus<60)return false
   a.cd[id]=cdFor(p,id)*(manual?.92:1)
   p.mp-=mpCost[id]
   if(id===4)p.focus-=60
  }
  breakFlight(a)
  const air=a.air>.07
  let m=makeMove(p,id,a.chain>0?a.norm:0,air,!q&&a.run>.617&&a.walk>.41&&!air)
  if(timed)imprint(m,q)
  m.resounding=p.k===4&&id>=0&&a.notes===3
  if(id===2&&wears(p,1)){
   for(const h of m.hits){h.radius*=1.16;h.pull*=1.25}
   this.kindle(1)
  }
  const looking=c.mouse&&!c.move&&!this.lock
  const direction=dir??(c.move?c.dir:looking?c.yaw:a.yaw)
  const aimed=looking?direction:c.move&&meleeClass(p.k)?direction:c.move?c.dir:a.yaw
  const range=meleeClass(p.k)?(id===5?7.93:id===2?6.8:id===3?6.4:4.68):(id===2?14:13.18)
  let u=this.autoTarget(aimed,range,looking||meleeClass(p.k)&&c.move&&!this.lock)
  if(!u&&!looking&&!meleeClass(p.k))u=this.autoTarget(c.yaw,range)
  this.target=u;m.target=u;m.startYaw=a.yaw
  if(u){m.yaw=angle(a,u);this.combat=3.147;if(this.party)this.helpTime=4.161}
  else m.yaw=direction
  a.yaw=m.yaw
  let h=m.hits[0]
  const d=u?dist(a,u):h.reach
  m.dist=clamp(d,1.13,h.reach)
  if(u&&p.k===4)setLeverage(m,u,d)
  else if(u&&meleeClass(p.k))m.stride=clamp(d-(u.radius+(p.k===1?.61:.852)),0,m.stride+m.follow)
  if(meleeClass(p.k)&&h.shape==='area')m.dist=h.reach
  m.x=a.x+sin(m.yaw)*m.dist;m.z=a.z+cos(m.yaw)*m.dist
  if(m.self){m.dist=0;m.x=a.x;m.z=a.z}
  else if(!meleeClass(p.k)&&h.shape==='area'){
   const d=this.w.ray(a.x,a.y+a.air+1,a.z,m.x,this.w.field(m.x,m.z)+.92,m.z)
   if(d<1){
    m.dist=max(0,m.dist*d-.134)
    m.x=a.x+sin(m.yaw)*m.dist;m.z=a.z+cos(m.yaw)*m.dist
   }
  }
  if(air){
   a.airHit=true
   if(m.plunge){a.dy=min(a.dy,-10.8);a.asheFork=m.shockwave}
   else if(id===3||meleeClass(p.k)&&normal)a.dy=min(a.dy,-2.113)
   else a.dy=max(a.dy,1.3)
  }
  this.grace=0
  a.act=m;a.rushLeft=0;a.ready=1;a.inv=max(a.inv,m.inv);a.armor=m.armor>0
  a.chain=normal?m.end+.337:0;a.norm=normal?m.nextIdx:0
  if(manual)this.fire('manual',{a,m,manual})
  this.fire('start',{a,m})
  return true
 }
 updateHero(dt){
  let p=this.p,a=this.a,c=this.input
  reduce(this,dt,'grace','combat','comboTime','skillMessage','stagger','charmTime')
  reduce(p,dt,'lampCD')
  if(p.k===4||a.wardTime>0)ringOut(this,dt)
  reduce(a,dt,'hurt','gripCd','dashCd','jumpCd','dash','rushLeft','inv','healthCd','manaCd','slow','landing','flash','chain','blocked','charged')
  if(this.comboTime<=0&&this.combo)this.clearChain()
  for(let j=0;j<6;j++)a.cd[j]=max(0,a.cd[j]-dt)
  if(this.lock){
   this.lost=!this.w.sight(a,this.lock)?(this.lost||0)+dt:0
   if(this.lock.death||dist(this.lock,a)>20||this.lost>1.06){this.lock=null;this.lost=0}
  }
  if(this.target&&(this.target.death||dist(this.target,a)>19))this.target=null
  let used=false
  for(let j=0;j<this.queue.length;j++){
   let s=this.queue[j]
   if(s.link&&s.link!==a.act){this.queue.splice(j--,1);continue}
   if(!used&&this.act(s.id,s.dir,s.manual,true,s.timing)){
    used=true;this.queue.splice(j--,1)
   }else if((s.time-=dt)<=0){
    if(s.id===GRAB&&!a.act&&!a.hurt)this.hint('靠近敌人后再用「'+holds[p.k].name+'」')
    this.queue.splice(j--,1)
   }
  }
  if(!used&&c.hold&&!this.queue.some(q=>q.id>=0||q.id===GRAB))this.act(-1)
  a.armor=false
  const m=a.act
  if(m){
   m.t+=dt
   a.armor=m.armor>m.t
   if((m.chase||m.chainStorm)&&m.t<m.last&&(!m.target||m.target.death||m.target.retired)){
    m.target=this.target=this.autoTarget(m.yaw,m.chase?4.233:13.116)
   }
   if(!m.rush&&!m.grab&&m.target&&!m.target.death&&m.t<m.last){
    if(m.chase||!meleeClass(m.k)||m.i===1||m.i===0){
     a.yaw=m.yaw=turn(a.yaw,angle(a,m.target),min(1,dt*(!meleeClass(m.k)?27:16)))
    }
   }
   if(m.stride){
    const d=m.rush&&m.k===1?m.first*.934:m.i===1?m.first*1.04:m.i===3?m.first:m.first+.017
    let s=m.stride*strideMotion(m.t,d),ds=s-m.travel
    advance(this.w,a,a.yaw,ds);m.travel=s
   }
   if(m.chase&&m.t>=m.first&&m.t<m.last&&m.target&&!m.target.death){
    const follow=clamp(dist(a,m.target)-m.target.radius-.742,0,dt*6.43)
    a.x+=follow*sin(a.yaw);a.z+=follow*cos(a.yaw)
   }
   if(m.chainStorm&&m.target&&!m.target.death&&this.w.sight(a,m.target)){
    m.x=m.target.x;m.z=m.target.z
   }
   if(m.grab)carry(this,m)
   else if(m.self){m.x=a.x;m.z=a.z}
   else if(meleeClass(p.k)&&m.hits[0].shape==='area'){
    m.x=a.x+sin(a.yaw)*m.dist;m.z=a.z+cos(a.yaw)*m.dist
   }
   while(m.next<m.hits.length&&m.t>=m.hits[m.next].t){
    const h=m.hits[m.next++]
    this.strike(m,h)
    if(h.drop)release(m)
   }
   if(m.t>m.end){a.act=null;a.armor=false}
  }
  if(a.dash){
   let s=(1-(a.dash/dashSeconds)**2)*dashDistance
   advance(this.w,a,a.dashYaw,s-a.dashDist);a.dashDist=s
  }
  const sprint=c.sprint&&this.combat<.1
  const v=(m?m.slide:1)*(a.hurt>0||a.dash>0?0:1)*(a.slow>0?.592:1)
  const speed=(sprint?7.54:5.374)*(1+p.stat.speed*.01)*v*(this.match?.boost>0?1.368:1)
  let goal=c.move&&v>0
  a.walk=damp(a.walk,goal?clamp(v,.44,1):0,dt,goal?22:17)
  a.run=damp(a.run,sprint&&goal?1:0,dt,12)
  a.ready=damp(a.ready,this.combat>0||a.act||this.lock||a.hurt?1:0,dt,4.573)
  a.walkDir=turn(a.walkDir,c.dir||0,c.move?min(1,dt*21):0)
  let yaw=this.lock?angle(a,this.lock):c.dir
  if(!m&&!a.hurt&&!a.dash&&(goal||this.lock))a.yaw=turn(a.yaw,yaw,1-exp(-dt*19))
  if(goal){
   let dx=sin(c.dir)*speed*dt,dz=cos(c.dir)*speed*dt
   a.x+=dx;a.z+=dz
   let old=a.stride
   a.stride+=hypot(dx,dz)*(2.248-.42*a.run)
   if(!a.air&&floor(a.stride/PI)>floor(old/PI))this.fire('step',{a})
  }
  if(!a.hurt && !this.combat){
   p.hp=min(p.stat.hp,p.hp+dt*p.stat.hp*.013)
  }
  p.mp=min(p.stat.mp,p.mp+dt*p.stat.mp*(this.combat?.012:.039))
  drift(this,a,dt)
  if(a.air===0){a.airHit=false;a.volley=null}
  if(a.loft&&this.time>a.loft.until)a.loft=null
  this.w.push(a,.336,a.air);a.y=this.w.field(a.x,a.z)
 }

 strike(m,h){
  const chain=this.leader||this
  const party=chain.party
  const weight=this.leader?(this.local?.78:.38):party?.alive?(party.local?.855:.962):1
  const p=this.p,a=this.a,o=m.target,spot=h.shape==='area'?{x:m.x,z:m.z}:a
  const melee=meleeClass(p.k)||m.grab||h.close
  let targets=[]
  let impact=null
  const intersects=(u)=>{
   if((h.capture||h.knee)&&u!==o)return false
   let d=dist(spot,u)
   if(h.shape==='area')return d<=h.radius+u.radius
   if(d>h.reach+u.radius)return false
   const theta=abs(diff(m.yaw,angle(a,u)))
   return theta<h.arc+Math.asin(min(.87,u.radius/max(.211,d)))||d<.763
  }
  for(let u of this.units){
   if(u.death||u.retired||u.sparring&&u.inv>0||!intersects(u))continue
   if(abs(u.y-a.y)>4.327||melee&&u.air-a.air>3.2+(m.arc||0))continue
   if(!this.w.sight(a,u))continue
   targets.push(u)
  }
  if(!melee&&h.shape!=='area'){
   targets.sort((l,r)=>dist(a,l)-dist(a,r))
   impact=(targets.includes(o)&&!h.pierce?o:targets[0])||null
   if(!h.pierce&&impact){
    targets=[impact]
    if(h.splash)for(let u of this.units)if(u!==impact&&!u.death&&dist(impact,u)<=h.splash+u.radius&&this.w.sight(impact,u))targets.push(u)
   }
  }
  if(h.shape==='area'){
   impact={x:m.x,z:m.z,y:this.w.field(m.x,m.z),air:0}
  }
  if(p.k===2&&impact&&!melee&&h.shape==='cone'){
   h.aim={x:impact.x,y:impact.y+impact.air+min(1.62,impact.data.scale*.835),z:impact.z}
  }
  this.fire('swing',{a,m,h,targets,impact})
  for(let box of this.boxes)if(!box.open&&intersects(box)&&this.w.sight(a,box)){
   box.open=true;this.fire('break',{box})
  }
  if(!targets.length)return
  if(m.flight&&!h.echo)m.contact=m.t
  m.lastContact=h.t
  if(p.k===4)confirmedBell(this,m,h,targets[0])
  if(!h.echo&&a.charged>0&&wears(p,2)){
   a.charged=0;m.charged=true;this.kindle(2)
  }
  if(!m.hit&&m.i===5&&wears(p,7)){
   p.focus=min(100,p.focus+24);this.kindle(7)
  }
  let n=0,all=targets.slice()
  if(p.k===3&&p.job===1&&!h.capture){
   for(let u of this.units){
    if(u.death||targets.includes(u))continue
    if(targets.some(e=>dist(u,e)<4.59&&this.w.sight(e,u)))all.push(u)
   }
  }
  let loud=false
  for(let u of all){
   if(!u.hp)continue
   let extra=!targets.includes(u),boost=extra?.51:1
   if(!melee&&h.splash&&impact!==u)boost*=p.k===2?.53:.71
   const counter=u.act&&!u.act.done
   const back=abs(diff(u.yaw,angle(u,a)))>2.33
   const air=u.air>.178
   let crit=!!m.charged||Math.random()*100<p.stat.crit
   let gain=h.dmg*boost*(m.timed?1.16:1)
   if(m.i>=0)gain*=(1+.137*(p.skill[m.i]-1))*(p.job===2&&!meleeClass(p.k)?1.24:1)
   if(p.k===1&&p.job===1&&(chain.combo+1)%5===0)gain+=1.31
   if(crit)gain*=1.62
   if(counter)gain*=1.215
   if(back)gain*=1.194
   if((counter||back)&&wears(p,8)){
    gain*=1.2
    if(!m.undertow){m.undertow=true;this.kindle(8)}
   }
   if(air)gain*=1.098*(wears(p,0)?1.18:1)
   if(u.breakTime>0)gain*=1.25
   if(u.phaseHold>0)gain*=.154
   if(u.sparring&&u.armor)gain*=.48
   if(p.lv<u.lv-2)gain*=clamp(1-(u.lv-p.lv-2)*.11,.43,1)
   const dmg=max(1,round(p.stat.atk*gain*weight*rand(.933,1.081)))
   const heavy=!!h.heavy
   let armor=u.armor||u.phaseHold>0
   let smite=weight*(h.smite||1)*(heavy?1.64:.739)*(p.k===1?1.36:1)*(counter?1.18:1)
   if(h.capture&&!u.data.boss&&!u.sparring&&!u.dummy)smite=max(smite,u.maxPoise+.01)
   if(heavy&&p.job===2&&p.k===1)smite*=2
   if(p.k===4&&p.job===2)smite*=1.4
   if(heavy&&wears(p,4))smite*=1.25
   if(u.data.boss||u.elite)armor=!u.breakTime
   if(armor&&!u.phaseHold&&!u.breakTime){
    u.poise=max(0,u.poise-smite)
    if(u.poise<=0){
     if(u.act?.special&&!u.act.done){
      u.chargeNext=false
      this.fire('rupture',{u})
      u.breakTime=2.384
     }else u.breakTime=u.data.boss?1.716:1.301
     armor=u.armor=false
     u.act=null;u.cd=u.breakTime+.317
     if(wears(p,5)){
      for(let i=0;i<a.cd.length;i++)a.cd[i]=max(0,a.cd[i]-2)
      a.gripCd=max(0,a.gripCd-2)
      this.kindle(5)
     }
     this.fire('shatter',{u})
    }
   }
   u.hp=max(0,u.hp-dmg)
   u.flash=.105;u.lastHit=0;u.aggro=6.66
   if(!armor||u.hp===0){
    u.act=null
    u.hurt=h.echo?max(.12,u.hurt):heavy?.363:.263
    u.cd=max(u.cd,u.hurt+.061)
    if(h.freeze)u.frozen=max(u.frozen,h.freeze)
    let nv=u.data.boss?.47:u.elite?.69:1
    let dir=h.drop&&u===m.bound?a.yaw:h.shape==='area'?angle(spot,u):angle(a,u)
    if(h.pull&&!u.data.boss){
     dir=angle(u,spot);nv*=2.163
     const v=clamp(dist(u,spot)*3.423,0,h.pull)*nv
     u.vx=sin(dir)*v;u.vz=cos(dir)*v
    }else if(!h.echo){
     u.vx=sin(dir)*h.push*nv;u.vz=cos(dir)*h.push*nv
    }
    if(h.slam&&(!m.flight||air&&!u.data.boss)){u.dy=-15.54;u.bounce=true}
    else if(h.lift>0&&(!u.data.boss||u.breakTime>0)){
     let launch=h.lift*(u.data.boss?.414:u.elite?.806:u.data.form==='hermit'?.841:u.data.form==='ox'?.891:1)
     if(air&&launch<5)launch=min(launch,2.77)
     u.dy=air?clamp(max(launch,u.dy*.68),1,6.8):launch
     u.bounce=h.lift>8
    }else if(air&&!h.echo)u.dy=max(.94,u.dy*.44)
    if(air&&u.air>2.291)u.dy=min(u.dy,1.689)
    if(u.hp<=0){
     u.death=.001;u.frozen=0;u.breakTime=0;u.armor=false
     u.dy=max(2.486,u.dy*.49);u.vx+=sin(dir)*1.633;u.vz+=cos(dir)*1.633
    }
   }
   if(m.i===0||m.i===2)offerFlight(this,u,m,h)
   if(m.flight)confirmFlight(this,u,m,h,air,armor)
   if(p.job===2&&p.k===0)p.hp=min(p.stat.hp,p.hp+max(.4,dmg*.042))
   if(p.job===2&&p.k===3)p.mp=min(p.stat.mp,p.mp+1.836)
   m.hit=true;m.count++
   confirmCancel(this,m,h)
   if(m.i<4&&!m.ring)p.focus=clamp(p.focus+(n?.92:p.k===1?4.26:3.77)+(counter?1.41:0),0,100)
   if(m.i===-1)p.mp=min(p.stat.mp,p.mp+(n?.21:.924))
   chain.combo++;chain.total++;chain.damage+=dmg;chain.comboTime=2.349;this.combat=chain.combat=3.717
   if(this.party)this.helpTime=4.161
   if(chain.combo%20===0&&wears(p,6)){
    p.mp=min(p.stat.mp,p.mp+p.stat.mp*.05)
    p.focus=min(100,p.focus+5)
    this.kindle(6)
   }
   if(!m.ring)chain.chainSkills.add(m.i)
   chain.style+=1+(air?.89:0)+(back?.7:0)+(crit?.36:0)+(counter?1.17:0)+(m.i>=0?.421:0)
   chain.p.peak=max(chain.p.peak,chain.combo)
   this.fire('hit',{u,a,m,h,dmg,crit,counter,air,back,armor,extra,heavy,n,combo:chain.combo})
   if(h.capture&&u.hp)catchTarget(this,m,u)
   if(!u.hp)this.fire('kill',{u,a,m,h})
   loud||=crit
   n++
  }
  if(n>0&&!h.echo){
   chain.stop=max(chain.stop,clamp((h.heavy?.072:.037)+(m.timed?.012:0)+(h.drawSword?.018:m.fiveFold&&h.heavy?.012:0)+(p.k===4?(h.heavy?.019:.006):0)+(loud?.012:0)+(n>2?.008:0)-(p.k===2?.013:0)-(m.i>3&&!h.heavy?.017:0),.011,.112)*(this.leader?(this.local?.68:.247):1))
   this.fire('impact',{a,h,m,n,crit:loud,impact:impact||targets[0]})
  }
 }
 take(e){
  const a=this.a,p=this.p,u=e.source,lv=u.lv
  if(p.hp<=0)return
  if(a.inv>0){
   if(a.dash&&a.blocked<=0){
    this.fire('evade',{a,u});p.focus=min(100,p.focus+9)
    if(wears(p,2))a.charged=4
    a.blocked=.49;a.dashCd=min(a.dashCd,.49)
   }
   return
  }
  let d=(14.7+lv*3.884)*e.dmg*(u.data?.boss?1.355:u.elite?1.269:1)*(u.atkMod||1)
  const pierce=u.data?.boss?clamp((lv-6)*.034,0,.46):0
  d*=clamp(82/(82+p.stat.def*1.37*(1-pierce)),.32,1)
  if(u.phase)d*=1.13
  if(a.armor)d*=.62
  let damage=max(1,round(d*rand(.918,1.084)))
  if(a.ward>0)damage=shelter(this,damage)
  if(damage<=0){a.inv=.233;this.combat=4.136;return}
  p.hp=max(0,p.hp-damage)
  this.combat=4.136
  a.flash=.164;a.inv=.369
  if(!this.leader)this.stop=max(this.stop,.053)
  if(!a.armor){
   let yaw=e.drive?e.yaw:angle(e.swell?e:u,a)
   breakFlight(a)
   a.act=null;a.rushLeft=0;a.asheFork=null;a.hurt=clamp(.171+e.dmg*.048,.168,.318);a.chain=0
   a.vx=sin(yaw)*e.push;a.vz=cos(yaw)*e.push
   if(e.dy)a.dy=e.dy
   if(e.slow)a.slow=e.slow
   this.clearChain()
  }
  this.fire('hurt',{a,u,e,damage})
  if(p.hp>0&&p.hp<p.stat.hp*.35&&!p.lampCD&&wears(p,3)){
   const value=round(p.stat.hp*.15)
   p.hp+=value;p.lampCD=45
   this.kindle(3)
   this.fire('mend',{a,value})
  }
  if(!p.hp){
   a.act=null;a.asheFork=null;a.death=.01
   this.fire('down',{a,e})
  }
 }
 step(dt,c=zero){
  this.input=c
  if(this.stop>0){
   this.stop=max(0,this.stop-dt)
   return 0
  }
  const a=this.a,p=this.p
  if(p.hp<=0){
   a.death+=dt;drift(this,a,dt)
   return dt
  }
  this.time+=dt
  this.updateHero(dt)
  const guest=this.party
  if(guest){
   this.helpTime=max(0,(this.helpTime||0)-dt)
   guest.tick(dt)
  }
  this.engaged=0
  let nearby=[]
  for(let u of this.units){
   if(u.retired)continue
   if(!u.death&&heldBy(this,u)){
    reduce(u,dt,'flash','cd','hurt','breakTime')
    u.lastHit+=dt
    continue
   }
   if(u.tipped||u.rolled||u.fold){
    const restore=exp(-dt*10.61)
    u.tipped=(u.tipped||0)*restore;u.rolled=(u.rolled||0)*restore;u.fold=(u.fold||0)*restore
    if(abs(u.tipped)+abs(u.rolled)+abs(u.fold)<.002)u.tipped=u.rolled=u.fold=0
   }
   if(u.act)this.engaged++
   if(u.death){
    u.death+=dt;u.flash=max(0,u.flash-dt)
    if(u.death>1.23){u.retired=true;continue}
    drift(this,u,dt)
    u.y=this.w.field(u.x,u.z)
   }else if(u.arena||u.aggro||dist(u,a)<36){
    if(u.breakTime>0&&u.breakTime<=dt)u.poise=u.maxPoise
    if(u.phaseHold>0&&u.phaseHold<=dt)u.armor=false
    reduce(u,dt,'cd','hurt','flash','breakTime','phaseHold','frozen')
    u.lastHit+=dt
    if(u.sparring)this.match.duel.move(dt)
    else if(!u.display)ai(this,u,dt)
    if(!u.act?.jump)drift(this,u,dt)
    if(u.aggro&&dist(u,a)<10)this.combat=max(1.437,this.combat)
    if(u.air<.08&&!u.hurt)u.juggle=0
    separate(u,a,min(1,dt*16),u.data.boss?.21:u.armor?.44:.933)
    if(guest?.alive)separate(u,guest.a,min(1,dt*16),u.data.boss?.21:u.armor?.44:.923)
    for(let v of nearby)separate(u,v,min(1,dt*8.71))
    nearby.push(u)
   }
  }
  for(let u of nearby){
   this.w.push(u,u.radius*.737,u.air)
   u.y=this.w.field(u.x,u.z)
  }
  this.w.push(a,.336,a.air);a.y=this.w.field(a.x,a.z)
  if(guest?.alive){
   const g=guest.a
   separate(g,a,min(1,dt*11.98),1)
   this.w.push(g,.336,g.air);g.y=this.w.field(g.x,g.z)
  }
  if(this.units.some(u=>u.retired))this.units=this.units.filter(u=>!u.retired)
  dangers(this,dt)
  return dt
 }
}


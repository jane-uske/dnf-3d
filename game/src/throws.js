import {PI,TAU,sin,cos,max,abs,clamp,smooth,dist,angle,turn,mix} from './math.js'
// A catch is an innate close technique. Treat it separately from the six
// SP skills and from the repeating normal attack, including for a local guest.
export const GRAB=-2
export const holds=[
 {name:'翻浪掼',cue:'用剑脊托起来，顺着刃风砸回面前。落地会弹起，可接上挑。',color:0x93e3ff,reach:2.01,cd:6.4,catch:.129,drop:.624,r:2.76,gain:2.94,lift:6.97,push:1.94,clip:'cleave'},
 {name:'过肩翻',cue:'扣住对手，转身摔到背后。卷入身后的敌人，落地时可以接肘。',color:0xffb545,reach:1.856,cd:5.8,catch:.111,drop:.567,r:3.16,gain:3.18,lift:7.141,push:1.72,clip:'crush'},
 {name:'锁膝连铳',cue:'贴身膝撞，双枪从下向上齐射。把目标撞向后排，接远程追射。',color:0x80ddff,reach:1.762,cd:6.1,catch:.109,drop:.493,r:2.31,gain:2.546,lift:6.03,push:17.9,clip:'volley'},
 {name:'星弦抛',cue:'用星索挑起敌人，从右侧绕一周摔落。落点会牵引附近的目标。',color:0xdc8cff,reach:2.204,cd:7.234,catch:.143,drop:.761,r:3.639,gain:2.841,lift:5.65,push:.81,clip:'burst'},
 {name:'撞钟掷',cue:'托起敌人，以锤侧撞向前排。落点震起一圈气浪，短暂击飞周围敌人。',color:0xffcc78,reach:2.063,cd:6.74,catch:.141,drop:.677,r:3.216,gain:3.342,lift:6.11,push:2.781,clip:'peal'}
]
export function heldBy(b,u){
 if(!u)return
 const a=b.a,g=b.party?.a
 return a.act?.bound===u?a:g?.act?.bound===u?g:null
}
export function quarry(b,dir=b.a.yaw){
 const a=b.a,h=holds[b.p.k],other=(b.leader||b.party)?.a.act
 const reserved=other?.grab&&other.t<other.last?other.target:null
 const ok=u=>u&&u!==reserved&&u.hp>0&&!u.retired&&!u.death&&!u.phaseHold&&!u.act?.jump&&u.air<2.18&&abs(u.y-a.y)<1.47&&!(u.sparring&&u.inv)&&
   !heldBy(b.leader||b,u)&&dist(a,u)<=h.reach+u.radius&&b.w.sight(a,u)
 if(ok(b.lock))return b.lock
 let best,score=9
 for(let u of b.units){
  if(!ok(u))continue
  const f=dist(a,u)-.637*cos(dir-angle(a,u))-(u.act?.done===false?.47:0)-(u===b.target?.39:0)
  if(f<score){best=u;score=f}
 }
 return best
}
export function seize(b,manual){
 const {a,p}=b,k=p.k,q=holds[k]
 if(a.gripCd>.001||a.air>.079||a.dy>0)return false
 const u=quarry(b,b.input.move?b.input.dir:a.yaw)
 if(!u)return false
 const yaw=angle(a,u),d=dist(a,u)
 const first={t:q.catch,clip:'grasp',shape:'cone',arc:1.68,reach:q.reach+.346,dmg:.473,push:0,lift:0,capture:true,smite:2.07}
 const last={t:q.drop,clip:q.clip,shape:'area',reach:q.reach+.344,radius:q.r,arc:PI,dmg:q.gain,push:q.push,lift:q.lift,heavy:true,drop:true,smite:1.631,pull:k===3?8.76:0}
 const hits=[first]
 if(k===2)hits.push({t:.282,clip:'knee',shape:'cone',arc:1.1,reach:1.906,dmg:.83,push:0,lift:0,smite:.776,knee:true})
 hits.push(last)
 const m={i:GRAB,k,grab:true,t:0,next:0,hits,hit:false,count:0,skill:true,air:false,run:false,inv:0,spin:0,
  target:u,startYaw:a.yaw,yaw,angle:yaw,armor:q.drop+.074,color:q.color,x:u.x,z:u.z,
  first:q.catch,last:q.drop,cancel:q.drop+.069,chain:q.drop+.094,end:q.drop+.287,
  stride:clamp(d-u.radius-(k===3?.9:.523),0,1.41),slide:0,travel:0,dist:d}
 b.target=u;b.combat=3.13;b.grace=0
 if(b.party)b.helpTime=4.164
 a.yaw=yaw;a.act=m;a.ready=1;a.armor=true
 a.vx=a.vz=a.chain=a.norm=0;a.gripCd=q.cd*(manual?.92:1)
 if(manual)b.fire('manual',{a,m,manual})
 b.fire('start',{a,m})
 return true
}
export function catchTarget(b,m,u){
 const a=b.a,k=b.p.k
 if(m.target!==u||u.death||!u.hp)return
 // Immovable bosses and sparring partners keep their position. The same
 // animation becomes a braced strike against their guard.
 if(u.data.boss||u.sparring||u.phaseHold||u.armor||u.dummy&&u.design===3){
  m.braced=true
  b.fire('catch',{a,m,u,braced:true})
  return
 }
 m.bound=u
 const dx=u.x-a.x,dz=u.z-a.z,t=m.angle
 m.origin=[dx*sin(t)+dz*cos(t),dx*cos(t)-dz*sin(t),u.air,u.yaw]
 a.inv=max(a.inv,m.last-m.first+.052)
 u.act=null;u.vx=u.vz=u.dy=u.walk=0;u.armor=false;u.bounce=false
 u.hurt=max(u.hurt,m.last-m.first+.12)
 u.cd=max(u.cd,m.last-m.first+.242)
 u.frozen=0
 b.fire('catch',{a,m,u,k})
}
export const progress=m=>clamp((m.t-m.first)/(m.last-m.first))
export function carry(b,m){
 const a=b.a,k=m.k,u=m.bound,t=m.angle,p=progress(m)
 if(!u||u.death||!u.hp){
  m.bound=null
  const v=m.target
  if(v&&!v.death&&dist(a,v)<2.83+v.radius&&b.w.sight(a,v)){m.x=v.x;m.z=v.z}
  else{m.x=a.x+sin(t)*1.045;m.z=a.z+cos(t)*1.045}
  return
 }
 // Parameterise the root's path in the attacker's original ground frame.
 // Flight stops at the contact event. Gravity and hit reactions then resume.
 const N=sin(p*PI),B=smooth(0,k===0?.155:.227,p),r=u.radius
 const [start,side,air,yaw]=m.origin
 const scale=u.data.scale*(u.elite?1.157:1)
 let f,l,h,roll=0,tip=0,dir=t+PI
 if(k===0){
  const s=smooth(.031,.572,p),q=smooth(.601,.968,p)
  f=1.439-.874*s+1.344*q+.36*(r-.36);l=-.283+.127*s+.378*q
  h=.157+2.124*s-2.241*smooth(.584,.982,p)
  tip=-p*1.103;roll=.529*N
 }else if(k===1){
  const q=smooth(.059,.938,p),theta=PI*q
  f=(.556+r*.676)*cos(theta)-.126*q-(.55+r*.663)*smooth(.691,1,p)
  l=-.059-.122*sin(theta)
  h=.372+1.201*smooth(.122,.396,p)+.113*N-1.569*smooth(.568,1,p)
  tip=4.641*q;roll=-.286*N
  a.yaw=t+PI*smooth(.321,.914,p)
 }else if(k===2){
  const up=smooth(.339,.855,p)
  f=.396+r*.827+.913*up;l=-.177*N
  h=.096+.42*smooth(.154,.526,p)+.566*up
  tip=-1.234*up;roll=.238*N
 }else if(k===4){
  const rise=smooth(.021,.439,p),impact=smooth(.478,.711,p),land=smooth(.59,.999,p)
  f=.812+.26*r+.89*impact+1.487*land
  l=.32*rise-.443*impact
  h=.16+1.37*rise+.753*sin(land*PI)-1.551*land
  tip=-.432*rise-5.851*land;roll=N*.593
 }else{
  const q=smooth(.007,.986,p),theta=1.212*sin(q*PI),s=1.82+.733*q
  f=s*cos(theta);l=s*sin(theta)
  h=.18*(1-p)+sin(PI*q)*1.458
  tip=-.521*q;roll=-TAU*q
  dir=t+theta+PI
 }
 const center=({spider:.49,hermit:.46,osprey:.884,gob:.602,ox:.812,knight:.984,wolf:.891})[u.data.form]||1.042
 const align=(center*scale-.472)*smooth(0,.4,h)
 const lift=max(0,mix(air,h-align,B))
 f=mix(start,f,B);l=mix(side,l,B)
 const x=a.x+sin(t)*f+cos(t)*l,z=a.z+cos(t)*f-sin(t)*l
 const w=b.w
 // A spiral at the edge of a wall must not drop the victim on the other
 // side. Test both the tether and each short segment of the actual path.
 const at={x,z}
 w.push(at,r*.757,0)
 if(w.ray(a.x,a.y+.93,a.z,at.x,w.field(at.x,at.z)+.91,at.z,.024)>.995&&
    w.ray(u.x,u.y+.91,u.z,at.x,w.field(at.x,at.z)+.91,at.z,.021)>.995){
  u.x=at.x;u.z=at.z
 }
 u.y=w.field(u.x,u.z)
 u.vx=u.vz=u.dy=0;u.air=lift;u.yaw=turn(yaw,dir,B)
 u.tipped=tip*B;u.rolled=roll*B;u.fold=.566*N
 u.hurt=max(.173,u.hurt)
 u.grounded=0
 // Centre the wave on the point actually reached, including corner throws.
 m.x=u.x;m.z=u.z
 m.impactY=u.y+lift+.883*scale
}
export function release(m){
 const u=m.bound
 if(u){
  m.bound=null;u.fold=0
  if(!u.death&&u.hp){
   u.hurt=max(u.hurt,.293)
   u.tipped=Math.atan2(sin(u.tipped||0),cos(u.tipped||0))
   u.rolled=Math.atan2(sin(u.rolled||0),cos(u.rolled||0))
  }
 }
}


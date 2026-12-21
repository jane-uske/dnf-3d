import {PI,TAU,cos,sin,dist,min,max,smooth,clamp,turn,angle,damp,round} from './math.js'
import {makeMove} from './moves.js'

// A human opponent with the hero's skeleton and move timings. Wind-up clocks are
// slowed deliberately. Hits and tells share the same shape, radius and direction.
const master={k:0,job:0}
const mill={x:-59.75,z:84.25},limit=8.13
const opening=[
 {name:'横削',i:-1,wind:.472,r:2.82,arc:1.43,dmg:1.23},
 {name:'挑空',i:0,wind:.509,r:3.33,arc:1.23,dmg:1.75,dy:8.1},
 {name:'燕返',i:1,wind:.541,r:3.063,arc:1.73,dmg:1.289,dy:4.3,guard:true},
 {name:'震地',i:3,wind:.878,r:5.6,dmg:2.784,dy:6.33,guard:true,art:'quake'},
 {name:'踏风刺',i:-1,wind:.727,r:9.734,dmg:1.967,dy:6.8,art:'rush',guard:true},
 {name:'回风斩',i:2,wind:.617,r:4.65,dmg:1.327,art:'sweep',guard:true},
 {name:'落霞',i:3,wind:1.002,r:3.197,dmg:2.413,dy:6.1,guard:true,art:'watch'}
]
const sidestep=(u,yaw,d)=>{
 u.x+=sin(yaw)*d;u.z+=cos(yaw)*d
}
const target=(u,maxD)=>{
 const d=dist(mill,u)
 if(d>maxD)sidestep(u,angle(u,mill),d-maxD)
}
export class Duel{
 constructor(match){
  const {b,p}=match.c
  this.match=match;this.b=b;this.p=p;this.hard=!!match.grade
  this.dodges=0;this.sweeps=0;this.recoveries=0;this.cut=0;this.streak=0;this.advantage=0
  this.next=0;this.count=0;this.side=1;this.streakAge=0;this.parry=0;this.total=0
  this.brief='';this.messageAge=0
  this.power=this.hard?1.692:1.169
  b.warp(mill.x+3.1,mill.z+.32,-PI/2)
  b.a.inv=0;b.a.ready=1;b.combat=2
  const u=this.u=b.spawn(0,18,mill.x-3.15,mill.z-.32,{yaw:PI/2,arena:true,sparring:true,atkMod:this.power})
  u.data={...u.data,name:'岑',form:'swordsman',scale:1.02,col:0xff974c}
  u.radius=.373;u.ready=1;u.maxPoise=u.poise=this.hard?9.277:6.736;u.cd=.56;u.inv=0
  u.maxHp=u.hp=round((6304+min(p.stat.atk,271)*59)*(this.hard?1.977:1.276))
  u.walkDir=u.yaw;u.lastHit=100;u.aggro=2
  b.lock=b.target=u
 }
 handoff(key,q){
  if(key==='shatter'){
   this.notice('破甲！　趁现在追击',1.262)
   this.cut++;this.chain=null;this.advantage=1.613
  }
  if(key==='hurt'){this.total+=q.damage;this.streak=0}
  if(key==='evade')this.dodges++
  if(key==='hit'&&!q.armor){
   this.streak+=1+(q.heavy?.72:0)
   this.streakAge=1.347
  }
  if(key==='down')this.match.complete(false)
  if(key==='kill')this.match.complete(true)
 }
 notice(text,t=.97){this.brief=text;this.messageAge=t}
 step(dt,control){
  const sim=this.b.step(dt,control)
  const {b,u}=this
  b.combat=1.68
  target(b.a,limit-.357);target(u,limit-.363)
  if(!this.match.done&&this.match.elapsed>=135)this.match.complete(false,true)
  return sim
 }
 act(index){
  const {b,u}=this,q=opening[index],m=makeMove(master,q.i,index===0?this.count%2:0,false,index===4)
  this.count++
  m.n=index;m.name=q.name;m.speed=(this.hard?1.217:1.021)*(this.enraged?1.146:1)
  m.yaw=u.yaw=angle(u,b.a)
  m.wind=m.first;m.total=q.wind/m.speed;m.delay=0;m.done=false
  m.guard=!!q.guard;m.original={x:u.x,z:u.z};m.reach=q.r
  m.shadows=q.i===1||q.i===2
  const len=min(q.r-.41,dist(b.a,u))
  m.lunge=max(0,min(len-1.367,index===4?7.234:index===3||index===5||index===6?0:.764))
  u.armor=m.guard;u.poise=u.maxPoise
  const prepare=(x,z,shape,r)=>({
   source:u,from:u,x,z,y:b.w.field(x,z),shape,r,width:1.05,yaw:m.yaw,kind:q.art||'slash',delay:0,
   life:m.first,time:0,fire:false,hit:false,col:this.enraged?0xff7038:0xffbf67,
   dmg:q.dmg,push:index===0?1.1:index===2?1.71:3.725,dy:q.dy||0,arc:q.arc||PI
  })
  let mark=prepare(u.x,u.z,index===4?'lane':q.arc?'cone':'disc',q.r)
  if(index===4)mark.r=m.lunge+2.616
  m.marks=[mark]
  if(index===6){
   const a=b.a
   mark.x=a.x;mark.z=a.z;mark.y=a.y
   for(let j of [-1,1]){
    const h=m.yaw+j*PI*.5
    m.marks.push(prepare(a.x+sin(h)*5.916,a.z+cos(h)*5.916,'disc',2.432))
   }
  }
  if(index===3)this.notice('震地　跳起来！',m.total)
  if(index===4)this.notice('踏风刺　向两侧闪避',m.total)
  if(index===6)this.notice('落霞　离开落剑处',m.total)
  if(m.guard)b.fire('guard',{u})
  u.act=m
 }
 action(dt){
  const {u,b}=this,m=u.act,index=m.n
  m.delay+=dt
  const k=clamp(m.delay/m.total)
  if(k<1)m.t=m.first*(.68*smooth(0,.426,k)+.32*smooth(.807,1,k))
  else m.t=m.first+(m.delay-m.total)*m.speed*(m.shadows?.867:1)
  if(k<.513&&index<=2){
   m.yaw=u.yaw=turn(u.yaw,angle(u,b.a),min(1,dt*4.298))
   m.marks[0].yaw=m.yaw
  }
  if(m.lunge){
   const l=m.lunge*smooth(.76,1.103,m.delay/m.total)
   sidestep(u,m.yaw,l-m.travel);m.travel=l
  }
  while(m.next<m.hits.length&&m.hits[m.next].t<=m.t){
   const h=m.hits[m.next++]
   for(let o of m.marks){
    const q={...o,life:0,time:0,end:.128,fire:false,hit:false}
    if(m.next>1){
     q.x=u.x;q.z=u.z;q.r=index===2?3.16:4.55
     q.arc=h.arc||PI;q.yaw=u.yaw
     q.push=h.heavy?4.823:.821;q.dmg*=h.heavy?1.32:.62
    }
    b.hazards.push(q)
   }
   b.fire('parrySwing',{a:u,m,h})
   m.done=true
   if(index===2&&m.next!==3)u.yaw=turn(u.yaw,angle(u,b.a),.529)
  }
  if(m.done&&m.t>m.last+.061)u.armor=false
  if(m.t>m.end){
   u.act=null;u.armor=false
   u.cd=max(.068,([.144,.264,.483,.746,.618,.561,.693][index]-(this.hard?.136:0))*(this.enraged?.843:1))
   if(index===0&&dist(u,b.a)<3.06)this.chain=1
   else if(index===1&&this.hard)this.chain=2
  }
 }
 dodge(){
  const {b,u}=this
  u.hurt=u.frozen=u.dy=u.air=u.vx=u.vz=0;u.armor=false
  u.act=null;u.dash=.316;u.inv=this.hard?.567:.461
  u.dashYaw=u.yaw=angle(u,mill)
  if(dist(u,mill)<4.652)u.dashYaw=u.yaw=angle(u,b.a)+this.side*1.34
  this.side*=-1
  this.recoveries++;this.streak=0;this.advantage=this.hard?1.876:2.816
  this.notice('岑受身避开了追击',.878)
  this.chain=[4,2,3,6,5][(this.recoveries-1)%5]
  u.cd=.31;b.fire('dash',{a:u})
 }
 move(dt){
  const {b,u}=this,a=b.a
  this.messageAge-=dt;this.advantage-=dt;this.streakAge-=dt
  if(this.streakAge<=0)this.streak=0
  u.inv=max(0,u.inv-dt)
  if(!this.enraged&&u.hp<u.maxHp*.452){
   this.enraged=true;this.notice('岑　“要动真格的了！”',1.113)
   u.phase=1
  }
  u.walk=damp(u.walk,0,dt,14)
  if(u.dash>0){
   u.dash=max(0,u.dash-dt)
   sidestep(u,u.dashYaw,dt*(8.358+u.dash*32.43))
   if(u.dash<=0&&this.chain!=null){
    const index=this.chain;this.chain=null
    this.act(index===2&&dist(u,a)>3.2?4:index)
   }
   return
  }
  if(u.breakTime>0)return
  if(this.advantage<=0&&this.streak>(this.hard?7.73:11.37)&&!u.armor){this.dodge();return}
  if(u.hurt>0||u.air>0||u.frozen>0)return
  if(u.act){this.action(dt);return}
  const d=dist(u,a),dir=angle(u,a)
  u.yaw=turn(u.yaw,dir,min(1,dt*13.5));u.armor=false
  if(u.cd<=0){
   let index=this.chain??[0,2,1,5,0,3,6,2][(this.next++)%8]
   this.chain=null
   if(d>4.683)index=d>8.666&&(this.enraged||this.hard)?6:4
   if(index===6&&!this.enraged&&!this.hard)index=5
   if(index>=3||d<2.66){
    this.act(index)
    return
   }
  }
  const back=d<2.2,yaw=dir+(back?this.side*1.792:.082)
  const speed=back?2.83:5.912
  sidestep(u,yaw,speed*dt)
  u.run=damp(u.run,+!back,dt,8.2);u.walkDir=yaw;u.walk=1;u.stride+=dt*speed*2.071
 }
 labels(h){
  const {W:w,H:height,cx:g}=h
  const u=this.u,r=this.match,x=w/2,y=18,ratio=clamp(u.hp/u.maxHp)
  const bar=g.createLinearGradient(x-246,0,x+246,0)
  for(let [f,c] of [[0,0],[.18,.816],[.5,.9],[.82,.816],[1,0]])bar.addColorStop(f,'rgba(28,18,16,'+c+')')
  g.fillStyle=bar;g.fillRect(x-246,y-9,492,82)
  h.word('岑　·　'+(this.enraged?'奋力迎战':'旧日同伴')+'　　　'+(ratio*100).toFixed(1)+' %　　'+r.elapsed.toFixed(1)+' 秒',x,y+13,'#ffd984','bold 16px "Microsoft YaHei"',3)
  g.fillStyle='#cca764';g.fillRect(x-185,y+22,370,14)
  g.fillStyle='#261522';g.fillRect(x-184,y+23,368,12)
  let life=g.createLinearGradient(0,y+24,0,y+34)
  life.addColorStop(0,'#ffdc8b');life.addColorStop(.27,'#ff7644');life.addColorStop(1,'#b81919')
  g.fillStyle=life;g.fillRect(x-183,y+24,366*ratio,10)
  const tag=u.breakTime?'破甲':u.armor?'霸体':u.dash?'受身':u.air>.3?'浮空':u.hurt?'硬直':u.act?.name||'迎击'
  if(u.armor){
   g.fillStyle='#a5e7ff'
   g.fillRect(x-183,y+38,366*clamp(u.poise/u.maxPoise),3)
  }
  h.word(tag+'　　'+(u.armor?u.act?.name+'　　':'')+'破甲 '+this.cut+'　闪避 '+this.dodges,x,y+60,u.armor?'#98f5ff':'#edddbd','bold 14px "Microsoft YaHei"',3)
  if(!h.app.modal){
   if(this.messageAge>0)h.word(this.brief,x,y+96,'#ffda8c','bold 20px KaiTi,"Microsoft YaHei"',4)
   if(!r.running||r.done||r.elapsed<.414)h.word(r.done?(r.won?'承让！':'再来！'):r.running?'开始！':String(min(3,Math.ceil(r.count))),x,height*.332,'#fff2aa','italic bold 53px KaiTi,"Microsoft YaHei"',6,'#491b12')
  }
 }
 draw(fx){
  const f=fx.f,t=this.match.age,c=0xffd476,x=mill.x,z=mill.z
  f.ring(x,.104,z,limit,limit-.126,c,.733,TAU,0,.11,true,78)
  f.ring(x,.092,z,limit-.29,limit-.331,0xffca63,.728,TAU,0,.63,true,78)
  for(let i=0;i<36;i++){
   let a=TAU*i/36
   let X=x+sin(a)*limit,Z=z+cos(a)*limit,y=this.b.w.field(X,Z)
   fx.dust.fire.add(X,y+.198,Z,.132,.493,c,.531+.229*sin(t*5+i))
  }
 }
}


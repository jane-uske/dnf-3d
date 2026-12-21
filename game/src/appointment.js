import {PI,TAU,sin,cos,clamp,min,max,round,V,dist,angle,turn,mix,damp} from './math.js'
import {Battle} from './battle.js'
import {keepsake} from './book.js'
import {Duel} from './spar.js'
import {story} from './story.js'

// Sparring and running use the live 3D world, with an isolated actor set. Leaving
// the window resumes at the fountain with the exact resources we started with.
const treeRoad=[[-28.5,109.14],[-38.5,109.25],[-49.3,109.25],[-54,101],[-60,94],
 [-65,86],[-60,77],[-52,76],[-47.32,69],[-48,61],[-48,51]]
const descriptions=['老榆树','驿路','林间弯道','蒲公英坡','风车前','小麦田','磨坊小径','石灯','桥南','清浅河','西桥尽头']
export const course=treeRoad.map(([x,z],i)=>({x,z,name:descriptions[i],id:i,type:'hoop',spring:[3,7].includes(i)}))
for(let i=1;i<course.length;i++){
 const q=course[i]
 q.span=dist(course[i-1],q);q.phi=angle(course[i-1],q)
}
const span=course.reduce((v,q)=>v+(q.span||0),0)
export const sprintClock=t=>t?Number(t).toFixed(2)+' 秒':'—'
export const statsOf=p=>p.after||{races:0,wins:0,fast:0,bouts:0,duels:0,swift:0,medals:0}
const white=0xfff1a7
const ready=0xffbf36
const spring=0x65e4ff
const last=course.length-1
const posOnTrack=(i,f)=>{
 let a=course[i-1],b=course[i]
 return {x:mix(a.x,b.x,f),z:mix(a.z,b.z,f)}
}
export function visit(c,kind,grade=0){
 if(!['race','duel'].includes(kind)||c.run||c.match||c.p.main<story.length||!c.p.job||c.battle)return
 c.gather(true)
 c.save()
 return new Appointment(c,kind,grade)
}
class Appointment{
 constructor(c,kind,grade){
  this.c=c;this.kind=kind;this.grade=grade
  this.actual=c.p;this.previous=c.b;this.anchor=c.auto
  this.age=0;this.count=3.04;this.running=false;this.done=false;this.delay=0;this.message='';this.remaining=0
  this.elapsed=0;this.isRace=kind==='race'
  const p=c.p={...c.p,hp:c.p.stat.hp,mp:c.p.stat.mp,focus:0,lampCD:0,clock:this.isRace?9.43:17.431}
  const b=c.b=new Battle(p,c.world,(key,q)=>this.action(key,q))
  b.match=c.match=this;c.nearby=c.auto=null
  p.peak=0
  if(this.isRace)this.prepareRace()
  else this.duel=new Duel(this)
  c.emit('meet',{start:true,race:this.isRace})
 }
 prepareRace(){
  const {b}=this.c
  let start=course[0],phi=course[1].phi
  b.warp(start.x,start.z-.734,phi)
  this.runner={x:start.x,z:start.z+.852,yaw:phi,walkDir:phi,stride:0,walk:0,run:0,air:0}
  this.runner.y=b.w.field(this.runner.x,this.runner.z)
  this.index=1;this.pass=0;this.rival=0;this.rivalGate=1;this.rivalDist=0
  this.boost=0;this.leaps=0;this.rivalTime=span/(this.grade?9.764:7.46)
 }
 get pin(){return this.isRace&&!this.done?course[this.index]:null}
 get route(){return this.pin?[this.pin]:[]}
 get hint(){
  if(this.isRace)return this.index+' / '+last+'　'+(this.pin?.spring?'跃过蓝环':'穿过光环')
  return this.grade?'全力一战':'练习赛'
 }
 action(key,q){
  this.duel?.handoff(key,q)
  if(key==='down'||key==='kill')return
  this.c.emit('combat',{key,q})
 }
 say(text){
  this.message=text;this.remaining=1.21
 }
 tick(dt,control){
  const {c}=this,{b,a}=c
  this.age+=dt;this.remaining-=dt
  this.actual.played+=dt
  if(this.done){
   this.delay-=dt
   if(this.runner){this.runner.walk=damp(this.runner.walk,0,dt,9);this.runner.air=damp(this.runner.air,0,dt,12)}
   if(this.delay<=0&&!this.shown){this.shown=true;c.show('matchResult')}
   return dt
  }
  if(!this.running){
   const prev=Math.ceil(this.count)
   this.count-=dt
   if(this.count<=0){
    this.running=true;c.sound('accept')
   }else{
    if(Math.ceil(this.count)<prev)c.sound('select')
    b.cancel()
    return dt
   }
  }
  this.elapsed+=dt
  if(this.isRace){
   this.boost=max(0,this.boost-dt)
   const f=b.step(dt,{...control,hold:false})
   this.runRival(dt)
   const q=this.pin,d=dist(a,q)
   const margin=this.index===last?1.06:2.05
   if(d<=margin){
    if(q.spring&&a.air>.16){
     this.boost=1.466;this.leaps++;this.say('踏风　加速！')
     c.sound('learn');a.dashCd=0
    }else c.sound('gold')
    c.emit('hoop',{q,leap:this.boost>1.4})
    if(this.index===last){this.complete(this.elapsed<=this.rivalTime);return f}
    this.index++;this.pass+=q.span
   }
   if(this.elapsed>70||d>37)this.complete(false,true)
   return f
  }
  return this.duel.step(dt,control)
 }
 runRival(dt){
  const a=this.runner,speed=span/this.rivalTime
  this.rivalDist+=speed*dt
  while(this.rivalGate<last&&this.rivalDist>course[this.rivalGate].span){
   this.rivalDist-=course[this.rivalGate].span
   this.rivalGate++
  }
  let q=course[this.rivalGate],f=clamp(this.rivalDist/q.span),v=posOnTrack(this.rivalGate,f)
  const dr=this.rivalGate<=2?.84:.45
  a.x=v.x+cos(q.phi)*dr
  a.z=v.z-sin(q.phi)*dr
  a.y=this.c.w.field(a.x,a.z);a.yaw=turn(a.yaw,q.phi,clamp(dt*11))
  a.walkDir=a.yaw;a.walk=a.run=damp(a.walk,+(this.elapsed<this.rivalTime),dt,15)
  a.stride+=dt*speed*1.86*a.walk
  const leap=q.spring?.5-(1-f)*q.span/speed:course[this.rivalGate-1].spring?.5+f*q.span/speed:-1
  a.air=leap>=0&&leap<.82?sin(PI*leap/.82)*1.17:0
  if(this.elapsed>=this.rivalTime+.2)a.yaw=turn(a.yaw,angle(a,this.c.a),min(1,dt*5))
 }
 complete(won,miss=false){
  if(this.done)return
  this.done=true;this.won=won;this.missed=miss;this.delay=.836
  const p=this.actual,c=this.c,result=p.after={...statsOf(p)}
  if(!miss&&this.isRace){
   result.races++
   if(won)result.wins++
   this.top=!result.fast||result.fast>this.elapsed
   if(this.top)result.fast=this.elapsed
   this.award=result.races===1?256:0
   p.gold+=this.award
  }
  if(!this.isRace){
   result.bouts++
   if(won){
    result.duels++
    this.top=!result.swift||result.swift>this.elapsed
    if(this.top)result.swift=this.elapsed
    this.award=(result.medals&(1<<this.grade))?0:this.grade?727:375
    p.gold+=this.award
    result.medals|=1<<this.grade
   }
  }
  if(result.medals&&result.races&&!p.oldPromise){
   const item=keepsake(p,7,18,4)
   item.pin=true;p.bag.push(item);p.oldPromise=true
   this.promise=item
  }
  if(!this.isRace){
   c.b.lock=null;c.b.target=null
   const u=this.duel.u
   u.act=null;u.hurt=0
   if(won){u.death=.823;u.air=0}
  }
  c.sound(miss?'fail':won?'victory':'accept')
  c.b.cancel()
  c.save()
 }
 leave(){
  const c=this.c
  c.p=this.actual;c.b=this.previous;c.match=null;c.auto=this.anchor
  c.nearby=c.nearest()
  c.save();c.emit('meet',{start:false})
 }
 labels(h){
  if(!this.isRace)return this.duel.labels(h)
  const {W:w,H:height,cx:g}=h
  const x=w/2,c=this.c,q=this.pin,a=this.runner
  const progress=(this.pass+(q?max(0,q.span-dist(q,c.a)):0))/span
  const col=this.boost>0?'#91ffff':'#ffe069'
  const time=this.elapsed
  const box=g.createLinearGradient(x-231,0,x+231,0)
  for(let [v,r] of [[0,0],[.19,.83],[.5,.94],[.81,.83],[1,0]])box.addColorStop(v,'rgba(27,16,22,'+r+')')
  g.fillStyle=box;g.fillRect(x-231,14,462,72)
  h.word('西桥赛跑　　'+time.toFixed(2)+' 秒　　'+(Math.min(last,this.index-1+(this.done&&!this.missed?1:0)))+' / '+last,x,38,'#ffe3a9','bold 18px "Microsoft YaHei"',3)
  g.fillStyle='#241825';g.fillRect(x-152,54,304,11)
  for(let [p,y,color] of [[clamp(time/this.rivalTime),63,'#7acaff'],[this.done&&!this.missed?1:clamp(progress),54,col]]){
   g.fillStyle=color
   g.fillRect(x-152,y-1,304*p,3)
   g.beginPath();g.arc(x-152+304*p,y,4,0,TAU);g.fill()
  }
  h.word('你',x-167,59,col)
  h.word('岑',x+166,69,'#95ceff')
  if(!h.app.modal){
   const p=h.project(a.x,a.y+a.air+2.33,a.z)
   if(p&&p[1]>95)h.word('岑',...p,'#93eeff','bold 18px "Microsoft YaHei"',4)
   if(q){
    const d=dist(q,c.a),v=h.project(q.x,c.w.field(q.x,q.z)+3.82,q.z)
    if(v&&v[1]>86&&d>2.612)h.word((q.spring?(h.app.settings.touch?'跃  跳跃':'C  跳跃'):q.id===last?'终点':q.name)+'　'+round(d)+' m',...v,q.spring?'#8afcff':'#ffdb7a','bold 16px "Microsoft YaHei"',3)
   }
   const txt=this.done?(this.missed?'离开了赛道':this.won?'抢先一步！':'到达西桥'):this.count>0?String(min(3,Math.ceil(this.count))):this.elapsed<.615?'出发！':null
   if(txt)h.word(txt,x,height*.357,'#ffdf83','italic bold 60px KaiTi,"Microsoft YaHei"',6,'#461e09')
   else if(this.remaining>0)h.word(this.message,x,127,col,'italic bold 25px KaiTi,"Microsoft YaHei"',4)
   h.word(h.app.settings.touch?'摇杆前推　　闪 冲刺　　跃 跳过蓝环加速　　齿轮 暂停':'持续移动自动奔跑　　Shift 冲刺　　C 跃过蓝环加速　　Esc 暂停',x,height-26,'#fff1cb','bold 15px "Microsoft YaHei"',3)
  }
 }
 draw(fx){
  if(!this.isRace)return this.duel.draw(fx)
  const {f,dust:d}=fx,t=this.age,w=this.c.w
  for(let i=this.index;i<=min(this.index+3,last);i++){
   const q=course[i],phi=q.phi,y=w.field(q.x,q.z)
   const prime=i===this.index,color=q.spring?spring:i===last?0xffe06b:ready,alpha=prime?.93:.39
   const pt=(u,v)=>V(q.x+cos(phi)*u,y+v,q.z-sin(phi)*u)
   const r=i===last?2.26:2.12
   let a=pt(r,0),h=pt(r-.136,0)
   for(let k=1;k<=32;k++){
    const u=k*PI/32,dx=cos(u),dy=sin(u)
    const l=pt(r*dx,3.464*dy),m=pt((r-.132)*dx,3.33*dy)
    f.quad(a,l,m,h,color,alpha,alpha,.26,.29,white)
    if(prime&&k%2===0)d.fire.add(l.x,l.y,l.z,.31,.31,color,.71+.21*sin(t*6+k))
    a=l;h=m
   }
   f.ring(q.x,.062,q.z,1.956,1.81,color,alpha,TAU,0,.26,true)
   if(prime){
    f.ring(q.x,.085,q.z,1.725,1.696,white,.81,TAU,0,.83,true)
    if(q.spring){
     for(let l=0;l<3;l++){
      const x=q.x-sin(phi)*(3+l*.577),z=q.z-cos(phi)*(3+l*.577)
      const mark=(u,v)=>V(x+cos(phi)*u+sin(phi)*v,y+.212,z-sin(phi)*u+cos(phi)*v)
      for(let s of [-1,1])f.quad(mark(0,.18),mark(s*.61,-.213),mark(s*.594,-.35),mark(0,.03),spring,.848)
     }
    }
    for(let k=0;k<14;k++){
     let u=(k*.528+t*.42)%1,pt2=pt(k%2?-1.953:1.953,u*2.17)
     d.fire.add(pt2.x,pt2.y,pt2.z,.118,.221,color,.76)
    }
   }
  }
  if(this.boost>0){
   const a=this.c.a
   for(let i=0;i<6;i++){
    let k=(t*3+i*.324)%1,b=a.yaw+i
    d.fire.add(a.x-k*sin(a.yaw)+.32*sin(b),a.y+a.air+.32+k*.92,a.z-k*cos(a.yaw)+.32*cos(b),.179,.49,spring,.87-k*.67)
   }
  }
 }
}


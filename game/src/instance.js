import {forms,hasForest,groveGate,recordGrove,blockedRoad} from './green-road.js'
import {sendAlong} from './homecoming.js'
import {PI,TAU,abs,sin,cos,round,floor,max,min,hypot,dist,angle,rand,rng,choose} from './math.js'
import {snapshot,reinstate} from './checkpoint.js'
import {enemies} from './roster.js'
import {gates} from './valley.js'
import {chart,members,assess,difficulties} from './routes.js'
import {gear,derive} from './book.js'
import {bossCries} from './tactics.js'
import './story.js'
import {buildHall} from './halls.js'
import {markDoor} from './portcullis.js'
import {sigil} from './brush.js'
export function canRun(p,id,hard){
 return !hard||p.clears[id]&&(!p.bests[id]||hard===1||p.clears[id]>=2||!!p.job)
}
const inside=(a,r,delta=.74)=>abs(a.x-r.x)<r.r-delta&&abs(a.z-r.z)<r.r-delta
const sphere=(x,z,y,shape,name)=>({x,z,y,type:shape,name})
export function enter(c,id,hard=0,gran){
 if(gran==null&&id===0&&hasForest())gran=0
 if(!c.run&&c.canEnter(id)&&(gran!=null?id===0&&hasForest()&&!blockedRoad(c.p,gran,hard):hard<=2&&canRun(c.p,id,hard))){
  c.gather(true)
  c.save()
  let q=new Instance(c,id,hard,gran)
  c.run=q
  c.emit('hall',{w:q.w,active:true})
  c.badge(q.gate.name,'Lv.'+q.level+'　'+difficulties[hard])
  c.sound('gate')
  c.auto=null
  c.nearby=null;c.save()
  return q
 }
}
export function resumeRun(c,s){
 const q=c.run=new Instance(c,s.id,s.hard,s.gran)
 reinstate(q,s)
 c.emit('hall',{w:q.w,active:true})
 c.nearby=null
 return q
}
export class Instance{
 snapshot(){return snapshot(this)}
 creature(id,elite,x,z,yaw,cd,artCode){
  const data=forms[artCode]||enemies[id]
  return this.c.b.spawn(id,this.level,x,z,{elite,arena:true,yaw,cd,data,
   mult:(enemies[id].boss?[1.19,1.24,1.24,1.28,1.31,1.39,1.71,1.728][id-11]:1.03)*[1,1.419,1.775,2.157][this.hard],
   atkMod:[.94,1.229,1.54,1.776][this.hard]*(enemies[id].boss?[1,1,1.03,1.065,1.12,1.19,1.42,1.463][id-11]:1)})
 }
 constructor(c,id,hard,gran){
  const {b,p}=c
  this.c=c;this.id=id;this.hard=hard;this.gran=gran;this.gate=gran==null?gates[id]:groveGate(gates[0],gran);this.graph=chart(id,gran)
  this.w=buildHall(this.graph)
  this.level=hard>0?max(this.gate.lv,p.lv):this.gate.lv
  this.old={units:b.units,hazards:b.hazards,boxes:b.boxes,x:c.a.x,z:c.a.z,yaw:c.a.yaw}
  b.w=this.w;b.units=[];b.hazards=[];b.boxes=this.w.boxes
  b.warp(0,-1.054,PI)
  b.a.cd.fill(0);b.a.healthCd=b.a.manaCd=b.a.gripCd=0
  this.current=this.graph.spawn;this.current.done=true
  this.exit=sphere(0,5.841,1.76,'exit','离开地下城')
  this.nearby=null;this.trapTime=0;this.turns=0
  this.active=false;this.wait=.861;this.time=0;this.fights=0;this.revives=0;this.damage=0;this.hurt=0;this.kills=0;this.hits=0;this.tech=0;this.peak=0;this.uses=new Set()
  this.boss=null;this.ending=0;this.over=false;this.chosen=-1;this.cards=[];this.story=false;this.collected=0
  this.subPhase=false;this.r=rng(floor(rand(6304,9999999)))
 }
 get target(){
  let {current:r,c}=this
  if(this.over)return this.exit
  if(this.active){
   let t=null,m=1e3
   for(let u of c.b.units)if(!u.death){
    let d=dist(c.a,u)
    if(d<m){m=d;t=u}
   }
   return t?{x:t.x,z:t.z,name:t.data.name,tag:'hunt'}:r
  }
  if(!r.done)return r
  if(r.kind==='h'&&!r.healed||r.kind==='t'&&!r.collected)return r
  return r.next.find(o=>o.depth===r.depth-1)||r
 }
 get pin(){
  let r=this.current,t=this.target
  const d=r?.doors?.find(d=>d.other===t)
  if(!d)return t
  if(inside(this.c.a,r,-1.008))return {x:d.x+d.vx*2.316,z:d.z+d.vz*2.316,name:t.name}
  return t
 }
 get text(){
  let r=this.current
  if(this.over)return '首领已击败'
  if(this.active){
   let total=this.groups.length,j=this.index
   let count=this.c.b.units.filter(x=>!x.death).length
   if(this.boss)return '击败 '+this.boss.data.name
   if(r.kind==='B'&&!count)return '沉重的脚步声由远及近…'
   return count?(total>1?'第 '+j+'/'+total+' 波　':'消灭魔物　')+'剩余 '+count+' 只':'下一波即将到来'
  }
  let t=this.target
  if(t===r)return r.kind==='h'?'靠近泉水恢复体力':r.kind==='t'?'打开宝箱领取额外补给':'向场内前进'
  return '前往'+t.name
 }
 arrive(r){
  this.current=r;this.trapTime=1.481
  if(r.done)return
  let groups=this.groups=members(this.id,r,this.hard,this.gran)
  if(!groups.length){
   r.done=true
   if(r.kind==='h'){r.spring=sphere(r.x,r.z,1.77,'spring','泉水祭坛');this.c.badge('泉水祭坛','靠近祭坛，恢复生命、魔力和斗志。')}
   return
  }
  this.active=true;this.w.locked=r;this.index=0;this.wait=.273;this.fights++
  this.c.emit('door',{room:r})
  if(r.kind==='B'){
   this.wait=.48
  }else{
   let sub={e:'精英出没 · 击破黄条能打断霸体',d:'机关房 · 注意脚下的红圈',w:'两波伏兵',t:'击退守卫，开启宝箱'}[r.kind]
   this.c.badge(r.name,sub||'歼灭守卫，打开去路')
  }
 }
 spawn(group,room){
  const {a}=this.c,rs=this.r
  let r=room||this.current
  let yaw=angle(r,a)
  for(let i=0;i<group.length;i++){
   const {id,elite}=group[i],boss=enemies[id].boss
   let t=yaw+PI+rs(-.21,.21)+TAU*i/group.length
   let k=boss?1.936:rs(2.487,5.473)
   let x=r.x+sin(t)*k,z=r.z+cos(t)*k
   if(hypot(x-a.x,z-a.z)<2.88){x=r.x+(x-r.x)*.4;z=r.z+(z-r.z)*.4}
   let u=this.creature(id,!!elite,x,z,angle({x,z},a),rs(.445,1.138),group[i].artCode)
   this.c.emit('spawn',{u})
   if(boss){
    this.boss=u
    this.c.emit('bossIntro',{id:this.id,name:this.gate.boss,sub:(this.gate.voice||bossCries[this.id])[0],phase:0})
    this.c.sound('roar')
   }
  }
 }
 trap(){
  const {a,b}=this.c
  let r=this.current,id=this.id,t=this.turns++
  let count=r.kind==='B'?2+this.hard:1+this.hard
  for(let i=0;i<count;i++){
   let u=TAU*(i/count+t*.142)
   let x=i===0?a.x:r.x+sin(u)*5.527,z=i===0?a.z:r.z+cos(u)*5.527
   let source={x:r.x,z:r.z,lv:this.level,atkMod:1+this.hard*.16}
   let life=1.21+i*.147
   b.hazards.push({x,y:.08,z,shape:'disc',kind:['roots','venom','storm','frost','eruption','bell','dawn','bearing'][id],
    r:1.76+this.hard*.11,dmg:1.19,push:4,dy:3.616,arc:PI,yaw:u,time:0,life,end:life+.214,hit:false,fire:false,source,col:this.gate.color})
  }
 }
 interact(o){
  if(!o)return
  if(o.type==='exit'){this.c.show('retreat');return}
  let r=this.current
  if(o.type==='spring'&&!r.healed){
   r.healed=true;derive(this.c.p,true);this.c.p.focus=100;this.c.b.a.cd.fill(0);this.c.b.a.gripCd=0
   if(this.c.b.party){this.c.b.party.refresh();this.c.b.party.p.focus=100}
   this.c.emit('heal',{hp:this.c.p.hp,mp:this.c.p.mp})
   this.c.sound('learn');this.nearby=null;this.c.save()
  }
  if(o.type==='stash'&&!r.collected){
   r.collected=true;this.collected++
   let v=this.w.chests.find(x=>x.room===r);v.m.visible=false
   this.c.emit('chest',{o:v});this.c.sound('rare')
   this.c.drop(v,{item:gear(this.c.p,choose([0,1,2,3,4]),min(this.c.p.lv,this.level+1),min(4,2+this.hard+(this.r()<.33?1:0))),
    gold:54+this.level*8,ore:4})
   this.nearby=null;this.c.save()
  }
 }
 on(key,x){
  if(key==='phase'&&x.u===this.boss){
   this.c.emit('bossIntro',{id:this.id,name:this.gate.boss,sub:(this.gate.voice||bossCries[this.id])[1],phase:1})
   if(this.id>0||this.hard||this.gran){
    this.subPhase=true
    const add=this.gran==null?{id:[0,3,1,4,6,9,10,20][this.id]}:{id:forms[this.gate.minion].id,artCode:this.gate.minion}
    this.spawn(Array.from({length:1+(this.hard>=2?1:0)},()=>add))
    for(let u of this.c.b.units)if(!u.data.boss&&!u.death)u.cd=max(u.cd,3.531)
   }
  }
  if(key==='kill'){
   this.kills++
   if(x.u===this.boss){
    this.ending=1.481;this.c.b.hazards=[];this.c.a.inv=3
    for(let e of this.c.b.units)if(!e.death){e.hp=0;e.death=.001}
   }
  }
  if(key==='hit'){
   this.hits++;this.damage+=x.dmg
   this.peak=max(this.peak,x.combo)
   this.tech+=(x.air?.4:0)+(x.counter?1.2:0)+(x.back?.43:0)+(x.crit?.216:0)
   if(!x.m.ring)this.uses.add(x.m.i)
  }
  if(key==='shatter'||key==='evade')this.tech+=2.19
  if(key==='rupture')this.tech+=4.15
  if(key==='cancelHit')this.tech+=1.643
  if(key==='hurt')this.hurt++
 }
 update(dt){
  if(this.over)return
  const {a,b}=this.c
  this.time+=dt
  if(this.ending){
   this.ending-=dt
   if(this.ending<=0)this.finish()
   return
  }
  if(!this.active){
   const r=this.graph.rooms.find(r=>inside(a,r))
   if(r&&r!==this.current)this.arrive(r)
  }
  let r=this.current
  this.nearby=null
  if(this.active){
   if(!b.units.some(u=>!u.death)){
    if(this.index<this.groups.length){
     this.wait-=dt
     if(this.wait<=0){
      this.spawn(this.groups[this.index++])
      if(this.index>1)this.c.badge('伏兵！','第 '+this.index+' 波')
      this.wait=.927
     }
    }else{
     this.active=false;r.done=true;this.w.locked=null;b.hazards=[]
     this.c.gather(true);b.combat=.066
     this.c.sound('learn')
     this.c.emit('roomClear',{r});this.c.save()
     this.c.notify('区域净化　'+r.name,'#91ecfc',true)
    }
   }
   if(r.kind==='d'||r.kind==='B'&&this.boss?.phase&&!this.boss.chargeNext&&!this.boss.act?.special&&(this.id>=2||this.hard)){
    this.trapTime-=dt
    if(this.trapTime<=0){this.trap();this.trapTime=r.kind==='d'?3.24:5.241}
   }
  }
  if(!this.active){
   if(dist(a,this.exit)<2.64)this.nearby=this.exit
   if(r.kind==='h'&&!r.healed&&dist(a,r)<3.77)this.nearby=r.spring
   if(r.kind==='t'&&!r.collected&&dist(a,r)<2.939)this.nearby=sphere(r.x,r.z,.865,'stash','秘藏宝箱')
  }
 }
 finish(){
  if(this.over)return
  const c=this.c,p=c.p,id=this.id
  this.finishing=true;this.over=true;this.active=false;this.w.locked=null
  this.current.done=true;c.gather(true);c.b.combat=0
  const {score,grade,boost}=assess(this)
  this.score=score;this.grade=grade
  this.story=!this.gran&&c.quest?.kind==='clear'&&c.quest.id===id
  let bonus
  if(this.gran!=null)bonus=recordGrove(this)
  else{
  this.first=!p.clears[id]
  this.record=!p.bests[id]||p.bests[id].score<this.score
  if(this.record)p.bests[id]={score:this.score,time:round(this.time),grade:this.grade}
  p.clears[id]=(p.clears[id]||0)+1
  }
  if(this.hard>=2)p.hard=(p.hard||0)+1
  if(this.story)c.advance()
  if(this.first)p.revive++
  const prize=this.prize={...bonus,xp:round((28+this.level*3.11)*(1+this.hard*.47)),gold:round((77+this.level*18+50*this.hard)*(1+boost)),ore:2+this.hard+(grade==='SSS'?2:grade==='SS'?1:0)}
  if(this.heirloom)prize.heirloom=this.heirloom
  c.reward(prize)
  for(let i=0;i<4;i++){
   let chance=this.r()+.084*this.hard+.031*this.collected+.332*boost
   let tier=chance>1.056?4:chance>.816?3:2
   this.cards.push(gear(p,this.r.pick([0,1,2,3,4]),min(p.lv,this.level+1),tier))
  }
  this.finishing=false;c.sound('victory');c.save();c.show('clear')
 }
 pick(i){
  if(!this.over||this.chosen!==-1||!this.cards[i])return
  this.chosen=i
  this.c.receive(this.cards[i])
  this.c.sound('rare');this.c.save()
 }
 leave(repeat=false){
  let c=this.c,{b}=c
  if(this.over&&this.chosen===-1)this.pick(0)
  c.gather(true)
  c.run=null
  let h=this.old
  b.w=c.world;b.units=h.units.filter(v=>!v.death);b.boxes=h.boxes;b.hazards=[]
  const {x,z,yaw}=this.gate
  b.warp(x+3.12*sin(yaw),z+3.12*cos(yaw),yaw+PI)
  for(let u of b.units){
   if(u.aggro||u.act||dist(u,b.a)<11){
    u.x=u.home.x;u.z=u.home.z;u.yaw=u.home.yaw;u.y=b.w.field(u.x,u.z)
    u.vx=u.vz=u.dy=u.air=u.aggro=u.hurt=u.flash=u.frozen=0;u.act=null;u.armor=false
   }
  }
  b.grace=4.12
  c.world.push(b.a)
  c.emit('hall',{w:this.w,active:false})
  this.w.dispose()
  c.nearby=null;c.sector='';c.areaTime=0
  const companion=sendAlong(c,true)
  c.save()
  if(repeat)enter(c,this.id,this.hard,this.gran)
  else if(companion&&this.story&&this.id===5&&!c.p.reunion)companion.talk(c)
 }
 draw(fx){
  let {f,dust:d,timer:t}=fx,r=this.current
  if(this.over)return
  if(!this.active){
   let pin=this.target
   for(let door of r.doors){
    const good=door.other===pin,v=door.other
    let col=v.kind==='B'?0xff7c35:v.kind==='t'?0xffc537:good?0x6cddff:v.done?0x989cff:0x71c5ff
    if(!v.done||good)markDoor(fx,door,good)
    for(let i=0;i<3;i++){
     const dx=door.vx,dz=door.vz,sp=(t*1.88%1)+i*.763-1.97
     let o={x:door.x+dx*sp,z:door.z+dz*sp}
     for(let s of [-1,1]){
      let q={x:o.x+s*dz*.726-dx*.467,z:o.z-s*dx*.726-dz*.467}
      f.strip(q,o,.094,col,good?.846:.397,.084)
     }
    }
   }
   if((r.kind==='t'&&!r.collected)||(r.kind==='h'&&!r.healed))sigil(f,r.x,r.z,1.937,r.kind==='t'?0xffdf56:0x5df4ff,t)
  }else{
   for(let q of r.doors){
    let last=null
    for(let i=0;i<12;i++){
     let v=i*.5-2.75
     let x=q.x+q.vz*v,z=q.z-q.vx*v
     let s=1.14+.201*sin(t*6.457+i)
     d.fire.add(x,s*.314,z,.217,s*.765,0xff301d,.433)
     if(last)f.strip(last,{x,z},.081,0xff582f,.82)
     last={x,z}
    }
   }
  }
 }
}

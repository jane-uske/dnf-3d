import {PI,smooth,min,max,clamp,hypot,dist,angle,turn,damp} from './math.js'
import {Battle} from './battle.js'
import {followTime,pursuits} from './rush.js'
import {holds} from './throws.js'
import {flights,followWindow} from './skychain.js'
import {screenCue} from './commands.js'
import {keys} from './book.js'

export const lessons=['挑空追击','聚怪起手','击破霸体','极限闪避','花式连招','自由练习','冲刺追击','跟跳三连']
// Lesson 5 is free practice. Keep its input id for saved links and tutorials.
export const lessonOrder=[0,1,2,3,4,6,7,5]
// Keep the original six bits legible to older clients.
export const mastered=(r,id)=>id===7?!!r.flight:id!==5&&!!(r.marks&1<<lessonOrder.indexOf(id))
export function advice(id){
 const [z,e,q,r]=keys
 return [
  '先按 '+z+' 挑空木人，趁它落地前按 '+e+' 追击',
  '用 '+q+' 一次卷入三个木人，再接 '+z+' 挑空',
  '用 '+r+' 击破黄条，趁木人踉跄时按 X 追击',
  '红圈即将蓄满的瞬间按 Shift，闪过震地',
  '同一套连招打出 10 次命中，至少用 3 种招式',
  '自选连招。魔力与斗志自动回复，可以反复试招',
  '向前闪避，立刻点按 X，命中后接 '+z+' 挑空',
  '用 '+z+' 挑空，按 C 跟跳，按住 X 空中命中三次'
 ][id]
}
export const practiceOf=p=>p.yard||{marks:0,peak:0}
const hitting=(move,actual)=>move.i===actual

export function train(c,id=0){
 if(c.match||c.run||c.battle||!c.p.hp||!Number.isInteger(id)||id<0||id>=lessons.length)return
 c.save()
 return new Practice(c,id)
}
class Practice{
 constructor(c,id){
  this.c=c;this.actual=c.p;this.previous=c.b;this.anchor=c.auto;this.map=c.drops;this.priorLogs=c.logs;c.logs=[]
  c.drops=[];c.auto=null;c.match=this;c.nearby=null
  this.practice=true;this.running=true;this.isRace=false;this.kind='training';this.route=[];this.pin=null
  this.pass=0;this.ttl=0;this.record=0
  const skill=c.p.skill.map((v,i)=>i<5?max(1,v):v)
  c.p={...c.p,skill,hp:c.p.stat.hp,mp:c.p.stat.mp,focus:100,peak:0,clock:9.561}
  this.start(id)
 }
 start(id){
  const c=this.c,p=c.p
  const b=c.b=new Battle(p,c.world,(key,q)=>this.action(key,q))
  this.id=id;this.title=lessons[id];this.pass=0;this.ttl=0;this.wait=1.386;this.message=''
  this.age=0;this.time=0;this.beat=null;this.armored=false;this.lift=null;this.pulled=null;this.iHit=0
  this.flying=false;this.hitsAbove=0
  this.round=0;this.damage=0;this.ready=false;this.best=0
  this.pursued=null;this.limit=0;this.prompt=0;this.startedRush=false
  b.match=this
  b.warp(0,id===6?143.723:142.61,PI);b.a.inv=b.a.gripCd=0
  const count=[1,3,1,1,3,3,1,1][id]
  for(let i=0;i<count;i++){
   const wall=id===2,dodge=id===3
   const [x,z,kind]=[[0,id===6?138.574:140.391,wall?1:0],[-2.08,139.863,2],[2.08,139.747,0]][i]
   let u=b.spawn(0,p.lv,x,z,{yaw:0,arena:true,dummy:true,display:true,design:kind,armor:wall||dodge})
   u.data={...u.data,scale:.989,name:wall?'铁甲木人':dodge?'震地木人':kind===2?'青穗木人':'红穗木人'}
   u.radius=.446;u.maxHp=u.hp=99999999
   u.maxPoise=u.poise=dodge?300:6.9
   u.box={x,z}
  }
  c.emit('meet',{start:true,practice:true,restart:!!this.started})
  this.started=true
 }
 leave(){
  const c=this.c
  c.b=this.previous;c.p=this.actual;c.match=null;c.auto=this.anchor;c.drops=this.map;c.logs=this.priorLogs
  c.nearby=c.nearest();c.save()
  c.emit('meet',{start:false,practice:true})
 }
 get next(){return lessonOrder[lessonOrder.indexOf(this.id)+1]??5}
 get hint(){
  if(this.id===5)return '本次最高　'+this.best+' 连击'
  if(this.pass)return '修习完成'
  if(this.id===0)return this.lift?'趁浮空追击':'用 '+keys[0]+' 挑空木人'
  if(this.id===1)return this.pulled?'接 '+keys[0]+' 挑空':'命中木人　'+this.iHit+' / 3'
  if(this.id===2)return this.armored?'按 X 乘胜追击':'打空黄色架势条'
  if(this.id===3)return '迎着红圈闪避'
  if(this.id===7)return this.flying?'空中命中　'+this.hitsAbove+' / 3':this.lift?'按 C 跟跳':'用 '+keys[0]+' 挑空木人'
  if(this.id===6)return this.limit?'接 '+keys[0]+' 挑空':pursuits[this.c.p.k].name
  const b=this.c.b
  return b.combo+' / 10 连击　'+min(3,b.chainSkills.size)+' / 3 招式'
 }
 say(msg,d=1.32){this.message=msg;this.ttl=d}
 succeed(){
  this.pass=1;this.ttl=0
  let c=this.c
  const record=practiceOf(this.actual)
  if(this.id===7)record.flight=true
  else record.marks|=1<<lessonOrder.indexOf(this.id)
  this.actual.yard=record;c.save();c.sound('accept')
 }
 action(key,q){
  const c=this.c,b=c.b
  if(key==='kill'||key==='down')return
  if(key==='hurt'){
   this.say('稍早一点按 Shift，等红圈快要蓄满。',1.841)
   c.p.hp=c.p.stat.hp
  }
  if(!this.pass){
   if(this.id===7){
    if(key==='jump'){
     this.flying=!!this.lift&&q.a.volley?.target===this.lift
     this.say(this.flying?'跟上了！按住 X 不放。':this.lift?'跳晚了。看见挑空火花就按 C。':'先按 '+keys[0]+'，木人离地后再跟跳。',this.flying?.56:1.34)
    }
    if(key==='swing'&&q.m.i===0&&!q.targets.length&&!q.m.hit)this.say('再靠近木人一点，交互键可以重置。',1.56)
   }
   if(this.id===6){
    if(key==='dash'){
     this.prompt=followTime;this.startedRush=false
     this.say('现在点按 X！',followTime)
    }
    if(key==='start'&&q.m.rush){
     this.prompt=0;this.startedRush=true
     this.say(q.m.name+'！',.39)
    }
    if(key==='swing'&&q.m.rush&&q.m.next>=q.m.hits.length&&!q.targets.length&&!q.m.hit)
     this.say('挥空了，向木人冲刺。交互键重置。',1.66)
   }
   if(key==='shatter'&&this.id===2){this.armored=true;this.say('架势击破！快用 X 追击。',1.3)}
   if(key==='evade'&&this.id===3)this.succeed()
   if(key==='hit'){
    const {m,u,air}=q
    if(this.id===7){
     if(m.i===0&&q.a.loft?.move===m&&q.a.loft.list.includes(u)){
      this.lift=u;this.flying=false;this.hitsAbove=0
      this.say('木人离地了！现在按 C 跟跳。',.674)
     }
     if(this.flying&&this.lift===u&&air&&m.flight&&!q.h.echo&&m.idx===this.hitsAbove){
      this.hitsAbove++
      if(this.hitsAbove===3)this.succeed()
      else this.say('按住 X！　空中命中　'+this.hitsAbove+' / 3',.648)
     }
    }else if(this.id===0){
     if(hitting(m,0)){this.lift=u;this.say('挑空！马上按 '+keys[1]+'。',.823)}
     if(this.lift===u&&air&&hitting(m,1))this.succeed()
    }else if(this.id===1){
     if(hitting(m,2)){
      if(!m.group)m.group=new Set()
      m.group.add(u);this.iHit=m.group.size
      if(this.iHit===3){this.pulled=m;this.say('三个都中了！接 '+keys[0]+'。',1.051)}
     }
     if(hitting(m,0)&&this.pulled&&b.comboTime>0)this.succeed()
    }else if(this.id===2&&u.breakTime>0&&this.armored&&m.i<0)this.succeed()
    else if(this.id===4&&b.combo>=10&&b.chainSkills.size>=3)this.succeed()
    else if(this.id===6){
     if(m.rush){this.pursued=u;this.limit=1.28;this.say(m.name+'命中！接 '+keys[0]+' 挑空。',1.27)}
     if(this.pursued===u&&this.limit>0&&hitting(m,0))this.succeed()
    }
   }
  }
  if(key==='hit'){
   if(!this.round)this.round=b.time
   this.damage+=q.dmg
   this.best=max(this.best,b.combo)
   if(this.best>practiceOf(this.actual).peak){
    const record=practiceOf(this.actual)
    record.peak=this.best;this.actual.yard=record
   }
  }
  c.emit('combat',{key,q})
 }
 shock(){
  const b=this.c.b,u=b.units[0],e={kind:'quake',shape:'disc',x:u.x,z:u.z,y:u.y+.053,yaw:0,col:0xf59744,
   r:6.806,arc:PI,dmg:.21,push:1.435,dy:0,delay:0,live:.154,from:u,source:u,hit:false,time:0,life:1.29,end:1.444,fire:false}
  this.beat=e;b.hazards.push(e)
  this.wait=2.836;b.fire('windup',{u,act:{wind:e.life,marks:[e],done:false,source:u}})
 }
 tick(dt,ctl){
  const c=this.c,b=c.b,p=c.p,a=b.a
  this.age+=dt
  if(this.ttl>0)this.ttl-=dt
  const step=b.step(dt,ctl)
  this.time+=step
  if(this.pass)this.pass+=dt
  p.mp=p.stat.mp;p.focus=100;p.hp=p.stat.hp
  if(this.id===6&&!this.pass){
   if(this.prompt>0&&(this.prompt=max(0,this.prompt-step))===0&&!this.startedRush)
    this.say('晚了一点，闪避后立刻按一下 X。',1.71)
   if(this.limit>0&&(this.limit=max(0,this.limit-step))===0)
    this.say('连招断了，交互键重置。看见火花就按 '+keys[0]+'。',1.86)
  }
  const restore=step*(this.id===5?3.1:1.92)
  for(let i=0;i<6;i++)a.cd[i]=max(0,a.cd[i]-restore)
  a.gripCd=max(0,a.gripCd-restore)
  if(this.id===3){
   this.wait-=step
   if(!this.pass){
    if(this.wait<=0)this.shock()
    if(this.beat&&!this.beat.fire){
     let d=this.beat.life-this.beat.time
     if(d<.207){this.say('现在！按 Shift',.22)}
    }
   }
  }
  for(let u of b.units){
   const d=dist(u,u.box)
   u.hp=u.maxHp;u.yaw=turn(u.yaw,angle(u,a),clamp(step*7.31))
   u.armor=(this.id===2&&!u.breakTime)||this.id===3
   if(this.id===3){
    u.poise=u.maxPoise
    if(this.beat){
     let t=this.beat.time-this.beat.life
     u.stroke=smooth(-.171,.169,t)-smooth(-.937,-.181,t)*.179+smooth(.17,.35,t)*.179
    }
   }
   if((u.lastHit>1.527||d>4.2)&&!u.air&&!u.hurt){
    u.x=damp(u.x,u.box.x,step,3.47);u.z=damp(u.z,u.box.z,step,3.47)
   }
   if(this.lift===u&&u.dy<=0&&u.air<=0){
    this.lift=null
    if(!this.pass&&this.id===7){
     const r=this.flying?(this.hitsAbove?'空中命中 '+this.hitsAbove+' 次。按住 X 到第三击。':'起跳后，趁木人在空中按住 X。'):'等木人离地，立刻按 C 跟上。'
     this.say(r,1.71)
    }else if(!this.pass)this.say('再试一次，挑起时就按 '+keys[1]+'。')
    this.flying=false
   }
   if(this.armored&&!u.breakTime){this.armored=false;if(!this.pass)this.say('黄条恢复了。再用 '+keys[3]+' 破甲。')}
  }
  if(!b.comboTime&&this.pulled){this.pulled=null;this.iHit=0}
  for(let u of [a,...b.units]){
   let d=hypot(u.x,u.z-141)
   if(d<4.573)continue
   u.x*=4.573/d;u.z=141+(u.z-141)*4.573/d;u.y=b.w.field(u.x,u.z)
  }
  return step
 }
 draw(){}
 labels(h){
  const {W:w,cx:g}=h,x=w/2
  const free=this.id===5,stats=practiceOf(this.actual),key=h.app.settings.arcade?'Enter':'F'
  let label=(lessonOrder.indexOf(this.id)+1)+' / '+(lessonOrder.length-1)+'　'+this.title
  let sub=advice(this.id)
  if(this.id===6&&!this.pass){
   const move=pursuits[this.c.p.k]
   label+='　·　'+move.name
   sub=h.app.settings.touch?'摇杆向前，点「闪」再点「攻」，接 '+keys[0]+' 挑空':'按住 ↑，依次按 Shift、X，命中接 '+keys[0]+' 挑空'
  }
  if(this.id===7&&!this.pass){
   label+='　·　'+flights[this.c.p.k].name
   if(this.flying)sub='按住 X，接完三次空中追击'
  }
  if(this.ttl>0)sub=this.message
  if(this.pass){
   label='◆　'+this.title+'修习完成　◆'
   sub='按 '+key+(this.next===5?' 切到自由练习':' 学习「'+lessons[this.next]+'」')+'　　Esc 返回'
  }
  if(free){
   label='自由练习　　'+this.damage+' 伤害　　最高 '+stats.peak+' 连'
   sub='贴近木人　'+key+' '+holds[this.c.p.k].name+'　　指令 ← → Z'
  }
  if(h.app.settings.touch)sub=free?'靠近木人，点「擒」使用'+holds[this.c.p.k].name:this.pass?'点交互进入下一课　　点齿轮返回':screenCue(sub,keys)
  const box=g.createLinearGradient(x-244,0,x+244,0)
  for(let [v,r] of [[0,0],[.18,.791],[.52,.897],[.84,.791],[1,0]])box.addColorStop(v,'rgba(21,15,21,'+r+')')
  g.fillStyle=box;g.fillRect(x-244,12,488,65)
  if(this.id===6&&!this.pass){
   const amount=this.limit?this.limit/1.28:this.prompt/followTime
   g.fillStyle='#221921';g.fillRect(x-116,76,232,5)
   g.fillStyle=this.limit?'#82edff':'#ffd073';g.fillRect(x-116,76,232*amount,4)
  }
  if(this.id===7&&!this.pass){
   const a=this.c.a
   if(this.lift&&!this.flying&&a.loft){
    g.fillStyle='#221921';g.fillRect(x-116,76,232,5)
    g.fillStyle='#ffd073';g.fillRect(x-116,76,232*clamp((a.loft.until-this.c.b.time)/followWindow),4)
   }else for(let i=0;i<3;i++){
    g.fillStyle=i<this.hitsAbove?'#8bfcad':i===this.hitsAbove&&this.flying?'#ffd073':'#49373a'
    g.fillRect(x-115+78*i,76,74,4)
   }
  }
  h.word(label,x,32,this.pass?'#8bfcad':'#ffd478','bold 19px "Microsoft YaHei"',3)
  h.word(sub,x,59,this.ttl>0?'#96eaff':'#fff3d0','bold 15px "Microsoft YaHei"',3)
 }
}

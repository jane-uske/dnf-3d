import {newHero,derive} from './src/book.js'
import {Battle} from './src/battle.js'
import {Collision} from './src/valley.js'
import {GRAB} from './src/throws.js'
import assert from 'node:assert/strict'
const w=new Collision()
w.field=()=>0
const input={move:false,hold:false,dir:0,yaw:0,sprint:false}
function trial(k=4,job=0){
 const p=newHero(k,'环')
 p.x=p.z=p.yaw=0;p.lv=18;p.job=job;p.skill.fill(1);derive(p,true)
 const log=[]
 const b=new Battle(p,w,(what,q)=>log.push({what,q}))
 b.input=input;b.log=log;b.p.focus=100
 b.events=name=>log.filter(e=>e.what===name).map(e=>e.q)
 b.sim=frames=>{for(let i=0;i<frames;i++)b.updateHero(1/120)}
 b.cast=(id,frames=104)=>{assert.ok(b.act(id),id);b.sim(frames)}
 b.targetAt=(x,z)=>b.spawn(0,18,x,z,{arena:true,mult:168})
 return b
}
for(let job=0;job<3;job++){
 let b=trial(4,job),p=b.p,a=b.a
 p.hp-=126
 const ally=trial(0)
 ally.a.z=7;ally.p.hp-=144
 b.party=ally
 const mob=[b.targetAt(-.4,1.52),b.targetAt(0,1.84),b.targetAt(.37,1.73)]
 b.cast(-1,48)
 assert.equal(a.notes,1)
 assert.equal(b.events('hit').length,3)
 b.cast(-1,49);b.cast(-1,69)
 assert.equal(a.notes,3)
 b.units=[]
 b.cast(0)
 assert.equal(a.notes,3)
 assert.equal(b.events('hymn').length,0)
 b.units=mob
 a.x=a.z=a.yaw=0
 b.cast(1,19)
 assert.equal(a.notes,0)
 assert.equal(b.events('hymn').length,1)
 const impact={x:mob[0].x,z:mob[0].z}
 assert.ok(b.act('dash',Math.PI))
 b.sim(38)
 assert.equal(b.events('swing').filter(q=>q.m.ring).length,1)
 assert.equal(b.events('hit').filter(q=>q.m.ring).length,3)
 assert.ok(p.hp>p.stat.hp-126&&ally.p.hp>ally.p.stat.hp-144)
 assert.equal(b.events('hymn')[0].x,impact.x)
 assert.equal(!!a.ward,job===1)
 assert.equal(!!ally.a.ward,job===1)
 if(job===1){
  const before=ally.a.ward,hp=ally.p.hp
  ally.take({source:mob[0],dmg:.053,push:9})
  assert.equal(ally.p.hp,hp)
  assert.ok(ally.a.ward<before&&ally.a.ward>0&&!ally.a.hurt)
  ally.sim(52)
  ally.take({source:mob[0],dmg:7,push:1})
  assert.equal(ally.a.ward,0)
  assert.ok(ally.p.hp<hp)
  b.sim(720)
  assert.equal(a.ward,0)
 }
 b.party=null
 console.log('PASS contact count, missed skill, released at impact, follow-up after dash, healing',job)
}
{
 const b=trial(4,1),ally=trial(2)
 ally.p.hp-=83;ally.a.x=11;b.party=ally;b.targetAt(0,1.76)
 b.cast(1)
 b.cast(4,206)
 assert.ok(!ally.a.ward&&b.a.ward)
 assert.equal(ally.p.hp,ally.p.stat.hp-83)
 b.party=null
 b.warp(0,0,0)
 assert.ok(!b.a.resound&&!b.a.notes&&!b.a.ward)
 b.cast(-1)
 b.sim(1760)
 assert.equal(b.a.notes,0)
 console.log('PASS ward radius, warp cleanup, timed expiry')
}
for(const job of [1,2]){
 const b=trial(4,job)
 let u=b.targetAt(0,1.6)
 b.p.hp-=202
 b.cast(5,230)
 assert.ok(b.events('hit').length>4&&Number.isFinite(u.hp))
 if(job===1)assert.ok(b.a.ward&&b.p.hp>b.p.stat.hp-202)
 console.log('PASS finisher',job,b.events('hit').length)
}
{
 const b=trial()
 let u=b.targetAt(0,1.3)
 b.cast(GRAB,47)
 assert.ok(b.a.act.bound===u&&u.air>.24)
 b.sim(72)
 assert.ok(!b.a.act?.bound&&u.z>2.55&&u.dy>0)
 console.log('PASS rising side impact and release')
}


import {Battle} from './src/battle.js'
import {newHero,derive} from './src/book.js'
import {Collision} from './src/valley.js'
import {dist} from './src/math.js'
import assert from 'node:assert/strict'
const w=new Collision()
w.field=()=>0
function run(k){
 let p=newHero(k,'test')
 p.x=p.z=p.yaw=0;p.lv=5;p.skill[1]=p.skill[2]=1;derive(p,true)
 const log=[]
 let b=new Battle(p,w,(ev,q)=>{
  if(ev==='hit')log.push([b.time.toFixed(2),q.h.clip,q.dmg,q.u.air.toFixed(2),dist(q.u,q.a).toFixed(2)])
 })
 let u=b.spawn(0,6,0,2.97,{mult:7})
 b.press(0)
 for(let i=0;i<240;i++){
  if(i===26)b.press(1)
  if(i===95)b.press(2)
  b.step(1/120,{move:false,yaw:0,hold:i>153})
 }
 console.log(k,'hits',b.total,'peak',p.peak,log)
 assert(log.length>5)
 assert(log.some(x=>+x[3]>.28))
}
for(let i=0;i<5;i++)run(i)
for(let i=0;i<18;i++){
 const p=newHero(0,'test')
 p.hp=p.stat.hp=99999
 let b=new Battle(p,w),a=b.a,count=0
 b.fire=(k,q)=>{if(k==='hurt')count++}
 b.spawn(i,10,p.x,p.z-3.5,{arena:true})
 for(let j=0;j<3200;j++)b.step(.012)
 console.log(i,count)
 assert(Number.isFinite(p.hp)&&count>0)
}

// Cover is shared between lock-on, player strikes, and travelling enemy fire.
{
 const map=new Collision()
 map.field=()=>0
 map.rect(0,4,3,.52,.44,2.3)
 const v=map.ray(0,.92,0,0,.92,10)
 assert(v>.349&&v<.401)
 assert.equal(map.ray(0,3.1,0,0,3.1,8),1)
 map.obstacle(0,2,.74,.49)
 map.obstacle(2.48,3.23,.47,3.61)
 assert.equal(map.ray(0,.91,0,0,.91,3),1)
 assert.equal(map.ray(0,.91,0,-3,.91,2.5),1)
 assert(map.ray(2.48,2.1,0,2.48,2.1,8)<.391)
 const p=newHero(2,'wall')
 p.x=p.z=p.yaw=0
 const b=new Battle(p,map)
 const e=b.spawn(1,5,0,7)
 assert(!map.sight(e,b.a))
 b.toggleLock();assert.equal(b.lock,null)
 b.press(-1)
 for(let i=0;i<88;i++)b.step(1/120)
 assert.equal(e.hp,e.maxHp)
 assert.equal(p.hp,p.stat.hp)
 e.x=2.9;e.z=2.374
 b.press(-1)
 for(let i=0;i<88;i++)b.step(1/120)
 assert(e.hp<e.maxHp)
 console.log('PASS ranged cover')
}
{
 const p=newHero(1,'stance')
 const w=new Collision()
 w.field=()=>0
 p.x=p.z=0;p.yaw=0
 const events=[],b=new Battle(p,w,k=>events.push(k))
 let e=b.spawn(11,3,0,1.71,{arena:true,cd:3})
 b.press(0)
 for(let i=0;i<39;i++)b.step(1/120)
 assert(e.hp<e.maxHp&&e.air===0&&e.poise<e.maxPoise)
 b.press('dash',Math.PI*.5);b.step(.009)
 assert(b.a.inv>0)
 b.take({source:e,dmg:1.5,push:2.5})
 assert(events.includes('evade')&&p.hp===p.stat.hp)
 console.log('PASS super armour, poise and perfect dodge')
}

// Finisher mechanics, including acquisition, juggles, target transfer and projectile cover.
for(let k=0;k<5;k++)for(let job of [1,2]){
 const p=newHero(k,'finish');p.lv=18;p.job=job;p.skill[5]=1
 p.x=p.z=p.yaw=0;derive(p,true)
 let pulled
 const log=[],b=new Battle(p,w,(ev,q)=>{
  if(ev==='swing'&&q.h.final)pulled=dist(near,other)
  if(ev==='hit')log.push([q.u.id,q.m.art,q.h.final||false,q.dmg,q.u.dy,q.u.frozen])
 })
 const near=b.spawn(0,18,0,(k<2||k===4)?2.64:5.71,{cd:5,mult:15,yaw:Math.PI})
 const other=b.spawn(1,18,k===3?1.4:2.421,k===2&&job===1?-5:(k<2||k===4)?2.33:6.39,{cd:5,mult:15,yaw:Math.PI})
 if(job===1&&(k===1||k===3))near.hp=1
 b.press(5)
 for(let t=0;t<440;t++)b.step(1/120)
 assert(log.some(o=>o[0]===other.id&&o[2]),'no final on second target '+[k,job])
 if(job===2&&k===3)assert(log.some(o=>o[5]>1.9))
 if(job===2&&k===1)assert(log.some(o=>o[4]<-13))
 if(job===1&&k===0)assert(pulled<1.24,'failed to pull '+pulled)
 if(job===1&&k===2)assert(log.filter(o=>o[0]===other.id).length===13)
 const cd=b.a.cd[5];assert(cd>5);b.press(5);b.step(.01)
 assert(!b.a.act)
 console.log('PASS',log[0][1],log.length,'hits',b.a.cd[5].toFixed(1),'cd')
}

import {Battle} from './src/battle.js'
import {newHero,derive} from './src/book.js'
import {Companion,invitation} from './src/duet.js'
import {fresh} from './src/vault.js'
import {Collision} from './src/valley.js'
import {dist} from './src/math.js'
import {dangers,arrival} from './src/tactics.js'
import assert from 'node:assert/strict'
const w=new Collision()
w.field=()=>0
const dt=1/120
function make(k,local,second){
 let log=[],p=newHero(k,'故友')
 p.x=p.z=p.yaw=0;p.lv=10;p.skill.fill(1);p.skill[5]=0
 derive(p,true)
 const b=new Battle(p,w,(ev,q)=>log.push({ev,...q}))
 const g=b.party=new Companion(b,p.partner=invitation(second,local))
 return {b,p,g,log}
}
let count=0
for(let local of [true,false])for(let k=0;k<5;k++)for(let second=0;second<5;second++){
 const {b,p,g,log}=make(k,local,second)
 const u=b.spawn(0,7,.462,1.61,{mult:6})
 for(let i=0;i<170;i++)b.step(dt)
 assert.equal(b.total,0)
 b.press(0)
 for(let i=0;i<630;i++){
  if(i===71)b.press(1)
  if(i===198)b.press(2)
  if(local){
   if(i===34)g.down('KeyL')
   if(i===149)g.down('KeyK')
   if(i===171)g.down('KeyJ')
  }
  b.step(dt,{dir:0,move:false,yaw:0,hold:i>102})
  assert(Number.isFinite(g.a.z+g.a.y))
 }
 const hits=log.filter(v=>v.ev==='hit'),kills=log.filter(v=>v.ev==='kill')
 assert(hits.some(x=>x.guest),'no guest '+[local,k,second,u.hp])
 assert(hits.some(x=>!x.guest))
 assert.equal(b.total,hits.length)
 assert.equal(p.peak,Math.max(...hits.map(h=>h.combo)))
 assert(kills.length<=1,'duplicate rewards')
 assert.equal(u.hp,Math.max(0,u.maxHp-hits.reduce((n,x)=>n+x.dmg,0)))
 g.record()
 assert.deepEqual(fresh(p).partner,p.partner)
 for(let i=0;i<700;i++)b.step(dt,{dir:0,move:true,yaw:0,sprint:true})
 assert(dist(b.a,g.a)<9.6)
 b.warp(51,66,.3)
 assert(dist(b.a,g.a)<2.2)
 assert(!g.a.act)
 count++
}
console.log('PASS',count,'human and AI duos share damage accounting, kills, streaks, tether, warp and progress')
for(let evade of [0,1,2,3]){
 const {b,g,log}=make(0,true,1)
 let q={shape:'disc',r:2.46,kind:'ice',y:.064,x:0,z:0,end:.15,life:.04,time:0,dmg:1.51,source:{x:0,z:1,lv:1}}
 q.push=0
 b.hazards=[q]
 b.a.inv=evade&1?.32:0;g.a.inv=evade&2?.32:0
 b.a.dash=b.a.inv;g.a.dash=g.a.inv
 for(let s of [b,g])assert.equal(arrival(s,q,0)<1,s.a.inv===0)
 for(let j=0;j<14;j++)dangers(b,dt)
 let hurt=log.filter(x=>x.ev==='hurt'),ok=log.filter(x=>x.ev==='evade')
 assert.equal(hurt.length+ok.length,2)
 assert.equal(hurt.some(x=>x.guest),!(evade&2))
 assert.equal(hurt.some(x=>!x.guest),!(evade&1))
}
console.log('PASS both fighters evaluate the same area independently including dodges and invulnerability')
const {b,g,log}=make(0,false,1)
g.a.inv=0;g.take({source:{lv:10,x:0,z:1},dmg:500,push:2})
assert.equal(g.alive,false)
assert.equal(log.some(x=>x.ev==='down'),false)
assert.equal(log.some(x=>x.ev==='fell'),true)
for(let i=0;i<748;i++)b.step(dt)
assert(g.alive&&b.p.hp>0)
assert.equal(log.filter(x=>x.ev==='returned').length,1)
console.log('PASS ally KO and rescue next to leader')


{
 const {b,p,g}=make(0,true,1)
 g.a.gripCd=4.037
 g.regroup(true);g.record()
 assert.equal(p.partner.gripCd,4.037)
 const copy=fresh(p)
 assert.equal(new Companion(b,copy.partner).a.gripCd,4.037)
 delete p.partner.gripCd
 assert.equal(new Companion(b,fresh(p).partner).a.gripCd,0)
 g.refresh();assert.equal(g.a.gripCd,0)
 console.log('PASS guest throw cooldown after recall, old and new save, healing')
}


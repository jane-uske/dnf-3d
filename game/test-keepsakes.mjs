// Deterministic passive-effect checks. No browser or rendering is required.
import {Battle} from './src/battle.js'
import {newHero,derive,keepsake,keepsakes,relicChance,wears} from './src/book.js'
import {fresh} from './src/vault.js'
import {jobStage,story} from './src/story.js'
import {Collision} from './src/valley.js'
import {surplus} from './src/campaign.js'
import assert from 'node:assert/strict'
const w=new Collision()
w.field=()=>0
const setup=id=>{
 const p=newHero(0,'朝露')
 p.x=p.z=p.yaw=0;p.lv=18;p.job=1;p.main=story.length;p.skill=[1,1,1,1,1,1,0,0]
 if(id!=null){
  assert.equal(relicChance(p,id),1)
  const v=keepsake(p,id,18,2)
  p.equip[v.slot]=v
  assert(wears(p,id))
  assert.equal(relicChance(p,id,2),.57)
  assert(!surplus(p,v,2))
 }
 derive(p,true)
 assert(fresh(p))
 // Keep the attack and defence constant in tests comparing two loadouts.
 p.stat.atk=100;p.stat.crit=0;p.stat.def=0
 let log=[]
 const b=new Battle(p,w,(key,q)=>log.push({key,...q}))
 const u=b.spawn(0,18,0,1.81,{mult:10,yaw:Math.PI})
 const attack=({i=-1,heavy=false,repeat=1}={})=>{
  let m={yaw:0,target:u,hits:[],i,count:0},h={shape:'arc',dmg:1,reach:4,arc:2.33,push:0,heavy}
  let out=[]
  for(let j=0;j<repeat;j++){
   b.strike(m,h)
   out.push(log.filter(t=>t.key==='hit').at(-1))
  }
  return out
 }
 return {b,p,u,a:b.a,log,attack}
}
const random=Math.random
Math.random=()=>.5
try{
 const base=setup()
 base.u.air=.6
 const leaf=setup(0)
 leaf.u.air=.6
 const ratio=leaf.attack()[0].dmg/base.attack()[0].dmg
 assert(Math.abs(ratio-1.18)<.01)
 const silk=setup(1),bare=setup()
 assert(silk.b.act(2));assert(bare.b.act(2))
 assert.equal(silk.a.act.hits[0].radius,bare.a.act.hits[0].radius*1.16)
 assert.equal(silk.a.act.hits[0].pull,bare.a.act.hits[0].pull*1.25)
 let lightning=setup(2)
 lightning.a.dash=.11;lightning.a.inv=.21
 lightning.b.take({source:lightning.u,dmg:1,push:0})
 assert.equal(lightning.a.charged,4)
 assert(lightning.attack({repeat:3}).every(e=>e.crit))
 assert(!lightning.attack()[0].crit)
 const lamp=setup(3)
 lamp.p.hp=lamp.p.stat.hp*.31
 lamp.b.take({source:lamp.u,dmg:.31,push:0})
 assert.equal(lamp.log.find(e=>e.key==='mend').value,Math.round(lamp.p.stat.hp*.15))
 lamp.a.inv=0;lamp.p.hp=lamp.p.stat.hp*.3
 lamp.b.take({source:lamp.u,dmg:.31,push:0})
 assert.equal(lamp.log.filter(e=>e.key==='mend').length,1)
 assert.equal(fresh(lamp.p).lampCD,45)
 const iron=setup(4),plain=setup(),clock=setup(5)
 for(const q of [iron,plain,clock]){
  q.u.poise=q===clock?1:10;q.u.armor=true
  q.a.cd.fill(5);q.a.gripCd=4.5;q.attack({heavy:true})
 }
 assert(Math.abs((10-iron.u.poise)/(10-plain.u.poise)-1.25)<.001)
 assert(clock.a.cd.every(v=>v===3))
 assert.equal(clock.a.gripCd,2.5)
 let goose=setup(6)
 goose.p.mp=goose.p.focus=0;goose.b.combo=19;goose.attack({i:5})
 assert.equal(goose.p.mp,goose.p.stat.mp*.05)
 assert.equal(goose.p.focus,5)
 const old=setup(7)
 old.p.focus=0;old.attack({i:5,repeat:5})
 assert.equal(old.p.focus,24)
 old.p.equip[4].relic=5
 assert.throws(()=>fresh(old.p))
 console.log('PASS '+keepsakes.length+' relic effects, unique drop rate, replay, salvage and validation. Promotion at '+jobStage)
}finally{Math.random=random}

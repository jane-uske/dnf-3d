import assert from 'node:assert/strict'
import {newHero,derive,mpCost} from './src/book.js'
import {Battle} from './src/battle.js'
import {Collision} from './src/valley.js'
import {cancelWindow} from './src/cancel.js'

function trial(k,hz,mode,skill=0){
 const p=newHero(k,'时机'),w=new Collision(),made=[],confirmed=[],hits=[]
 w.field=()=>0;p.x=p.yaw=p.z=0;p.skill.fill(1);p.lv=6;derive(p,true)
 const b=new Battle(p,w,(evt,q)=>{
  if(evt==='start')made.push(q.m)
  if(evt==='cancelHit')confirmed.push(q)
  if(evt==='hit')hits.push(q)
 })
 const spawn=(x,z)=>b.spawn(0,8,x,z,{display:true,arena:true,cd:6,mult:120})
 const step=()=>b.step(1/hz,{move:false,yaw:0,dir:0,hold:false})
 if(mode!=='whiff'){spawn(.03,1.67);spawn(-.43,2.04)}
 b.press(-1);step()
 const first=b.a.act
 assert.ok(first)
 if(mode==='buffer')b.press(skill)
 for(let f=0;f<hz&&first.next<first.hits.length;f++)step()
 assert.equal(cancelWindow(first),mode!=='whiff')
 if(mode==='noMana')p.mp=0
 if(mode==='cooldown')b.a.cd[skill]=2
 if(mode==='evaporate')b.units.length=0
 if(mode!=='buffer')b.press(skill)
 if(mode==='success')assert.equal(b.queue[0].timing,first)
 for(let j=0;j<hz*1.06;j++)step()
 const did=mode==='success'
 const mark=k+'/'+hz+'/'+mode+'/'+skill
 if(confirmed.length!==(did?1:0))console.log({mark,made:made.map(m=>[m.i,m.t,m.timed,m.hit,m.cancelConfirmed,m.last,m.lastContact,m.next,m.ring,m.bound]),hits:hits.map(h=>h.h.clip),queue:b.queue.map(s=>s.id),current:b.a.act?.i})
 assert.equal(confirmed.length,did?1:0,mark)
 assert.equal(made.length,['noMana','cooldown'].includes(mode)?1:2,mark)
 if(did){
  assert.ok(first.t<first.cancel+.012,mark+' before recovery '+first.t+'/'+first.cancel)
  assert.equal(confirmed[0].refund,Math.min(3,mpCost[skill]),mark+' refund')
  assert.equal(made[1].i,skill)
  assert.ok(made[1].timed&&made[1].cancelConfirmed)
  assert.ok(hits.some(h=>h.m===made[1]))
  if(skill===0)assert.ok(hits.find(h=>h.m===made[1]).h.lift>=9)
 }
 if(mode==='evaporate')assert.ok(made[1].timed&&!made[1].cancelConfirmed)
 if(mode==='whiff'||mode==='buffer')assert.ok(!made[1].timed)
}
let n=0

for(const hz of [30,60,90,120])for(let k=0;k<5;k++){
 for(const mode of ['success','whiff','evaporate','noMana','cooldown','buffer']){trial(k,hz,mode);n++}
 for(const i of [1,2,3]){trial(k,hz,'success',i);n++}
}
console.log('Cancellation passed '+n+' cases')

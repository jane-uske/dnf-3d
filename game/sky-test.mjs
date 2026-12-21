// Real action handlers, with simulated timestamps and no desktop input.
import assert from 'node:assert/strict'
import {Campaign} from './src/campaign.js'
import {Collision} from './src/valley.js'
import {newHero,configureKeys,keys} from './src/book.js'
import {train,mastered,advice,lessonOrder} from './src/practice.js'
import {chase} from './air-case.mjs'
import {screenCue} from './src/commands.js'
import {fresh} from './src/vault.js'
import {flights} from './src/skychain.js'
assert.deepEqual(lessonOrder,[0,1,2,3,4,6,7,5])
const outcomes={timing:0,practice:0,negative:0,resets:0,save:0}
for(const k of [0,1,2,3,4])for(const id of [0,2])for(const hz of [30,60,90,120,144,240]){
 for(const who of [-1,1,3,id?0:2])for(const delay of [0,45,104]){
  let set=false
  const run=chase(k,hz,{lag:delay,xLag:79,id,step:({b,a})=>{
   if(!set&&a.loft&&a.act&&a.act.t<a.act.cancel){
    b.press(who);set=true
    assert(b.queue.find(it=>it.id===who))
   }
  }})
  assert(set)
  assert.equal(run.link,3,JSON.stringify([k,id,hz,who,delay]))
  assert.equal(run.spikes.length,1)
  assert(!run.moves.some(m=>m.i===who&&!m.flight&&who>=0))
  outcomes.timing++
 }
 for(const opts of [{noJump:true},{noAttack:true},{lag:773},{empty:true,jump:197},{wall:1.01,jump:186},{type:11,jump:166},{away:true},{tap:true}]){
  const v=chase(k,hz,{id,...opts,step:({a,target},ms,control)=>{
   if(opts.away)control.dir=Math.atan2(a.x-target.x,a.z-target.z)
  }})
  assert.equal(v.spikes.length,0,JSON.stringify([k,id,hz,opts]))
  outcomes.negative++
 }
 let dodge=false
 const dash=chase(k,hz,{id,lag:22,step:({b,a})=>{
  if(!dodge&&a.loft){
   dodge=true
   b.press('dash')
   assert.equal(b.queue[0].id,'dash')
  }
 }})
 assert(dodge);assert(!dash.spikes.length)
}
console.log('PASS queued inputs, misses, armor, cover, escape and dodges',outcomes.timing,outcomes.negative)
function drill(k,hz,touch,arcade){
 configureKeys(arcade)
 const world=new Collision()
 const p=newHero(k,'风铃')
 p.yard={marks:63,peak:38}
 let saved,pulses=0
 const c=new Campaign(p,world,(ev,q)=>{
  if(ev==='save')saved=fresh(q.p||p)
  if(ev==='combat'&&q.key==='spike')pulses++
 })
 const worldInput={move:false,hold:false,yaw:Math.PI,dir:Math.PI,mouse:!touch}
 const base=()=>[p.hp,p.mp,p.skill.join(','),p.gold,p.k,p.x,p.z,p.main,p.bag.length,p.focus]
 const stamp=base()
 const m=train(c,7)
 assert(!mastered(p.yard,7))
 let lines=[]
 const draw=()=>{
  lines=[]
  m.labels({W:1280,app:{settings:{touch,arcade}},word:t=>lines.push(t),
   cx:{fillRect:(x,y,w,h)=>assert([x,y,w,h].every(Number.isFinite)&&w>=0&&w<=488),createLinearGradient:()=>({addColorStop(){}})}})
  assert(lines.every(t=>t&&!/undefined|NaN/.test(t)))
  if(touch)assert(!/[A-Z]/.test(lines[1]))
 }
 const tick=(n,hold=false)=>{
  const dt=1/hz
  for(let i=0;i<Math.round(n*hz/1000);i++)m.tick(dt,{...worldInput,hold})
  draw()
 }
 assert.equal(c.b.units.length,1)
 assert.equal(m.next,5)
 draw()
 assert(lines[0].includes('7 / 7')&&lines[0].includes(flights[k].name))
 assert(advice(7).includes(keys[0]))
 assert(screenCue(advice(7),keys).includes('跃'))
 c.b.press('jump');tick(131);c.b.press(-1);tick(1343,true)
 assert(!m.pass)
 m.start(7)
 c.b.press(0);tick(214);assert(m.lift)
 c.b.press('jump');tick(1116)
 assert(!m.pass)
 m.start(7)
 c.b.press(0);tick(216);c.b.press('jump');tick(47);c.b.press(-1);tick(1716)
 assert(!m.pass);assert(!mastered(saved.yard,7))
 m.start(7)
 assert(!m.flying&&!m.hitsAbove)
 outcomes.resets+=3
 c.b.press(0);tick(208);c.b.press('jump');tick(47);c.b.press(-1);tick(1070,true)
 assert(m.pass&&m.hitsAbove===3,'pass '+[k,hz,touch,arcade])
 assert.match(lines[0],/修习完成/)
 assert.equal(pulses,1)
 assert(mastered(saved.yard,7))
 m.start(m.next)
 assert.equal(m.id,5)
 m.leave()
 assert.equal(c.p,p)
 assert.deepEqual(base(),stamp)
 assert.equal(saved.yard.marks,63)
 assert.equal(saved.yard.flight,true)
 assert(lessonOrder.slice(0,-1).every(i=>mastered(saved.yard,i)))
 assert(!mastered(saved.yard,5))
 assert.throws(()=>fresh({...saved,yard:{...saved.yard,flight:'false'}}))
 outcomes.save++;outcomes.practice++
}
for(let k=0;k<5;k++)for(const hz of [30,60,90,120,144,240])for(const [touch,arcade] of [[false,false],[true,false],[false,true]])drill(k,hz,touch,arcade)
configureKeys(false)
console.log('PASS follow lesson, touch and keyboard prompts, timestamps, reset, free practice, old and new records',outcomes)


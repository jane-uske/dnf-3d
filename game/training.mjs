import { Campaign } from './src/campaign.js'
import { fresh } from './src/vault.js'
import { Collision } from './src/valley.js'
import { newHero } from './src/book.js'
import { train } from './src/practice.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'

function practice(p,hold=false){
 const log=[],held={move:false,sprint:false,dir:Math.PI,yaw:Math.PI,hold:false}
 const c=new Campaign(p,new Collision(),(e,q)=>{
  if(e==='combat'&&['hit','shatter','evade','hurt','notice'].includes(q.key))
    log.push([c.b.time.toFixed(2),q.key,q.q?.m?.i,q.q?.u?.air?.toFixed(2)])
  if(e==='save')fresh(q.p||c.p)
 })
 c.save()
 const old=c.b,genuine=structuredClone(p)
 let m=train(c,0),done=0
 assert(m&&c.b!==old)
 function step(n){
  for(let i=0;i<n;i++)c.update(1/120,held)
 }
 const tap=(id,n)=>{c.b.press(id);step(n)}
 for(const i of [0,1,2,3,4,5]){
  log.length=0
  m.start(i)
  if(i===0){tap(0,34);tap(1,81)}
  if(i===1){tap(2,101);tap(0,84)}
  if(i===2){tap(3,hold?69:82);held.hold=hold;tap(-1,89);held.hold=false}
  if(i===3){
    step(327);assert(!m.pass,'standing still should not count')
    while(m.beat.fire||m.beat.time<1.139)step(1)
    tap('dash',84)
  }
  if(i===4){tap(2,109);tap(0,45);tap(1,130)}
  if(i===5){tap(4,211);if(c.p.job)tap(5,248);step(59)}
  if(i!==5&&!m.pass)console.log('MISS',i,p.k,p.lv,log.slice(-12),m.hint)
  if(i!==5&&m.pass)done++
  assert(c.p.hp>0);assert.equal(c.p.mp,c.p.stat.mp);assert.equal(c.p.focus,100)
  for(let u of c.b.units)assert(Number.isFinite(u.x+u.z+u.air))
  c.save()
 }
 m.leave()
 assert.equal(c.b,old);assert.equal(c.p,p);assert.equal(c.match,null)
 assert(p.yard.peak>10)
 const outcome=structuredClone(p);delete outcome.yard;delete genuine.yard
 assert.deepEqual(outcome,genuine)
 return done
}
let done=0,total=0
for(let k=0;k<5;k++){
 for(let n=0;n<3;n++){
  let f='../testing/relicsclass'+k+'-'+n+'/save-47.json'
  if(n&&!fs.existsSync(f))f='../testing/artsclass'+k+'-'+n+'/save-47.json'
  if(n&&!fs.existsSync(f))continue
  const p=n?JSON.parse(fs.readFileSync(f)):newHero(k,'训练')
  done+=practice(p)+practice(p,true);total+=10
 }
}
console.log('passed lessons',done,'/',total)
assert(total>=40)
assert.equal(done,total)

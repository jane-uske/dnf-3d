import {visit,statsOf} from './src/appointment.js'
import {Campaign} from './src/campaign.js'
import {dist,angle,rng} from './src/math.js'
import {fresh} from './src/vault.js'
import {Collision} from './src/valley.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const test=(hero='0-1',grade=0,mode=2)=>{
 let r=rng(4423+grade*17+mode*67)
 Math.random=()=>r()
 const p=fresh(JSON.parse(fs.readFileSync('../testing/'+(process.env.SET??'relics')+'class'+hero+'/save-47.json')))
 const maxhp=p.stat.hp
 const w=new Collision()
 w.field=()=>0
 let saved
 const c=new Campaign(p,w,(e,q)=>{if(e==='save')saved=fresh(q.p||c.p)})
 c.a.x=44;c.a.z=20;p.after={...statsOf(p),races:1}
 const initial=fresh(p)
 const m=visit(c,'duel',grade)
 const {b,a}=c,{u}=m.duel
 let old=0,n=0,seen=new Set(),toss=0,hits=0,counters=0,dodged=false
 for(let i=0;i<120*148&&!m.done;i++){
  let reach=dist(a,u),dir=angle(a,u),active=mode>0
  let q=u.act
  if(q){if(q.done)seen.add(q.name)}
  if(m.running&&!(i%11)&&mode>=2){
   if(mode>=3&&q&&!q.done&&q.total-q.delay<.16&&!a.dashCd&&reach<(q.marks[0].r||0)+1){
    b.press('dash',dir+Math.PI/2)
   }else if(!a.dash&&!a.hurt&&reach<(p.k<2||p.k===4?4.35:11)&&(!a.act||a.act.t+.051>=a.act.cancel)){
    for(let s of [5,4,3,1,0,2])if(!a.cd[s]&&(s!==4||c.p.focus>=60)&&c.p.mp>=12){b.press(s,dir);break}
   }
  }
  if(a.air>.31)toss++
  b.lock=u
  c.update(1/120,{dir,yaw:dir,move:active&&reach>(p.k===4?2.15:p.k<2?1.59:6.17),sprint:false,hold:active})
  if(i%241===0)assert(Number.isFinite(u.x+u.z+a.x+a.z))
 }
 assert(m.done)
 let result={h:hero,D:grade,m:mode,t:+m.elapsed.toFixed(1),hero:Math.round(c.p.hp*100/maxhp),vs:Math.round(u.hp*100/u.maxHp),max:c.p.peak,ev:m.duel.dodges,re:m.duel.recoveries,break:m.duel.cut,w:seen.size,fly:(toss/120).toFixed(1)}
 assert.equal(saved.hp,initial.hp)
 assert.equal(saved.after.duels,+m.won)
 assert.equal(saved.after.bouts,1)
 assert.equal(saved.bag.filter(e=>e.relic===7).length,+m.won)
 m.leave()
 assert.equal(c.b.units.some(u=>u.sparring),false)
 if(m.won){
  const coins=saved.gold
  const again=visit(c,'duel',grade)
  again.elapsed=62
  again.complete(true)
  again.leave()
  assert.equal(saved.gold,coins)
  assert.equal(saved.bag.filter(e=>e.relic===7).length,1)
  assert.equal(saved.after.duels,2)
 }
 for(let k of ['hp','mp','ore','peak','equip','cons','kills','side','clears','main','focus','deaths','skill'])assert.deepEqual(saved[k],initial[k],k)
 return result
}
let list=[]
for(let h of (process.env.PLAYERS||'0-1 1-2 2-1 3-2').split(' '))for(let g of [0,1])for(let t of [0,1,2,3])list.push(test(h,g,t))
console.log(Object.keys(list[0]).join(' '))
for(let x of list)console.log(Object.values(x).join(' '))


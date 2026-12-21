import assert from 'node:assert/strict'
import {Battle} from './src/battle.js'
import {newHero,derive,skillName,rankColor} from './src/book.js'
import {CommandBuffer} from './src/commands.js'
import {Collision} from './src/valley.js'
import {Vault} from './src/vault.js'

const memStore=()=>{
 const m=new Map()
 return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}
}

// 1. Vault defaults: non-DNF vs Classic 60 DNF
const prevLib=globalThis.localLibrary
try{
 delete globalThis.localLibrary
 const plainVault=new Vault(memStore())
 assert.equal(plainVault.settings.side,false,'non-DNF side default should be false')
 assert.equal(plainVault.settings.arcade,false,'non-DNF arcade default should be false')
 assert.equal(plainVault.settings.mouseLook,true,'non-DNF mouseLook default should be true')

 globalThis.localLibrary={leaves:{test:true},blade:{poses:{}}}
 const dnfVault=new Vault(memStore())
 assert.equal(dnfVault.settings.side,true,'DNF side default should be true')
 assert.equal(dnfVault.settings.arcade,true,'DNF arcade default should be true')
 assert.equal(dnfVault.settings.mouseLook,false,'DNF mouseLook default should be false')
 assert.equal(dnfVault.settings.hand,true,'DNF hand default should be true')

 // 2. Blade Master names & DNF rarity colors
 const bm=newHero(0,'剑魂测试')
 bm.lv=18;bm.job=1;bm.skill.fill(1);derive(bm,true)
 assert.equal(skillName(bm,1),'五段斩')
 assert.equal(skillName(bm,3),'拔刀斩')
 assert.equal(rankColor(0),'#ffffff')
 assert.equal(rankColor(1),'#68d5ed')
 assert.equal(rankColor(2),'#b36bff')
 assert.equal(rankColor(3),'#ff6be6')
 assert.equal(rankColor(4),'#ffb400')

 const makeBattle=(job=1)=>{
  const p=newHero(0,'剑影')
  p.lv=18;p.job=job;p.skill.fill(1);p.focus=100;p.x=0;p.z=0;p.yaw=0;derive(p,true)
  const w=new Collision();w.field=()=>0
  const events=[]
  const b=new Battle(p,w,(evt,q)=>events.push({evt,q}))
  const step=(hz,ctrl={})=>b.step(1/hz,{move:false,yaw:0,dir:0,hold:false,...ctrl})
  return {p,b,events,step}
 }

 let cases=0
 for(const hz of [30,60,120]){
  // 3. 银光落刃 (Ashe Fork) for Slayer (job=0) and Blade Master (job=1)
  for(const job of [0,1]){
   const {b,events,step}=makeBattle(job)
   const foe=b.spawn(0,18,0,1.5,{display:true,arena:true,cd:99,mult:120})
   const hp0=foe.hp
   b.press('jump')
   for(let f=0;f<Math.round(.11*hz);f++)step(hz)
   assert(b.a.air>0,`expected airborne before asheFork (${job}/${hz})`)
   b.press(-1)
   step(hz)
   assert(b.a.act?.plunge===true,`expected plunge flag (${job}/${hz})`)
   assert(b.a.asheFork!=null,`expected asheFork armed (${job}/${hz})`)
   for(let f=0;f<hz;f++){
    step(hz)
    if(events.some(e=>e.evt==='asheFork'))break
   }
   const af=events.filter(e=>e.evt==='asheFork')
   assert.equal(af.length,1,`asheFork should fire once (${job}/${hz})`)
   assert.equal(b.a.asheFork,null,`asheFork should clear after landing (${job}/${hz})`)
   assert(foe.hp<hp0,`asheFork should damage grounded enemy (${job}/${hz})`)
   assert(foe.air>0||foe.dy>0,`asheFork should lift grounded enemy (${job}/${hz})`)
   // Subsequent normal jump landing must NOT trigger asheFork
   b.press('jump')
   for(let f=0;f<Math.round(1.2*hz);f++)step(hz)
   assert.equal(events.filter(e=>e.evt==='asheFork').length,1,`normal landing must not re-fire asheFork (${job}/${hz})`)
   cases++
  }

  // 4. 剑魂五段斩 (k=0, job=1, i=1) + CANCEL! into 上挑 (i=0)
  {
   const {b,events,step}=makeBattle(1)
   const foe=b.spawn(0,18,0,1.9,{display:true,arena:true,cd:99,mult:200})
   const z0=b.a.z
   b.press(1)
   step(hz)
   const five=b.a.act
   assert(five?.fiveFold===true,`expected fiveFold move (${hz})`)
   let queuedCancel=false
   for(let f=0;f<Math.round(1.8*hz);f++){
    step(hz)
    if(!queuedCancel&&five.next>=five.hits.length&&b.a.act===five&&five.t<five.cancel){
     b.press(0)
     queuedCancel=true
    }
   }
   const fiveHits=events.filter(e=>e.evt==='hit'&&e.q.m===five)
   assert.equal(fiveHits.length,5,`五段斩 should deliver 5 hits (${hz})`)
   assert(b.a.z>z0,`五段斩 should advance forward (${hz})`)
   assert(fiveHits[4].q.h.heavy===true,`五段斩 final hit should be heavy (${hz})`)
   assert(foe.air>0||foe.dy>0||fiveHits[4].q.h.lift>0,`五段斩 final hit should launch (${hz})`)
   assert(queuedCancel,`should have queued cancel into 上挑 (${hz})`)
   const starts=events.filter(e=>e.evt==='start').map(e=>e.q.m)
   assert(starts.length>=2&&starts[1].i===0,`expected 上挑 after 五段斩 (${hz})`)
   assert(starts[1].cancelConfirmed===true,`expected cancelConfirmed on 上挑 (${hz})`)
   cases++
  }

  // 5. 剑魂拔刀斩 (k=0, job=1, i=3): 360° + shatter super armor + heavy hitstop
  {
   const {b,events,step}=makeBattle(1)
   const front=b.spawn(0,18,0,3.2,{display:true,arena:true,elite:true,cd:99,mult:120})
   b.spawn(0,18,-3.2,0,{display:true,arena:true,cd:99,mult:120})
   b.spawn(0,18,3.2,0,{display:true,arena:true,cd:99,mult:120})
   b.spawn(0,18,0,-3.2,{display:true,arena:true,cd:99,mult:120})
   front.armor=true;front.poise=2.5;front.maxPoise=2.5
   let maxStop=0
   b.press(3)
   step(hz)
   const draw=b.a.act
   assert(draw?.drawSword===true,`expected drawSword flag (${hz})`)
   for(let f=0;f<Math.round(1.1*hz);f++){
    step(hz)
    if(b.stop>maxStop)maxStop=b.stop
   }
   const drawHits=events.filter(e=>e.evt==='hit'&&e.q.m===draw)
   assert.equal(drawHits.length,4,`拔刀斩 should hit front/left/right/back (${hz})`)
   assert(events.some(e=>e.evt==='shatter'&&e.q.u===front),`拔刀斩 should shatter super armor (${hz})`)
   assert(maxStop>=.07,`拔刀斩 hitstop should be >= 0.07s (${hz}), got ${maxStop}`)
   cases++
  }

  // 6. 剑魂幻影剑舞 (k=0, job=1, i=4): 9 melee hits + 2 trailing sword-wave echoes = 11
  {
   const {b,step}=makeBattle(1)
   b.spawn(0,18,0,2.2,{display:true,arena:true,cd:99,mult:200})
   b.press(4)
   step(hz)
   const dance=b.a.act
   assert.equal(dance?.i,4)
   assert.equal(dance.hits.length,11,`幻影剑舞 should have 11 hits (${hz})`)
   assert.equal(dance.hits.filter(h=>!h.echo).length,9,`幻影剑舞 should have 9 melee hits (${hz})`)
   assert.equal(dance.hits.filter(h=>h.echo).length,2,`幻影剑舞 should have 2 echo wave hits (${hz})`)
   cases++
  }

  // 7. 剑魂极·鬼剑术·暴风式 (k=0, job=1, i=5): 12 vortex hits, invulnerable, final launch
  {
   const {b,step}=makeBattle(1)
   b.spawn(0,18,0,2.5,{display:true,arena:true,cd:99,mult:200})
   b.press(5)
   step(hz)
   const storm=b.a.act
   assert.equal(storm?.i,5)
   assert.equal(storm.hits.length,12,`暴风式 should have 12 vortex hits (${hz})`)
   assert(storm.inv>0&&b.a.inv>0,`暴风式 should grant invulnerability (${hz})`)
   assert(storm.hits.at(-1).lift>=8,`暴风式 final hit should launch (${hz})`)
   cases++
  }
 }

 // 8. Classic arrow command buffer
 const seqs=[
  [['ArrowDown','ArrowRight'],1],
  [['ArrowUp','ArrowDown'],2],
  [['ArrowDown','ArrowUp'],3],
  [['ArrowUp','ArrowRight','ArrowDown'],4],
  [['ArrowLeft','ArrowDown','ArrowRight'],5],
  [['ArrowLeft','ArrowRight'],-2]
 ]
 for(const [arrows,expected] of seqs){
  const buf=new CommandBuffer()
  let t=100
  for(const a of arrows){buf.add(a,t);t+=80}
  const r=buf.resolve(t+40)
  assert.equal(r?.id,expected,`CommandBuffer ${arrows.join('')} should resolve to ${expected}`)
 }

 console.log(`PASS blade-master-test (${cases} combat scenarios across 30/60/120Hz, ${seqs.length} arrow commands, Vault dual defaults, rank colors)`)
}finally{
 if(prevLib===undefined)delete globalThis.localLibrary
 else globalThis.localLibrary=prevLib
}

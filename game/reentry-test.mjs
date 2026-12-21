import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const tag=process.argv[2]||'doors'
const file=JSON.parse(fs.readFileSync('../testing/class4-1/save-47.json','utf8'))
const {page,errors,browser,shot}=await openGame({width:1170,height:658})
const ready=()=>page.waitForFunction(()=>window.ready&&window.app)
try{
 await ready()
 for(let i=+(process.env.START||0);i<8;i++){
  const state=await page.evaluate(async({file,id})=>{
   app.frozen=true
   app.begin(file,4)
   const {a,p,b,c}=app
   const r=enter(c,id,id===7?0:2)
   if(!r)throw Error('could not enter '+id)
   // Select a boss encounter as a controlled fixture. From here on, play
   // attacks at native tick rate and reload the browser's actual saved data.
   const room=r.graph.rooms.find(t=>t.kind==='B')
   b.warp(room.x,room.z+2.22,Math.PI)
   let hits=0,pulse=0,tracker=b.fire
   b.fire=(k,v)=>{if(k==='hit'){hits++;if(v.m.ring)pulse++}tracker(k,v)}
   const step=(hold=false)=>app.simulate(1/120,{move:false,hold,dir:Math.PI,yaw:Math.PI})
   for(let i=0;i<144&&!r.boss;i++)step()
   if(!r.boss)throw Error('boss absent')
   for(let i=0;i<340&&a.notes!==3;i++)step(true)
   if(a.notes!==3)throw Error('notes '+a.notes+' hp '+r.boss.hp+' total '+hits)
   app.command(1)
   for(let i=0;i<216&&(!pulse||!a.ward||!a.notes);i++)step()
   if(!pulse||!a.ward||!a.notes)throw Error('unconfirmed echo '+[hits,pulse,a.ward,a.notes,r.boss.hp,a.act?.i])
   c.save()
   const saved=app.vault.read(4)
   if(!saved?.journey)throw Error('missing snapshot')
   const probe=async h=>{
    const q=structuredClone(saved)
    Object.assign(q.journey.harmony,h)
    try{await app.vault.import(new Blob([JSON.stringify({format:'WINDWARD',file:q})]));return true}catch{return false}
   }
   if(await probe({notes:9})||await probe({wardTime:60})||await probe({ward:9999,wardMax:2}))throw Error('bad resonance accepted')
   if(!await probe({}))throw Error('rejected legal download')
   const s=saved.journey
   return {id,room:s.room,k:p.k,slot:app.slot,uses:s.uses,health:r.boss.hp,hero:p.hp,notes:a.notes,ward:a.ward,sec:a.wardTime,pulse,hits}
  },{file,id:i})
  assert.ok(!state.uses.includes(-3))
  await page.reload();await ready()
  let q=await page.evaluate(()=>{
   app.frozen=true;app.click('start')
   const {a,p,b,c}=app,r=c.run
   if(!r)throw Error('not restored')
   const now={id:r.id,room:r.current.i,k:p.k,slot:app.slot,uses:[...r.uses],health:r.boss.hp,hero:p.hp,notes:a.notes,ward:a.ward,sec:a.wardTime}
   if(a.act||a.resound||b.hazards.length)throw Error('an attack was repeated')
   const safety=a.inv
   app.lens.snap(a.yaw-Math.PI,5.654,.166)
   for(let i=0;i<25;i++)app.simulate(1/120,{move:false,hold:false,yaw:a.yaw,dir:a.yaw})
   app.lens.step(b,.03);app.draw(.014,.014)
   if(a.wardTime>now.sec-.12||safety<1||r.boss.hp!==now.health)throw Error('improper reset')
   return now
  })
  const {pulse,hits,...before}=state
  assert.deepEqual(q,before)
  await shot(tag+'-'+i)
  console.log('PASS',i,'slot',q.slot,'hits',hits,'echo',pulse,'hp',q.health,'notes',q.notes,'ward',q.ward)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}


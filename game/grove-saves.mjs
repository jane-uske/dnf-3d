import assert from 'node:assert/strict'
import {Vault,fresh} from './src/vault.js'
import {greenRoad,greenPromotion,granWins} from './src/green-road.js'
import fs from 'node:fs'
import path from 'node:path'
const root=process.env.GRAN_PROOF||'../proof/gran'
const load=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'))
const data=new Map(),memory={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
const v=new Vault(memory)
let count=0,invalid=0
async function roundTrip(p){
 assert(v.save(0,p))
 const restored=new Vault(memory).read(0)
 assert.equal(restored.k,p.k)
 assert.equal(restored.name,p.name)
 assert.equal(restored.kills,p.kills)
 assert.equal(restored.job,p.job)
 assert.deepEqual(restored.groveSeen,p.groveSeen)
 assert.deepEqual(restored.groveLog,p.groveLog)
 assert.deepEqual(restored.journey,p.journey)
 const file=new Blob([JSON.stringify({format:'WINDWARD',file:restored})])
 const q=await v.import(file)
 assert.equal(q.lv,p.lv)
 assert.equal(q.main,p.main)
 assert.deepEqual(q.journey,p.journey)
 count++
}
const take=process.env.ROUTE||'route04'
for(const i of greenRoad.keys())for(const state of ['door','boss','cleared']){
 const p=load(take+'/'+i+'-'+state)
 await roundTrip(p)
 if(state==='boss'){
  const boss=p.journey.units.find(q=>q.kind===11)
  assert.equal(boss.artCode,greenRoad[i].art)
  boss.artCode=greenRoad[(i+1)%8].art
  assert.throws(()=>fresh(p));invalid++
 }
 if(state==='cleared')assert(granWins(p,i))
}
for(const [i,source] of [[1,take],[2,process.env.RED_ROUTE||'route05']]){
 const p=load(source+'/post')
 assert.equal(p.job,i);assert.equal(p.lv,18);assert(greenPromotion(p))
 await roundTrip(p)
 const bad=structuredClone(p)
 delete bad.groveLog[7]
 assert.throws(()=>fresh(bad));invalid++
}
const early=load(take+'/0-boss')
delete early.groveSeen
delete early.journey.gran
for(const enemy of early.journey.units)delete enemy.artCode
await roundTrip(early)
console.log('PASS',count,'file and in-memory round trips; eight expeditions, both promotions, legacy first boss,',invalid,'bad records rejected')


import assert from 'node:assert/strict'
import {forms,greenRoad,validLog,granWins,blockedRoad} from './src/green-road.js'
globalThis.window={}
const {chart,members}=await import('./src/routes.js')
let total=0
const seen=new Set()
for(const [gran,m] of greenRoad.entries()){
 const {rooms,spawn,boss}=chart(0,gran)
 assert.equal(spawn.kind,'@')
 assert.equal(boss.name,m.boss)
 let fromDoor=new Set([spawn])
 for(let room of fromDoor)if(room!==boss)for(let b of room.next)fromDoor.add(b)
 for(const room of rooms){
  assert.ok(room.name&&Number.isFinite(room.depth)&&fromDoor.has(room),m.name+' / '+room.name)
  for(const next of room.next)assert.ok(next.next.includes(room))
  if(room.kind!=='B')assert.ok(room.next.some(other=>other.depth===room.depth-1))
  for(let h=0;h<4;h++)for(let unit of members(0,room,h,gran).flat()){
   const form=forms[unit.artCode]
   assert.equal(form.id,unit.id);seen.add(form.artCode)
   if(form.boss){assert.equal(form.name,m.boss);assert.equal(room,boss)}
  }
 }
 total+=rooms.length
 console.log(m.name,rooms.length,'rooms / shortest',spawn.depth)
}
assert.equal(seen.size,Object.keys(forms).length)
const p={lv:18,job:1,clears:[3],groveSeen:{cat:2},groveLog:{7:{time:81,grade:'SS',score:840,wins:2}}}
const number=(x,l,h,int)=>assert.ok(x>=l&&x<=h&&(!int||Number.isInteger(x)))
validLog(p,number)
assert.equal(granWins(p,7),2)
assert.ok(!blockedRoad(p,7,3))
for(const groveSeen of [{xyz:3},{cat:-1},{bull:.5},[]])assert.throws(()=>validLog({...p,groveSeen},number))
console.log('Verified',total,'individually reachable rooms, all',seen.size,'forms, all four tiers and save checks')

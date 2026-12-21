import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Vault,fresh} from './src/vault.js'
import {printed,found,known,habitat,guaranteed} from './src/bestiary.js'
import {newHero} from './src/book.js'
import {chart,members} from './src/routes.js'
import {gates,camps} from './src/valley.js'
import {enemies} from './src/roster.js'
import {story} from './src/story.js'
import {Campaign} from './src/campaign.js'
let inspected=0
for(let id=0;id<gates.length;id++){
 // Independent cross-check. Enumerate every simple route through each
 // difficulty and intersect the creatures actually present in those rooms.
 let mask=(1<<enemies.length)-1,paths=0
 const {spawn,boss}=chart(id)
 for(let hard=0;hard<3;hard++){
  const walk=(room,seen,got)=>{
   const current=members(id,room,hard).flat().reduce((v,u)=>v|1<<u.id,got)
   if(room===boss){paths++;mask&=current;return}
   for(const q of room.next)if(!(seen&1<<q.i))walk(q,seen|1<<q.i,current)
  }
  walk(spawn,1<<spawn.i,0)
 }
 assert(paths>=3)
 assert.equal(mask,guaranteed(id))
 assert(mask&1<<id+11)
 console.log(gates[id].name,paths,'paths',enemies.filter(e=>mask&(1<<e.id)).map(e=>e.name))
 inspected+=paths
}
for(const e of enemies){
 const v=habitat(e.id)
 if(e.id>=19)assert.deepEqual(gates[7],v)
 else if(e.boss)assert.deepEqual(gates[e.id-11],v)
 else assert(camps.some(c=>c[0]===v.x&&c[1]===v.z&&c[3]===e.id))
}
const sample=newHero(0,'旅者')
for(const [n,q] of story.entries()){
 if(q.kind!=='kill')continue
 const p=fresh({...sample,counts:{[n]:1},kills:1})
 assert.equal(printed(p),1)
 assert(known(p,camps[q.camp][3]))
}
for(let k=0;k<5;k++){
 let p=fresh(newHero(k,'风中的信'))
 assert.equal(printed(p),0)
 let count=0
 for(let n=0;n<enemies.length;n++){
  let id=(n*8+k)%enemies.length
  for(let j=0;j<4;j++){
   p.kills++
   assert.equal(found(p,id),!j)
   assert(known(p,id));assert.equal(printed(p),n+1);assert.equal(p.codex.wins[id],j+1)
   assert.equal(p.codex.last,id)
   p=fresh(p);count++
  }
 }
 assert.equal(p.kills,count)
}
const expect=18
let older=0
for(let j=1;j<=9;j++){
 const path='../testing/path'+j+'/complete.json'
 if(!fs.existsSync(path))continue
 const q=JSON.parse(fs.readFileSync(path,'utf8')).file
 delete q.codex
 const p=fresh(q)
 assert.equal(printed(p),expect)
 assert.equal(p.codex.wins.reduce((a,b)=>a+b),0)
 assert.deepEqual(p.codex,fresh(p).codex)
 for(let i=0;i<enemies.length;i++){assert.equal(found(p,i),i>=expect);p.kills++}
 assert.deepEqual(fresh(p).codex.wins,enemies.map(()=>1))
 older++
}
assert(older>0)
{
 const before=fresh(newHero(3,'航星'))
 before.kills=18
 before.codex={last:6,wins:Array(18).fill(1),legacy:0}
 const after=fresh(before)
 assert.equal(printed(after),18)
 assert.deepEqual(after.codex.wins.slice(18),[0,0,0])
}
const p=fresh(sample)
const v=new Vault({getItem(){return null},setItem(){},removeItem(){}})
assert.equal(v.save(0,p),true)
p.kills++;found(p,2);v.save(0,p)
assert.deepEqual(p.codex,v.read(0).codex)
let unsafe=0
for(const x of [null,{},[],8,{last:1},{last:-1},{last:18},{last:21},{wins:Array(20).fill(0)},{wins:Array(22).fill(0)},{last:0},{wins:[]},{wins:Array(18).fill(2)},{wins:Array(18).fill(-1)},{legacy:2**18},{legacy:-1},{legacy:1},{wins:Array(18).fill(.1)},{wins:[...Array(17).fill(0),'x']}]){
 const bad={...p,codex:!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length===0?x:{...p.codex,...x}}
 assert.throws(()=>fresh(bad),/图鉴/)
 await assert.rejects(()=>v.import(new Blob([JSON.stringify({format:'WINDWARD',file:bad})])),/图鉴/)
 unsafe++
}
const world={navigator:{},field:()=>0,push:()=>{}}
const events=[]
const c=new Campaign(fresh(sample),world,(ev,d)=>{if(ev==='found')events.push(d)})
for(const e of enemies)for(let j=0;j<3;j++)c.kill({data:e,x:1,z:1,lv:1})
assert.equal(events.length,enemies.length)
assert.equal(printed(c.p),enemies.length)
assert.deepEqual(events.map(v=>v.n),Array.from({length:enemies.length},(_,i)=>i+1))
assert.deepEqual(c.p.codex.wins,enemies.map(()=>3))
console.log('PASS records',inspected,'routes,',older,'legacy files, rejected',unsafe,'corrupt entries, no repeated unlocks')


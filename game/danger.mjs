import {arrival,intersects,dangers} from './src/tactics.js'
import {Collision} from './src/valley.js'
import assert from 'node:assert/strict'
const w=new Collision()
w.field=()=>0
let trials=0
function run(template,test,tell,damage=tell,wall=false){
 let dt=1/120
 const a={x:0,y:0,z:0,inv:0,air:0,dy:0,...test}
 const e={x:0,z:0,y:.078,life:.355,end:.483,time:0,dmg:10,r:2,yaw:0,shape:'disc',kind:'leap',...template}
 let hits=0
 const b={a,hazards:[e],w:wall?{field:()=>0,ray:()=>.3}:w,take:()=>{if(!a.inv)hits++},fire(){}}
 let eta=arrival(b,e,0)
 assert.equal(eta<1,tell,'arrival '+JSON.stringify([template,test,eta]))
 for(let j=0;j<78;j++){
  a.inv=Math.max(0,a.inv-dt)
  a.dy-=23.6*dt
  a.air=Math.max(0,a.air+dt*a.dy)
  if(!a.air)a.dy=0
  dangers(b,dt)
 }
 assert.equal(hits>0,damage,'damage '+JSON.stringify([template,test]))
 trials++
}
for(let s of [-1,1]){
 run({},{x:2.195*s},true)
 run({},{x:2.261*s},false)
 run({inner:1.3},{x:1.151*s},false)
 run({inner:1.3},{x:1.188*s},true)
 run({shape:'lane',width:1.15},{x:1.376*s,z:1},true)
 run({shape:'lane',width:1.15},{x:1.388*s,z:1},false)
 run({shape:'lane',width:1.15},{x:0,z:-.28},false)
 run({shape:'cone',arc:1.06},{x:1.72*s,z:.6},false)
 run({shape:'cone',arc:1.06},{x:1.72*s,z:.81},true)
 const shot={z:-3.6,life:.181,end:1.3,shape:'shot',kind:'fan',speed:10,r:.28}
 run(shot,{x:.47*s},true)
 run(shot,{x:.53*s},false)
 run(shot,{z:-4.5},false)
 run(shot,{inv:.596},false)
 run(shot,{dy:8.73},true)
 run({...shot,z:-2.57},{dy:8.73},false)
 run(shot,{},false,false,true)
}
for(let kind of ['bite','slash','rush','web','rings','bell','roots','caldera','charge','quake','venom','sweep']){
 run({kind},{dy:8.73},false)
 run({kind},{air:1.2,dy:-3},true)
 run({kind},{inv:.483},false)
 run({kind},{inv:.12},true)
}
for(let kind of ['ice','storm','eclipse','thunder','chime','bolt']){
 run({kind},{dy:8.73},true)
 run({kind},{},false,false,true)
}
// A correct jump over the first part of the impact cannot save a player who
// falls back into a lingering hazard. Already-hit DOTs have an internal cooldown.
run({kind:'venom',dot:true,end:3.4},{dy:8.73},true)
run({kind:'web',dot:false,end:.484},{dy:8.73},false)
run({kind:'web',dot:false,end:.793},{dy:8.73},true)
for(let i=0;i<400;i++){
 const t=i*.017
 const e={x:0,z:0,yaw:t,shape:'cone',arc:.492,r:6}
 const at=(phi,d)=>({x:Math.sin(t+phi)*d,z:Math.cos(t+phi)*d})
 assert(intersects(e,at(.564,4)))
 assert(!intersects(e,at(.593,4)))
 assert(intersects(e,at(-.421,3.7)))
 assert(!intersects(e,at(.18,6.26)))
}
console.log('PASS',trials,'ground edges, lanes, cones, projectiles, jumping, invulnerability and cover; 1600 rotated bounds')

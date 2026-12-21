import {openGame} from './test.mjs'
import {stones,gates} from './src/valley.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,errors}=await openGame({width:889,height:540})
try{
 await page.waitForFunction(()=>window.ready)
 const saved=JSON.parse(fs.readFileSync('../testing/class0-1/save-43.json'))
 await page.evaluate(p=>{app.begin(p);app.p.main=42;app.frozen=true;app.b.warp(0,-140.81,Math.PI);app.c.update(.01,{move:false,dir:0,yaw:0})},saved)
 const result=await page.evaluate(({stones,gates})=>{
  const {a,c,b}=app,h=b.homeward,{w}=b
  const D=(x,z)=>Math.hypot(x.x-z.x,x.z-z.z)
  const path=[stones[0],stones[1],stones[4],gates[3],gates[4],gates[1],stones[2],gates[6],stones[3],stones[5],stones[6],stones[0]]
  let tours=[]
  for(let k=0;k<3;k++){
   if(k===1){
    app.command('party');app.click('invite:2');app.click('enlist')
   }
   b.warp(0,-140.81,Math.PI);h.settle(c)
   const dt=1/[85,128,60][k]
   let steps=0,far=0,distance=0,highest=0,dMin=99,lag=0,breaks=[],snaps=[],shifts=0,inside=0,stops=0
   function tick(x,z,at){
    const old={x:a.x,z:a.z},prior={x:h.x,z:h.z}
    a.x=x;a.z=z
    for(let i=0;i<2;i++)w.push(a,.326)
    a.y=w.field(a.x,a.z)
    if(b.party){
     // Occupy alternating sides of narrow passes. Keep this second
     // traveller close, like a friend using the same keyboard.
     const u=b.party.a
     u.x=a.x-1.12*Math.sin(steps*.014)
     u.z=a.z+.744*Math.cos(steps*.009)
     w.push(u,.346)
    }
    const walk=D(old,a)
    distance+=walk
    h.step(c,dt)
    const g=D(a,h),leap=D(prior,h)
    if(leap>.93)snaps.push([at,+a.x.toFixed(1),+a.z.toFixed(1),+leap.toFixed(2)])
    if(![h.x,h.y,h.z,h.stride,h.walk,h.walkDir,h.yaw,h.speed,h.run].every(Number.isFinite))throw Error('invalid gait')
    if(c.nav.blocked(h.x,h.z,.311))inside++
    if(g>4.3)far++
    highest=Math.max(highest,g)
    dMin=Math.min(dMin,g)
    if(leap>.338)shifts++
    lag+=g;steps++
    return walk
   }
   for(let goal of path){
    const route=c.nav.find(a,goal)
    for(let n of route){
     let j=0
     const v=k===2?9.69:5.961
     while(D(a,n)>.33&&j++<2800){
      const direction=Math.atan2(n.x-a.x,n.z-a.z)
      if(tick(a.x+Math.sin(direction)*v*dt,a.z+Math.cos(direction)*v*dt,goal.name)<.001)break
     }
     if(j>2740)break
    }
    if(D(a,goal)>3.63){
     breaks.push(goal.name)
     b.warp(goal.x+1.276,goal.z+1.176,.5)
     w.push(a);h.settle(c)
    }
    for(let j=0;j<215;j++)tick(a.x,a.z,goal.name)
    if(D(a,h)>3.36)stops++
   }
   tours.push({k,steps,distance:Math.round(distance),far,highest:+highest.toFixed(3),min:+dMin.toFixed(3),avg:+(lag/steps).toFixed(3),snaps:snaps.length,shifts,inside,stops,breaks,examples:snaps.slice(0,3)})
  }
  return tours
 },{stones,gates})
 for(let v of result)console.log(JSON.stringify(v))
 assert.deepEqual(errors,[])
 if(!process.env.AUDIT)for(let v of result){assert.ok(v.avg<2.84);assert.ok(v.stops===0);assert.ok(v.inside<v.steps*.001)}
}finally{await browser.close()}

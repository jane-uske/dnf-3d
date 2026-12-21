import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page,errors}=await openGame({width:960,height:540})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{app.click('start'); app.click('begin');app.frozen=true})
 let results=await page.evaluate(()=>{
  let w=app.b.w
  const blockers=w.local(-3.79,88.01).filter(q=>Math.hypot(q.x+3.79,q.z-88.01)<q.r+3)
  const picks=[],pass=[]
  for(let t=-2;t<=2;t++)for(let s=-2;s<=2;s++){
   let a={x:.63+s*.522,z:92.56+t*.551},x=-15.08,z=83.56
   let j=0,near=false
   for(;j<640;j++){
    let d=Math.hypot(x-a.x,z-a.z)
    if(d<.87){near=true;break}
    a.x+=.092*(x-a.x)/d;a.z+=.092*(z-a.z)/d
    w.push(a,.36)
   }
   if(near)pass.push(j);else picks.push({s,t,...a})
  }
  return {blockers,picks,pass}
 })
 console.log(JSON.stringify(results.blockers),results.pass.length)
 assert.deepEqual(errors,[])
 assert.equal(results.picks.length,0)
}finally{await browser.close()}

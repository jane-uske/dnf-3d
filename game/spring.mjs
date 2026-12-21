import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,errors,shot}=await openGame({width:1280,height:720,url:process.env.BUILD||'../play.html'})
const stem=process.env.STEM||'spring',pic=s=>shot(stem+'-'+s)
const click=async op=>{await page.locator('[data-do="'+op+'"]').first().click({timeout:3500});await page.waitForTimeout(263)}
const wait=t=>page.waitForTimeout(t)
const key=page.keyboard
const mode=+process.argv[2]||0
try{
 await page.waitForFunction(()=>window.ready)
 const {file:p}=JSON.parse(fs.readFileSync('../testing/path1/complete.json'))
 await page.evaluate(p=>{app.begin(p);app.b.warp(44,19.41,-1.86);app.lens.snap(1.168)},p)
 await wait(641)
 await key.press('f');await wait(309);await pic('talk')
 await click('window:appointment');await pic('book')
 await click('compete:race:'+mode);await wait(310)
 await pic('count')
 await key.press('Escape');await wait(344);await pic('pause')
 await key.press('Escape');await wait(168)
 await key.down('w')
 const start=Date.now(),trace=[];let mark=0,jumped=0,burst=0,last=-1
 while(Date.now()-start<28000){
  let r=await page.evaluate(()=>{
   const g=app.c.match,a=app.a,q=g.pin
   return {m:app.modal,x:a.x,z:a.z,yaw:app.lens.yaw,i:g.index,d:q?Math.hypot(q.x-a.x,q.z-a.z):0,t:g.elapsed,leaps:g.leaps,bcd:a.dashCd,air:a.air,done:g.done,won:g.won,rem:g.remaining}
  })
  if(r.m==='matchResult'){await wait(389);await pic('result');break}
  if(r.i!==last||r.t>mark){
   trace.push([r.i,+r.t.toFixed(2),+r.x.toFixed(1),+r.z.toFixed(1),r.leaps,+r.air.toFixed(1)])
   console.log(trace.at(-1));last=r.i;mark=r.t+1
   if(r.t>0&&!r.done)await pic('stage'+r.i)
  }
  if(r.t>.04&&[3,7].includes(r.i)&&jumped!==r.i&&r.d<5.35){await key.press('c');jumped=r.i}
  if(mode&&r.t>.12&&[1,4,6,8,10].includes(r.i)&&r.bcd<.001&&burst!==r.i&&r.d>5){await key.press('ShiftLeft');burst=r.i}
  if(errors.length)throw Error(errors[0])
  await wait(33)
 }
 await key.up('w')
 const state=await page.evaluate(()=>{const r=app.c.match;return {time:r.elapsed,rival:r.rivalTime,leaps:r.leaps,won:r.won,records:r.actual.after}})
 console.log(state)
 assert.equal(await page.evaluate(()=>app.modal),'matchResult')
 assert.equal(state.records.races,1)
 assert.equal(state.leaps,2)
 await click('home')
 const after=await page.evaluate(()=>app.vault.read(0));assert(after)
 assert.deepEqual(after.after,state.records)
 for(let k of ['hp','mp','focus','ore','equip','cons','skill','kills','deaths','main','bag','side'])assert.deepEqual(after[k],p[k],k)
 await pic('returned')
 assert.deepEqual(errors,[])
 console.log('PASS course',mode,'pause, all rings, both springs, recovered full inventory and progress')
}catch(e){console.log(e);await pic('failed');process.exitCode=1}finally{await browser.close()}

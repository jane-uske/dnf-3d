import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page:p,errors}=await openGame({width:+process.env.W||1136,height:+process.env.H||696,seed:61})
try{
 const stamp=Date.now()
 await p.waitForFunction(()=>window.ready,null,{timeout:95000})
 const snap=async n=>{
  await p.waitForTimeout(490)
  console.log('t',Date.now()-stamp,await p.evaluate(()=>[app.page,app.modal,app.p?.main,app.c?.sector,app.audio.song,app.fps,app.view.renderer.info.render.triangles,app.view.renderer.info.memory.textures,Math.round((performance.memory?.usedJSHeapSize||0)/1e6)]))
  await p.screenshot({path:'../shots/wake-'+(process.env.TAG||'tree-')+n+'.png',timeout:85000})
 }
 console.log('ready',Date.now()-stamp)
 await p.evaluate(()=>{app.audio.start();app.goto('create');app.click('arrival')})
 await p.waitForFunction(()=>app.c?.lodge)
 await p.waitForTimeout(1900)
 await snap('inn')
 await p.keyboard.press('f')
 await p.waitForTimeout(1300)
 await snap('host')
 if(process.env.ROOM){
  await p.keyboard.press('Escape')
  await p.evaluate(()=>{app.close();app.c.lodge.swap();app.lens.yaw=Math.PI;app.c.lodge.frame(app.lens,1)})
  await snap('turn')
  await p.evaluate(()=>{app.p.innStyle=0;app.c.lodge.swap();app.lens.yaw=0;app.c.lodge.frame(app.lens,1)})
  await snap('old')
  await p.evaluate(()=>{app.p.innStyle=1;app.c.lodge.swap()})
  await snap('cabin')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'harbor'
const {browser,page,shot,errors}=await openGame({width:+process.env.W||1560,height:+process.env.H||882})
const key=page.keyboard
const wait=t=>page.waitForTimeout(t)
const snap=async(tag,ms=110)=>{await wait(ms);await shot(prefix+'-'+tag)}
const walk=async (code,axis,threshold,more=true,timeout=9000)=>{
 await key.down(code)
 try{
  await page.waitForFunction(([axis,n,c])=>(c?app.a[axis]>=n:app.a[axis]<=n),[axis,threshold,more],{timeout})
 }finally{await key.up(code)}
}
const state=async()=>await page.evaluate(()=>[app.a.x,app.a.y,app.a.z,app.lens.yaw,app.lens.pitch,app.lens.dist,app.fps].map(v=>+v.toFixed(3)))
try{
 await page.waitForFunction(()=>window.ready)
 let saved=JSON.parse(fs.readFileSync('../testing/class0-1/save-47.json'))
 await page.evaluate(([p,q,t])=>{
  app.settings.quality=q;app.apply();p.clock=t
  app.begin(p);app.close()
  app.b.warp(-103.83,26,-Math.PI*.5);app.lens.snap(Math.PI*.5,5.599,.109);app.lens.step(app.b,0);app.c.populate()
  app.hud.clear();app.hud.init();app.c.campTime=app.c.areaTime=0
  window.samples=[]
  function sample(){
   let a=app.a,c=app.view.camera.position
   samples.push([a.x,a.z,a.y,app.lens.dist,app.fps,c.y-app.c.w.field(c.x,c.z),app.modal])
   requestAnimationFrame(sample)
  }
  sample()
 },[saved,+(process.env.DETAIL||2),+(process.env.HOUR||10.1)])
 await snap('east',680)
 for(let x of [-114,-123,-131,-138,-145,-151,-160,-166.1]){
  await walk('w','x',x,false)
  await snap('at'+(-x),235)
  console.log(x,await state())
 }
 await key.down('w');await wait(644);await key.up('w')
 let end=await state()
 assert.ok(end[0]>-167&&end[1]>.541)
 await page.mouse.move(981,434);await page.mouse.down({button:'right'})
 await page.mouse.move(671,521,{steps:14});await page.mouse.up({button:'right'})
 await snap('ship',431);assert.ok(Math.abs((await state())[3]-end[3])>.45)
 await key.press('Home');await wait(418)
 await key.press('v');await snap('memory',416)
 await key.press('v');await wait(287)
 await key.press('Home');await wait(201);console.log('return',await state())
 await walk('s','x',-146,true)
 await snap('stairs',292)
 let samples=await page.evaluate(()=>window.samples)
 const F=col=>samples.map(row=>row[col])
 let diff=F(2).slice(1).map((n,i)=>Math.abs(n-F(2)[i]))
 const start=F(0).findIndex(x=>x< -154),ids=F(0).findIndex(x=>x< -166)
 const dock=F(2).slice(start,ids)
 assert.ok(dock.length&&dock.every(x=>Math.abs(x-.57)<.024))
 console.log('PASS quay walk, rail, free orbit, side and back',samples.length,'frames',Math.min(...F(4).slice(112)),'fps min',Math.min(...F(5)),'clearance, step max',Math.max(...diff))
 assert.deepEqual(errors,[])
} catch(error) {
 console.error('Failed at',await state());await snap('failed');throw error
}finally{await browser.close()}

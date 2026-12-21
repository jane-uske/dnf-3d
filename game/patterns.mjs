// Visual regression fixtures for clearly legible second phase telegraphs.
// Position at a known point and enter the engine's normal phase transition.
import fs from 'node:fs'
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1152,height:+process.env.H||648})
const prefix=process.env.STEM||'pattern'
const save=JSON.parse(fs.readFileSync(process.argv[2]||'../testing/class0-1/save-47.json'))
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(p=>{
  app.frozen=true
  app.begin(p)
  window.bossPose=(id)=>{
   let c=app.c,b=c.b
   if(c.run)c.run.leave(false)
   const r=enter(c,id,1),q=r.graph.boss
   b.warp(q.x,q.z+4.32,Math.PI)
   app.lens.snap(-.28,6.25,.238)
   window.advanceFrame=(n=1)=>{
    for(let i=0;i<n;i++)app.simulate(1/120,{yaw:Math.PI,dir:Math.PI,move:false,sprint:false,hold:false})
   }
   advanceFrame(61)
   let u=r.boss
   u.hp=Math.round(u.maxHp*.511)
   u.x=q.x;u.z=q.z;u.act=null;u.cd=1
   advanceFrame(131)
   app.hud.clear();app.fx.clear()
   advanceFrame(123)
   app.warpTimer=0
   app.draw(.016,.016)
   return [r.id,u.act?.name,u.act?.special,u.poise,u.hp]
  }
 },save)
 for(let id=0;id<7;id++){
  let v=await page.evaluate(n=>bossPose(n),id)
  console.log(v)
  assert(v[2])
  await page.waitForTimeout(341);await shot(prefix+id+'-cast')
  await page.evaluate(()=>{
   let u=app.c.run.boss
   advanceFrame(Math.ceil(120*(u.act.wind-u.act.t))+4)
   app.draw(.016,.016)
  })
  await page.waitForTimeout(153);await shot(prefix+id+'-strike')
 }
 assert.equal(errors.length,0)
}finally{await browser.close()}


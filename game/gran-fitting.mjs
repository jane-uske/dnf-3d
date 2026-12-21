import {openGame} from './test.mjs'
import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {browser,page:p,errors}=await openGame({width:+process.env.W||1536,height:+process.env.H||864,seed:1776})
const dir=path.join(process.env.GRAN_PROOF||'../proof/gran',process.env.TAG||'hero')
fs.mkdirSync(dir,{recursive:true})
p.setDefaultTimeout(60000)
const click=k=>p.locator('[data-do="'+k+'"]').first().click()
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:120000})
 await p.evaluate(()=>app.frozen=true)
 await click('login')
 await p.waitForSelector('[data-do="slot:0"]')
 await click('slot:0')
 await p.waitForSelector('.class-entry')
 if(process.env.PLAIN_RIG==='1')await p.addStyleTag({content:'body > *:not(#world){visibility:hidden!important}'})
 const sample=async(tag,yaw=.41,pose=1,zoom=0)=>{
  console.log(await p.evaluate(({yaw,pose,zoom})=>{
   app.twirl=0;app.rotation=yaw;app.poseId=pose;app.magnify=app.portrait=zoom
   app.tm=2
   app.team.rig.fresh=false
   for(let n=0;n<3;n++)app.draw(.019,.07)
   const g=app.team.rig
   return [g.def.skin,g.def.geo.attributes.position.count,g.def.geo.index.count/3,g.point(21,0,0,1.282).toArray().map(n=>+n.toFixed(3))]
  },{yaw,pose,zoom}))
  await p.waitForTimeout(126)
  await p.screenshot({path:path.join(dir,tag+'.png')})
 }
 await sample('front')
 await sample('back',Math.PI-.312)
 await sample('front0',.346,0)
 await sample('side0',1.571,0)
 await sample('back0',Math.PI+.013,0)
 await sample('face',.41,1,.84)
 await sample('front2',-.36,2)
 await sample('front3',-.36,3)
 for(const job of [1,2]){
  await p.evaluate(j=>{app.c.p.job=j;app.c.p.equip[0].tier=4},job)
  await sample('job'+job,.41)
  await sample('rear'+job,Math.PI-.32)
  await sample('eye'+job,.34,1,.84)
 }
 assert.equal(errors.length,0)
}finally{await browser.close()}

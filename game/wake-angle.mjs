import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page:p,shot,errors}=await openGame({width:+process.env.W||1100,height:+process.env.H||662,seed:123})
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:99000})
 await p.evaluate(()=>{app.frozen=true;app.goto('create');app.click('arrival')})
 for(const [i,angle] of [0,1.014,2.934].entries()){
  await p.evaluate(angle=>{
   const l=app.lens
   const dt=1/120
   for(let j=0;j<284;j++)app.simulate(dt)
   app.warpTimer=0;l.yaw=angle;l.pitch=.174;app.c.lodge.frame(l,1)
   app.draw(.02,.022)
  },angle)
  await p.waitForTimeout(184)
  await shot('wake-angle'+(process.env.TAG||'')+i)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page:p,errors}=await openGame({width:+process.env.W||1280,height:+process.env.H||768,seed:1826})
const tag='wake-'+(process.env.TAG||'raid-')
const snap=async(n,ms=380)=>{
 await p.waitForTimeout(ms)
 await p.screenshot({path:'../shots/'+tag+n+'.png',timeout:75000})
 console.log(n,await p.evaluate(()=>[app.modal,app.audio.song,app.p?.main,app.c.run?.current?.name,app.view.renderer.info.render.triangles]))
}
const click=key=>p.locator('[data-do="'+key+'"]').first().click({timeout:35000})
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:99000})
 await p.evaluate(()=>{
  app.frozen=true;app.audio.start();app.goto('create');app.click('begin')
  app.c.reward({to:3});app.p.main=5
  const o=app.c.pin
  app.b.warp(o.x+2,o.z+2,o.yaw+Math.PI)
  app.open('gate',{o})
 })
 await snap('map')
 await click('raidPin:4')
 assert.equal(await p.locator('[data-do="enter"]').isDisabled(),true)
 await click('raidPin:0')
 await click('enter')
 await snap('intro',140)
 await p.waitForFunction(()=>app.c.run&&!app.busy,null,{timeout:20000})
 await p.evaluate(()=>{app.warpTimer=0;app.bgm(.1);app.lens.step(app.b,0);app.draw(.013,.048)})
 await snap('gate')
 await p.evaluate(()=>{
  let {c,b,lens}=app,r=c.run,q=r.graph.rooms.find(x=>x.kind==='a')
  b.warp(q.x,q.z+5,Math.PI)
  r.arrive(q);r.update(.48)
  lens.snap(0,5.576,.21);lens.step(b,0)
  for(let i=0;i<25;i++)app.simulate(1/90)
  app.bgm(.1);app.draw(.27,.056)
 })
 await snap('path')
 await p.evaluate(()=>{
  let {c,b,lens}=app,r=c.run,q=r.graph.boss
  b.units=[];b.warp(q.x,q.z+5,Math.PI)
  r.arrive(q);r.update(.6)
  lens.snap(0,5.546,.198);lens.step(b,0)
  for(let i=0;i<25;i++)app.simulate(1/90)
  app.bgm(.1);app.draw(.27,.074)
 })
 await snap('boss')
 await p.evaluate(()=>{const r=app.c.run;r.kills=17;r.peak=29;r.tech=17;r.hits=46;r.time=106.2;r.finish()})
 await snap('prize',1643)
 await click('prize:1')
 await snap('flipped',914)
 await p.evaluate(()=>{const r=app.c.run;r.pick(3)})
 assert.equal(await p.evaluate(()=>app.c.run.chosen),1)
 await click('leave')
 assert.equal(await p.evaluate(()=>app.c.run),null)
 assert.deepEqual(errors,[])
 console.log('RAID SCREEN PASS')
}finally{await browser.close()}

import {openGame} from './test.mjs'
import {course,letters} from './src/seamap.js'
import {angle,diff,dist} from './src/math.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const tag=process.argv[2]||'beacon'
const {page,browser,errors,shot}=await openGame({width:+process.env.W||1440,height:+process.env.H||810})
const wait=t=>page.waitForTimeout(t)
const press=async(k,n=155)=>{await page.keyboard.press(k);if(n)await wait(n)}
const click=async s=>{await page.locator('[data-do="'+s+'"]:visible').last().click({timeout:4400});await wait(198)}
const panel=async k=>page.waitForFunction(k=>app.modal===k,k,{timeout:3400})
const pic=async label=>shot(tag+'-'+label)
const state=()=>page.evaluate(()=>{let v=app.voyage,b=v.s;return {x:b.x,z:b.z,yaw:b.yaw,dx:b.dx,dz:b.dz,i:b.stage,v:b.v,r:b.rudder,list:b.found,t:b.time,hit:b.bumps}})
let held=''
async function steering(keys){
 for(let k of held)if(!keys.includes(k))await page.keyboard.up(k)
 for(let k of keys)if(!held.includes(k))await page.keyboard.down(k)
 held=keys
}
async function steer(goal){
 const start=await state(),i=goal.i
 let way=course(start,goal),progress=start.t
 console.log('course',i,way.map(p=>[p.x,p.z]))
 while(true){
  let b=await state()
  if(b.list.includes(i)){
   console.log('letter',i,b.t.toFixed(2),b.hit)
   await steering('');await wait(179);await pic('find'+i);break
  }
  if(b.t-start.t>52)throw Error('failed to find '+i)
  if(b.t-progress>3.49){way=course(b,goal);progress=b.t}
  if(way.length>1&&dist(b,way[0])<2.021)way.shift()
  const p=way[0],d=dist(b,p),speed=d<4.4&&way.length>1?2.341:7.2
  const courseAngle=angle({x:b.x+b.dx*.167,z:b.z+b.dz*.167},p)
  let error=diff(b.yaw,courseAngle)
  let turn=error-.259*b.r
  const keys=(Math.abs(error)<.789&&b.v<speed?'w':'')+(turn>.064?'a':turn<-.064?'d':'')
  await steering(keys)
  await wait(24)
 }
}
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:39000})
 const p=JSON.parse(fs.readFileSync('../testing/path20/complete.json'))
 await page.evaluate(p=>{
  app.begin(p.format==='WINDWARD'?p.file:p)
  app.b.warp(-146.008,24.128,Math.PI)
  app.c.campTime=0;app.p.clock=16.753;app.p.played=200
  app.lens.snap(0,5.132,.196);app.lens.step(app.b,0)
 },p)
 await wait(829)
 await press('f',570);await panel('npc')
 assert.equal(await page.evaluate(()=>app.data.o.key),'beacon')
 await pic('guest');await press('Enter');await press('Escape')
 await panel('')
 await page.evaluate(()=>{app.b.warp(-151.196,25.718,-2.422);app.c.campTime=0;app.lens.snap(.895,5,.174);app.lens.step(app.b,0)})
 await wait(281);await press('f');await press('Enter');await panel('voyage')
 await press('Enter');await panel('voyaging');await wait(777)
 for(let q of letters)await steer(q)
 let b=await state();assert.deepEqual(b.list,[0,1,2,3,4])
 console.log('at last pickup',b)
 await press('Escape');await press('r');await panel('')
 await wait(758)
 assert.equal(await page.evaluate(()=>app.p.sea.laps),0)
 await page.reload();await page.waitForFunction(()=>window.ready,null,{timeout:39000})
 await press('Enter',1476);await panel('')
 assert.deepEqual(await page.evaluate(()=>app.p.sea.found),[0,1,2,3,4])
 await press('f');await press('Enter');await panel('voyage')
 await click('sailcloth:2');await click('readBottle:1');await pic('wardrobe')
 await press('Enter');await panel('voyaging');await wait(936)
 await page.mouse.move(791,412);await page.mouse.down({button:'right'});await page.mouse.move(549,389,{steps:9});await page.mouse.up({button:'right'})
 await pic('red')
 await press('Escape');await press('r');await panel('')
 await page.evaluate(()=>{app.b.warp(-146.008,24.128,Math.PI);app.c.campTime=0;app.lens.snap(0,5,.174);app.lens.step(app.b,0)})
 await wait(481);await press('f',450);await pic('ready');await press('Enter',259);await pic('paid')
 assert.equal(await page.evaluate(()=>app.p.side[15].done),true)
 assert.deepEqual(errors,[])
 console.log('PASS all bottles via W A D, interrupted outing, reload and pay, red sail')
}catch(e){console.error(e,await page.evaluate(()=>[app.modal,app.c?.nearby?.name,app.p?.side,app.p?.sea]));await pic('error');throw e}
finally{await browser.close()}

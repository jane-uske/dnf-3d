// No quest, item or position edits for the trip from the inn to the notice and forge.
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const tag=process.argv[2]||'broadsheet'
const {page,browser,errors,shot}=await openGame({width:1366,height:768})
const key=page.keyboard,pause=t=>page.waitForTimeout(t)
const press=async(k,t=146)=>{await key.press(k);await pause(t)}
const btn=k=>page.locator('[data-do="'+k+'"]').first()
const click=async(k,t=153)=>{await btn(k).click({timeout:4000});await pause(t)}
const picture=async suffix=>{await page.mouse.move(4,4);await pause(208);await shot(tag+'-'+suffix)}
const start=()=>page.waitForFunction(()=>window.ready&&window.app,null,{timeout:35000})
const status=async()=>page.evaluate(()=>{
 const {p,a,c,modal,data,lens}=app
 return {x:a.x,z:a.z,yaw:lens.yaw,near:c.nearby?.name,track:c.track,pin:c.pin?.name,word:c.trackText,
  quest:p.main,done:p.side[0]?.done,ing:p.side[0]?.v,modal,side:lens.side,pos:data?.cursor,gold:p.gold,ore:p.ore,plus:p.equip[0].plus}
})
const held=new Set()
const keys=async list=>{
 for(const k of held)if(!list.includes(k)){await key.up(k);held.delete(k)}
 for(const k of list)if(!held.has(k)){await key.down(k);held.add(k)}
}
const walk=async (x,z,want)=>{
 try{
  for(let t=0;t<124;t++){
   const r=await status()
   if(r.near===want)return
   const to=await page.evaluate(([x,z])=>app.c.nav.route(app.a,{x,z})[0]||{x,z},[x,z])
   const a=Math.atan2(to.x-r.x,to.z-r.z)-r.yaw
   await keys([['s'],['s','d'],['d'],['w','d'],['w'],['w','a'],['a'],['s','a']][(Math.round(a*4/Math.PI)%8+8)%8])
   await pause(61)
  }
  throw new Error('Could not approach '+want)
 }finally{await keys([]);await pause(290)}
}
try{
 await start();await click('start',512);await click('begin',1206)
 assert.equal((await status()).side,false)
 const board=()=>walk(5.614,114.124,'村口告示板')
 await board()
 await picture('arrival');await press('f',312)
 assert.equal((await status()).modal,'notice')
 await picture('bill')
 await press('ArrowRight');assert.equal((await status()).pos,1)
 await press('3');assert.ok(await btn('followPoster').isDisabled())
 await press('Enter');assert.equal((await status()).modal,'notice')
 await click('poster:0');await click('allJobs');assert.equal((await status()).modal,'log')
 await press('Escape');assert.equal((await status()).modal,'notice')
 await press('f',430)
 const r=await status();assert.equal(r.track,0);assert.equal(r.pin,'铁卢')
 console.log('Marked from notice',r)
 await page.reload();await start();await click('start',902)
 assert.equal((await status()).track,0)
 await walk(7.9,119.6,'铁卢');await press('f',413)
 assert.equal((await status()).modal,'npc')
 await click('side:0')
 const s=await status();assert.equal(s.done,false)
 await click('window:forge',353);await click('smith',1270)
 const f=await status()
 assert.equal(f.plus,1);assert.equal(f.gold,s.gold-46)
 await press('Escape')
 if((await status()).modal!=='npc')await press('f',303)
 await picture('settle')
 await click('side:0')
 const t=await status()
 assert.equal(t.done,true);assert.equal(t.quest,0);assert.equal(t.track,null)
 assert.equal(t.gold,f.gold+96);assert.equal(t.ore,f.ore+5)
 assert.ok(await btn('side:0').isDisabled())
 await press('Escape')
 await board();await press('f',290);await press('1');await picture('done')
 assert.equal(await page.locator('.pinned-notice.selected em').innerText(),'已交付')
 await click('followPoster')
 assert.equal((await status()).modal,'log')
 await press('Escape');await press('Escape')
 await page.reload();await start();await click('start',930)
 const saved=await status()
 assert.equal(saved.gold,t.gold);assert.equal(saved.done,true);assert.equal(saved.quest,0)
 console.log('PASS from creation via WASD and F, arrow, number keys and clicks, level gate, log, tracking, smith +1, paid once, two reloads',saved)
 // Load a real route save and position the character in front of the city board to test the second set of requests.
 await page.evaluate(p=>{
  app.begin(p.file||p);app.b.warp(36.28,10.057,-2.74);app.lens.snap(.44,4.8,.116);app.lens.step(app.b,0)
 },JSON.parse(fs.readFileSync('../testing/class0-1/save-47.json')))
 await pause(642);await press('f',359)
 assert.equal((await status()).modal,'notice')
 for(let i=1;i<=4;i++){
  await press(String(i))
  assert.equal((await status()).pos,i-1)
  assert.ok(await page.locator('.board-lower').evaluate(n=>n.scrollWidth<=n.clientWidth))
 }
 await picture('city')
 await press('Enter')
 assert.equal((await status()).pin,'柯尔')
 console.log('PASS city notices and route to tavern')
 assert.deepEqual(errors,[])
}catch(err){console.error(err,await status().catch(()=>null));await shot(tag+'-error');process.exitCode=1}
finally{await browser.close()}

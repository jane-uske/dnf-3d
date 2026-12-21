import {openGame} from './test.mjs'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import {inRiver} from './src/valley.js'
import {duration,progress,roadTime} from './src/postroad.js'
const tag=process.argv[2]||'wheels'
const {browser,page,errors,shot}=await openGame({width:+process.env.W||1256,height:+process.env.H||730})
const press=k=>page.keyboard.press(k),wait=ms=>page.waitForTimeout(ms)
async function check(modal){
 await page.waitForFunction(m=>app.modal===m,modal,{timeout:2700})
}
const click=op=>page.locator('[data-do="'+op+'"]').first().click({timeout:3200})
const ready=()=>page.waitForFunction(()=>window.ready,null,{timeout:18000})
async function where(){
 const v=await page.evaluate(()=>{
  const {a,p,fleet,modal,vault,slot,b,c}=app,q=vault.read(slot)
  return {x:a.x,z:a.z,yaw:a.yaw,home:p.home,k:p.k,near:c.nearby?.name,modal,to:fleet.route,player:p.lv,map:p.known,duo:!!b.party,second:b.party?Math.hypot(a.x-b.party.a.x,a.z-b.party.a.z):0,saved:q?[q.x,q.z,q.home,q.main]:null}
 })
 console.log(v)
 return v
}
async function saved(correct){
 const p=await where()
 assert(!p.modal&&p.saved&&p.saved[0]===p.x&&p.saved[1]===p.z&&p.saved[2]===p.home&&!inRiver(p.x,p.z))
 if(correct!=null)assert.equal(p.home,correct)
 if(p.duo)assert(p.second<4)
 const ok=await page.evaluate(()=>app.team.rig.node.visible&&app.team.rig.shade.visible&&!app.ui.hidden&&!document.body.classList.contains('riding'))
 assert(ok)
 return p
}
async function again(exit){
 await page.reload();await ready()
 await click('start');await page.waitForFunction(()=>app.playing,null,{timeout:3200});await wait(357)
 const start=await where()
 assert.equal(start.x,exit.x);assert.equal(start.z,exit.z);assert.equal(start.home,exit.home)
 return start
}
async function board(i=0,quick=false){
 await page.evaluate(id=>{
  const {b,lens,c}=app
  app.close()
  const yaw=id?1.6:-1.53
  b.warp(id?41.44:-.618,id?27.581:131.84,yaw)
  lens.snap(id?-.829:2.531,6.021,.23);lens.step(b,0)
  c.nearby=c.nearest()
 },i)
 await wait(189)
 await press('f');await check('coach')
 if(quick){await click('depart:skip');await check('');await wait(280);return}
 await press('f');await check('ride')
}
async function photo(id){
 const ev=page.waitForEvent('download',{timeout:6000});await press('F8')
 const snap=await ev
 await snap.saveAs('../shots/'+tag+'-'+id+'.png')
 assert(fs.statSync('../shots/'+tag+'-'+id+'.png').size>300000)
}
try{
 await ready()
 await click('start')
 await page.locator('#nick').fill('小征')
 await click('begin');await wait(354)
 await page.waitForFunction(()=>app.playing,null,{timeout:2300})
 await press('m');await click('tab:3');await click('dest:3:0');await click('pos');await check('')
 const pinned=await page.evaluate(()=>app.c.auto?.type)
 assert.equal(pinned,'coach')
 await page.keyboard.down('a');await page.keyboard.down('s')
 await page.waitForFunction(()=>app.a.x< -1.4,null,{timeout:1766})
 await page.keyboard.up('a')
 await page.waitForFunction(()=>app.a.z>131,null,{timeout:2400})
 await page.keyboard.up('s')
 await wait(248)
 assert.equal((await where()).near,'风炉城邮车')
 await press('f');await check('coach');await wait(270)
 await shot(tag+'-aboard')
 await press('f');await check('ride')
 await page.waitForFunction(()=>app.fleet.time>.825)
 await press('Space');await wait(100)
 const pause=await page.evaluate(()=>app.fleet.time)
 await press('v');await wait(261)
 assert(await page.evaluate(t=>app.fleet.time===t&&app.fleet.paused&&app.fleet.mode===1,pause))
 await page.mouse.move(497,348);await page.mouse.down();await page.mouse.move(347,415,{steps:8});await page.mouse.up()
 await page.mouse.wheel(0,244)
 assert(await page.evaluate(()=>app.fleet.mode===4))
 await photo('manual')
 await click('wheels:turn')
 await click('wheels:pause')
 const shotTimes=[3.16,6.72,9.71,14.087,17.619,20.76]
 for(let [i,t] of shotTimes.entries()){
  await page.waitForFunction(g=>app.fleet.time>g,t,{timeout:9260})
  await shot(tag+'-onway'+i)
 }
 await page.waitForFunction(()=>app.modal==='',null,{timeout:6300})
 await wait(515)
 const city=await saved(1)
 assert(city.map.includes(1)&&city.player===1&&city.saved[3]===0)
 await shot(tag+'-city')
 await again(city)
 await board(1)
 await page.waitForFunction(()=>app.fleet.time>8.21)
 await press('Escape');await check('');await wait(375)
 const bridge=await saved()
 assert.equal(bridge.player,1)
 await shot(tag+'-left')
 await again(bridge)
 await board(1,true);await saved(0)
 await page.keyboard.down('w')
 await page.waitForFunction(()=>app.c.nearby?.key==='lia',null,{timeout:2700})
 await page.keyboard.up('w')
 await press('f');await check('talk')
 await wait(295)
 await shot(tag+'-firstquest')
 for(let n=0;n<13&&await page.evaluate(()=>app.modal==='talk');n++){
  await press(await page.locator('[data-do="reply:1"]').count()?'2':'f');await wait(198)
 }
 await check('');await wait(260)
 assert.equal(await page.evaluate(()=>app.p.main),1)
 console.log('Met Lia on foot and completed the first quest after returning by coach.')
 await board(0)
 await press('f');await check('');await wait(312);await saved(1)
 const data=JSON.parse(fs.readFileSync('../testing/path8/complete.json','utf8'))
 await page.evaluate(async file=>app.begin(await app.vault.import(new File([JSON.stringify(file)],'duo.json')),1),data)
 await wait(247)
 await board(1)
 assert((await where()).duo)
 await page.waitForFunction(()=>app.fleet.time>1.61);await press('Space')
 await photo('together')
 await page.evaluate(()=>{app.fleet.time=8.122;app.fleet.render(0)})
 await photo('cross')
 await press('Escape');await wait(420);const duos=await saved()
 await again(duos)
 console.log('Reached both stations, saved/reloaded solo and duo departures, F skip, map and driver fast travel, F8 images, Esc walk and auto arrival.')
 if(!process.env.SHORT){
  let count=0,maxStep=0,river=0,stuck=0
  for(let i of [0,1]){
   for(let t=0;t<=duration;t+=.295){
    const {car}=progress(i,roadTime(t).meters)
    let pt=await page.evaluate(([i,t])=>{
     const {fleet:a,c,b,world:w}=app
     app.open('coach',{o:{i,station:i?'风炉城':'榆铃村'}})
     a.begin(i)
     a.time=t;a.render(.01);a.stop(false)
     const h={x:b.a.x,z:b.a.z};w.push(h,.331)
     return [b.a.x,b.a.z,Math.hypot(h.x-b.a.x,h.z-b.a.z)]
    },[i,t])
    maxStep=Math.max(maxStep,Math.hypot(pt[0]-car.x,pt[1]-car.z))
    if(inRiver(pt[0],pt[1]))river++
    if(pt[2]>.003)stuck++
    count++
   }
  }
  console.log({count,maxStep,river,stuck})
  assert.equal(river,0);assert.equal(stuck,0)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',tag)
}catch(e){
 await shot(tag+'-error');await where().catch(()=>{})
 throw e
}finally{await browser.close()}

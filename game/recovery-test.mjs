import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',width:1260,height:767})
const save=JSON.parse(fs.readFileSync('../testing/class0-1/save-5.json','utf8'))
const sleep=ms=>page.waitForTimeout(ms)
const stem=process.argv[2]||'recovery'
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 await page.evaluate(()=>{
  window.damage=()=>{window.ext=app.view.renderer.getContext().getExtension('WEBGL_lose_context');window.ext.loseContext()}
  window.profile=()=>[app.page,app.modal,app.p?.lv,app.p?.hp,app.a?.x,app.a?.z,app.p?.played,app.c?.run?.id,app.c?.run?.current?.i,app.p?.gold]
 })
 async function interrupt(name){
  await sleep(630)
  await page.evaluate(()=>window.damage())
  await page.waitForSelector('#recovery',{timeout:2600})
  const q=await page.evaluate(()=>profile())
  await page.keyboard.press('Escape');await page.keyboard.press('x')
  await sleep(393)
  assert.deepEqual(await page.evaluate(()=>profile()),q)
  if(name==='dungeon'){
   await shot(stem+'-blocked')
   const download=page.waitForEvent('download',{timeout:3000})
   await page.click('[data-do="recoverySave"]')
   const file=JSON.parse(await (await download).createReadStream().then(s=>new Response(s).text())).file
   assert.equal(file.name,save.name)
   assert.equal(file.hp,q[3])
   assert.ok(file.journey)
   assert.equal(file.journey.id,0)
  }
  await page.evaluate(()=>ext.restoreContext())
  await page.waitForFunction(()=>!app.graphicsLost,null,{timeout:6200})
  await sleep(687)
  const now=await page.evaluate(()=>profile())
  if(name!=='create')assert.deepEqual(now,q)
  assert.equal(await page.locator('#recovery').count(),0)
  await shot(stem+'-'+name)
  console.log('RESTORED',name,q[0],q[1],q[2],q[3],q[7],await page.evaluate(()=>window.stats().calls))
 }
 await page.click('[data-do="slots"]')
 await interrupt('tavern')
 await page.locator('[data-do="slot:0"]').first().click()
 await interrupt('create')
 await page.evaluate(p=>app.begin(p),save)
 await interrupt('open')
 await page.keyboard.press('Escape')
 await sleep(370)
 await page.keyboard.press('b')
 await interrupt('bag')
 await page.keyboard.press('Escape')
 await page.evaluate(()=>{app.close();window.enter(app.c,0)})
 await sleep(1431)
 await interrupt('dungeon')
 await page.keyboard.press('Escape')
 await sleep(611)
 assert.equal(await page.evaluate(()=>app.modal),'')
 assert.deepEqual(errors,[])
 console.log('PASS five real loss/restore cycles; paused input blocked, offline backup during interruption valid')
}finally{await browser.close()}

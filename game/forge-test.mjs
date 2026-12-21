// Exercise the actual shop entry, transactions, animation, and page reload.
// Force the final two RNG outcomes only, for the failure and +10 branches.
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const label=process.argv[2]||'tempered'
const {page,browser,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',width:1560,height:920})
const wait=t=>page.waitForTimeout(t)
const btn=k=>page.locator('[data-do="'+k+'"]').first()
const click=async(k,t=125)=>{await btn(k).click({timeout:4100});if(t)await wait(t)}
const snap=async(k)=>{await page.mouse.move(24,42);await wait(123);await shot(label+'-'+k)}
const state=()=>page.evaluate(()=>{
 const p=app.p,e=p.equip[0]
 return [p.gold,p.ore,e.plus]
})
async function visit(){
 await page.evaluate(()=>{
  app.b.warp(6.692,120.38,1.12)
  app.lens.snap(-.88,5.8,.2)
  app.lens.step(app.b,0);app.c.nearby=app.c.nearest()
 })
 await wait(380)
 await page.keyboard.press('f')
 await click('window:forge',400)
 assert.equal(await page.evaluate(()=>app.stage.working&&app.stage.workshop.worker.def.look),1)
 await page.evaluate(()=>{
  const s=window.shop=app.stage.workshop
  const pose=s.pose,sfx=s.audio.ui
  window.framesForge=[];window.sfxForge=[]
  s.pose=function(t){const r=pose.call(s,t);if(s.age<1.304)window.framesForge.push([s.age,r.beat]);return r}
  s.audio.ui=function(k,...a){if(k==='forge'||k==='fail')window.sfxForge.push([k,s.age]);return sfx.call(this,k,...a)}
 })
}
const samples=async(success=true)=>{
 await page.waitForFunction(()=>shop.age>.948&&sfxForge.length>0,null,{timeout:4200})
 const [fs,hits]=await page.evaluate(()=>[framesForge.splice(0),sfxForge.splice(0)])
 console.log('swing',fs.length,fs[0],Math.max(...fs.map(x=>x[1])),hits)
 assert.equal(hits.length,1)
 assert.deepEqual(hits[0],[success?'forge':'fail',.487])
 assert.ok(fs.some(x=>x[0]<.22)&&fs.some(x=>x[1]>.94))
 assert.ok(fs.some(x=>x[0]===.487&&x[1]<.01))
}
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 await click('start',490)
 await click('begin',900)
 await visit()
 await snap('start')
 const [a,b,c]=await state()
 assert.equal(c,0)
 await click('smith',0)
 const [d,e,f]=await state()
 assert.ok(await btn('smith').isDisabled())
 assert.ok(await page.evaluate(()=>!app.box.querySelector('.forge-result')&&app.box.innerText.includes('110')&&!app.box.querySelector('.fit-caption').innerText.includes('+1')))
 await page.evaluate(()=>app.click('smith'))
 assert.deepEqual(await state(),[d,e,f])
 assert.equal(f,1)
 assert.deepEqual([d,e],[a-46,b-1])
 console.log('reloading at',await page.evaluate(()=>shop.age),[a,b,c],[d,e,f])
 await page.reload()
 await page.waitForFunction(()=>window.ready&&window.app)
 await click('start',810)
 assert.deepEqual(await state(),[d,e,f])
 await visit()
 await click('smith')
 assert.deepEqual(await state(),[d,e,f])
 assert.equal(await page.evaluate(()=>app.data.result),null)
 await page.evaluate(()=>{app.p.gold=3000;app.p.ore=155;app.redraw()})
 const fit=page.locator('#fit'),r=await fit.boundingBox()
 await page.mouse.move(r.x+.63*r.width,r.y+.43*r.height)
 await page.mouse.down();await page.mouse.move(r.x+.93*r.width,r.y+.43*r.height,{steps:5});await page.mouse.up()
 assert.ok(await page.evaluate(()=>shop.angle<.23))
 await snap('drag')
 await click('tryFit')
 assert.ok(await page.evaluate(()=>app.data.fitting&&!app.stage.working))
 await snap('fit')
 const extra=await page.evaluate(()=>app.p.equip.find(x=>x&&x.slot>0)?.id)
 if(extra){
  await click('item:'+extra);await click('tryFit');await snap('fitting')
  await click('item:'+await page.evaluate(()=>app.p.equip[0].id))
 }
 await wait(150)
 await click('smith',0);await page.mouse.move(25,39)
 await page.waitForFunction(()=>shop.age>=.508)
 await shot(label+'-hit')
 await samples()
 assert.deepEqual(await state(),[2935,154,2])
 await snap('success')
 await click('smith',0);await samples()
 assert.deepEqual(await state(),[2851,153,3])
 const force=async v=>page.evaluate(v=>{
  const rand=Math.random
  try{Math.random=()=>v;app.click('smith')}finally{Math.random=rand}
 },v)
 await force(.999);await samples(false)
 assert.deepEqual(await state(),[2748,151,3])
 await snap('miss')
 await page.evaluate(()=>{app.win.current.plus=9;app.redraw()})
 await force(.001);await samples()
 assert.deepEqual(await state(),[2531,148,10])
 assert.ok(await btn('smith').isDisabled())
 await page.evaluate(()=>app.click('smith'))
 assert.deepEqual(await state(),[2531,148,10])
 await snap('full')
 await page.keyboard.press('Escape');await wait(320)
 assert.equal(await page.evaluate(()=>!!app.stage.canvas),false)
 assert.deepEqual(errors,[])
 console.log('PASS forge UI, portrait rotation, reload, costs, outcomes, sound, animation')
}finally{await browser.close()}


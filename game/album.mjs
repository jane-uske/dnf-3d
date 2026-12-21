import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const tag=process.env.STEM||'post'
const {page,browser,shot,errors}=await openGame({width:1280,height:720})
const pic=n=>shot(tag+'-'+n),wait=n=>page.waitForTimeout(n)
const tap=async (k,n=139)=>{await page.keyboard.press(k);await wait(n)}
const hit=async (id,n=138)=>{await page.locator('[data-do="'+id+'"]').first().click({timeout:3100});await wait(n)}
async function save(id){
 const next=page.waitForEvent('download',{timeout:5100})
 await hit('photo:save')
 let d=await next
 let file='../shots/'+tag+'-'+id+'.png'
 await d.saveAs(file)
 const im=sharp(file),q=await im.metadata(),s=await im.stats()
 assert(s.channels[0].stdev>20&&s.channels[3].min>245)
 console.log('photo',q.width,q.height,Math.round(s.channels[0].stdev))
 return [q.width,q.height]
}
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(v=>app.begin(v),JSON.parse(fs.readFileSync('../testing/relicsclass0-1/save-47.json')))
 await wait(420);await tap('Escape');await pic('menu')
 await hit('photograph');await pic('tools')
 assert.equal(await page.evaluate(()=>app.modal),'camera')
 const t=await page.evaluate(()=>app.p.played)
 await hit('photo:turn')
 await hit('photo:pose');await hit('photo:pose')
 const mouse=page.mouse
 await mouse.move(739,387)
 await mouse.down();await mouse.move(676,360,{steps:10});await mouse.up()
 await mouse.wheel(0,-163)
 await page.locator('#write-note').fill('那封信，我送到了。')
 await pic('compose')
 assert.deepEqual(await save('gild'),[1920,1080])
 await tap('Tab');assert(await page.locator('#modal').isHidden())
 await pic('hide')
 await tap('Tab');await hit('photo:style');await save('plain')
 await tap('Escape')
 assert.equal(await page.evaluate(()=>app.modal),'')
 assert(Math.abs(await page.evaluate(()=>app.p.played)-t)<.58)
 await tap('h');await hit('window:gym');await hit('drill:0');await tap('z',289)
 await tap('F8',250)
 assert.equal(await page.locator('[data-do="photo:pose"]').count(),0)
 const state=()=>page.evaluate(()=>[app.a.act?.t,app.b.time,app.b.combo,app.b.units[0]?.air,app.p.played])
 let prev=await state()
 await mouse.move(787,461)
 await mouse.down();await mouse.move(582,445,{steps:6});await mouse.up()
 await mouse.wheel(0,131)
 await save('strike')
 assert.deepEqual(await state(),prev)
 await page.setViewportSize({width:1078,height:699});await hit('photo:style')
 await save('second')
 await tap('F8',71);assert.equal(await page.evaluate(()=>app.modal),'')
 await tap('Escape');await hit('home')
 await tap('F8');await hit('photo:reset');await hit('photo:back')
 assert.deepEqual(errors,[])
 console.log('PASS caption, pose, still, resize, turn, hid UI, orbit, PNGs and return')
}catch(e){console.error(e);await pic('failed');process.exitCode=1}finally{await browser.close()}

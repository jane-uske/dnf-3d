// Use the real download of the three-difficulty run, then only the ordinary UI.
import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'shore'
const src=process.env.SOURCE||'../testing/tidesD/complete.json'
const {browser,page,shot,errors}=await openGame({width:+process.env.W||1520,height:+process.env.H||864})
page.setDefaultTimeout(11128)
const wait=n=>page.waitForTimeout(n)
const key=async(k,n=224)=>{await page.keyboard.press(k);await wait(n)}
const click=async(v,n=199)=>{await page.locator('[data-do="'+v+'"]:visible').first().click();await wait(n)}
let held=[]
async function walk(keys=[]){
 for(const k of held)if(!keys.includes(k))await page.keyboard.up(k)
 for(const k of keys)if(!held.includes(k))await page.keyboard.down(k)
 held=keys
}
const ready=()=>page.waitForFunction(()=>window.ready&&window.app)
const pic=async v=>{await page.mouse.move(28,58);await wait(213);await shot(tag+'-'+v)}
try{
 await ready();await click('slots')
 const chooser=page.waitForEvent('filechooser');await click('import:0')
 await(await chooser).setFiles(src)
 await wait(734);await click('slot:0',2000)
 const s=await page.evaluate(()=>[app.p.clears[7],app.p.side[17].done,app.p.codex.wins.slice(18),app.lens.side,app.p.bag.filter(e=>e.relic===8).sort((a,b)=>b.tier-a.tier)[0]?.id??app.p.equip[4]?.id])
 assert.ok(s[0]>=1&&s[1]&&s[2].every(i=>i>0)&&!s[3])
 console.log('start',s)
 await key('b',426)
 await page.fill('#equipment-search','汐星盘')
 await wait(221)
 await click('item:'+s[4])
 await pic('relic')
 if(!await page.evaluate(()=>app.p.equip[4].relic===8))await click('equip:'+s[4])
 assert.equal(await page.evaluate(()=>app.p.equip[4]?.relic),8)
 await key('Escape');await key('p');await click('tab:5')
 assert.equal(await page.locator('.specimen:not(.missing)').count(),21)
 await click('record:18');await pic('card')
 await click('study:2',1278);await pic('strike')
 for(const i of [19,20]){
  await click('record:'+i);await click('study:1',896)
  await pic('field'+i)
 }
 await key('Escape');await key('m')
 await click('tab:0');await click('dest:0:0');await click('go:0',1969)
 for(let i=0;i<130;i++){
  let [x,z,yaw,gate]=await page.evaluate(()=>[app.a.x,app.a.z,app.lens.yaw,app.c.nearby?.type==='inn'])
  if(gate)break
  const a=Math.atan2(-4.523-x,115.839-z)-yaw
  await walk([['s'],['s','d'],['d'],['w','d'],['w'],['w','a'],['a'],['s','a']][(Math.round(a*4/Math.PI)%8+8)%8])
  await wait(79)
 }
 await walk()
 await key('f',2230);await key('m',445);await click('window:inbox');await click('letter:seaWatch')
 const loot=()=>page.evaluate(()=>[app.p.gold,app.p.ore,app.p.receipts.filter(k=>k==='seaWatch').length])
 const before=await loot()
 assert.equal(before[2],0)
 await pic('letter')
 await click('collect',543)
 const after=await loot()
 assert.deepEqual(after,[before[0]+777,before[1]+7,1])
 await key('Escape');await key('Escape')
 if(!await page.evaluate(()=>app.modal))await key('Escape')
 await click('save')
 const event=page.waitForEvent('download');await click('export')
 const file=await event
 const json=JSON.parse(fs.readFileSync(await file.path(),'utf-8')).file
 assert.equal(json.equip[4].relic,8)
 assert.equal(json.codex.wins.length,21)
 assert.ok(json.receipts.includes('seaWatch'))
 await page.reload({timeout:30000});await ready();await click('start',2189)
 await key('m',367);await click('window:inbox');await click('letter:seaWatch')
 assert.equal(await page.locator('[data-do="collect"]').count(),0)
 assert.deepEqual(await loot(),after)
 assert.equal(await page.evaluate(()=>app.p.equip[4].relic),8)
 assert.deepEqual(errors,[])
 console.log('PASS browser import, equipping relic 8 over legacy item, all 21 cards, travel to inn, picking up 777/7 only once, disk export and reload')
}catch(e){
 console.error(e)
 console.log(await page.evaluate(()=>[app?.modal,app?.p?.lv,app?.c?.nearby?.name,app?.a?.x,app?.a?.z,document.querySelector('#overlay')?.innerText?.slice(-115)]))
 await pic('failure')
 throw e
}finally{await browser.close()}


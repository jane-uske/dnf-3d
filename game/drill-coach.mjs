import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
const {page,browser,errors,shot}=await openGame({width:1440,height:810})
const prefix=process.argv[2]||'drill'
const delay=n=>page.waitForTimeout(n)
const press=async(k,ms)=>{await page.keyboard.press(k);if(ms)await delay(ms)}
const click=async op=>{await page.locator('[data-do="'+op+'"]').first().click({timeout:2700});await delay(246)}
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:36000})
 await click('start');await click('begin')
 await delay(650);await press('h',219);await click('window:gym')
 await shot(prefix+'-book')
 await click('drill:6')
 await delay(626)
 await shot(prefix+'-ready')
 const state=()=>page.evaluate(()=>[app.c.match.message,app.c.match.pass,app.a.dashCd,app.a.act?.name,app.hud.motion])
 await press('Shift',578)
 assert.match((await state())[0],/晚了/)
 await shot(prefix+'-late')
 await press('f',419)
 await press('Shift',29);await press('x',467)
 assert.match((await state())[0],/挥空/)
 await press('f',411)
 const dash=async()=>{
  await page.keyboard.down('ArrowUp');await press('Shift',48);await press('x',67);await page.keyboard.up('ArrowUp')
 }
 await dash();await delay(1734)
 assert.match((await state())[0],/断了/)
 await press('f',484)
 await dash();await delay(156);await shot(prefix+'-slash')
 await press('z',457)
 await shot(prefix+'-pass')
 assert((await state())[1])
 await press('Escape',221);await click('home')
 assert.equal(await page.evaluate(()=>app.c.match),null)
 await page.reload();await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 await click('start');assert.equal(await page.evaluate(()=>app.p.yard.marks),32)
 assert.deepEqual(errors,[])
 console.log('PASS coaching, reset, buffered X, Z, grade, restart and save')
}finally{await browser.close()}

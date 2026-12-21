import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page:p,errors,shot}=await openGame({width:+process.env.W||1440,height:+process.env.H||900,seed:239})
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:100000})
 const snap=async name=>{await p.waitForTimeout(650);await shot('wake-'+(process.env.TAG||'')+name);console.log(name)}
 const click=async key=>p.locator('[data-do="'+key+'"]').first().click({timeout:60000})
 await snap('title')
 await click('climate:1')
 await click('archive')
 await snap('desk')
 await click('shelfExit')
 await click('login')
 await snap('slots')
 await click('slot:0')
 await snap('create')
 await click('arrival')
 await p.waitForTimeout(1600)
 await snap('inn')
 await p.keyboard.press('f');await p.waitForTimeout(850)
 await snap('host')
 console.log(await p.evaluate(()=>[app.page,app.modal,app.audio.song,app.c?.p?.name,app.c?.p?.lodge,app.c?.clock,app.lens.side]))
 assert.deepEqual(errors,[])
}finally{await browser.close()}

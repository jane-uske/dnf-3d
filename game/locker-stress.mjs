import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1512,height:+process.env.H||848})
const tag=process.argv[2]||'locker'
const wait=ms=>page.waitForTimeout(ms)
const click=async s=>page.locator('[data-do="'+s+'"]').last().click()
let i=0
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:33000})
 await click('start');await click('arrival');await wait(2012)
 await click('desk:inbox');await click('collect');await click('window:strongbox')
 await page.evaluate(()=>{
  window.evt=[]
  window.addEventListener('click',e=>{
   if(e.target.closest('[data-piece]'))window.evt.push([e.detail,e.timeStamp,performance.now(),app.p.safe.length,app.data.lastPick])
  },true)
 })
 const inHand=await page.evaluate(()=>app.p.bag[0].id)
 for(i=0;i<16;i++){
  const name=i%2?'safe':'bag',dest=i%2?'bag':'safe'
  const element=page.locator('[data-drawer="'+name+'"] [data-piece="'+inHand+'"]')
  await element.dblclick({timeout:3603,delay:i%4*23})
  await page.waitForFunction(([id,key])=>app.p[key].some(item=>item.id===id),[inHand,dest],{timeout:2818})
  const count=await page.evaluate(()=>app.p.safe.length+app.p.bag.length)
  assert.equal(count,1)
  if(i===4){
   await wait(940);await shot(tag+'-stowed')
  }
 }
 console.log('PASS',i,'consecutive double click transactions. No duplicates or lost items.',await page.evaluate(()=>window.evt.slice(-4)))
 assert.deepEqual(errors,[])
}catch(e){
 console.error('step',i,await page.evaluate(()=>window.evt?.slice(-10)))
 await shot(tag+'-fail')
 throw e
}finally{await browser.close()}

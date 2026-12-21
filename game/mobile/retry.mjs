import {lab} from './lab.mjs'
import assert from 'node:assert/strict'
const {p,cdp,shot,begin,delay,btn,tap,log,state,controls,close,fail}=await lab({name:'retry',debug:false,w:375,h:812})
let count=0
try{
 await p.route('**/assets/paint3-*.bin',async r=>{
  count++
  if(count===1)return r.abort('connectionreset')
  if(count===2)return r.fulfill({status:200,contentType:'application/octet-stream',body:Buffer.alloc(2187)})
  return r.continue()
 })
 await cdp.send('Network.enable')
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:2100000,uploadThroughput:550000})
 await begin()
 assert(count===3,'truncated bundle was accepted')
 log('success after retry',count)
 await shot('gate')
 await tap('login',563);await tap('slot:0',805);await tap('arrival',1712)
 await shot('room')
 await p.setViewportSize({width:812,height:375})
 await delay(420)
 await tap('press:talk',448)
 await tap('skip')
 await btn('reply:0').waitFor()
 await tap('reply:0',401);await tap('desk:leave',1412)
 await shot('town')
 const slot=await p.evaluate(()=>JSON.parse(localStorage.getItem('guifeng.wake.02:slot.0')))
 assert.equal(slot.main,1)
 log('quest complete',slot.main,await state())
} catch(e){await fail(e)}finally{await close()}


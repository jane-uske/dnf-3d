import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
import {cdFor} from './src/book.js'
import {CommandBuffer} from './src/commands.js'
const d=new CommandBuffer()
const steps=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']
const probe=(seq,spacing=82,extra=40)=>{
 d.reset()
 seq.forEach((n,i)=>d.add(steps[n],i*spacing))
 return d.resolve((seq.length-1)*spacing+extra)?.id
}
assert.equal(probe([2,1],401),undefined)
assert.equal(probe([2,1],38,410),undefined)
assert.equal(probe([0,2,2],18),undefined)
assert.equal(probe([1,2,3]),5)
assert.equal(probe([3,2,1]),5)
assert.equal(probe([2,3]),1)
assert.equal(probe([0,2]),2)
assert.equal(probe([2,0]),3)
assert.equal(probe([0,1,2]),4)
const {page,browser,shot,errors}=await openGame({width:1280,height:720})
const key=page.keyboard,wait=t=>page.waitForTimeout(t)
const data=JSON.parse(fs.readFileSync('../testing/relicsclass0-1/save-47.json'))
data.focus=100
const load=async()=>{
 await page.evaluate(p=>app.begin(p),data)
 await wait(191)
}
const check=async (id,sequence,manual=true,photo='')=>{
 await load()
 for(let k of sequence){
  if(typeof k==='number')await wait(k)
  else await key.press(k)
 }
 await page.waitForFunction(v=>app.a.cd[v]>0,id,{timeout:1405})
 let {cd,cue}=await page.evaluate(i=>({cd:app.a.cd[i],cue:document.querySelector('#buffs')?.textContent}),id)
 const ideal=cdFor(data,id)*(manual?.92:1)
 assert(cd<=ideal+.0001&&cd>ideal-.39,'cd '+cd+' should be '+ideal)
 assert.equal(!!cue,manual)
 if(photo){await wait(192);await shot(photo)}
 console.log(id,sequence.join(' '),cd.toFixed(2),cue)
}
const open=async op=>{await page.locator('[data-do="'+op+'"]').first().click({timeout:3604});await wait(306)}
try{
 await page.waitForFunction(()=>window.ready)
 await check(0,['z'],false)
 await check(1,['ArrowDown','ArrowRight','z'],true,'gestureE')
 await check(1,['ArrowDown','ArrowLeft','z'])
 await check(2,['ArrowUp','ArrowDown','z'])
 await check(3,['ArrowDown','ArrowUp','z'])
 await check(4,['ArrowUp','ArrowRight','ArrowDown','z'])
 await check(4,['ArrowUp','ArrowLeft','ArrowDown','z'])
 await check(5,['ArrowLeft','ArrowDown','ArrowRight','z'],true,'gestureG')
 await check(0,['ArrowUp','ArrowDown',460,'z'],false)
 await check(0,['s','d','z'],false)
 await key.press('n');await wait(324);await open('hand');await key.press('Escape')
 await check(0,['ArrowDown','ArrowLeft','z'],false)
 await key.press('Escape');await wait(375);await open('window:options')
 await page.locator('[data-setting="arcade"]').check()
 await page.locator('[data-setting="hand"]').check()
 await wait(354);await shot('gesture-settings');await key.press('Escape');await wait(245);await key.press('Escape')
 for(let [i,k] of [...'asdfgh'].entries())await check(i,[k],false)
 await page.evaluate(()=>{app.b.warp(-1.05,120.7,2.97)})
 await wait(267)
 assert((await page.locator('#prompt').textContent()).includes('Enter'))
 await key.press('Enter');await wait(298)
 assert.equal(await page.evaluate(()=>app.modal),'npc')
 await key.press('Escape');await wait(284)
 await key.press('/');await wait(318);await shot('gesture-help')
 assert.equal(await page.evaluate(()=>app.modal),'help')
 await page.reload();await page.waitForFunction(()=>window.ready)
 assert(await page.evaluate(()=>app.settings.arcade&&app.settings.hand))
 assert.deepEqual(errors,[])
 console.log('PASS mirrored commands, cooldown accounting, shortcut fallback, legacy row, talk, help, settings persistence')
}catch(e){console.log(e);await shot('gesture-error');process.exitCode=1}finally{await browser.close()}

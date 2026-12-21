import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page,errors,shot}=await openGame({width:+process.env.W||1840,height:+process.env.H||1060})
const tag=process.argv[2]||'dossier'
try{
 await page.waitForFunction(()=>window.ready)
 await page.click('[data-do=start]')
 const members=await page.locator('.class-entry').count()
 for(let i=0;i<members;i++){
  await page.click('[data-do="class:'+i+'"]')
  await page.mouse.move(10,21)
  await page.waitForTimeout(i===0?2156:1122)
  async function glance(){
   await page.waitForFunction(()=>{
    const blink=((app.tm+app.k*.541)%10.641)
    return [2.143,7.022,9.391].every(t=>blink>t+.17||blink<t-.676)&&app.team.rig.main.uniforms.expression.value.x===0
   })
  }
  await glance()
  await shot(tag+i)
  if(process.argv[3]){
   await page.click('[data-do=portrait]');await page.mouse.move(10,21)
   await page.waitForTimeout(917);await glance();await shot(tag+i+'close')
   await page.click('[data-do=portrait]')
  }
 }
 assert.deepEqual(errors,[])
 console.log('PASS',members,'members')
}finally{await browser.close()}


import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,errors,shot}=await openGame({width:1280,height:720,url:process.env.BUILD||'../play.html'})
const stem=process.env.STEM||'plays'
const click=async s=>page.locator('[data-do="'+s+'"]').first().click({timeout:4300})
try{
 await page.waitForFunction(()=>window.ready)
 await click('start')
 await page.locator('#nick').fill('纸飞机')
 const t=[]
 for(let i=0;i<4;i++){
  await click('class:'+i)
  await page.waitForTimeout(338)
  for(let j=-1;j<=6;j++){
   if(j===-1)await page.keyboard.press('x')
   else await click('try:'+(j<5?j:'5:'+(j-4)))
   const expected=j<=4?j:5
   await page.waitForFunction(([id,k])=>app.trial?.id===id&&app.trial?.k===k&&app.trial?.hits>0,[expected,i],{timeout:2912})
   const st=await page.evaluate(()=>[app.trial.hits,app.trial.t,app.trial.b.a.act?.i,app.trial.rival.air])
   assert(st[0]>0)
   if(j===5){await page.waitForTimeout(337);await shot(stem+i+'-hit')}
   t.push([i,j,st[1].toFixed(2)])
   if(j===1){
    await page.keyboard.press('Escape');assert(await page.evaluate(()=>!app.trial&&app.page==='create'))
   }
   if(j===3)await page.waitForFunction(()=>!app.trial,null,{timeout:6213})
  }
 }
 assert(!await page.evaluate(()=>app.vault.read(0)))
 await click('begin')
 await page.waitForTimeout(1108)
 const p=await page.evaluate(()=>app.vault.read(0))
 assert.equal(p.name,'纸飞机');assert.equal(p.k,3);assert.equal(p.main,0);assert.equal(p.kills,0)
 assert.equal(p.lv,1);assert.equal(p.job,0);assert.equal(p.gold,110);assert.equal(p.bag.length,0)
 assert.deepEqual(p.skill,[1,0,0,0,0,0,0,0])
 assert(!await page.evaluate(()=>app.trial))
 assert.deepEqual(errors,[])
 console.log('PASS '+t.length+' trials, click, cancel, switch class, finish animation and Lv1 data isolation')
}catch(e){console.log(e,await page.evaluate(()=>[app.trial?.k,app.trial?.name,app.trial?.t,app.trial?.hits]));await shot(stem+'-failed');process.exitCode=1}finally{await browser.close()}

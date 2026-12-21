import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import {newHero} from './src/book.js'
import fs from 'node:fs'
import sharp from 'sharp'
const prefix=process.argv[2]||'hearthA'
const {page,browser,shot,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1500,height:878})
const saves=[1,3,2,4].map((n,i)=>{
 const p=JSON.parse(fs.readFileSync('../testing/path'+n+'/complete.json','utf8')).file
 p.name=['折风','绛翎','陆渡','铃兰'][i]
 return p
})
const keeper=process.env.CHIMES?JSON.parse(fs.readFileSync('../testing/'+process.env.CHIMES+'/complete.json','utf8')).file:newHero(4,'守钟行者沉岳')
keeper.name='沉岳'
saves.push(keeper)
if(process.env.MIRROR)saves.reverse()
const snap=async(name,ms=470)=>{await page.waitForTimeout(ms);await shot(prefix+'-'+name)}
const portrait=async(name,button=false)=>{
 const d=page.waitForEvent('download',{timeout:8600})
 if(button)await page.click('[data-do="groupPhoto"]')
 else await page.keyboard.press('F8')
 const path='../shots/'+prefix+'-'+name+'.png'
 await(await d).saveAs(path)
 const m=await sharp(path).metadata()
 assert.equal(m.width,1920);assert.equal(m.height,1080)
}
try{
 await page.waitForFunction(()=>window.ready&&window.app,null,{timeout:28000})
 await page.click('[data-do="slots"]')
 await snap('empty',810)
 if(errors.length)throw new Error(errors[0])
 await page.evaluate(p=>{app.vault.save(0,p);app.goto('slots')},saves[0])
 await snap('solo')
 await portrait('duo')
 await page.evaluate(p=>{p.forEach((v,i)=>app.vault.save(i,v));app.goto('slots')},saves)
 await page.mouse.move(1125,334)
 await snap('full',730)
 for(let i=0;i<4;i++){
  await portrait('group'+i,!!i)
  await page.click('[data-do="tavernPose"]')
 }
 await page.setViewportSize({width:1024,height:768})
 await snap('small',2290)
 await page.setViewportSize({width:1840,height:820})
 await snap('wide',570)
 await page.keyboard.press('ArrowLeft')
 assert.equal(await page.evaluate(()=>app.slot),4)
 await page.keyboard.press('ArrowRight')
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.evaluate(()=>app.slot),1)
 await page.keyboard.press('Enter')
 await page.waitForTimeout(990)
 await snap('loaded')
 const stats=await page.evaluate(()=>({...window.stats(),name:app.p?.name,files:app.vault.list().map(p=>p.name)}))
 assert.equal(stats.name,saves[1].name)
 assert.equal(stats.page,'play')
 assert.deepEqual(stats.files,saves.map(p=>p.name))
 assert.deepEqual(errors,[])
 console.log('Tavern PASS',stats)
}finally{await browser.close()}

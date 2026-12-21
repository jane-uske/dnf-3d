import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1408,height:792})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin');app.a.inv=0;app.hud.clear();app.warpTimer=0
  window.positions=()=>{
   let box=document.querySelector('#interface'),a=document.querySelector('#id-box'),b=document.querySelector('#world')
   return [scrollY,document.documentElement.scrollHeight-innerHeight,box.getBoundingClientRect().top,a.getBoundingClientRect().top,b.getBoundingClientRect().top,box.scrollTop]
  }
 })
 let out=[]
 for(let [w,h] of [[1408,792],[1280,720],[800,600],[360,740]]){
  await page.setViewportSize({width:w,height:h});await page.waitForTimeout(65)
  let r=[w,await page.evaluate(()=>positions())]
  await page.keyboard.press('KeyP')
  await page.waitForTimeout(100)
  await page.keyboard.press('Escape')
  await page.keyboard.press('KeyB');await page.keyboard.press('Escape')
  await page.evaluate(()=>document.querySelector('.orb-n').scrollIntoView({block:'start'}))
  r.push(await page.evaluate(()=>positions()))
  await page.evaluate(()=>window.scrollTo({top:99999,left:0}))
  r.push(await page.evaluate(()=>positions()))
  console.log(JSON.stringify(r));out.push(r)
 }
 assert.equal(errors.length,0)
 assert(out.every(r=>r.slice(1).every(x=>x[0]===0&&x[1]<1&&x[2]===0&&x[3]>0&&x[4]===0&&x[5]===0)))
}finally{await browser.close()}

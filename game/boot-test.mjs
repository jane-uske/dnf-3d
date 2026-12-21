// Time the offline path, including any work before page load.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const tag=process.argv[3]||'boot'
const errors=[],browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-webgl','--enable-unsafe-swiftshader','--enable-precise-memory-info']})
try{
 for(let i=0;i<+(process.env.RUNS||2);i++){
  const page=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||810},offline:true})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',c=>{if(c.type()==='error')errors.push(c.text())})
  await page.addInitScript({content:`
  window.timings=[]
  const log=(...args)=>timings.push([Math.round(performance.now()),...args])
  new PerformanceObserver(list=>{for(const entry of list.getEntries())if(entry.duration>60)log('longtask',Math.round(entry.duration))}).observe({type:'longtask'})
  document.addEventListener('DOMContentLoaded',()=>log('DOM'))
  window.addEventListener('load',()=>log('load'))
  let message='',moment=-1
  const draw=t=>{
   const label=document.querySelector('#progress')?.textContent
   if(label!==message){log('step',label);message=label}
   if(window.ready&&moment<0){log('ready');moment=t}
   if(t-moment<300||moment<0)requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
  `})
  const loc=pathToFileURL(process.argv[2]||'../play.html').href
  let begin=Date.now()
  await page.goto(loc,{waitUntil:'commit'})
  if(i===0&&process.env.SHOTS){
   fs.mkdirSync('../shots',{recursive:true})
   for(let j=0;j<5;j++){
    await page.waitForTimeout(j?202:123)
    const s=Date.now()-begin
    await page.screenshot({path:'../shots/'+tag+'-'+j+'-'+s+'.png'})
    if(await page.evaluate(()=>!!window.ready))break
   }
  }
  await page.waitForFunction(()=>window.ready,null,{timeout:27000})
  await page.waitForTimeout(390)
  const data=await page.evaluate(()=>[performance.getEntriesByType('paint').map(p=>[p.name,Math.round(p.startTime)]),window.timings,(performance.memory.usedJSHeapSize/1048576).toFixed(1)+'MiB',document.querySelector('.splash').getBoundingClientRect().width])
  console.log(tag,i,JSON.stringify(data))
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

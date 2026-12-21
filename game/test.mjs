import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
export async function openGame({url=process.env.BUILD||'../play.html',width=1440,height=900,mobile=false,seed=0}={}) {
 fs.mkdirSync('../shots',{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(process.env.GPU_RENDER?['--enable-gpu','--use-angle=d3d11']:[]),'--enable-webgl','--disable-background-timer-throttling','--disable-renderer-backgrounding','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
 const page=await context.newPage()
 const errors=[]
 page.on('pageerror',err=>{if(!errors.includes(err.message)){errors.push(err.message);console.error('PAGE',err)}})
 const reported=new Set()
 page.on('console',m=>{
  const msg=m.text()
  if(msg.includes('GPU stall'))return
  if(m.type()==='warning'||m.type()==='error'){
   if(reported.has(msg))return
   reported.add(msg)
   if(m.type()==='error'||msg.includes('INVALID_OPERATION'))errors.push(msg)
  }
  console.log(m.type(),msg.slice(0,3000))
 })
 if(process.env.NO_MSAA)await page.addInitScript(()=>window.coverage=0)
 else if(process.env.NO_FEATHER)await page.addInitScript(()=>window.coverage=1)
 if(seed)await page.addInitScript(n=>{
  Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
 },seed)
 await page.goto(pathToFileURL(url).href)
 const shot=async (name='play')=>{await page.screenshot({path:'../shots/'+name+'.png',timeout:65000})}
 return {page,browser,errors,shot}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const {browser,page,errors,shot}=await openGame({width:+process.env.W||1440,height:+process.env.H||900})
 try{
 await page.waitForFunction(()=>window.ready,null,{timeout:18000}).catch(()=>{})
 if(process.argv[3])await page.evaluate(process.argv[3])
 await page.waitForTimeout(+process.env.PAUSE||800)
 await shot(process.argv[2]||'play')
 console.log(await page.evaluate(()=>window.stats?.()||''))
 }finally{await browser.close()}
 if(errors.length)process.exitCode=1
}

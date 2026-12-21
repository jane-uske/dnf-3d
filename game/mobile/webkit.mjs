import {webkit} from 'playwright-core'
import {serve} from './server.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const srv=await serve()
let b
const path='../proof/mobile/wk/'
fs.mkdirSync(path,{recursive:true})
try{
 b=await webkit.launch({headless:true})
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390},deviceScaleFactor:2})
 p.setDefaultTimeout(25000)
 const err=[]
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,305))})
 p.on('pageerror',e=>{err.push(e.message);console.log(e.message,e.stack?.slice(0,150))})
 p.on('requestfailed',r=>{if(!r.url().startsWith('blob:'))console.log('net',r.failure()?.errorText,r.url())})
 const support=await p.evaluate(()=>{const ctx=document.createElement('canvas').getContext('webgl2');return {ua:navigator.userAgent,renderer:ctx?.getParameter(ctx.RENDERER),gl:!!ctx,audio:!!window.AudioContext,mp3:new Audio().canPlayType('audio/mpeg'),webp:!!document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')}})
 console.log(support)
 await p.goto(srv.url+'qa.html',{waitUntil:'load'})
 await p.waitForFunction(()=>window.ready||document.querySelector('#loading button')||document.querySelector('#progress')?.textContent.includes('WebGL'),null,{timeout:93000})
 const snap=async file=>{await p.waitForTimeout(1025);await p.screenshot({path:path+file+'.png',timeout:32000});console.log(file,await p.evaluate(()=>[window.ready,window.app?.page,window.app?.settings?.touch,window.app?.audio.current,window.app?.audio.player!=null,window.app?.audio.ctx?.state,window.app?.audio.nativePlayer?.el?.currentTime,window.app?.audio.nativePlayer?.el?.error?.message,document.querySelector('#progress')?.textContent]))}
 await snap('title')
 if(!await p.evaluate(()=>window.ready)){console.log('Please note browser platform WebGL support',support.gl);process.exitCode=2}else{
  for(let [k,tag] of [['playTheme','intro'],['login','roles'],['slot:0','create'],['arrival','inn'],['desk:leave','town']]){
   await p.locator('[data-do="'+k+'"]:visible').first().tap()
   await snap(tag)
  }
  console.log('Errors',err.length)
 }
} finally{if(b)await b.close();srv.close()}


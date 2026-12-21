// Observe an unmodified, offline release. The browser debugger retains the
// client for read-only measurements; game inputs go through the keyboard.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {proof} from './pack-index.mjs'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
function sourceLocation(file){
 const b=Buffer.alloc(1024*1024),fd=fs.openSync(file,'r'),length=fs.fstatSync(fd).size
 let lineNumber=0,prior=-1
 for(let start=0;start<length;start+=b.length){
  const n=fs.readSync(fd,b,0,b.length,start)
  const body=b.subarray(0,n)
  const hit=body.lastIndexOf('requestAnimationFrame(')
  const found=hit>=0&&body.toString('utf8',hit,hit+110).includes('this.counter++')
  for(let i=0;(i=body.indexOf(10,i))>=0&&(!found||i<hit);i++){lineNumber++;prior=start+i}
  if(found){
   const len=hit+start-prior-1,part=Buffer.alloc(len)
   fs.readSync(fd,part,0,len,prior+1);fs.closeSync(fd)
   return {lineNumber,columnNumber:part.toString('utf8').length}
  }
 }
 fs.closeSync(fd)
 throw Error('No render loop')
}
async function observe(session,file,url){
 const mark=sourceLocation(file)
 console.log('Observe the render loop at',mark)
 await session.send('Runtime.enable')
 await session.send('Debugger.enable',{maxScriptsCacheSize:4194304})
 let timeout
 const captured=new Promise((resolve,reject)=>{
  timeout=setTimeout(()=>reject(Error('No rendered frame seen')),18000)
  session.once('Debugger.paused',async ({callFrames})=>{
   const top=callFrames[0]
   try{
    const {result}=await session.send('Debugger.evaluateOnCallFrame',{callFrameId:top.callFrameId,expression:'this',objectGroup:'view',silent:true,throwOnSideEffect:true})
    await session.send('Debugger.resume')
    await session.send('Debugger.disable')
    resolve(result)
   }catch(e){reject(e)}
  })
 })
 await session.send('Debugger.setBreakpointByUrl',{url,...mark})
 const result=await captured.finally(()=>clearTimeout(timeout))
 const read=async (fn)=>{
  const res=await session.send('Runtime.callFunctionOn',{functionDeclaration:fn.toString(),objectId:result.objectId,returnByValue:true,silent:true})
  if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||'Read error')
  return res.result.value
 }
 const init=await read(function(){return {page:this.page,sound:!!this.audio,software:this.view?.software,fps:this.fps}})
 assert(init.sound&&init.page==='title')
 console.log('Render:',init)
 return read
}
export async function openRelease(file,{width=1280,height=720,record=false,tag='real'}={}){
 const url=pathToFileURL(file).href
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
 args:['--enable-webgl','--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const context=await browser.newContext({offline:true,viewport:{width,height},deviceScaleFactor:1})
 const p=await context.newPage()
 const errors=[],urls=[]
 const folder=path.join(proof,tag)
 fs.mkdirSync(folder,{recursive:true})
 const session=await context.newCDPSession(p)
 try{
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,230))}})
  p.on('request',r=>{if(/^https?:/.test(r.url()))urls.push(r.url())})
  p.setDefaultTimeout(85000)
  if(record)await listen(p,folder)
  await p.goto(url,{timeout:105000})
  await p.waitForFunction(()=>window.ready,null,{timeout:140000})
  assert(!await p.evaluate(()=>window.app||window.enter||window.stats))
  const read=await observe(session,file,url)
  const tape=record?await capture(session,folder,width,height):null
  const finish=async ()=>{
   if(tape){
    await tape.finish()
    const result=await p.evaluate(async()=>window.audioRecord?.finish())
    if(result)fs.writeFileSync(path.join(folder,'clock.json'),JSON.stringify(result,null,2))
   }
   await browser.close()
  }
  return {read,p,errors,urls,folder,finish,browser}
 }catch(e){await browser.close();throw e}
}
async function listen(p,folder){
 const out=path.join(folder,'scene.webm')
 fs.writeFileSync(out,'')
 await p.exposeFunction('emitAudioBlock',s=>{fs.appendFileSync(out,Buffer.from(s,'base64'))})
 await p.addInitScript(()=>{
  const counts=new WeakMap(),startAudio=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   const fired=startAudio.apply(this,args)
   if(this.buffer)counts.set(this.buffer,(counts.get(this.buffer)||0)+1)
   return fired
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(...args){
   const to=connect.apply(this,args)
   if(!window.audioRecord&&this instanceof DynamicsCompressorNode&&to instanceof AudioDestinationNode){
    const c=this.context
    const output=c.createMediaStreamDestination()
    connect.call(this,output)
    const rec=new MediaRecorder(output.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000})
    let pending=Promise.resolve()
    rec.ondataavailable=e=>{
     pending=pending.then(async()=>{
      const data=new Uint8Array(await e.data.arrayBuffer())
      let s=''
      for(let i=0;i<data.length;i+=16000)s+=String.fromCharCode(...data.subarray(i,i+16000))
      await window.emitAudioBlock(btoa(s))
     })
    }
    const start=(performance.timeOrigin+performance.now())/1000,first=c.currentTime
    rec.start(1700)
    window.audioRecord={counts,finish:async()=>{
     const end=(performance.timeOrigin+performance.now())/1000,last=c.currentTime
     await new Promise(resolve=>{rec.onstop=resolve;rec.stop()})
     await pending
     return {start,end,first,last,sampleRate:c.sampleRate}
    }}
   }
   return to
  }
 })
}
async function capture(session,folder,width,height){
 const timestamps=[]
 let final=false,prev=0
 const frames=path.join(folder,'frames')
 fs.mkdirSync(frames,{recursive:true})
 session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
  session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
  const at=metadata.timestamp
  if(!at||at-prev<.024||final)return
  const name=String(timestamps.length).padStart(6,'0')+'.jpg'
  fs.writeFileSync(path.join(frames,name),Buffer.from(data,'base64'))
  prev=at;timestamps.push(at)
 })
 await session.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:width,maxHeight:height,everyNthFrame:1})
 return {finish:async()=>{
  final=true
  await session.send('Page.stopScreencast')
  fs.writeFileSync(path.join(folder,'video.json'),JSON.stringify(timestamps))
  console.log(timestamps.length,'frames in',timestamps.at(-1)-timestamps[0],'seconds')
 }}
}

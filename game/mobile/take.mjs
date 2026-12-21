import path from "node:path"
import fs from "node:fs"
export async function listen(p,folder){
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
export async function capture(session,folder,width,height){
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
 await session.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:width,maxHeight:height,everyNthFrame:1})
 return {finish:async()=>{
  final=true
  await session.send('Page.stopScreencast')
  fs.writeFileSync(path.join(folder,'video.json'),JSON.stringify(timestamps))
  console.log(timestamps.length,'frames in',timestamps.at(-1)-timestamps[0],'seconds')
 }}
}

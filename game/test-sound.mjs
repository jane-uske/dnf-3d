import {openGame} from './test.mjs'
import fs from 'node:fs'
const {page,browser}=await openGame()
let key=process.argv[2]||'forest',len=+(process.argv[3]||6)
try{
 await page.waitForFunction(()=>window.ready)
 const {bits,pk,avg}=await page.evaluate(async([key,len])=>{
  app.frozen=true
  const ctx=new OfflineAudioContext(1,24000*len,24000)
  const sound=new app.audio.constructor()
  sound.play(key);sound.start(ctx);sound.schedule(len)
  if(key==='forest'){
   for(let j=0;j<8;j++)for(let [k,v,r] of [['cut',.4,.94],['kickdrum',.3,1.04],['blade',.23,1.19]])sound.sample(k,v,r,j*.374+1.5)
  }
  const buf=await ctx.startRendering()
  let x=buf.getChannelData(0),peak=0,sum=0,arr=[]
  for(let v of x){sum+=v*v;peak=Math.max(peak,Math.abs(v));arr.push(Math.round(32767*Math.max(-1,Math.min(1,v))))}
  return{bits:arr,pk:peak,avg:Math.sqrt(sum/x.length)}
 },[key,len])
 let h=Buffer.alloc(44+bits.length*2)
 h.write('RIFF');h.writeUInt32LE(h.length-8,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(bits.length*2,40)
 bits.forEach((v,j)=>h.writeInt16LE(v,44+j*2))
 fs.writeFileSync('../shots/'+key+'.wav',h)
 console.log(key,pk,avg)
}finally{await browser.close()}

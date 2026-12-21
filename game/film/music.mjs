import {openGame} from '../test.mjs'
import {music,fps} from './score.mjs'
import fs from 'node:fs'
const dest=process.env.STUDY?'../film/practice-music':'../film/music'
fs.mkdirSync(dest,{recursive:true})
const {page,browser,errors}=await openGame({url:process.env.BUILD||'../film-run.html',width:720,height:405})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:45000})
 await page.evaluate(()=>app.frozen=true)
 const list=process.env.CUES?process.env.CUES.split(',').map(k=>[k,0,(+process.env.MUSIC_SEC||52)*fps]):music
 for(let [key,,n] of list){
  if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
  let data=await page.evaluate(async ([name,secs])=>{
   let seed=454567
   Math.random=()=>(seed=seed*16807%2147483647)/2147483647
   const ctx=new OfflineAudioContext(2,Math.round((secs+2)*48000),48000)
   const s=new app.audio.constructor(),schedule=s.schedule
   s.set(.86,.9,0);s.play(name)
   s.schedule=()=>{}
   s.start(ctx)
   s.schedule=schedule
   // Begin the last act on the second part of the title theme. Resolve on D.
   if(name==='title')s.j=64
   s.next=.009
   s.schedule(secs-.05)
   const buf=await ctx.startRendering(),arr=new Int16Array(buf.length*2)
   for(let j=0;j<2;j++){
    let ch=buf.getChannelData(j)
    for(let i=0;i<ch.length;i++)arr[i*2+j]=Math.round(32767*Math.min(1,Math.max(-1,ch[i])))
   }
   let bytes=new Uint8Array(arr.buffer),chunks=[]
   for(let i=0;i<bytes.length;i+=16384)chunks.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
   return [s.j,btoa(chunks.join(''))]
  },[key,n/fps])
  const raw=Buffer.from(data[1],'base64')
  fs.writeFileSync(dest+'/'+key+'.raw',raw)
  console.log(key,n,'frames',data[0],'beats',raw.length)
 }
 if(errors.length)throw Error(errors.join(' '))
}finally{
 await browser.close()
}

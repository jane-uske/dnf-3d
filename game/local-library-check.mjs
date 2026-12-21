// This independent check plays each supplied file directly in an offline browser.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
const library=process.env.PERSONAL_LIBRARY||(process.env.SOURCE_FOLDER&&path.resolve(process.env.SOURCE_FOLDER,'Music'))
assert(library&&path.isAbsolute(library))
const bench=path.resolve('../proof/lantern')
fs.mkdirSync(bench,{recursive:true})
const html=path.join(bench,'music-player.html')
fs.writeFileSync(html,'<!doctype html><meta charset="utf-8"><title>目录播放检查</title><button>播放</button>')
const file=pathToFileURL(html).href
const list=fs.readdirSync(library).filter(f=>/^[a-z0-9_-]+\.ogg$/i.test(f)).sort()
const input=list.map(name=>({name,bytes:fs.statSync(path.join(library,name)).size,relative:path.relative(bench,path.join(library,name)).split(path.sep).map(encodeURIComponent).join('/')}))
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--mute-audio']})
try{
 const page=await browser.newPage({offline:true}),out=[]
 const net=[]
 page.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())})
 await page.goto(file)
 await page.click('button')
 for(const f of input){
  if(f.bytes<32){out.push({name:f.name,bytes:f.bytes,ignored:true});continue}
  const result=await page.evaluate(async rel=>{
   const a=document.createElement('audio')
   a.volume=.32;a.preload='auto';a.src=new URL(rel,document.baseURI).href
   document.body.append(a)
   let played=false
   a.onplaying=()=>{played=true}
   try{
    const result=await Promise.race([a.play().then(()=>true),new Promise(r=>setTimeout(()=>r(false),5700))])
    const began=performance.now()
    while(a.currentTime<.21&&performance.now()-began<3000)await new Promise(r=>setTimeout(r,38))
    return {file:decodeURIComponent(a.currentSrc.split('/').pop()),duration:+a.duration.toFixed(3),time:+a.currentTime.toFixed(3),decoded:a.webkitAudioDecodedByteCount,state:a.readyState,ok:played&&result&&!a.paused&&!a.error&&!a.muted&&a.volume>0&&a.currentTime>.18}
   }catch(e){return {ok:false,error:e.message,code:a.error?.code}}
   finally{a.pause();a.removeAttribute('src');a.load();a.remove()}
  },f.relative)
  console.log(f.name,result)
  if(!result.ok)throw Error(JSON.stringify(result))
  assert.equal(result.file,f.name)
  out.push({name:f.name,bytes:f.bytes,...result})
 }
 assert.deepEqual(net,[])
 fs.writeFileSync(path.join(bench,'library-check.json'),JSON.stringify({version:browser.version(),tracks:out,net},null,2))
 console.log('PLAYED',out.filter(f=>f.ok).length,'SKIPPED',out.filter(f=>f.ignored).length)
}finally{await browser.close()}

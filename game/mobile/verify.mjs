import fs from 'node:fs'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
const prefix='https://dnf.remi.run/',data='../proof/mobile/',root=data+'site/'
const files=JSON.parse(fs.readFileSync(data+'files.json')).filter(f=>f!=='vercel.json')
const config=JSON.parse(fs.readFileSync(data+'config.json'))
const pending=files.slice().sort((a,b)=>fs.statSync(root+b).size-fs.statSync(root+a).size)
const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
const out={created:new Date().toISOString(),url:prefix,bytes:0,verified:[],errors:[]}
async function get(file){
 const target=prefix+(file==='index.html'?'':file)
 const local=fs.readFileSync(root+file),sha=digest(local)
 for(let n=0;n<3;n++){
  try{
   const r=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(52000)})
   assert.equal(r.status,200)
   const data=Buffer.from(await r.arrayBuffer())
   assert.equal(data.byteLength,local.length,file+' size')
   assert.equal(digest(data),sha,file+' hash')
   const ct=r.headers.get('content-type')
   if(file.endsWith('.js'))assert(ct.includes('javascript'),ct)
   if(file.endsWith('.mp3'))assert(ct.startsWith('audio/'),ct)
   if(file==='index.html'){
    out.headers=Object.fromEntries(['content-type','cache-control','x-robots-tag','referrer-policy','x-content-type-options','etag'].map(k=>[k,r.headers.get(k)]))
    assert(data.toString().includes('归风战记 · 格兰之森'))
    assert(!data.toString().includes('assets/qa-'))
   }
   if(file.includes('assets/game-'))out.cached=r.headers.get('cache-control')
   out.bytes+=data.length
   out.verified.push({file,bytes:data.length,sha,ct})
   if(out.verified.length%30===0)console.log(out.verified.length,'checked')
   return
  }catch(e){
   if(n===2)out.errors.push([file,e.message,e.cause?.code])
   else await new Promise(fn=>setTimeout(fn,900*(n+1)))
  }
 }
}
await Promise.all(Array.from({length:4},async()=>{while(pending.length)await get(pending.shift())}))
const song=config.music.record_18[0]
const test=await fetch(prefix+song,{headers:{range:'bytes=12500-12539'},signal:AbortSignal.timeout(17000)})
out.range={status:test.status,range:test.headers.get('content-range'),matches:Buffer.from(await test.arrayBuffer()).equals(fs.readFileSync(root+song).subarray(12500,12540))}
fs.writeFileSync(data+'online.json',JSON.stringify(out,null,1))
console.log({...out,verified:out.verified.length})
assert.equal(out.errors.length,0)
assert.equal(test.status,206)
assert(out.range.matches)
assert.equal(out.verified.length,files.length)


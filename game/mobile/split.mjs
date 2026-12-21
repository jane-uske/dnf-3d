import fs from 'node:fs'
import crypto from 'node:crypto'
import sharp from 'sharp'
const dir='../proof/mobile',stage=dir+'/input/'
fs.mkdirSync(stage,{recursive:true})
const source=fs.readFileSync('../../outputs/归风战记-幽林来信.html')
if (crypto.createHash('sha256').update(source).digest('hex').toUpperCase()!=='1E386C531DE1F42E69A7F5D40B3F2CF7684CCAE0BC227AD81EA8D4BBF41292F8') throw Error("Please check the release before repacking")
const list={},html=source.toString('utf8')
for (const [,key,mime,data] of html.matchAll(/<script>unpack\("([^"]+)","data:([\w/-]+);base64,([^"]+)"/g)){
 if(!/^[\w-]+$/.test(key))throw Error(key)
 const bytes=Buffer.from(data,'base64')
 fs.writeFileSync(stage+key,bytes)
 const item=list[key]={key,mime,size:bytes.length}
 if(mime.startsWith('image')){
  const {width,height}=await sharp(bytes).metadata()
  Object.assign(item,{width,height})
 }
}
const lib=html.match(/<script>window\.localLibrary=(.+?);document\.currentScript\.remove\(\)<\/script>/)
if(!lib||!list.blade||!list.record_0)throw Error('missing')
const library=JSON.parse(lib[1])
for(const k of ['songs','pictures','effects','pages','leaves'])console.log(k,Object.keys(library[k]).length)
fs.writeFileSync(dir+'/lib.json',JSON.stringify(library))
fs.writeFileSync(dir+'/assets.json',JSON.stringify(list,null,1))
const groups={}
for(const a of Object.values(list))(groups[a.width?a.width+'x'+a.height:a.key.includes('record_')?'audio':a.mime]??=[]).push(a.key)
console.log(Object.keys(list).length)
for (const [g,names] of Object.entries(groups))console.log(g,names.length,(names.reduce((s,v)=>s+list[v].size,0)/1048576).toFixed(1),g==='audio'?'':names.join(' '))


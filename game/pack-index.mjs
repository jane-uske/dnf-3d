// Use only the published byte ranges and readable media records of local
// material supplied by the player. This reader never opens the assets for writing.
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
export const base=process.env.SOURCE_FOLDER
export const proof=path.resolve('../proof/lantern')
export function packageList(kind){
 const folder=path.join(base,kind==='sound'?'SoundPacks':'ImagePacks2')
 return fs.readdirSync(folder).filter(s=>/\.npk$/i.test(s)).map(s=>s.slice(0,-4)).sort()
}
export function archive(name){
 if(!/^[\w ().-]+$/.test(name)||name.includes('..'))throw Error('Invalid package id')
 const dir=path.join(base,name.startsWith('sounds_')?'SoundPacks':'ImagePacks2')
 const file=fs.readdirSync(dir).find(v=>v.toLowerCase()===name.toLowerCase()+'.npk')
 if(!file)throw Error('No supplied archive '+name)
 const fd=fs.openSync(path.join(dir,file),'r'),length=fs.fstatSync(fd).size
 const read=(at,n)=>{
  if(n<0||at<0||n>96*1024*1024||at+n>length)throw Error('Invalid media range')
  const b=Buffer.alloc(n)
  if(fs.readSync(fd,b,0,n,at)!==n)throw Error('Incomplete record')
  return b
 }
 const header=read(0,20),count=header.readUInt32LE(16)
 if(header.toString('ascii',0,15)!=='NeoplePack_Bill'||count>50000||20+264*count>length)throw Error('Unsupported archive')
 const entries=[]
 for(let i=0;i<count;i++){
  const meta=read(20+264*i,8),offset=meta.readUInt32LE(0),size=meta.readUInt32LE(4)
  const ok=offset>=20+264*count&&size>0&&offset+size<=length
  entries.push({i,bytes:size,read:(n=size,sub=0)=>{
   if(!ok||sub<0||sub+n>size)throw Error('Record out of bounds')
   return read(offset+sub,n)
  },ok})
 }
 return {file,length,entries,close:()=>fs.closeSync(fd)}
}
export function usePack(name,fn){
 const a=archive(name)
 try{return fn(a)}finally{a.close()}
}
export function mediaInfo(r,comment=false){
 const sz=r.bytes
 if(!r.ok||sz<8)return {kind:'empty'}
 const b=r.read(Math.min(sz,comment?2048:96))
 if(b.toString('ascii',0,4)==='OggS'&&b.toString('ascii',29,35)==='vorbis'){
  const rate=b.readUInt32LE(40),channels=b[39],tail=r.read(Math.min(65536,sz),Math.max(0,sz-65536))
  const offset=tail.lastIndexOf('OggS')
  const seconds=offset>=0&&offset+14<=tail.length?Math.round(Number(tail.readBigUInt64LE(offset+6))/rate*1000)/1000:null
  const meta={kind:'vorbis',rate,channels,seconds}
  if(comment){
   const i=b.indexOf(Buffer.from('\x03vorbis'))
   if(i>=0&&i+11<b.length){
    const end=i+11+b.readUInt32LE(i+7)
    if(end+4<b.length){
     const tags=b.readUInt32LE(end);let j=end+4
     meta.tags=[]
     for(let k=0;k<Math.min(tags,24)&&j+4<=b.length;k++){
      const len=b.readUInt32LE(j);if(len>450||j+4+len>b.length)break
      meta.tags.push(b.toString('utf8',j+4,j+4+len));j+=4+len
     }
    }
   }
  }
  return meta
 }
 if(b.toString('ascii',0,15)==='Neople Img File'&&sz>=32)return {kind:'img',v:b.readUInt32LE(24),frames:b.readUInt32LE(28)}
 if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WAVE')return {kind:'wave'}
 if(b.toString('ascii',1,4)==='PNG')return {kind:'png'}
 return {kind:'other'}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const byName={},totals={},report={}
 for(const kind of ['sound','art']){
  const packages=packageList(kind)
  for(const name of packages){
   usePack(name,pack=>{
    const entries=pack.entries.map(r=>({i:r.i,bytes:r.bytes,...mediaInfo(r,kind==='sound')}))
    byName[name]=entries
    for(const entry of entries){
     const key=entry.kind+(entry.v||'')
     totals[key]=(totals[key]||0)+1
    }
   })
  }
  report[kind]=packages.length
 }
 fs.mkdirSync(proof,{recursive:true})
 fs.writeFileSync(path.join(proof,'index.json'),JSON.stringify({report,totals,byName}))
 console.log(report,totals)
 for(const key of ['sounds_mon_act1','sounds_mon_combat','sounds_char_swordman_weapon','sounds_ui_common_result','sounds_ui_common_click'])console.log(key,byName[key]?.[0])
}

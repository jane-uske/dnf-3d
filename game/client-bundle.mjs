// Optional offline edition from the player's explicitly supplied sources.
import {trimmings,createPages} from './gran-pack.mjs'
import {bladeTrack} from './blade-track.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {usePack,mediaInfo,proof} from './pack-index.mjs'
import {rgbaFrame,imageOf} from './pack-frame.mjs'
import {effects,paintings} from './client-picks.mjs'
const script=s=>'<script>'+s.replace(/<\/script/ig,'<\\/script')+';document.currentScript.remove()</script>\n'
export async function clientBundle(root){
 if(!root)return ''
 const folder=path.join(root,'Music')
 const lib={songs:[],effects:[],skipped:[],pictures:[],blade:bladeTrack()}
 const embedded=[]
 const add=(id,data,type)=>{
  const input='data:'+type+';base64,'+data.toString('base64')
  embedded.push(script('unpack('+JSON.stringify(id)+','+JSON.stringify(input)+',0.31)'))
 }
 const names=fs.readdirSync(folder,{withFileTypes:true}).filter(v=>v.isFile()&&/^[a-z0-9_-]+\.ogg$/i.test(v.name)).map(v=>v.name).sort()
 if(names.length>100)throw Error('Check the selected music folder')
 for(const name of names){
  const item=path.join(folder,name),bytes=fs.statSync(item).size
  if(bytes<32){lib.skipped.push({name,bytes});continue}
  if(bytes>24*1024*1024)throw Error('Music file too large')
  const b=fs.readFileSync(item)
  if(b.toString('ascii',0,4)!=='OggS'||b.toString('ascii',29,35)!=='vorbis')throw Error('Expected Ogg Vorbis '+name)
  const id='record_'+lib.songs.length
  add(id,b,'audio/ogg')
  lib.songs.push({id,name,bytes})
 }
 const seen=new Map()
 for(const [key,title,pack,i,level=1] of effects){
  const full='sounds_'+pack,entry=full+'#'+i
  const id=seen.get(entry)||'record_fx_'+seen.size
  usePack(full,a=>{
   const r=a.entries[i]
   if(!r)throw Error('Missing cue '+entry)
   const m=mediaInfo(r)
   if(m.kind!=='vorbis'||!m.seconds||m.seconds>12||r.bytes>3*1048576)throw Error('Invalid cue '+entry)
   if(!seen.has(entry)){add(id,r.read(),'audio/ogg');seen.set(entry,id)}
   lib.effects.push({key,id,title,name:pack+' · '+String(i).padStart(3,'0'),pack:a.file,entry:i,level,duration:m.seconds})
  })
 }
 for(const [key,title,pack,i,j=0,opts={}] of [...paintings,...trimmings]){
  const img=rgbaFrame(pack,i,j)
  let output=imageOf(img)
  if(opts.w)output=output.resize({width:opts.w,withoutEnlargement:true})
  const data=await output.webp(opts.lossless===false?{quality:96,alphaQuality:100}:{lossless:true}).toBuffer()
  add(key,data,'image/webp')
  lib.pictures.push({key,title,pack:'sprite_'+pack+'.NPK',entry:i,frame:j,w:img.w,h:img.h})
 }
 await createPages(lib,add)
 const descriptor=JSON.stringify(lib)
 fs.mkdirSync(proof,{recursive:true})
 fs.writeFileSync(path.join(proof,'selected.json'),JSON.stringify(lib,null,2))
 console.log('Personal library:',lib.songs.length,'songs',lib.effects.length,'cues',lib.pictures.length,'pictures',lib.skipped.length,'skipped')
 return embedded.join('')+script('window.localLibrary='+descriptor)
}

import fs from 'node:fs'
import {spawnSync,execFileSync} from 'node:child_process'
const exe=process.env.FFMPEG||'../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const table=JSON.parse(fs.readFileSync('audio/manifest.json','utf8'))
const sr=32000,wav=[],offset={},map={}
let pos=0
function getFile(file,dur){
 const r=spawnSync(exe,['-v','error','-i',file,'-t',''+(dur+.6),'-af','highpass=f=27','-ac','1','-ar',''+sr,'-f','f32le','-'],{maxBuffer:5*1024*1024,windowsHide:true})
 if(r.status)throw Error(r.stderr.toString()+' '+file)
 return new Float32Array(r.stdout.buffer,r.stdout.byteOffset,r.stdout.byteLength/4)
}
function pitch(samples,key){
 // Cross-correlate in three windows around the steady part of the note.
 const len=Math.floor(sr*.118),period=sr/(440*2**((key-69)/12))
 const score=(where,p)=>{
  let x=0,y=0,v=0,n=Math.round(p)
  let a=Math.min(Math.round(where*sr),samples.length-n-len-1)
  if(a<0)return 0
  for(let i=a;i<len+a;i+=2){
   let s=samples[i],u=samples[i+n]
   x+=s*s;y+=u*u;v+=s*u
  }
  return v/Math.sqrt(1e-15+x*y)
 }
 const find=(p,at)=>{
  let f=0,b=0
  for(let i=Math.floor(p*.94);i<Math.ceil(p*1.065)+1;i++){
   const c=score(at,i)
   if(c>b){f=i;b=c}
  }
  if(!b)return [0,-999]
  const v=score(at,f-1),w=score(at,f+1)
  f+=.5*(v-w)/(v+w-2*b)
  return [b,Math.round(1200*Math.log2(period/f))]
 }
 let best=[.012,0]
 for(let j of [1,.5,2])for(let t of [.091,.252,.484]){
  const q=find(j*period,t)
  const w=q[0]*(j===1?.999:.913)
  if(w>best[0])best=[w,q[1]]
 }
 return best
}
function prepare(sample){
 let {name,key,limit,library,file,pitched}=sample
 let path='../orchestra/'+library+'/'+file
 if(!fs.existsSync(path)){
  if(process.env.PARTIAL)return false
  throw Error('missing '+path)
 }
 let a=getFile(path,limit),peak=0
 for(const v of a)peak=Math.max(peak,Math.abs(v))
 let start=0,end=a.length
 let soft=['pad','viola','horn','flute','whistle','fiddle','reed'].includes(name)
 let trig=peak*(soft?.097:.043)
 while(Math.abs(a[start])<trig)start++
 while(Math.abs(a[end-1])<peak*.007)end--
 start=Math.max(0,start-Math.round(sr*(soft?.024:.006)))
 end=Math.min(a.length,end+Math.ceil(sr*.081),Math.floor(start+sr*limit))
 let vals=Float32Array.from(a.subarray(start,end))
 if(pitched){
  let [rely,q]=pitch(vals,key)
  if(Math.abs(q)>75)throw Error("Check pitch "+file+" "+q)
  key+=Math.round(q*(["whistle","fiddle","flute","horn","reed"].includes(name)?.53:.89))*.01
  key=+key.toFixed(2)
  if(process.env.PITCH&&(!process.env.SEARCH||name===process.env.SEARCH))console.log(name,key,rely.toFixed(2),q,Math.round(start*1000/sr))
  ;(offset[name]??=[]).push([key,q,rely,file])
 }
 let max=0,stat=0,width=Math.round(sr*.147)
 for(let i=0;i<vals.length;i++){
  let age=i/sr
  vals[i]*=Math.min(1,age/(soft?.014:.0015),(vals.length-i)/(sr*(soft?.101:.079)))
  stat+=vals[i]**2
  if(i>=width)stat-=vals[i-width]**2
  max=Math.max(max,stat)
 }
 let boost=Math.min(.898/peak,.215/Math.sqrt(max/width))
 for(let i=0;i<vals.length;i++)vals[i]*=boost
 let lead=640
 const row=[key,pos+lead,vals.length,+((Math.sqrt(max/width)*boost)**-1*.29).toFixed(4)]
 ;(map[name]??=[]).push(row)
 pos+=vals.length+lead*2
 wav.push(Buffer.alloc(lead*4),Buffer.from(vals.buffer),Buffer.alloc(lead*4))
}
for(let s of table)prepare(s)
for(let [k,v] of Object.entries(offset)){
 const fmt=v.sort((a,b)=>a[0]-b[0]).map(x=>x[0]+':'+x[1]+(x[2]<.46?'?':'')).join(' ')
 console.log(k,fmt)
}
if(process.env.PARTIAL)process.exit()
for(let ar of Object.values(map))ar.sort((a,b)=>a[0]-b[0])
fs.writeFileSync('src/instruments.js','// [MIDI note or variation, offset, length, loudness calibration], mono 32 kHz\nexport const instruments='+JSON.stringify(map)+'\n')
const out='art/valleymusic.ogg'
execFileSync(exe,['-y','-v','error','-f','f32le','-ar',''+sr,'-ac','1','-i','-','-c:a','libvorbis','-q:a','4.9',out],{input:Buffer.concat(wav),windowsHide:true})
console.log(table.length,'recordings,',pos/sr,'s,',fs.statSync(out).size,'bytes')


// Compact cut of the release capture. Each insert uses the JPEG submitted by
// Chromium at that instant, together with its original in-game sound.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {proof} from './pack-index.mjs'
const dir=path.resolve(proof,process.env.TAKE||'roadLive2')
const ff=process.env.FFMPEG||'ffmpeg',fps=30,rate=48000
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json')))
const ticks=read('video'),run=read('journey'),clock=read('clock')
assert(run.success&&(run.report.job===1||run.report.jobs?.length===2))
const event=id=>run.events.find(e=>e.id===id)?.time
const entries=JSON.parse(fs.readFileSync(process.env.EDL||'grove-cuts.json','utf8'))
const edits=entries.map(([id,at,duration,label])=>{
 const start=event(id)+at
 assert(Number.isFinite(start)&&start>=ticks[0]&&start+duration<clock.end,label)
 return {id,at,start,n:Math.round(duration*fps),label}
})
const file=path.join(dir,'highlight'),pcm=path.join(dir,'scene-stereo.raw')
let drift=clock.end-clock.start-(clock.last-clock.first)
if(!fs.existsSync(pcm)){
 const opt=Math.abs(drift)>.048?['-af','asetrate='+Math.round(clock.sampleRate*(clock.last-clock.first)/(clock.end-clock.start))+',aresample=48000']:[]
 const result=spawnSync(ff,['-y','-v','error','-i',path.join(dir,'scene.webm'),...opt,'-vn','-ac','2','-ar','48000','-f','f32le',pcm],{windowsHide:true})
 if(result.status)throw Error(result.stderr.toString())
}
const raw=fs.openSync(pcm,'r')
const soundtrack=file+'.raw',samplesPerFrame=rate/fps
const frames=[],chapters=[]
let n=0
fs.writeFileSync(soundtrack,'')
for(const [i,q] of edits.entries()){
 const audioStart=Math.round((q.start-clock.start)*rate),size=q.n*samplesPerFrame
 const samples=new Float32Array(2*size)
 const pos=Math.max(0,-audioStart)*8
 assert(pos<samples.byteLength)
 fs.readSync(raw,new Uint8Array(samples.buffer),pos,samples.byteLength-pos,Math.max(0,audioStart)*8)
 // Taper the sound for a few milliseconds on each side of an edit.
 const a=i===0?.198:.053,b=i===edits.length-1?.827:.057
 for(let j=0;j<size;j++){
  const gain=Math.sin(Math.min(j/(a*rate),(size-1-j)/(b*rate),1)*Math.PI/2)
  samples[2*j]*=gain;samples[2*j+1]*=gain
 }
 fs.appendFileSync(soundtrack,new Uint8Array(samples.buffer))
 chapters.push({at:frames.length/fps,src:q.start-ticks[0],name:q.label})
 if(ticks[n]>q.start)n=0
 for(let j=0;j<q.n;j++){
  const at=q.start+j/fps
  while(n+1<ticks.length&&Math.abs(ticks[n+1]-at)<Math.abs(ticks[n]-at))n++
  frames.push(n)
 }
}
fs.closeSync(raw)
fs.writeFileSync(file+'.json',JSON.stringify({seconds:frames.length/fps,chapters,frames},null,1))
console.log('Cut list',edits.length,'clips;',frames.length/fps,'seconds')
const enc=spawn(ff,['-hide_banner','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-threads','2','-i','pipe:0',
 '-f','f32le','-ar','48000','-ac','2','-i',soundtrack,
 '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,fade=in:0:4,fade=out:'+(frames.length-17)+':17',
 '-c:v','libx264','-threads','4','-crf','18','-profile:v','high','-preset','fast','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
 '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-metadata',run.report.jobs?'title=格兰之森 · 剑魂与狂战士试招':'title=格兰之森 · 鬼剑士实机预告',file+'.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
const end=once(enc,'close')
for(const index of frames){
 const data=fs.readFileSync(path.join(dir,'frames',String(index).padStart(6,'0')+'.jpg'))
 if(!enc.stdin.write(data))await once(enc.stdin,'drain')
}
enc.stdin.end()
const [code]=await end
if(code!==0)throw Error('Teaser encode failed '+code)
console.log('Encoded',frames.length,fs.statSync(file+'.mp4').size)


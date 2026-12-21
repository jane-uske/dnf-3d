// A short cut of the local playthrough. All audio follows its matching
// capture segment; the end card uses the goodbye from the same trip.
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {spawnSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {proof} from './pack-index.mjs'
const dir=path.join(proof,process.env.TAKE||'concert2')
const src=path.join(dir,'play.mp4')
const board=path.join(dir,'farewell.jpg')
const get=file=>pathToFileURL(path.resolve('art',file+'.webp')).href
const cutTitle=path.join(dir,'cuts.html')
const page=`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><title>幽林来信</title><style>
*{box-sizing:border-box;margin:0}body{width:1280px;height:720px;overflow:hidden;background-color:#1d0d0c;background-image:radial-gradient(ellipse at 29% 36%,transparent 18%,#14080838 56%,#10070bc4 104%),linear-gradient(96deg,transparent 39%,#180c0a80 59%,#1a0d0be0 84%),url("${get('ironfront')}");background-position:50% 36%;background-size:cover;color:#ffdb8b;font-family:KaiTi,STKaiti,'Microsoft YaHei';text-align:center;text-shadow:0 3px 4px black}
body:after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 101px 20px #090507c4}
main{position:absolute;left:625px;top:104px;width:602px;height:532px;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:1}
.logo{width:560px;height:283px;object-fit:contain;filter:drop-shadow(6px 10px 12px #090204cf);margin-bottom:3px}
h1{display:flex;align-items:center;gap:22px;font:bold 48px KaiTi,STKaiti,'Microsoft YaHei';color:#ffe2a7;letter-spacing:.22em;margin:4px 0 22px;text-indent:.22em}
h1:before,h1:after{content:"";width:99px;height:1px;background:linear-gradient(90deg,transparent,#ffb758 93%,#ffe397)}
h1:after{transform:rotate(180deg)}
div{letter-spacing:7px;color:#edb670;font-size:21px}
p{letter-spacing:4px;color:#f8debb;font-weight:bold;font-size:25px;line-height:2.2}
small{font:17px 'Microsoft YaHei';letter-spacing:5px;color:#d3ab81}
</style><body><main><div>第 一 章</div><img class="logo" src="${get('logo')}"><h1>幽林来信</h1><p>再走一趟格兰之森</p><small>1—18 级　·　离线单人冒险</small></main></body></html>`
fs.writeFileSync(cutTitle,page)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 await p.goto(pathToFileURL(cutTitle).href)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 await p.screenshot({path:board,type:'jpeg',quality:99})
}finally{await browser.close()}
if(process.env.BOARD_ONLY)process.exit(0)
const ff=process.env.FFMPEG||'ffmpeg'
const t=JSON.parse(fs.readFileSync(path.join(dir,'video.json')))
const parts=[
 // seconds in, seconds played, end card
 [13.09,7],[27.61,4.2],[39.47,3.9],[62.38,2.1],
 [69.34,2.8],[84.16,1.7],[97.70,5.1],[118.94,3.3],[124.70,2.7],[23.71,3.2,true]
]
const rate=48000,fps=30
const raw=spawnSync(ff,['-v','error','-i',src,'-vn','-ac','2','-ar',String(rate),'-f','f32le','pipe:1'],{windowsHide:true,maxBuffer:72*1024*1024})
if(raw.status)throw Error(raw.stderr.toString().slice(0,150))
const pcm=new Float32Array(raw.stdout.buffer,raw.stdout.byteOffset,raw.stdout.length/4)
const soundtrack=path.join(dir,'teaser-stereo.pcm')
const times=[]
fs.writeFileSync(soundtrack,'')
for(const [i,[start,duration,card]] of parts.entries()){
 const samples=Math.round(rate*duration),first=Math.round(start*rate)
 const segment=new Float32Array(samples*2)
 const a=i===0?.167:card?.178:.016,b=i===parts.length-1?.831:.051
 for(let j=0;j<samples;j++){
  const gain=Math.sin(Math.min(j/(a*rate),(samples-1-j)/(b*rate),1)*Math.PI/2)
  for(let ch=0;ch<2;ch++)segment[2*j+ch]=gain*pcm[(first+j)*2+ch]
 }
 fs.appendFileSync(soundtrack,new Uint8Array(segment.buffer))
 for(let j=0;j<Math.round(duration*fps);j++)times.push(card?-1:start+j/fps)
}
const encoder=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-threads','2','-i','pipe:0','-f','f32le','-ar','48000','-ac','2','-i',soundtrack,'-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,fade=in:0:5,fade=out:'+(times.length-13)+':13','-c:v','libx264','-profile:v','high','-crf','20','-threads','4','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','60','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=幽林来信 · 再走一趟格兰之森',path.join(dir,'teaser.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']})
const done=once(encoder,'close')
const endCard=fs.readFileSync(board)
let n=0
for(const s of times){
 if(s>0)while(n+1<t.length&&Math.abs(t[n+1]-t[0]-s)<=Math.abs(t[n]-t[0]-s))n++
 const jpg=s<0?endCard:fs.readFileSync(path.join(dir,'frames',String(n).padStart(6,'0')+'.jpg'))
 if(!encoder.stdin.write(jpg))await once(encoder.stdin,'drain')
}
encoder.stdin.end()
const [code]=await done
if(code)throw Error('Video encoder exited '+code)
console.log('Clip ready',times.length/fps,'seconds',times.length,'frames')


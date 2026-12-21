import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import {length,fps} from './score.mjs'
import './mix.mjs'
const ff=process.env.FFMPEG||'../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const probe=process.env.FFPROBE||'../tooling/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe'
const at='../film/'+(process.env.REEL||'take')+'/'
const exe=(file,args,decode=false)=>{
 const p=spawnSync(file,args,{windowsHide:true,encoding:'utf8',stdio:decode?'pipe':'inherit'})
 if(p.status!==0)throw Error('run failed '+(p.stderr||p.error||p.status))
 return p.stdout
}
const ffmpeg=(...args)=>exe(ff,['-hide_banner','-xerror','-v','error','-y','-threads','4',...args])
for(let small of [false,true]){
 if(process.env.HD&&small||process.env.PREVIEW&&!small)continue
 const file=at+(small?'preview.mp4':'play.mp4')
 const video=small?['-vf','fps=30,scale=1280:720:flags=lanczos','-c:v','libx264','-threads','5','-preset','fast','-crf','21','-maxrate','6000k','-bufsize','12000k','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-pix_fmt','yuv420p']:['-c:v','copy']
 ffmpeg('-i',at+'trailer.mp4','-i',at+'mix.wav','-map','0:v:0','-map','1:a:0',...video,'-c:a','aac','-b:a',small?'160k':'240k','-movflags','+faststart',file)
 const [v,a]=JSON.parse(exe(probe,['-v','error','-show_entries','stream=codec_name,width,height,duration,r_frame_rate,nb_frames,sample_rate,channels','-of','json',file],true)).streams
 console.log(v,a)
 if(+v.nb_frames!==(small?length/2:length)||+v.height!==(small?720:1080)||Math.abs(v.duration-a.duration)>.006||Math.abs(v.duration-length/fps)>.02||+a.channels!==2||a.sample_rate!=='48000')throw Error('bad master')
 ffmpeg('-i',file,'-f','null','-')
 console.log('PASS',file,(fs.statSync(file).size/1048576).toFixed(1),'MiB')
}


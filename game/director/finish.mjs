import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {length,fps,cuts} from './score.mjs'
import './mix.mjs'
const src='../film/'+(process.env.REEL||'take')+'/'
const out=process.argv[2]||src+'trailer.mp4'
const ffmpeg=process.env.FFMPEG||'../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const ffprobe=process.env.FFPROBE||'../tooling/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe'
function probe(file){
 const proc=spawnSync(ffprobe,['-loglevel','error','-show_entries','stream=codec_type,codec_name,pix_fmt,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels','-print_format','json',file],{windowsHide:true,encoding:'utf8'})
 if(proc.status!==0)throw Error(proc.stderr||proc.error?.message)
 return JSON.parse(proc.stdout).streams
}
function check(file,n){
 const [v,a]=probe(file)
 if(v.codec_name!=='h264'||v.pix_fmt!=='yuv420p'||v.width!==1920||v.height!==1080||v.r_frame_rate!==fps+'/1'||+v.nb_frames!==n)throw Error(file+' unexpected stream '+JSON.stringify(v))
 return [v,a]
}
for(let scene of cuts)check(src+scene.name+'.mp4',scene.n)
const run=args=>{
 const p=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror',...args],{windowsHide:true,stdio:'inherit'})
 if(p.status!==0)throw Error('ffmpeg '+(p.error?.message||p.status))
}
const t=Date.now()
fs.mkdirSync(path.dirname(out),{recursive:true})
const fade='fade=t=in:st=0:d=0.393,fade=t=out:st='+(length/fps-(process.env.STUDY?.612:1.184)).toFixed(4)+':d='+(process.env.STUDY?.59:1.165)
console.log('Verified input',cuts.length,'shots',length,'frames. Encoding to',out)
run(['-y','-threads','2','-f','concat','-safe','0','-i',src+'playlist.txt','-i',src+'mix.wav','-map','0:v:0','-map','1:a:0',
'-vf',fade+',setpts=N/('+fps+'*TB)','-c:v','libx264','-crf',process.env.FCRF||'18','-preset','fast','-threads','5','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-r',''+fps,
'-metadata',process.env.STUDY?'title=归风战记 · 五职业投技连招':'title=归风战记 · 没寄出的信  |  1–18 级实机剪辑','-c:a','aac','-b:a','240k','-movflags','+faststart','-shortest',out])
const [v,a]=check(out,length)
console.log(v,a)
if(a.codec_name!=='aac'||a.channels!==2||a.sample_rate!=='48000'||Math.abs(+v.duration- +a.duration)>.05)throw Error('audio')
run(['-threads','4','-i',out,'-f','null','-'])
console.log('PASS',((Date.now()-t)/1000).toFixed(1)+'s',Math.round(fs.statSync(out).size/104857.6)/10+' MiB')


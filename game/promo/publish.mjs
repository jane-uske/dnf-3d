import fs from 'node:fs'
import {run,temp,out,probe} from './common.mjs'
import {execFileSync} from 'node:child_process'
import {sheet} from './edit.mjs'
export const deliver=out+'宣传片/'
export const titles=['天黑前就回来','这次你选谁']
export const editions=['横版','竖版']
export const tags=['movie','phone']
export const baseName=(i,light=false)=>'归风战记-'+titles[i]+'-'+editions[i]+(light?'-轻量':'')+'.mp4'
export const metaOf=video=>JSON.parse(execFileSync(probe,['-v','error','-of','json','-show_streams','-show_format',video],{windowsHide:true,encoding:'utf8'}))
export function check(file,i,light=false){
 const q=metaOf(file)
 const [v,a]=q.streams, expected=sheet(Boolean(i)).length
 if(v.codec_name!=='h264'||a.codec_name!=='aac'||v.pix_fmt!=='yuv420p'||v.nb_frames!=expected/(light?2:1)||Math.abs(a.duration-expected/60)>.038||v.width!=[light?1280:1920,light?720:1080][i]||v.height!=[light?720:1080,light?1280:1920][i]||v.r_frame_rate!==(light?'30/1':'60/1'))throw Error('media mismatch '+file)
 const header=Buffer.alloc(4096),fd=fs.openSync(file,'r')
 fs.readSync(fd,header);fs.closeSync(fd)
 if(header.indexOf('moov')<0)throw Error('fast start marker absent')
 console.log(file,v.width+'x'+v.height,v.color_space,v.nb_frames,v.r_frame_rate,v.duration,a.duration,a.sample_rate,a.channels,(q.format.size/1048576).toFixed(1)+'MiB')
}
function ship(i){
 const src=temp+tags[i]+'-pro.mp4',target=deliver+baseName(i)
 check(src,i)
 fs.copyFileSync(src,target);check(target,i)
}
function portable(i){
 const src=temp+tags[i]+'-pro.mp4',target=deliver+baseName(i,true),base=temp+tags[i]+'-web'
 check(src,i)
 for(let pass of [1,2]){
  const vf='fps=30,scale='+(i?'720:1280':'1280:720')+':flags=lanczos,format=yuv420p'
  const opts=['-threads','3','-filter_threads','2','-i',src,'-map','0:v','-vf',vf,'-c:v','libx264','-threads','4','-profile:v','high','-level','3.1','-b:v',i?'3850k':'3370k','-preset','medium','-g','60','-minrate','420k','-maxrate','7600k','-bufsize','14600k','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-color_range','tv','-pass',pass,'-passlogfile',base]
  const args=pass===1?[...opts,'-an','-f','null','-']:[...opts,'-map','0:a','-c:a','aac','-b:a','176k','-ar','48000','-movflags','+faststart',base+'.mp4']
  run(args,{stdio:['ignore','ignore','inherit']})
 }
 check(base+'.mp4',i,true);fs.copyFileSync(base+'.mp4',target)
}
if(['ship','web','check'].includes(process.argv[2])){
 for(let i of process.argv.slice(3).map(Number)){
  if(process.argv[2]==='ship')ship(i)
  else if(process.argv[2]==='web')portable(i)
  else for(let light of [false,true])check(deliver+baseName(i,light),i,light)
 }
}


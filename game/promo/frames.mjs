import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {ff,src,run,temp} from './common.mjs'
import {createCanvas,ImageData} from '@napi-rs/canvas'
// Matching timecode when cropping and mixing the 60 fps original footage.
export const readAt=(q,f)=>Math.min(q.end-1,Math.round(q.at+f*q.rate))
const rawArgs=(name,frame,n,w,h)=>['-threads','3','-filter_threads','2','-ss',(Math.max(0,frame-.025)/60).toFixed(8),'-i',src(name),'-map','0:v','-frames:v',n,'-an','-vf','scale='+w+':'+h+':in_color_matrix=bt709:in_range=tv:out_range=pc:flags=bicubic,format=rgba','-threads','1','-f','rawvideo','pipe:1'].map(String)
export function one(q,f,scale=1){
 if(q.at==null)return null
 let w=1920*scale,h=1080*scale
 const b=run(rawArgs(q.name,readAt(q,f),1,w,h))
 if(b.byteLength!==4*w*h)throw Error('Read failed: '+q.name+' @'+f)
 const cv=createCanvas(w,h)
 cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.buffer,b.byteOffset,b.byteLength),w,h),0,0)
 return cv
}
export async function* sequence(cut,start=0,end=cut.n,scale=1){
 if(cut.at==null){for(let i=start;i<end;i++)yield null;return}
 const w=1920*scale,h=1080*scale, nbytes=w*h*4
 const a=readAt(cut,start),last=readAt(cut,end-1)
 const decoder=spawn(ff,['-v','error',...rawArgs(cut.name,a,last-a+1,w,h)],{stdio:['ignore','pipe','inherit'],windowsHide:true})
 const done=once(decoder,'close')
 const screen=createCanvas(w,h),ctx=screen.getContext('2d')
 const data=Buffer.allocUnsafe(nbytes),id=new ImageData(new Uint8ClampedArray(data.buffer,data.byteOffset,nbytes),w,h)
 let dest=0,ix=a,current=start
 for await (const b of decoder.stdout){
  let pos=0
  while(pos<b.length){
   let k=Math.min(b.length-pos,nbytes-dest)
   if(readAt(cut,current)===ix)b.copy(data,dest,pos,pos+k)
   pos+=k;dest+=k
   if(dest===nbytes){
    if(readAt(cut,current)===ix){
     ctx.putImageData(id,0,0)
     do{yield screen;current++}while(current<end&&readAt(cut,current)===ix)
    }
    dest=0;ix++
   }
  }
 }
 const [code]=await done
 if(code!==0||current!==end)throw Error(cut.name+' stream frames '+current+' expected '+end)
}
export function encoder(to,w,h,{preview=false,fps=60,quality=16,audio=null,title='归风战记',len=0}={}){
 const vcodec=['-threads',preview?'3':'5','-c:v','libx264','-preset',preview?'veryfast':'fast','-profile:v','high','-level:v',preview?'4.2':'4.2','-crf',quality,'-g','120','-keyint_min','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv']
 let b=['-y','-hide_banner','-loglevel','error','-filter_threads','2','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',fps,'-i','pipe:0',...audio?['-i',audio]:[],'-map','0:v','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',...vcodec,...audio?['-map','1:a','-c:a','aac','-b:a',preview?'160k':'256k','-ar','48000','-ac','2']:['-an'],'-metadata','title='+title,'-metadata','artist=归风战记','-movflags','+faststart',to].map(String)
 const enc=spawn(ff,b,{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(enc,'close')
 enc.stdin.on('error',e=>{console.error('encode pipe',e);process.exitCode=1})
 return {
  async feed(can){
   let data=can.data()
   if(!enc.stdin.write(data)) await once(enc.stdin,'drain')
  },
  async close(){enc.stdin.end();const [code]=await done;if(code!==0)throw Error('encode failed, exit '+code)}
 }
}


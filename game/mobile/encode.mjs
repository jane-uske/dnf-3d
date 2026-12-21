import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {once} from 'node:events'
const dir=path.resolve('../proof/mobile/'+(process.env.NAME||'filmA'))+'/'
const read=f=>JSON.parse(fs.readFileSync(dir+f+'.json'))
const t=read('video'),clock=read('clock'),cuts=read('cuts')
const fps=30,end=clock.end-t[0],delay=Math.max(0,Math.round((clock.start-t[0])*1000)),frames=Math.round(end*fps)
const drift=clock.end-clock.start-(clock.last-clock.first)
console.log({fps,end,delay,drift,frames,captured:t.length})
assert(t.length>600&&end>20&&Math.abs(drift)<.65)
const alignment=Math.abs(drift)>.05?'asetrate='+Math.round(clock.sampleRate*(clock.last-clock.first)/(clock.end-clock.start))+',aresample=48000,':''
const filter=[
 'scale=1296:600:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','format=yuv420p',
 'pad=1296:730:0:64:color=0x17131b',
 'drawbox=x=0:y=61:w=iw:h=2:color=0x9f774c:t=fill','drawbox=x=0:y=665:w=iw:h=2:color=0x9f774c:t=fill'
]
function label(text,x,y,size,col='0xf8dfad',face='msyh',cond=''){
 filter.push('drawtext=fontfile='+face+(face==='simkai'?'.ttf':'.ttc')+":text='"+text+"':x="+x+':y='+y+':fontsize='+size+':fontcolor='+col+':shadowcolor=0x000000@0.6:shadowx=1:shadowy=1'+(cond?":enable='"+cond+"'":""))
}
label('归风战记 · 格兰之森',31,'30-text_h/2',31,'0xffdfa1','simkai')
label('手机触控模拟',359,'31-text_h/2',21,'0xc2aaa2')
label('dnf.remi.run','w-text_w-34','31-text_h/2',26,'0xffe6b7','msyhbd')
const tips=['轻点播放登录曲　·　登录后即可选人','轻点角色，试放技能','和赛丽亚对话，接下第一封信','左手推摇杆，右手滑动转向　·　长按攻键连击','切换到此前游玩的 3 级存档','接续 3 级存档　·　轻点技能图标衔接连击','翻牌领取战利品　·　进度保存在当前浏览器']
let metadata=';FFMETADATA1\ntitle=归风战记 · 手机触控实录\n'
for(let [j,[chapter,at]] of cuts.entries()){
 let a=j?Math.max(0,at-t[0]):0,b=j<cuts.length-1?cuts[j+1][1]-t[0]:end
 const cond='gte(t,'+a.toFixed(4)+')*lt(t,'+b.toFixed(4)+')'
 label('◆  '+chapter,30,'697-text_h/2',24,'0xffca76','msyhbd',cond)
 label(tips[j],'w-text_w-34','697-text_h/2',22,'0xf7e9d7','msyh',cond)
 metadata+='[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round(a*1000)+'\nEND='+Math.round(b*1000)+'\ntitle='+chapter+'\n'
}
filter.push('fade=t=out:st='+(end-.41).toFixed(3)+':d=0.41')
fs.writeFileSync(dir+'chapters.txt',metadata)
fs.writeFileSync(dir+'filters.txt',filter.join(','))
const ff=spawn(process.env.FFMPEG,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-threads','2','-i','pipe:0','-i',dir+'scene.webm','-f','ffmetadata','-i',dir+'chapters.txt','-map_metadata','2','-map_chapters','2','-map','0:v','-map','1:a','-filter_script:v',dir+'filters.txt','-c:v','libx264','-threads','4','-crf','17','-preset','fast','-profile:v','high','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-af',alignment+'adelay='+delay+'|'+delay+',apad,afade=t=out:st='+(end-.5).toFixed(3)+':d=0.5','-c:a','aac','-b:a','192k','-ar','48000','-t',end.toFixed(4),'-movflags','+faststart',dir+'touch.mp4'],{cwd:path.join(process.env.SystemRoot,'Fonts'),windowsHide:true,stdio:['pipe','ignore','inherit']})
const exit=once(ff,'close')
ff.stdin.on('error',()=>{})
let n=0,last=-1,buffer,count=0
for(let j=0;j<frames;j++){
 const now=t[0]+j/fps
 while(n+1<t.length&&Math.abs(t[n+1]-now)<Math.abs(t[n]-now))n++
 if(n!==last){last=n;count++;buffer=fs.readFileSync(dir+'frames/'+String(n).padStart(6,'0')+'.jpg')}
 if(ff.stdin.destroyed)break
 if(!ff.stdin.write(buffer))await once(ff.stdin,'drain').catch(()=>{})
}
ff.stdin.end()
const [code]=await exit
assert.equal(code,0)
console.log('clip ready',count,'distinct frames',fs.statSync(dir+'touch.mp4').size)


import {greenRoad} from './src/green-road.js'
import {proof} from './pack-index.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const dir=path.join(proof,process.env.TAKE||'roadLive2')
const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f+'.json'),'utf8'))
const clock=read('clock'),t=read('video'),run=read('journey')
assert(run.success&&t.length>600&&clock.end-clock.start>50)
const offset=Math.round((clock.start-t[0])*1000)
const fps=30,frames=Math.round(fps*(clock.end-t[0])),duration=frames/fps
const drift=clock.end-clock.start-(clock.last-clock.first)
assert(offset>=0&&Math.abs(drift)<Math.max(.2,duration*.002))
console.log('Audio clock drift ms',Math.round(drift*1000))
const align=Math.abs(drift)>.048?'asetrate='+Math.round(clock.sampleRate*(clock.last-clock.first)/(clock.end-clock.start))+',aresample=48000,':''
const prefix=path.join(dir,'frames')
const long=run.report?.area===7
const chapters=[]
const mark=(key,name,early=.42)=>{
 const match=run.events.find(e=>e.key===key||e.id===key)
 if(!match)return
 const start=chapters.length?Math.max(0,Math.round((match.time-t[0]-early)*1000)):0
 if(!chapters.length||start>chapters.at(-1)[0]+699)chapters.push([start,name])
}
for(const [key,name] of [['title','登录 · 频道选择'],['choose','选择角色'],['create','鬼剑士 · 创建角色'],['inn','赛丽亚的房间'],['village','艾尔文防线'],['forge','林纳斯 · 强化'],['firstroad','出村 · 哥布林'],['forest','格兰之森']])mark(key,name)
for(const [i,g] of greenRoad.entries()){
 const suffix=i?'-'+i:''
 mark('map'+suffix,'Lv.'+g.lv+'　'+g.name,.68)
 if(i===2)mark('book','图鉴 · 预习落雷',1.12)
 mark('boss'+suffix,'领主　'+g.boss,.71)
 if(!i||i===7)mark('clear'+suffix,'通关与翻牌',1.09)
}
mark('class','Lv.18　转职',1.21)
mark('secret','剑魂 · 极·鬼剑术',1.04)
mark('soul','剑魂 · 白手与光剑',3.63)
fs.writeFileSync(path.join(dir,'chapter-list.json'),JSON.stringify(chapters,null,1))
let ffm=';FFMETADATA1\ntitle='+ (long?'归风战记 · 格兰之森 · 鬼剑士 1—18 级实录':'幽林来信 · 从登录到领主')+'\n'
for(const [n,[start,name]] of chapters.entries())ffm+='[CHAPTER]\nTIMEBASE=1/1000\nSTART='+start+'\nEND='+(chapters[n+1]?.[0]||Math.round(duration*1000))+'\ntitle='+name+'\n'
fs.writeFileSync(path.join(dir,'chapters.txt'),ffm)
const enc=spawn(process.env.FFMPEG||'ffmpeg',[
 '-hide_banner','-loglevel','error','-y',
 '-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-threads','2','-i','pipe:0',
 '-i',path.join(dir,'scene.webm'),'-f','ffmetadata','-i',path.join(dir,'chapters.txt'),'-map_metadata','2','-map_chapters','2','-map','0:v','-map','1:a',
 '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
 '-c:v','libx264','-threads','4','-crf',long?'19':'17','-preset','fast','-profile:v','high','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
 '-af',align+'adelay='+offset+'|'+offset+',apad','-c:a','aac','-b:a','192k','-ar','48000','-t',duration.toFixed(4),'-movflags','+faststart',path.join(dir,'play.mp4')
],{windowsHide:true,stdio:['pipe','ignore','inherit']})
const end=once(enc,'close')
console.log('source frames',t.length,'output frames',frames,'audio delay ms',offset,'duration',duration)
let n=0,last=-1,data,used=0
for(let i=0;i<frames;i++){
 const at=t[0]+i/fps
 while(n+1<t.length&&Math.abs(t[n+1]-at)<Math.abs(t[n]-at))n++
 if(n!==last){data=fs.readFileSync(path.join(prefix,String(n).padStart(6,'0')+'.jpg'));last=n;used++}
 if(!enc.stdin.write(data))await once(enc.stdin,'drain')
 if(i%900===0)console.log('encoded',i/fps,'s')
}
enc.stdin.end()
const [code]=await end
if(code!==0)throw Error('Encoding failed '+code)
console.log('real-time recording ready',used,'distinct timing samples',fs.statSync(path.join(dir,'play.mp4')).size,'bytes')

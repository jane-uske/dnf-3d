import {openGame} from '../test.mjs'
import {fps,cuts,fileOf} from './score.mjs'
import {setup} from './perform.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import path from 'node:path'
const ffmpeg=process.env.FFMPEG||'../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const requested=process.argv.slice(2),tag=process.env.REEL||'check'
const movie=!!process.env.FILM,withSound=movie||!!process.env.STEMS
const width=Number(process.env.W)||(movie?1920:960),height=Number(process.env.H)||Math.round(width*9/16)
const testFrames=process.env.SAMPLES?.split(',').map(Number)||[.15,.54,.857]
const dest='../film/'+tag+'/'
fs.mkdirSync(dest,{recursive:true})
const frames=path.resolve(dest,'frames')
fs.mkdirSync(frames,{recursive:true})
const boot=()=>openGame({width,height,url:process.env.BUILD||'../play.html'})
const profile=cuts.filter(({name})=>!requested.length||requested.includes(name))
let running
function encode(file){
 const proc=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-threads','2','-f','image2pipe','-framerate',''+fps,'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','14','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-threads','4','-an',file],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 proc.stdin.on('error',e=>{if(!running)console.error(e)})
 return proc
}
const start=Date.now()
let failure=0
let game
for(let [j,scene] of profile.entries()){
 let t=Date.now(),index=cuts.indexOf(scene),file=dest+scene.name+'.mp4'
 if(!game||j%(movie?5:10)===0){
  if(game)await game.browser.close()
  game=await boot()
  await game.page.waitForFunction(()=>window.ready,null,{timeout:40000})
 }
 const {page,browser,errors}=game
 try{
  let save=scene.save?JSON.parse(fs.readFileSync('../testing/'+fileOf(scene.save))):null
  await page.evaluate(setup,{scene,save,withSound})
  if(movie)running=encode(file)
  let state,keys=testFrames.map(v=>Math.floor(v*(scene.n-1)))
  for(let i of movie?Array.from({length:scene.n},(_,i)=>i):keys){
   state=await page.evaluate(([i,p])=>window.nextFrames(i,p),[i,!movie])
   if(movie||keys.includes(i)){
    const bytes=await page.screenshot({type:'jpeg',quality:movie?97:93,caret:'hide',timeout:12000})
    if(keys.includes(i)){
     const key=String(index).padStart(2,'0')+'-'+scene.name+'-'+String(i).padStart(3,'0')
     fs.writeFileSync(frames+'/'+key+'.jpg',bytes)
    }
    if(running&&!running.stdin.write(bytes))await once(running.stdin,'drain')
   }
  }
  if(errors.length)throw new Error(errors.join(' '))
  if(running){
   const done=once(running,'exit')
   running.stdin.end()
   const [status]=await done
   if(status!==0)throw Error('ffmpeg exited '+status)
   running=null
  }
  if(withSound){
   const b=await page.evaluate(()=>window.stemOf())
   fs.writeFileSync(dest+scene.name+'.raw',Buffer.from(b,'base64'))
  }
  console.log('PASS',((Date.now()-start)/1000).toFixed(1),((Date.now()-t)/1000).toFixed(1),scene.name,scene.n,state.slice(2).join(' '))
 }catch(e){
  if(running)running.kill()
  running=null;failure++
  console.log('FAIL',scene.name,e.message?.slice(0,450))
  await browser.close();game=null
 }
}
if(game)await game.browser.close()
if(failure)process.exitCode=1

import fs from 'node:fs'
import {spawn} from 'node:child_process'
const d='../proof/mobile/'
const items=Object.values(JSON.parse(fs.readFileSync(d+'assets.json'))).filter(a=>a.mime.startsWith('audio/'))
fs.mkdirSync(d+'sound',{recursive:true})
let vol=0
async function convert({key}){
 const fx=key.startsWith('record_fx_')||key==='valleymusic',out=d+'sound/'+key+'.mp3'
 if(!fs.existsSync(out))await new Promise((res,rej)=>{
 const p=spawn(process.env.FFMPEG||'ffmpeg',['-nostdin','-loglevel','error','-i',d+'input/'+key,'-map_metadata','-1','-vn','-ac',fx?'1':'2','-ar',fx?'32000':'44100','-acodec','libmp3lame','-b:a',fx?'80k':'112k','-write_xing','1','-y',out],{windowsHide:true,stdio:'inherit'})
 p.on('close',v=>v?rej(Error(key+':'+v)):res());p.on('error',rej)
 })
 const b=fs.statSync(out).size
 vol+=b
 if(key==='valleymusic'||!fx)console.log(key,b)
}
const q=items.slice()
await Promise.all(Array.from({length:3},async()=>{while(q.length)await convert(q.shift())}))
console.log(items.length,vol)


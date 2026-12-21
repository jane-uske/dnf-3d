import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {usePack,proof} from './pack-index.mjs'
const rate=16000
const samples=[],order=[]
const load=(name,i,end)=>{
 const clip=usePack(name,p=>p.entries[i].read())
 const args=['-loglevel','error','-f','ogg','-i','pipe:0']
 if(end>0)args.push('-t',String(end))
 args.push('-ac','1','-ar',String(rate),'-f','s16le','pipe:1')
 const proc=spawnSync(process.env.FFMPEG,args,{input:clip,windowsHide:true,maxBuffer:1048576})
 if(proc.status)throw Error(proc.stderr.toString().slice(0,250))
 const b=proc.stdout
 let peak=0
 for(let i=0;i<b.length;i+=2)peak=Math.max(peak,Math.abs(b.readInt16LE(i)))
 const gain=Math.min(3,20800/Math.max(peak,1))
 for(let i=0;i<b.length;i+=2)b.writeInt16LE(Math.round(b.readInt16LE(i)*gain),i)
 return b
}
const opts=JSON.parse(process.argv[2]||'{}')
const {groups,space=.2,max=1.7}=opts
let pos=0
for(const [group,ids] of groups){
 for(const i of ids){
  const b=load('sounds_'+group,i,max)
  samples.push(b,Buffer.alloc(2*Math.round(space*rate)))
  order.push(group+'-'+i+'@'+pos.toFixed(1));pos+=b.length/(2*rate)+space
 }
}
const body=Buffer.concat(samples),wav=Buffer.alloc(44)
wav.write('RIFF');wav.writeUInt32LE(36+body.length,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(2*rate,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(body.length,40)
console.log(order.join(' '))
console.log(Buffer.concat([wav,body]).toString('base64'))


import fs from 'node:fs'
import {length,fps,music,cuts} from './score.mjs'
import {meter,read,show} from './meter.mjs'
const tag=process.env.REEL||'take',src='../film/'+tag+'/',tracks=process.env.STEMS||tag
const sr=48000,step=sr*2/fps,sec=sr*2,total=length*step
const mix=new Float32Array(total)
const fade=q=>q<=0?0:q>=1?1:q*q*(3-2*q)
function add(a,at,dur,level,tail=.55){
 let to=at*step,min=Math.min(a.length,total-to,(dur+tail*fps)*step)
 for(let i=0;i<min;i+=2){
  let w=level/32768
  if(i<.003*sec)w*=fade(i/(.003*sec))
  if(i>dur*step)w*=1-fade((i-dur*step)/(tail*sec))
  mix[to+i]+=a[i]*w
  mix[to+i+1]+=a[i+1]*w
 }
}
const musicGain={village:.123,forest:.115,city:.121,dungeon:.112,boss:.108,title:.122,haven:.109,wake:.112}
for(let [name,t,n] of music){
 const raw=read((process.env.STUDY?'../film/practice-music/':'../film/music/')+name+'.raw'),[peak,rms]=meter(raw.subarray(0,n*step))
 if(raw.length<n*step||!(rms>0)||!musicGain[name])throw Error('invalid music '+name)
 add(raw,t,n,Math.min(.94/peak,musicGain[name]/rms),name==='boss'?.365:.622)
}
const trim={casting:1.25,letter:1.52,reward:1.36,road:1.75,street:1.57,bridge:1.42,approach:1.57,dusk:1.31,smith:1.16}
for(let {name,t,n} of cuts){
 const raw=read('../film/'+tracks+'/'+name+'.raw')
 if(raw.length<n*step)throw Error('track too short '+name)
 const [pk,rms,forte]=meter(raw)
 const gain=trim[name]||Math.min(.845,.105/(1e-6+rms),.294/(1e-6+forte))
 add(raw,t,n,gain,.603)
 if(process.env.LEVELS)console.log(name,show([pk,rms,forte,gain]))
}
const file=Buffer.alloc(44+mix.length*2)
file.write('RIFF')
file.writeUInt32LE(file.length-8,4)
file.write('WAVEfmt ',8)
file.writeUInt32LE(16,16)
file.writeUInt16LE(1,20)
file.writeUInt16LE(2,22)
file.writeUInt32LE(sr,24)
file.writeUInt32LE(sr*4,28)
file.writeUInt16LE(4,32)
file.writeUInt16LE(16,34)
file.write('data',36)
file.writeUInt32LE(file.length-44,40)
const limit=u=>{
 const q=Math.abs(u),k=.62
 return q<=k?u:Math.sign(u)*(k+.34*Math.tanh((q-k)/.34))
}
for(let i=0;i<mix.length;i++){
 let v=mix[i]*fade((total-i)/(sec*1.18))*fade(i/(sec*.067))*1.178
 file.writeInt16LE(Math.round(32767*limit(v)),44+i*2)
}
fs.writeFileSync(src+'mix.wav',file)
fs.writeFileSync(src+'playlist.txt',cuts.map(({name})=>"file '"+name+".mp4'\n").join(''))
console.log(tag,'dry',show(meter(mix,1)),'final peak / RMS / max 50 ms RMS',show(meter(new Int16Array(file.buffer,file.byteOffset+44,mix.length))))


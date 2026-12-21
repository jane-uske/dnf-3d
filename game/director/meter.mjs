import fs from 'node:fs'
export function read(file){
 const b=fs.readFileSync(file)
 return new Int16Array(b.buffer,b.byteOffset,Math.floor(b.byteLength/2))
}
export function meter(a,s=1/32768){
 let peak=0,power=0,forte=0,block=0
 for(let i=0;i<a.length;i++){
  const u=s*a[i]
  peak=Math.max(peak,Math.abs(u))
  power+=u*u;block+=u*u
  if(i%4800===4799){forte=Math.max(forte,Math.sqrt(block/4800));block=0}
 }
 return [peak,Math.sqrt(power/a.length),forte]
}
export const show=(m)=>m.map(x=>x.toFixed(4)).join(' ')
if(process.argv.length>2&&process.argv[1].includes('meter.mjs')){
 for(let folder of process.argv.slice(2)){
  let path='../film/'+folder
  for(let f of fs.readdirSync(path))if(f.endsWith('.raw'))console.log(folder+' / '+f,show(meter(read(path+'/'+f))))
 }
}

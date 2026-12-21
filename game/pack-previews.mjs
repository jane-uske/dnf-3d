// Contact sheets for reviewing the source frames at their native aspect ratio.
import {usePack,proof} from './pack-index.mjs'
import {sheet,imageOf} from './pack-frame.mjs'
import sharp from 'sharp'
import path from 'node:path'
const opts=JSON.parse(process.argv[2]||'{}')
const {tile=146,h=96,cols=6,id='atlas',pick=1,groups}=opts
const thumbs=[],lines=[],labels=[]
let total=0
for(let row=0;row<groups.length;row++){
 const [name,filter,count=pick]=groups[row]
 const p=usePack('sprite_'+name,a=>{
  const tasks=[]
  for(const entry of a.entries){
   if(filter&&!filter.includes(entry.i))continue
   try{
    const s=sheet(entry)
    const valid=s.frames.map((f,i)=>i).filter(i=>s.frames[i].w>2&&s.frames[i].h>2)
    if(!valid.length)continue
    const picks=Array.isArray(count)?count:count===-1?valid:[...new Set(Array.from({length:Math.min(count,valid.length)},(_,i)=>valid[Math.floor(valid.length*i/count)]))]
    for(const j of picks){
     try{
      const f=s.frame(j)
      const order=total++,left=order%cols*tile,top=Math.floor(order/cols)*(h+20),tag=String.fromCharCode(65+row)+entry.i+'.'+j
      labels.push('<text x="'+(left+6)+'" y="'+(top+h+13)+'">'+tag+' '+f.w+'x'+f.h+'</text>')
      tasks.push(imageOf(f).resize(tile-4,h-4,{fit:'inside',withoutEnlargement:true}).png().toBuffer({resolveWithObject:true}).then(({data,info})=>({input:data,left:left+Math.round((tile-info.width)/2),top:top+Math.round((h-info.height)/2)})))
     }catch(e){lines.push([name,entry.i,j,e.message.slice(0,50)])}
    }
   }catch(e){lines.push([name,entry.i,'?',e.message.slice(0,50)])}
  }
  return tasks
 })
 thumbs.push(...await Promise.all(p))
}
if(!total)throw Error(JSON.stringify(lines.slice(0,2)))
const width=cols*tile,height=Math.ceil(total/cols)*(h+20)
const banner='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g fill="#f8db9b" font-family="Consolas" font-size="13">'+labels.join('')+'</g></svg>'
await sharp({create:{width,height,channels:3,background:'#263442'}}).composite([...thumbs,{input:Buffer.from(banner)}]).png().toFile(path.join(proof,id+'.png'))
console.log(total,'skipped',lines.length,lines.slice(0,1))


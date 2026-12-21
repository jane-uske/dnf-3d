import {usePack,proof} from './pack-index.mjs'
import {sheet} from './pack-frame.mjs'
import fs from 'node:fs'
import path from 'node:path'
let results=[],stats={}
usePack('sprite_map_npc',pack=>{
 for(const r of pack.entries){
  try{
   const s=sheet(r)
   const idx=s.frames.findIndex(f=>f.w>=24&&f.h>=62&&f.h>=f.w*.53&&f.h<540)
   if(idx<0)continue
   const {pixels,w,h,W,H}=s.frame(idx)
   let green=0,white=0,red=0,brown=0,black=0,blue=0,total=0,top=0,skin=0,yellow=0
   for(let k=0;k<pixels.length;k+=4){
    const R=pixels[k],G=pixels[k+1],B=pixels[k+2],A=pixels[k+3]
    const y=k/(4*w*h)
    if(A<100)continue
    total++
    if(y<.33){top++;if(R>167&&G>157&&B>142&&Math.abs(R-G)<40&&Math.abs(B-R)<55)white++}
    if(y>.21&&G>R*1.14&&G>B*1.08&&G>60)green++
    if(R>G*1.51&&R>B*1.37&&R>116)red++
    if(G<50&&R<50&&B<50)black++
    if(R>125&&R>G*1.08&&R>1.16*B&&B>63&&G>89&&G<219&&R-B>31)skin++
    if(R>104&&G>54&&G<R*.802&&B<G*.803)brown++
    if(R>163&&G>140&&B<105)yellow++
    if(B>R*1.14&&B>G*1.03&&B>60)blue++
   }
   if(total<270)continue
   const person={i:r.i,idx,v:s.v,w,h,W,H,n:s.frames.length,white:white/(top||1),green:green/total,red:red/total,brown:brown/total,blue:blue/total,black:black/total,skin:skin/total,yellow:yellow/total}
   results.push(person)
  }catch(e){const type=e.message.slice(0,26);stats[type]=(stats[type]||0)+1}
 }
})
console.log(results.length,stats)
fs.writeFileSync(path.join(proof,'actors.json'),JSON.stringify(results))

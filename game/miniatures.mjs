// Browser background tiles usually sample only four pixels at HUD size. Filter
// the ink *before* reducing it so thin lines survive on fractional UI scales.
import sharp from 'sharp'
import fs from 'node:fs'
const sets={typhoon:[2,2],bellart:[4,4],toll:[3,2],bestiary:[4,3],bosses:[3,3],portraits:[2,2],menu:[4,4],loot:[4,4],moves:[4,4],heroIcons:[4,4],weapons:[4,4],armors:[4,4],keepsakes:[4,2],townsfolk:[3,2],upland:[3,2],seafarers:[3,2],civic:[3,2]}
for(const [key,[cols,rows]] of Object.entries(sets)){
 const original='../gen/'+key+'.png'
 const file=fs.existsSync(original)?original:'art/'+key+'.webp'
 const {width,height}=await sharp(file).metadata()
 console.log(key,width,height)
 for(const [type,n] of [['tiny',64],['mid',156]]){
  if(type==='mid'&&!['typhoon','bestiary','bosses','portraits','townsfolk','upland','seafarers','civic','toll'].includes(key))continue
  const dest='art/'+type+'-'+key+'.webp'
  if(!process.env.FORCE&&fs.existsSync(dest))continue
  await sharp(file).resize(n*cols,n*rows,{fit:'fill',kernel:'lanczos3'}).sharpen({sigma:.57,m1:.67,m2:1.42,x1:4,y2:9,y3:12}).webp({quality:94,smartSubsample:true}).toFile(dest)
 }
}


import sharp from 'sharp'
import fs from 'node:fs'
for(const name of process.argv.slice(2)){
 const summary=[]
 for(const id of [5,9])for(let j of [78,83,96,102]){
  const file='../shots/'+name+'-'+id+'-'+String(j).padStart(3,'0')+'.png'
  if(!fs.existsSync(file))continue
  const img=await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const {width,height}=img.info
  let count=0
  for(let y=~~(height*.455);y<height*.692;y++)for(let x=~~(width*.215);x<width*.593;x++){
   const i=(x+width*y)*3
   if(img.data[i]>249&&img.data[i+1]>249&&img.data[i+2]>249)count++
  }
  summary.push({id,j,count})
 }
 console.log(name,summary)
}


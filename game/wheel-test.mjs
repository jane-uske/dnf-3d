import {patch,axle,rimGap} from './src/track-bed.js'
import {ground} from './src/valley.js'
import assert from 'node:assert/strict'
const earth=patch()
for(let [x,z,a,ore] of [[-19.842,86.521,1.973],[18.722,73.53,.523],[92.638,9.481,-.877],[68.39,-67.754,1.194,true],[72.423,-77.511,1.184,true]]){
 const {bank,lean,h,r,y,loose}=axle(x,z,a,ore)
 for(let after of [false,true]){
  let result=[]
  for(let i of [-1,1])for(let f of [-1,1])if(ore||i>0||f<0){
   result.push(rimGap(earth,x,after?y:ground(x,z),z,a,after?bank:ore?0:-.046,after?lean:ore?0:.162,i*.78,h,.862*f,r))
  }
  if(!ore)result.push(rimGap(earth,x+1.16,after?loose:ground(x,z)+.464,z+1.158,a,-.84,.227,0,0,0,.64))
  console.log(x,after?'after':'before',result.map(d=>Math.round(1000*d)))
  if(after)assert(result.every(d=>d<-.004&&d>-.089))
 }
}


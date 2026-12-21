import {T,V,PI,sin,cos,atan2,clamp,max,min,diff} from './src/math.js'
import {ground,inRiver} from './src/valley.js'
import {progress,posts,tarLength,roadTime,roadLength,duration} from './src/postroad.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const list=JSON.parse(fs.readFileSync('../road-data.json','utf8')).obstacles.filter(o=>!o.coach)
const collide=(x,z)=>{
 let d=1000,q
 for(let m of list){
  const X=x-m.x,Z=z-m.z
  let gap
  if(!m.w)gap=Math.hypot(X,Z)-m.r
  else gap=max(Math.abs(X*m.cos-Z*m.sin)-m.w,Math.abs(Z*m.cos+X*m.sin)-m.d)
  if(gap<d){d=gap;q=m}
 }
 return {d,q}
}
for(let k of [0,1]){
 let miss=0,below=0,slope=0,bank=0,worst=0,bend=0,track=0,margin=99,q={},sample,prev,step=1/60
 for(let t=0;t<=duration+.01;t+=step){
  const {meters,speed}=roadTime(t)
  const {car,horse}=progress(k,meters)
  if(prev)track+=Math.hypot(prev.x-car.x,prev.z-car.z)
  prev=car
  bend=max(bend,Math.abs(diff(car.yaw,horse.yaw)))
  for(let [o,R,zMin,zMax] of [[car,1.073,-1.37,1.426],[horse,.473,-1,1.204]]){
   const height=(x,z)=>ground(o.x+x*cos(o.yaw)+z*sin(o.yaw),o.z+z*cos(o.yaw)-x*sin(o.yaw))
   slope=max(slope,Math.abs(height(0,-.84)-height(0,.84))/1.68)
   bank=max(bank,Math.abs(height(.86,0)-height(-.86,0))/1.72)
   if(inRiver(o.x,o.z))below++
   for(let j=0;j<=6;j++){
    const z=zMin+(zMax-zMin)*j/6,x=o.x+sin(o.yaw)*z,y=o.z+cos(o.yaw)*z
    const r=collide(x,y)
    if(r.d-R<margin){
     margin=r.d-R;q=r.q;sample=[o===car?'car':'horse',t.toFixed(2),x.toFixed(2),y.toFixed(2)]
    }
    if(r.d<R){miss++;worst=min(worst,r.d-R)}
   }
  }
 }
 console.log(k,{track,tarLength,slope,bank,bend,margin,sample,obstacle:[q.x,q.z,q.r,q.person],miss,below,worst})
 assert(!below)
 if(process.env.CHECK)assert(margin>.045)
}


import {sin,cos,TAU,min,max,floor} from './math.js'
import {height} from './valley.js'

// Static props sit on the actual pair of triangles in each terrain cell.
// Sampling the continuous collision field alone misses the ridges at vertices.
export function patch(){
 const cache=new Map()
 function at(x,z){
  const k=x+z*1024
  if(!cache.has(k))cache.set(k,height(x,z))
  return cache.get(k)
 }
 return (x,z)=>{
  const a=floor(x),b=floor(z),u=x-a,v=z-b
  return at(a,b)*(1-max(u,v))+at(a+1,b+1)*min(u,v)+(u>v?at(a+1,b)*(u-v):at(a,b+1)*(v-u))
 }
}
export function rimGap(earth,x,y,z,yaw,bank,lean,u,h,v,r){
 const S=sin(yaw),C=cos(yaw),A=sin(bank),B=cos(bank),K=sin(lean),L=cos(lean)
 let gap=1e5
 for(let j=0;j<25;j++){
  const t=TAU*j/25
  const dx=u+cos(t)*r*1.086,dy=h+sin(t)*r*1.086
  const a=dx*L-dy*K,b=dx*K+dy*L,c=b*A+v*B
  const surface=earth(x+a*C+c*S,z+c*C-a*S)
  gap=min(gap,y+b*B-v*A-r*.037-surface)
 }
 return gap
}
// Three wheels remain on the mail carts. For four wheels use the average
// slope of the two axles. Seat the highest free tyre just below the turf.
export function axle(x,z,a,ore=false){
 const earth=patch(),h=ore?.336:.678,r=ore?.304:.642
 let bank=0,lean=0,y=earth(x,z),loose
 for(let j=0;j<7;j++){
  const gap=(i,f)=>rimGap(earth,x,y,z,a,bank,lean,.78*i,h,.862*f,r)
  const rr=gap(1,-1),rl=gap(1,1),fr=gap(-1,-1),fl=ore?gap(-1,1):rl+fr-rr
  y-=(rr+rl+fr+fl)*.25
  bank+=(rl+fl-rr-fr)/3.448
  lean-=(rr+rl-fr-fl)/3.12
  if(j===6)y-=(max(rr,rl,fr,fl)+.014)
 }
 if(!ore)loose=-.017-rimGap(earth,x+1.16,0,z+1.158,a,-.84,.227,0,0,0,.64)
 return {y,bank,lean,h,r,loose}
}


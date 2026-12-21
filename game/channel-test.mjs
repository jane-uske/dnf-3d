import {Pen} from './src/mesh.js'
import {highwater} from './src/highwater.js'
import {Passage,letters,lane} from './src/seamap.js'
import {MeshBasicMaterial,DoubleSide,Triangle,Box3,Vector3 as V} from 'three'
import {strict as assert} from 'node:assert'
const parts=[],w={tile(){let p=new Pen();parts.push(p);return p},mats:{horizon:new MeshBasicMaterial({side:DoubleSide})},moving:[],add(){}}
const tris=new Map()
highwater(w)
for(let p of parts){
 const geo=p.toGeo(),idx=geo.index.array
 for(let i=0;i<idx.length;i+=3){
  const vs=[0,1,2].map(j=>new V().fromBufferAttribute(geo.attributes.position,idx[i+j]))
  const b=new Box3().setFromPoints(vs)
  if(b.min.y>6.025)continue
  if(b.max.y< -1.04)continue
  const obj=new Triangle(...vs);if(obj.getArea()<.0000001)continue
  for(let x=Math.floor(b.min.x/6);x<=Math.floor(b.max.x/6);x++)for(let z=Math.floor(b.min.z/6);z<=Math.floor(b.max.z/6);z++){
   let h=x*1000+z
   if(!tris.has(h))tris.set(h,[])
   tris.get(h).push(obj)
  }
 }
}
const v=new V(),at=new V()
function near(x,y,z,rad){
 at.set(x,y,z)
 let k=30
 for(let a=Math.floor((x-rad)/6);a<=Math.floor((x+rad)/6);a++)for(let b=Math.floor((z-rad)/6);b<=Math.floor((z+rad)/6);b++){
  const list=tris.get(a*1000+b)
  if(list)for(let tr of list){
   tr.closestPointToPoint(at,v)
   k=Math.min(k,at.distanceToSquared(v))
  }
 }
 return Math.sqrt(k)
}
for(let l of letters)console.log('letter',l.name,near(l.x,.12,l.z,3))
for(let o of lane){
 const D=o.i===1?2.73:o.r+.271
 const distances=[-D,0,D].map(d=>near(o.x+Math.cos(o.yaw)*d,.1,o.z-Math.sin(o.yaw)*d,2))
 console.log('gate',o.i,distances.map(v=>v.toFixed(2)).join(','))
}
for(let auto of [true,false]){
 const b=new Passage([],auto)
 const lines=[[0,.12,0,1.05],[0,.074,-1.5,.946],[0,.12,-2,.788],[0,.39,1.85,.67],[0,.881,2.77,.395],[-.35,4.75,.91,.42],[-1.714,2.271,1.958,.469]]
 const clear=lines.map(()=>({min:100}))
 for(let i=0;i<60*92&&!b.done;i++){
  if(!auto&&b.last!==b.stage){b.align();b.last=b.stage}
  b.step(1/60,0,auto?0:1)
  if(i%2)continue
  for(const [id,[x,y,z,r]] of lines.entries()){
   const a=b.x+x*Math.cos(b.yaw)+z*Math.sin(b.yaw),c=b.z-x*Math.sin(b.yaw)+z*Math.cos(b.yaw)
   const d=near(a,y,c,2.33)-r
   if(d<clear[id].min)clear[id]={min:+d.toFixed(4),t:+b.time.toFixed(3),x:+a.toFixed(2),z:+c.toFixed(2)}
  }
 }
 console.log(auto,b.done,b.time,clear)
 assert(b.done)
 if(clear.some(l=>l.min<0))process.exitCode=1
}

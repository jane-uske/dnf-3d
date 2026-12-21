import {Pen} from './src/mesh.js'
import {highwater} from './src/highwater.js'
import {Vector3,MeshBasicMaterial,Box3} from 'three'
const parts=new Map(),world={tile(x,z){const p=new Pen();parts.set(p,[x,z]);return p},mats:{horizon:new MeshBasicMaterial()},moving:[],add(m,t,x,z){measure(m.geometry,[x,z])}}
function measure(g,coords){
 const v=g.attributes.position,b=g.attributes.sheet,pts=[new Vector3(),new Vector3(),new Vector3()]
 g.computeBoundingBox()
 const box=g.boundingBox
 let e=0,d
 for(let k=0;k<g.index.array.length;k+=3){
  let p=pts.map((t,i)=>t.fromBufferAttribute(v,g.index.array[k+i]))
  for(let j=0;j<3;j++){
   let l=p[j].distanceTo(p[(j+1)%3])
   if(l>e){d=[k,k/3,g.index.array[k],b.getZ(g.index.array[k]),p.map(x=>x.toArray().map(v=>Math.round(v*100)/100))];e=l}
  }
 }
 console.log(coords,v.count,box.min.toArray().map(Math.floor),box.max.toArray().map(Math.ceil),Math.round(e*100)/100,JSON.stringify(d))
 if(e>42)process.exitCode=1
}
highwater(world)
for(let [p,coords] of parts)measure(p.toGeo(),coords)
globalThis.window={MEDIA:{}}
const {cityscape}=await import('./src/terrace.js'),{Collision}=await import('./src/valley.js')
const p=new Pen(),collider=new Collision()
Object.assign(collider,{tile:()=>p,shade:()=>{},lamps:[]})
cityscape(collider)
measure(p.toGeo(),'market')

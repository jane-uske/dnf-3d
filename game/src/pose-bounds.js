import {T,V,min,max,abs,sqrt} from './math.js'

// The shader places each vertex with one of 32 joints. A geometry's default
// sphere describes disconnected pieces at the origin, not the moving actor.
// Cache a local box per used joint, shared by every instance of this mesh.
const joints=new WeakMap()
function localBoxes(geometry){
 let boxes=joints.get(geometry)
 if(boxes)return boxes
 const byBone=Array.from({length:32},()=>new T.Box3())
 const {position:p,paint:c}=geometry.attributes
 const v=V(),a=[]
 for(let i=0;i<p.count;i++)byBone[(c.getW(i)+.01)|0].expandByPoint(v.fromBufferAttribute(p,i))
 byBone.forEach((box,i)=>{
  if(box.isEmpty())return
  box.getCenter(v)
  a.push(i,v.x,v.y,v.z)
  box.getSize(v)
  a.push(v.x*.5,v.y*.5,v.z*.5)
 })
 boxes=new Float32Array(a)
 joints.set(geometry,boxes)
 return boxes
}

export function fitBody(r){
 const sphere=r.mesh.boundingSphere
 const data=localBoxes(r.mesh.geometry)
 let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
 for(let i=0;i<data.length;i+=7){
  const m=r.mats[data[i]].elements
  const x=data[i+1],y=data[i+2],z=data[i+3],u=data[i+4],v=data[i+5],w=data[i+6]
  const a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13],c=m[2]*x+m[6]*y+m[10]*z+m[14]
  const dx=abs(m[0])*u+abs(m[4])*v+abs(m[8])*w
  const dy=abs(m[1])*u+abs(m[5])*v+abs(m[9])*w
  const dz=abs(m[2])*u+abs(m[6])*v+abs(m[10])*w
  x0=min(x0,a-dx);x1=max(x1,a+dx)
  y0=min(y0,b-dy);y1=max(y1,b+dy)
  z0=min(z0,c-dz);z1=max(z1,c+dz)
 }
 sphere.center.set((x1+x0)*.5,(y1+y0)*.5,(z1+z0)*.5)
 // Jaw movement is local, ink expansion occurs in view space after scaling.
 const margin=.018+.047/max(.002,r.node.scale.x)
 sphere.radius=.5*sqrt((x1-x0)**2+(y1-y0)**2+(z1-z0)**2)+margin
}


import {T,V,PI,TAU,HALF,cos,sin,min,max} from './math.js'
export const MAP={plain:0,wood:1,tile:2,lime:3,wall:4,grass:5,dirt:6,road:7,bark:8,oak:9,twig:10,bush:11,fern:12,herb:13,flowers:14,shroom:15,vine:16,metal:20,light:21,stone:22,leather:23,hero:30}
function expand(a,size){
 const b=new a.constructor(size)
 b.set(a);return b
}
const white=0xffffff
const tmp=V(),q=new T.Quaternion(),e=new T.Euler()
const boxFaces=[
 [4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]
]
// Static and posed surfaces share this vertex format. UVs are measured from the lower left.
export class Pen{
 constructor(){
  this.n=0;this.count=0
  this.p=new Float32Array(192);this.u=new Float32Array(256);this.c=new Float32Array(256);this.i=new Uint32Array(240)
  this.mx=new T.Matrix4();this.bone=0;this.wind=0;this.bias=1;this.pigment=null
 }
 // Grow only on capacity changes. Release spare space in toGeo before uploading.
 reserve(vertices){
  if(this.p.length>=vertices*3)return
  const cap=Math.max(vertices,Math.ceil(this.p.length*.524))
  this.p=expand(this.p,cap*3);this.u=expand(this.u,cap*4);this.c=expand(this.c,cap*4)
 }
 indices(count){
  if(count>this.i.length)this.i=expand(this.i,Math.max(count,Math.ceil(this.i.length*1.6)))
 }
 matrix(x,y,z,rx=0,ry=0,rz=0,s=1,fn){
  const prev=this.mx
  this.mx=prev.clone().multiply(new T.Matrix4().compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),Array.isArray(s)?V(...s):V(s,s,s)))
  fn();this.mx=prev
 }
 at(x,y,z,yaw,fn,s=1){this.matrix(x,y,z,0,yaw,0,s,fn)}
 v(x,y,z,u,v,id,c=white,alpha=this.wind){
  tmp.set(x,y,z).applyMatrix4(this.mx)
  const idx=this.n++,pi=idx*3,ci=idx*4
  if(pi>=this.p.length)this.reserve(idx+1)
  this.p[pi]=tmp.x;this.p[pi+1]=tmp.y;this.p[pi+2]=tmp.z
  this.u[ci]=u;this.u[ci+1]=v;this.u[ci+2]=id;this.u[ci+3]=alpha
  const k=this.bias, h=this.pigment
  let r,g,b
  if(typeof c==='number'){r=(c>>16&255)/255;g=(c>>8&255)/255;b=(c&255)/255}
  else [r,g,b]=c
  if(h){r*=h[0];g*=h[1];b*=h[2]}
  this.c[ci]=r*k;this.c[ci+1]=g*k;this.c[ci+2]=b*k;this.c[ci+3]=this.bone
  return idx
 }
 tri(a,b,c){
  const k=this.count;this.indices(this.count+=3)
  this.i[k]=a;this.i[k+1]=b;this.i[k+2]=c
 }
 quad(a,b,c,d){
  const k=this.count;this.indices(this.count+=6)
  this.i[k]=a;this.i[k+1]=b;this.i[k+2]=d;this.i[k+3]=b;this.i[k+4]=c;this.i[k+5]=d
 }
 face(a,b,c,d,col,id=0,u=1,v=1,top=col,wind=0){
  const n=this.n
  this.v(...a,0,0,id,col);this.v(...b,u,0,id,col);this.v(...c,u,v,id,top,wind)
  if(d){this.v(...d,0,v,id,top,wind);this.quad(n,n+1,n+2,n+3)}
  else this.tri(n,n+1,n+2)
 }
 box(x,y,z,w,h,d,col,id=0,u=1,v=1){
  if(!(Math.abs(w)+Math.abs(d)+Math.abs(h)<4096))throw Error('Invalid box size '+[w,h,d])
  let a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,f=z+d/2,j=z-d/2
  const p=[[a,l,j],[b,l,j],[b,t,j],[a,t,j],[a,l,f],[b,l,f],[b,t,f],[a,t,f]]
  for(let k=0;k<6;k++){
   const [i1,i2,i3,i4]=boxFaces[k]
   let su=k<2?w:k<4?d:w,sv=k<4?h:d
   this.face(p[i1],p[i2],p[i3],p[i4],col,id,u||su/2,v||sv/2)
  }
 }
 // A bevelled upright timber, or a beam between any pair of points
 beam(a,b,w,d,col,id=1,u=0.21,v=0){
  const dir=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),length=dir.length()
  if(!length)return
  const prev=this.mx
  this.mx=prev.clone().multiply(new T.Matrix4().compose(V((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),q.setFromUnitVectors(V(0,1,0),dir.normalize()),V(1,1,1)))
  this.box(0,0,0,w,length,d,col,id,u,v||length/3)
  this.mx=prev
 }
 grid(cols,rows,fn,rev=false){
  let start=this.n
  this.reserve(start+(cols+1)*(rows+1))
  this.indices(this.count+cols*rows*6)
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   fn(i/cols,j/rows,i,j)
   if(i&&j){const n=start+j*(cols+1)+i;if(!rev)this.quad(n-cols-2,n-cols-1,n,n-1);else this.quad(n-cols-2,n-1,n,n-cols-1)}
  }
 }
 // Each ring is [height, radius X, radius Z?, center X?, center Z?, color?, v?].
 rings(x,y,z,rows,col,id=0,segments=16,u=1,v=1,theta=0,warp=null,rev=false){
  const base=rows[0][0],range=rows.at(-1)[0]-base||1
  this.grid(segments,rows.length-1,(s,t,i,j)=>{
   let [h,a,b=a,c=0,d=0,C=col,f=(h-base)/range*v]=rows[j],angle=theta+TAU*s
   let pos=[c+sin(angle)*a,h,d+cos(angle)*b]
   if(warp)pos=warp(pos,angle,j,s,t)
   this.v(x+pos[0],y+pos[1],z+pos[2],s*u,f,id,C)
  },rev)
 }
 cyl(x,y,z,r,h,col,id=0,n=16,top=r,u=1,v=1){
  const t=h*.5
  this.rings(x,y,z,[[-t,0],[-t,r],[t,top],[t,0]],col,id,n,u,v)
 }
 sphere(x,y,z,a,b,c,col,id=0,m=12,n=8,warp=null){
  let rows=[]
  for(let j=0;j<=n;j++){let t=j/n,angle=t*PI-HALF;rows.push([sin(angle)*b,a*cos(angle),c*cos(angle),0,0,col,t])}
  this.rings(x,y,z,rows,col,id,m,1,1,0,warp)
 }
 // Parallel transport frames for horns, cloth piping, roots, limbs and curved locks of hair
 tube(points,col,id=0,n=10,u=1,v=1,side=null){
  const rows=points.length
  let axis=side?V(...side):null
  for(let k=0;k<rows;k++){
   const a=points[max(0,k-1)],b=points[min(rows-1,k+1)],p=points[k]
   const normal=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   if(!normal.lengthSq()) {
    const next=points[min(rows-1,k+2)],prev=points[max(0,k-2)]
    normal.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
    if(!normal.lengthSq())normal.set(0,1,0)
   }
   if(!axis||axis.lengthSq()<.1||Math.abs(normal.dot(axis))>.995)axis=Math.abs(normal.z)<.95?V(0,0,1):V(1,0,0)
   const B=V().crossVectors(normal,axis).normalize()
   axis=V().crossVectors(B,normal).normalize()
   let r=p[3],w=p[4]??r,c=p[5]??col
   for(let j=0;j<=n;j++){
    const t=TAU*j/n,A=cos(t)*r,D=sin(t)*w
    const h=this.v(p[0]+axis.x*A+B.x*D,p[1]+axis.y*A+B.y*D,p[2]+axis.z*A+B.z*D,j/n*u,k/(rows-1)*v,id,c)
    if(k&&j)this.quad(h-n-2,h-n-1,h,h-1)
   }
  }
 }
 rod(a,b,r,col,id=0,n=10,r2=r){
  this.tube([[...a,0],[...a,r],[...b,r2],[...b,0]],col,id,n)
 }
 hoop(x,y,z,r,d,col,id=0,n=24,arc=TAU,start=0){
  let ps=[]
  for(let i=0;i<=n;i++){let a=start+arc*i/n;ps.push([x+cos(a)*r,y+sin(a)*r,z,d])}
  this.tube(ps,col,id,8)
 }
 card(x,y,z,w,h,yaw,col,id,tilt=0,wind=0,top=col){
  const c=cos(yaw)*w*.5,s=-sin(yaw)*w*.5,p=h*cos(tilt),a=h*sin(tilt)*sin(yaw),b=h*sin(tilt)*cos(yaw)
  this.face([x-c,y,z-s],[x+c,y,z+s],[x+c+a,y+p,z+s+b],[x-c+a,y+p,z-s+b],col,id,1,1,top,wind)
 }
 toGeo(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,this.n*3),3))
  g.setAttribute('paint',new T.BufferAttribute(this.c.slice(0,this.n*4),4))
  g.setAttribute('sheet',new T.BufferAttribute(this.u.slice(0,this.n*4),4))
  g.setIndex(new T.BufferAttribute(this.n<65535?new Uint16Array(this.i.subarray(0,this.count)):this.i.slice(0,this.count),1))
  g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
}


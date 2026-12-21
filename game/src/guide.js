import {min,hypot,abs,dist,clamp,round,floor} from './math.js'
import {roadDist,inRiver,LIMIT} from './valley.js'
// Obstacles are static. Cache one walk cost per visited grid cell, not a world-sized nav mesh.
const step=.56,N=1+round(2*LIMIT/step),mid=N>>1,size=N*N
const grid=v=>clamp(round(v/step)+mid,0,N-1)
const coord=k=>(k-mid)*step
const pos=i=>({x:coord(i%N),z:coord(floor(i/N))})
const eight=[[-1,0,1],[1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]
const offset=(x,z)=>z*N+x
class Open{
 constructor(){this.v=[]}
 add(i,f){
  let v=this.v,u={i,f},j=v.length
  while(j>0){
   let p=(j-1)>>1
   if(v[p].f<=f)break
   v[j]=v[p];j=p
  }
  v[j]=u
 }
 pop(){
  let v=this.v,k=0,top=v[0].i,u=v.pop()
  if(!v.length)return top
  while(true){
   let j=2*k+1
   if(j>=v.length)break
   if(j+1<v.length&&v[j+1].f<v[j].f)j++
   if(v[j].f>=u.f)break
   v[k]=v[j];k=j
  }
  v[k]=u
  return top
 }
}
export class Guide{
 constructor(w){
  this.w=w;this.terrain=new Int8Array(size)
  this.cost=new Float32Array(size);this.parents=new Int32Array(size)
  this.visit=new Int32Array(size);this.closed=new Int32Array(size)
  this.tick=0;this.points=[];this.last={x:999,z:999};this.dest={x:999,z:999}
 }
 blocked(x,z,r=.56){
  for(let q of this.w.local(x,z)){
   const a=x-q.x,b=z-q.z
   if(a*a+b*b>=(r+q.r)**2)continue
   if(!q.w||abs(q.cos*a-q.sin*b)<q.w+r&&abs(q.sin*a+q.cos*b)<q.d+r)return true
  }
  return false
 }
 cell(i,x,z){
  if(this.terrain[i])return this.terrain[i]
  const u=coord(x),v=coord(z)
  let rank=this.blocked(u,v,.55)?-1:this.blocked(u,v,1.07)?19:inRiver(u,v)?29:roadDist(u,v)<2.51?10:12
  this.terrain[i]=rank
  return rank
 }
 clear(a,b,end=.1,extra=.589){
  let d=dist(a,b),dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
  for(let s=.21;s<d-end;s+=.279)if(this.blocked(a.x+s*dx,a.z+s*dz,s<.66?.321:s<1?.351:extra))return false
  return true
 }
 find(a,b){
  const q=new Open(),t=++this.tick,{visit,closed,parents,cost}=this
  let X=grid(a.x),Z=grid(a.z),x1=grid(b.x),z1=grid(b.z)
  const first=offset(X,Z)
  cost[first]=0;parents[first]=-1;visit[first]=t;q.add(first,0)
  let id=first,best=Infinity
  const end=(b.type==='gate'?2.966:b.type==='npc'?1.76:b.type==='stone'?1.343:1.226)/step
  let count=0
  while(q.v.length&&++count<53000){
   let i=q.pop()
   if(closed[i]===t)continue
   closed[i]=t
   let x=i%N,z=floor(i/N),D=hypot(x-x1,z-z1)
   if(D<best){best=D;id=i}
   if(D<=end)break
   for(let [dx,dz,weight] of eight){
    let u=x+dx,v=z+dz
    if(u<0||u>=N||v<0||v>=N)continue
    let j=offset(u,v)
    if(closed[j]===t)continue
    let k=this.cell(j,u,v)
    // Prefer spacious routes. Near a railing or in a narrow corner, allow
    // the actual walking radius (0.33) plus a small tolerance to escape.
    const tight=k<0||this.terrain[i]<0
    if(tight){
     if(abs(u-X)>11||abs(v-Z)>11||this.blocked(coord(u),coord(v),.351))continue
     k=32
    }
    if(i===first||tight||dx&&dz&&(this.cell(i+dx,u,z)<0||this.cell(i+dz*N,x,v)<0)){
     if(!this.clear(i===first?a:pos(i),pos(j),0,.359))continue
    }
    let d=cost[i]+weight*k
    if(visit[j]===t&&cost[j]<=d+.0001)continue
    cost[j]=d;visit[j]=t;parents[j]=i
    q.add(j,d+12.4*hypot(u-x1,v-z1))
   }
  }
  let v=[]
  for(let i=id;i!==first&&i!==-1;i=parents[i])v.push(pos(i))
  v.reverse()
  let head=a,out=[]
  for(let i=0;i<v.length;){
   let next=i
   for(let k=i+1;k<min(v.length,i+12);k++)if(this.clear(head,v[k],0,.726))next=k
   out.push(head=v[next]);i=next+1
  }
  out.push(b)
  return out
 }
 route(a,b){
  if(!b)return []
  const moved=dist(this.last,a),changed=dist(this.dest,b)>.337
  if(!changed&&moved<.321&&this.points.length)return this.points
  const direct=dist(a,b)<1.923||dist(a,b)<26&&this.clear(a,b,1.36)
  if(direct)this.points=[b]
  else{
   let pts=this.points
   if(changed||moved>9||!pts.length||pts.length===1||!this.clear(a,pts[0],.4,.364))this.points=pts=this.find(a,b)
   while(pts.length>1&&(dist(a,pts[0])<.372||dist(a,pts[1])<12.73&&this.clear(a,pts[1],pts.length===2?1.182:0,.693)))pts.shift()
  }
  this.last.x=a.x;this.last.z=a.z;this.dest.x=b.x;this.dest.z=b.z
  return this.points
 }
}






// Weapon poses are authored relative to the palm, but the arm takes a few
// frames to catch up after a cancellation. Interpolate the complete chain
// in actor space first, then convert back to the wrist's new frame.
import {T,V,TAU,sin,cos,min,max,diff,abs,atan2,hypot,smooth,clamp} from './math.js'
const quat=()=>new T.Quaternion()
const e=new T.Euler(),increment=quat(),local=quat(),start=quat(),target=quat(),joint=quat()
const from=new T.Euler(),to=new T.Euler()
const pt=V(),grip=V()
const arm=[[0,1,4,5,6],[0,1,7,8,9]]
function rotate(q,r){return q.setFromEuler(e.set(r.x,r.y,r.z,'YXZ'))}
function follow(r,q,i=0){
 q.identity()
 for(let j of arm[i])q.multiply(rotate(increment,r[j]))
 return q
}
function world(r,q,i=0){return follow(r,q,i).multiply(rotate(increment,r[21+i]))}
function back(r,q,i=0){
 local.copy(joint).invert().multiply(q)
 e.setFromQuaternion(local,'YXZ')
 r[21+i].set(e.x,e.y,e.z)
}
function sweep(q,t,f){
 // Use a horizontal swing for a reversal below the waist. Plain quaternion
 // interpolation would take a short cut through the floor.
 from.setFromQuaternion(q,'YXZ');to.setFromQuaternion(t,'YXZ')
 const y=diff(from.y,to.y)
 if(abs(y)<1.08||min(from.x,to.x)<-.733)return q.slerp(t,f)
 return q.setFromEuler(e.set(from.x+(to.x-from.x)*f,from.y+y*f,from.z+diff(from.z,to.z)*f,'YXZ'))
}
export function beforeBlend(r){world(r,target)}
export function transition(r,prior,f){
 world(prior,start)
 follow(r,joint)
 back(r,sweep(start,target,f))
}
export function desired(rig){
 world(rig.rot,rig.aim??=quat())
}

// Derive a compact set of contact points from the actual sword edge, staff
// ends or gun barrel. This is shared by everyone using the same geometry.
const samples=new WeakMap()
function shape(geo,bone){
 if(!samples.has(geo))samples.set(geo,[])
 const cached=samples.get(geo)
 if(cached[bone])return cached[bone]
 const {position:v,paint:j}=geo.attributes
 const ids=new Set(),byZ=new Map()
 let radius=0,extent=.06
 for(let i=0;i<v.count;i++)if(j.getW(i)===bone){
  const z=v.getZ(i),slice=Math.round(z*18)
  if(!byZ.has(slice))byZ.set(slice,[])
  byZ.get(slice).push(i)
  radius=max(radius,Math.hypot(v.getX(i),v.getY(i)))
  extent=max(extent,abs(z))
 }
 for(let ring of byZ.values())for(let d=0;d<12;d++){
  let best=-Infinity,lo=-1,hi=-1,begin=Infinity,end=-Infinity
  const x=sin(d*TAU/12),y=cos(d*TAU/12)
  for(let id of ring){
   const score=v.getX(id)*x+v.getY(id)*y
   if(score>best)best=score
  }
  for(let id of ring){
   const score=v.getX(id)*x+v.getY(id)*y,z=v.getZ(id)
   if(score>best-.021){
    if(z<begin){begin=z;lo=id}
    if(z>end){end=z;hi=id}
   }
  }
  if(lo>=0){ids.add(lo);ids.add(hi)}
 }
 const points=[]
 for(let id of ids)points.push(v.getX(id),v.getY(id),v.getZ(id))
 return cached[bone]={points,radius,extent}
}
function avoidFloor(rig,i,q,origin){
 const bell=rig.def.cantor
 const offset=bell?rig.pos[23].z:0
 const {points,radius,extent:reach}=shape(rig.def.geo,bell?23:21+i)
 const extent=reach+abs(offset)
 if(!points.length)return
 to.setFromQuaternion(q,'YXZ')
 const x=to.x,y=to.y,z=to.z,scale=rig.node.scale.y
 const terrain=rig.field
 const ground=terrain?terrain(origin.x,origin.z):rig.node.position.y
 const high=(origin.y-ground)/scale-.026
 if(high>extent*abs(sin(x))+radius+.364)return
 const yaw=y+rig.node.rotation.y,dx=sin(yaw)*extent*scale,dz=cos(yaw)*extent*scale
 const front=terrain?(terrain(origin.x+dx,origin.z+dz)-ground)/(extent*scale):0
 const back=terrain?(terrain(origin.x-dx,origin.z-dz)-ground)/(extent*scale):0
 const side=terrain?(terrain(origin.x+dz*.316,origin.z-dx*.316)-ground)/(extent*scale*.316):0
 const matX=sin(z),matY=cos(z)
 const safe=pitch=>{
  const u=cos(pitch),v=sin(pitch)
  for(let j=0;j<points.length;j+=3){
   const X=points[j],Y=points[j+1],Z=points[j+2]+offset,up=X*matX+Y*matY
   const f=Z*u+v*up,w=X*matY-Y*matX
   if(high+up*u-Z*v-w*side-f*(f>0?front:-back)<0)return false
  }
  return true
 }
 if(safe(x))return
 // Find the nearest valid pitch. Also allow a modest upward tilt when the
 // hand drops below a raised platform or a staff has a large metal crown.
 let good=0,bad=x
 if(!safe(0)){
  for(let j=1;j<=10&&good===0;j++)for(let sign of [-1,1]){
   if(safe(j*.071*sign)){good=j*.071*sign;break}
  }
 }
 for(let j=0;j<10;j++){
  const a=(good+bad)*.5
  if(safe(a))good=a
  else bad=a
 }
 q.setFromEuler(e.set(good,y,z,'YXZ'))
}
const sternum=V(),spine=V(),backward=V(),pose=quat()
// Keep the butt clear of the ribcage as the leading palm slides up the
// haft. The soft margin avoids a pop at the tangent to the chest.
function balance(rig,q){
 const p=rig.pos,r=rig.rot
 rotate(increment,r[0])
 spine.copy(p[1]).applyQuaternion(increment).add(p[0])
 increment.multiply(rotate(local,r[1]))
 sternum.set(0,.303,0).applyQuaternion(increment).add(spine).sub(grip)
 backward.set(0,0,-1).applyQuaternion(q)
 const axial=sternum.dot(backward)
 if(axial<.064)return
 const side=max(0,sternum.lengthSq()-axial*axial)
 if(side>=.081)return
 const pad=min(1,(.081-side)/.044)
 const limit=.916-axial+.17*pad
 p[23].z=min(.594,p[23].z+max(0,limit-p[23].z)*pad)
}
// Solve for the barrel, not the wrist. With a tilted revolver the bore
// sits 8.5 cm above and slightly to either side of the hand. Use the actual
// hit point during hit stop so a lifted or defeated target cannot drag it.
const barrel=quat()
function sightGun(rig,i,m){
 if(!m||m.art||m.grab)return
 let h=null,gap=.108
 for(const part of m.hits){
  if(part.close||part.shape!=='cone'||!(m.flight&&part.clip==='volley')&&(part.clip==='shoot2'?1:0)!==i)continue
  const delta=abs(m.t-part.t)
  if(delta<gap){h=part;gap=delta}
 }
 if(!h)return
 const u=h.aim||m.target
 if(!u||u.death)return
 const x=u.x-grip.x,z=u.z-grip.z,flat=hypot(x,z)
 if(flat<.13)return
 const y=u.y-grip.y+(h.aim?0:u.air+min(1.62,u.data.scale*.835))
 from.setFromQuaternion(target,'YXZ')
 const offset=.085*rig.node.scale.y,roll=clamp(from.z,-.45,.45)
 const correction=Math.asin(clamp(offset*sin(roll)/flat,-.49,.49))
 const yaw=clamp(diff(rig.node.rotation.y,atan2(x,z))+correction,-.856,.856)
 const depth=flat*cos(correction)
 const pitch=clamp(Math.asin(min(.72,offset*cos(roll)/hypot(depth,y)))-atan2(y,depth),-1.127,1.116)
 const delta=m.t-h.t
 const blend=smooth(-.087,-.008,delta)*(1-smooth(.016,.098,delta))
 target.slerp(barrel.setFromEuler(e.set(pitch,yaw,roll,'YXZ')),blend)
}
export function carry(rig,dt,a){
 if(a.death||rig.def.k===1)return
 const r=rig.rot,p=rig.pos
 const gun=rig.def.k===2
 rig.node.updateMatrix()
 for(let i=0;i<(gun?2:1);i++){
  joint.identity();grip.set(0,0,0)
  for(let j of arm[i]){
   grip.add(pt.copy(p[j]).applyQuaternion(joint))
   joint.multiply(rotate(increment,r[j]))
  }
  grip.add(pt.copy(p[21+i]).applyQuaternion(joint))
  if(gun){
   target.copy(joint).multiply(rotate(increment,r[21+i]))
  }else{
   if(!rig.steel)rig.steel=quat()
   if(!rig.fresh||!dt)rig.steel.copy(rig.aim)
   else {
    pose.copy(rig.steel)
    sweep(rig.steel,rig.aim,1-Math.exp(-dt*(a.act?98:a.dash?67:46)))
    if(rig.def.cantor)rig.steel.copy(pose.rotateTowards(rig.steel,dt*34.8))
   }
   target.copy(rig.steel)
   if(rig.def.cantor)balance(rig,target)
  }
  grip.applyMatrix4(rig.node.matrix)
  if(gun)sightGun(rig,i,a.act)
  avoidFloor(rig,i,target,grip)
  back(r,target,i)
 }
}

export function aimWorld(rig,pitch,yaw,roll){
 (rig.aim??=quat()).setFromEuler(e.set(pitch,yaw,roll,'YXZ'))
}


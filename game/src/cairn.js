// The held pebble, the release and the projectile share one instanced mesh.
// Only the visual launch bridges the final few centimetres to the collision ray.
import {T,V,sin,cos,smooth,clamp,min} from './math.js'
import {Pen} from './mesh.js'
import {surface} from './paint.js'
const axis=V(),scale=V(),rotation=new T.Quaternion(),matrix=new T.Matrix4()
function stone(){
 const p=new Pen()
 p.sphere(0,0,0,.113,.102,.115,0xffffff,22,24,16,([x,y,z],a,j)=>{
  const m=1.104+.095*cos(5*a)*sin(j*.37)+.041*sin(a*9)*cos(j*1.1)
  return [x*m,y*m,z*m]
 })
 for(let k=0;k<p.n;k++){
  const offset=3*k,iy=4*k
  const z=p.p[offset+2],x=p.p[offset],y=p.p[offset+1]
  const ridge=sin(98*x+32*z)+cos(54*y+24*x)
  const grit=.736+.157*sin(83*y+1.62*cos(z*89-x*58))+.095*ridge
  const shade=smooth(-.033,.035,y+.008*ridge+.035*grit)
  p.c[iy]=(grit*.73+.246*shade)
  p.c[iy+1]=(grit*.688+.161*shade)
  p.c[iy+2]=(grit*.663+.091*shade)
 }
 for(let i of [-1,1])p.tube([[.012,.098,.021*i,.009],[.037,.115,.019*i,.008],[.077,.089,.024*i,.006],[.104,.056,.017*i,.001]],0xe3cf9b,22,6)
 return p.toGeo()
}
export class Pebbles{
 constructor(scene){
  this.mesh=new T.InstancedMesh(stone(),surface(['COUPLING']),56)
  this.mesh.frustumCulled=false
  this.mesh.castShadow=true;this.mesh.receiveShadow=true
  this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  this.mesh.count=0
  scene.add(this.mesh)
 }
 clear(){this.mesh.count=0}
 place(v,yaw,spin,s){
  const mesh=this.mesh
  if(mesh.count>=mesh.instanceMatrix.count)return
  rotation.setFromAxisAngle(axis.set(cos(yaw),.14,-sin(yaw)).normalize(),spin)
  mesh.setMatrixAt(mesh.count++,matrix.compose(v,rotation,scale.setScalar(s)))
 }
 show(b,team){
  this.clear()
  for(let u of b.units){
   if(u.data.id!==1||u.death||u.retired)continue
   const r=team.actors.get(u)
   if(!r?.node.visible)continue
   const m=u.act,dt=m?m.t-m.wind:-1
   const v=r.point(21,-.003,0,.082)
   if(m&&!m.done)m.marks[0].palm=v
   if(dt>=0&&dt<.403)continue
   this.place(v,u.yaw,.147*u.seed,r.node.scale.x*(dt<0?1:smooth(.403,.481,dt)))
  }
  for(let e of b.hazards){
   if(!e.fire||e.kind!=='stone')continue
   const dt=e.time-e.life
   const v=V(e.x,e.y,e.z)
   const p=e.palm
   if(p&&dt<.15&&v.distanceTo(p)<2.3){
    const k=clamp(dt/.15)
    // Ease out the lateral offset, keeping the forward speed monotonic.
    const fade=(1-k)*(1-k*k)
    const dx=sin(e.yaw),dz=cos(e.yaw)
    const forward=min(.74,(p.x-e.x)*dx+(p.z-e.z)*dz+e.speed*dt)
    const across=(p.x-e.x)*dz-(p.z-e.z)*dx
    v.x+=forward*(1-k)*dx+across*fade*dz
    v.z+=forward*(1-k)*dz-across*fade*dx
    v.y+=(p.y-e.y)*fade+.084*sin(k*Math.PI)
   }
   e.pebble=v
   this.place(v,e.yaw,.147*(e.from?.seed||0)+dt*14,.772+.65*smooth(.019,.15,dt))
  }
  if(this.mesh.count)this.mesh.instanceMatrix.needsUpdate=true
 }
}

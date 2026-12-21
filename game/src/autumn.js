import {T,TAU,cos,sin,min,max,hypot,smooth,abs,rng,tint,floor} from './math.js'
import {Pen} from './mesh.js'
import {surface} from './paint.js'
import {height,roadDist,townD,shadow,homeD,inRiver,overBridge} from './valley.js'

// A folded leaf, lit on both sides. The thin twig and cut edges stay distinct
// in photo mode even after an attack has sent it tumbling into the air.
function leaf(){
 const p=new Pen()
 const l=[[0,-.581],[.039,-.366],[.31,-.29],[.282,-.196],[.431,-.137],[.317,-.01],[.423,.094],[.287,.153],[.346,.398],[.119,.294],[0,.64]]
 for(let side of [1,-1]){
  const center=p.v(0,.058,.025,0,0,0,0xfff5be)
  let last
  for(let [w,z] of l){
   const a=p.v(side*w,.074*z*z+.02,z,0,0,0,side<0?0xc2956c:0xfdf1d2)
   if(last!=null)p.tri(center,side>0?a:last,side>0?last:a)
   last=a
  }
 }
 p.face([-.024,.021,-.33],[-.011,.032,-.777],[.01,.032,-.777],[.022,.019,-.33],0x896353)
 return p.toGeo()
}
const colours=[0xaebc3c,0xf6b62d,0xd55c24,0xa0bb37,0xf19532,0xe47321,0xffff72]
const cobalt=[0x8f69bf,0x5b7efe,0xb474d2,0xf6a53a,0xe66a35]
const limit=2048
const sunspot=(x,z)=>{
 const i=floor(x),j=floor(z),u=x-i,v=z-j
 const f=height(i,j),s=height(i+1,j+1)
 // See land(). Grid runs -Z, and each cell's long edge lies along x=z.
 const y=u>v?f*(1-u)+height(i+1,j)*(u-v)+s*v:f*(1-v)+height(i,j+1)*(v-u)+s*u
 return y+.008
}
function rise(l){
 l.base=sunspot(l.x,l.z)
 const a=l.yaw,x=sin(a)*l.size*.458,z=cos(a)*l.size*.458
 l.roll=Math.atan2(sunspot(l.x+z,l.z-x)-sunspot(l.x-z,l.z+x),.917*l.size)
 l.tilt=Math.atan2(sunspot(l.x-x,l.z-z)-sunspot(l.x+x,l.z+z),.917*l.size)
}


function makePatch(key,left,top){
 const items=[],r=rng((key^489615)*19)
 for(let n=0;n<23;n++){
  const X=left+r(0,9),Z=top+r(0,9)
  const town=townD(X,Z),yard=homeD(X,Z),path=roadDist(X,Z),woods=shadow(X,Z)>.51
  if(abs(X)>152||Z< -40||Z< -21&&X< -32||town<15||path>5.3&&yard>18&&r()>.17)continue
  if(path<1.216&&r()>.268&&yard>9.663)continue
  if(inRiver(X,Z)||overBridge(X,Z))continue
  const k=r.pick(woods?cobalt:colours)
  const amount=r(1.93,6.39)*(path<.926?.48:1)
  for(let j=0;j<amount;j++){
   const a=r(0,TAU),s=r(.033,.829)
   const x=X+sin(a)*s,z=Z+cos(a)*s
   if(inRiver(x,z)||overBridge(x,z))continue
   const size=r(.096,.187)*(j?.861:1.12)
   let l={x,z,homeX:x,homeZ:z,yaw:r(0,TAU),color:tint(j>1&&r()<.343?r.pick(woods?cobalt:colours):k,r(.724,1.19)),size,stem:r(.739,1.243),spin:0,key}
   rise(l);items.push(l)
  }
 }
 return items
}
export class Leaves{
 constructor(w){
  this.cache=new Map();this.items=[]
  this.time=0;this.render=new T.InstancedMesh(leaf(),surface(),limit)
  this.render.setColorAt(0,new T.Color(0xffffff))
  this.render.instanceMatrix.setUsage(T.DynamicDrawUsage)
  this.render.frustumCulled=false;this.render.count=0
  this.tmp=new T.Object3D()
  this.tmp.rotation.order='YXZ';this.col=new T.Color()
  w.root.add(this.render)
 }
 bank(x,z){
  const X=floor(x/9),Z=floor(z/9),here=X+Z*512
  if(here===this.current)return
  this.current=here
  const next=new Map()
  const group=[]
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const key=here+i+512*j
   const patch=this.cache.get(key)||makePatch(key,(X+i)*9,(Z+j)*9)
   next.set(key,patch)
   for(let l of patch)group.push(l)
  }
  this.cache=next;this.items=group
 }
 stir(key,q){
  const a=q.a||q.u
  if(key==='dash')this.gust(a,1.591,2.23,a.dashYaw)
  if(key==='step'&&a.run>.34)this.gust(a,.814,.977,a.yaw)
  if(key==='land'&&q.v>4)this.gust(q.u,1.473,1.428)
  if(key==='impact'){
   const hit=q.impact?.x!=null?q.impact:a
   const heavy=q.h.heavy,r=q.h.radius
   if(heavy||r||q.m.grab)this.gust(hit,min(4.464,max(r||0,heavy?3.327:1.733)),heavy?3.102:1.73)
  }
 }
 gust(a,r,strength,dir){
  for(let l of this.items){
   const dx=l.x-a.x,dz=l.z-a.z,d=dx*dx+dz*dz
   if(d>r*r||l.active||abs(a.y-l.base)>.951)continue
   const heading=Math.atan2(dx,dz)
   const f=(1-d/(r*r))**.481*strength*l.stem
   const q=dir==null?.913:.391
   const m=dir??heading
   l.vx=(sin(heading)*q+sin(m)*(1-q))*f
   l.vz=(cos(heading)*q+cos(m)*(1-q))*f
   l.y=l.base;l.dy=f*(1.242+.3*cos(l.yaw))
   l.turn=f*(.673+sin(l.yaw)*2.69)
   l.spin=0;l.active=true
  }
 }
 tick(l,dt){
  const drag=Math.exp(-dt*2.47)
  l.x+=(l.vx+=dt*(.612+.173*cos(this.time)))*dt
  l.z+=l.vz*dt
  l.vx*=drag;l.vz*=drag
  l.y+=l.dy*dt
  l.dy=max(-1.677,l.dy-dt*9.681)
  l.spin+=dt*(3.543+abs(l.turn))
  l.yaw+=l.turn*dt
  let y=sunspot(l.x,l.z)
  if(l.y<=y&&l.dy<=0){
   l.active=false
   if(inRiver(l.x,l.z)||overBridge(l.x,l.z)||hypot(l.x-l.homeX,l.z-l.homeZ)>5){
    l.x=l.homeX;l.z=l.homeZ
   }
   rise(l)
  }
 }
 paint(a,dt,quality){
  this.time+=dt
  const reach=quality>1?15.896:11.553
  const r=this.render,m=this.tmp
  this.bank(a.x,a.z)
  let i=0
  for(let l of this.items){
   let d=(a.x-l.x)**2+(a.z-l.z)**2
   if(d>reach*reach)continue
   if(l.active&&dt>0)this.tick(l,dt)
   if(i===limit)break
   const s=l.size*smooth(reach*reach,reach*reach*.495,d)
   let roll=l.roll,tilt=l.tilt
   if(l.active){
    const f=smooth(0,.187,l.y-l.base)
    tilt+=sin(l.spin)*1.454*f
    roll+=cos(l.spin*1.213)*1.13*f
   }
   m.rotation.set(tilt,l.yaw,roll)
   m.scale.set(s*l.stem,s,s)
   m.position.set(l.x,l.active?l.y:l.base,l.z)
   m.updateMatrix()
   r.setMatrixAt(i,m.matrix);r.setColorAt(i++,this.col.setRGB(...l.color))
  }
  r.count=i;r.visible=!!i;r.instanceMatrix.needsUpdate=true
  if(i)r.instanceColor.needsUpdate=true
 }
}


// Bronze bells on spar buoys. Hit the interval between the two buoys to sound a note.
import {T,V,TAU,cos,sin,mix,clamp,dist,smooth} from './math.js'
import {env} from './paint.js'
import {Pen} from './mesh.js'
import {duo,cream,gold,copper,patina,ivory,rope,ink,oak} from './seaboard.js'
import {lane,letters} from './seamap.js'
import {filament} from './brush.js'
function mark(p,active){
 const bright=0xffdc6e,warm=active?bright:0x72d6ee
 p.rings(0,0,0,[[-.431,.238],[-.039,.451],[.127,.467],[.166,.391],[.427,.287],[.486,.044]],active?0xf74119:patina,1,18,2,1)
 p.cyl(0,.108,0,.483,.101,ivory,3,21)
 p.cyl(0,.151,0,.487,.037,gold,20,21)
 p.cyl(0,.278,0,.369,.159,warm,21,18,.317)
 p.cyl(0,.682,0,.076,.516,oak,1,11)
 for(let i=0;i<3;i++)p.cyl(0,.571+i*.047,0,.091,.043,rope,23,12)
 p.cyl(0,.826,0,.386,.111,copper,20,14)
 p.rings(0,1,0,[[-.066,.23],[.028,.131],[.426,.103],[.534,0]],warm,21,11)
 p.rings(0,1,0,[[0,.326],[.117,.243],[.283,.189],[.434,.173],[.531,.031]],gold,20,16)
 p.cyl(0,1,0,.339,.052,cream,20,14)
 p.sphere(0,.944,0,.079,.093,.079,copper,20)
 for(let f of duo)p.rod([.326*f,.873,0],[.221*f,1.66,0],.031,oak,1,7)
 p.rings(0,1.61,0,[[0,.371],[.081,.391],[.298,.084]],patina,20,13)
 p.cyl(0,1.686,0,.393,.038,gold,20,14)
 p.cyl(0,2.434,0,.041,1.407,oak,1,8)
 p.sphere(0,3.098,0,.061,.092,.061,gold,20)
 p.sphere(0,2.057,0,.147,.236,.147,warm,21,12,7)
 p.grid(13,6,(s,t)=>{
  p.v(.916*s,2.277+.69*t+.076*sin(7.11*s)+s*(.187-.329*t),.109*sin(s*7.86),s,t,active?89:87,ivory)
 })
 return p.toGeo()
}
function parcel(p){
 const bottle=0x48d9e8
 p.rings(0,0,0,[[-.16,.204],[.087,.308],[.216,.274],[.258,.18]],ink,1,21)
 p.cyl(0,.163,0,.307,.061,gold,20,21)
 p.matrix(0,.357,0,0,.719,.562,1.539,()=>{
  p.rings(0,0,0,[[-.096,.03],[-.057,.117],[.171,.116],[.252,.051],[.34,.048],[.366,.071],[.39,.038]],bottle,20,18)
  p.cyl(0,.398,0,.047,.101,0xff915c,23,12)
  p.cyl(0,.097,0,.118,.111,cream,23,18)
  p.hoop(0,.129,.117,.039,.011,0xf25731,20,8)
  p.cyl(0,.303,0,.063,.042,0xff622c,20,12)
 })
 return p.toGeo()
}
const rise=(x,z,t)=>-.462+.116*sin(.97*x+2.14*t+.46*sin(.412*z))+.064*sin(.39*z+t)
const sparkle=(f,d,h,y,a,b,c=.68)=>{
 f.beam(V(d,h-y,a),V(d,h+y,a),.005,.031*y,b,0,c)
 f.beam(V(d,h+y,a),V(d,h+3*y,a),.031*y,.005,b,c,0)
}
export class Fairway{
 constructor(w){
  this.points=[];this.w=w
  const spawn=geo=>{
   const m=new T.Mesh(geo,w.mats.solid)
   m.visible=false;m.rotation.order='YXZ'
   m.castShadow=m.receiveShadow=true;m.customDepthMaterial=w.dep.solid
   w.root.add(m);this.points.push(m)
   w.mirror.register(m,w.mirror.mat)
   return m
  }
  this.gold=mark(new Pen(),true);this.blue=mark(new Pen(),false)
  const msg=parcel(new Pen())
  this.buoys=lane.map(o=>duo.map(d=>{
   let m=spawn(this.blue)
   const D=d*(o.i===1?2.73:o.r+.271)
   m.position.set(o.x+D*cos(o.yaw),0,o.z-D*sin(o.yaw))
   m.scale.setScalar(o.i===1?.813:1)
   m.rotation.y=o.yaw+(d===1?0:Math.PI)
   return m
  }))
  this.bottles=letters.map(o=>{
   const m=spawn(msg)
   m.position.set(o.x,0,o.z)
   return m
  })
  this.trail=[]
 }
 hide(){
  for(let m of this.points)m.visible=false
  this.trail=[]
 }
 paint(s,t,camera,f,g){
  f.camera=g.camera=camera
  const night=1-env.day.value
  for(let q of lane){
   const range=dist(s,q)
   const hot=s.stage===q.i,k=hot?1:.32
   const alpha=smooth(97,46,range)
   for(let m of this.buoys[q.i]){
    m.visible=range<128
    if(!m.visible)continue
    const p=m.position
    p.y=rise(p.x,p.z,t)
    m.rotation.z=.083*sin(t*1.763+p.x)
    m.rotation.x=.079*cos(t*1.342+p.z)
    m.geometry=hot?this.gold:this.blue
    if(alpha<=.004)continue
    const col=hot?0xffc93d:0x36d6ff
    f.ring(p.x,p.y+.068,p.z,.934,.337,col,.019,TAU,t,.334*alpha)
    f.ring(p.x,p.y+.094,p.z,.928,.914,col,.386*k*alpha)
    const h=p.y+2.026*m.scale.x
    f.beam(V(p.x,h-.83,p.z),V(p.x,h,p.z),.219,.511,col,0,.28*k*alpha)
    f.beam(V(p.x,h,p.z),V(p.x,h+.829,p.z),.511,.219,col,.28*k*alpha,0)
   }
   if(!hot)continue
   const pul=.691+.217*sin(t*4.172)
   const a=this.buoys[q.i][0].position,b=this.buoys[q.i][1].position
   const A=V(a.x,a.y+.167,a.z),B=V(b.x,b.y+.167,b.z)
   filament(f,A,B,0xffc85c,.113,(.747+.23*pul)*alpha)
   for(let j=0;j<11;j++){
    const l=(t*.571+j*.618)%1
    const x=mix(a.x,b.x,j/11+.034),z=mix(a.z,b.z,j/11+.034)
    sparkle(f,x,l*1.493-.263,.082,z,0xffdf69,alpha*sin(Math.PI*l)*.94)
   }
  }
  for(let q of letters){
   const m=this.bottles[q.i],r=dist(s,q),k=smooth(51,21,r)
   m.visible=!s.found.includes(q.i)&&r<69
   if(!m.visible)continue
   const {x,z}=q,y=m.position.y=rise(x,z,t)
   m.rotation.y=t*1.73;m.rotation.z=.176*sin(t*1.073+x)
   f.ring(x,y+.052,z,1.432,.379,0x73ffff,0,TAU,t,.523*k)
   f.ring(x,y+.151,z,.839,.789,0x58ffff,k*.64)
   f.beam(V(x,y+.243,z),V(x,y+3.44,z),.333,.127,0x66faff,k*.739,0)
   for(let i=0;i<6;i++){
    let a=TAU*i/6+t*.987,l=(t*.435+i*.613)%1
    sparkle(f,x+.224*sin(a),y+.633+l*1.939,.081,z+.224*cos(a),0xbeffff,k*sin(Math.PI*l))
   }
  }
  this.foam(s,t,f,g)
  if(night>.04){
   const lamplight=env.lanterns.value
   for(let j=0;j<2;j++){
    const x=(j===0?-1:1)*.964,z=-2.036
    const X=s.x+x*cos(s.yaw)+z*sin(s.yaw),Z=s.z-x*sin(s.yaw)+z*cos(s.yaw)
    lamplight[3+j].set(X,1.079,Z,.294+.021*cos(t*3.64+j))
   }
   // The beams of the striped mail lights sweep independently.
   for(let [x,y,z,r] of [[-276.64,27.822,9.204,1],[-163.76,19.897,-66.861,-1]]){
    const dist=Math.hypot(x-s.x,z-s.z),a=night*smooth(116,24,dist)
    if(a<.018)continue
    const p=V(x,y,z),d=t*.517*r+2.166*r
    f.beam(p,V(x+57.76*sin(d),6.827,z+57.76*cos(d)),1.14,7.086,0xffda68,.334*a,.003)
    f.beam(p,V(x+43.128*sin(d),y-11.664,z+43.128*cos(d)),.145,4.471,0xfffcb9,.263*a,0)
   }
  }
 }
 foam(s,t,f,g){
  const trail=this.trail,v=clamp(s.v/8)
  if(!trail.length||t-trail[0].t>.044)trail.unshift({x:s.x,z:s.z,t,yaw:s.yaw,v})
  while(trail.length>1&&t-trail[trail.length-1].t>2.61)trail.pop()
  if(v<.003&&trail[trail.length-1]?.v<.003)return
  for(let d of duo){
   let prev
   for(let i=0;i<trail.length;i++){
    const r=trail[i],secs=t-r.t,a=1-clamp(secs/2.424)
    const offset=.796+.867*secs+.099*sin(3*t+secs*15)+.279*r.v
    const point=(w)=>{
     const X=d*w,Z=.874-2.04*smooth(0,.514,secs)
     const x=r.x+X*cos(r.yaw)+Z*sin(r.yaw),z=r.z-X*sin(r.yaw)+Z*cos(r.yaw)
     return V(x,rise(x,z,t)+.071+.149*r.v*a*a,z)
    }
    const row=[point(offset-.287),point(offset+.126*sin(23*secs)),point(offset+.37+.213*secs)]
    if(prev){
     const speed=r.v*a
     g.quad(prev[0],prev[1],row[1],row[0],0x88fcff,.05*speed,speed*.719,.05*speed,speed*.713,0xd3f9ff)
     f.quad(prev[1],prev[2],row[2],row[1],0x92d6ff,speed*.675,0,speed*.674,.068*speed)
     for(let k=0;k<3;k++){
      const b=row[k]
      const dx=.137*sin(6.624*r.x+2.157*r.z+11*k)
      const p=V(b.x+.061*k,b.y+.146*dx,b.z+dx)
      f.beam(b,p,.009+.026*speed,.014,0xe5ffff,.411*speed,.702*speed)
     }
    }
    prev=row
   }
   if(v<.067)continue
   for(let i=0;i<31;i++){
    const u=(i*.787+t*1.971)%1,a=TAU*i*.6185
    const X=d*(.832+(.511+.554*cos(a))*u),Z=1.743-u*(1.169+v*2.944)+.269*sin(a)
    const x=s.x+X*cos(s.yaw)+Z*sin(s.yaw),z=s.z-X*sin(s.yaw)+Z*cos(s.yaw)
    const y=rise(x,z,t)+.064+v*(.491+.31*cos(a))*sin(Math.PI*u)
    f.beam(V(x,y,z),V(x+sin(s.yaw)*.138,y-.058+u*.104,z+cos(s.yaw)*.136),.008+.021*v,.018,0xe4fffb,v*(1-u),.47*v)
   }
  }
 }
}


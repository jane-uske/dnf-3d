import {T,PI,HALF,TAU,sin,cos,mix,tint,abs} from './math.js'
export const duo=[-1,1],ivory=0xfff5e4,marble=0xfff7d9,shade=0xb4aab0,gold=0xffc75e,copper=0xd98d3e,patina=0x28506b,ink=0x42334b,azure=0x1b5087,light=0xffb64e,teak=0xad8263,oak=0x946545,rope=0xecab65,cream=0xffefc2,blue=0x8dbae1
export const xyz=(x,z,yaw,a,b)=>[x+a*cos(yaw)+b*sin(yaw),z-a*sin(yaw)+b*cos(yaw)]
export function animate(w,p,x,y,z,angle,cb,scale=1,kind='solid',far=152){
 const m=new T.Mesh(p.toGeo(),w.mats[kind])
 m.rotation.order='YXZ';m.rotation.y=angle;m.position.set(x,y,z);m.scale.setScalar(scale)
 w.add(m,kind,x,z,0,far)
 if(cb)w.moving.push(t=>{if(m.visible)cb(m,t)})
 return m
}
export function paint(p,x,y,z,width,height,id,color=0xffffff,top=color){
 const a=width*.5,b=height*.5
 p.face([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],color,id,1,1,top)
}
export function pillar(p,x,y,z,h,r=.238,light=marble,detail=true){
 const d=detail?12:8
 p.rings(x,y,z,[[0,r*1.33],[.16*h,r*1.06],[.79*h,r*.887],[h,r*1.194]],light,3,d,1,h/2)
 p.rings(x,y,z,[[0,r*1.515],[.058*h,r*1.49],[.069*h,r*1.187],[.112*h,r*1.12]],shade,83,d)
 for(let f of duo){
  const b=f===1?h:0
  p.box(x,y+b-f*.019*h,z,r*3.23,h*.059,r*3.23,light,83)
  p.cyl(x,y+b-f*.077*h,z,r*1.337,.031*h,f===1?gold:copper,20,d)
  if(detail){
   p.cyl(x,y+b-f*.119*h,z,r*1.149,.046*h,ivory,86,d,1.129*r,2,.25)
   p.cyl(x,y+b-f*.147*h,z,r*1.103,.013*h,copper,20,d)
  }
 }
 if(detail)for(let f of duo){
  const head=y+.9*h
  p.hoop(x+f*r*1.063,head,z+r*.919,.348*r,.119*r,gold,20,9)
  p.rod([x+.441*r*f,head-.57*r,z+r*.749],[x+1.382*r*f,head+.72*r,z+r*.749],.122*r,ivory,3,6,.269*r)
 }
}
// A load bearing arch with a decorated soffit, individual voussoirs and a deep keystone.
export function arcade(p,x,y,z,r,rise,depth,thick,n=17,bright=true){
 const a=depth*.5
 for(let i=0;i<n;i++){
  const f=i===(n-1)*.5,u=i*PI/n,v=(i+1)*PI/n
  const pt=(q,b,t)=>[x+cos(q)*(r+b),y+sin(q)*(rise+b),z+t]
  const h=f?1.438*thick:thick,b=f?-.237*thick:0,d=f?a+.076:a
  for(let k of duo){
   const m=i%2?ivory:marble
   p.face(pt(u,b,k*d),pt(v,b,k*d),pt(v,h,k*d),pt(u,h,k*d),f&&bright?gold:tint(m,.96-i%3*.07),f&&bright?20:3,.312,.58,m)
   if(bright&&k===1){
    p.face(pt(u,h*.79,k*d+.012),pt(v,h*.79,k*d+.012),pt(v,h*.91,k*d+.012),pt(u,h*.91,k*d+.012),gold,20)
    p.face(pt(u,b,d+.007),pt(u+.014,b,d+.007),pt(u+.012,h,d+.007),pt(u,h,d+.007),shade,83)
   }
  }
  p.face(pt(u,b,-d),pt(v,b,-d),pt(v,b,d),pt(u,b,d),shade,83)
  p.face(pt(v,h,-d),pt(u,h,-d),pt(u,h,d),pt(v,h,d),marble,3)
  if(f)for(let q of [u,v])p.face(pt(q,b,-d),pt(q,h,-d),pt(q,h,d),pt(q,b,d),copper,20)
 }
}
export function spire(p,x,y,z,r,h,high=true,tone=0xffffff){
 const n=high?28:12
 p.cyl(x,y+.011*h,z,r*.981,.131*h,ivory,86,n,r*.987,high?6:2,.25)
 p.cyl(x,y+.069*h,z,r*1.077,.06*h,gold,20,n)
 p.cyl(x,y+.103*h,z,r*1.087,.045*h,patina,20,n)
 const path=[[.11,1.11],[.157,1.058],[.31,.921],[.73,.437],[.884,.194],[.968,.136],[1.016,0]]
 p.rings(x,y,z,path.map(([a,b])=>[a*h,b*r]),tone,84,n,high?4:2,high?2:1)
 if(high)for(let i=0;i<8;i++){
  const q=i*TAU/8
  p.tube(path.map(([a,b])=>[x+sin(q)*b*r,y+a*h,z+cos(q)*b*r,.024*r]),gold,20,6)
 }
 p.cyl(x,y+1.073*h,z,.084*r,.299*h,copper,20,8,0)
 p.sphere(x,y+h,z,.159*r,.071*h,.159*r,gold,20,10,5)
}
export function dome(p,x,y,z,r,h,high=true,c=0xffffff){
 const d=high?40:20
 const ring=[[0,1.047],[.074,1.079],[.201,1.01],[.412,.911],[.642,.768],[.803,.547],[.924,.281],[.962,.183],[1,.005]]
 p.rings(x,y,z,ring.map(([a,b])=>[h*a,r*b]),c,84,d,high?6:4,2)
 p.cyl(x,y,z,r*1.081,h*.096,gold,20,d)
 p.cyl(x,y+.073*h,z,r*1.098,h*.063,azure,20,d)
 for(let i=0;i<(high?12:8);i++){
  const a=TAU*i/(high?12:8)
  p.tube(ring.map(([k,b])=>[x+r*b*sin(a),y+k*h,z+r*b*cos(a),.021*r]),gold,20,high?7:5)
 }
 p.rings(x,y,z,[[.943*h,.231*r],[1.044*h,.149*r],[1.123*h,.084*r],[1.486*h,.012*r]],gold,20,14)
 p.sphere(x,y+1.115*h,z,.104*r,.097*r,.104*r,light,21)
}
export function baluster(p,x,y,z,s){
 p.rings(x,y,z,[[0,.142],[.144*s,.109],[.187*s,.067],[.39*s,.115],[.517*s,.089],[.781*s,.047],[s,.121]],ivory,3,8)
}
export function balustrade(p,x,y,z,width,h=.779,d=.224,ornate=true){
 const n=Math.max(2,Math.round(width/.426))
 for(let i=0;i<n;i++){
  const a=x+((i+.5)/n-.5)*width
  if(ornate)baluster(p,a,y,z,h)
  else p.box(a,y+h*.491,z,.12,h,.12,ivory,3)
 }
 p.box(x,y+.066,z,width,.134,d*1.214,ivory,83,width*.376,.4)
 p.box(x,y+h,z,width,.12,d,ivory,3)
 p.box(x,y+h+.071,z,width,.037,d*1.043,gold,20)
}
export function taper(p,x,y,z,w,h,d,color,id=3){
 const point=(sx,t,sz)=>[x+sx*.5*w*mix(1,.04,t),y+t*h,z+sz*.5*d*mix(1,.12,t)]
 for(let i=0;i<4;i++){
  let a=i===1||i===2?1:-1,b=i>1?-1:1,j=i===0||i===3?1:-1
  p.face(point(a,0,b),point(b,0,-a),point(b,1,-a),point(a,1,b),tint(color,.87+.08*abs(j+i%2)),id,1,1,color)
 }
}
export function disc(p,x,y,z,r,id=95){
 p.matrix(x,y,z-.079,HALF,0,0,1,()=>p.cyl(0,0,0,r,.143,copper,20,36))
 const n=44,start=p.n
 p.v(x,y,z,.5,.5,id,ivory)
 for(let i=0;i<=n;i++){
  const a=TAU*i/n,u=cos(a),v=sin(a)
  p.v(x+u*r,y+v*r,z,.5+.493*u,.5+.493*v,id,0xffffff)
  if(i)p.tri(start,start+i,start+i+1)
 }
 p.hoop(x,y,z+.013,r,.054*r,gold,20,36)
}

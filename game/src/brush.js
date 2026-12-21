import {T,V,PI,TAU,sin,cos,abs,max,min,hypot,clamp,mix,color,smooth} from './math.js'
import {swell} from './tidefront.js'
import {details,projectile,leadIn} from './omens.js'
// A single pair of dynamic draws for telegraphs, ink ribbons, tracer lines and spark polygons.
export class Brush{
 constructor(scene,add=false,limit=60000){
  let geo=this.geo=new T.BufferGeometry()
  const m=new T.ShaderMaterial({
   vertexShader:`
    attribute vec4 pigment;
    varying vec4 ink;
    void main(){
     ink=pigment;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec4 ink;
    void main(){gl_FragColor=ink;}`,
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending
  })
  m.forceSinglePass=true
  const mesh=new T.Mesh(geo,m);mesh.frustumCulled=false;mesh.renderOrder=add?22:18
  scene.add(mesh);this.mesh=mesh;this.size=limit
  this.pos=new T.BufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
  this.ink=new T.BufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',this.pos);geo.setAttribute('pigment',this.ink)
  this.index=0;this.field=()=>0
 }
 pt(v,col,a){
  const [r,g,b]=color(col),i=this.index++
  this.pos.setXYZ(i,v.x,v.y,v.z)
  this.ink.setXYZW(i,r,g,b,a)
 }
 tri(a,b,c,col,opacity=1){
  if(this.index>this.size-4)return
  this.pt(a,col,opacity);this.pt(b,col,opacity);this.pt(c,col,opacity)
 }
 quad(a,b,c,d,col,alpha=1,inside=alpha,end=alpha,inner=inside,col2=col){
  if(this.index>this.size-7)return
  this.pt(a,col,alpha);this.pt(b,col2,inside);this.pt(c,col2,inner)
  this.pt(a,col,alpha);this.pt(c,col2,inner);this.pt(d,col,end)
 }
 beam(a,b,w,h,col,alpha=1,end=alpha){
  const cross=V().subVectors(a,b).cross(V().subVectors(a,this.camera.position)).normalize()
  const l=a.clone().addScaledVector(cross,w),r=a.clone().addScaledVector(cross,-w)
  const L=b.clone().addScaledVector(cross,h),R=b.clone().addScaledVector(cross,-h)
  this.quad(l,r,R,L,col,alpha,alpha,end,end)
 }
 strip(a,b,w,col,alpha=1,h=.049){
  let dx=b.x-a.x,dz=b.z-a.z,L=hypot(dx,dz)||1
  let p=(x,z,f)=>V(x+f*w*dz/L,0,z-f*w*dx/L)
  let n=Math.ceil(L/1.27)
  for(let i=0;i<n;i++){
   let x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n),y=mix(a.x,b.x,(i+1)/n),d=mix(a.z,b.z,(i+1)/n)
   let row=[p(x,z,-1),p(x,z,1),p(y,d,1),p(y,d,-1)]
   for(let q of row)q.y=this.field(q.x,q.z)+h
   this.quad(...row,col,alpha)
  }
 }
 ring(x,y,z,R,r,col,opacity=1,arc=TAU,start=0,inside=opacity,ground=false,count=0){
  if(R<.004||opacity<=.006)return
  r=max(.001,r)
  let l=null,q=null
  let n=count||Math.ceil(max(7,min(84,R*8+19)*abs(arc)/TAU))
  for(let i=0;i<=n;i++){
   let a=start+i*arc/n,S=sin(a),C=cos(a)
   let m=V(x+S*R,y,z+C*R),p=V(x+S*r,y,z+C*r)
   if(ground){m.y+=this.field(m.x,m.z);p.y+=this.field(p.x,p.z)}
   if(i)this.quad(l,q,p,m,col,opacity,inside)
   q=p;l=m
  }
 }
 finish(){
  if(this.index){
   for(let x of [this.pos,this.ink]){
    x.clearUpdateRanges();x.addUpdateRange(0,this.index*x.itemSize);x.needsUpdate=true
   }
  }
  this.geo.setDrawRange(0,this.index);this.index=0
 }
}
export function filament(g,a,b,c,w=.144,opacity=1){
 g.beam(a,b,w,w*.78,c,.21*opacity)
 g.beam(a,b,w*.326,w*.176,c,.566*opacity)
 g.beam(a,b,w*.101,w*.076,0xfffacb,opacity)
}
export function sigil(g,x,z,r,c,t,opacity=.91){
 const ground=(phi,r)=>{let a=x+r*sin(phi),b=z+r*cos(phi);return V(a,g.field(a,b)+.073,b)}
 const ring=(a,b,s=TAU,p=0)=>g.ring(x,.063,z,a*r,b*r,c,opacity,s,t+p,opacity,true)
 ring(1,.982);ring(.938,.925);ring(.53,.516)
 for(let i=0;i<6;i++){
  const n=t+PI*i/3
  ring(.894,.879,.891,PI*i/3)
  ring(.814,.752,.067,PI*i/3)
  const u=ground(n,r*.853)
  g.strip(u,ground(n+TAU/3,r*.853),.018,c,opacity*.82,.077)
  g.ring(u.x,u.y,u.z,.114*r,.091*r,c,opacity,TAU,0,opacity,false,4)
 }
}
export function warning(g,f,e,t,d){
 const left=e.life-t,limit=leadIn(e)
 const delayed=limit<e.life
 if(delayed&&left>limit+.118)return
 if(e.swell)return swell(g,f,e,t,d)
 if(e.fire||!delayed||left<limit)details(e,t,g,f,d)
 if(e.shape==='shot'){
  if(e.fire&&e.kind==='stone'&&e.pebble){
   const p=e.pebble,k=clamp((e.time-e.life)/.091)
   const a=p.clone()
   const b=V(p.x-sin(e.yaw)*1.173*k,p.y,p.z-cos(e.yaw)*1.173*k)
   f.beam(a,b,.123,.004,0xffab4d,.89*k,.01)
   d.fire.add(p.x,p.y,p.z,.571,.571,e.col,.613)
   for(let side of [-1,1]){
    const dy=side*(.138+.031*sin(t*53)),end=b.clone()
    end.y+=dy*.59
    const start=a.clone();start.y+=dy
    f.beam(start,end,.021,.002,0xffdf9d,.871*k,.16)
   }
  }else if(e.fire){
   orb(g,f,d,e)
  }else projectile(g,f,e,t)
  return
 }
 const pct=clamp(1-left/limit),rad=e.r,inner=e.inner||0
 const lit=delayed?smooth(-.111,.19,limit-left):1
 const hot=e.fire?0:1-smooth(.031,.298,left)
 const rush=e.fire?1:lit*(.79+.21*pct)
 let alpha=(e.fire?.747:.585+.18*pct+.171*hot)*lit
 let col=e.fire?e.col:hot>.71?0xff6e32:0xff3729
 const rim=e.fire?0xffae58:hot>.647?0xffd47e:0xff794e
 if(e.shape==='lane'){
  const p=(j,v)=>V(e.x+sin(e.yaw)*j+cos(e.yaw)*v,0,e.z+cos(e.yaw)*j-sin(e.yaw)*v)
  if(e.drive&&e.fire){
   const actor=e.from
   const u=smooth(0,e.drive,t-e.life),z=u*rad,back=max(0,z-e.tail)
   const front=min(rad,z+e.front),fade=1-smooth(.84,1,u)
   g.strip(p(back,0),p(rad,0),e.width,0x961020,.37*fade)
   g.strip(p(back,0),p(front,0),e.width,0xff9832,.56*fade,.055)
   f.strip(p(front,-e.width),p(front,e.width),.038,0xfff3a1,fade*.923,.079)
   for(let side of [-1,1]){
    f.strip(p(back,side*e.width),p(rad,side*e.width),.038,col,fade*.889,.069)
    for(let i=0;i<5;i++){
     const X=e.width*side*(.581+.082*i+.053*cos(i*6.33+t*37))
     const A=p(z-.137,X),B=p(z-(1.26+.971*sin(i*5.27+t*42)),X*1.314)
     A.y=actor.y+.157+i*.231;B.y=A.y-.102
     f.beam(A,B,.085-i*.011,.009,i%2?e.col:0xffe68f,fade*(.491+.189*cos(t*31+i)))
    }
   }
   return
  }
  g.strip(p(0,0),p(rad,0),e.width,0x991130,.359*rush)
  g.strip(p(0,0),p(rad*pct,0),e.width*.904,col,.326*rush,.057)
  for(let i of [-1,1]){
   f.strip(p(0,i*e.width),p(rad,i*e.width),.038+.023*hot,col,alpha,.067)
   if(hot>.05)f.strip(p(0,i*(e.width-.078)),p(rad,i*(e.width-.078)),.028,rim,alpha*hot,.069)
   for(let j=.771;j<rad-.876;j+=1.867){
    let mark=j+.225*pct
    f.strip(p(mark,i*e.width*.61),p(mark+.601,0),.034,rim,alpha*.741)
   }
  }
  return
 }
 const arc=e.arc||PI,full=arc*2,start=e.yaw-arc
 let ring=(k,outer,inside,c,a,shade=a,h=.068)=>k.ring(e.x,h,e.z,outer,inside,c,a*lit,full,start,shade*lit,true)
 ring(g,rad,inner,0x93002b,.403,.192,.053)
 ring(g,mix(inner,rad,pct),inner,col,.477,.139,.054)
 ring(g,rad,rad-.079,0x3e0f20,.913)
 ring(f,rad,rad-.069-.033*hot,0xff4229,alpha)
 ring(f,rad-.106,rad-.13-.038*hot,rim,alpha)
 if(inner)ring(f,inner+.085,inner,col,.914)
 if(arc<PI){
  for(let v of [start,start+full]){
   const pt=V(e.x+sin(v)*rad,0,e.z+cos(v)*rad)
   f.strip(e,pt,.038,col,alpha,.072)
  }
 }
 if(e.fire&&e.dot){
  for(let j=0;j<7;j++){
   let a=TAU*j/7+t
   d.fire.add(e.x+sin(a)*rad*.731,e.y+.12,e.z+cos(a)*rad*.731,.41,.683,col,.577)
  }
 }
}


// A sliver of ink separates adjacent bolts in a volley. Tail length follows
// actual flight distance so nothing appears behind the caster at release.
function orb(g,f,d,e){
 const t=e.time-e.life
 const hex=e.kind==='hex',early=smooth(.029,.247,t)
 const v=V(e.x,e.y,e.z),q=f.camera.quaternion
 const direction=V(1,0,0).applyQuaternion(q)
 const yaw=e.from?.yaw??e.yaw
 const side=hex?abs(cos(yaw)*direction.x-sin(yaw)*direction.z):1
 const fade=hex?.296+.647*smooth(.085,.628,t*(.128+.872*side)):.93
 const glow=(hex?.122+.276*early:.27+.113*early)*fade
 const X=direction,Y=V(0,1,0).applyQuaternion(q)
 const R=e.r*(hex?.491+.247*early:.671+.127*early)
 const reach=min(t*e.speed,1.375)
 const tail=V(v.x-sin(e.yaw)*reach,v.y,v.z-cos(e.yaw)*reach)
 const hue=hex?0xed1993:e.kind==='bolt'?0x0067d4:e.col
 const pen=hex?0x340f31:0x13133b
 const tip=hex?0xff8adb:e.kind==='bolt'?0x62f5ff:0xffe18b
 const radial=(a,r)=>v.clone().addScaledVector(X,R*r*cos(a)).addScaledVector(Y,R*r*sin(a))
 if(reach>.05){
  g.beam(v,tail,R*.733,.008,hue,.811,.018)
  f.beam(v,tail,R*.341,.008,e.col,.473*fade,.01)
 }
 const close=v.distanceToSquared(f.camera.position)<33
 const n=close?30:15,step=TAU/n
 const theta=9.625*t+e.yaw*4.792
 // Three tapered filaments sweep in from the edge like a rotating brush.
 const stroke=(a,u)=>{
  const r=.97+.026*sin(3*a+.623*t)+.023*sin(5*a-3*t)
  const w=.093+.128*sin(a*1.5)**2
  const A=theta+a
  return [radial(A,r+.037*cos(a*9)),radial(A,r-w),radial(A+.432,.611*r),
    radial(A+u*.931,.94-.595*u),radial(A+u*.925,.915-.574*u-.22*sin(u*PI))]
 }
 const deep=hex?0x6d0e45:e.kind==='bolt'?0x0d2151:pen
 for(let k=0;k<3;k++){
  let a=TAU*k/3,old=stroke(a,0)
  for(let i=1;i<=n/3;i++){
   a+=step
   const u=i*3/n,next=stroke(a,u)
   const band=(i+k*2)%(n/3)
   const hot=band===1||band===2
   g.quad(old[0],old[1],next[1],next[0],pen,.674,.968,.581,.938,deep)
   g.quad(old[1],old[2],next[2],next[1],hot?e.col:deep,.977,.886,.994,.988,hue)
   g.quad(old[2],v,v,next[2],hue,.977,.963,.995,.984,tip)
   g.quad(old[3],old[4],next[4],next[3],hot?0xffefe2:tip,.811,.161,.984,.519)
   if(i===2||i===3){
    f.beam(old[3],next[3],R*.019,R*.029,tip,fade*.656,.85*fade)
    if(i===3)f.beam(radial(a+theta,.72),radial(a+theta+.421,1.228),R*.042,R*.004,tip,fade,.216*fade)
   }
   old=next
  }
 }
 if(close)for(let i=0;i<3;i++){
  let a=1.88*i-t*10
  d.fire.add(...radial(a,1.12).toArray(),.079,.078,e.col,fade*.618)
 }
 // The brightest part of the bolt stays small in the overlapping near field.
 d.fire.add(v.x,v.y,v.z,R*3.371,R*3.371,hue,glow)
 d.fire.add(v.x,v.y,v.z,R*1.31,R*1.31,tip,glow+.087,0,1)
 const mark=theta*.75
 const hub=radial(mark,.086)
 for(let j=0;j<4;j++){
  const reach=radial(mark+PI*.5*j,j%2?.317:.554)
  f.beam(hub,reach,R*(j%2?.079:.108),R*.003,0xfffae1,.917*fade,.277*fade)
 }
}


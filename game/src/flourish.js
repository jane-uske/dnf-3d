import {V,PI,TAU,HALF,min,clamp,smooth,sin,cos,rand} from './math.js'
import {filament} from './brush.js'
const pale=0xfff5de
const heart=u=>V(u.x,u.y+u.air+min(1.69,(u.data?.scale||1)*.951),u.z)
const mid=(v,t,yaw,fwd=0,side=0)=>V(v.x+sin(yaw)*fwd+cos(yaw)*side,v.y+t,v.z+cos(yaw)*fwd-sin(yaw)*side)
function sword(f,g,pt,ray,end,c,amp){
 const grip=pt.clone().addScaledVector(ray,-.373)
 const tip=pt.clone().addScaledVector(ray,1.426)
 const edge=pt.clone().lerp(tip,.731)
 const a=pt.clone().addScaledVector(end,.097),b=pt.clone().addScaledVector(end,-.097)
 const d=edge.clone().addScaledVector(end,.041),e=edge.clone().addScaledVector(end,-.041)
 g.quad(a,b,e,d,c,amp,.64*amp)
 g.tri(tip,d,e,c,amp)
 f.beam(pt,edge,.103,.053,c,.596*amp)
 f.beam(edge,tip,.054,.0,c,.87*amp)
 f.beam(pt,tip,.029,.007,0xe2feff,.904*amp)
 f.beam(pt,grip,.059,.017,c,.714*amp)
 for(let sign of [-1,1]){
  const q=pt.clone().addScaledVector(end,.262*sign).addScaledVector(ray,.027)
  f.beam(pt,q,.038,.003,pale,.937*amp)
 }
}
function wing(f,g,p,a,s,t,fade,col){
 const origin=mid(p,1.308,a,-.023,s*.252)
 for(let i=0;i<13;i++){
  const q=i/12,span=1.693+1.074*sin(q*PI*.93)
  const ang=-.77+1.768*q+.246*sin(13*t-2*q)
  const x=span*cos(ang)+.439
  const y=span*sin(ang)+.539
  const end=mid(origin,y,a,-.373-.573*q,x*s)
  let joint=mid(origin,.511+.761*q,a,-.368,.931*s)
  let ridge=mid(origin,y*.61+.353,a,-.656,.814*x*s)
  let edge=mid(ridge,.151,a,.052,.022*s)
  let alpha=fade*(.217+.221*q)
  g.quad(origin,joint,ridge,edge,col,.07*alpha,.62*alpha,.43*alpha,.54*alpha)
  f.beam(origin,joint,.077,.041,col,.159*alpha)
  f.beam(joint,ridge,.057,.114,col,.38*alpha)
  g.tri(ridge,edge,end,0x0d6572,.456*fade)
  f.beam(ridge,end,.109,.003,col,.732*alpha)
  f.beam(edge,end,.031,.002,pale,.61*alpha)
 }
}
// A translucent moon with an opaque core, eclipsed from the upper right.
function moon(f,g,d,v,r,c,fade,t){
 const X=V().setFromMatrixColumn(f.camera.matrixWorld,0),Y=V().setFromMatrixColumn(f.camera.matrixWorld,1)
 const orb=(origin,R,i)=>
  origin.clone().addScaledVector(X,R*cos(i)).addScaledVector(Y,R*sin(i))
 const core=v.clone().addScaledVector(X,r*.227).addScaledVector(Y,.156*r)
 const n=44
 let prev,low,dark
 for(let i=0;i<=n;i++){
  const a=TAU*i/n,o=orb(v,r,a),m=orb(v,r*.774,a),k=orb(core,r*.893,a)
  if(i){
   g.quad(prev,low,m,o,0x9517fe,.91*fade,.382*fade)
   g.tri(core,dark,k,0x160c31,.923*fade)
   f.beam(prev,o,.039,.044,c,.723*fade)
   if(sin(a+2.206)>.07)f.beam(prev,o,.016,.018,pale,.863*fade)
  }
  prev=o;low=m;dark=k
  if(i%5===0){
   let star=orb(v,r*1.25,a+t*2)
   d.fire.add(star.x,star.y,star.z,.128,.128,c,fade,t*3,4)
  }
 }
 d.fire.add(v.x,v.y,v.z,r*3.461,r*3.461,c,.357*fade)
}
function bolt(f,a,b,col,fade,t){
 let last=a
 const tick=Math.floor(t*21)
 for(let i=1;i<=12;i++){
  const u=i/12,l=i===12?0:.253
  const v=a.clone().lerp(b,u).add(V(l*sin(i*63.51+tick),.62*l*sin(i*101.27-tick),l*cos(i*218.56-tick)))
  filament(f,last,v,col,.145,fade)
  if(i%4===1){
   let end=v.clone().add(V(.469*cos(i),.38*sin(i*t),.396*sin(i)))
   f.beam(last,end,.026,.004,col,.65*fade)
  }
  last=v
 }
}
export function artMoment(fx,b,x,v){
 const {a,h,targets,m}=x,c=m.color,k=m.art,j=m.next-1
 const aim=targets.length?heart(targets[0]):v.clone().add(V(0,.921,0))
 const d=fx.dust
 switch(k){
  case 'gale':{
   const phi=j*2.4
   const dt=V(cos(phi)*2.076,sin(phi)*1.461,1.12*sin(phi))
   fx.add('ray',.177,{v:aim.clone().sub(dt),end:aim.clone().add(dt),c})
   if(h.final)fx.add('lift',.37,{v,c})
   break
  }
  case 'blood':{
   for(let i=0;i<(h.final?2:1);i++){
    let theta=i?1.146:j%2?.689:-.709
    fx.add('slice',h.final?.31:.218,{v:aim,r:h.final?4.14:1.911,c,theta,yaw:m.yaw})
   }
   if(h.final){
    d.sparks(aim.x,aim.y,aim.z,c,26,2.194)
    fx.add('blade',.376,{v:heart(a),end:mid(a,.917,m.yaw,7.77,0),c,yaw:m.yaw})
   }
   break
  }
  case 'phoenix':{
   const angle=2.4*j,hand=mid(a,.994+sin(angle)*.641,m.yaw,.137,cos(angle)*.863)
   fx.add('ray',.126,{v:hand,end:aim.clone().add(V(.263*sin(angle),.25*cos(angle),0)),c})
   if(h.final)fx.add('lift',.399,{v:V(aim.x,aim.y-.86,aim.z),c})
   break
  }
  case 'mountain':
   if(j===0)fx.add('pull',.48,{v,c,r:5.682})
   if(h.slam||h.final){
    const n=h.final?15:10
    for(let i=0;i<n;i++){
     let a=TAU*i/n,u=h.final?2.797:1.517
     fx.add('spike',.581,{v:mid(v,0,a,u),height:rand(.526,1.776),dx:.646*sin(a),dz:.646*cos(a),c:i%2?0xf2a741:0xd86a22})
    }
    fx.wave(v,c,h.radius,1.351,.357)
    d.cloud(v.x,v.y,v.z,17,1.72)
   }
   break
  case 'flurry':
   if(h.final){fx.wave(v,c,9.219,1.164,.35);for(let t of targets.slice(0,5))fx.nova(heart(t),c,9,.746)}
   for(let t of targets.slice(0,5)){
    fx.rays.push({m,h,v1:heart(t),gun:true,aux:t!==targets[0]})
   }
   for(let sign of [-1,1]){
    let phi=m.yaw+sign*1.124+TAU*2*smooth(.07,.946,m.t/m.last)
    fx.rays.push({m,h:{clip:sign===1?'shoot2':'shoot'},v1:mid(a,1.116+.713*sin(j),phi,9.23),gun:true,aux:true})
   }
   break
  case 'cannon':{
   let phi=TAU*j/4+.519
   const ground=mid(v,0,phi,h.final?0:1.651),sky=mid(ground,8.5,m.yaw,-3.56)
   fx.add('ray',h.final?.383:.216,{v:sky,end:ground,c:h.final?0xffedbc:c})
   d.sparks(ground.x,ground.y+.49,ground.z,0xff7213,h.final?44:18,h.final?2.4:1.141)
   fx.wave(ground,c,h.final?6.533:2.611,1.223,.307)
   if(h.final){fx.add('blast',.711,{v:ground,c})}
   break
  }
  case 'weave':
   fx.bolt(v,c)
   if(targets.length>1)for(let i=1;i<min(targets.length,5);i++)fx.add('ray',.183,{v:heart(targets[i-1]),end:heart(targets[i]),c})
   break
  case 'eclipse':
   fx.add('pull',.251,{v,c,r:4.411})
   if(h.final)fx.bolt(v,c)
   break
 }
}


export function illuminate(fx,b,m){
 const {g,f,dust:d}=fx,a=b.a,t=m.t,yaw=m.yaw
 const v=V(m.x,b.w.field(m.x,m.z)+.043,m.z)
 const fade=smooth(.0,.161,t)*(1-smooth(m.last-.066,m.end-.069,t)),c=m.color
 const target=()=>m.target&&!m.target.death?heart(m.target):v.clone().add(V(0,.984,0))
 if(fade<=0)return
 if(m.art==='gale'){
  for(let i=0;i<12;i++){
   let u=clamp((t-m.hits[i].t+.234)/.289)
   const r=3.816-3.572*u,h=.994+.69*sin(i*2.9)+1.079*(1-u)
   const phi=i*2.401+t*2.136+u*1.133
   const base=mid(v,h,phi,r,0),goal=target()
   let fly=goal.clone().sub(base).normalize()
   let l=V(sin(phi+HALF),.061,cos(phi+HALF))
   sword(f,g,base,fly,l,c,fade*(1-smooth(.436,1,u)))
  }
 }else if(m.art==='blood'){
  const center=mid(a,1.191,yaw,-.211)
  let alpha=fade*(.39+.47*smooth(.67,.98,t))
  for(let i=0;i<2;i++){
   const sign=i?1:-1
   let last,inner
   for(let q=0;q<=39;q++){
    const u=q/39,phi=PI*1.477*u+TAU*t*1.162+PI*i
    const height=sin(phi)*1.633*sign,r=2.661-.791*sin(t*PI)
    const point=mid(center,height,yaw,r*sin(phi)*.277,r*cos(phi))
    const midPt=point.clone().lerp(center,sin(u*PI)*.141)
    if(last){
     const fog=alpha*sin(u*PI)
     g.quad(last,inner,midPt,point,0xe32437,fog,.287*fog)
     f.beam(last,point,.036,.037,c,fog)
    }
    last=point;inner=midPt
   }
  }
 }else if(m.art==='phoenix'){
  for(let s of [-1,1])wing(f,g,a,yaw,s,t,fade,c)
 }else if(m.art==='mountain'){
  for(let i=0;i<12;i++){
   let theta=TAU*i/12
   const w=3.13-.911*smooth(.157,.481,t)
   let phi=theta
   const h=1.72*clamp(sin((t-.221)*PI*1.441),0,1)
   const pt=mid(v,.183+h*(.93+.347*sin(37*i)),phi,w)
   const low=mid(pt,-.282,phi),high=mid(pt,.341,phi,.076)
   const left=mid(pt,0,phi,0,-.139),right=mid(pt,0,phi,0,.144)
   g.tri(low,left,right,i%2?0x7b4130:0x9c592b,fade)
   g.tri(high,left,right,i%2?0xf3c481:0xdc8d46,fade)
   f.beam(high,left,.036,.021,c,.86*fade)
  }
 }else if(m.art==='flurry'){
  for(let j=0;j<3;j++){
   let R=1.469+.433*j,phi=-t*7.266+j*TAU/3
   f.ring(a.x,a.y+.41+.493*j,a.z,R,R-.061,c,.519*fade,2.84,phi,.167*fade)
   d.fire.add(a.x+sin(phi)*R,a.y+.41+.493*j,a.z+cos(phi)*R,.302,.325,c,.834*fade,phi,4)
  }
 }else if(m.art==='cannon'){
  const phi=4.2*t
  for(let j=0;j<4;j++){
   let u=phi+HALF*j
   f.ring(v.x,v.y+.166,v.z,2.64,2.544,c,fade,1.11,u,.472*fade)
   f.strip(mid(v,0,u,1.73),mid(v,0,u,3.22),.073,pale,.788*fade,.113)
  }
  let q=smooth(.588,m.last,t)
  if(q>0){
   const bomb=mid(v,8.671*(1-q),yaw,-3.622*(1-q))
   const z=1+1.49*q
   if(t<m.last+.013){
    d.fire.add(bomb.x,bomb.y,bomb.z,z,z,c,.949)
    d.fire.add(bomb.x,bomb.y,bomb.z,.57*z,.57*z,0xffdaad,1,0,1)
    f.beam(mid(bomb,3.019,yaw,-1.246),bomb,.017,.298,c,.13,.93)
   }
  }
 }else if(m.art==='weave'){
  const caster=(b.leader?fx.team.friend:fx.team.rig).point(21,0,0,.971)
  let sky=mid(v,3.483+.316*cos(TAU*t*2),t,1.368)
  bolt(f,caster,sky,c,.823*fade,t)
  bolt(f,sky,target(),c,.849*fade,t)
  for(let j=0;j<4;j++){
   let a=j*HALF+t*3.77
   f.ring(v.x,v.y+3.439,v.z,2.871,2.79,c,.64*fade,1.331,a,.3*fade)
   d.fire.add(v.x+sin(a)*2.8,v.y+3.439,v.z+cos(a)*2.8,.687,.687,c,.933*fade,a,4)
  }
 }else if(m.art==='eclipse'){
  const point=mid(v,3.163-.163*t,0)
  const radius=fade*(.691+.411*sin(2.656*t))
  moon(f,g,d,point,radius,c,fade,t)
  for(let i=0;i<4;i++){
   const h=i*.741
   const w=3.039-.729*i
   f.ring(v.x,v.y+.466+h,v.z,w,w-.112,c,.551*fade,2.691,PI*i-6.672*t,.075*fade)
   g.ring(v.x,v.y+.462+h,v.z,w,w-.276,0x320f45,.343*fade,2.691,PI*i-6.672*t,0)
  }
 }
}

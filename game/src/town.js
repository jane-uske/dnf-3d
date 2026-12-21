import {PI,TAU,HALF,cos,sin,mix,min,hypot,abs,floor,tint} from './math.js'
import './paint.js'
import {broadsheets} from './places.js'
import {handprint} from './maker.js'
import {trailPosts} from './signwork.js'
import './mesh.js'
import './valley.js'
import {plantTree,flowers} from './woods.js'
const dark=0x8c797b,oak=0xc6b4a6,light=0xffebc7,bronze=0xa96d37,gold=0xe3ae5d,iron=0x494150,blue=0x548bd5,lime=0xf9f9ff
const brick=0xf3f3f6
export function barrel(p,x,y,z,s=1,angle=0){
 p.at(x,y,z,angle,()=>{
  p.rings(0,0,0,[[0,0],[0,.306],[.063,.32],[.32,.364],[.49,.374],[.688,.353],[.88,.32],[.917,.311],[.92,0]],0xfad6a5,1,16,1.97,.87,0,([x,y,z],a,j)=>[x,y+(j===8?-.015:0),z])
  for(const [h,r] of [[.07,.33],[.23,.36],[.71,.361],[.871,.335]]){
   p.cyl(0,h,0,r,.057,0x50404a,20,16)
  }
  p.cyl(0,.922,0,.294,.015,0x775238,23,16)
  p.cyl(.15,.943,.082,.042,.027,0xc88e50,23,9)
 },s)
}
export function crate(p,x,y,z,s=.91,a=.1,c=oak){
 p.at(x,y,z,a,()=>{
  p.box(0,.5,0,.955,.97,.955,c,1,.69,.76)
  for(let f of [-1,1]){
   for(let v of [-1,1]){
    p.box(f*.467,.5,v*.467,.092,1,.092,light,1,.13,1)
    p.box(0,.5+v*.434,f*.468,.96,.112,.112,light,1,.55,.13)
    p.box(f*.477,.5+v*.434,0,.09,.112,.96,light,1,.55,.13)
   }
   p.beam([-.439,.073,.49*f],[.439,.93,.49*f],.119,.086,0xffe1aa)
   for(let i of [-1,1])p.sphere(.41*i,.5+.38*i,.539*f,.021,.021,.011,iron,20,6,3)
  }
 },s)
}
export function bell(p,x,y,z,s=1){
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[0,.32],[0,.415],[.07,.41],[.12,.345],[.21,.308],[.38,.269],[.534,.255],[.626,.196],[.667,.083],[.681,0]],bronze,20,24)
  for(let [y,r] of [[.066,.428],[.137,.35],[.205,.321],[.484,.28],[.554,.26]])p.cyl(0,y,0,r,.026,gold,20,24)
  p.hoop(0,.706,0,.088,.025,iron,20)
  p.sphere(0,-.032,0,.088,.096,.088,0x583a2e,20)
  p.hoop(0,.344,.29,.082,.014,gold,20,16)
  p.sphere(0,.343,.294,.041,.077,.026,gold,20)
 },s)
}
export function lantern(p,x,y,z,s=1,fire=0xffab3d){
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[-.34,.024],[-.253,.164],[-.19,.168],[.17,.196],[.24,.22],[.389,.03]],iron,20,6)
  p.cyl(0,0,0,.177,.377,fire,21,6,.209)
  for(let i=0;i<6;i++){
   let s=sin(TAU*i/6),c=cos(TAU*i/6)
   p.rod([s*.174,-.19,c*.174],[s*.203,.186,c*.203],.016,0x784533,20,5)
  }
  p.cyl(0,.211,0,.23,.032,gold,20,6)
  p.cyl(0,-.213,0,.195,.034,gold,20,6)
  p.hoop(0,.41,0,.057,.016,iron,20,12)
 },s)
}
export function lamp(w,x,z,a=0,s=1,c=0xffb444){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  p.rings(0,0,0,[[-.27,.203],[.37,.182],[.47,.125],[.543,.13],[.637,.078],[2.68,.055],[2.84,.1],[2.91,.019]],iron,20,10)
  for(const h of [.38,.58,1.9,2.58,2.69])p.cyl(0,h,0,h>.65?.092:.158,.054,gold,20,10)
  p.tube([[0,2.63,0,.047],[.447,2.63,0,.038],[.66,2.714,0,.027],[.71,2.73,0,0]],iron,20,8)
  p.hoop(.23,2.446,0,.177,.024,iron,20,14)
  lantern(p,.54,2.201,0,.868,c)
 },s)
 w.lamps.push([x+cos(a)*.54*s,y+2.201*s,z-sin(a)*.54*s,c,s*.93])
 w.obstacle(x,z,.14*s,2.74*s);w.shade(x,z,.9,.51)
}
export function flagline(p,a,b,n=10,colors=[0xc4412d,0xf2b34a,0x257a92,0xf8d69c],drop=.75,size=.74){
 const arr=[]
 for(let j=0;j<=n;j++){
  const f=j/n
  arr.push([mix(a[0],b[0],f),mix(a[1],b[1],f)-sin(PI*f)*drop,mix(a[2],b[2],f),.016])
 }
 p.tube(arr,0x402530,0,5)
 for(let j=0;j<n;j++){
  const a=arr[j],b=arr[j+1],c=colors[j%colors.length]
  const point=(t,d=0)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-d,mix(a[2],b[2],t)+d*.23]
  p.face(point(.14),point(.84),point(.51,size),null,c,22)
  
 }
}
// Hinged cloth tabs, a sewn lower hem and small winged bells on festival days.
function garland(w,a,b,n,drop,size){
 const p=w.tile(a[0],a[2],'sprig')
 const wire=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-sin(PI*t)*drop,mix(a[2],b[2],t),.016]
 p.tube(Array.from({length:n+1},(_,i)=>wire(i/n)),0x462739,0,6)
 for(let j=0;j<n;j++){
  const k=j%7,d=j===9?.91:.964+.12*sin(2.37*j)
  const symbol=k===1,pattern=k===4,style=symbol?2:pattern?1:j%3?0:1
  const height=size*d*(symbol?1.204:pattern?1.05:.958)
  const id=symbol?29:pattern?76:52
  const c=symbol||pattern?0xfff7ef:[0x43b6cf,0xe95947,0xffdb59,0x308da2,0xefe98e,0xff9949,0xfffaf0][k]
  const width=symbol?.742:pattern?.628:.587
  for(let f of [-1,1]){
   const [x,y,z]=wire((j+.5+f*width*.483)/n)
   p.cyl(x,y-.013,z,.023,.066,0xeeb968,20,5)
  }
  const tab=(s,t)=>{
   const v=1-t,edge=2*abs(s-.5)
   const taper=style===2?1-.067*v:style===1?1-.142*v:1-v*.884
   const cut=style===2?.216*edge:style===1?-.219*edge:0
   const [x,y,z]=wire((j+.5+(s-.5)*width*taper+.048*v*sin(j))/n)
   const h=height*(1-cut)*v
   const fold=.044*sin(s*7.9+1.3*j+t*.94)*taper*(1-.62*t)
   return [x+fold*.316,y-h-.012,z+h*.166+fold,v]
  }
  p.grid(6,6,(s,t)=>{
   let [x,y,z,v]=tab(s,t)
   let u=.047+.894*s
   if(pattern)u=.173+.45*s
   if(id===52)u=.038+s*.904*(1.-.38*v)
   p.v(x,y,z,u,id===52?.029+t*.884:pattern?.257+.471*t:.017+t*.966,id,c,v*.756)
  })
  for(let edge=0;edge<2;edge++){
   p.grid(1,6,(s,t)=>{
    const [x,y,z,v]=tab(edge+(s-.5)*.046,t)
    p.v(x,y,z,s,t,52,0xffde82,v*.756)
   })
  }
 }
}
export function rail(w,x1,z1,x2,z2,count,style=0){
 const p=w.tile(x1,z1)
 let last
 for(let j=0;j<=count;j++){
  let u=j/count,x=mix(x1,x2,u),z=mix(z1,z2,u),y=w.field(x,z),l=style?.98:.91+.15*sin(j*14)
  if(style){
   p.box(x,y+.536,z,.36,1.26,.36,lime,4,.28,.67)
   p.box(x,y+1.14,z,.45,.119,.45,0xedddbc,22)
   p.sphere(x,y+1.273,z,.119,.142,.119,gold,20,9,5)
  }else{
   p.cyl(x,y+l*.49,z,.121,l+.34,oak,1,8,.109,.32,.87)
   for(let k of [.311,.856])p.cyl(x,y+k,z,.131,.076,0xa47a46,23,8)
  }
  if(last)for(let q of [.29,.84])p.beam([last[0],last[1]+q,last[2]],[x,y+q,z],.132,.119,style?0x584952:oak,style?20:1)
  last=[x,y,z];w.shade(x,z,.89,.37)
 }
 w.rect((x1+x2)/2,(z1+z2)/2,hypot(x2-x1,z2-z1),.186,-Math.atan2(z2-z1,x2-x1),.91)
}
function awning(p,x,y,z,w,d,c,n=9,posts=true){
 p.at(x,y,z,0,()=>{
  const stripe=w/n
  for(let i=0;i<n;i++){
   let a=-w/2+i*stripe,b=a+stripe,col=i%2?0xffebb6:c
   p.grid(6,5,(u,v)=>{
    const z=-.06+(1-v)*d
    const y=-.25*z-.13*sin(v*PI)+sin(u*PI)*.045
    p.v(mix(a,b,u),y,z,u,v,22,tint(col,.87+.13*sin(u*PI)))
   })
   p.grid(8,2,(u,v)=>{
    p.v(mix(a,b,u),-.25*(d-.06)-(1-v)*(.155+.127*sin(u*PI)),d-.06+.019*sin(u*PI),u,v,22,v===0?gold:col)
   })
  }
  for(let f of [-1,1]){
   let xx=f*(w/2-.1)
   if(posts)p.cyl(xx,-y*.5-.17,d-.155,.055,y-.11,oak,1,9,.057,.16,.83)
   p.beam([xx,-.08,-.21],[xx,-.25*d-.047,d-.05],.092,.063,oak)
  }
  p.beam([-w/2,-d*.25-.052,d-.096],[w/2,-d*.25-.052,d-.096],.09,.09,dark)
 })
}
function sign(p,x,y,z,id){
 p.at(x,y,z,0,()=>{
  p.beam([0,.71,-.155],[0,.71,1.217],.095,.087,iron,20)
  p.hoop(0,.49,.278,.217,.027,iron,20,17)
  for(let zz of [.375,1.025])p.rod([0,.708,zz],[0,.44,zz],.022,bronze,20,6)
  p.box(0,.01,.69,.134,.941,.941,iron,20)
  for(let f of [-1,1])p.at(0,.01,.69,HALF*f,()=>{
   p.card(0,-.442,.072,.89,.89,0,0xffffff,id)
   if(id===24)handprint(p,.193,.185,.076,.171)
  })
  p.sphere(0,.71,1.24,.099,.098,.098,gold,20,8,6)
  p.card(0,-.376,1.17,.126,.77,0,oak,1)
 })
}
function portalFrame(p,x,y,z,w,h,c,id=18,style=0){
 const shade=style?0x6487bd:0xa79081
 p.at(x,y,z,0,()=>{
  p.box(0,h/2,0,w+.108,h+.127,.137,shade,style?22:1)
  p.card(0,0,.075,w,h,0,c,id)
  p.box(0,-.045,.064,w+.29,.113,.255,style?0xfff0d2:dark,style?22:1,.45,.33)
  if(style){
   p.tube(Array.from({length:13},(_,i)=>{
    let a=i/12*PI
    return [cos(a)*(w*.51+.05),h*.68+sin(a)*h*.37,.108,.065]
   }),0xf4dfbf,22,8)
   for(let f of [-1,1]){
    p.box(f*(w*.5+.057),h*.34,.099,.125,h*.68,.13,0xffe9c5,22)
    p.box(f*(w*.5+.057),h*.68,.099,.196,.133,.25,0xd99e5a,20)
   }
  }
 })
}
function facade(p,w,h,n=3,style=false,door=false,signId=0,store=0){
 const trim=style?0xe8cba7:dark,mat=style?22:1
 if(!style)for(let f of [-1,1]){
  p.box(w*.481*f,h/2,0,.189,h+.1,.195,trim,1,.19,1.7)
  p.beam([w*.48*f,h*.615,.052],[w*.274*f,h,.052],.133,.147,trim)
 }
 const levels=h>5?2:1
 for(let j=0;j<levels;j++){
  let top=h/levels*(j+1),bottom=j*h/levels
  p.box(0,top-.093,.036,w+.15,style?.21:.161,.208,trim,mat,2,.19)
  if(style)p.box(0,top-.192,.108,w+.24,.059,.286,0xd09b58,20)
  for(let a=0;a<n;a++){
   let x=(a+.5-n/2)*w/n,main=a===floor(n/2)&&door&&j===0
   let ww=main?1.28:style?.843:.918,hh=main?2.278:style?1.375:1.08
   let y=bottom+(main?.123:1.1)
   if(style&&main){
    p.box(x,y+hh*.48,.115,ww,hh,.15,0x2d5288,22)
    for(let f of [-1,1]){
     p.box(x+f*.32,y+hh*.48,.21,.589,hh*.968,.05,0x3960a8,22)
     for(let j of [.32,.77])p.box(x+.321*f,y+hh*j,.24,.431,hh*.266,.044,0x274579,22)
     p.sphere(x+f*.114,y+1,.295,.047,.062,.044,gold,20)
    }
    for(let f of [-1,1])p.cyl(x+f*.825,y+1.05,.14,.127,2.16,0xf0d3ad,22,12)
    p.tube(Array.from({length:14},(_,i)=>[x+.835*cos(i*PI/13),y+2.15+.477*sin(i*PI/13),.14,.133]),0xffe5bf,22,9)
    p.box(x,y+2.585,.146,.303,.334,.272,0xe4bc7e,22)
    p.box(x,.067,.117,1.91,.199,.644,0xf8ead1,4)
   }else{
    portalFrame(p,x,y,.061,ww,hh,0xffffff,main?18:style&&a%2?19:17,style)
   }
   if(!main){
    for(let f of [-1,1]){
     let s=style?.22:.151
     p.box(x+f*(ww*.5+s*.77),y+hh*.48,.131,s,hh,.09,style?0x2d65b6:oak,mat,.375,.74)
     for(let i of [.21,.84])p.box(x+f*(ww*.5+s*.77),y+hh*i,.192,s+.068,.063,.046,style?0x3d405c:iron,20)
    }
    if((a+j)%3===0){
     p.box(x,y-.15,.24,ww+.17,.198,.25,oak,1)
     p.card(x,y-.12,.282,ww+.54,.643,0,0xf3e4d1,14,.17,.23)
    }
   }
  }
 }
 if(door){
  if(signId)sign(p,-w*.34,2.35,.021,signId)
  if(store)awning(p,0,2.96,.123,w*.63,1.336,store,9)
  else{
   for(let f of [-1,1])lantern(p,f*1.16,1.83,.258,.68)
  }
 }
}
function gable(p,w,d,h,rise,c,style,wall=0xffffff){
 const W=w/2+.39,D=d/2+.42,H=h+rise
 for(let f of [-1,1]){
  p.grid(12,6,(s,t)=>{
   const xx=f*W*(1-t),zz=D*(s*2-1)
   const yy=h+rise*t-.19*sin(t*PI)+.077*(s*2-1)**2
   p.v(xx,yy,zz,s*D*.645,t*rise*.42,2,tint(c,1-.086*sin(t*PI)))
  },f===-1)
  p.beam([f*W,h-.075,-D],[f*W,h-.075,D],.186,.184,dark)
  p.at(0,0,f*d/2,PI*(f<0),()=>{
   p.face([-w/2,h-.11,0],[w/2,h-.11,0],[0,H-.083,0],null,wall,3,2,1)
   for(let s of [-1,1]){
    p.tube([[s*(W+.06),h,.45,.125],[s*W*.57,h+rise*.43-.185,.45,.121],[0,H+.03,.45,.126]],dark,1,9,.48,1.4)
    p.beam([s*.71,h,.03],[s*.695,H-rise*.342,.03],.116,.135,style?gold:dark,style?22:1)
   }
   p.box(0,h,.07,w,.14,.14,dark,1,2,.15)
   p.card(0,h+.287,.123,.961,1.045,0,lime,style?19:17)
   p.box(0,h+.246,.121,1.217,.137,.322,oak,1)
   p.card(w*.23,h-.97,.166,1.57,1.1,0,0xecf2da,16)
  })
 }
 p.beam([0,H+.016,-D-.07],[0,H+.016,D+.07],.17,.197,0x854d39,22)
}
function dome(p,x,y,z,r,c=blue){
 p.rings(x,y,z,[[0,r],[.17*r,r*1.033],[.48*r,r*.94],[.73*r,r*.777],[.95*r,r*.527],[r*1.142,r*.218],[r*1.24,.04]],c,2,28,3.6,1.85)
 for(let j=0;j<10;j++){
  let a=TAU*j/10
  let pts=[]
  for(let [h,R] of [[.09,1.04],[.46,.966],[.74,.779],[.967,.552],[1.149,.232],[1.25,.054]])pts.push([x+r*R*sin(a),y+h*r,z+r*R*cos(a),.031])
  p.tube(pts,0xfac364,20,6)
 }
 p.cyl(x,y+r*1.31,z,.125,.752,gold,20,9,.028)
 p.sphere(x,y+r*1.31+.37,z,.093,.133,.093,gold,20)
}
function house(w,x,z,a,W,D,H,opt={}){
 const p=w.tile(x,z),y=w.field(x,z)
 const {style=false,roof=0xffe6ce,signId=0,store=0,top=style?1:0}=opt
 const wall=style?[1,1.108,1.28]:0xf6e4c9
 p.at(x,y,z,a,()=>{
  p.box(0,.143,0,W+.159,1.55,D+.159,style?lime:0xc6c9c8,4,0,0)
  p.box(0,H/2+.31,0,W,H-.584,D,wall,3,0,0)
  for(let j=0;j<4;j++){
   const q=j*HALF,b=j%2?W:D,c=j%2?D:W
   p.at(sin(q)*b*.5,0,cos(q)*b*.5,q,()=>facade(p,c,H,c>=6.5?3:j===0?1:2,style,j===0,signId,store))
  }
  if(top===0)gable(p,W,D,H,2.01+W*.15,roof,style,wall)
  else {
   p.box(0,H+.064,0,W+.172,.279,D+.172,0xffdec3,22)
   for(let f of [-1,1]){
    p.box(f*W*.5,H+.274,0,.18,.49,D+.05,wall,22)
    p.box(0,H+.274,f*D*.5,W,.49,.18,wall,22)
    if(top===1)for(let i=0;i<5;i++)p.box((i-2)*W*.21,H+.61,f*D*.5,.548,.415,.287,wall,22)
   }
   if(top===2)dome(p,0,H+.18,0,min(W,D)*.448,roof)
   else if(top===3){
    p.cyl(0,H+1.21,0,W*.328,2.6,wall,3,16,W*.328,4,1)
    dome(p,0,H+2.41,0,W*.367,roof)
   }
  }
  if(!style){
   const t=H+1.26
   p.box(-W*.216,t,.47,.759,4.11,.745,0xe6d5cc,4,.59,1.71)
   p.box(-W*.216,t+2,.47,.88,.28,.88,0x75443d,22)
   p.box(-W*.216,t+2.16,.47,.7,.033,.7,0x261f25)
   p.card(.47*W,H-1.74,.53*D,2.41,1.93,0,0xb7d9c6,16)
  }
 })
 w.rect(x,z,W+.16,D+.16,a,H+1.85)
 for(let f of [-1,0,1])w.shade(x+cos(a)*f*W*.34,z-sin(a)*f*W*.34,D*.89,.59)
 if(signId)w.lamps.push([x+sin(a)*(D/2+.47),y+2,z+cos(a)*(D/2+.47),0xffc860,.67])
}


function ancientOak(w,x,z){
 const p=w.tile(x,z),y=w.field(x,z),r=w.r
 plantTree(w,x,z-.91,1.79,0,false,1.26)
 p.at(x,y,z,.321,()=>{
  p.rings(0,0,0,[[-1,3.9],[.31,3.475],[1.64,3.04],[3,2.797],[4.5,2.587,.0+2.45,-.177],[6.4,2.22,2.35,-.21],[8,1.83],[10.7,1.3],[15,.4]],0xd0b7a6,8,36,5.36,3.12,0,([x,y,z],a,j)=>[x*(1+.056*cos(a*7+.54*j)),y,z*(1+.051*sin(a*9-.67*j))])
  for(let j=1;j<14;j++){
   const a=TAU*j/14,s=sin(a),c=cos(a),h=r(4.4,7.2)
   const pts=[[s*2.22,h,c*2.155,.275],[s*2.545,3.267,c*2.646,.375],[s*3.072,1.655,c*3.056,.492],[s*4.11,.571,c*3.787,.62],[s*4.933,.24,c*4.75,.4],[s*5.593,-.11,c*5.77,0]]
   p.tube(pts,0xd3c2ad,8,12,1.28,1.71)
   const a2=a+.144
   if(j%2){
    p.tube([[s*1.997,4.886,c*2,.712],[sin(a2)*3.15,h+.366,cos(a2)*3.15,.65],[s*5.76,h+.711,c*5.767,.392],[s*7.148,h+2.172,c*7.163,.15]],0xa49b84,8,12,1.2,1.27)
    for(let k=0;k<5;k++)p.card(5.66*s+sin(k)*2,h-.747+cos(k)*.65,c*5.65+cos(k)*2,5.45,3.683,a+k*1.341,0x80b492,k%2?10:9,-.23,.95,0xd2ebcb)
    p.card(s*4.4,h-1.86,c*4.4,2.22,2.83,a,0xb3ddbc,16)
   }
  }
  p.at(0,.09,3.411,0,()=>{
   portalFrame(p,0,.042,0,2.151,2.721,0xffffff,18)
   for(let f of [-1,1]){
    p.tube([[1.636*f,-.217,0,.281],[1.43*f,1.14,-.087,.233],[1.228*f,2.41,-.08,.211],[.587*f,3.077,-.17,.183],[0,3.495,-.24,.116]],oak,1,12,.74,1.4)
    p.cyl(f*1.409,.93,.014,.247,.087,bronze,20)
    lantern(p,f*1.51,2.169,.31,.932)
    p.card(f*1.608,2.08,.18,1.751,1.242,-f*.12,0xe7eede,16)
   }
   for(let i=0;i<3;i++)p.box(0,.12-i*.09,.26+i*.278,2.96+i*.31,.27,.573,brick,4,1.8,.32)
   p.at(0,3.132,-.1,0,()=>gable(p,3.44,1.524,0,1.313,0x5cc4b9,false))
   bell(p,0,3.198,1.212,.85)
   p.hoop(0,3.563,1.075,.559,.065,bronze,20)
   for(let f of [-1,1])p.tube([[.4*f,3.212,1.086,.04],[.78*f,3.24,1.1,.102],[1.201*f,3.388,1.1,.012]],gold,20,7)
  })
  for(let i=0;i<3;i++){
   const b=1.24+i*1.84
   p.at(2.742*sin(b),1.752,2.742*cos(b),b,()=>portalFrame(p,0,0,0,.9,1.43,lime,17))
  }
  for(let j=0;j<4;j++){
    let a=1.3+j*1.71
    p.at(sin(a)*2.426,5.191,cos(a)*2.426,a,()=>portalFrame(p,0,0,0,.945,1.341,lime,19))
  }
  for(let i=0;i<3;i++)p.card(-2.64+i*.381,.096,3.491,1.56,1.162,-.7+.337*i,0xffffff,i===0?15:i===1?12:14)
  crate(p,2.36,.015,3.33,.746,-.32);crate(p,2.958,.012,3.031,.488,.115)
  barrel(p,2.913,.01,3.706,.801)
 })
 w.obstacle(x,z,3.72,15);w.shade(x,z,6.373,.85)
 for(let i=0;i<16;i++){
  let a=TAU*(i+.3)/16-1.3
  if(a<.88&&a>-.24)continue
  flowers(w,x+sin(a)*4.7,z+cos(a)*4.7,r(1,2.6),r.pick([11,12,15]))
 }
}
export function anvil(p,x,y,z,s=1){
 p.at(x,y,z,0,()=>{
  p.cyl(0,.306,0,.392,.643,oak,8,12,.361)
  p.cyl(0,.438,0,.388,.092,0x51373a,20,12)
  p.box(0,.67,0,.644,.124,.363,iron,20)
  p.box(0,.791,0,.326,.239,.244,0x392f3a,20)
  p.box(0,.951,0,.786,.156,.294,0x605961,20)
  p.rod([-.377,.931,0],[-.765,1.011,0],.112,iron,20,9,.019)
  p.beam([.166,1.06,.047],[.355,1.082,.56],.052,.061,light)
  p.box(.166,1.108,.047,.263,.134,.122,0x302638,20)
 },s)
}
function forge(w,x,z,a,style=false){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  p.box(0,1.77,0,4.748,4.44,2.766,0xe0c8ae,4,1.74,1.627)
  for(let f of [-1,1]){
   p.box(f*2.249,2,.038,.365,4.306,2.98,0x7e6560,1,.58,1.87)
   p.box(f*1.42,1.129,1.146,.571,2.294,1.44,0xad9990,4,.61,1.08)
   p.box(f*1.452,2.246,1.42,.676,.41,1.13,0x897a72,22)
  }
  p.card(0,.379,1.399,2.477,2.217,0,lime,27)
  p.box(0,.306,1.686,3.11,.453,1.193,0xbdaeab,4,1.7,.38)
  p.box(0,.607,1.787,2.171,.134,.608,0x522d2b,22)
  for(let j=0;j<18;j++){
   p.sphere(-.976+1.95*w.r(),.698+.13*w.r(),1.533+w.r()*.412,.157,.114,.143,j%3===0?0xff8b27:0x682725,j%3===0?21:22,7,5)
  }
  p.tube(Array.from({length:16},(_,i)=>[1.293*cos(PI*i/15),1.317+1.357*sin(PI*i/15),1.61,.245]),0x8d776c,4,9,.42,2.4)
  p.rings(0,0,0,[[2.43,2.112,1.639],[3.058,2.113,1.628],[4.397,1.021,1.014],[6.085,.871,.904],[6.224,1.039],[6.568,1.069],[6.61,.753],[6.326,.701]],0xb59e8b,4,12,3.47,1.824)
  for(let [y,r] of [[2.84,2.188],[4.501,1.074],[5.935,.962],[6.538,1.126]])p.cyl(0,y,0,r,.139,iron,20,12)
  p.card(0,2.86,2.191,.905,.939,0,lime,24)
  p.cyl(0,6.611,0,.92,.035,0x291c20,0,12)
  p.box(-2.284,.82,1.972,.98,1.736,.534,0x784d41,1)
  for(let i=0;i<4;i++)p.matrix(-2.634+i*.234,.915,2.321,0,0,(i-2)*.127,.874,()=>{
   p.box(0,.004,0,.149,1.372,.064,i%2?0x9fabb7:0xc5c1ab,20)
   p.cyl(0,-.748,0,.064,.228,0xb0bcbb,20,6,.001)
   p.box(0,.732,0,.426,.057,.094,gold,20)
   p.cyl(0,.911,0,.031,.339,dark,1)
   p.sphere(0,1.094,0,.051,.046,.044,gold,20)
  })
  anvil(p,-1.217,0,3.182)
  barrel(p,2.475,.037,2.345,.89)
  crate(p,2.74,0,1.586,.793)
  sign(p,2.189,2.091,1.37,24)
 })
 w.rect(x,z,5.556,3.919,a,4.61)
 const xx=x+sin(a)*2.003,zz=z+cos(a)*2.003
 w.fire.push([xx,y+.864,zz,1.235]);w.fire.push([x,y+6.61,z,-1.4])
 w.lamps.push([xx,y+1.109,zz,0xff7c24,1.66])
 w.obstacle(x-1.217*cos(a)+sin(a)*3.182,z+1.217*sin(a)+cos(a)*3.182,.44,1.01)
 w.shade(x,z,4.71,.79)
}
function stall(w,x,z,a,id,shade){
 const p=w.tile(x,z),y=w.field(x,z),r=w.r
 p.at(x,y,z,a,()=>{
  awning(p,0,2.758,-1.101,3.965,2.182,shade,9)
  for(let f of [-1,1])p.cyl(f*1.87,1.387,-1.042,.062,2.86,oak,1,9)
  p.box(0,.468,0,3.693,.973,1.82,dark,1,1,.66)
  p.box(0,.928,0,3.81,.122,1.97,oak,1)
  p.box(0,1.042,-.657,3.75,.326,.617,oak,1)
  p.box(0,.519,.951,1.747,.818,.064,shade,22)
  p.card(0,.152,.993,.787,.787,0,lime,id)
  for(let i=0;i<4;i++){
   let xx=-1.425+i*.912
   p.box(xx,1.019,.345,.848,.195,.864,light,1,.48,.427)
   for(let j=0;j<8;j++){
    let x=xx+(j%4-1.5)*.188,z=.26+floor(j/4)*.265
    let c=[0xc53624,0xffb533,0x60a53d,0x624379][i]
    if(id===25){
     c=[0xc8243d,0x226dc9,0x25ad81,0xcc42d1][i]
     p.sphere(x,1.19,z,.086,.108,.085,c,20,8,5)
     p.cyl(x,1.301,z,.033,.098,0xe2b798,22,8)
     p.cyl(x,1.365,z,.051,.037,gold,20,8)
    }else p.sphere(x,1.125+r(0,.036),z,.132,.13,.128,c,22,8,5)
   }
  }
  lantern(p,-1.611,1.857,.933,.69)
  barrel(p,2.165,0,.716,.88)
 })
 w.rect(x,z,3.877,1.986,a,2.74);w.shade(x,z,2.996,.74)
}
function pillar(p,x,y,z,h=5,r=.56){
 p.cyl(x,y+h*.47,z,r,h,0xe7d0bc,22,16,r*.92)
 for(let j=0;j<10;j++){
  const a=TAU*j/10
  p.rod([x+r*.982*sin(a),y+.34,z+r*.982*cos(a)],[x+r*.932*sin(a),y+h-.41,z+r*.932*cos(a)],.089,0xffebcc,22,6,.064)
 }
 for(let [q,s] of [[.13,1.42],[.374,1.234],[h-.255,1.22],[h-.05,1.44]])p.cyl(x,y+q,z,r*s,.211,0xe7c8a1,22,14)
 p.cyl(x,y+h-.322,z,r*1.24,.085,bronze,20,14)
}
export function arch(w,x,z,a=0,style=0,s=1){
 const p=w.tile(x,z),y=w.field(x,z),col=style===1?0x918b8b:0xfffff9
 p.at(x,y,z,a,()=>{
  for(let f of [-1,1]){
   const X=f*3.51
   p.box(X,2.23,0,1.24,5.992,1.718,col,4,.725,2.3)
   for(let h of [.369,4.253,5.184]){
    p.box(X,h,0,1.55,.353,2.033,style===1?0x918b8b:0xffe2ad,22)
    p.box(X,h+.176,0,1.63,.081,2.103,gold,20)
   }
   p.card(X,1.294,.871,1.001,2.672,0,lime,29)
   p.card(X,1.294,-.871,1.001,2.672,PI,lime,29)
   lantern(p,X,3.764,1.121,1.18)
   if(!style)dome(p,X,5.38,0,.855,blue)
   else p.card(X,3.715,1.128,2.42,1.838,.02,0x9cac87,16)
   w.rect(x+cos(a)*X*s,z-sin(a)*X*s,1.414*s,1.838*s,a,5.413*s)
  }
  for(let i=0;i<15;i++){
   const a=(i+.5)*PI/15
   p.matrix(cos(a)*3.047,3.773+sin(a)*2.091,0,0,0,a-HALF,1,()=>{
    p.box(0,0,0,.709,.751,1.608,col,4,.437,.356)
    p.box(0,.341,0,.76,.114,1.787,gold,20)
   })
  }
  p.box(0,5.987,0,1.34,1.248,1.968,bronze,20)
  for(let f of [-1,1])p.card(0,5.421,1.012*f,1.108,1.117,f>0?0:PI,lime,29)
 },s)
}
function fountain(w,x,z){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[-.17,2.377],[.152,2.42],[.241,2.27],[.554,2.198],[.618,2.32],[.732,2.28],[.732,1.998],[.242,1.962]],lime,4,28,5,1)
  p.cyl(0,.603,0,2.12,.066,0x4696bb,20,32)
  p.cyl(0,.281,0,2.32,.092,gold,20,30)
  pillar(p,0,.4,0,2.09,.4)
  for(let [y,r] of [[1.349,1.093],[2.503,.722]]){
    p.rings(0,y,0,[[0,.29],[.14,r*.81],[.353,r],[.413,r*.992],[.422,.27]],0xffe9bf,22,26)
    p.cyl(0,y+.362,0,r+.028,.054,gold,20,28)
    p.cyl(0,y+.426,0,r*.957,.025,0x5ec0dc,20,24)
    for(let j=0;j<8;j++){
     let S=sin(j*TAU/8),C=cos(j*TAU/8),n=r+.13
     p.tube([[.8*r*S,y+.425,.8*r*C,.036],[n*S,y+.311,n*C,.045],[n*1.133*S,y-.215,n*1.133*C,.028],[n*1.165*S,y-.783,n*1.165*C,.019]],0x91def5,21,6)
    }
    w.flows.push([x,y+.421,z,r])
  }
  bell(p,0,2.888,0,1.229)
 })
 w.obstacle(x,z,2.383,.73);w.shade(x,z,3.652,.68)
}


function clockhall(w,x,z){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,0,()=>{
  p.box(0,4.872,0,7.559,10.698,6.657,[1,1.08,1.25],3,2,3)
  for(let f of [-1,1]){
   p.box(f*3.582,5.109,0,.51,10.596,6.855,0xe5d0bb,4,.471,4)
   p.box(f*5.64,2.42,.469,4.096,5.774,5.874,[1,1.09,1.24],3,1.66,1.88)
   p.box(f*5.64,5.256,.469,4.451,.356,6.152,0xdab17d,22)
   portalFrame(p,f*5.67,1.726,3.456,1.32,2.491,lime,19,true)
   pillar(p,f*2.77,0,3.773,5.525,.41)
   pillar(p,f*7.517,0,3.705,5.354,.318)
   p.card(f*2.611,6.628,3.473,1.145,3.146,0,lime,29)
   dome(p,f*5.65,5.359,.54,2.206,0x4c8bc6)
  }
  p.box(0,5.449,3.876,7.427,.387,1.824,0xe8c6a3,4,3,.19)
  p.box(0,5.718,3.922,7.772,.16,1.897,gold,20)
  p.box(0,10.211,0,8.12,.463,7.241,0xf4d498,22)
  p.card(0,6.056,3.386,3.908,3.908,0,lime,28)
  p.hoop(0,8.02,3.506,1.85,.105,gold,20,48)
  p.hoop(0,8.02,3.496,1.99,.054,0x764632,20,48)
  portalFrame(p,0,.329,3.477,3.053,4.25,0xffffff,19,true)
  for(let i=0;i<3;i++)p.box(0,.329-i*.123,3.73+i*.469,5.836+i*.447,.24,1.171,lime,4,3,.243)
  p.cyl(0,11.903,0,2.429,3.105,lime,4,16,2.473,4,1.227)
  for(let f of [-1,1]){
   pillar(p,f*2.322,10.487,1.839,3.416,.253)
   p.card(f*1.143,10.704,2.388,.998,2.294,-f*.112,lime,19)
  }
  dome(p,0,13.271,0,3.337,0x4788bf)
  flagline(p,[-8,4.836,4.026],[-2.755,5.157,4.063],8)
  flagline(p,[8,4.836,4.026],[2.755,5.157,4.063],8)
 })
 w.rect(x,z,15.6,7.19,0,10.69);w.shade(x,z,7.71,.62)
}
export function postingBoard(w,id){
 const {x,z,yaw:angle}=broadsheets[id]
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,angle,()=>{
  p.box(0,1.298,0,2.224,1.409,.113,0x9a7567,1,.883,.924)
  for(let i=0;i<6;i++)p.box(-.932+i*.373,1.281,.052,.366,1.281,.047,oak,1,.259,.756)
  for(let f of [-1,1]){
   p.box(f*1.045,.945,0,.164,2.346,.209,light,1,.2,.86)
   p.beam([f*1.163,.233,0],[f*1.046,.894,-.007],.101,.213,light)
   for(let h of [.441,.589,1.888])p.box(f*1.045,h,0,.189,.063,.246,bronze,20)
  }
  for(let h of [.618,1.898]){
   p.beam([-1.169,h,.061],[1.169,h,.061],.148,.111,light)
   p.box(0,h+.052,.119,2.373,.022,.026,gold,20)
   for(let f of [1,-1])p.sphere(f*1.044,h,.127,.052,.055,.028,bronze,20,8,5)
  }
  for(let i=0;i<4;i++){
   const x=-.697+.463*i,y=1.287+sin(.167+i*1.917)*.178
   p.matrix(x,y,.102+i*.019,0,0,cos(1+i*2.79)*.147,1,()=>{
    p.box(0,0,0,.474,.634,.012,light,3)
    p.grid(4,4,(s,t)=>p.v((s-.5)*.469,(t-.5)*.627,.007+.054*Math.pow(1-t,4)*(.5+.5*cos(s*5+i)),.5*(i%2+.01+.98*s),1-.5*(floor(i/2)+.01+.98*(1-t)),77+id))
    p.sphere(0,.297,.022,.023,.026,.026,0x685349,20,8,5)
    p.sphere(.174,-.229,.056,.048,.057,.015,0xaa2d26,20,9,5)
    p.sphere(.177,-.228,.069,.029,.035,.008,0xd64733,20,8,4)
   })
  }
  p.matrix(0,2.011,0,.2,0,0,1,()=>p.box(0,0,0,2.54,.115,.814,0xe8ddd9,2,.95,.31))
 })
 w.rect(x,z,2.21,.23,angle,2.08)
}
export function trailSign(w,route){
 const [x,z,angle,scale]=trailPosts[route]
 const p=w.tile(x,z)
 p.at(x,w.field(x,z),z,angle,()=>{
  p.cyl(0,1.092,0,.114,2.484,0xe3cea7,1,10,.094,.232,1.19)
  for(let y of [.097,.209,1.047,2.24])p.cyl(0,y,0,.129,.057,0x6d5151,20,12)
  p.rings(0,2.25,0,[[0,.137],[.071,.142],[.108,.195],[.13,.185],[.22,.07],[.276,0]],bronze,20,12)
  p.hoop(0,2.371,0,.181,.017,gold,20)
  p.sphere(0,2.508,0,.049,.068,.049,0xffc862,20,10,6)
  for(let f of [-1,1]){
   const y=1.714+f*.256
   const tint=f===1?0xffbe4b:0xbce069
   // Two inset planks straddle the stake so their carved faces read from either side.
   p.matrix(.151*f,y,0,0,0,.027*f,1,()=>{
    for(let face of [1,-1])p.at(0,0,.129*face,face<0?PI:0,()=>{
     const d=f*face,row=(route%2)*2+(f>0?1:0)
     p.box(0,0,0,1.561,.403,.093,0xd3a674,1,.844,.174)
     p.grid(1,1,(s,t)=>p.v((s-.5)*1.472,(t-.5)*.387,.047,.012+s*.976,1-(row+.01+.98*(1-t))*.25,70+floor(route/2)))
     for(let m of [1,-1]){
      p.beam([-.758,m*.193,0],[.758,m*.193,0],.024,.108,m>0?0xffdead:0x935236,1,.038,.478)
      p.box(.748*m,0,0,.064,.411,.119,0x845239,20)
      for(let k of [1,-1])p.sphere(.749*m,.135*k,.062,.021,.022,.014,gold,20,6,4)
     }
     // The point is cut from solid wood, with a burnished chevron.
     p.face([.773*d,-.223,.048],[1.054*d,0,.048],[.773*d,.223,.048],null,0xcc9461,1)
     p.face([.773*d,.223,-.047],[1.054*d,0,-.047],[.773*d,-.223,-.047],null,dark,1)
     for(let k of [-1,1]){
      p.beam([.772*d,.214*k,.004],[1.054*d,0,.004],.029,.108,light)
      p.beam([.788*d,.126*k,.05],[.945*d,0,.05],.067,.024,0x48201d,0)
      p.beam([.788*d,.126*k,.064],[.945*d,0,.064],.036,.015,tint,0)
     }
    })
   })
  }
 },scale)
 w.obstacle(x,z,.144,2.42*scale);flowers(w,x+.17,z+.04,.713,14)
}
export function village(w){
 const p=w.tile(1,122)
 ancientOak(w,-5.84,111.75)
 forge(w,11.134,115.832,-.913)
 house(w,-14.47,123.723,1.296,7.31,5.493,5.711,{roof:0xffd5b6,store:0x5b9497,signId:25})
 house(w,12.96,129.458,-2.269,7.125,5.899,3.693,{roof:0x548ecc,signId:26})
 house(w,-8.932,135.683,2.686,6.674,5.353,3.556,{roof:0xffc699})
 house(w,14.442,106.68,-.883,6.666,5.717,6.348,{roof:0xc85f45})
 house(w,-18.461,112.076,.671,5.964,5.35,3.991,{roof:0xb37346})
 stall(w,-9.502,129.582,1.639,25,0x428990)
 stall(w,9.948,124.638,-1.563,26,0xbb3932)
 trailSign(w,0)
 postingBoard(w,0)
 for(let [x,z,a] of [[-4.762,124.592,-.47],[5.978,120.75,2.74],[2.967,105.293,3.01],[-12.274,133.597,1.546],[6.581,132.381,1.766]])lamp(w,x,z,a,.968)
 garland(w,[-9,5.074,122.6],[9.88,5.03,116.765],19,1.271,.587)
 garland(w,[9.88,5.03,116.765],[13.863,4.911,108],11,.787,.637)
 p.at(-4.95,.037,120.47,.392,()=>{
  barrel(p,0,0,0)
  barrel(p,-.61,0,-.532,.814)
  crate(p,-.937,0,.229,.846,-.249)
  crate(p,-.833,.847,.218,.543,.157)
  p.at(1,0,-.29,0,()=>{
   const ruby=0xe04631,trim=0xffcb6c,base=0x8a281e
   p.rings(0,0,0,[[0,0],[0,.32],[.093,.324],[.17,.265],[.227,.256],[.293,.21],[.713,.21],[.806,.31],[.878,.316],[.938,.26]],base,22,20)
   for(let h of [.149,.277,.706,.858])p.cyl(0,h,0,h===.149?.291:h===.858?.324:.228,.041,trim,20,18)
   p.box(0,1.169,0,.821,.591,.498,ruby,22)
   for(let y of [.879,1.454]){
    p.box(0,y,0,.894,.057,.564,base,20)
    p.box(0,y+.031,0,.882,.021,.552,trim,20)
   }
   for(let side of [-1,1]){
    for(let f of [-1,1]){
     p.cyl(.393*f,1.164,.221*side,.046,.526,base,22,9)
     for(let h of [.961,1.404])p.sphere(.393*f,h,.261*side,.024,.027,.018,trim,20,7,4)
    }
    p.box(0,1.273,.25*side,.674,.132,.019,trim,20)
    p.box(0,1.26,.261*side,.607,.077,.019,0x241727)
    p.box(0,1.324,.286*side,.706,.034,.099,bronze,20)
    p.box(0,1.061,.251*side,.278,.167,.021,0xffe8ad,3)
    for(let f of [-1,1]){
     p.beam([0,1.041,side*.267],[f*.13,1.143,side*.267],.012,.011,bronze,20)
     for(let j=0;j<3;j++){
      p.beam([f*.151,1.015+j*.044,side*.269],[f*(.241+j*.041),1.053+j*.052,side*.269],.032,.026,trim,20)
     }
    }
    p.sphere(0,1.035,.271*side,.037,.038,.015,base,22,10,6)
   }
   p.matrix(0,1.493,0,0,0,HALF,[1,1,1.16],()=>{
    p.cyl(0,0,0,.231,.828,ruby,22,22)
    for(let f of [-1,1])p.cyl(0,.41*f,0,.239,.042,trim,20,22)
   })
   p.cyl(0,1.731,0,.083,.066,bronze,20,12)
   p.sphere(0,1.798,0,.079,.088,.079,trim,20,13,8)
  })
 })
 w.obstacle(-5.432,120.627,.677,.873)
 w.obstacle(-4.137,119.82,.361,1.853)
 rail(w,3.45,112.642,3.728,105.586,4)
 rail(w,-3.786,105.894,-3.586,98.227,4)
 rail(w,-10.001,107.745,-13.866,113.665,4)
 rail(w,5.583,128.13,6.043,134.003,3)
 rail(w,13.429,122.08,19.727,121.984,3)
 for(let i=0;i<17;i++){
  let a=TAU*i/17
  let x=19.96*sin(a),z=122+18.333*cos(a)
  if(abs(x)>3&&abs(z-122)>4)plantTree(w,z<107&&abs(x)<5?x*1.7:x,z,w.r(.991,1.611),i%3?0:5)
 }
 for(let [x,z,s] of [[7.788,110.29,1.662],[-8.67,119.006,1.18],[-5.439,129,.973],[5.902,138,1.5],[-5.157,101.2,1.42],[6.07,96.836,1.881],[-5.794,95.131,1.395]])plantTree(w,x,z,s)
 for(let i=0;i<149;i++){
  let x=w.r(-15,15),z=w.r(102,137)
  if(abs(x)<3.4||abs(z-122)<1.906||hypot(x,z-122)<7)continue
  flowers(w,x,z,w.r(.577,1.69),w.r.pick([12,14,11,14,13,15]))
 }
 for(let i=0;i<10;i++){
  let x=w.r(3.85,6.019),z=w.r(105,112.426)
  flowers(w,x,z,w.r(.73,1.4),i%2?14:11)
 }
 const shoots=w.tile(0,119,'sprig')
 for(let [x,z,s] of [[2.3,115.942,1.08],[3.94,116.71,1.46],[-2.356,116.732,1.24],[-3.366,117.48,.8],[-4.492,120.713,.71],[-5.37,121.08,.6]]){
  for(let i=0;i<17;i++){
   let xx=x+cos(i*1.134)*s*(.207+.373*sin(i*9.71)),zz=z+sin(i*1.146)*s*.434
   const size=(.383+.184*sin(i*.781))*s
   shoots.card(xx,w.field(xx,zz)-.027,zz,size,size*.663,i*1.291,0xa6b283,i%9?13:12,.123,.311,0xfaffce)
  }
 }
 for(let [x,z] of [[-4.1,121.11],[-6.4,120.78],[3.973,116.77],[5.883,115.93],[4.897,113.1],[-3.859,117.6],[-3.41,108.722]])flowers(w,x,z,.886,14)
}
export function town(w){
 const p=w.tile(40,16)
 clockhall(w,40,-.628)
 fountain(w,40,18)
 arch(w,38,39,0,0,1.15)
 arch(w,15,17,HALF)
 arch(w,64,17,HALF)
 house(w,25.64,26.85,1.962,7.94,6.474,7.374,{style:true,top:2,roof:0x527db5,store:0xe2ae53,signId:26})
 house(w,25.21,14.842,1.531,8.141,6.328,6.142,{style:true,top:1,signId:25})
 house(w,28.819,4.79,.712,6.79,6.217,6.272,{style:true,top:3,roof:0x43a79e})
 house(w,53.473,26.284,-1.927,8.84,6.675,6.293,{style:true,top:2,roof:0x4295d8,signId:26,store:0xc03532})
 house(w,54.147,6.487,-.787,7.96,6.227,7.266,{style:true,top:1,signId:24})
 forge(w,53.026,15.399,-1.423,true)
 for(let f of [-1,1]){
  house(w,40+f*13,36.34,f<0?2.36:-2.36,6.841,5.55,4.57,{style:true,top:1})
  house(w,40+f*19,31.08,-f*1.9,6.3,5.447,6.852,{style:true,top:2,roof:0x4385c3})
  house(w,40+f*22,6.516,-f*1.2,7.299,6.3,7.624,{style:true,top:2,roof:0x327eaa})
  house(w,40+f*12,-4.956,f<0?.351:-.411,6.441,6.463,6.533,{style:true,top:3,roof:0x6589bd})
  for(let j=0;j<5;j++){
   const x=40+f*7.761,z=5.593+j*7.076
   if(j!==2)lamp(w,x,z,f<0?0:PI,1.072)
  }
  rail(w,40+f*21.665,22.501,40+f*18.432,25.292,3,1)
 }
 flagline(p,[28.11,5.95,26.194],[50.641,6.09,26.416],23,undefined,1.833,.788)
 flagline(p,[28.11,5.95,26.194],[36.819,5.795,39.26],15,undefined,1.149,.689)
 flagline(p,[42.522,5.795,39.22],[50.641,6.09,26.416],15,undefined,1.439,.692)
 flagline(p,[30.197,5.673,9.73],[49.733,5.869,9.672],19,undefined,1.337,.654)
 postingBoard(w,1)
 trailSign(w,3)
 stall(w,30.927,19.832,1.515,25,0x309685)
 stall(w,48.78,21.283,-1.341,26,0xc84f3b)
 stall(w,32.821,30.831,1.851,26,0xd99746)
 for(let i=0;i<6;i++){
  const x=i%2===0?30.83:49.41,z=[23.049,10.61,9.225,32.308,33.657,29.007][i]
  p.cyl(x,.353,z,.739,.737,0xd6c6b2,4,20,.83,2,.47)
  plantTree(w,x,z,.624,i%2?0:5)
  flowers(w,x+.323,z+.796,.976,14)
 }
 for(let i=0;i<13;i++){
  let x=i<7?27.951:50.428,z=i<7?19.561+i*.467:19.349+(i-7)*.49
  if(i%3===0)barrel(p,x,.015,z,w.r(.641,.877));else crate(p,x,.017,z,w.r(.37,.557),w.r(-.5,.5))
 }
}


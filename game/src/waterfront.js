import {PI,HALF,sin,cos,mix,rng,tint} from './math.js'
import {Pen} from './mesh.js'
import {jettyZ} from './quay.js'
import {barrel,crate,lantern} from './town.js'
import {duo,teak,oak,rope,cream,patina,copper,ivory,gold,light,ink,animate} from './seaboard.js'
const pin=0x77533e,pine=0xe9b187
const deck=.57
function wrap(p,x,y,z,r,n=3){
 for(let i=0;i<n;i++)p.cyl(x,y+.052*i,z,r,.057,rope,23,9)
}
function brace(p,a,b,r=.082){p.rod(a,b,r,teak,1,8,r*.873)}
function rigging(p,a,b,d=.294,s=.022,n=13){
 const row=[]
 for(let i=0;i<=n;i++){
  const t=i/n
  row.push([mix(a[0],b[0],t),mix(a[1],b[1],t)-sin(t*PI)*d,mix(a[2],b[2],t),s])
 }
 p.tube(row,rope,23,6,1,1)
}
function causeway(w,z,large){
 const length=large?14.14:10.25,h=large?1.949:1.48,start=-152.75,x=start-length/2,p=w.tile(x,z),r=rng(z*1163)
 const N=large?41:30
 const step=length/N
 for(let i=0;i<N;i++){
  const a=start-(i+.5)*step
  p.box(a,deck-.068+r(-.011,.012),z+r(-.054,.054),step-.011,.14,h*2+r(-.077,.074),tint(0xffecc3,r(.61,1.003)),1,.457,1.35)
  if(!(i%3))for(let f of duo)p.cyl(a,deck+.016,z+f*(h-.229),.036,.018,ink,20,6)
 }
 for(let f of duo){
  const b=z+f*(h-.149),m=large?5:4
  p.box(x,.344,b,length+.311,.311,.242,oak,1,4,.55)
  for(let i=0;i<=m;i++){
   const X=start-i*length/m,y=i===0||i===m?1.6:1.364
   p.cyl(X,.02,b,.148,2*y,pin,1,11,.171)
   p.cyl(X,y+.032,b,.181,.064,patina,20,11)
   p.cyl(X,y+.076,b,.134,.026,gold,20,11)
   wrap(p,X,1.127,b,.181,3)
   w.obstacle(X,b,.173,y-deck)
   if(i>0){
    rigging(p,[X,1.203,b],[X+length/m,1.2,b],.326,.034)
    brace(p,[X,-.439,b],[X+length/m,.4,b],.127)
   }
   if(i===m||!i){
    lantern(p,X,y+.4,b,.828)
    w.lamps.push([X,y+.391,b,light,.726])
   }
  }
  w.rect(x,b,length-.16,.069,0,.66)
  for(let j=0;j<3;j++){
   let a=start-(.25+j*6.3)
   if(j===2&&!large)continue
   p.hoop(a-.48,.132,b+f*.219,.283,.082,ink,23,18)
   p.hoop(a-.48,.32,b+f*.205,.281,.041,rope,23,18,PI)
  }
 }
 const end=start-length
 w.rect(end,z,.08,h*1.98,0,.437)
 p.box(end,.764,z,.112,.169,h*2,teak,1)
 for(let f of duo)brace(p,[end+.253,.4,z+h*f],[end,-1,z+h*f],.147)
}
function mooring(w,x,z,a){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  barrel(p,0,0,0,.937,.131)
  crate(p,.62,0,.326,.689,-.311)
  crate(p,-.725,0,.181,.872,.18)
  crate(p,-.71,.875,.164,.647,.096)
  for(let i=0;i<5;i++)p.matrix(.428,.747+i*.041,.351,HALF,0,.022,1,()=>p.hoop(0,0,0,.188+.017*sin(i),.031,rope,23,16))
  lantern(p,-.72,1.741,.141,.613)
 })
 w.rect(x,z,2.126,1.073,a,1.351)
 w.shade(x,z,1.724)
 w.lamps.push([x,y+1.718,z,light,.861])
}
export function docks(w){
 for(let z of jettyZ)causeway(w,z,z===26)
 for(let [z,h] of [[20.82,5.871],[31.17,5.861]]){
  const x=-153.989,p=w.tile(x,z)
  p.box(x,-.573,z,.583,2.202,h,ivory,83,2,.911)
  p.box(x,.528,z,.824,.168,h+.087,cream,83)
  p.box(x,.269,z,.782,.29,h+.035,ivory,86,3,.25)
  for(let f of duo){
   p.cyl(x-.077,.336,z+f*(h*.45),.155,1.491,patina,20,12,.132)
   p.cyl(x-.077,1.088,z+f*(h*.45),.192,.123,gold,20,14)
  }
  w.rect(x,z,.402,h,0,.467)
 }
 moored(w,-166.912,34.612,.242,1.154)
 moored(w,-166.651,15.118,2.913,1.032,89)
 moored(w,-186.61,24.134,HALF,.737,88,true)
 mooring(w,-152.13,32.591,.093);mooring(w,-151.86,20.021,.208)
}


// Hull strakes, deck and brass wales share one profile. Each standing stay
// is tied to a real rib. The patched mainsail bellies out between two yards.
const breadth=t=>.087+1.352*Math.pow(Math.max(.0001,sin(t*PI)),.584)*(1.114-.287*t)
const keel=(u,t,f)=>[f*breadth(u)*(.391+.609*Math.sin(t*1.809)),-.776+t*1.992+(u>.55?.419:.512)*Math.pow((u-.5)*2,4),10.36*(u-.5)]
function mainsail(p,x,z,h,w,v,symbol,a){
 p.at(x,h,z,a,()=>{
  for(let k of [0,1]){
   const Y=-v*k,width=(k?.887:1)*w
   brace(p,[-width*.582,Y,0],[width*.582,Y,0],.1)
   for(let f of duo){
    let b=width*f*.557
    p.rod([b,Y,0],[b+f*.15,Y,0],.105,gold,20,8,.069)
    rigging(p,[0,1.114,-.091],[b,Y,0],.089,.021,9)
   }
  }
  const pt=(s,t)=>{
   const x=w*(s-.5)*(.884+.116*t),Y=-v*(1-t)
   return [x,Y-.146*sin(PI*s)*(.33+.58*t),.033+(.497+.297*sin(PI*s))*sin(PI*t)+.075*sin(43.982*s)*(.4+.621*t)]
  }
  p.grid(21,16,(s,t)=>{
   const fold=Math.sin(s*43.982)
   p.v(...pt(s,t),s,t,symbol,tint(0xfff2e1,.9+.086*fold+.021*sin(t*PI)))
  })
  for(let k of [0,1]){
   const hem=[]
   for(let j=0;j<=14;j++)hem.push([...pt(k,j/14),.033])
   p.tube(hem,0xeab36f,23,6)
  }
  for(let i=0;i<=9;i++)p.matrix((i/9-.5)*w,0,0,0,HALF,0,1,()=>p.hoop(0,0,0,.104,.023,rope,23,7))
 })
}
function merchant(p,style){
 const N=20,V=7
 for(let f of duo){
  for(let i=0;i<V;i++){
   let pick=i===5?0x45617d:i===4?0xebbb78:i%2?oak:pin
   p.grid(N,1,(u,t)=>p.v(...keel(u,(i+t)/V,f),u*5,t*.327,1,pick),f<0)
  }
  for(let j of [.45,.698,.926,1.003]){
   const line=[]
   for(let i=0;i<=N;i++)line.push([...keel(i/N,j,f),j>.68?.062:.041])
   p.tube(line,j>.65?gold:oak,j>.65?20:1,7,3,1)
  }
  for(let i=0;i<=N;i+=2){
   const a=keel(i/N,.454,f),b=keel(i/N,.988,f)
   brace(p,a,b,.073)
   if(i>0&&i<N){
    const c=keel((i-.888)/N,.765,f)
    p.at(...c,f*HALF,()=>{
     p.hoop(0,0,.022,.101,.033,gold,20,12)
     p.sphere(0,0,.019,.084,.084,.036,0x392a46,22,9,5)
    })
   }
  }
  const beams=[]
  for(let i=0;i<=N;i++){
   const [x,y,z]=keel(i/N,.981,f)
   if(i%2===0)p.cyl(x,y+.234,z,.052,.463,teak,1,7)
   beams.push([x,y+.427,z,.061])
  }
  p.tube(beams,gold,20,7)
 }
 p.grid(N,1,(s,t)=>p.v(...keel(s,.925,t===1?1:-1),s*3,t,1,pine))
 for(let i of [0,1]){
  const z=i?2.297:-.99,h=i?6.663:9.181
  p.cyl(0,h*.5+.6,z,.147,h-1,pin,1,13,.077)
  for(let y of [1.343,2.32,3.05,h*.722,h-1.21,h])wrap(p,0,y,z,y>h*.6?.123:.167)
  p.rings(0,h-1.174,z,[[0,.156],[.251,.326],[.356,.386],[.492,.392],[.511,0]],teak,1,14)
  p.cyl(0,h-.714,z,.408,.051,gold,20,14)
  p.sphere(0,h+.216,z,.107,.156,.107,gold,20,9,5)
  p.grid(10,2,(s,t)=>p.v(.048+1.791*s,h-.261+t*.46-.217*s+.077*sin(s*6.28),z+sin(s*7.514)*.177,s,t,89,i?0xea853c:0xffffff))
  for(let f of duo){
   let b=keel(i?.794:.327,.94,f)
   rigging(p,[0,h-1,z],b,.036,.033,16)
   rigging(p,[0,h-.11,z],keel(i?.969:.042,.993,f),.158,.031,16)
   if(!i){
    let c=keel(.206,.94,f)
    rigging(p,[0,h-1,z],c,.027,.029,14)
    for(let j=0;j<11;j++){
     const t=(j+1)/17,step=q=>[mix(q[0],0,t),mix(q[1],h-1,t),mix(q[2],z,t)]
     p.rod(step(b),step(c),.019,rope,23,5)
    }
   }
  }
  const width=i?2.993:4.131,dx=i?.387:1.124
  mainsail(p,.024,z,h-1.412,width,i?2.68:4.41,i?87:style,dx)
 }
 p.rod([0,8.831,-.99],[0,6.341,2.28],.021,rope,23,6)
 p.rod([0,1.253,3.175],[0,2.671,6.738],.142,oak,1,9,.052)
 p.sphere(0,2.631,6.708,.117,.133,.173,gold,20)
 rigging(p,[0,2.653,6.67],[0,6.525,2.267],.171,.019,11)
 for(let f of duo){
  barrel(p,f*.587,1.111,-2.786,.742,.127)
  lantern(p,f*.903,1.971,-3.65,.583)
  p.box(f*.869,1.736,-3.697,.078,.778,1.446,patina,1)
  for(let j=0;j<2;j++)p.card(f*.924,1.578,-3.4-j*.615,.471,.437,f*HALF,cream,92)
 }
 p.box(0,2.131,-3.684,2.05,.189,1.86,copper,20)
 p.box(0,1.727,-4.409,1.682,.681,.113,teak,1)
 for(let f of duo){
  p.box(.349*f,1.692,-4.491,.514,.483,.043,ivory,92)
  crate(p,f*.779,1.119,1.173,.672,.367)
 }
}
export function moored(w,x,z,a,s=1,style=88,sailing=false){
 const boat=new Pen()
 merchant(boat,style)
 const q=animate(w,boat,x,-.514,z,a,(m,t)=>{
  const p=t+.072*z
  m.position.y=-.493+.087*sin(1.493*p)+.046*cos(.82*p)
  m.rotation.x=.027*sin(p*.811)
  m.rotation.z=.057*sin(p*1.361+.036*x)
  if(sailing){
   if(w.atSea){m.visible=false;return}
   const u=t*.043+z
   m.position.x=x+5.11*cos(u);m.position.z=z+14.33*sin(u)
   m.rotation.y=Math.atan2(-5.11*sin(u),14.33*cos(u))
  }
 },s,sailing?'rock':'solid',171)
 return q
}


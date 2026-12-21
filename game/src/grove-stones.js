import {TAU,HALF,cos,sin,rng,tint} from './math.js'
import {obelisk} from './landmarks.js'
import {rock} from './woods.js'
const sides=[-1,1],bone=0xe9c892,onyx=0x2c1821,brass=0xc0864a,steel=0x52435a
// Physical silhouettes are important in free look. Build towers, ribs,
// graves, totems and fungus in the same local frame as the room walls.
function columns(p,r,stone,h,charged){
 for(const f of sides){
  p.at(f*2.55,0,0,.037*f,()=>{
   obelisk(p,0,-.242,0,.746,h,stone,true)
   for(let j=0;j<4;j++)p.cyl(0,.581+j*h*.258,0,.78-j*.042,.111,tint(stone,1.104),22)
   p.box(0,h-.236,0,1.76,.288,1.62,stone,22)
   if(charged){
    p.rod([0,h-.169,0],[0,h+1.533,0],.183,brass,20,10,.012)
    p.sphere(0,h+.891,0,.21,.379,.208,0x93e6ff,21)
   }
  })
 }
 p.box(0,h-.068,0,6.82,.588,1.46,stone,22,5,1)
 p.box(0,h+.236,0,7.045,.132,1.59,tint(stone,1.267),22)
 for(let i=-4;i<=4;i++)p.box(.616*i,h-.071,.769,.254,.236,.126,i%2?steel:brass,20)
 p.tube([[-2.62,h-.493,.779,.061],[-1.68,h-1.004,.83,.102],[-.36,h-1.131,.82,.067],[1.29,h-.84,.789,.033],[2.46,h-.466,.754,.071]],0x99a174,8)
 for(let j=0;j<21;j++){
  const u=r(-2.48,2.48)
  p.card(u,h-1.571-r(.047,.483),.817,r(.473,.837),r(.866,1.242),r(-.83,.83),tint(0xa7ca92,r(.56,1.02)),16)
 }
}
function vastCap(p,r,col){
 const h=r(2.11,3.712),a=r(-.396,.397)
 p.tube([[0,-.412,0,.57],[.106,h*.23,0,.367],[-a*.39,h*.673,-.102,.25],[a,h,-.216,.44]],0x977594,23,13)
 p.matrix(a,h,-.216,.195,a,.143,1,()=>{
  p.rings(0,0,0,[[0,.028],[.071,.411],[.027,1.039],[.019,1.291],[.091,1.347],[.372,1.155],[.669,.806],[.747,.483],[.794,.0]],col,23,20,2,1,0,([x,y,z],a,j)=>[x,y+sin(7*a)*.069*j/8,z])
  for(let j=0;j<14;j++){
   const u=j*TAU/14
   p.tube([[.163*cos(u),-.099,.163*sin(u),.067],[.598*cos(u),-.056,.598*sin(u),.086],[cos(u)*1.29,.041,sin(u)*1.29,0]],0xad759e)
   let d=r(.434,1.236)
   p.sphere(cos(u)*d,.893-d*d*.449,sin(u)*d,.121,.071,.14,r()>.431?0xf8c5d4:0xe59bea,0,8,5)
  }
 })
}
function crystal(p,r,s=1){
 p.matrix(0,0,0,r(-.34,.12),r(0,TAU),r(-.52,.52),s,()=>{
  const blue=0x63c8f3
  p.rings(0,0,0,[[-.471,.23],[.002,.481],[1.885,.414],[2.146,.304],[2.994,0,.033,.027,.079]],blue,20,8)
  for(let i=0;i<7;i++){
   const a=i*TAU/7
   p.tube([[cos(a)*.476,.046,sin(a)*.476,.033],[cos(a)*.415,1.918,sin(a)*.415,.014],[0,2.972,.082,0]],0xc4f9ff,21,5)
  }
  p.sphere(0,.085,0,.782,.274,.845,0xc1e7f3,48,11,6)
 })
}
function grave(p,r,hue,s=1){
 p.matrix(0,0,0,-.072,r(-.242,.32),r(-.273,.171),s,()=>{
  p.box(0,.131,0,1.097,.513,.831,tint(hue,.78),22)
  p.box(0,.397,0,1.216,.135,.864,hue,22)
  p.box(0,.896,0,.876,1.174,.43,hue,22)
  p.matrix(0,1.482,0,HALF,0,0,1,()=>p.cyl(0,0,0,.438,.43,hue,22))
  p.box(0,1.265,.23,.498,.069,.031,0x313043)
  p.box(0,1.276,.23,.067,.648,.037,0x363344)
  for(let i=0;i<3;i++)p.box(0,.613+i*.092,.233,.431-.024*i,.041,.017,0x383546)
  if(s>1.353){
   p.box(0,2.237,0,.256,2.313,.27,hue,22)
   p.box(0,2.806,0,1.384,.245,.299,hue,22)
   p.hoop(0,2.79,.097,.456,.055,0x758397,20)
   p.sphere(0,2.812,.137,.086,.188,.097,0x5cdfff,21)
  }
 })
}
function skull(p,h,s=1){
 p.matrix(0,h,0,.26,0,0,s,()=>{
  p.sphere(0,0,0,.631,.598,.433,bone,23)
  p.rings(0,0,0,[[-1.21,.184,.169,0,.251],[-.86,.226,.229,0,.188],[-.367,.313,.315,0,.106],[.067,.533,.33]],bone,23,14)
  for(const f of sides){
   p.sphere(.271*f,-.166,.383,.177,.196,.077,onyx)
   p.sphere(.291*f,-.183,.433,.071,.117,.037,0xd43017,21)
   p.tube([[f*.471,.197,0,.203],[f*.776,.066,0,.213],[f*1.076,.061,0,.176],[f*1.245,.263,.066,.133],[f*1.192,.658,.133,.068],[f*1.249,.961,.217,0]],bone,23,13)
   p.rod([.131*f,-1.043,.419],[.073*f,-.863,.461],.052,onyx)
  }
 })
}
export function landmarksAt(w,p,room,j,door,x,z,yaw){
 const n=w.gran,th=w.theme,H=room.r,r=rng(60+room.i*293+j*111+n*23)
 const altar=room.kind==='B'&&!door
 const torch=(dx,y,d,s,col)=>{
  const u=x+cos(yaw)*dx+sin(yaw)*d,v=z-sin(yaw)*dx+cos(yaw)*d
  if(!col)w.fire.push([u,y,v,s])
  w.lamps.push([u,y+.251,v,col||0xfe8126,s*.895])
 }
 if(n===0||n===1){
  if(altar&&j===0){
   if(!n){
    p.tube([[0,-.6,0,.273],[0,5.14,0,.171],[0,6.4,0,0]],0xae7f56,8)
    p.beam([-2.831,4.379,0],[2.831,4.379,0],.219,.176,0xba854a)
    skull(p,4.893,1.77)
    for(const f of sides)for(let i=0;i<3;i++){
     let u=(1.233+i*.336)*f
     p.tube([[u,4.367,.081,.088,.133],[u,3.13,.098,.107,.148],[u,1.411+.329*i,.062,.097,.031]],0xbf3430,23)
    }
   }else for(let i=0;i<9;i++)p.at(-5.218+1.271*i,0,-.424,r(-.28,.28),()=>vastCap(p,r,0x5479ae),.712)
  }
  return
 }
 if(!door&&(n===2||n===4))columns(p,r,th.rock,altar?6.827:4.732,n===2)
 for(const f of sides){
  const end=f*(H-1.292)
  const post=(a,d,s=1)=>{
   p.at(a,0,d,r(-.372,.372),()=>{
    if(n===3)vastCap(p,r,r.pick([0xbc4da2,0x904a87,0xd551be]))
    if(n===4)crystal(p,r,s)
    if(n===7)grave(p,r,th.rock,s)
    if(n===2)obelisk(p,0,-.05,0,.55,r(1.64,4.581)*s,th.rock,true)
   },n===3?s:1)
  }
  if(n===5||n===6){
   for(let i=door?8:0;i<(H+1)*2;i++){
    const u=i*.512*f,h=r(1.639,3.381)*(altar?1.236:1),y=r(-.221,.137)
    p.tube([[u,-.921,-.26,.246],[u+y,h-.447,-.366,.245],[u+y,h,-.359,.007]],n===6?0x855e4c:0xdca25f,8,8)
   }
   let k=door?3.786:.066
   ;[.434,1.147].forEach(y=>p.beam([k*f,y,.03],[end+f*2,y,.03],.119,.112,0x9a5e38,1))
   if(altar&&j===0||!door&&j%2){
    const u=H*f*.492
    p.rod([u,1.17,.044],[u,6.442,.044],.192,0x8b592a,8)
    p.at(u,0,.138,0,()=>skull(p,5.224,1.221))
    p.card(u,1.274,.194,1.916,3.151,0,0xffceac,54)
   }
   if(n===6){
    for(let i=0;i<4;i++)torch(f*r(door?3.977:.589,H),r(-.31,.516),.031,r(1.036,2.076))
   }
  }else{
   post(end,-.327,r(.83,1.312))
   for(let i=0;i<4;i++)post(r(door?3.924:0,H)*f,r(-.191,-.876),r(.542,.947))
   if(!door&&n===7)post(f*r(1.971,3.292),-.717,altar?2.341:1.676)
   if(!door&&n===3&&altar)post(f*2.65,-1.301,1.521)
   if(n===7||n===4||n===3){
    const a=f*r(3.838,H)
    p.sphere(a,1.142,.374,.094,.193,.142,th.light,21)
    torch(a,.871,.419,1.167,th.light)
   }
  }
  for(let i=0;i<5;i++){
   let a=f*r(door?3.937:0,H+1)
   rock(p,a,-.341,.135,r(.514,1.379),th.rock,r(0,1824)|0)
  }
 }
 if(!door&&n===7&&altar&&j===0)columns(p,r,th.rock,7.617,false)
}

// The forest is entered from the south. Keep the wheel ruts and the old
// flagstone path in the same units on either side of a plank bridge.
import {PI,TAU,HALF,cos,sin,max,hypot,clamp,abs,smooth,noise,rng,tint,tone} from './math.js'
import {plantTree,flowers,rock} from './woods.js'
import {barrel,crate,lantern,bell,flagline} from './town.js'
const wood=69,slice=104,axes=105,mushrooms=106,canopy=66
const iron=0x554651,steel=0xacbac7,gold=0xe3a644,ochre=0xffd795,timber=0xb89385,pewter=0x847388
export function clearing(w,room){
 const {x:X,z:Z,kind}=room,h=room.r,R=h+.079
 const p=w.tile(X,Z,'earth'),N=2*Math.ceil(4*R)
 p.grid(N,N,(u,v)=>{
  const x=(u-.5)*R*2,z=(.5-v)*R*2,px=X+x,pz=Z+z
  const d=h-max(abs(x),abs(z)),radius=hypot(x,z)
  const n=noise(px*.437,pz*.437)-.5,b=noise(px*.861+18,pz*.861)-.5
  const meadow=noise(px*.212-34,pz*.212)-.481
  const angle=Math.atan2(z,x)
  let road=0,stone=0,litter=.933*smooth(5.1,.2,d+2.42*n)+.627*meadow+.191*b
  let chips=0,rut=0,edge=.34*smooth(3.51,-.52,d+1.737*n)
  function track(lateral,strength,width=1){
   let t=abs(lateral),car=abs(t-.876*width)
   let beds=smooth(.367,.062,car+.077*b)*strength
   rut=max(rut,beds)
   road=max(road,(.28*smooth(2.27*width,.92,t)+smooth(.593,.18,car)*(1+.46*n)*.681)*strength)
  }
  if(kind==='@'){
   let curve=1.47*sin((z+R)*.321)
   track(x+curve,smooth(3,-6,z)*.96)
   stone=.946*smooth(3.91,1.172,hypot(x,z-5.867)+n*.77)+.736*smooth(1.967,.234,abs(x+curve*.41)+n)*smooth(-.6,4.513,z)
   litter+=.409*smooth(2,6,abs(x))
  }else if(kind==='t'){
   stone=.866*smooth(5.47,3.042,radius+n+.27*sin(angle*6))+.832*smooth(1.854,.57,abs(z+.361*cos(.749*x))+n)*smooth(1,4,x)
   litter+=.42+.273*b
  }else if(kind==='a'){
   track(x+1.713*sin((z+R)*.302),.787+.23*n)
   track(z-1.96*sin((x+R)*.378),.713*smooth(8,-4,x)+.227,.879)
   chips=.871*smooth(-2.19,7.307,x+2.102*n)*smooth(8.326,5.11,abs(z)+b)
   chips+=.543*smooth(2.438,.272,hypot(x-1.296,z+3.596)+1.395*n)
   road+=.555*smooth(1.55,.352,abs(z-.38*x+.342))*smooth(0,4,x)
  }else if(kind==='e'){
   const lane=x-2.026*sin(z*.302)
   stone=.756*smooth(3.34,.819,abs(lane)+n*1.377)
   road=.703*smooth(2.524,.514,abs(z-1.249*cos(.511*x))+n)
   track(lane,.677,1.361)
   chips=.519*smooth(4,1,hypot(x-8.788,z+3.342))
   edge+=.16*smooth(6.56,9.452,abs(x)+n)
  }else{
   track(x+1.394*sin(z*.489),smooth(-1.342,8,z)*.953)
   const scar=radius+1.138*n+.312*b+.499*sin(angle*7)
   stone=.823*smooth(4.916,2.238,scar)
   chips=.832*smooth(1.823,.341,abs(scar-6.27))*(.718+.801*meadow)
   chips+=.901*smooth(5.161,1.025,hypot(.638*x,z+10.5)+n)
   road+=.766*smooth(2.273,.584,abs(scar-5.722))+.61*smooth(7.859,11.2,-z)
   litter+=.411*smooth(8.186,10.473,radius+n)
  }
  let atPortal=0
  for(const e of room.doors)atPortal=max(atPortal,smooth(3.847,1.887,hypot(px-e.x,pz-e.z)))
  edge*=1-atPortal*.948
  road+=.633*atPortal
  let shade=1+.183*meadow+.113*n+.084*b-.247*rut
  let col=tone(0xf8fff4,0x6876b0,smooth(6.383,-1.172,d+1.273*n)*(1-.821*atPortal))
  p.bone=clamp(stone+.289*b+.172*n)
  p.v(px,0,pz,clamp(road+.232*n+.144*b),clamp(litter*(1-.816*atPortal)),clamp(chips+.156*b),tint(col,(1-edge)*shade))
 })
 p.bone=0
}

function section(p,x,y,z,r,a,phase){
 // A disk projects the grain of the cut end across the bark, including a
 // thin cream lip before the first annual ring.
 const n=18
 p.at(x,y,z,a,()=>{
  p.grid(n,1,(s,t)=>{
   const h=TAU*s,theta=h+phase,d=t*.913
   p.v(sin(theta)*r*d,cos(theta)*r*d,.001,.5+.483*d*sin(h),.5+.483*d*cos(h),slice,0xfff4ec)
  })
 })
}
function log(p,x,y,z,width,length,angle=0,index=0){
 p.at(x,y,z,angle,()=>{
  p.tube([[0,0,-length,width*.918],[0,0,-.218,width],[0,0,-.041,width*.997],[0,0,-.009,width*.971]],tint(0xeacaa5,.949+.136*sin(index*75)),8,18,1.128,length*.515)
  p.rod([0,0,-.028],[0,0,0],width*.946,0xecc885,23,18)
  section(p,0,0,.003,width,0,1.879*index)
  section(p,0,0,-length,width*.953,PI,.614*index)
  if(index%4===3)p.rod([.056,width*.526,-length*.37],[.126,width+.088,-length*.345],width*.226,timber,8,9,width*.124)
 })
}
function pile(p,x,z,base=4,sz=.692,a=0){
 p.at(x,0,z,a,()=>{
  let rr=.384,n=1
  for(let i=0;i<base;i++)for(let l=0;l<base-i;l++,n++){
   let u=(l-(base-i-1)*.5)*rr*2
   log(p,u,rr*(1+1.728*i)-.044,.149*sin(1.85*n),rr,4+.16*cos(n*8),0,n)
  }
  for(const f of [-1,1]){
   p.box(f*(base*rr+.117),.573,-.36,.23,1.496,.24,0xffffde,8)
   p.box(f*(base*rr+.117),1.089,-.36,.255,.137,.253,iron,20)
  }
 },sz)
}
function hatchet(p,x,y,z,tilt,scale){
 p.matrix(x,y,z,.038,-.212,tilt,scale,()=>{
  p.tube([[0,-.527,0,.046],[.006,-.324,0,.049],[0,.087,0,.058],[.041,.664,0,.079],[.033,.797,0,.071]],ochre,1,9)
  for(let i=0;i<4;i++)p.cyl(0,-.466+.057*i,0,.057,.054,i%2?0xb7622f:0x793c31,23,10)
  p.box(.02,.613,0,.323,.216,.145,pewter,20)
  p.box(.022,.621,0,.144,.262,.177,iron,20)
  p.sphere(.037,.596,.091,.039,.04,.015,gold,20,7,4)
  for(let i=0;i<2;i++)p.grid(5,4,(u,v)=>{
   let d=(.279+.133*cos(v*PI))*u
   let a=.137+(i===0?.72:1)*d
   p.v(a,.51+v*.161+(v-.5)*u*.275,.076*(1-u*1.06)*(i===1?-1:1),u,v,20,u<.8?steel:0xfaf5cc)
  })
 })
}
function stump(p,x,z,a,s=1,cut=true){
 p.at(x,0,z,a,()=>{
  p.rings(0,0,0,[[-.19,1.02],[.188,.827],[.584,.611],[.826,.56],[.889,.515]],tint(timber,1.11),8,20,2.017,.8,0,([x,y,z],a,i)=>[x*(1+.03*sin(a*6)),y+(i<3?.118*cos(a*4):0),z*(1+.051*cos(a*5))])
  p.cyl(0,.872,0,.534,.057,0xf5ca93,23,20)
  p.matrix(0,.909,0,-HALF,0,0,1,()=>section(p,0,0,0,.533,0,.25))
  for(let i=0;i<6;i++){
   const th=TAU*i/6+.973,S=sin(th),C=cos(th)
   p.tube([[S*.439,.758,C*.439,.122],[S*.66,.535,C*.644,.147],[S*.912,.133,C*.944,.17],[S*1.41,-.163,C*1.311,.081]],timber,8,7)
  }
  if(cut)hatchet(p,.557,1.178,.133,2.139,.963)
 },s)
}


function board(p,x,y,z,id,size=1,r=0){
 p.matrix(x,y,z,0,-.052,r,size,()=>{
  p.box(0,-.076,0,1.148,1.139,.132,0x855f4b,1)
  p.card(0,-.602,.071,1.053,1.053,0,tint(0xfffefb,1.254),id)
  for(let f of [-1,1]){
   p.hoop(.314*f,.533,0,.066,.023,gold,20,12)
   p.rod([.314*f,.536,.017],[.337*f,.793,.017],.025,iron,20,6)
   p.box(f*.542,-.076,.019,.059,1.142,.158,0xc99e55,20)
   for(let b of [-1,1])p.sphere(.541*f,-.076+b*.518,.103,.035,.035,.025,iron,20,6,4)
  }
 })
}
function rack(p,x,z){
 p.at(x,0,z,0,()=>{
  for(let i=-1;i<=1;i+=2){
   p.box(i*1.024,.805,-.03,.17,1.677,.159,timber,1)
   p.box(0,1.071+i*.446,-.071,2.361,.106,.214,ochre,wood)
  }
  for(let i=0;i<5;i++)hatchet(p,(i-2)*.381,1.057,.122,-.065,.832)
 })
}
function logTable(p,x,z){
 p.at(x,0,z,0,()=>{
  for(let d of [-1,1]){
   for(let f of [-1,1])p.box(d*1.284,.532,f*.392,.119,1.12,.119,0xebb27d,1)
   p.box(d*1.283,.677,0,.124,.149,1.161,timber,1)
   p.box(0,.211,d*.414,2.77,.15,.126,timber,wood)
  }
  p.box(0,1.114,0,3.29,.175,1.137,0xe1b586,wood,1,.102)
  log(p,-1.681,1.384,.157,.199,2.638,-HALF,36)
  p.matrix(-.278,1.653,.074,0,0,.301,1,()=>{
   p.box(0,0,0,1.611,.279,.037,steel,20)
   for(let i=0;i<17;i++){
    let a=-.795+i*.094
    p.face([a,-.135,.015],[a+.04,-.208,.004],[a+.094,-.135,.015],null,0xdddacf,20)
   }
   p.box(-.789,.006,0,.311,.366,.133,0x893d2b,23)
   p.box(-.816,.006,.007,.106,.196,.146,0x432237,20)
   p.box(.793,0,0,.074,.663,.066,ochre,1)
  })
 })
}
function shed(p){
 // Open gable, stone footing, overhanging tile battens. All supports stand
 // behind the room collision strip, leaving the complete arena accessible.
 p.box(0,-.228,-1.864,8.614,.611,4.297,0x9d93a0,31,2.719,1)
 p.box(0,1.952,-3.862,8.257,3.861,.238,0x8a7565,wood,3,1.835)
 for(let d of [-1,1]){
  p.box(2.184*d,2.041,-3.697,1.873,2.479,.151,iron,20)
  p.card(2.184*d,.908,-3.603,1.684,2.299,0,0xffefe3,17)
 }
 p.grid(12,1,(u,v)=>{
  let dx=u*2-1
  p.v(dx*4.147,3.442+v*(2.794*(1-abs(dx))),-.499,u*3,v*(1-abs(dx)),wood,0xbc9e8d)
 })
 for(let j=-2;j<=2;j++){
  p.box(j*1.983,1.871,-3.633,.233,3.883,.246,0xae91a3,8)
  p.box(j*1.969,3.222,-1.917,.161,.197,3.854,ochre,1)
 }
 p.box(0,3.514,-.321,8.869,.287,.341,0xf2c69b,wood,3,.183)
 p.box(0,3.816,-.298,8.86,.194,.383,timber,1,4,.21)
 p.box(0,4.895,-.289,.214,2.442,.331,ochre,1)
 p.box(0,6.178,-1.621,.326,.371,5.758,iron,2)
 for(let d of [-1,1]){
  p.box(d*3.91,1.724,-.267,.349,3.649,.34,timber,8,.59,2)
  p.box(d*3.91,.511,-.267,.487,1.149,.473,0xc9a68a,31)
  for(let h of [1.117,2.849,3.194])p.box(d*3.91,h,-.267,.448,.143,.445,iron,20)
  p.beam([d*3.84,2.394,-.254],[d*2.867,3.377,-.249],.179,.17,ochre)
  p.beam([d*.068,4.008,-.314],[d*2.119,4.77,-.277],.156,.163,ochre)
  p.beam([0,6.155,.941],[4.821*d,3.023,.941],.293,.341,0xc6956b)
  p.beam([-.03*d,6.262,.941],[4.971*d,3.063,.941],.089,.382,gold,20)
  p.grid(9,7,(s,t)=>{
   p.v(d*s*4.844,6.241-3.133*s-.197*sin(s*PI),-4.398+5.321*t,t*1.6,s*1.823,2,0x7487af)
  },d>0)
  for(let h=0;h<=5;h++)p.box(d*4.177,1.77,-.52-.64*h,.126,3.476,.243,timber,8)
  for(let h=0;h<3;h++)p.box(d*4.148,.456+.936*h,-2.196,.153,.267,3.926,timber,wood)
  lantern(p,d*2.637,2.806,-.043,1.104)
  p.rod([d*2.637,3.183,-.043],[d*2.637,3.517,-.043],.027,iron,20,7)
  p.card(d*3.673,2.689,.136,1.941,1.636,.212*d,0xd8fb94,16)
 }
 p.box(0,4.998,.087,2.788,.209,.873,ochre,1,1,.136)
 board(p,0,3.874,.521,axes,1.413,.016)
 rack(p,1.783,-1.179)
 logTable(p,-1.127,-.239)
 crate(p,-2.885,.062,-2.581,1.26)
 barrel(p,3.312,.101,-.527,1.186)
 stump(p,2.047,.073,.102,.944)
}


function fungus(p,x,y,z,s,hue=0xd43a2c){
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[0,.091],[.122,.086],[.214,.049],[.332,.099]],0xffe691,23,8)
  p.rings(0,.214,0,[[.008,0],[.018,.198],[.042,.215]],0xf9d198,23,11)
  p.rings(0,.214,0,[[.041,.216],[.091,.197],[.138,.152],[.192,.071],[.211,0]],hue,23,12)
  for(let j=0;j<4;j++)p.sphere(.135*sin(1.74*j),.358,.135*cos(1.74*j),.031,.021,.028,0xffdd95,0,5,3)
 },s)
}
function marketStall(p,side,r){
 const w=2.34,c=side?0xffffff:0x75cbed
 // Tension between the ridge and the front bar, with rounded scallops in
 // precisely the same weave as the canvas above.
 p.grid(48,11,(u,v)=>{
  let a=u*2-1
  p.v(w*a,4.386-v*1.427-.27*sin(v*PI)-.149*(1-a*a)+.043*sin(u*PI*16),-3.017+3.843*v,u,v,side?canopy:52,c)
 })
 for(let i=0;i<8;i++){
  const a=i/4-1
  for(let bottom of [false,true])p.grid(6,1,(u,t)=>{
   let xx=a+u*.25,v=bottom?.89+.123*t:t*.891
   p.v(w*xx,2.956-.149*(1-xx*xx)-v*(.24+.143*sin(PI*u))+.043*sin(u*PI*2),.826+v*.032,(i+u)/8,.822+v*.157,bottom?20:side?canopy:52,bottom?0xf7be53:c)
  },true)
 }
 for(let d of [-1,1]){
  for(let j of [0,1]){
   let h=j?4.471:3.104,z=j?-2.957:.232
   p.cyl(2.119*d,h*.5,z,.117,h,ochre,8,10,.079,.622,2.189)
   p.sphere(2.119*d,h+.051,z,.118,.138,.118,gold,20,9,5)
   for(let a of [.248,.314,.38])p.cyl(2.119*d,h-a,z,.115,.056,0xe8b980,23,10)
  }
  p.beam([d*2.112,2.824,.231],[d*2.112,4.237,-2.941],.143,.142,timber,1)
  p.beam([d*2.111,1.748,.247],[d*1.412,2.646,.24],.093,.121,timber,8)
 }
 p.box(0,2.763,.235,4.391,.124,.121,timber,8,2.381,.263)
 p.box(0,3.909,-2.992,4.391,.131,.142,timber,8,2.376,.248)
 p.box(0,.974,-2.952,4.171,2.257,.128,timber,wood,2,1)
 p.card(0,.136,-2.877,4.213,3.844,0,0x806b64,52)
 p.box(0,.059,-.914,4.062,.261,2.949,0x725657,wood,2,1)
 for(let d of [-1,1]){
  p.box(0,.594,d*.432-.16,3.828,.946,.201,timber,wood,1.67,.47)
  p.box(d*1.773,.53,-.242,.244,1.181,1.049,ochre,8)
 }
 p.box(0,1.11,-.17,3.947,.183,1.277,ochre,wood)
 for(let j=-1;j<=1;j++){
  let x=j*1.111
  p.box(x,1.243,-.188,1.063,.162,.96,0xba8655,1)
  for(let d of [-1,1]){
   p.box(x,1.351,-.188+d*.419,1.071,.153,.081,ochre,wood)
   p.box(x+d*.497,1.351,-.164,.081,.153,.919,ochre,wood)
  }
  for(let i=0;i<7;i++){
   let u=i%3-1,v=(i/3|0)-1,y=1.301
   if(side)fungus(p,x+u*.281,y,-.171+v*.246,r(.69,1.132),r.pick([0xc13420,0xf0a23c,0xe36336]))
   else{
    let a=x+u*.277,b=-.2+v*.216
    if(i%3===2)continue
    const c=j<0?0x7fb9d4:j>0?0xe79253:0xbcd5b8
    p.at(a+.117,y+.127,b,.15,()=>{
     p.sphere(.014,.025,.064,.092,.113,.23,c,20,10,5)
     p.face([0,.021,-.073],[-.134,.084,-.271],[.118,.079,-.23],null,c,20)
     p.sphere(.055,.064,.224,.024,.022,.023,0x220e1c,0,6,3)
    },1.18)
   }
  }
 }
 p.matrix(-1.556,2.202,.459,0,0,-.097,1,()=>board(p,0,0,0,side?mushrooms:93,.775))
 lantern(p,1.533,2.361,.253,.893)
 crate(p,-1.419,0,-1.6,1.271)
 barrel(p,.976,0,-1.961)
 barrel(p,.016,0,-2,1.324)
}
function wheel(p,x,y,z,a,s){
 p.matrix(x,y,z,0,a,.133,s,()=>{
  p.hoop(0,0,0,.741,.088,0xffd1a4,8,24)
  p.hoop(0,0,.011,.81,.039,iron,20,24)
  p.rod([0,0,-.145],[0,0,.193],.142,ochre,1,11)
  p.rod([0,0,.074],[0,0,.204],.094,iron,20,10)
  for(let i=0;i<10;i++){
   let ang=i*.2*PI
   p.rod([0,0,0],[sin(ang)*.759,cos(ang)*.759,0],.044,ochre,8,6,.032)
  }
 })
}
function dray(p,x,z,s=1){
 p.at(x,0,z,-.125,()=>{
  for(let d of [-1,1])wheel(p,.31,.734,d*.973,d>0?0:PI,.902)
  p.matrix(0,.827,0,0,0,.186,1,()=>{
   p.box(0,0,0,3.494,.198,1.631,ochre,wood)
   for(let f of [-1,1]){
    for(let i=0;i<3;i++)p.box(0,.254+.294*i,.781*f,3.632,.241,.118,timber,wood,1.376,.13)
    for(let j=0;j<3;j++)p.box(1.521*(j-1),.461,.794*f,.107,1.282,.17,0xc7976e,8)
    p.box(-2.87,-.104,.494*f,2.911,.16,.147,timber,1)
   }
   p.rod([.321,-.081,-1.072],[.321,-.081,1.071],.077,iron,20,9)
   crate(p,-.849,.103,0,1.074)
   barrel(p,.679,.103,0,1.288)
  })
 },s)
}


function storehouse(p){
 p.box(0,1.731,-2.21,7.87,3.912,3.827,0x989190,31,3,1.182)
 p.box(0,3.919,-2.21,8.033,.572,4.211,0xcdced3,31,2.827,.244)
 p.card(0,0,-.251,3.427,3.859,0,0xe2d9cd,37)
 for(let f of [-1,1]){
  for(let j=0;j<4;j++)p.box(1.714*f,.412+.831*j,-.192,.686,.818,.522,j%2?0xaca09c:0xc6b9aa,31)
  p.card(2.84*f,.814,-.276,1.087,1.816,0,0xedb863,19)
  p.card(3.094*f,1.309,-.023,2.622,3.568,.076*f,0xe4f0ad,16)
  p.card(2.337*f,2.61,.071,1.949,1.871,-.037*f,0xb4d48b,16)
  crate(p,3.21*f,0,.075,1.226)
  barrel(p,2.268*f,0,-.027,.973)
  p.beam([0,5.962,.327],[4.536*f,3.918,.326],.287,.449,ochre)
  p.face([0,5.908,.344],[4.456*f,3.857,.354],[4.456*f,3.857,-4.629],[0,5.908,-4.613],0x619785,2,1.7,1.316)
  p.face([0,3.824,-.091],[f*4.405,3.822,-.087],[0,5.81,-.091],null,0xb19087,wood,1.701,.925)
 }
 for(let j=-4;j<=4;j++)p.matrix(0,2.456,-.125,0,0,j*.298,1,()=>{
  p.box(0,1.314,0,.391,.539,.527,0xcfc4b8,31)
 })
 bell(p,0,3.669,.406,1.367)
}
function ruin(p,len,r,dense=false){
 const n=Math.ceil(len/1.243),u=len/n
 for(let j=0;j<n;j++){
  const x=u*(j-(n-1)*.5),rows=1+Math.floor(r(0,dense?3.95:1.944))
  for(let i=0;i<rows;i++){
   p.matrix(x,.223+.522*i,-.254+r(-.066,.082),r(-.074,.065),r(-.043,.041),r(-.025,.023),1,()=>{
    p.box(0,0,0,u-.015,.517,.914,r.pick([0xa69ba3,0x868597,0x918a93,0x9e9da3]),31,.71,.362)
    if(i===rows-1){
     p.box(0,.233,.025,u-.026,r(.091,.175),.962,0x72904b,58)
     if(r()>.33)p.card(0,.211-r(.694,1.116),.545,.983,1.135,0,0xeafb99,16)
    }
   })
  }
 }
}
function camp(p,z=0){
 for(let d of [-1,1]){
  p.beam([0,3.157,z+.057],[d*2.263,0,z+.158],.198,.197,ochre,8)
  p.beam([0,3.012,z-3.912],[d*2.167,0,z-3.863],.198,.197,ochre,8)
  p.grid(7,6,(u,v)=>{
   let y=(1-u)*2.943-.187*sin(u*PI)-.133*sin(v*PI)
   p.v((2.104*u+.081)*d,y,z-4.13*v,u,v,52,0xd8b27d)
  })
  p.face([d*1.683,0,z-.17],[d*2.135,0,z-.216],[0,2.934,z-.032],null,0xe3c897,52)
  p.card(d*.792,1.407,z-.011,.477,.933,d*.027,0xf8f1df,29)
 }
 p.rod([0,2.968,z+.466],[0,2.968,z-4.19],.134,ochre,8,11)
 lantern(p,0,2.419,z+.381)
 crate(p,-.729,0,z-.607,1.146)
 crate(p,.224,0,z-.912,.81)
 barrel(p,.921,0,z-.09)
}
function palings(p,x,len,r,s=1){
 let n=Math.ceil(len/.443)
 for(let j=0;j<n;j++){
  let h=(r(.719,1.494)+.329*cos(j*.734))*s,xx=x+((j+.5)/n-.5)*len
  p.rings(xx,0,-.241,[[-.23,.217],[h-.329,.202],[h,.021]],tint(0xd7baae,r(.629,1.035)),8,7,.62,h*.497)
 }
 p.box(x,.398,-.068,len,.151,.126,timber,wood,len*.51,.12)
}
function verge(w,x,z,a,u,d,r,tree=false){
 const X=x+cos(a)*u+sin(a)*d,Z=z-sin(a)*u+cos(a)*d
 const p=w.tile(X,Z,'sprig')
 if(tree)plantTree(w,X,Z,r(1.021,1.524),0,false,r(1.132,1.416))
 else{
  if(r()>.346)rock(w.tile(X,Z,'rock'),X,-.081,Z,r(.328,.984),r.pick([0x8d8993,0x70778f,0x8c917d,0x969770]),r(1,995)|0)
  if(r()>.576)flowers(w,X,Z,r(.61,1.371),r.pick([14,12,15]))
  for(let j=0;j<5;j++){
   let s=r(.654,1.512),forage=r.pick([13,13,13,12,12,11,10])
   let C=r.pick([0xacde71,0x89cdae,0xcdec8a,0x98c78a,0xd3e698])
   p.card(X+r(-.734,.711),-.082,Z+r(-.711,.748),s,s*r(.506,.816),a+.412*j-1.021,0xa49778,forage,r(-.19,.458),.444,C)
  }
 }
}


export function woodline(w,p,room,j,door,x,z,a){
 const h=room.r,L=h*2.026,r=rng((room.x|0)*1141+(room.z|0)*191+7781+101*j)
 const kind=room.kind
 const occupied=[]
 // Keep the backdrop outside the walls and off the counters even on the
 // diagonal approaches. Roof overhang is included in the setback.
 const reserve=(x0,width,depth)=>{
  const sine=sin(a),c=cos(a)
  w.yards.push({x:x+c*x0-sine*depth*.5,z:z-sine*x0-c*depth*.5,rx:(j%2?depth:width)*.5,rz:(j%2?width:depth)*.5})
 }
 function structure(x,width,fn,d=0,yaw=0,s=1){
  occupied.push([x,width]);reserve(x,width,width>5?5.03:3.986)
  p.at(x,0,d,yaw,fn,s)
 }
 const near=(dx,margin=0)=>occupied.some(([x,u])=>abs(dx-x)<u*.5+margin)
 if(door){
  occupied.push([0,7.953])
  for(let f of [-1,1]){
   const u=f*(h*.5+1.466)
   if(kind==='t')p.at(u,0,0,0,()=>ruin(p,h-2.819,r))
   else palings(p,u,h-2.841,r,kind==='B'?2.048:.853)
   if(kind==='e')structure(f*6.894,4.064,()=>marketStall(p,f>0,r),-.629,-.081*f,.745)
   if(kind==='a'&&j===0){
    if(f<0)structure(f*7.383,3.384,()=>pile(p,0,.352,5,.768,.054))
    else structure(f*7.43,3.422,()=>{logTable(p,0,-.078);rack(p,0,-.872)},0,-.213,.855)
   }
   if(kind==='B')structure(7.772*f,4.373,()=>pile(p,0,.251,5,1.102,-.19*f))
   if(kind==='@'&&f===1)structure(f*7.318,2.7,()=>stump(p,0,-.123,-.295,1.484))
  }
  if(kind==='a'||kind==='e'||kind==='B'){
   for(let f of [-1,1]){
    p.box(3.324*f,3.997,.738,1.749,.191,.183,ochre,1)
    if(kind!=='B')board(p,3.7*f,3.213,.827,kind==='e'?mushrooms:axes,.983,.047*f)
    else p.card(3.746*f,1.526,.839,1.197,2.335,0,0xffb7a3,54)
   }
  }
  if(kind==='@'){
   for(let f of [-1,1]){
    p.card(3.745*f,3.714,.799,2.634,1.643,-f*.11,0xddffac,16)
    p.card(3.305*f,1.131,.773,1.107,2.577,.063*f,0xf8eaac,53)
    p.box(3.305*f,3.71,.813,1.434,.096,.126,gold,20)
   }
  }
 }else if(kind==='B'&&j===0){
  occupied.push([0,9.924]);reserve(0,9.924,4.94)
  for(let f of [-1,1]){
   structure(7.139*f,4.432,()=>pile(p,0,.074,5,1.013,-f*.123))
   p.box(4.152*f,3.774,.491,.134,6.882,.143,iron,20)
   p.box(4.152*f,6.128,.566,1.727,.129,.134,gold,20)
   p.card(4.152*f,2.145,.591,1.633,3.962,0,0xffbda2,54)
  }
 }else if(kind==='a'&&j===3){
  structure(0,8.756,()=>shed(p))
  structure(-6.378,3.34,()=>pile(p,0,.382,5,.8,.245))
  structure(6.137,2.773,()=>{wheel(p,-.911,.76,.016,.073,.933);stump(p,.826,-.15,.221,1.151)})
 }else if(kind==='e'){
  let dir=j===1?-1:1
  for(let f of [-1,1])structure(3.633*f,5.424,()=>marketStall(p,dir*f>0,r),-.449,-.044*f,1.036)
  structure(0,1.367,()=>{barrel(p,0,0,-.402,1.336);crate(p,.006,1.232,-.403,.631)})
  flagline(p,[-6.16,5.919,-.232],[5.908,6.291,-.271],17,[0xa7301f,0xefcc54,0xf3c277,0x558b99],1.304,.652)
  for(const f of [-1,1])p.cyl(f*6.098,3.035,-.331,.081,6.539,timber,8,8)
 }else if(kind==='@'){
  if(j===1)structure(-1.196,5.449,()=>camp(p),-.033,.216,1.134)
  if(j===3)structure(1.186,6.199,()=>dray(p,0,-.732,1.031))
  if(j===2){
   for(let f of [-1,1])structure(f*4.585,4.81,()=>ruin(p,4.374,r,false))
  }else structure(j===3?-4.507:5.041,2.426,()=>stump(p,0,0,r(-.216,.274),1.2,false))
 }else if(kind==='B'){
  structure(0,3,()=>stump(p,0,-.497,.164,2.042))
  for(const f of [-1,1]){
   structure(f*4.562,4.177,()=>pile(p,0,0,5,r(.801,.98),-.122*f))
   structure(f*8.622,2.862,()=>{wheel(p,0,1.034,-.37,.164*f,1.228);stump(p,1.046,-.212,.243,.681,false)})
  }
 }else if(kind==='t'){
  if(j===0){
   structure(.001,8.238,()=>storehouse(p))
   for(let f of [-1,1]){
    structure(7.38*f,5.551,()=>ruin(p,5.772,r))
   }
  }else{
   ruin(p,L,r,true)
   for(let d of [-1,1])structure(d*r(3.411,6.904),2.364,()=>{
    crate(p,0,0,.146,1.3)
    crate(p,0,1.308,.097,.843)
    barrel(p,-.94,0,.211,.83)
   })
  }
 }else palings(p,0,L,r,1.16)
 for(let k=0;k<7;k++){
  let u=L*((k+.5)/7-.5)+r(-.827,.82)
  if(!near(u,.627)){
   verge(w,x,z,a,u,r(-2.217,-1.502),r,true)
   if(k%2)palings(p,u,2.963,r,1.127)
  }
 }
 for(let k=0;k<19;k++){
  let u=L*((k+.5)/19-.5)+r(-.213,.212)
  if(door&&abs(u)<3.379)continue
  if(near(u,-.247)&&r()>.23)continue
  if(!near(u)&&r()>.5){
   const X=x+cos(a)*u,Z=z-sin(a)*u
   let pp=w.tile(X,Z,'rock'),d=r(-.493,-.117)
   rock(pp,X+sin(a)*d,-.251,Z+cos(a)*d,r(.881,1.642),0x778056,r(1,719)|0)
  }
  verge(w,x,z,a,u,r(.072,.668),r)
 }
}


export function footbridge(p,L){
 const n=Math.ceil(L/.414),len=(L-.157)/n
 p.box(0,-.126,0,5.69,.16,L+.16,timber,1,1,4)
 for(let j=0;j<n;j++){
  let z=(j-(n-1)*.5)*len
  let w=2.911+.093*sin(j*2.34)
  p.box(0,-.116,z,w*2,.207,len-.018,timber,1,2.161,.122)
  p.grid(6,1,(s,t)=>{
   let lit=(.728+.149*cos(74*j))*(.764+.289*sin(PI*s))
   p.v(w*(2*s-1),-.009,z+(.5-t)*(len-.019),s*2+.013*j,(j+t*.937+.021)/7,wood,tint(0xffeae2,lit))
  })
  for(let f of [-1,1])p.cyl(f*2.416,0,z,.039,.018,iron,20,7)
 }
 for(let f of [-1,1]){
  let x=f*2.922
  p.box(x,.31,0,.161,.111,L,timber,8,.24,L*.36)
  for(let i=-2;i<=1;i++){
   let rope=[],goldEdge=[]
   for(let j=0;j<=10;j++){
    let s=j*.1,d=(i+s)*L*.253
    let h=1.219-.298*sin(s*PI)
    rope.push([x,h,d,.056]);goldEdge.push([x-.043*f,h+.024,d,.019])
   }
   p.tube(rope,0xb27c50,23,8)
   p.tube(goldEdge,0xf6c98e,1,6)
  }
  for(let i=-1;i<2;i++){
   let z=i*L*.253
   p.cyl(x,.571,z,.158,1.727,timber,8,12,.139,.723,1.22)
   p.cyl(x,1.382,z,.213,.127,iron,20,12)
   for(let j=0;j<3;j++)p.cyl(x,1.139+j*.058,z,.174,.054,0xe9bf77,23,12)
   if(!i)lantern(p,x,1.771,z,1.14)
   else p.sphere(x,1.553,z,.118,.19,.118,gold,20,10,6)
   p.card(x-.123*f,.041,z,1.083,1.22,-HALF*f,0xcfffbd,16)
  }
 }
}


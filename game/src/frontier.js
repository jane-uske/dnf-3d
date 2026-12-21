import {T,HALF,PI,TAU,sin,cos,abs,rng,mix,tint,max,hypot} from './math.js'
import {fittedWheel} from './spare.js'
import {axle} from './track-bed.js'
import {terns} from './aviary.js'
import {surfFS} from './surfline.js'
import {Tideglass,waterFS} from './tideglass.js'
import {sanctuary,spill} from './skylands.js'
import {gearWheel} from './halls.js'
import {Pen} from './mesh.js'
import {env} from './paint.js'
import {river,clearings,shore} from './valley.js'
import {plantTree,flowers,rock} from './woods.js'
import {barrel,crate,bell,lantern,lamp,flagline,rail,anvil,trailSign} from './town.js'
import {obelisk,blaze,wing,letter} from './landmarks.js'
const pine=0xdbad7e,oak=0xb29788,wood=0x947461,trim=0xffcc80,iron=0x51434a,brass=0xa76234,gold=0xe2aa56,rope=0xb27a45
const snow=0xe4f1ff,granite=0x928799,ivory=0xffe7b3,red=0xa72b1b,dusk=0x373343,glow=0xffb435,cold=0x7dd1ff,rag=0xefebd6
const both=[-1,1]
const clear=(...sites)=>clearings.push(...sites)
const pt=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
const timber=(p,a,b,r=.116,col=oak)=>p.rod(a,b,r,col,1,9,r*.882)
const bind=(p,x,y,z,r=.15,n=3)=>{for(let i=0;i<n;i++)p.cyl(x,y+i*.056,z,r,.057,rope,23,12)}
function emit(w,x,y,z,col=glow,power=1){w.lamps.push([x,y,z,col,power])}
function burning(w,x,y,z,s,smoke=false){
 w.fire.push([x,y,z,s])
 if(smoke)w.fire.push([x,y+s*.39,z,-s*1.124])
 emit(w,x,y+.24*s,z,0xff902a,1.3*s)
}
function mobile(w,p,x,y,z,a,cb,s=1,mat='solid',far=125){
 const m=new T.Mesh(p.toGeo(),w.mats[mat]);m.castShadow=m.receiveShadow=true
 m.customDepthMaterial=w.dep[mat]
 m.position.set(x,y,z);m.rotation.y=a;m.scale.setScalar(s);m.rotation.order='YXZ'
 w.add(m,mat,x,z,0,far);if(cb)w.moving.push(t=>{if(m.visible)cb(m,t)})
 return m
}
function goods(w,x,z,a=0,large=false){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  crate(p,-.412,-.053,-.052,.932,.046)
  barrel(p,.437,-.047,.034,.966,a)
  if(large){crate(p,-.397,.891,-.064,.73,-.143);barrel(p,-1.21,-.08,.122,.971)}
  else letter(p,-.394,.96,-.048,.71,.91)
 })
 w.rect(x,z,1.716,.941,a,large?1.68:.911)
 w.shade(x,z,1.64)
}
function firePit(w,x,z,s=1,pot=false){
 let p=w.tile(x,z),y=w.field(x,z)
 // Match the glowing coals to their stones. The cooking tripod is still
 // an obstacle to the camera and uses the regular fade above the bowl.
 const marker=p.bone
 p.bone=-9
 p.at(x,y,z,0,()=>{
  p.cyl(0,.016,0,.742,.056,0x463139,22,17)
  for(let j=0;j<10;j++){
   let a=TAU*j/10
   rock(p,.708*sin(a),.07,.708*cos(a),.241+j%3*.023,j%2?0x68565a:0xad9287,301+j*721)
  }
  for(let j=0;j<6;j++)p.at(0,.13,0,j*1.047,()=>{
   timber(p,[0,0,.637],[.14,.53,-.123],.124,0x725651)
   p.rod([0,.019,.647],[0,.026,.66],.087,0xa76531,1,8)
  })
  p.bone=marker
  if(pot){
   for(let j=0;j<3;j++)p.at(0,0,0,j*TAU/3,()=>timber(p,[0,-.1,1.13],[0,2.29,-.123],.061))
   p.rod([0,1.271,0],[0,2.027,0],.023,iron,20,7)
   p.hoop(0,1.15,0,.361,.019,iron,20,16,3.5,-.18)
   p.rings(0,.754,0,[[-.16,0],[-.112,.236],[0,.37],[.196,.41],[.288,.329],[.347,.398],[.378,.397],[.382,.31],[.273,.304]],iron,20,17)
   p.cyl(0,.991,0,.31,.057,0xe38542,22,14)
   bind(p,0,1.913,0,.151,2)
  }
 },s)
 burning(w,x,y+.272*s,z,s*1.023,true)
 w.shade(x,z,s*1.49);w.obstacle(x,z,.72*s,pot?1.692:.456)
}
function banner(w,x,z,a,id=54,s=1){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  timber(p,[0,-.33,0],[0,4.333,0],.112)
  p.rod([0,4.194,0],[0,4.768,0],.134,ivory,20,7,0)
  timber(p,[-1.216,3.991,.115],[1.181,3.991,.109],.063)
  for(let f of both){
   bind(p,.017,3.921,0,.122)
   p.rod([f*1.096,3.989,.107],[f*1.296,3.989,.107],.091,brass,20,8,.031)
   p.rod([f*.79,3.584,.145],[f*.808,3.985,.125],.031,rope,23)
  }
  for(let h of [.23,.784,2.416,3.817])bind(p,0,h,0,.128,2)
  p.rings(0,0,0,[[-.154,.273],[.126,.273],[.345,.182],[.616,.127]],iron,20,10)
 },s)
 const q=w.tile(x,z,'sprig')
 q.at(x,y,z,a,()=>{
  q.grid(18,9,(u,v)=>{
   const k=1-v,d=(id===54?.169:0)*(.5+.5*cos(u*17))*sin(45*u)
   q.v((u-.5)*1.8+.129*k,1.405+v*2.471+k*(.671*abs(.5-u)+d),.201+sin(u*14+v)*.084+k*k*.192,u,v,id,tint(rag,.81+.22*cos(u*14)),k*1.849)
  })
 },s)
 w.obstacle(x,z,.172*s,4.032*s)
 w.shade(x,z,.95)
}
function tent(w,x,z,a,s=1,id=52,winter=false){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  // two main canvas sheets pulled over a pole and tied to the stakes
  for(let f of both){
   p.grid(15,10,(u,v)=>{
    const h=2.976*v-.184-.29*sin(v*PI)
    p.v(f*(1-v)*2.136+.06*f*sin(21*u),h+.176*abs(2*u-1)**3,4.789*(u-.5),u,v,id,tint(rag,.94+.117*cos(21*u)+.097*v))
   })
   p.grid(7,9,(u,v)=>{
    const h=2.984*v-.29
    p.v(f*(1-v)*(1.034+1.081*u),h+.173,2.236+.112*sin(17*u)*v,u*.62,v,id,tint(rag,.72+.131*cos(17*u)))
   })
   p.face([-2.064,-.451,-2.26],[2.064,-.451,-2.26],[0,2.886,-2.26],null,0xa5856e,id)
   timber(p,[2.25*f,-.36,2.291],[-.326*f,3.408,2.291],.088)
   timber(p,[2.25*f,-.36,-2.268],[-.326*f,3.408,-2.268],.088)
   for(let j of [-1,0,1]){
    let zz=2.246*j
    p.rod([2.46*f,.193,zz],[.029,2.96,zz],.024,rope,23,6)
    timber(p,[2.41*f,-.258,zz],[2.52*f,.394,zz],.067)
   }
   if(winter)for(let j=0;j<6;j++)p.sphere(f*1.971,.097,1.996-j*.81,.366,.266+.016*j,.67,snow,48,10,5)
  }
  timber(p,[0,2.918,-2.926],[0,2.977,2.937],.075)
  bind(p,0,2.809,2.299,.142,4)
  p.rod([0,2.943,2.74],[0,2.39,2.74],.014,iron,20)
  lantern(p,0,2.187,2.74,.768)
  p.cyl(0,.039,0,1.9,.094,0x4c3431,23,14)
  crate(p,-.331,.04,.911,.677,.138)
  p.box(.592,.21,.32,.72,.174,2.228,0x965b43,52)
 },s)
 const [u,v]=pt(x,z,a,0,2.74*s)
 emit(w,u,y+2.187*s,v)
 w.rect(x,z,4.173*s,4.55*s,a,2.477*s)
 w.shade(x,z,4.244*s)
}
function palisade(w,x,z,a=0,n=8){
 let r=w.r
 for(let j=0;j<n;j++){
  let [u,v]=pt(x,z,a,(j-(n-1)*.5)*.392,0),h=r(1.193,1.773),y=w.field(u,v)
  const p=w.tile(u,v)
  p.matrix(u,y,v,r(-.11,.062),a,r(-.067,.09),1,()=>{
   p.cyl(0,h*.45,0,.231,h+.436,oak,8,11,.213)
   p.cyl(0,h+.333,0,.226,.421,trim,1,7,.025)
   bind(p,0,.287,0,.244,2);bind(p,0,.86,0,.231,2)
   p.box(0,.644,.211,.449,.189,.12,pine,1)
   p.sphere(.012,.638,.276,.051,.049,.021,iron,20,8,4)
  })
  w.shade(u,v,.881)
 }
 w.rect(x,z,n*.396,.453,a,1.63)
}
function wheel(p,x,y,z,r=.652){
 p.at(x,y,z,0,()=>{
  p.hoop(0,0,0,1,.094,pine,1,24)
  p.hoop(0,0,0,1.086,.037,iron,20,25)
  for(let j=0;j<5;j++){
   let a=PI*j/5
   timber(p,[cos(a),sin(a),0],[-cos(a),-sin(a),0],.051,pine)
  }
  p.rod([0,0,-.131],[0,0,.137],.176,iron,20,9)
  p.rod([0,0,.131],[0,0,.173],.113,brass,20,9)
 },r)
}
function cart(w,x,z,a=.156,ore=false,post=false){
 const p=w.tile(x,z),{y,bank,lean,h,r,loose}=axle(x,z,a,ore)
 p.matrix(x,y,z,bank,a,lean,1,()=>{
  p.box(0,h,0,2.51,.191,1.467,oak,1,1,.417)
  for(let f of both){
   for(let d of both){
    if(ore||d>0||f<0){
     if(post)fittedWheel(p,d*.78,h,.862*f,f)
     else wheel(p,d*.78,h,.862*f,r)
    }
    p.box(f*1.117,h+.46,d*.738,.14,1.215,.122,wood,1)
   }
   p.rod([f*.78,h,-.942],[f*.78,h,.931],.083,iron,20)
   for(let j=0;j<4;j++){
    p.box(0,h+.179+j*.219,.694*f,2.631,.207,.091,ore?0x9c8875:pine,1)
    p.box(1.166*f,h+.179+j*.219,0,.091,.207,1.384,pine,1)
   }
   p.box(0,h+.911,f*.716,2.652,.071,.119,iron,20)
   if(!ore)timber(p,[.496,h-.173,f*.618],[3.745,h+.121,f*.618],.092)
  }
  if(ore){
   for(let j=0;j<14;j++){
    let f=j%2?1:-1
    rock(p,(j%7-3)*.299,h+.846+sin(PI*j/7)**2*.216,f*.265,.359,j%3?0x44343a:0xea7c56,33*j)
   }
  }else{
   crate(p,-.601,h+.127,0,1.091,.019)
   barrel(p,.599,h+.129,0,1.164)
   for(let j=0;j<3;j++)letter(p,-.644,h+1.237+j*.057,-.18+j*.14,.511+j*.44,.854)
   for(let f of both)p.card(0,h+.143,.762*f,.99,.761,f===-1?PI:0,0xfff9de,53)
  }
 })
 if(!ore&&!post)p.matrix(x+1.16,loose,z+1.158,-.84,a,.227,1,()=>wheel(p,0,0,0,.64))
 w.rect(x,z,2.678,1.873,a,1.687)
 w.shade(x,z,2.78)
}
function bandits(w){
 // Leave room to run diagonally between the first two camps, including
 // the sword's long final step after chasing a bandit.
 tent(w,-6.943,91.568,2.282,.968)
 palisade(w,4.984,86.675,-.541,8)
 firePit(w,-1.759,85.861,.884,true)
 banner(w,3.852,90.752,-.794,54)
 goods(w,4.966,91.573,.309)
 barrel(w.tile(-4,93),-3.652,w.field(-3.652,92.963),92.963,.897)
 tent(w,-17.619,76.74,.006,.987,54)
 banner(w,-14.512,78.786,.336,54,.919)
 cart(w,-19.842,86.521,1.973)
 goods(w,-22.589,75.31,.071,true)
 firePit(w,-12.922,85.276,.791)
 palisade(w,-12.384,78.376,.491,7)
 trailSign(w,1)
 for(let [x,z,a] of [[18,83,-.12],[40.7,96.247,.456],[12,54,1.93],[-12.363,38.637,.55],[80.33,25,-1.46],[106.62,27,-1.74],[98.511,8.835,2.64],[-68,31.927,.375]]){
  banner(w,x,z,a,54,.739)
  let [u,v]=pt(x,z,a,-2.08,0)
  palisade(w,u,v,a,6)
 }
 for(let [x,z,a] of [[-10,108,.57],[-41.4,111,1.287],[51.63,101,-1.357],[31,72,-1.129],[24,50,1.639],[-51,73,-1.77],[-35.75,31,.62]])lamp(w,x,z,a,.941)
}
clear([-5.321,89.56,4.1],[4.1,90,2.96,4.734],[-16,77,6,3.3],[-20.6,86.222,3.519])


function vessel(p,sail=55){
 const hull=t=>[.08,.615,.951,1.107,1.098,.997,.768,.12][t]
 const line=(j,f,t)=>[f*hull(j)*(.53+t*.47),-.29+t*.971+(abs((j-3.5)/3.5)**3)*.43,(j-3.5)*.94]
 for(let j=0;j<7;j++){
  for(let f of both){
   for(let i=0;i<5;i++){
    const A=line(j,f,i*.2),B=line(j+1,f,i*.2)
    p.face(A,B,line(j+1,f,(i+1)*.2),line(j,f,(i+1)*.2),i%2?pine:oak,1)
    if(i%2===0)p.rod(A,B,.036,wood,1,7)
   }
   p.rod(line(j,f,1),line(j+1,f,1),.066,gold,20,8)
  }
  p.face(line(j,-1,.66),line(j,1,.66),line(j+1,1,.66),line(j+1,-1,.66),pine,1)
 }
 for(let [i,h] of [[2,.612],[5,.649]])p.box(0,h,(i-3.5)*.922,1.873,.132,.511,oak,1)
 p.cyl(0,2.762,0,.103,5.156,oak,1,11,.065)
 for(let y of [1.55,4.787])timber(p,[-1.723,y,0],[1.718,y,0],.073)
 p.grid(16,16,(u,v)=>{
  const a=u*PI,b=v*PI
  p.v((u-.5)*3.154,1.597+v*3.163-sin(a)*.209,.116+.631*sin(b)+.031*sin(7*a),u,v,sail,tint(rag,.871+.129*cos(7*a)))
 })
 for(let f of both){
  p.rod([0,5.097,0],[0,1.163,3.265*f],.025,rope,23,6)
  p.rod([f*1.609,4.743,0],[f*.857,.74,-1.843],.019,rope,23,5)
  p.sphere(0,1.112,3.281*f,.116,.117,.137,brass,20)
 }
 lantern(p,.052,1.361,3.166,.699)
 p.tube([[0,5.211,0,.105],[.423,5.289,0,.133],[.887,5.272,.124,.027],[1.233,5.415,0,0]],red,22,7)
 barrel(p,.417,.354,-.64,.757,.746)
}
function kiosk(w,x,z,a=0,id=55,frost=false){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  p.box(0,.062,0,5.73,.749,3.952,0xb28665,1,2,.35)
  p.box(0,1.55,-1.8,5.37,2.76,.31,0x825e56,1,3,1)
  for(let f of both){
   p.box(f*2.657,1.478,-.253,.126,2.641,3.195,wood,1)
   p.box(f*2.581,1.743,.044,.137,1.332,1.622,0xffe9ad,17)
   for(let d of both){
    timber(p,[f*2.67,-.641,d*1.746],[f*2.67,3.148,d*1.746],.141)
    bind(p,f*2.67,2.382,d*1.746,.167,4)
    p.beam([0,4.237,d*1.886],[f*3.211,2.578,d*1.878],.219,.201,pine)
    p.beam([f*2.665,1.857,d*1.794],[f*1.78,2.653,d*1.79],.123,.139,pine)
   }
   p.grid(16,10,(u,v)=>{
    let L=f*3.374*(1-v)
    p.v(L,2.526+v*1.812+.134*abs(u-.5)*2,5.096*u-2.474,u,v,frost?48:2,frost?snow:[.7,.797,1.25])
   })
   p.beam([0,4.426,2.647],[f*3.434,2.651,2.677],.194,.185,trim)
   p.beam([f*3.286,2.648,-2.697],[f*3.286,2.648,2.683],.177,.183,pine)
   lantern(p,f*2.257,2.144,2.035,.996,frost?0xffb452:0xffcb5d)
   p.rod([f*2.257,2.29,2.035],[f*2.257,2.994,2.035],.016,iron,20)
   for(let j=0;j<4;j++)p.box(f*2.676,.536+j*.409,-.231,.147,.091,3.494,pine,1)
   if(frost)for(let j=0;j<10;j++){
    p.cyl(f*3.25,2.431,-2.27+j*.493,.006,.776+.277*sin(j*1.733),0x8ecedd,20,6,.071)
    p.sphere(f*3.192,2.74,-2.27+j*.493,.284,.193,.533,snow,48,10,6)
   }
  }
  p.face([-3.03,2.714,2.17],[3.03,2.714,2.17],[0,4.23,2.17],null,oak,1)
  p.box(0,2.691,1.913,5.711,.172,.294,wood,1,2,.21)
  p.card(0,2.376,2.201,1.436,1.297,0,0xffffff,id)
  p.box(0,.856,1.449,5.191,.912,.693,oak,1,2,1)
  p.box(0,1.349,1.448,5.544,.144,.874,pine,1,2,.71)
  for(let j=-2;j<=2;j++)p.box(j*1.177,.821,1.834,.117,.809,.142,pine,1)
  p.card(0,.438,1.864,2.465,.832,0,0xffffff,52)
  barrel(p,-1.814,.436,.133,1.161)
  crate(p,1.532,.426,-.3,.958)
  crate(p,1.542,1.411,-.192,.772)
  for(let j=0;j<7;j++){
   let x=.324+.227*j
   p.sphere(x,1.52,1.561,.114,.134,.099,j%3===1?0x255f76:j%3===2?0xb54931:0x914834,20,10,7)
   p.cyl(x,1.656,1.561,.061,.164,gold,20,9)
  }
  for(let j=0;j<4;j++)letter(p,-.357-j*.226,1.442+j*.026,1.362,j*.486,.991)
 })
 for(let f of both){
  let [b,c]=pt(x,z,a,f*2.257,2.035)
  emit(w,b,y+2.14,c)
 }
 w.rect(x,z,5.825,4.1,a,3.788)
 w.shade(x,z,4.814,.744)
}
function dock(w){
 const x=-56.21,z=river(x),p=w.tile(x,z)
 for(let j=-7;j<=1;j++){
  let h=-.111+max(0,-5-j)*.115
  p.box(x,h,z+j*.957,3.4,.162,.92,j%2?pine:oak,1,1.75,.41)
  if(j%2===-1||j===1){
   for(let f of both){
    let X=x+f*1.592,Z=z+j*.957
    timber(p,[X,-1.82,Z],[X,h+1.069,Z],.131)
    bind(p,X,h+.721,Z,.155)
    if(j===1||j===-7){lantern(p,X,h+1.286,Z,.775);emit(w,X,h+1.26,Z)}
    if(j!==1)p.tube([[X,h+.778,Z,.034],[X,h+.423,Z+.937,.031],[X,h+.767,Z+1.914,.03]],rope,23,8)
   }
  }
 }
 for(let f of both)w.rect(x+f*1.624,z-2.844,.193,8.148,0,.829)
 p.box(x,-.138,z-2.991,3.071,.139,8.11,wood,1)
 const ship=new Pen()
 vessel(ship)
 mobile(w,ship,x-4.616,-.482,z+.34,-1.369,(m,t)=>{
  m.position.y=-.44+.047*sin(t*1.741);m.rotation.z=.042*cos(t*.892);m.rotation.x=.029*sin(t*.981)
 },.923)
 w.rect(x-4.616,z+.341,2.36,5.921,-1.369,1.647)
 goods(w,x-2.27,z-7.816,1.182)
 barrel(p,x+1.933,w.field(x+1.933,z-6.757),z-6.757)
 for(let j=0;j<11;j++){
  let x1=x+2.668+j*.197,z1=z-3.957+sin(j*.863)*.369,h=w.r(.858,1.737)
  p.tube([[x1,-.621,z1,.027],[x1-.17,.031,z1,.019],[x1-.328,h-.669,z1,.011]],0x7a822b,22,5)
  p.rod([x1-.31,h-.721,z1],[x1-.401,h-.354,z1],.048,0x915031,23,6)
 }
}
function ferry(w){
 dock(w)
 kiosk(w,-50.354,27.431,-.35,55)
 banner(w,-54.644,26.728,-.57,55,1.019)
 cart(w,18.722,73.53,.523,false,true)
 goods(w,-62.413,31.572,.72)
 lamp(w,-52.869,37.821,.281,1.162)
 lamp(w,-51.05,46.198,-.28,1.041)
 rail(w,-53.61,38.944,-54.583,44.177,3)
 rail(w,-42.71,38.439,-42.39,47.815,5)
 flagline(w.tile(-52,33),[-53,4.07,29.22],[-54.649,4.142,26.728],7,[0x267482,0xe7ca91],.438,.41)
 for(let f of both){
  let z=river(-48)
  lamp(w,-48+3.093*f,z+8.147,0,.976)
  lamp(w,-48+3.093*f,z-8.147,0,.976)
 }
}
clear([-50.13,28.083,5.02,4.21],[-56.1,48,6.215,4.643],[19.46,74.79,3.245])


export function frontier(w){
 const keep=w.r
 w.r=rng(651977)
 bandits(w);ferry(w);outpost(w);ridge(w);foundry(w);cemetery(w);cape(w);winnow(w);mill(w);silkwood(w)
 w.r=keep
}


function spire(w,x,z,r,h,ice=false,hot=false,soft=false){
 const p=w.tile(x,z,'solid'),y=w.field(x,z),rand=w.r
 let a=rand(-.653,.635),b=rand(-.483,.526),c=ice?0xcdddea:hot?0xf1a179:0xddd8d1
 p.at(x,y,z,rand(0,6),()=>{
  const face=(size,t)=>[h*t,size*r,size*r*.847,a*r*t,b*r*t,tint(c,.742+t*.381)]
  const warp=([x,y,z],v,j)=>[x*(1+sin(v*6-.49)*.061),y+(j>=4?.059*h*sin(v*3+.21):0),z*(1+sin(v*5+.87)*.124)]
  p.rings(0,0,0,[face(.944,-.59),face(1,.057),face(.946,.224),face(.773,.486),face(.628,.803),face(.526,.964),face(.352,1),face(0,1)],c,hot?49:50,16,2.47,h*.228+.66,.043,warp)
  if(ice){
   p.rings(0,0,0,[face(.731,.779),face(.612,.941),face(.463,1.026),face(0,1.061)].map((v,i)=>{v[5]=snow;return v}),snow,48,18,1.636,.918,0,([x,y,z],v,j)=>[x,y+.054*h*sin(3*v+.21)-(j===0?.069*h*sin(7*v):0),z])
   if(r>1.74)for(let j=0;j<19;j++)p.at(r*a*.862,h*.865,r*b*.862,TAU*j/19,()=>p.cyl(0,.073*h*sin(j*.866)-h*.085,.637*r,.006,rand(.63,2.48),0xa8deff,20,7,rand(.052,.139)))
  }
 })
 if(!soft)w.obstacle(x,z,r*.926,h*.935)
 w.shade(x,z,r*1.703,.666)
}
function spine(w,coords,ice=false,hot=false){
 for(let [x,z,r,h] of coords){
  spire(w,x,z,r,h,ice,hot)
  for(let j=0;j<6;j++){
   let a=TAU*j/6,s=w.r(.254,.518)
   spire(w,x+r*sin(a)*.921,z+r*cos(a)*.899,r*s,h*s*w.r(.411,1.371),ice,hot)
  }
 }
}
function watch(w,x,z,a=0,scale=1){
 let p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  for(let f of both)for(let d of both){
   p.rings(1.774*f,0,1.774*d,[[-1.2,.532],[.387,.523],[.505,.314],[.702,.303],[.749,0]],granite,4,10)
   timber(p,[f*1.774,.268,1.774*d],[1.527*f,7.638,1.527*d],.225)
   bind(p,f*1.683,2.69,d*1.683,.224,4)
   p.box(f*1.588,4.873,d*1.588,.488,.261,.488,brass,20)
   p.sphere(1.528*f,7.131,d*1.528,.261,.262,.256,gold,20,9,6)
  }
  for(let j=0;j<4;j++)p.at(0,0,0,j*HALF,()=>{
   for(let f of both){
    p.beam([1.783*f,.427,1.769],[-1.671*f,3.884,1.639],.221,.18,wood)
    p.beam([1.692*f,3.633,1.611],[2.204*f,4.929,2.199],.24,.235,pine)
   }
   p.box(0,2.663,1.796,3.899,.257,.289,wood,1,1.72,.31)
   p.box(0,4.858,2.241,4.685,.354,.353,pine,1,2.69,.22)
   for(let q=-3;q<=3;q++)p.cyl(q*.693,5.536,2.202,.092,1.211,oak,1,9)
   p.box(0,6.043,2.243,4.571,.125,.164,pine,1)
   p.box(0,7.178,1.669,3.836,.252,.211,oak,1)
   p.grid(14,8,(u,v)=>{
    let x=(u-.5)*(5.661-5.518*v)
    p.v(x,7.328+2.882*v+.297*(u-.5)**2*4-.426*sin(PI*v),2.83-v*2.796,u*(2.42-v*2),v,2,[.588,.941,1.356])
   })
   p.tube([[2.954,7.67,2.954,.113],[2.112,7.988,2.112,.101],[.911,9.177,.911,.081],[0,10.218,0,.061]],gold,20,8)
   lantern(p,1.617,6.651,1.979,1.037)
  })
  p.box(0,4.935,0,4.747,.226,4.747,pine,1)
  p.cyl(0,10.348,0,.147,1.124,brass,20,9,.038)
  p.rings(0,10.819,0,[[-.371,0],[.01,.269],[.631,0]],cold,21,7)
  p.card(0,2.403,2.496,1.841,2.568,0,rag,53,.019)
  p.card(2.471,2.362,0,1.817,2.586,HALF,rag,53)
  for(let f of both)timber(p,[-.945+f*.34,.01,-2.773],[-.945+f*.34,5.043,-2.184],.058)
  for(let j=0;j<15;j++)timber(p,[-1.317,.237+j*.32,-2.747+j*.038],[-.571,.237+j*.32,-2.747+j*.038],.039)
 },scale)
 w.rect(x,z,4.387*scale,4.384*scale,a,9.321*scale)
 emit(w,x,y+6.778*scale,z,glow,1.67)
 w.shade(x,z,4.712*scale)
}
function turret(w,x,z,a=0){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  p.rings(0,0,0,[[-.71,2.136],[.22,2.232],[.512,2.238],[.817,1.949],[1.314,1.992],[6.34,1.746],[6.62,2.087],[7.036,2.13],[7.231,1.946],[7.248,0]],granite,4,18,3.114,3)
  for(let h of [.287,1.621,4.993,6.277,7.06])p.cyl(0,h,0,h>6.49||h<1?2.282:h>4?1.899:2.042,.176,0x514652,20,18)
  for(let j=0;j<12;j++)p.at(0,0,0,j*TAU/12,()=>{
   p.box(0,7.549,1.846,.635,1.103,.56,granite,4)
   if(j%2===0){
    p.box(0,4.138,1.848,.419,1.91,.279,dusk,20)
    p.card(0,3.356,2.005,.267,1.469,0,rag,19)
    p.box(0,6.159,1.933,.426,.928,.442,granite,22)
   }
  })
  p.cyl(0,8.341,0,.214,3.338,iron,20,11)
  for(let j=0;j<3;j++)p.hoop(0,9.129,0,.894+.237*j,.095,j%2?gold:iron,20,24)
  p.rings(0,9.138,0,[[-.793,0],[-.121,.371],[.026,.317],[.937,0]],cold,21,7)
  p.card(0,2.367,2.223,1.513,2.533,0,rag,53)
 })
 w.obstacle(x,z,2.136,8.386);w.shade(x,z,3.783)
 emit(w,x,y+9.113,z,cold,1.791)
}
function outpost(w){
 watch(w,95.07,-10.91,-.674,.889)
 banner(w,89.77,-12.934,.252,53)
 goods(w,92.834,-6.766,.417)
 palisade(w,96.411,-6.719,-.181,7)
 tent(w,85.604,-14.164,.476,.831,52)
 cart(w,92.638,9.481,-.877)
 for(let j of [0,1]){
  const x=112+j*6,z=-26.231+6.184*j
  turret(w,x,z,-1.031)
 }
 flagline(w.tile(92,-10),[89.77,w.field(89.77,-12.934)+4.13,-12.934],[94.77,w.field(95,-10)+5.31,-10],9,[0x355082,0xffcc56,rag],.877,.48)
 spine(w,[[119,-31,3.142,9.853],[121,-23,3.357,13.44],[130,-19,4.318,11.749],[133,8,3.47,8.455],[88,-39,3.739,9.852]])
 trailSign(w,4)
}
function ridge(w){
 kiosk(w,-52.842,-51.52,1.914,53,true)
 firePit(w,-48.749,-50.42,.889,true)
 tent(w,-43.842,-58.883,-.576,.931,52,true)
 goods(w,-48.576,-57.066,.776,true)
 banner(w,-40.769,-54.061,-.722,53)
 for(let [x,z] of [[-56,-51],[-55.79,-53.426],[-52.991,-47.582],[-40.14,-60.147],[-68.777,-67.411],[-71.03,-70.874]])plantTree(w,x,z,1.328,3)
 for(let j=0;j<6;j++){
  const x=-57.418-j*2.14,z=-58.389-j*2.179
  lamp(w,x,z,.246,.851,0x81d6ff)
  if(j%2===0)blaze(w,x+4.817,z-4.484,cold,1.389,.794)
 }
 spine(w,[[-72.31,-84.77,4.946,18.8],[-65.71,-86.91,4.663,12.72],[-80.338,-85,3.659,15.53],[-73.915,-59.823,4.331,14.733],[-83.127,-52.531,6.21,17.557],[-35.5,-70.184,4.341,10.924],[-36.64,-57.91,2.872,7.955],[-99.312,-96.042,7.091,23.274]],true)
 for(let [x,z] of [[-73.981,-74.647],[-64.571,-79.926],[-57.148,-66.951],[-66.98,-63.412],[-55.742,-57.488]]){
  let p=w.tile(x,z)
  for(let j=0;j<6;j++){
   let h=w.r(1.084,3.285),a=TAU*j/6
   p.matrix(x+.7*sin(a),w.field(x,z),z+.7*cos(a),.137,a,w.r(-.26,.26),1,()=>{
    p.rings(0,0,0,[[-.517,.288],[h*.643,.246],[h,0]],j%2?0x5997d8:0xb3e8fc,20,6)
    p.rings(0,h*.697,0,[[0,.159],[.198,0]],0xbcfaff,21,6)
   })
  }
  w.obstacle(x,z,.841,2.176);w.shade(x,z,1.356)
 }
}
clear([91,-11,7.7,4.6],[94,10,4.896],[115,-24,6.76],[-49,-53,9.771,7.341],[-73,-80,8.915,5.948])


function furnace(w,x,z,a=0,s=1){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  const brick=0xed9772
  p.rings(0,0,0,[[-.764,1.97],[.382,1.973],[.471,1.872],[2.758,1.787],[3.213,1.578],[3.461,1.267],[4.777,.983],[5.33,.733],[8.1,.637],[9.1,.678],[9.321,.78],[9.516,.794],[9.517,.624],[8.994,.621]],brick,41,22,3.72,4.78)
  for(let [h,r] of [[.4,2.014],[2.677,1.883],[3.471,1.419],[4.793,1.106],[5.228,.934],[6.43,.78],[8.368,.771],[9.229,.837],[9.526,.863]]){
   p.rings(0,h,0,[[-.121,r*.951],[-.084,r],[.124,r],[.149,.912*r]],h<5?iron:dusk,20,20)
   if(h>3||h===.4)p.rings(0,h+.026,0,[[-.04,r*1.021],[.049,r*1.021]],h>5?0xff631b:brass,h>5?21:20,20)
  }
  for(let j=0;j<6;j++)p.at(0,0,0,TAU*j/6,()=>{
   p.box(0,1.654,1.739,1.68,2.083,.307,dusk,20)
   p.card(0,.693,1.91,1.551,1.866,0,0xffffff,j===0?39:27)
   if(j!==0)for(let i=-1;i<=1;i++)p.box(i*.391,1.63,1.955,.098,1.864,.104,iron,20)
   p.tube([[.988,.279,1.671,.186],[.912,2.681,1.489,.198],[.757,3.451,1.05,.157],[.394,5.21,.737,.127]],brass,20,9)
   p.box(0,3.384,1.284,.092,1.569,.097,brass,20)
   p.sphere(.808,2.669,1.682,.136,.136,.147,brass,20,8,5)
  })
  for(let f of both){
   p.tube([[f*.56,6.93,.048,.173],[f*1.431,6.903,.055,.174],[f*1.67,6.753,.043,.171],[f*1.824,6.49,.041,.173],[f*1.96,3.679,.019,.184],[f*1.824,3.467,0,.172],[f*1.243,3.463,0,.163]],brass,20,12)
   p.cyl(f*1.878,5.347,.05,.222,.14,iron,20)
   p.cyl(f*1.908,4.221,.05,.22,.141,iron,20)
  }
  p.cyl(0,9.44,0,.644,.211,0xff6721,21,16)
 },s)
 w.obstacle(x,z,2.03*s,8.938*s)
 burning(w,x,y+9.426*s,z,1.777*s,true)
 w.shade(x,z,3.743*s)
 const [dx,dz]=pt(x,z,a,0,1.994*s)
 emit(w,dx,y+1.622*s,dz,0xff5016,1.546*s)
}
function cable(p,a,b,d=1.24,n=30){
 const v=[]
 for(let j=0;j<=n;j++){
  let f=j/n
  let x=mix(a[0],b[0],f),y=mix(a[1],b[1],f)-d*sin(PI*f),z=mix(a[2],b[2],f)
  v.push([x,y,z,.065])
  if(j%3===1)p.sphere(x,y,z,.117,.122,.113,brass,20,8,5)
 }
 p.tube(v,iron,20,8)
}
function mineTrack(w,x,z,X,Z){
 let p=w.tile(x,z),steps=Math.ceil(hypot(x-X,z-Z)/.921),alpha=Math.atan2(X-x,Z-z)
 for(let j=0;j<steps;j++){
  let x1=mix(x,X,j/steps),z1=mix(z,Z,j/steps)
  let x2=mix(x,X,(j+1)/steps),z2=mix(z,Z,(j+1)/steps)
  let [u,v]=pt(x1,z1,alpha,-.972,0),[m,n]=pt(x1,z1,alpha,.972,0)
  p.beam([u,w.field(u,v)+.053,v],[m,w.field(m,n)+.053,n],.318,.106,pine)
  for(let f of both){
   let [a,b]=pt(x1,z1,alpha,f*.612,0),[A,B]=pt(x2,z2,alpha,f*.612,0)
   p.beam([a,w.field(a,b)+.144,b],[A,w.field(A,B)+.144,B],.092,.087,iron,20)
   p.sphere(a,w.field(a,b)+.188,b,.054,.045,.056,brass,20,6,4)
  }
 }
}
function foundry(w){
 furnace(w,67.863,-73.952,-.961,.97)
 furnace(w,71.185,-75.316,-.66,.671)
 furnace(w,84.276,-101.633,-.417,1.562)
 furnace(w,77.102,-103.143,.037,1.103)
 furnace(w,91.338,-94.335,-.783,1.22)
 let p=w.tile(66,-74)
 anvil(p,66.061,w.field(66.061,-70.686),-70.686,1.12)
 w.shade(66.061,-70.686,1.449);w.obstacle(66.061,-70.686,.516,1.17)
 blaze(w,64.213,-73.435,0xff761a,1.218,.878)
 tent(w,55.618,-67.921,1.631,.911)
 goods(w,58.103,-65.782,1.761)
 mineTrack(w,65.663,-61.17,74.44,-82.471)
 cart(w,68.39,-67.754,1.194,true)
 cart(w,72.423,-77.511,1.184,true)
 for(let j=0;j<3;j++){
  let x=70.061+j*2.158,z=-86.718-j*1.748
  let v=w.tile(x,z),y=w.field(x,z)
  v.box(x,y+1.831,z,1.781,4.928,2.822,0xc58371,41)
  v.box(x,y+3.519,z,2.262,.48,3.171,dusk,20)
  w.rect(x,z,1.815,2.985,0,4.313)
  burning(w,x,y+4.141,z,1.63,true)
  gearWheel(w,x-.692,y+2.872,z+1.204,-.732,.731,j%2?.26:-.26)
 }
 spine(w,[[95.91,-104.69,5.61,17.026],[81.447,-112.653,5.632,10.481],[67.56,-96.933,5.134,15.167],[44.746,-62.246,5.862,13.637],[85.379,-61.838,4.526,14.744],[109.761,-80.163,5.083,12.411]],false,true)
 const points=[[68,-74,6.1],[77.102,-103.12,8.84],[84.28,-101.633,12.978],[91.338,-94.335,9.315],[86.124,-61.4,10.01],[68,-74,6.1]]
 for(let j=1;j<points.length;j++){
  let [x,z,y]=points[j-1],[a,b,c]=points[j]
  cable(w.tile(x,z),[x,w.field(x,z)+y,z],[a,w.field(a,b)+c,b],j%2?2.553:1.556)
 }
 for(let j=0;j<17;j++){
  let a=TAU*j/17,x=77.749+sin(a)*w.r(14.8,19.72),z=-87.43+cos(a)*w.r(13.91,18.677)
  if(abs(x-62)<5&&z> -86)continue
  let y=w.field(x,z)
  rock(w.tile(x,z),x,y,z,.863,0x584450,j*73)
  burning(w,x,y+.442,z,w.r(.317,1.211),j%2===1)
 }
}
clear([68,-71,4.736,5.783],[57,-68,4.334],[80,-98,12,8],[69,-64,4.451,6.66])


// Relics of the abbey: broken vaults share their cross-section with the outlying arcades.
function vaultArch(w,x,z,a,r=3.12,h=3.79,stone=granite,missing=0,green=false){
 const p=w.tile(x,z)
 const y=w.field(x,z)
 const R=r+.38
 for(let f of both){
  const [u,v]=pt(x,z,a,f*R,0),t=w.field(u,v)
  const broken=missing*f>0
  obelisk(p,u,t,v,.476,h+y-t+(broken?-1.28:0),stone,broken)
  w.obstacle(u,v,.638,broken?h-1.13:h+.341);w.shade(u,v,1.773)
  if(!broken&&green)flowers(w,u+.461,v+.358,1.033,14)
 }
 p.at(x,y,z,a,()=>{
  for(let j=0;j<20;j++){
   if(missing&&((j-9.5)*missing<2))continue
   let angle=(j+.5)*PI/20,s=sin(angle),c=cos(angle)
   const t=j===9||j===10
   p.matrix(c*R,h+s*R+.291,0,0,0,angle-HALF,1,()=>{
    p.box(0,0,0,PI*R*.05+.021,t?1.161:.805,t?1.346:1.101,t?tint(stone,1.13):stone,4,.55,.427)
    p.box(0,.331,0,PI*R*.05+.03,.195,1.217,j%3?tint(stone,1.233):stone,22)
    p.box(0,-.415,0,PI*R*.05+.012,.101,1.206,brass,20)
    if(j%2===1)for(let f of both)p.box(0,.026,.586*f,.146,.141,.051,gold,20)
   })
   if(green&&j%4===0)p.card(c*R,h+s*R-1.143,.608,1.732,1.854,.033,0xadc487,16)
  }
  if(!missing){
   for(let f of both)p.hoop(0,h+R+.32,.684*f,.581,.085,brass,20,22)
   p.card(0,h+R-.204,.724,1.036,1.036,0,0xe4ceb1,35)
   p.card(0,h+R-.204,-.724,1.036,1.036,PI,0xe4ceb1,35)
   p.box(0,h+R+1.112,0,.469,.531,.522,stone,22)
  }
 })
}
function belfry(w,x,z,a=.042,s=1){
 const p=w.tile(x,z),y=w.field(x,z)
 p.at(x,y,z,a,()=>{
  p.rings(0,0,0,[[-1.331,4.292],[.304,4.272],[.616,3.786],[2.781,3.438],[8.987,3.491],[10.422,3.707],[10.828,3.811],[11.19,3.511],[11.22,0]],0x978ca6,41,12,5.85,4.71)
  p.cyl(0,10.619,0,4.062,.39,dusk,20,12)
  p.cyl(0,11.11,0,3.854,.171,brass,20,12)
  p.cyl(0,15.79,0,3.819,.385,dusk,20,12)
  p.cyl(0,16.358,0,4.128,.659,granite,41,12)
  p.cyl(0,16.74,0,4.161,.168,brass,20,12)
  for(let j=0;j<8;j++)p.at(0,0,0,TAU*j/8,()=>{
   p.box(0,4.971,3.291,.77,10.281,.692,0x8b819d,41,.465,3.54)
   p.box(0,7.124,3.721,.181,6.896,.126,brass,20)
   p.cyl(0,13.457,3.24,.459,5.581,granite,4,10,.364,.921,2.098)
   for(let h of [11.419,11.631,15.392])p.cyl(0,h,3.238,.546,.189,gold,20,10)
   p.tube([[0,16.783,3.979,.186],[0,17.62,3.305,.117],[0,22.871,.52,.069],[0,24.994,0,.026]],brass,20,9)
   p.cyl(0,17.386,3.992,.244,1.873,dusk,20,7,.013)
  })
  p.rings(0,0,0,[[16.479,4.288],[16.912,4.128],[17.728,3.221],[21.069,1.106],[22.825,.581],[24.889,.161]],0x6064c3,2,16,7.61,3.98)
  p.cyl(0,24.973,0,.192,1.41,brass,20,9)
  p.hoop(0,26.003,0,.658,.126,gold,20,16)
  p.rings(0,26.01,0,[[-.46,0],[.01,.293],[.69,.241],[1.82,0]],0xc990ff,21,6)
  bell(p,0,11.884,0,4.68)
  for(let j=0;j<4;j++)p.at(0,0,0,j*HALF,()=>{
   p.rod([0,7.395,3.423],[0,7.395,3.828],2.823,dusk,20,28)
   p.hoop(0,7.395,3.873,2.648,.161,gold,20,40)
   p.card(0,4.765,3.921,5.244,5.244,0,0xfaf0ff,28)
   p.hoop(0,7.395,3.952,2.54,.055,0xa962db,21,40)
   p.beam([0,7.394,3.98],[-1.543,8.669,3.983],.115,.087,gold,20)
   p.beam([0,7.394,4.01],[.418,9.247,4.01],.187,.086,dusk,20)
   p.sphere(0,7.381,4.122,.185,.192,.133,gold,20,10,6)
   p.box(0,2.317,3.587,2.873,4.826,.462,granite,41)
   p.card(0,.412,3.883,2.421,3.977,0,0xd1adff,19)
  })
 },s)
 emit(w,x,y+13.362*s,z,0xde9eff,5.464)
 w.obstacle(x,z,4.211*s,23.76*s);w.shade(x,z,8.159,.721)
}
function grave(w,x,z,a=0,ornate=false){
 const p=w.tile(x,z),y=w.field(x,z)
 p.matrix(x,y,z,.041,a,w.r(-.085,.085),1,()=>{
  p.box(0,.042,.49,1.056,.359,1.893,0x6b6072,4)
  p.box(0,.741,0,.717,1.353,.319,granite,41)
  p.rings(0,1.438,0,[[-.07,.564,.281],[.051,.551,.26],[.327,.026,.09]],granite,41,6)
  p.box(0,.719,.174,.452,.54,.077,iron,20)
  p.hoop(0,1.169,.196,.139,.024,gold,20,13)
  for(let j=0;j<4;j++)p.box(0,.594+j*.084,.223,j===3?.168:.31,.021,.012,brass,20)
  if(ornate){
   p.box(0,1.793,0,.196,1.341,.241,granite,41)
   p.box(0,2.014,0,.963,.154,.246,granite,41)
   p.hoop(0,2.014,0,.361,.056,gold,20)
   p.hoop(0,2.014,.134,.114,.028,0xca97ff,21,11)
  }
  p.card(0,.196,.798,.863,.515,.621,0x9996cc,14)
  for(let f of both){
   let h=f===1?.274:.219
   p.cyl(.291*f,.186+h*.5,.497,.066,h,ivory,22,8)
   p.sphere(.291*f,h+.231,.497,.029,.086,.029,0xffca5c,21,8,6)
  }
 })
 w.obstacle(x,z,.462,ornate?2.218:1.51);w.shade(x,z,1.635)
}
function cemetery(w){
 belfry(w,-.631,-156.671,.061,1.35)
 vaultArch(w,.714,-111.834,0,4.273,4.267,granite,0,true)
 vaultArch(w,.25,-132.431,-.101,4.95,5.586,granite,1)
 for(let f of both){
  vaultArch(w,9.115*f,-146.874,.1*f,3.002,6.36,granite)
  vaultArch(w,10.55*f,-117.941,HALF,3.892,6.056,granite,f===1?0:1,true)
  vaultArch(w,10.73*f,-127.366,HALF,4.421,5.164,granite,f<0?0:-1)
  for(let j=0;j<5;j++){
   let x=f*(4.264+j%2*2.76),z=-95.718-j*2.736
   if(f>0&&j===2)continue
   grave(w,x,z,-f*1.421,j%3===0)
  }
  for(let j=0;j<4;j++)grave(w,f*(8.782+j*.31),-97.63-j*3.272,-f*1.531,j===3)
  for(let j=0;j<3;j++){
   let x=f*(6.935+j*.338),z=-114.39-j*9.978
   let p=w.tile(x,z)
   if(j===0){
    p.box(x,w.field(x,z)+3.937,z,.532,8.324,.73,granite,41)
    p.card(x,w.field(x,z)+3.481,z+.39,1.782,3.267,.28,0xc695cf,53,.033)
    w.obstacle(x,z,.517,7.675);w.shade(x,z,1.42)
   }
   blaze(w,x-f*1.342,z,0xb376ff,1.273,.896)
  }
  lamp(w,f*3.368,-107.443,-f*.191,1.161,0xe5aeff)
  let p=w.tile(f*8,-142),y=w.field(f*8,-142)
  p.box(f*8,y+3.614,-144.334,4.157,8.78,2.231,0x786780,41,2,3)
  w.rect(f*8,-144.334,4.157,2.231,0,8.216)
  gearWheel(w,f*7.836,y+5.266,-143.046,0,1.255,.169*f)
  gearWheel(w,f*9.128,y+1.667,-142.981,0,.806,-.239*f)
  cable(p,[f*8,y+7.598,-144.042],[f*6.968,w.field(0,-114)+8.17,-114.33],2.67,49)
 }
 const y=w.field(0,-111.834),p=w.tile(0,-112)
 p.cyl(.714,y+7.373,-111.828,.051,2.71,brass,20,9)
 bell(p,.714,y+5.386,-111.828,2.371)
 const aa=-.251
 p.at(-13,w.field(-13,-107),-107,aa,()=>{
  obelisk(p,0,0,0,.809,4.6,granite,true)
  p.matrix(1.869,.589,.342,0,.293,-1.426,1,()=>obelisk(p,0,0,0,.467,4.837,granite,true))
 })
 w.obstacle(-13,-107,1.114,4.59)
 spine(w,[[-16.897,-144.712,3.889,13.166],[16.991,-147.264,4.655,15.874],[-14.843,-161.745,5.789,11.518],[14.637,-165.273,6.967,19.319]])
}
clear([0,-104.32,12,11.441],[0,-134,8.23,24.61],[-10.34,-124,3.224,11.177],[10.34,-124,3.224,11.177])


function surf(w){
 w.mirror=new Tideglass(w)
 const geo=new T.PlaneGeometry(488,554,174,292)
 geo.rotateX(-HALF)
 const m=new T.Mesh(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{...env,...w.mirror.uniforms},side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   uniform float clockT;
   varying vec3 wp;
   void main(){
    wp=(modelMatrix*vec4(position,1.)).xyz;
    float q=sin(.97*wp.x+2.14*clockT+.46*sin(.412*wp.z));
    wp.y+=.116*q+sin(.39*wp.z+clockT)*.064;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:`
   varying vec3 wp;
   uniform vec3 sunTint, mist;
   uniform float clockT;
   uniform vec2 fogRange;
   uniform highp sampler2DArray atlas;
   ${waterFS}
   ${surfFS}
   void main(){
    vec2 u=wp.xz;
    float a=texture(atlas,vec3(u*vec2(.063,.117)-vec2(clockT*.016,.021*clockT),3.)).g;
    float r=texture(atlas,vec3(u*vec2(.124,.038)+vec2(clockT*.018,clockT*.01),7.)).b;
    float v=-155.+1.94*sin(.19*u.y)+2.197*cos(.383*u.y)-u.x;
    float t=sin(v*2.69+clockT*2.173+.87*sin(u.y*2.367)+r*4.16);
    float s=sin(u.x*1.372-clockT*1.77+.82*sin(u.y*.912)+a*3.28);
    vec3 c=mix(vec3(.28,.797,.796),vec3(.104,.366,.594),smoothstep(0.,24.,v+a*3.));
    c+=.26*(a-.547)+.088*smoothstep(.57,.74,s);
    float wet=smoothstep(-6.,-2.8,v+.585*t)*(1.-smoothstep(.7,6.,v));
    c=mix(c,vec3(.942,.999,.94),.9*smoothstep(.638,.894,t)*wet+.82*smoothstep(.911,.97,s)*smoothstep(.638,.86,r+.136*a));
    c=seaHaze(breakers(onWaves(c,a,s,v,t,r),a,r,t),smoothstep(fogRange.x+4.,fogRange.y,distance(cameraPosition,wp)));
    gl_FragColor=vec4(c,mix(.616,.961,smoothstep(-4.,1.,v+.641*t)));
   }`
 }))
 m.position.set(-365,-.473,-21);m.renderOrder=3;w.root.add(m)
 for(let [x,z,a,s] of [[-176,-6,-.382,1.739],[-184,-45,.529,1.05],[-204,-34,-.98,1.421]]){
  let boat=new Pen()
  vessel(boat,z===-45?53:55)
  mobile(w,boat,x,-.432,z,a,(m,t)=>{
   if(w.atSea){m.visible=false;return}
   m.position.y=-.494+.163*sin(1.433*t+x)
   m.position.z=z+sin(t*.057)*6.617
   m.rotation.z=.068*sin(t*1.104);m.rotation.x=.092*sin(t*.886+x)
  },s)
 }
 terns(w,[
  [-156.58,14.53,-23,17.64,15.118,6.37,3],
  [-183.12,16.38,24.31,21.182,19.754,-7.04,4,.814],
  [-238.571,8.731,31.02,11.411,17.131,6.571,2,1.46]
 ],w.r)
}
function suspended(w,x,z,h,s,i){
 const p=sanctuary(i)
 const m=mobile(w,p,x,h,z,1.24,(m,t)=>{m.position.y=h+.424*sin(.686*t+x);m.rotation.y=1.24+.096*cos(t*.241)},s,'solid',139)
 spill(m,i,h,s)
}
function strand(w,x,z,s,i){
 const p=w.tile(x,z,'rock'),y=w.field(x,z),r=rng(5215+3*i)
 if(i%5===1){
  rock(p,x,y-.067,z,s*.486,0xdfcdc3,i)
  for(let k=0;k<4;k++){
   let a=r(-.541,.412),b=r(-.593,.551)
   rock(p,x+a,w.field(x+a,z+b),z+b,s*r(.065,.156),0xbbbeae,k)
  }
  return
 }
 p.at(x,y+.013,z,i*1.47,()=>{
  if(i%3===1){
   p.rings(0,0,0,[[-.072,.051],[-.009,.129],[.059,.106],[.064,0]],0xff773e,22,19)
   for(let n=0;n<5;n++)p.at(0,.013,0,n*TAU/5,()=>{
    p.tube([[0,0,.025,.043,.094],[0,.007,.139,.037,.062],[.013,.009,.223,.026,.043],[.044,-.03,.312,.007]],0xfc7744,0,7,1,1,[0,1,0])
    for(let k=1;k<4;k++)p.sphere(.009*k,.06-k*.009,.064*k,.012,.014,.011,0xffd76b,0,6,3)
   })
  }else{
   p.rings(.0,.0,.0,[[-.066,.086,.081],[-.011,.154,.187],[.017,.144,.137,0,-.023],[.062,.103,.098,.0,-.043],[.087,0]],i%3===2?0xf8e0be:0xe69c80,3,32,1,1,0,
     ([X,Y,Z],a)=>[X,Y+.014*cos(a*14),Z+.012*cos(a*14)])
   p.cyl(-.061,-.005,.198,.046,.039,0xffd9b2,22,7)
  }
 },s)
 w.shade(x,z,.298*s,.319)
}
function cape(w){
 surf(w)
 for(let j=0;j<4;j++){
  const x=-112.378-6.213*j,z=-9.343-1.949*j
  if(j!==1)vaultArch(w,x,z,1.258,4.024+j*.284,4.964+j*.438,ivory,j===2?-1:0,true)
  for(let f of both){
   let [a,b]=pt(x,z,1.258,f*5.687,2.34)
   if(j===0&&f<0)continue
   blaze(w,a,b,0xffc055,1.167,.823)
   if(j%2===1)banner(w,a+1,b+1.431,1.242,53,.837)
  }
 }
 for(let f of both){
  let [x,z]=pt(-137,-18,1.25,f*7.216,-1.991)
  const p=w.tile(x,z),y=w.field(x,z)
  p.at(x,y,z,1.25,()=>{
   obelisk(p,0,0,0,1.061,7.644,ivory)
   p.hoop(0,9.311,0,1.691,.161,gold,20,33)
   p.rings(0,9.311,0,[[-1.421,0],[-.048,.723],[.156,.719],[1.777,0]],0xffcb47,21,7)
   for(let d of both)wing(p,0,8.955,-.16,2.221,d)
   p.card(0,.83,1.115,2.36,4.786,0,0xfffad9,53,-.02)
  })
  w.obstacle(x,z,1.496,9.916);w.shade(x,z,3.363,.589)
 }
 for(let j=0;j<153;j++){
  let x=w.r(-154.41,-117.38),z=w.r(-34.575,1.927)
  let d=hypot(x+137,z+18)
  if(d<4.27||abs((z+18)*.971-(x+137)*.311)<2.837)continue
  if(w.r()<.72){
   const size=w.r(.776,1.611)
   if(x-shore(z)>10.73)flowers(w,x,z,size,j%5===2?12:14,0xffedcd)
   else{
    for(let n=0;n<9;n++)w.r()
    strand(w,x,z,size*.766,j)
   }
  }
  else rock(w.tile(x,z),x,w.field(x,z),z,w.r(.311,.82),0xdfcdc3,j)
 }
 for(let [x,z,h,s] of [[-154,-8,15.63,1.164],[-169,-34,8.494,1.533],[-188,-64,16.466,2.956],[-191,-1,21.106,1.713],[-158,-43,21.316,.716],[-147,13,12.313,1.31]])suspended(w,x,z,h,s,[-154,-169,-188,-191,-158,-147].indexOf(x))
 spine(w,[[-151.535,4.591,3.851,9.233],[-147.542,-48.848,4.361,10.519],[-132.743,-42.346,3.745,8.484]])
}
clear([-128.776,-14.794,18.158,7.115],[-139,-18,5.223,9.226])


// Grain mill above the western footpath. Rotor spins around its own inclined axle.
function windmill(w,x,z,a){
 const p=w.tile(x,z),y=w.field(x,z),cloth=0xfeeed1,blue=0x436daa
 p.at(x,y,z,a,()=>{
  p.rings(0,0,0,[[-1.279,3.504],[.313,3.504],[.661,3.19],[3.627,2.965],[4.017,3.244]],0xc6b0a4,4,18,6.291,2)
  p.rings(0,0,0,[[3.959,2.791],[9.121,2.031]],ivory,3,18,7,2.4)
  for(let [h,r] of [[.567,3.237],[3.747,3.126],[4.219,2.9],[6.609,2.541],[8.821,2.188]]){
   p.cyl(0,h,0,r,.232,wood,1,23,r,8,.233)
  }
  for(let j=0;j<12;j++)p.at(0,0,0,TAU*j/12,()=>{
   p.beam([0,3.719,2.866],[0,8.958,2.089],.249,.314,oak)
   p.beam([0,2.491,2.734],[0,3.898,3.672],.196,.237,wood)
   p.box(0,3.953,3.283,1.982,.209,1.06,pine,1)
   p.box(.761,4.597,3.614,.126,1.281,.126,oak,1)
   p.box(-.761,4.597,3.614,.126,1.281,.126,oak,1)
   for(let h of [4.29,5.121])p.box(0,h,3.641,2.027,.102,.125,oak,1)
   if(j%2===1){
    p.matrix(0,5.22,2.619,-.148,0,0,1,()=>{
     p.card(0,-.768,.082,1.001,1.962,0,rag,17)
     p.box(0,.047,0,.978,1.65,.112,0x4c3329,1)
    })
   }
   if(j%3===1){
    p.card(0,1.166,3.153,1.067,1.462,0,trim,17,-.07)
    p.box(0,1.084,3.137,1.211,.169,.343,wood,1)
   }
   p.box(0,9.023,2.476,1.607,.211,.917,wood,1)
  })
  p.card(0,-.099,3.269,2.133,3.231,0,rag,18,-.034)
  for(let f of both){
   p.box(f*1.094,1.348,3.061,.212,3.561,.414,oak,1)
   lantern(p,f*1.394,2.046,2.894,.789)
  }
  p.rings(0,0,0,[[8.959,2.277],[9.103,3.113],[9.391,2.668],[10.715,1.553],[11.788,.738],[12.923,0]],0x9c5353,2,23,5,2.6)
  p.rings(0,0,0,[[11.952,.67],[12.234,.644],[13.171,.103],[13.922,.065]],gold,20,12)
  p.sphere(0,13.211,0,.217,.203,.218,gold,20,12,7)
  p.box(0,8.376,2.261,1.476,1.068,1.247,wood,1)
  p.rod([0,8.342,1.982],[0,8.848,4.814],.33,oak,1,14)
  for(let k=0;k<3;k++)p.rod([0,8.66+.051*k,3.815+.229*k],[0,8.691+.051*k,3.964+.229*k],.376,iron,20,13)
  p.box(0,1.473,-3.004,.849,4.312,.641,granite,4)
 })
 let q=w.tile(x,z,'sprig')
 q.at(x,y,z,a,()=>{
  q.face([0,13.184,0],[2.669,13.033,.248],[3.098,13.413,.093],[0,13.994,0],red,52,1,1,0xf28443,2.3)
 })
 w.obstacle(x,z,3.248,12.321);w.shade(x,z,6.72,.762)
 const r=new Pen()
 r.rod([0,0,-.236],[0,0,.413],.727,oak,1,14)
 for(let j=0;j<4;j++)r.matrix(0,0,0,0,0,j*HALF,1,()=>{
  r.box(0,3.604,0,.177,6.968,.204,oak,1,.271,3)
  r.box(1.464,4.463,-.036,.096,5.179,.112,oak,1,.126,2)
  for(let k=0;k<8;k++)r.box(.681,1.971+.715*k,-.083,2.117,.098,.151,wood,1)
  r.grid(9,14,(u,v)=>{
   let px=-.324+u*1.819+.038*cos(v*43),py=1.944+5.051*v
   let pz=(.429-.217*v)*sin(PI*u)+.047*sin(v*43.97)*sin(PI*u)
   r.v(px,py,pz,u,v,52,tint(cloth,1.066-.179*u+.081*cos(v*44)))
  })
  for(let [h,d] of [[2.249,.291],[6.143,.093],[6.549,.579]])r.grid(9,1,(u,v)=>{
   r.v(-.32+u*1.809,h+v*d,.025+(.429-.217*(h+v*d-1.943)/5.051)*sin(PI*u)+.047*sin((h+v*d-1.944)*8.707)*sin(PI*u),u,v,52,blue)
  })
  r.beam([0,.286,.021],[1.461,2.11,-.111],.094,.117,pine)
  r.rod([0,.671,.14],[0,.979,.14],.17,iron,20,8)
 })
 r.rod([0,0,.388],[0,0,.587],.436,gold,20,12)
 r.rod([0,0,.586],[0,0,.737],.269,iron,20,10)
 let [u,v]=pt(x,z,a,0,4.723)
 mobile(w,r,u,y+8.812,v,a,(m,t)=>{m.rotation.x=-.171;m.rotation.z=.492-t*.366},.928)
 emit(w,x+3.83,y+2.19,z+1.22)
}
function winnow(w){
 windmill(w,-73.863,82.936,1.266)
 goods(w,-70.914,86.044,.996,true)
 for(let [x,z,X,Z,n] of [[-68.92,87.736,-75.181,89.2,4],[-75.2,89.2,-80.741,85.619,4],[-78.412,78.042,-71.266,76.887,6],[-71.266,76.887,-66.748,75.031,3]])rail(w,x,z,X,Z,n,0)
 lamp(w,-68.91,87.731,1.946,1.113)
 for(let i=0;i<116;i++){
  let x=w.r(-80.747,-58.96),z=w.r(72.37,94.51)
  if(hypot(x+73.863,z-82.936)<3.983||hypot(x+65,z-84)<5.26||abs(z-83.556)<2.208)continue
  let p=w.tile(x,z,'sprig'),y=w.field(x,z)
  if(i%3===1)flowers(w,x,z,1.202,14,0xffd4a3)
  else if(i%3===0)flowers(w,x,z,1.261,13,0xf7c463)
  else for(let k=0;k<8;k++){
   let h=w.r(.339,.834),dx=w.r(-.369,.364),dz=w.r(-.369,.364)
   p.wind=.971
   p.rod([x+dx,y-.022,z+dz],[x+dx*1.2,y+h,z+dz],.014,0xceb450,0,4,.011)
   p.rod([x+dx*1.18,y+h-.14,z+dz],[x+dx*1.328,y+h+.097,z+dz],.047,0xffce5a,0,5,.012)
   p.wind=0
  }
 }
}
clear([-73.863,82.936,9.812,8.77],[-62.97,84,7.136,8.763])


// The millrace drives timber from the grove to the ferry.
function lumber(w,x,z,a=.42,n=3){
 const p=w.tile(x,z),y=w.field(x,z),c=0xeeac63
 p.at(x,y,z,a,()=>{
  for(let j=0;j<n;j++)for(let i=j;i<n;i++){
   const u=(i-j*.5-(n-1)*.5)*.644,v=.25+.565*j,d=w.r(-.279,.279)
   p.rod([u,v,-1.743+d],[u,v,1.764+d],.331,oak,8,12,.321)
   for(let f of both){
    let t=(f===1?1.757:-1.74)+d
    p.rod([u,v,t],[u,v,t+f*.021],.279,c,1,10)
    p.hoop(u,v,t+f*.028,.17,.009,0xac6338,1,12)
    p.hoop(u+.012,v+.019,t+f*.028,.084,.009,0xac6338,1,12)
   }
  }
  for(let k of [-1.147,1.02]){
   p.tube([[-n*.331,.076,k],[-n*.326,.322,k],[-.213,n*.571-.031,k],[0,n*.575+.041,k],[.246,n*.568-.031,k],[n*.327,.311,k],[n*.323,.061,k]].map(v=>[...v,.04]),rope,23,7)
   for(let f of both)p.box(n*.358*f,.366,k,.127,1.091,.116,pine,1)
  }
 })
 w.rect(x,z,n*.698,3.465,a,n*.548)
 w.shade(x,z,2.579)
}
function saw(p){
 const col=0xafb3bf
 p.rod([0,0,-.042],[0,0,.039],1.37,col,20,31)
 p.hoop(0,0,.036,1.352,.037,iron,20,37)
 for(let j=0;j<28;j++)p.matrix(0,0,0,0,0,j*TAU/28,1,()=>{
  p.face([-.177,1.328,0],[.188,1.349,0],[.108,1.618,0],null,col,20)
  p.face([.174,1.331,.006],[.211,1.417,.006],[.108,1.618,.004],null,ivory,20)
  if(!(j%4))p.rod([0,.946,.032],[0,.946,.046],.127,iron,20,8)
 })
 p.rod([0,0,-.179],[0,0,.176],.389,iron,20,14)
 p.rod([0,0,.17],[0,0,.268],.199,brass,20,8)
}
function mill(w){
 const x=-37.47,z=60.157,p=w.tile(x,z)
 const wq=new Pen()
 for(let f of both){
  let q=.634*f
  for(let [r,s,c] of [[2.434,.19,oak],[2.024,.113,pine],[2.564,.074,iron],[.615,.135,iron]])wq.hoop(0,0,q,r,s,c,1,28)
  for(let j=0;j<12;j++)wq.matrix(0,0,q,0,0,j*PI/6,1,()=>{
   wq.box(0,1.304,0,.17,2.39,.174,pine,1)
   wq.rod([0,2.451,.14*f],[0,2.451,.237*f],.09,brass,20,7)
   wq.box(0,.917,0,.191,.169,.192,iron,20)
  })
 }
 wq.rod([0,0,-1.042],[0,0,1.146],.445,wood,1,12)
 for(let j=0;j<24;j++)wq.matrix(0,0,0,0,0,j*PI/12,1,()=>{
  wq.box(0,2.57,0,.115,.703,1.267,pine,1)
  wq.box(0,2.92,0,.162,.1,1.418,wood,1)
 })
 mobile(w,wq,x,1.738,z,0,(m,t)=>{m.rotation.z=-.579*t})
 w.rect(x,z,5.229,1.438,0,4.856)
 w.splashes=[[x-1.91,-.418,z],[x+1.812,-.41,z]]
 p.at(x,0,z,0,()=>{
  p.rod([0,1.738,-1.56],[0,1.738,3.37],.263,iron,20,12)
  for(let f of both){
   p.box(f*3.221,-.317,5.447,.564,2.361,5.206,granite,4)
   p.box(0,-.241,5.464+2.344*f,6.821,2.328,.561,0x91756b,4,2.96,.97)
   p.box(0,2.536,5.464+2.344*f,6.369,3.411,.297,ivory,3,3.6,1.7)
   p.face([-3.19,4.125,5.464+2.344*f],[3.19,4.125,5.464+2.344*f],[0,6.613,5.464+2.344*f],null,rag,3)
   p.box(3.113*f,2.536,5.46,.244,3.411,4.87,ivory,3)
   p.box(0,1,5.502+f*2.576,7.246,.33,.469,wood,1,4,.311)
   p.box(0,4.097,5.502+f*2.556,7.264,.371,.464,oak,1,4,.381)
   for(let d of both){
    p.box(d*3.179,2.534,5.467+f*2.464,.392,3.214,.469,oak,1)
    p.box(d*1.406,2.534,5.467+f*2.471,.244,3.174,.269,oak,1)
    p.card(d*2.293,1.844,5.469+f*2.611,1.47,1.824,f>0?0:PI,rag,17)
    p.beam([d*3.793,3.777,5.467+f*3.039],[0,6.739,5.467+f*3.039],.267,.229,pine,1)
   }
   p.box(0,3.794,5.467+f*2.481,.317,5.542,.371,oak,1)
   p.card(0,4.387,5.467+f*2.729,1.339,1.338,f>0?0:PI,0xffebc4,28)
   for(let j=0;j<2;j++)p.card(f*3.289,1.308,4.389+j*2.154,1.391,2.455,f*HALF,rag,17)
   p.box(f*3.201,4.021,5.459,.382,.331,5.462,wood,1)
   p.face([3.969*f,3.642,2.407],[3.969*f,3.642,8.592],[0,6.831,8.592],[0,6.831,2.407],0x486f9c,2,2.417,2.767)
   for(let j=0;j<3;j++)p.box(3.27*f,.921,3.06+j*2.476,.312,.368,.371,iron,20)
   for(let q of [-1.294,1.594]){
    p.beam([f*1.192,-1.471,q],[0,1.94,q],.317,.331,wood,1)
    p.box(0,.045,q,1.864,.28,.33,pine,1)
    p.box(0,1.751,q,.942,.832,.423,wood,1)
   }
  }
  p.box(0,6.829,5.487,.381,.304,6.493,iron,20)
  p.card(0,-.123,8.092,2.68,3.228,PI,rag,18)
  p.box(-1.733,6.389,4.321,.886,3.391,.941,0xb58a72,4)
  p.box(-1.733,7.939,4.321,1.224,.373,1.245,granite,4)
  p.box(-1.733,8.138,4.321,.768,.073,.846,dusk,20)
 })
 w.fire.push([x-1.733,8.088,z+4.323,-1.65])
 w.rect(x,z+5.5,6.927,5.215,0,6.419);w.shade(x,z+5.5,6.371,.81)
 for(let q of [-1.294,1.594])w.rect(x,z+q,2.181,.329,0,1.986)
 const a=.837,X=-27.228,Z=69.8,y=w.field(X,Z)
 p.at(X,y,Z,a,()=>{
  for(let f of both){
   timber(p,[1.693*f,-.439,0],[1.661*f,3.271,0],.183)
   p.box(0,1.139,.322*f,4.038,.309,.423,oak,1,2,.576)
   p.box(f*1.672,.421,.101,.326,1.25,.97,wood,1)
   p.box(f*2.031,1.197,0,.1,.391,1.031,iron,20)
   bind(p,1.672*f,2.677,0,.218,4)
  }
  p.box(0,2.816,0,3.964,.321,.277,wood,1)
  sawAt(p)
  p.card(-1.423,1.698,.151,.935,.997,.047,0xfff3bf,54)
  lantern(p,1.671,2.296,.289,.793)
 })
 emit(w,X+1.173,y+2.44,Z-1.057)
 w.rect(X,Z,3.991,1.077,a,2.787);w.shade(X,Z,2.844)
 lumber(w,-23.731,71.966,1.758)
 lumber(w,-28.492,65.609,1.901,4)
 lumber(w,-36.042,77.541,.662,3)
 lumber(w,-42.356,66.406,1.191,4)
 lumber(w,-41.864,69.475,1.331,3)
 trailSign(w,2)
 goods(w,-34.268,78.714,.743)
 for(let [x,z] of [[-34.741,81.491],[-26.279,74.972],[-31.39,69.971],[-33.644,69.772],[-39.871,74.113]]){
  const y=w.field(x,z),p=w.tile(x,z),r=w.r(.341,.691)
  p.rings(x,y,z,[[-.289,r*1.173],[.211,r],[.561,r*.91],[.583,0]],oak,8,13)
  p.cyl(x,y+.563,z,r*.847,.031,pine,1,12)
  w.obstacle(x,z,r,.571);w.shade(x,z,r*1.919)
  for(let j=0;j<12;j++)p.at(x,y+.037,z,w.r(0,TAU),()=>p.box(0,0,r+w.r(.081,.774),.064,.044,w.r(.098,.311),pine,1))
 }
}
function sawAt(p){p.matrix(0,1.27,0,0,0,-.249,.839,()=>saw(p))}
clear([-37.476,64.55,7.121,5.559],[-26.417,69.895,4.312,3.872],[-36.57,76.828,3.34,2.918])


function cocoon(w,x,z,top,drop,s,eggs=0){
 const p=new Pen(),c=0xf5f3ff
 p.rod([0,-drop/s+.527,0],[0,.16,0],.018,c,0,5)
 p.at(0,-drop/s,0,0,()=>{
  p.rings(0,0,0,[[-.831,0],[-.794,.184],[-.61,.431],[-.271,.499],[.121,.427],[.461,.272],[.613,.112],[.741,0]],0xd2bbda,3,12)
  for(let j=0;j<11;j++){
   const t=j/11
   p.matrix(0,t*1.017-.66,0,j%2?.227:-.208,.372*j,.218*cos(j),1,()=>{
    const d=.449+.072*sin(5.637*t)-.109*t
    p.rings(0,0,0,[[-.059,d],[0,d+.018],[.083,d-.017]],tint(c,.786+.187*sin(j*1.721)),3,14)
   })
  }
  p.cyl(0,.624,0,.148,.186,c,3,11,.12)
  if(eggs){
   p.sphere(0,-.066,.314,.329,.218,.314,dusk,23)
   for(let i of both){
    for(let j=0;j<3;j++)p.sphere(i*(.072+j*.069),-.034-j*.044,.607-j*.031,.051-j*.01,.062-j*.01,.034,0xff185e,21,7,4)
    p.tube([[i*.147,-.13,.453,.064],[i*.169,-.268,.662,.046],[i*.121,-.37,.547,.002]],silver,20,6)
   }
  }
 })
 mobile(w,p,x,top,z,.871,(m,t)=>{m.rotation.z=.054*sin(2*t+x);m.rotation.x=.052*cos(t*1.793+z);m.rotation.y=.871+.306*sin(t*.631)},s,'solid',55)
}
const silver=0xd7d5e3
function poison(w,x,z,s=.793){
 let p=w.tile(x,z),y=w.field(x,z),blue=0x7c3999
 p.at(x,y,z,w.r(0,TAU),()=>{
  for(let j=0;j<4;j++){
   let d=j===0?0:w.r(.217,.808),a=TAU*j/3
   p.matrix(sin(a)*d,0,cos(a)*d,j===0?.069:.379,a,.171,j===0?1:w.r(.341,.828),()=>{
    p.rings(0,0,0,[[-.167,.164],[.176,.192],[.36,.089],[.644,.13]],0xabc3c8,3,8)
    p.rings(0,0,0,[[.553,.083],[.5,.48],[.507,.509],[.527,.517]],0xf68eee,21,10)
    p.rings(0,0,0,[[.493,.509],[.643,.454],[.789,.359],[.947,.12],[.952,0]],blue,3,12)
    for(let k=0;k<5;k++){
     let g=TAU*k/5
     p.sphere(.354*sin(g),.777,.354*cos(g),.064,.044,.062,k%2?0xff7daa:0xdaadeb,21,6,3)
    }
   })
  }
 },s)
 w.shade(x,z,s*1.317)
 emit(w,x,y+s*.388,z,0xe255e7,.66*s)
}
function silkwood(w){
 const x=-84,z=15,a=.891,at=(u,v)=>pt(x,z,a,u,v),h=w.field(x,z),c=0xd0dafe
 const p=w.tile(x,z)
 for(let f of both){
  // Old bent branches make a point of suspension on either side of the bridleway.
  for(let j=0;j<2;j++){
   const [X,Z]=at(f*(j?7.758:6.177),j?-.762:6.332)
   let y=w.field(X,Z)
   p.at(X,y,Z,a,()=>{
    const branch=0x70515c
    p.tube([[f*.135,-.771,0,1.159],[-f*.364,1.576,-.126,.739],[f*.144,3.357,-.513,.593],[-f*.268,4.444,-.537,.509],[-f*1.754,5.571,-.279,.369],[-f*3.184,5.65,.062,.223],[-f*4.726,6.507,.342,.01]],branch,8,12,2,3)
    p.tube([[-f*.257,4.211,-.311,.411],[.048,5.974,-.672,.329],[f*1.377,7.257,-.834,.177],[f*.939,8.381,-.423,0]],branch,8,11)
    p.tube([[0,3.414,-.346,.374],[f*1.697,4.034,-.697,.218],[f*2.996,4.181,.026,.115],[f*3.699,4.719,.392,0]],branch,8,11)
    for(let k=0;k<6;k++)p.at(0,0,0,k*1.047,()=>p.tube([[0,1.78,0,.433],[.04,.441,1.047,.31],[.372,.18,1.765,.178],[.381,-.124,2.427,0]],branch,8,9))
    p.card(-f*1.577,1.758,-.311,3.571,4.031,f*.337,c,43,.063)
    p.card(f*1.441,.347,-.046,3.791,3.71,-f*.266,c,43,-.064)
    p.card(-f*1.117,4.471,-.278,3.194,2.066,f*.192,c,43,.072)
    p.card(-f*1.157,4.127,-.147,1.157,1.619,.091,0x676285,16)
   })
   w.shade(X,Z,3.416,.761);w.obstacle(X,Z,.844,6.124)
   for(let k=0;k<2;k++){
    const [u,v]=pt(X,Z,a,-f*(1.763+k*1.513),.119)
    cocoon(w,u,v,y+5.67,k?1.539+j*.354:2.691-j*.53,k?.607:.983,j?0:k===1)
   }
   for(let k=0;k<3;k++){
    const [u,v]=pt(X,Z,a,w.r(-1.787,1.796),w.r(.378,2.181))
    poison(w,u,v,w.r(.453,.894))
   }
  }
  for(let j=0;j<4;j++){
   const [u,v]=at(f*w.r(2.971,4.282),w.r(.619,3.544))
   poison(w,u,v,w.r(.773,1.243))
  }
  let [u,v]=at(f*4.221,9.677)
  poison(w,u,v,1.412)
  ;[u,v]=at(f*4.678,12.289)
  p.card(u,w.field(u,v)-.107,v,3.372,3.449,.810+.297*f,c,43,-.264)
 }
 p.at(x,h,z,a,()=>{
  for(let f of both){
   p.card(f*4.228,2.237,-.636,3.807,4.016,-f*.042,0xc9dcef,43,-.036)
   p.card(f*2.098,4.181,-.462,3.76,2.471,-f*.077,0xdbd8ff,43,.067)
   p.tube([[f*6.198,5.83,5.637,.039],[f*4.571,3.74,3.44,.021],[f*4.351,3.561,2.076,.027],[f*4.287,5.69,-.746,.032]],c,3,5)
   p.card(f*4.438,.081,2.878,6.673,3.526,HALF+.174*f,0xbfb7e1,43,.193)
  }
 })
}
clear([-81.745,17.74,9.42,9.498],[-77.163,22.768,6.776,6.211])


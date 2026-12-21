import {PI,HALF,TAU,cos,sin,tint,mix,rng} from './math.js'
import {Pen} from './mesh.js'
import {duo,ink,teak,patina,oak,cream,gold,light,ivory,rope,xyz,paint,animate} from './seaboard.js'
import {vase,flowerpot} from './terrace.js'
import {lantern,barrel,crate} from './town.js'
const cobalt=0x244392,russet=0x9b2317,brass=0xa35a31
function shingle(w,x,z,a,id){
 const p=w.tile(x,z)
 const Y=4.286
 p.at(x,Y,z,a,()=>{
  p.box(0,3.036,0,.189,.952,.147,patina,20)
  p.rod([0,3.454,0],[0,3.454,1.918],.042,ink,20,8)
  p.rod([0,2.717,0],[0,3.454,.87],.034,patina,20,8)
  p.hoop(0,3.235,.612,.177,.022,gold,20,16)
  p.sphere(0,3.454,1.908,.072,.077,.082,gold,20)
  for(let s of duo)p.rod([0,3.454,1.225+.368*s],[0,3.241,1.225+.368*s],.018,gold,20,8)
 })
 const sign=new Pen(),[u,v]=xyz(x,z,a,0,1.225)
 sign.box(0,-.538,0,1.038,1.052,.124,ink,20)
 for(let s of duo){
  sign.box(s*.509,-.539,0,.039,1.113,.151,gold,20)
  sign.box(0,-.539+.518*s,0,1.113,.041,.157,gold,20)
  sign.at(0,-.539,.064*s,s===1?0:PI,()=>paint(sign,0,0,.002,.971,.969,id))
  sign.sphere(s*.438,-1.131,0,.042,.075,.047,gold,20,10,7)
 }
 animate(w,sign,u,Y+3.257,v,a+HALF,(m,t)=>{m.rotation.x=.098*sin(t*1.857+z)+.039*cos(t*3.911+x)},1,'solid',68)
}
function awning(w,x,z,a,W,D,style){
 const p=w.tile(x,z),q=w.tile(x,z,'sprig'),H=4.286,jagged=style!==1,N=style===0?8:6
 p.at(x,H,z,a,()=>{
  for(let s of duo){
   const k=s*(W*.5-.074)
   p.rod([k,1.495,.031],[k,2.47,D],.045,ink,20,8)
   p.rod([k,3.308,.088],[k,2.467,D],.044,oak,1,8)
   p.sphere(k,2.476,D+.048,.061,.062,.066,gold,20,8,6)
  }
  p.rod([-W*.5,2.464,D],[W*.5,2.464,D],.045,ink,20,8)
 })
 q.at(x,H,z,a,()=>{
  function cloth(u,v,tail=false){
   const h=.056*cos(TAU*N*u)-.148*sin(PI*u)
   const d=tail?1:v,scallop=.795+.205*sin(PI*((u*N)%1))
   const x=(u-.5)*W
   const y=mix(3.382,2.549,d)-.132*sin(d*PI)+h*d-(tail?v*(jagged?.367*scallop:.329):0)
   const z=mix(.01,D,d)+(tail?.061+.049*sin(v*PI+3*u):0)
   return [x,y,z]
  }
  for(let tail of [false,true]){
   for(let j=0;j<N;j++){
    const c=style===0?ivory:style===1?j%2?0x28578e:0x9de0d0:j%2?0x3aa497:ivory
    q.grid(6,tail?4:9,(s,v,k,b)=>{
     let u=(j+s)/N
     let clothColor=tail&&b===4?gold:tint(c,.948+.039*cos(67*u)+.051*sin(v*8.49+u*12))
     q.v(...cloth(u,v,tail),u*2,tail?v*.29:1-v,style===0?89:52,clothColor,tail?.23*v:0)
    })
   }
  }
 })
}
// Keep the counter clear where the potter stands. Each ceramic shares
// the local glaze, with alternating bands and an unglazed clay foot.
function jar(p,x,y,z,size,style=0){
 p.at(x,y,z,style*.74,()=>{
  const body=style===2?0xc46e38:ivory
  const trim=[cobalt,0x288f97,russet,cobalt][style]
  p.rings(0,0,0,[[0,.181],[.055,.193],[.133,.208],[.236,.308],[.41,.316],[.527,.258],[.634,.108],[.747,.112],[.785,.14],[.837,.138],[.841,.114],[.782,.102]],body,3,18)
  p.cyl(0,.809,0,.104,.018,ink,20,11)
  p.rings(0,0,0,[[.229,.31],[.414,.32],[.506,.277]],style===1?0xaddeda:ivory,86,21,3,.63)
  for(let [h,r] of [[.059,.2],[.231,.314],[.498,.285],[.646,.126],[.797,.147]])p.cyl(0,h,0,r,.032,trim,23,17)
  if(style%2===0)for(let f of duo)p.hoop(.254*f,.554,0,.145,.031,trim,23,13)
 },size)
}
function table(p,W,D,h,dress=86){
 p.box(0,h-.236,0,W-.072,.391,D-.066,teak,1,2,1)
 p.box(0,h-.046,0,W,.092,D,oak,1,3,.6)
 for(let f of duo){
  p.box(0,h-.111,D*f*.5,W+.047,.043,.059,gold,20)
  p.box(0,h-.433,D*f*.5,W,.061,.048,oak,1)
  for(let k of duo){
   const x=f*(W*.5-.078),z=k*(D*.5-.082)
   p.box(x,h*.5-.21,z,.109,h+.347,.116,oak,1)
   p.box(x,h-.491,z,.158,.094,.158,brass,20)
  }
 }
 paint(p,0,h-.269,D*.5,W-.16,.249,dress)
}
function ewers(p){
 table(p,2.94,.882,.732)
 for(let j=0;j<5;j++){
  const x=-1.073+.535*j
  jar(p,x,.732,.171,[.531,.734,.637,.883,.559][j],j%4)
 }
 for(let j=0;j<4;j++)jar(p,-.973+j*.646,.732,-.201,.991-.174*(j%2),(j+1)%4)
 p.box(0,.191,0,2.82,.083,.831,teak,1)
}
function fish(p,x,y,z,s,c,tilt=0){
 p.matrix(x,y,z,0,.019,tilt,s,()=>{
  // Painted lateral line followed by paired fins and a forked tail.
  p.grid(10,11,(u,v,k,j)=>{
   const a=u*TAU,r=.129*sin(v*PI)**.673+.014,ridge=cos(a)
   const col=ridge>.4?0xffebbc:ridge<-.3?c:0x82b8c7
   p.v(.932*(v-.5),.66*r*sin(a),r*ridge,u,v,20,tint(col,.873+.159*(j%2)))
  })
  for(let f of duo){
   p.face([-.321,0,.003],[-.611,.003,f*.167],[-.556,.014,0],null,c,23)
   p.face([-.084,0,.077*f],[.066,0,.119*f],[.219,-.032,.208*f],null,c,23)
  }
  p.sphere(.314,.073,0,.034,.021,.031,gold,20,8,5)
  p.sphere(.315,.094,0,.022,.009,.021,ink,20,7,4)
 })
}

function landing(p){
 table(p,2.673,.877,.68,89)
 const rand=rng(663)
 p.matrix(0,.879,0,.321,0,0,1,()=>{
  p.box(0,0,0,2.641,.057,.796,0xc7a881,1)
  for(let f of duo){
   p.box(1.289*f,.061,0,.043,.212,.852,oak,1)
   p.box(0,.061,f*.398,2.628,.187,.051,oak,1)
   for(let j=-2;j<=2;j++)p.sphere(j*.501,.063,.43*f,.017,.017,.017,gold,20,6,4)
   for(let j=0;j<3;j++){
    const x=(.617-.041*j)*f,y=.16+.079*(j===2),z=-.24+j*.256
    p.at(x,y,z,rand(-.084,.169)+(j===1?PI:0),()=>fish(p,0,0,0,rand(.8,1.042),j%2?0xca4a27:0x234782))
   }
  }
  for(let j=0;j<31;j++)p.sphere(rand(-1.139,1.171),rand(.047,.071),rand(-.36,.347),.083,.042,.073,0xcefbff,3,6,4)
 })
 for(let f of duo){
  p.rod([f*1.19,.489,-.343],[f*1.19,2.251,-.343],.038,teak,1,8)
  p.cyl(f*1.19,2.141,-.343,.046,.164,gold,20,8)
 }
 p.rod([-1.319,2.126,-.343],[1.319,2.126,-.343],.036,teak,1,8)
 for(let i=0;i<5;i++){
  const x=-.91+i*.489
  p.rod([x,2.155,-.341],[x,2.012,-.341],.013,rope,23,5)
  p.matrix(x,1.724,-.342,HALF,.074*sin(i),-1.551+.116*i,.524+.015*i,()=>fish(p,0,0,0,1,i%2?0x46708d:0xa84332))
 }
}
function citrus(p){
 const rand=rng(231)
 table(p,2.391,.932,.594)
 for(let f of duo){
  const x=f*.576
  p.rings(x,.593,0,[[0,.261],[.067,.349],[.24,.417],[.247,.389],[.027,.301]],0xf6c179,1,16)
  p.cyl(x,.754,0,.371,.039,oak,1,15)
  for(let i=0;i<18;i++){
   const r=i<11?.298:i>16?.037:.143,a=i*2.39631,z=r*cos(a),xx=x+r*sin(a)
   p.sphere(xx,.879+(i<11?0:i>16?.189:.094)+rand(-.03,.04),z,.099,.11,.098,i%4===3?0xffab26:f>0?0xfa6905:0xffd125,3,8,6)
   p.sphere(xx-.04,.973+(i<11?0:.086),z,.072,.014,.037,0x54711a,0,6,4)
  }
  p.rings(x,.8,0,[[-.015,.421],[.033,.423]],gold,20,17)
 }
}
function charts(p){
 table(p,2.437,1.019,.789)
 // A rolled chart, sun compass, brass lamp and tubes of tracing paper.
 p.matrix(-.133,.816,.002,-HALF,.18,0,1,()=>{
  p.box(0,0,0,1.172,.752,.027,cream,23)
  paint(p,0,0,.016,.662,.656,95,0xffe3a3)
  for(let f of duo)p.cyl(.561*f,0,.049,.049,.769,cream,23,12)
 })
 lantern(p,.864,1.074,-.062,.821)
 for(let j=0;j<5;j++){
  p.matrix(-.919,.841+(j>2?.091:0),.22,0,j*.072,0,.79,()=>{
   p.rod([-.092-j*.061,0,-.568],[-.092-j*.061,0,.162],.063,ivory,23,11)
   p.rod([-.092-j*.061,0,-.29],[-.092-j*.061,0,-.218],.068,russet,23,11)
  })
 }
}
// Work around the direction of travel. Neither the tables nor the
// free-standing lanterns narrow the through route to the central pier.
export function bazaar(w){
 shingle(w,-130.618,21.412,0,94)
 shingle(w,-132.047,30.994,PI,93)
 shingle(w,-118.431,30.814,PI,95)
 shingle(w,-137.478,21.272,0,87)
 awning(w,-126.874,21.311,0,5.321,1.818,1)
 awning(w,-135.284,31.116,PI,4.961,1.894,0)
 awning(w,-121.117,30.85,PI,3.197,1.776,2)
 awning(w,-124.891,30.788,PI,3.438,1.847,0)
 for(let [x,z,a,W,h,fn] of [
  [-125.583,22.737,-.049,2.961,1.419,ewers],
  [-135.715,29.623,PI-.043,2.665,2.178,landing],
  [-119.521,29.743,PI+.139,2.441,1.037,charts],
  [-125.173,29.441,PI-.124,2.398,1.202,citrus]
 ]){
  const p=w.tile(x,z),y=w.field(x,z)
  p.at(x,y,z,a,()=>fn(p))
  w.rect(x,z,W,1.14,a,h);w.shade(x,z,W*.554,.83)
  if(fn===charts)w.lamps.push([x-.812,y+1.064,z+.15,light,.916])
 }
 for(let [x,z,f] of [[-129.777,22.433,1],[-134.113,22.104,1],[-127.473,29.713,-1],[-122.827,29.935,-1]]){
  const p=w.tile(x,z),y=w.field(x,z)
  p.at(x,y,z,f===1?-.214:PI-.11,()=>{
   if(x< -133){barrel(p,.261,0,.053,1.063);crate(p,-.414,0,0,.617);vase(p,-.426,.613,0,.561)}
   else if(x< -129){jar(p,0,0,0,1.521,0);jar(p,-.692,0,.29,.944,1);vase(p,.391,0,.443,.767,true)}
   else{flowerpot(p,.215,0,.012,1.188,97);flowerpot(p,-.322,0,.199,.724,96)}
  })
  w.rect(x,z,1.314,1.16,0,1.026);w.shade(x,z,1.266)
 }
 for(let [x,z] of [[-117.487,22.167],[-132.15,22.021],[-129.912,29.864],[-117.549,30.041]]){
  const p=w.tile(x,z),y=w.field(x,z)
  vase(p,x,y,z,1.329,true)
  p.cyl(x,y+1.422,z,.057,1.268,oak,1,7,.043)
  for(let a of [0,1.24,2.26])p.card(x,y+1.274,z,2.013,2.076,a,ivory,97,-.092)
  w.obstacle(x,z,.39,2.302);w.shade(x,z,1.261)
 }
}


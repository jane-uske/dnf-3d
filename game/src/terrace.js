import {PI,HALF,sin,cos,rng} from './math.js'
import {duo,ivory,marble,shade,gold,copper,patina,ink,light,xyz,paint,pillar,arcade,spire,dome,balustrade,disc} from './seaboard.js'
import {lamp,lantern,flagline} from './town.js'
const alabaster=0xffedd5,celadon=0xb2dfda,blue=0x2c6084
// Arched glass with a real recessed frame, shutters and an outward projecting sill.
function sash(p,x,y,z,w,h,metal=false,open=false,lit=true){
 const R=w*.5,top=y+h-.781*R,glass=lit?92:90
 p.at(x,top,z,0,()=>{
  const b=top-y
  p.face([-R,-b,0],[R,-b,0],[R,0,0],[-R,0,0],lit?0xffd5bb:0xb4cadf,glass,1,.763,ivory)
  p.grid(13,1,(s,t)=>{
   const a=s*PI
   p.v(t*R*cos(a),t*R*.78*sin(a),0,.5+t*.5*cos(a),.763+.237*t*sin(a),glass,ivory)
  })
  const edge=metal?patina:marble
  arcade(p,0,0,0,R,R*.78,.144,.127,11,false)
  for(let f of duo){
   p.box(f*(R+.055),-b*.5,.006,.129,b,.145,edge,3)
   p.box(f*R,-b*.5,.031,.029,b,.088,blue,20)
   if(open){
    const ww=.391*w
    p.at(f*(R+.071),-b*.514,.094,f*.32,()=>{
     p.box(f*ww*.5,0,0,ww,b,.057,0x408697,1)
     for(let k of duo)p.box(f*ww*.5,k*b*.35,.041,ww,.081,.055,blue,1)
    })
   }
  }
  if(lit){
   p.box(0,-b*.426,.021,.037,b+.16,.057,patina,20)
   p.box(0,-.043,.027,w,.05,.072,patina,20)
  }
  p.box(0,-b-.063,0,w+.419,.132,.416,ivory,83)
  p.box(0,-b-.142,0,w+.318,.048,.311,gold,20)
  p.box(0,R*.767+.054,.027,.165,.195,.181,copper,20)
 })
}
function portal(p,w=1.657,h=2.378){
 const r=w/2
 p.box(0,h*.48,.046,w+.46,h*.99,.176,shade,83)
 paint(p,0,h*.5,.153,w,h,91)
 for(let f of duo){
  pillar(p,f*(r+.237),0,.198,h,.133,marble,false)
  p.hoop(f*.149,h*.477,.194,.081,.018,gold,20,11)
 }
 p.box(0,h+.069,.094,w+.89,.146,.423,marble,83)
 p.box(0,h+.156,.125,w+.907,.061,.482,gold,20)
 p.grid(18,1,(s,t)=>{
  const a=s*PI
  p.v(t*r*cos(a),h+.218+t*r*.857*sin(a),.142,.5+t*.5*cos(a),.45+t*.5*sin(a),90,ivory)
 })
 arcade(p,0,h+.21,.116,r,.857*r,.313,.18)
 p.box(0,.062,.235,w+.791,.147,.717,marble,83)
}
function lintel(p,x,h,z,w,s=.911){
 p.box(x,h-.163*s,z,w-.11,.243*s,.176,ivory,86,Math.max(1,Math.round(w/2)),.25)
 p.box(x,h,z+.037,w+.287,.123*s,.312,ivory,3)
 p.box(x,h+.091*s,z+.082,w+.329,.078*s,.355,gold,20)
}
export function vase(p,x,y,z,S=.9,terracotta=false){
 const c=terracotta?0xe48953:ivory
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[0,.187],[.085,.222],[.17,.192],[.46,.38],[.664,.304],[.738,.247],[.75,.275],[.811,.275],[.814,.225],[.755,.207]],c,3,12)
  p.cyl(0,.778,0,.213,.045,ink,1,10)
  p.rings(0,0,0,[[.347,.315],[.461,.387],[.554,.356]],0xfff7da,86,14,2,.25)
  p.cyl(0,.775,0,.281,.058,gold,20,12)
  for(let f of duo)p.hoop(.291*f,.582,0,.137,.032,terracotta?c:blue,20,11)
 },S)
}
export function flowerpot(p,x,y,z,s,id=98){
 vase(p,x,y,z,s,id===96)
 for(let a of [.234,1.739,-.518]){
  p.card(x,y+s*.436,z,s*.893,s*1.038,a,ivory,id,.233)
 }
}
function balcony(p,x,y,z,w,r){
 p.box(x,y,z+.25,w,.153,.94,alabaster,83,w*.36,.49)
 p.box(x,y-.07,z+.342,w+.069,.048,.919,copper,20)
 for(let f of duo){
  p.beam([x+w*f*.355,y-.488,z+.018],[x+w*f*.355,y,z+.596],.134,.16,marble,3)
  p.box(x+w*f*.476,y+.334,z+.324,.117,.734,.689,alabaster,3)
 }
 balustrade(p,x,y+.053,z+.666,w,.61,.139)
 for(let i=0;i<4;i++){
  let a=(i/3-.5)*w*.72
  p.card(x+a,y-r(.327,.82),z+.879,1.672,r(1.682,2.11),r(-.16,.16),0xfff3f5,i%3?96:99,-.081)
 }
}
function portico(w,x,z,a,W,D,H,theme=0){
 const p=w.tile(x,z),y=4.286,rand=rng(42154+theme*16)
 p.at(x,y,z,a,()=>{
  const f=D*.5,e=W*.5
  const plaster=[0xfff1d9,0xffe3be,0xfff6e6,celadon,0xffe5d0,0xfff5e7][theme]
  p.box(0,H*.5-1.623,0,W,H+3.246,D,plaster,83,W*.387,H*.37)
  p.box(0,.276,0,W+.16,.667,D+.106,0xc6ada1,83,W*.287,.37)
  p.box(0,H+.021,0,W+.461,.318,D+.421,ivory,3)
  p.box(0,H+.178,0,W+.441,.071,D+.476,patina,20)
  p.box(0,H+.246,0,W+.323,.097,D+.335,gold,20)
  for(let s of duo){
   for(let k of duo){
    p.box((e-.091)*s,H*.482,(f-.106)*k,.421,H+.267,.422,ivory,3)
    for(let j of [3.519,H-.28]){
     p.box((e-.091)*s,j,(f-.106)*k,.556,.199,.54,gold,20)
    }
   }
   p.at(s*e,0,0,s*HALF,()=>{
    if(x< -133&&a*s>=0){
     p.box(0,-1.263,.06,D+.128,1.974,.281,shade,83,2.46,.641)
     p.box(0,-.643,.134,D+.318,.238,.339,ivory,3)
    }
    for(let j=0;j<2;j++){
     sash(p,-.995,1.222+j*3.498,.016,.976,1.432,true,false,false)
     sash(p,.98,1.222+j*3.498,.016,.976,1.432,true)
    }
    lintel(p,0,3.597,.016,D)
    if(s===1)balcony(p,0,4.396,.032,4.041,rand)
   })
  }
  p.at(0,0,f,0,()=>{
   p.box(0,-.524,.152,2.243,1.042,.589,shade,83)
   if(x< -133){
    for(let k=0;k<3;k++)p.box(0,-.152-.194*k,.416+k*.202,2.24+.21*k,.284,.398,ivory,83)
   }
   lintel(p,0,3.72,.037,W)
   portal(p,1.421,2.32)
   for(let s of duo){
    let dx=e*.662*s
    sash(p,dx,.978,.031,1.177,1.696,false,false,theme%2===1)
    p.card(dx,.252,.277,1.419,1.456,.042,0xf9f8d2,98,-.048)
    if(theme!==2||s<0)sash(p,dx,4.532,.027,1.206,1.811,false,true)
    if(theme===2&&s>0)paint(p,dx,5.261,.029,1.689,2.367,87)
   }
   sash(p,0,4.434,.028,1.188,1.967,true,false,false)
   if(theme%3!==2)balcony(p,0,4.344,.131,3.764,rand)
   lintel(p,0,H-.427,.011,W)
   for(let i=0;i<4;i++)p.card(-e+.447+i*.635,H-1.976-.8*rand(),.28,2.313,2.723,-.17,ivory,i%3?99:96,-.081)
  })
  if(theme===0||theme===3||theme===5){
   p.cyl(0,H+.384,0,W*.381,.488,marble,83,24)
   dome(p,0,H+.608,0,W*.412,theme===3?2.67:2.073,true,theme===3?0xb6f5eb:ivory)
   for(let s of duo)spire(p,e*.837*s,H+.383,f*.739,.55,1.436,false)
  }else{
   balustrade(p,0,H+.318,D*.5,W,.873,.201,false)
   p.box(-.771,H+.843,-.546,W*.611,1.381,D*.764,plaster,83)
   p.box(-.771,H+1.592,-.546,W*.611+.321,.165,D*.764+.151,marble,3)
   spire(p,-.771,H+1.638,-.546,1.941,theme===1?4.61:3.092)
   for(let f of duo)flowerpot(p,f*e*.756,H+.323,D*.5-.422,1.168,96)
  }
 })
 w.rect(x,z,W+.216,D+.533,a,H+3.46)
 w.shade(x,z,W*.863,.65)
}
export function cityscape(w){
 for(let [x,z,a,W,D,H,t] of [
  [-119.82,18.363,0,6.784,5.844,7.531,1],[-127.255,18.092,0,7.281,6.451,7.043,0],
  [-134.963,18.239,0,6.697,5.924,7.293,2],[-119.673,33.998,PI,6.486,6.126,7.03,4],
  [-127.124,34.122,PI,7.545,6.717,7.646,3],[-135.113,34.096,PI,7.373,6.022,7.152,5]
 ])portico(w,x,z,a,W,D,H,t)
 promenade(w)
 approach(w)
 strings(w)
}

function approach(w){
 const x=-115.78,z=26,p=w.tile(x,z),y=4.216
 p.at(x,y,z,HALF,()=>{
  for(let f of duo){
   p.box(f*4.197,1.011,0,1.295,6.293,1.141,marble,83,1,2)
   p.box(f*4.202,4.663,0,.944,3.819,.991,alabaster,83,1,2)
   for(let d of duo)pillar(p,f*3.641,-.386,.567*d,4.431,.228)
   for(let Y of [0,3.831,6.552]){
    p.box(f*4.197,Y-.103,0,1.417,.331,1.454,ivory,86,2,.25)
    p.box(f*4.197,Y+.098,0,1.514,.099,1.536,gold,20)
   }
   spire(p,f*4.197,6.718,0,.921,3.036)
   for(let d of duo){
    paint(p,f*4.236,2.116,d*.59,.833,2.651,87)
    lantern(p,f*3.384,2.36,d*.715,.82)
    p.hoop(f*3.307,2.872,.714*d,.212,.036,ink,20,18)
   }
   const [a,b]=xyz(x,z,HALF,f*4.026,0)
   w.rect(a,b,2.31,1.672,0,9.56)
   w.shade(a,b,2.314,.61)
   w.lamps.push([x+.49,y+2.33,b,light,.79])
  }
  arcade(p,0,4.021,0,3.414,2.113,1.201,.515,23)
  p.hoop(0,4.04,.091,3.446,.095,gold,20,42,PI)
  for(let d of duo)p.at(0,6.632,d*.617,d===1?0:PI,()=>disc(p,0,0,.142,.886,95))
  for(let d of duo)p.card(d*3.819,3.079,.819,2.097,2.133,0,ivory,99,.021)
 })
 for(let f of duo){
  lamp(w,-108.23,26+f*3.341,f*HALF,.927)
  flowerpot(p,-113.652,w.field(-113.652,26+f*4.224),26+f*4.224,1.197,96)
 }
}
function promenade(w){
 for(let f of duo){
  const a=f<0?0:PI,z=26+f*5.472
  const p=w.tile(-140,z)
  for(let i=0;i<4;i++){
   const x=-138.54-i*1.367,y=w.field(x,z)
   p.at(x,y,z,a,()=>{
    p.box(0,-.29,0,1.391,.673,.497,marble,83)
    p.matrix(0,.095,0,0,0,-f*.357,1,()=>balustrade(p,0,0,0,1.472,.831,.264))
   })
   w.rect(x,z,1.42,.391,0,.994)
  }
  for(let i=0;i<2;i++){
   const x=-138.747-4.54*i,y=w.field(x,z)
   p.box(x,y+.41,z,.718,1.593,.742,ivory,83)
   p.box(x,y+1.273,z,.819,.147,.817,gold,20)
   p.box(x,y+1.389,z,.876,.109,.863,marble,3)
   flowerpot(p,x,y+1.443,z,1.167,96)
   w.obstacle(x,z,.47,1.425)
   w.shade(x,z,1.152)
  }
  for(let k of [0,1,2,3]){
   const x=-149.411,z=26+f*(2.899+2.213*k),y=w.field(x,z)
   if(k===3)continue
   const p=w.tile(x,z)
   p.at(x,y,z,HALF,()=>{
    balustrade(p,0,0,0,2.214,.794,.286)
    p.box(0,-.214,0,2.26,.562,.377,ivory,83)
    p.box(1.08,.37,0,.384,1.098,.447,ivory,83)
    p.box(1.08,.873,0,.394,.112,.473,gold,20)
   })
   w.rect(x,z,.301,2.264,0,.884)
  }
  for(let k of [0,1]){
   const x=-148.897,z=26+f*(2.238+k*5.717)
   lamp(w,x,z,k?-f*HALF:f*HALF,1.023)
  }
 }
}
function strings(w){
 const p=w.tile(-124,26,'sprig')
 for(let [x,h,k] of [[-121.28,5.231,-2.13],[-130.34,6.346,-4.721],[-136.345,6.349,2.928]]){
  flagline(p,[x,4.286+h,21.09],[x+k,4.6+h,30.888],12,[0x2497b0,0xf3cd80,0xf2eece,0xc53532],.95,.661)
 }
}


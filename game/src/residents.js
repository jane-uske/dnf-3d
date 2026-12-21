// Measurements of each hand-inked portrait within its own square.
// Centre, eye axis, base of the nose, open lip centre, chin, half-width,
// hair line. The quiet-face landmarks are registered separately.
import {PI,abs,sin,cos,max,min,mix,tint,smooth} from './math.js'
import {contour} from './visage.js'
const village=[
 [[266,191,292,351,471,173,43],[266,191,292,344,464,173,43],1,.94,1],
 [[264,158,238,321,455,201,31],[264,158,238,314,454,201,31],1.195,1.158,1.083],
 [[269,185,292,352,477,176,45],[269,185,292,343,467,176,45],1.013,.978,1],
 [[264,180,283,363,485,194,34],[264,180,283,359,481,194,34],1.123,1.13,1.06],
 [[264,165,281,354,484,201,41],[264,165,281,347,477,201,41],1.111,1.12,1.041],
 [[271,185,301,369,484,178,45],[271,185,301,362,476,178,45],.989,.951,1.01]
]
const market=[
 [[268,200,301,365,471,174,60],[268,208,301,356,467,174,60],1.012,.966,.992],
 [[266,178,283,348,464,202,23],[266,186,283,342,463,202,23],1.138,1.114,1.052],
 [[266,182,254,329,473,187,45],[266,190,254,320,465,187,45],1.131,1.138,1.056],
 [[270,207,307,370,501,188,52],[270,214,307,354,486,188,52],1.034,1.04,1.013],
 [[268,210,321,383,503,186,56],[268,214,321,376,496,186,56],1.022,.988,1.025],
 [[265,209,321,382,503,183,56],[265,216,321,376,496,183,56],.969,.973,.997]
]
const highland=[
 [[266,165,243,312,474,186,37],[266,176,243,294,469,186,37],1.152,1.169,1.087],
 [[265,173,278,357,492,179,21],[265,184,278,350,490,179,21],1.026,1.018,1.09],
 [[270,183,258,330,497,186,32],[270,192,258,315,479,186,32],1.132,1.202,1.035],
 [[270,194,314,383,496,181,49],[270,203,314,370,487,181,49],1.067,1.063,1.06],
 [[259,194,298,363,496,174,43],[259,206,298,352,477,174,43],1.064,1.069,1.015],
 [[270,201,292,369,500,161,45],[270,213,292,349,479,161,45],1,.987,1.003]
]
const harbor=[
 [[266,193,290,340,456,167,47],[266,201,290,336,449,167,47],1.051,1.068,1.007],
 [[260,186,292,343,456,166,48],[260,199,292,341,448,166,48],1.026,1.079,1.028],
 [[267,182,263,332,469,185,30],[267,196,263,323,452,185,30],1.127,1.139,1.016],
 [[259,141,234,307,490,197,15],[259,157,234,290,475,197,15],1.203,1.207,1.117],
 [[260,201,311,368,477,169,47],[260,212,311,358,467,169,47],1.024,.972,1.043],
 [[270,192,301,376,508,193,24],[270,202,301,360,497,193,24],1.103,1.095,1.031]
]
const guides=[...village,...market,...highland,...harbor]
export const widthOf=i=>guides[i][2]
export const colors=[
 window.localLibrary?[0xa498aa,0xffedde,0xffcfa7]:[0x822514,0xf07a38,0xffbd88],[0x2a1517,0x955148,0xdc7839],[0x421724,0xb24a70,0xf99a59],
 [0xbb9489,0xfff5dd,0xde874c],[0x9b6032,0xffde86,0xe78f54],[0x441c14,0x954a33,0xffbd85],
 [0x361315,0x984d39,0xffb278],[0x453338,0xe2d1c7,0xe58f52],[0x92451e,0xffcc65,0xe89454],
 [0x350f23,0x9e3e63,0xf19c63],[0xba2d09,0xff8227,0xffab66],[0xad967d,0xfff6e9,0xffc389],
 [0x6e240f,0xde5214,0xe99357],[0xa37d64,0xffedd7,0xce8f5e],[0x9d3208,0xff7d2c,0xffbf8c],
 [0x9c7a77,0xfff9ea,0xf2b37f],[0x531f15,0xb96726,0xf8a164],[0x192232,0x43817c,0xffb784],
 [0xa49a99,0xfff7e2,0xe1935d],[0x24141a,0x956749,0xffad62],[0x4b181b,0xd6511c,0xe29357],
 [0xb37552,0xffedcb,0xc3693d],[0x221328,0x6757c7,0xffb798],[0xbd916c,0xfff6e5,0xe09152]
]
export const folio=i=>i<guides.length?['mail','market','alpine','harbor'][Math.floor(i/6)]:null
const sides=[-1,1]
function coords(i,s,raw,Y,w){
 const [x,eye,nose,lip,chin,left,fore]=raw
 const brow=eye-(eye-fore)*.42
 const y=Y>=610?chin:Y>=499?mix(lip,chin,(Y-499)/111):Y>=423?mix(nose,lip,(Y-423)/76):
  Y>=296?mix(eye,nose,(Y-296)/127):Y>=179?mix(brow,eye,(Y-179)/117):
  Y>=99?mix(fore,brow,(Y-99)/80):mix(3,fore,(Y-19)/80)
 const u=sin((s-.5)*PI)
 const scalp=i===7||i===21?mix(.789,.89,smooth(47,273,Y)):1
 const dx=left*(u*.693+(2*s-1)*.307)*w*scalp/190
 return [(i%3*512+x+dx)/1536,1-(i%6>=3?512+y:y)/1024]
}
export function portrait(p,i){
 const [talk,rest,scale,jaw,long]=guides[i]
 const [hair,,skin]=colors[i]
 p.bone=2
 for(const front of [1,0])p.grid(front?40:16,contour.length-1,(s,t,u,j)=>{
  const [v,rx,rz,z,y,w,nose]=contour[j]
  const a=PI*(s-.5),h=sin(a),q=max(0,cos(a))
  const width=rx*scale*(1+(jaw-1)*(1-smooth(.031,.106,v)))
  const depth=rz*q**.758*mix(1,scale,.326)
  const eye=smooth(.071,.109,v)*(1-smooth(.109,.137,v))
  const bridge=max(0,1-abs(h)*3.826)
  const ridge=nose*bridge*bridge*mix(1,scale,1.311)
  const dx=width*h,dy=v*long-.005
  if(front){
   const shade=(.761+.277*q**.376)*(1-.219*smooth(.115,.181,v))
   const eyeSocket=.00417*eye*sin(a*2.7)**2*q
   const color=[...coords(i,s,rest,y,w),i===7||i===21?(i===7?-1:-3)-smooth(.311,.693,q):shade]
   p.v(dx,dy,z+depth+ridge-eyeSocket,...coords(i,s,talk,y,w),81,color,-v)
  }else p.v(-dx,dy,z-depth,s,t,0,tint(i===7||i===21||v<.111?skin:hair,i===7||i===21?.746-.041*cos(a)+.036*sin(19*v):.746))
 })
 for(const f of sides){
  const ear=(y,z,r)=>[(.066+.283*z)*f*scale,y,z,r,r*.511]
  p.sphere(f*.078*scale,.083,.016,.016,.032,.021,tint(skin,.93),0,12,8)
  p.sphere(f*.083*scale,.079,.027,.009,.017,.012,tint(skin,.533),0,9,7)
  p.tube([ear(.061,.034,.005),ear(.084,.041,.008),ear(.103,.044,.009),ear(.108,.034,.007),ear(.082,.017,0)],skin,0,8)
 }
}
export function lookAt(rig,t,talk,speaking=talk,line=null){
 const i=rig.def.look
 const u=(10.643+(t*1.047+3.013*i)%10.643)%10.643
 const distance=min(abs(u-2.349),abs(u-5.781),abs(u-9.891))
 const blink=smooth(.091,.036,distance)
 const word=sin(20.613*t+.19*i+.391*sin(t*8.37))+.294*sin(t*31.272)
 const pause=smooth(-.963,-.44,cos(t*3.187+.346*i))
 const lip=line?line.hero?1:1-line.mouth:speaking?1-pause*smooth(-.746,.434,word):1
 rig.main.uniforms.expression.value.set(blink,lip)
 if(!talk)return
 rig.rot[2].x+=.026*(1-lip)
 rig.rot[2].z+=.022*sin(2.06*t+.761*i)
}

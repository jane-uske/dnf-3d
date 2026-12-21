import {PI,TAU,sin,cos,mix,smooth,rng} from './math.js'
import {iron,cream,gold,brass,coal} from './rig.js'
import {strand} from './visage.js'
const hide=0x573127,red=0xb3321f,wood=0xae5d23,wheat=0xd7b075
// The two sentries carry different supplies, visible even from behind.
function pouch(p,large){
 const radius=large?.135:.081
 p.rings(0,0,0,[[-1.49,0],[-1.43,.68],[-1.21,.951],[-.632,1.039],[-.28,.911],[-.177,.873],[-.092,.926],[0,.833],[-.088,.52],[-.813,.377]].map(([v,w],i)=>[v*radius,w*radius,w*radius*.807,0,0,i>6?0x312024:i===3?0x965535:i===4?0x5b2e1a:hide]),0xac6845,23,15,1,1,0,(a,t)=>[a[0]*(1+.043*sin(9*t)),a[1],a[2]*(1+.073*sin(t*7))])
 for(let k of [0,1,2]){
  const path=[]
  for(let i=0;i<=20;i++){
   const a=i*TAU/20
   path.push([sin(a)*radius*.925,(k*.078-.246+.046*sin(a*7))*radius,cos(a)*radius*.762,.007])
  }
  p.tube(path,k===1?hide:wheat,23,5)
 }
 for(let i=0;i<12;i++){
  const y=(i*.083-1.29)*radius
  p.tube([[-.021,y,-.743*radius,.0035],[0,y+.008,-.848*radius,.0035],[.011,y+.008,-.798*radius,.0035]],wheat,22,4)
 }
 if(large){
  for(let k=0;k<4;k++){
   const a=TAU*k/4
   p.sphere(sin(a)*.059,-.024+.023*sin(4*a+1),cos(a)*.037,.054,.051,.058,k%2?0x89796f:0xb19e83,22,9,6)
  }
 }else{
  p.tube([[0,.035,0,.049],[0,0,-.044,.069],[0,-.058,-.063,.058],[0,-.083,-.068,.008]],0x844327,23,7,1,1,[1,0,0])
  p.sphere(0,-.053,-.123,.019,.018,.009,gold,20,8,4)
 }
}
function club(p){
 p.bone=21
 // Split thornwood under two black iron collars. Thickened at the point of impact.
 const path=[[-.157,.002],[-.156,.053],[-.116,.058],[-.091,.037],[.162,.037],[.261,.059],[.467,.082],[.547,.094],[.71,.098],[.766,.079],[.78,0]]
 p.tube(path.map(([z,r],i)=>[i>5?.011:0,.013*sin(i*2.771),z,r,r*(.945+.06*sin(i)),i>8?wheat:i<3?hide:wood]),wood,1,12)
 for(let i=0;i<9;i++){
  const z=-.114+.038*i
  p.rod([0,0,z],[0,0,z+.029],.043,i%3?hide:0x9a4930,23,10)
 }
 for(let z of [.209,.41,.688]){
  const w=z>.55?.115:z<.38?.059:.096
  p.rod([.01,0,z],[.01,0,z+.069],w,0x363442,20,14,w+.007)
  for(let i of [0,1]){
   const s=z+.057*i
   p.rod([.01,0,s],[.01,0,s+.012],w+.006+i*.008,i?0x9294a3:brass,20,12,w+.007+i*.008)
  }
  if(z>.3)for(let i=0;i<6;i++){
   const a=i*PI/3
   p.sphere(.01+w*cos(a),w*sin(a),z+.031,.014,.014,.014,brass,20,7,4)
  }
 }
 for(let i=0;i<5;i++){
  const S=sin(i*TAU/5),C=cos(i*TAU/5),z=.552+(i%2)*.045
  const row=(r,h,w,c)=>[.01+r*S,r*C,z+h,w,w,c]
  p.tube([row(.072,0,.046,coal),row(.099,0,.047,iron),row(.118,.003,.034,cream),row(.214,.048,.001,iron)],iron,20,7)
 }
 p.hoop(0,0,-.182,.028,.007,brass,20,12)
 for(let f of [-1,1])p.tube([[0,-.018,-.18,.01],[f*.033,-.081,-.202,.023],[f*.043,-.097,-.289,.019],[f*.087,-.186,-.278,0]],red,23,6)
}
export function raider(p,id){
 const stone=id===1
 p.bone=1
 for(let i=-1;i<=1;i+=2){
  p.tube([[-.222,.149,-.034,.009],[-.209,.076,-.096+i*.03,.012],[-.213,-.097,-.158+i*.03,.012]],hide,23,6)
 }
 p.matrix(stone?-.221:-.157,stone?-.065:-.081,stone?-.14:-.151,0,.316,-.085,1,()=>pouch(p,stone))
 if(stone){
  for(let j=0;j<3;j++){
   p.tube([[.113,.278,-.112,.038],[.063,.286,-.158,.031],[-.06,.183+j*.027,-.16,.038],[-.183,.065+j*.011,-.113,.031],[-.217,-.086,-.098,.041]],j===1?0x7f3d31:hide,23,7)
  }
  p.tube([[-.166,.258,.015,.033],[0,.213,.127,.036],[.161,.247,.061,.033],[.127,.266,-.097,.036],[0,.247,-.153,.036],[-.144,.26,-.081,.039],[-.166,.258,.015,.033]],red,23,9)
  for(let f of [-1,1]){
   p.tube([[.067,.282,-.149,.049],[.093,.195,-.172,.041],[.148+.02*f,.068,-.147,.038],[.17+.077*f,-.135,-.24,.001]],f>0?red:0x8b212b,23,7,1,1,[1,0,0])
  }
 }else club(p)
}


export function talons(p,f,wolf,stone){
 const dark=wolf?0x423344:0x685322,skin=wolf?0x867476:0xb3af2b
 const hand=f<0&&!wolf
 const fingers=hand?3:4
 for(let i=0;i<fingers;i++){
  const z=(i-(fingers-1)*.5)*.039
  let x=f*(.041+.014*sin(i*.82))
  if(hand){
   p.tube([[x*.278,-.061,z,.03],[x,-.083,z,.028],[x*.741,-.116,z,.024],[-x*.748,-.109,z,.018],[x*-.87,-.078,z,.007]],skin,22,6)
   p.tube([[-x*.72,-.111,z,.016],[-x*.91,-.101,z,.013],[-x,-.063,z,.001]],cream,22,5)
  }else{
   const y=-.156+.031*Math.abs(i-1.5)
   p.tube([[x*.167,-.044,z,.029],[x,-.081,1.26*z,.028],[x*1.3,y,z*1.42,.024],[x*.77,y-.034,z*1.417,.018]],skin,22,7)
   p.tube([[x*1.29,y+.016,z*1.371,.012],[x*.91,y-.023,z*1.49,.019],[-x*.38,y-.075,z*1.416,0]],wolf?0xe5ceb4:0xe1c279,22,6)
  }
  p.tube([[x*.232,-.041,z,.009],[x,-.084,z,.014],[x,-.097,z,0]],dark,23,5)
 }
 p.tube([[-.015*f,-.016,.046,.027],[-.053*f,-.053,.058,.028],[-.074*f,-.101,.042,.022],[f*-.045,-.136,.03,0]],skin,22,7)
 if(hand&&!stone)p.tube([[.073,-.049,.039,.025],[.07,-.091,.025,.019],[.028,-.092,.043,0]],skin,22,6)
}
export function toes(p,wolf){
 const scale=wolf?1.04:.918,skin=wolf?0x746674:0x878629
 for(let i=-1;i<=1;i++){
  const x=i*.069*scale,z=(.189-.02*Math.abs(i))*scale
  p.sphere(x,-.099,z,.042,.04,.075,skin,22,9,5)
  p.tube([[x*.946,-.084,z+.021,.027],[x,-.079,z+.05,.025],[x*1.17,-.091,z+.083,.017],[x*1.216,-.14,z+.119,0]],wolf?0xa0856a:0xf3ce84,22,7)
 }
 p.cyl(0,.019,0,.081,.043,hide,23,12)
 p.cyl(0,.029,0,.083,.013,wheat,23,12)
}
export function packHunter(p,pos){
 p.bone=1
 const r=rng(300)
 for(let f of [-1,1]){
  for(let i=0;i<15;i++){
   const a=(i/14-.5)*PI*1.44,g=cos(a),h=sin(a)
   const x=(.194+.081*g)*f,z=.105*h
   const col=f>0?0x9d2924:0xd3b285
   strand(p,[[x*.54,.367,z*.52,.032],[x,.396,z,.051],[x*1.193,.35,z*1.372,.043],[x*r(1.24,1.41),r(.177,.296),z*1.57,0]],col,f>0?0xf66f44:0xfff7ce,6,[f*g*.51,.33,h])
  }
  for(let j=0;j<4;j++){
   let x=f*(.035+j*.041),y=.198+j*.036,z=.163-x*x*1.54
   p.hoop(x,y,z,.021,.006,brass,20,9)
   p.tube([[x,y+.014,z+.012,.017],[x,y-.026,z+.026,.021],[x*.877,y-.067,z+.032,.014],[x*.64,y-.122+.016*j,z+.049,0]],cream,22,8)
  }
 }
 p.tube([[-.209,.307,.059,.029],[-.109,.24,.142,.032],[0,.19,.159,.028],[.109,.24,.142,.032],[.203,.313,.064,.027]],hide,23,7)
 p.sphere(0,.171,.19,.037,.041,.021,gold,20,9,6)
 p.sphere(0,.177,.217,.021,.024,.007,0xc93423,21,8,5)
 p.bone=1
 pos[16].set(0,.071,-.148)
 pos[17].set(0,-.137,-.213)
 pos[18].set(0,-.144,-.207)
 for(let i=16;i<19;i++){
  p.bone=i
  const fur=i===18?0xc2b6a9:0x594557
  p.tube([[0,.063,.079,.072],[0,-.071,-.121,.106],[0,-.169,-.236,i===18?.007:.098]],fur,23,10)
  for(let j=0;j<6;j++){
   let S=sin(j*PI/3),C=cos(j*PI/3)
   strand(p,[[0,.026,0,.032],[S*.087,C*.066-.052,-.094,.063],[S*.09,C*.089-.115,-.171,.044],[S*.118,C*.087-.194,-.281,.001]],fur,i===18?0xffffff:0xb69e9b,6,[S,C,.03])
  }
 }
}
export function tail(r,u,t){
 for(let j=0;j<3;j++){
  const x=t*3.52-j*.64
  r[16+j].set((j?.143:-.082)+.053*sin(x)+.113*(u.walk||0),(j?.224:.096)*sin(x)+.097*cos(x*.5),sin(x)*.124)
 }
}
export function fetchStone(r,m){
 const dt=m.t-m.wind
 const h=smooth(.13,.397,dt)*(1-smooth(.451,.713,dt))
 const reach=(j,x,y,z)=>{
  const v=r[j]
  v.set(mix(v.x,x,h),mix(v.y,y,h),mix(v.z,z,h))
 }
 reach(4,1.4834,.0631,-.5673)
 reach(5,-1.8061,-.1902,.321)
 reach(6,0,0,0)
 reach(21,.5012,.7824,.0749)
}


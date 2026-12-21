// A guard can breathe or tilt his head while his planted weapon stays put.
import {T,V,sin,cos,TAU,PI,clamp,atan2,hypot,tint} from './math.js'
import {brass,gold,cream,iron,leather} from './rig.js'
import {shoulder} from './tailor.js'

const indigo=0x273371, damson=0x762538, sap=0x753722, pale=0xd5d6f8, flax=0xffd27a
const sides=[-1,1],theta=new T.Euler(),pivot=new T.Quaternion(),up=new T.Quaternion(),unit=V(1,1,1)
const length={3:.991,4:1.087,10:1.004,13:.959}
const lean={3:-.197,4:.053,10:.104,13:-.162}
export function setStaff(rig,i){
 const r=rig.rot,p=rig.pos,m=rig.mats
 const upper=m[4].elements
 // The wrist and hand are neutral on the pitch axis. In upper-arm space
 // the height of the hand is a constant plus a cosine and a sine.
 const base=upper[13]+p[5].y*upper[5]
 const a=p[6].y+p[21].y,b=p[21].z
 const C=a*upper[5]+b*upper[9],S=a*upper[9]-b*upper[5]
 const t=lean[i],g=length[i]*cos(t)
 const rot=atan2(S,C)+Math.acos(clamp((g-base)/hypot(C,S),-1,1))
 r[5].x=atan2(sin(rot),cos(rot))
 m[5].compose(p[5],pivot.setFromAxisAngle(unitX,r[5].x),unit).premultiply(m[4])
 m[6].copy(m[5])
 m[6].setPosition(tmp.copy(p[6]).applyMatrix4(m[5]))
 const yaw=i===4?-.247:i===13?.33:.182
 up.setFromEuler(theta.set(-PI/2+t,yaw,.219,'YXZ'))
 pivot.setFromRotationMatrix(m[6]).invert().multiply(up)
 theta.setFromQuaternion(pivot,'YXZ')
 r[21].set(theta.x,theta.y,theta.z)
 m[21].compose(p[21],pivot,unit).premultiply(m[6])
}
const tmp=V(),unitX=V(1,0,0)
export function watch(p,i,f){
 if(i===13||i===3&&f>0)return
 const old=i===3,year=i===10,w=year?1.094:1.183
 p.matrix(.014*f,.016,0,.083,0,0,[w,w,w],()=>{
  p.pigment=year?[.901,.924,1]:old?[.756,.623,.533]:[.921,.933,.922]
  p.matrix(0,0,0,0,f<0?PI:0,0,1,()=>shoulder(p))
  p.pigment=null
  const color=old?damson:indigo
  // Lapped edge and a fired enamel badge riveted against the steel.
  p.rings(0,0,0,[[-.184,.096,.097],[-.176,.103,.106],[-.148,.103,.103],[-.137,.102,.101],[-.114,.096,.094]],color,23,22,1,1,0,([x,y,z])=>[x,y-.013*x*f,z])
  p.rings(0,-.17,0,[[-.006,.107,.109],[.001,.11,.111],[.006,.108,.109]],gold,20,23)
  p.matrix(.07*f,-.021,.093,-.177,.63*f,.074*f,1,()=>{
   p.hoop(0,0,0,.036,.0055,flax,20,22)
   p.sphere(0,0,.003,.034,.034,.007,color,23,16,6)
   for(let d of sides)p.tube([[0,-.017,.009,.003],[d*.009,.001,.012,.008],[d*.026,.021,.011,0]],gold,20,6)
   p.tube([[0,-.029,.011,0],[0,-.003,.014,.006],[0,.017,.014,0]],cream,20,6)
  })
 })
 if(f>0)return
 p.bone=1
 if(i===10)return
 // Folded scarf, bound at the left shoulder.
 const cloth=old?damson:0x4c4d87
 p.rings(0,.411,-.004,[[-.081,.121,.129],[-.052,.169,.148],[-.034,.175,.136],[-.026,.171,.138],[-.012,.159,.126],[-.007,.149,.121],[.003,.16,.123],[.011,.138,.111],[.022,.119,.096],[.029,.073,.076],[.02,.059,.061]],cloth,23,38,1,1,0,([x,y,z],a,k)=>[x,y+.014*sin(3*a+.277*k)-.148*z,z])
 const pos=(v,k)=>[.074+.024*cos(v*6)+.135*v+k*.058,.412-.284*v-.451*v*v+k*.008,-.107-.201*v+.013*cos(v*9+7*k)]
 p.grid(12,18,(u,v)=>{
  const [x,y,z]=pos(v,u*2-1)
  p.v(x,y,z,u,v,23,tint(u<.131||u>.896||v>.913?flax:cloth,.917+.2*sin(9*u+v)))
 })
}


export function lance(p,i){
 const low=-length[i],staff=i===13||i===3,l=i===3?.727:i===13?.902:1.014
 const dye=i===3?damson:i===13?0x4d2d6c:i===10?indigo:0x9c2822
 const tube=(a,b,r,col=brass,h=r,id=20,n=14)=>p.rod([0,0,a],[0,0,b],r,col,id,n,h)
 const shaft=i===3?0xa5623a:i===13?0x603b2d:0x884127
 tube(low+.033,l,.023,shaft,.026,1)
 tube(low,low+.076,.021,iron,.033)
 tube(low+.065,low+.087,.035,gold,.032)
 tube(low+.087,low+.107,.026,leather,.029,23)
 for(let j=0;j<4;j++){
  let z=low+.11+.023*j
  tube(z,z+.017,.0267,brass,.027)
 }
 tube(-.273,.251,.028,0x543241,.028,23)
 for(let j=0;j<17;j++){
  const z=-.253+j*.03
  const pts=[]
  for(let k=0;k<=12;k++)pts.push([.028*sin(TAU*k/12),.028*cos(TAU*k/12),z+.0025*k,.0038])
  p.tube(pts,j%3===0?0xb46537:0x8c4427,23,5)
 }
 for(let z of [-.276,-.253,.237,.26,l-.094,l-.055]){
  tube(z-.007,z+.006,.032,gold)
  tube(z+.006,z+.011,.029,iron)
 }
 tube(l-.043,l+.051,.037,iron,.045)
 tube(l+.021,l+.043,.052,brass,.054)
 tube(l+.026,l+.038,.055,flax)
 if(i===3){
  // The veteran's ironwood cane ends in a copper finial.
  tube(l+.05,l+.127,.035,sap,.059,1)
  p.sphere(0,0,l+.133,.064,.062,.094,brass,20,19,9)
  for(let j=0;j<7;j++){
   const a=j*TAU/7,x=sin(a),y=cos(a)
   p.tube([[x*.036,y*.036,l+.073,.003],[x*.059,y*.059,l+.126,.014],[x*.061,y*.061,l+.171,.008],[x*.024,y*.024,l+.221,.001]],gold,20,7)
  }
  tube(l+.209,l+.232,.036,gold,.02)
  p.sphere(0,0,l+.231,.024,.023,.032,0x154246,20)
 }else if(i===13){
  p.matrix(0,0,l+.19,PI/2,0,0,1,()=>{
   p.hoop(0,0,0,.148,.018,brass,20,32)
   p.hoop(0,0,0,.13,.009,gold,20,32)
   for(let j=0;j<16;j++){
    const a=TAU*j/16
    p.sphere(.148*sin(a),.148*cos(a),.016,.008,.008,.005,flax,20,8,5)
   }
   for(let f of sides){
    p.tube([[0,.18,0,.004],[.101*f,.146,0,.012],[.157*f,.099,0,.016],[.168*f,.016,0,.01],[.173*f,.031,0,.002]],gold,20,7)
   }
   p.hoop(0,.109,0,.017,.006,gold,20,12)
   p.rings(0,.022,0,[[-.061,.078],[-.058,.081],[-.048,.077],[-.037,.062],[-.012,.048],[.037,.042],[.056,.028],[.065,0]],brass,20,17)
   p.cyl(0,-.035,0,.083,.013,gold,20)
   p.cyl(0,.039,0,.047,.01,gold,20)
   p.sphere(0,-.045,0,.019,.023,.021,gold,20)
   p.sphere(0,.011,.055,.017,.018,.009,0x8c86fd,21)
  })
 }else{
  tube(l+.035,l+.139,.041,iron,.035)
  // Diamond-sectioned head. Bevels taper to a genuine edge.
  for(let f of sides)for(let side of sides){
   const rows=[[.093,.031,.024],[.147,.072,.031],[.196,.081,.032],[.283,.049,.019],[.454,0,0]]
   p.grid(5,4,(u,v,m,j)=>{
    const [z,w,h]=rows[j]
    const R=[0,.21,.62,.8,.85,1][m]
    p.v(f*w*R,side*h*(1-R),l+z,u,v,20,m===0?flax:m===1||m===2?f*side<0?iron:pale:cream)
   },f===side)
  }
  for(let f of sides){
   for(let j=0;j<2;j++){
    const x=.03*j
    p.tube([[f*.012,0,l+.067,.013],[f*.057,0,l+.096,.02],[f*(.116-x),0,l+.121,.014],[f*(.151-x),0,l+.164+.043*j,0]],j?gold:iron,20,8)
   }
   p.sphere(0,.036*f,l+.143,.024,.009,.049,0x2676ca,20)
  }
 }
 tube(l-.013,l+.013,.054,dye,.052,23)
 const d=staff?-.18:-.33
 for(let j=0;j<3;j++){
  const x=-.023*j
  p.tube([[-.01,-.011,l,.012],[-.066+x,-.003,l+.021,.017],[-.091+x,.02,l-.017,.018],[-.115+x,.039,l+d*.41,.016],[-.104+x,.061,l+d*.73,.024],[-.14+x,.058,l+d+j*.033,0]],j===2?flax:dye,23,7)
 }
}


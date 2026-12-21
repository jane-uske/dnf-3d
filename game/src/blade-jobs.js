// The two silhouettes remain distinct at the small size of the player
// viewed from behind. Rigid scabbards use the belt bone to clear the arms.
import {TAU,PI,cos,sin,tint,mix,abs} from './math.js'
const brass=0xc48e39,light=0xffe5ac,steel=0x56607b,midnight=0x1b1b2b
export function lightSword(p){
 p.bone=21;p.wind=1
 const rod=(a,b,r,c,id=20,R=r)=>p.rod([0,0,a],[0,0,b],r,c,id,16,R)
 rod(-.25,.176,.024,midnight,23)
 for(let n=0;n<10;n++)rod(-.208+.031*n,-.195+.031*n,.026,n%3?0x71452a:brass)
 rod(-.254,-.186,.019,brass,20,.032);rod(-.249,-.245,.024,light)
 for(const f of [-1,1]){
  p.tube([[0,0,.13,.035],[0,f*.066,.16,.023],[0,f*.094,.212,.012],[0,f*.093,.24,.001]],brass,20,12)
  p.tube([[0,0,.14,.021],[0,f*.067,.099,.016],[0,f*.119,.111,.01],[0,f*.128,.139,.002]],steel,20,12)
  p.sphere(.034*f,0,.151,.014,.031,.035,0xffa32b,21)
 }
 rod(.085,.218,.047,brass,20,.036)
 rod(.125,.148,.051,midnight)
 rod(.2,.237,.041,light,21)
 // A tapered blade. The white middle and two warm, translucent-looking
 // bevels stay registered with the same hilt as the slash trail.
 for(const f of [-1,1])p.grid(14,25,(u,v)=>{
  const s=2*u-1,t=1-v**26,fac=1-.61*abs(s)
  const col=abs(s)>.91?0xff7a16:abs(s)>.71?0xffae31:abs(s)>.567?0xffd85c:0xfffee3
  p.v(f*t*(.017*fac+.006)*(1-.31*v),t*s*(.07-.025*v),.223+1.177*v,u,v,21,tint(col,.922+.124*fac))
 },f<0)
 for(const f of [-1,1]){
  p.rod([0,f*.028,.24],[0,f*.036,1.327],.009,0xffe199,21,8,.001)
  p.tube([[0,.065*f,.213,.012],[0,.044*f,.419,.009],[0,.036*f,.498,.002]],brass,20,9)
 }
 p.wind=0
}
export function scabbards(p){
 p.bone=0
 for(const [i,angle] of [.753,1.022,1.283].entries()){
  const col=[0x271e2c,0x391d20,0x132039][i],trim=[0xa49684,0xdd9548,0xbb5056][i]
  const pin=(s)=>[s*sin(angle),.126+s*cos(angle),-.174-i*.039-s*.175]
  const scabbard=(a,b,r,c,id=20,to=r)=>p.rod(pin(a),pin(b),r,c,id,11,to)
  scabbard(-.571,.127,.021,col,23,.032)
  scabbard(-.598,-.558,.013,trim,20,.023)
  scabbard(.129,.416+i*.041,.016,col,23)
  for(const j of [-.446,-.437,-.108,.035,.104,.117])scabbard(j,j+.012,.032,trim)
  for(let j=0;j<9;j++)scabbard(.141+j*.029,.154+j*.029,.018,j%2?0x563a31:trim,23)
  scabbard(.402,.423+i*.041,.023,trim,20,.017)
  const [x,y,z]=pin(.127)
  p.rod([x-.028,y+.047,z],[x+.028,y-.047,z],.013,trim,20)
 }
 p.bone=1
 for(let f of [-1,1]){
  p.tube([[.031*f,.166,-.157,.008],[.105*f,.158,-.119,.009],[.156*f,.119,-.046,.011],[.172*f,.077,.039,.008]],light,23,9)
  p.tube([[.117*f,.384,.087,.004],[.122*f,.318,.117,.005],[.146*f,.25,.094,.001]],0xdcccb3,23)
 }
}
export function wildBack(p){
 // Back, shoulder girdle and jagged ink lines radiating from the left arm.
 p.bone=1
 for(const f of [-1,1]){
  p.sphere(.081*f,.299,-.061,.091,.103,.069,0xd47b5c,0,20,14)
  p.sphere(.062*f,.206,-.083,.079,.085,.046,0xd77f5d,0,20,14)
  p.tube([[0,.41,-.054,.004],[.042*f,.373,-.093,.014],[.129*f,.347,-.102,.018],[.157*f,.318,-.064,.005]],0xffb88b,0,11)
  p.tube([[.021*f,.256,-.115,.001],[.048*f,.282,-.13,.003],[.137*f,.315,-.111,.003],[.149*f,.293,-.087,.0]],0x7c3440,0,7)
 }
 p.tube([[0,.395,-.089,.001],[0,.324,-.12,.004],[0,.179,-.113,.003],[0,.024,-.088,.0]],0x893737)
 for(const f of [-1,1]){
  p.tube([[.18,.353,.042*f,.008],[.125,.361,.084*f,.013],[.078,.338,.122*f,.009],[.038,.321,.125*f,.006],[.014,.348,.099*f,.0]],0x52182a,0,8)
  p.tube([[.146,.36,.079*f,.007],[.117,.391,.075*f,.008],[.083,.39,.081*f,.006],[.065,.417,.067*f,.004],[.038,.427,.068*f,.0]],0x391224,0,8)
 }
 for(const back of [-1,1]){
  for(let j=0;j<4;j++){
   const vein=[]
   for(let n=0;n<=11;n++){
    const s=n/11,x=mix(.175,-.104+j*.06,s)
    const y=.345-j*.014-s*(.09+.049*j)+.017*sin(s*19+j*4.826)
    const z=back*(.128-.038*(x/.156)**4-.027*s**3)+(back<0?-.009:0)
    vein.push([x,y,z,.009*(1-s)**.7])
   }
   p.tube(vein,j%2?0x68192c:0x461423,0,7)
  }
 }
}
export function splitSash(p){
 for(const f of [-1,1]){
  p.bone=f<0?19:20
  for(let n=0;n<6;n++){
   let h=(n-2.5)*.046*f,w=.192+.087*sin(n*9.1)**2,a=.204+.043*n
   p.tube([[h,0,-.075,.043,.024],[h+.036*f,-.059,-.139,.062,.031],[h+.071*f,-w*.593,-a,.044,.018],[h+.114*f,-w,-a-.104,0]],n%2?0x2d213f:0x1f172e,0,10,1,1,[1,0,0])
  }
 }
 p.bone=0
 for(let j=0;j<16;j++){
  const t=j/15,a=(t-.5)*PI*1.24
  p.matrix(.2*sin(a),.085-.107*sin(t*PI),.153*cos(a),j%2?.156:1.4,a,PI/2,1,()=>{
   const ring=[]
   for(let n=0;n<=10;n++)ring.push([.013*cos(TAU*n/10),.034*sin(TAU*n/10),0,.0048])
   p.tube(ring,j%4?steel:0x967876,20,6)
  })
 }
}
export function wildArm(p){
 for(let j=0;j<4;j++){
  p.bone=7
  p.matrix(0,-.017,0,0,TAU*.25*j+.22,0,1,()=>{
   p.tube([[0,.052,.065,.009],[.017,.01,.087,.004],[-.028,-.111,.069,.009],[.014,-.172,.089,.006],[-.028,-.227,.066,.007],[.018,-.276,.057,.0]],0x381328,0,8)
   p.tube([[.011,.013,.088,.008],[.054,-.019,.067,.005],[.086,-.013,.012,0]],0x3e0e26,0,8)
  })
  p.bone=8
  p.matrix(0,0,0,0,j*PI/2,0,1,()=>{
   p.tube([[0,.016,.054,.008],[.026,-.049,.068,.005],[-.011,-.106,.084,.009],[.02,-.183,.064,.008],[-.002,-.275,.054,0]],0x46121f,0,7)
  })
 }

}

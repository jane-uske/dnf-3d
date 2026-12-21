import {PI,TAU,HALF,cos,sin,tint,tone} from './math.js'
import {strand} from './visage.js'

const old=0x623623,brass=0xc48137,gold=0xf5b54c,luster=0xffe99f,iron=0x636173,oxhide=0x251d33
const metal=[0x975029,0x3467b0,0x63367a,0x8b2638,0xd78529]
const rims=[0xba7740,0xc6d8f3,0xa27fc0,0xc0a1a4,0xffd770]
const core=[0x058d91,0x319aff,0xad46ef,0xff5139,0x38f6eb]
const jade=0x00aaa5
export const clapper=.693
function scrollwork(p){
 // The spiral wave is bent over the brass casting, one curling arc per
 // petal. A second bright strip follows the raised lip of the wave.
 for(let j=0;j<7;j++){
  let a=j*TAU/7
  p.matrix(0,0,0,0,a,0,1,()=>{
   let pts=[[-.026,.222,-.146,.004],[-.033,.201,-.134,.007],[-.016,.185,-.133,.009],[.008,.191,-.135,.009],[.013,.207,-.138,.007],[-.004,.214,-.14,.004],[.001,.203,-.142,0]]
   p.tube(pts,brass,20,8)
   p.tube(pts.map(([x,y,z,r])=>[x,y+.002,z-.005,r*.38]),luster,20,6)
   p.sphere(.04,.217,-.143,.007,.008,.009,gold,20,8,5)
  })
 }
}
function hound(p,f){
 for(let s of [-1,1]){
  p.tube([[.052*s,.142,.087,.053],[.12*s,.198,.097,.065],[.203*s,.16,.152,0]],0x413448,20,8)
  p.tube([[.051*s,.183,.07,.022],[.146*s,.204,.078,.023],[.169*s,.256,.021,0]],0xdabdac,20,8)
  p.tube([[.105*s,.181,.087,.016],[.139*s,.215,.057,.024],[.124*s,.26,.034,0]],0xff5723,21,8)
  for(let j=0;j<3;j++){
   let z=.054-j*.041
   p.tube([[s*.154,.28,z,.016],[s*.141,.353-j*.019,z-.009,.002]],0xffeac8,20,7)
  }
  p.tube([[s*.083,.151,-.092,.018],[s*.155,.211,-.086,.058],[s*.119,.289,-.062,.054],[s*.04,.33,-.071,.057]],0x61485c,20,9)
 }
 p.sphere(0,.301,.117,.047,.044,.033,f<0?iron:old,20,10)
}
function feather(p,f){
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let y=.102+j*.037
   strand(p,[[s*.046,y,.062,.021],[s*.112,y+.074,.116,.036],[s*.135,y+.094,.193-.014*j,.034],[s*.146,y+.113,.265-.017*j,.027],[s*.117,y+.091,.32-.023*j,0]],j%2?0xffcf74:0xffebc0,0xffffff,9,[s,.27,0],2)
   p.tube([[s*.089,y-.012,.089,.011],[s*.137,y+.084,.117,.012],[s*.161,y+.118,.221-.017*j,.005],[s*.122,y+.102,.304-.023*j,0]],gold,20,8)
  }
 }
 p.sphere(0,.218,.15,.027,.035,.045,f>0?0x58e6d7:jade,21,10)
}


export function hammer(p,tier=0,job=0,held=false){
 const frame=metal[tier],rim=rims[tier],gem=job===2&&tier===4?0xff6232:core[tier]
 p.bone=held?23:21;p.wind=1
 const shaft=(a,b,r,c,d=r,map=20)=>p.rod([0,0,a],[0,0,b],r,c,map,22,d)
 shaft(-.879,.631,.029,oxhide,.034,23)
 shaft(-.914,-.851,.012,rim,.043)
 shaft(-.851,-.824,.044,frame,.036)
 shaft(-.806,-.357,.037,0x452938,.033,23)
 const wrap=[]
 for(let i=0;i<=89;i++){
  const t=i/89,a=t*TAU*9,r=.035-.003*t
  wrap.push([sin(a)*r,cos(a)*r,-.804+t*.441,.004])
 }
 p.tube(wrap,tier?rim:old,20,6)
 for(let z of [-.817,-.365,-.143,.168,.402,.496]){
  shaft(z,z+.026,.039,rim,.04)
  shaft(z+.019,z+.026,.042,tint(rim,1.27))
 }
 shaft(.47,.555,.059,frame,.076)
 shaft(.503,.523,.077,rim,.072)
 shaft(.538,.842,.103,frame,.119)
 shaft(.571,.581,.123,rim)
 shaft(.791,.805,.122,rim)
 shaft(.812,.856,.12,rim,.112)
 shaft(.855,.864,.094,old)
 shaft(.864,.878,.067,rim,.028)
 const head=clapper
 for(let f of [-1,1]){
  p.matrix(0,0,head,0,0,f>0?0:PI,1,()=>{
   let cols=tier===1?12:26
   p.rings(0,0,0,[[.061,.071],[.096,.082],[.119,.114],[.166,.135],[.194,.139],[.221,.148],[.245,.154],[.272,.175],[.285,.176],[.286,0]],frame,20,cols)
   for(let [y,r,w] of [[.117,.117,.014],[.143,.134,.011],[.237,.162,.012],[.272,.18,.02]])p.cyl(0,y,0,r,w,rim,20,cols,r+.006)
   p.cyl(0,.289,0,.181,.024,tier?rim:iron,20,cols,.177)
   p.cyl(0,.301,0,.163,.004,0x423747,20,cols)
   p.cyl(0,.304,0,.148,.008,tier?frame:iron,20,cols)
   p.cyl(0,.311,0,.121,.007,tier?rim:brass,20,cols)
   p.cyl(0,.313,0,.111,.009,0x403341,20,cols)
   for(let i=0;i<10;i++)p.at(0,0,0,i*TAU/10,()=>{
    p.sphere(0,.311,.139,.011,.006,.009,rim,20,9,5)
    if(tier===1||tier===2){
     const d=tier===1?.16:.229
     p.tube([[0,.114,.102,.003],[0,.17,.135,.036],[0,.199,d,.012],[0,.251,.152,.002]],i%2?rim:gem,20,6)
     p.tube([[0,.13,.115,.004],[0,.17,.145,.016],[0,.199,d+.012,0]],gem,21,6)
    }
    if(tier===2)p.tube([[0,.301,.145,.031],[0,.402,.141,0]],0xab56cf,20,7)
    if(tier===4)p.tube([[0,.159,.145,.004],[0,.196,.137,.027],[0,.257,.18,0]],luster,20,6)
   })
   for(let j=0;j<4;j++)p.at(0,0,0,j*HALF,()=>p.face([0,.32,.105],[-.021,.32,.026],[0,.324,0],[.021,.32,.027],tier?gem:rim,tier>1?21:20))
   if(!tier)scrollwork(p)
   if(tier===3)hound(p,f)
   if(tier===4)feather(p,f)
  })
  p.rod([.07*f,0,head],[.142*f,0,head],.113,rim,20,28,.105)
  p.rod([.14*f,0,head],[.15*f,0,head],.096,old,20,28)
  p.rod([.15*f,0,head],[.157*f,0,head],.089,tier?rim:gold,20,22)
  p.sphere(.151*f,0,head,.041,.082,.079,tone(gem,0x116c69,.18),20,12,8)
  p.sphere(.171*f,0,head+.006,.022,.056,.063,tone(gem,0xd3ffe8,.14),tier===0?20:21,10,7)
  p.sphere(.188*f,.014,head+.031,.008,.017,.013,0xc7ffff,21,8,6)
  for(let i=0;i<8;i++){
   let a=i*TAU/8
   p.sphere(.152*f,.093*cos(a),head+.093*sin(a),.009,.009,.009,tier?rim:gold,20,9,5)
  }
 }
 // Red horsehair trails from a brass ring under the bell. Its extra joint
 // is driven by the same world-space angular motion as the wielder's arm.
 p.bone=held?24:21;p.wind=0
 p.matrix(0,held?0:-.119,held?0:clapper-.135,0,0,0,1,()=>{
 p.matrix(0,0,0,0,HALF,0,1,()=>p.hoop(0,0,0,.029,.008,brass,20,20))
 p.sphere(0,0,-.037,.019,.021,.028,0xbf292f,23)
 shaft(-.079,-.063,.029,rim,.024)
 for(let i=0;i<9;i++){
  const a=i*TAU/9,v=cos(a),u=sin(a)
  strand(p,[[.01*u,.01*v,-.071,.009],[.017*u,.017*v,-.106,.015],[.026*u,.032*v,-.167,.015],[.037*u,.039*v,-.201-.017*cos(i*7.53),.009],[.035*u,.042*v,-.21-.02*sin(i*1.617),0]],0xc32427,0xff6841,6,[u,v,0],2)
 }
 })
}


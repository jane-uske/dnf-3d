import {HALF,PI,TAU,sin,cos,smooth,clamp,rng,tint} from './math.js'
import {Pen} from './mesh.js'
import {skeleton} from './rig.js'
import {flagline,crate,barrel,lantern} from './town.js'
import {yardBoard} from './places.js'

const wood=0xffdba7,oak=0xd89a59,red=0xc64629,cream=0xffebba,coal=0x493545,gold=0xffbb51,steel=0x817488
const signs=[-1,1]

export function roundel(p,x,y,z,sz=1){
 p.matrix(x,y,z,HALF,0,0,sz,()=>{
  p.cyl(0,0,0,.497,.12,wood,1,28)
  p.cyl(0,.016,0,.516,.074,coal,20,28)
  for(const [i,c] of [red,cream,red,cream,red].entries())p.cyl(0,.063+i*.0047,0,.438-i*.087,.006,c,0,28)
  for(let j=0;j<12;j++){
   let a=j*TAU/12
   p.sphere(.471*sin(a),.061,.471*cos(a),.014,.016,.014,gold,20,6,4)
  }
 })
}
export function gearStand(p){
 for(let f of signs){
  p.beam([.976*f,-.234,0],[.976*f,1.376,0],.173,.226,wood)
  p.box(.975*f,.073,0,.268,.18,.841,oak,1)
  p.box(.979*f,1.194,0,.196,.17,.238,steel,20)
  p.sphere(.977*f,1.443,0,.146,.139,.141,oak,1)
 }
 for(let y of [.223,.923])p.box(0,y,-.021,2.324,.134,.136,wood,1)
 for(let j=0;j<5;j++){
  let x=(j-2)*.343
  p.matrix(x,.01,.241,-.091,0,.027*(j-2),1,()=>{
   let h=1.034+.072*j
   p.box(0,h*.534,0,.131,h,.054,wood,1)
   p.box(0,h+.036,0,.316,.071,.103,coal,20)
   p.cyl(0,h+.223,0,.044,.352,j%2?red:0x39324a,23)
   p.sphere(0,h+.404,0,.062,.061,.061,gold,20,9,6)
  })
 }
}

export function yard(w){
 const p=w.tile(0,141),A=w.tile(0,141,'sprig'),r=rng(33)
 // Chalk ring and scuffed ochre borders follow the height of the real path.
 for(let i=0;i<48;i++){
  let a=i*TAU/48
  for(let ring of [4.411,4.696]){
   const pos=(t,d)=>{
    let x=sin(t)*d,z=141+cos(t)*d
    return [x,w.field(x,z)+.026,z]
   }
   let b=a+.115+(i%4===2?-.043:.012),d=ring+(ring<4.5?.104:.049),col=tint(cream,r(.827,1.024))
   p.face(pos(a,ring),pos(b,ring),pos(b,d),pos(a,d),col,3)
  }
 }
 for(let f of signs){
  const x=f*3.641,z=136.411,y=w.field(x,z)
  p.at(x,y,z,.11*f,()=>{
   p.cyl(0,1.885,0,.089,4.097,wood,1,11,.071,1,2.11)
   for(let step of [0,.349,1.437,3.486,3.933])p.cyl(0,step,0,.122,.154,coal,20)
   p.sphere(0,4.044,0,.133,.223,.133,gold,20,10,7)
   p.rod([-.733,3.46,0],[.733,3.46,0],.052,oak,1,8)
   lantern(p,f*.451,3.16,.073,.773)
   roundel(p,0,1.312,.132,1.111)
   for(let side of signs)p.beam([0,1.412,-.077],[side*.492,-.156,-.304],.117,.126,oak)
  })
  w.obstacle(x,z,.254,3.947);w.shade(x,z,1.026,.471)
  A.card(x,1.467+y,z-.069,1.006,1.998,.11*f,cream,f===1?54:53,.028,.144)
  const offset=f*5.928,b=140.633+f*.544,h=w.field(offset,b)
  p.at(offset,h,b,-f*1.216,()=>{
   if(f<0)gearStand(p)
   else{
    crate(p,-.388,.012,0,1.027,.037)
    barrel(p,.664,-.032,0,1.034,.286)
    for(let j=-2;j<=2;j++){
     p.rod([.671,.774,0],[.654+j*.138,2.224+j*.136,.1*cos(j)],.039,wood,1,7)
     p.sphere(.654+j*.138,2.224+j*.136,.1*cos(j),.053,.064,.052,gold,20,7,5)
    }
    p.matrix(-.447,1.222,.104,-.23,0,.224,1,()=>roundel(p,0,0,0,.774))
   }
  })
  w.rect(offset,b,2.363,1.034,-f*1.216,1.621);w.shade(offset,b,1.246,.472)
 }
 flagline(p,[-3.652,3.912,136.412],[3.652,3.912,136.412],12,[0xd94825,0xffca48,0x367c92,0xeed990],.628,.551)
 // Faces the village entrance, visible on the walk back down the path.
 const {x,z}=yardBoard
 p.at(x,w.field(x,z),z,PI-.169,()=>{
  p.box(0,.967,.338,1.086,.647,.114,wood,1)
  for(let f of signs){
   p.box(0,.963+f*.357,.333,1.291,.097,.18,oak,1)
   p.beam([.374*f,.744,.441],[-.374*f,1.184,.441],.063,.039,cream,3)
  }
  p.hoop(0,.966,.46,.201,.021,gold,20)
 })
}

let masks=[]
export function trainingEffigy(kind){
 if(masks[kind])return masks[kind]
 const p=new Pen(),pos=skeleton(),r=rng(39),armor=kind===1,cloth=[0xcc3d24,0x29578f,0x2a8167][kind]
 pos.forEach(v=>v.set(0,0,0))
 pos[0].set(0,.224,0);pos[1].set(0,.121,0);pos[2].set(0,.896,0)
 p.cyl(0,-.128,0,.352,.159,wood,1,16,.321)
 p.cyl(0,-.057,0,.333,.082,coal,20,16)
 for(let j=0;j<10;j++){
  let a=j*TAU/10
  p.sphere(.332*cos(a),-.049,.332*sin(a),.023,.023,.023,gold,20,7,4)
 }
 p.cyl(0,.201,0,.089,.491,coal,20,12)
 p.bone=1
 p.rings(0,0,0,[[.046,.122],[.053,.226],[.247,.202],[.561,.304],[.701,.325],[.762,.269],[.833,.121]],
  wood,1,19,2.617,1.197)
 p.cyl(0,.858,0,.094,.316,oak,1)
 for(let h of [.124,.236,.768])p.cyl(0,h,0,h<.3?.239:.274,.066,armor?steel:cloth,armor?20:23,17)
 if(armor){
  for(let j=0;j<10;j++)p.at(0,0,0,j*PI/5,()=>{
   p.beam([0,.296,.231],[0,.716,.314],.172,.063,steel,20)
   p.sphere(0,.363,.286,.019,.021,.017,gold,20,8,5)
  })
 }
 roundel(p,0,.546,.316,.526)
 for(let f of signs){
  let id=f<0?4:7
  p.bone=id;pos[id].set(.247*f,.661,0)
  p.rod([-.063*f,0,0],[.429*f,0,0],.092,wood,1,12,.068)
  p.rod([.034*f,0,0],[.149*f,0,0],.131,cream,23,14,.125)
  p.rod([.306*f,0,0],[.457*f,0,0],.096,coal,20,13,.099)
  p.sphere(.47*f,0,0,.116,.112,.116,cloth,23,14,7)
  p.sphere(.572*f,0,0,.038,.052,.052,gold,20,8,5)
 }
 p.bone=2
 p.sphere(0,.213,0,.242,.243,.22,wood,1,19,12)
 for(let f of signs){
  p.sphere(.081*f,.174,.213,.021,.047,.021,coal,0,10,6)
  p.rod([.032*f,.21,.214],[.149*f,.249,.177],.013,coal,0,8)
 }
 p.sphere(0,.121,.22,.046,.056,.082,0xf79839,0,12,6)
 p.cyl(0,.294,0,.253,.105,cloth,23,21,.226)
 p.cyl(0,.364,0,.421,.056,armor?steel:oak,armor?20:1,22,.379)
 p.rings(0,.369,0,[[0,.377],[.066,.282],[.191,.174],[.231,.062],[.234,0]],armor?steel:wood,armor?20:1,22)
 p.sphere(0,.623,0,.063,.114,.067,cloth,23,9,6)
 if(!armor)for(let i=0;i<22;i++){
  const a=i*TAU/22
  p.rod([.172*sin(a),.021,.172*cos(a)],[.247*sin(a),r(-.128,.003),.253*cos(a)],.018,cream,0,5,.006)
 }
 for(let f of signs){
  p.bone=f===1?16:19
  pos[p.bone].set(0,f===1?1.21:.727,-.208)
  p.tube([[0,0,0,.052,.018],[.12*f,-.021,-.09,.041,.015],[.23*f,-.163,-.113,.061,.013],[.37*f,-.199,-.166,.014,.009]],cloth,23,7)
 }
 return masks[kind]={geo:p.toGeo(),pos,ink:.0061,scale:1}
}
export function effigyMotion(r,u,t){
 const s=r.rot,hit=smooth(.247,0,u.lastHit)
 let tilt=u.breakTime?.466:0
 let swing=u.stroke||0
 s[0].x=u.tipped||-.393*smooth(0,.66,u.air)*cos(u.air*1.631)
 s[0].z=u.rolled||0
 s[1].x=.048*sin(2.11*t)-.318*hit+tilt
 s[1].z=.051*cos(2.81*t)+.13*hit*sin(17*t)
 s[1].y=.082*cos(2.113*t)+swing*TAU
 s[2].x=.063*sin(4.694*t)-.291*hit+tilt*.51
 for(let f of signs){
  const id=f===1?7:4
  s[id].z=f*(-.249+sin(t*2.414+f)*.14-.76*tilt+.32*hit+.31*swing)
  s[id].y=f*(-.451-.344*hit-.044*cos(t*2.7))*(1-clamp(swing*1.17))
  s[f===1?16:19].x=.241*sin(9*t+f)-.362*hit
  s[f===1?16:19].z=.37*sin(4.83*t+f)
 }
 r.update()
}

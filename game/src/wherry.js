import {PI,TAU,sin,cos,smooth,tint,rng,mix} from './math.js'
import {bronze,birch,white,ink,iron,honey,both,brass,fabric,stitch,stud,words,arc,string} from './antique.js'

const cedar=0xc5ac98,faded=0x9e8980,dark=0x675353,hull=0xcdc4bc,cloth=0xffbb37
// The boat was left on the mud at an angle. Sweep each board from the
// squared transom to its own bevel on the curved stem.
function planks(t,v,f,d=0){
 const arc=t*t
 const bow=smooth(.481,1,t)
 const rail=.312*(v-.333)
 const breadth=.672+rail-.312*arc-.521*bow**1.531
 const x=2.106*t+.219*t*v
 const z=f*(Math.max(0,breadth)+d)
 const y=.022+.837*v+.141*arc+.221*bow+.08*v*bow+z*.118
 return [x,y,z]
}
function rib(p,side,h,w,c,id){
 for(let f of both){
  const rail=arc(-1,1,26,t=>[...planks(t,h,f,side),w,w*.88])
  p.tube(rail,c,id,8,.42,3.21)
 }
}
export function yellowKnot(p,x,y,z,s=1,fray=false){
 p.matrix(x,y,z,0,0,-.176,s,()=>{
  p.sphere(0,0,0,.109,.081,.093,cloth,52,16,10,([x,y,z],a)=>[x,y+.012*sin(a*3),z])
  for(let j=0;j<3;j++){
   let off=(j-1)*.049
   p.matrix(off,.019,.004,-.39,.092,-.13*(j-1),[.53,.81,1],()=>p.hoop(0,0,0,.103,.024,cloth,52,18))
  }
  for(let f of both){
   const path=(u,t,d)=>{
    const a=(u-.5)*(.166+.029*sin(t*7)),b=fray?.045*(sin(u*46)+.663*cos(u*64)):0
    const v=.198*sin(t*2.25)+.185*t*t+.026*sin(8*t)
    return [.411*t*t+a+.135*t*f+.119*sin(t*4.1),-.072-t*(f>0?.515:.719)-.042*sin(t*5.74)+(b-.082*Math.abs(u-.42))*t**5,.077+.074*f*t+v+a*.46*sin(8*t)+.024*sin(u*10+t*4.179)+d]
   }
   fabric(p,19,15,path,(u,t)=>tint(cloth,.755+t*.154+.146*sin(9*u+3*t)),52,.007,1,.939)
   stitch(p,t=>path(.092,t,.008),17,.0033)
  }
 })
}
export function ferry(p){
 const r=rng(28132)
 const plank=[0xbfa48e,0x988473,0xcbbbab,0xa89888,0xdbc3a1]
 for(let f of both){
  for(let j=0;j<5;j++){
   const d=.016*(j%2)
   for(let inside of [false,true]){
    p.grid(28,3,(u,v)=>{
     const h=(j+v)/5,t=u*2-1
     const [x,y,z]=planks(t,h,f,inside?-.083:d+(v===0||v===1?-.017:0))
     const color=inside?tint(cedar,.386+.477*h):tint(plank[j],(.613+.35*h)*(.931+.081*sin(7*t+j*.417)))
     p.v(x,y,z,u*3.91,v*.687+j*.18,birch,color)
    },inside?f>0:f<0)
    if(!inside)p.grid(28,1,(u,v)=>{
     p.v(...planks(u*2-1,j*.2,f,mix(-.081,d+.008,v)),u,v*.11,1,dark)
    },f>0)
   }
  }
  p.grid(28,1,(u,v)=>p.v(...planks(u*2-1,1,f,.028-.137*v),u*4,v,birch,hull),f<0)
  for(let [j,t] of [-.916,-.746,-.441,-.138,.148,.41,.647,.827].entries()){
   const strip=(j===1||j===5)
   const points=arc(.03,1.021,9,h=>[...planks(t,h,f,strip?.024:-.077),strip?.062:.053,strip?.023:.056])
   p.tube(points,strip?iron:faded,strip?20:1,7,.64,1,[1,0,0])
   for(let i=0;i<5;i++){
    const [x,y,z]=planks(t,(i+.416)/5,f,strip?.046:.024)
    stud(p,x,y,z,strip?.028:.018,strip?brass:iron,20)
   }
  }
 }
 p.grid(26,1,(u,v)=>{
  const a=planks(2*u-1,0,v===1?1:-1)
  p.v(...a,u*3,v,1,dark)
 })
 // Uneven bottom slats, planked stern and the rower's bench.
 for(let j=-2;j<=2;j++)p.grid(22,1,(u,v)=>{
  const t=u*1.871-.95,[x,y,z]=planks(t,.217,1,-.102)
  p.v(x,y+.013*(j%2),z*(j+v*.97-.5)/2.52,u*3,v*.47,birch,tint(cedar,.589+.088*sin(5*j)))
 },true)
 for(let i=0;i<5;i++){
  const [x,y,z]=planks(-1,(i+.5)/5,1,.028)
  p.matrix(x,y-z*.118,0,-.119,-PI*.5,.225,1,()=>p.box(0,0,0,z*2,.183,.074,faded,birch))
 }
 for(let t of [-.58,.128,.636]){
  const [x,y,z]=planks(t,.69,1,-.05)
  p.matrix(x,y-z*.118,0,-.118,-PI*.5,0,1,()=>{
   p.box(0,0,0,z*2,.095,.338,hull,birch)
   for(let f of both){
    p.box(f*(z-.074),-.172,0,.061,.386,.261,dark,1)
    stud(p,f*(z-.074),.051,.082,.021,iron)
   }
  })
 }
 rib(p,0,1.021,.049,cedar,birch)
 rib(p,.016,.818,.023,iron,20)
 rib(p,.005,.139,.036,dark,1)
 const top=planks(1,1,1)
 p.beam([2.089,.301,0],[top[0]+.041,top[1]+.176,0],.153,.181,faded,1)
 for(let f of both){
  p.tube(arc(-1,1,19,t=>[...planks(t,.013,f,.01),.026]),ink,1,5)
  p.tube(arc(0,1,9,t=>[...planks(-1,t,f,.008),.068]),iron,20,7)
 }
 p.box(2.351,1.434,0,.163,.091,.157,iron,20)
 // Short section of rail with a returned passenger's signal knot.
 for(let t of [-.752,-.365,.018]){
  const [x,y,z]=planks(t,.88,1,.041)
  p.box(x,y+.197,z,.129,.802,.143,cedar,1)
  for(let k=0;k<2;k++){
   p.box(x,y+.398*k,z,.141,.078,.165,iron,20)
   stud(p,x,y+.398*k,z+.084,.022,brass)
  }
 }
 const ends=[-.807,.098].map(t=>{const [x,,z]=planks(t,.88,1,.051);return [x,1.342-.127*t,z]})
 p.beam(...ends,.135,.139,hull,1)
 yellowKnot(p,-1.696,1.327,.739,1.201,true)
 // The top line is visible from the bank. The remaining notches run down
 // the side, under a length of split mooring rope.
 p.at(.706,.621,.853,.027,()=>{
  p.box(0,0,0,1.048,.314,.057,dark,1)
  p.box(0,.006,.044,1.027,.287,.04,0xffeacc,birch)
  words(p,2,0,.007,.067,.861,.269,-.024)
  for(let f of both)for(let s of both)stud(p,f*.482,s*.106,.067,.018,iron)
 })
 for(let i=0;i<18;i++){
  const [x,y,z]=planks(-.29+i*.012,.647,1,.042)
  p.rod([x,y,z],[x+.019,y-r(.047,.162),z-.034],.006,ink,0,5)
 }
 // Oar, bronze oarlock, coil of rope and knots.
 p.matrix(.091,1.061,-.313,.211,.315,.238,1,()=>{
  p.rod([-1.94,0,0],[1.881,0,0],.045,cedar,1,13,.047)
  p.rod([-1.96,0,0],[-1.527,0,0],.053,dark,23,12)
  p.rod([1.142,0,0],[1.277,0,0],.061,iron,20,14)
  p.tube([[1.16,0,0,.047],[1.422,0,0,.051,.108],[2.012,0,0,.034,.149],[2.092,0,0,.032,.098],[2.115,0,0,0]],honey,birch,12,.81,1.1,[0,1,0])
 })
 p.matrix(.061,1.066,-.31,0,PI*.5+.315,0,1,()=>p.hoop(0,0,0,.089,.021,white,bronze,18))
 p.beam([-.04,.751,-.564],[.061,.993,-.31],.051,.059,iron,20)
 const spiral=arc(0,TAU*4.39,110,(a,t)=>[.678+(.11+.269*t)*sin(a),.298+.022*sin(a*.4),(.13+.226*t)*cos(a),.033])
 p.tube(spiral,0xc68855,23,7,1,13)
 string(p,[[2.358,1.343,.032],[2.316,1.219,.142],[2.089,.798,.482],[1.929,.508,.61],[1.461,.157,.491],[.863,.412,.276],[.437,.248,.163]],.027,0xa7805c)
}


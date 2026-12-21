// A tree-house cut into the oldest tree in the valley. The open window has
// three planes: a curved landscape, rail and ivy, then the inner woodwork.
import {TAU,PI,sin,cos,rng,tint} from './math.js'
const gold=0xd29141,hi=0xfdce68,wood=0xc68c62,dark=0x664533,bronze=0xbb7640
const sides=[-1,1]
function leafSprig(p,x,y,z,f,scale,seed){
 p.matrix(x,y,z,.23*seed(0,1),.14*f,f*.9,scale,()=>{
  p.tube([[0,0,0,.012],[0,.17,.04,.008],[0,.34,.066,.001]],0x5b6523,23,6)
  for(let j=0;j<5;j++){
   const a=j*2.45,rate=1-j*.11
   const leaf=seed(0,1)>.53?0x9aaa34:0x3f7e43
   p.matrix(0,j*.056+.046,.043,a*.06,a,.63*(j%2?-1:1),rate,()=>{
    const make=(u,v)=>{
     const r=sin(v*PI)**.713
     return [(.167*u-.082)*r,.264*v,.044*sin(PI*v)+.116*v*v-.038*r*Math.abs(u-.5)*2]
    }
    p.grid(4,7,(u,v)=>p.v(...make(u,v),u,v,23,tint(leaf,(u<.5?.917:1.067)*(.47+v*.791))))
    p.tube([[...make(.5,.044),.004],[...make(.5,.53),.004],[...make(.5,.947),0]],0xded852,23,4)
   })
  }
 })
}
function knot(p,x,y,z,length,k){
 const seed=rng(k*133+3)
 const path=v=>[x+.142*sin(v*11+1.3*k)+.079*sin(v*16+k),y-v*length,z+.142*cos(v*8.1+k)+.066*v]
 p.tube(Array.from({length:17},(_,j)=>[...path(j/16),.037*(1-j/19)]),0x707126,8,7)
 for(let i=0;i<length*5.8;i++){
  const v=i/(length*5.8)
  leafSprig(p,...path(v),i%2?-1:1,seed(.511,1.15)*(1.13-v*.617),seed)
 }
 const [a,b,c]=path(1)
 for(let i=0;i<4;i++){
  const u=a+.088*sin(i*4.6+k),v=b+.15*cos(i*6.27+1.25*i),w=c+.083*cos(i*3.4)
  p.rod([a,b+.161,c],[u,v,w],.012,0x60971d,23,6)
  p.rings(u,v,w,[[-.114,.062],[-.081,.047],[-.054,.061],[-.033,.063],[.005,.048],[.026,.01]],0xffe3a1,22,11,1,1,0,([x,y,z],a,j)=>[x,y+(j<2?.021*cos(5*a):0),z])
  p.sphere(u,v-.112,w,.022,.028,.022,0xffbf3e,21,7,4)
 }
}
export function arbor(p,tools){
 const {vase,candle,root,drape,lantern,stack}=tools
 const seed=rng(8935)
 p.grid(46,12,(u,v)=>{
  const a=(u-.5)*2.561
  if(tools.room){
   // Recess the second gallery behind the modeled arch. Steer the
   // projection toward the stairs, keeping the foreground rug off the wall.
   const x=8.7*sin(a),y=-.59+7.65*v
   p.v(x,y,-1.16-7.95*cos(a),.5+.053*x,.399+.594*v,62,0xfff4ef)
  }else p.v(13.169*sin(a),-2.491+14.315*v,-1.69-11.61*cos(a),u,v,62,0xf6faff)
 })
 // Footing, beams and the gallery outside the window.
 p.box(0,.091,-5.911,13,.216,4.4,0xbb7753,1,5,2)
 for(let k=-12;k<=12;k++){
  if(tools.room&&Math.abs(k)<6)continue
  const x=k*.556,z=-6.4+.044*x*x
  p.rings(x,.06,z,[[0,.136],[.215,.103],[.311,.111],[.451,.069],[.845,.083],[.898,.125],[1.024,.119]],wood,1,9)
  p.cyl(x,.955,z,.134,.024,gold,20,9)
  p.box(x,1.116,z,.615,.115,.256,wood,1)
 }
 p.box(0,.109,-4.85,10.71,.75,.592,dark,1,4,.366)
 p.box(0,.479,-4.633,9.16,.174,.768,wood,1,4.37,.28)
 p.box(0,.516,-4.244,9.11,.043,.047,gold,20)
 p.box(0,.177,-4.527,7.66,.329,.118,wood,1,3.612,.36)
 for(let i=-7;i<=7;i++){
  const x=i*.454
  p.matrix(x,.197,-4.423,0,0,.785,.983,()=>{
   p.box(0,0,0,.195,.195,.046,bronze,20)
   p.box(0,0,.021,.129,.129,.028,0x1b433c,23)
   p.box(0,0,.039,.071,.071,.026,hi,20)
  })
 }
 for(let f of sides){
  p.box(f*4.621,3.932,-4.932,1.96,8.343,.426,wood,1,1.45,3.12)
  root(p,f*3.792,-4.357,f,1.092)
  // A carved arch formed by growth rings.
  for(let j=0;j<5;j++){
   const r=.066+j*.051
   const path=Array.from({length:35},(_,i)=>{
    const a=(i/34)*PI*.546
    return [f*(3.46+.336*j)*cos(a),.522+(4.243+.367*j)*sin(a),-4.482-.097*j+.128*cos(a*5+j),r*(1+.18*cos(a*12+j))]
   })
   p.tube(path,j===0?gold:j===1?dark:wood,j===0?20:8,10,.307,1.861)
  }
  p.tube([[3.434*f,.071,-4.632,.296],[3.183*f,1.763,-4.529,.283],[2.991*f,2.956,-4.497,.203],[3.327*f,4.237,-4.46,.141],[4.731*f,5.077,-4.337,.087]],wood,8,12)
  // Carved capitals and glass charms hang from the boughs.
  for(let j=0;j<3;j++){
   const x=f*(.733+j*.988),a=4.028-j*.337,y=3.397-j*.349-.161*sin(j*6+f)
   p.rod([x,5.163,-4.346],[x,y,-4.343],.015,gold,20,6)
   p.hoop(x,y,-4.334,.142,.019,hi,20,18)
   p.rings(x,y,-4.332,[[-.196,0],[-.037,.066],[.073,.047],[.166,0]],j===0?0x85fbe4:0xffae32,21,7)
   for(let u=y+.294;u<a;u+=.22)p.sphere(x,u,-4.346,.037,.042,.037,hi,20,7,4)
  }
  drape(p,f*3.196,.806,-4.361,1.267,4.91,f,0x0b695c)
  lantern(p,3.643*f,2.393,-3.865,1.01)
  vase(p,2.562*f,.57,-4.452,1.046,f+2)
  for(let k=0;k<3;k++)candle(p,(1.098+.194*k)*f,.572,-4.473+.048*sin(k),.981+.15*k)
  for(let j=0;j<12;j++){
   const u=.412+j*.222,a=.43*j
   leafSprig(p,f*u,.54+.076*cos(a),-4.913,f,seed(.53,1.011),seed)
  }
  for(let i=0;i<5;i++)knot(p,(3.657-.386*i)*f,4.512+.161*i,-4.082,2.41-.479*i+.293*cos(i*7+f),i+6*f+16)
 }
 stack(p,1.943,.583,-4.434,.14,3)
 p.box(0,6.599,-4.992,10.014,3.178,.464,0x8e6253,1,3,1)
 p.box(0,5.142,-4.536,10.018,.332,.813,wood,1,3.664,.47)
 p.hoop(0,4.331,-4.159,.484,.068,gold,20,39)
 p.hoop(0,4.331,-4.143,.35,.025,hi,20,36)
 for(let j=0;j<8;j++){
  const a=j*TAU/8
  p.matrix(.341*cos(a),4.331+.341*sin(a),-4.089,0,0,a,1,()=>p.sphere(0,0,0,.201,.068,.053,0xfbd77f,20,11,6))
 }
 p.sphere(0,4.331,-4.123,.166,.167,.092,0x89ffe8,21,16,8)
}
export function footplate(p){
 // Aged bronze threshold set into the worn rugs.
 for(let j=0;j<28;j++){
  const a=j*TAU/28
  p.matrix(1.26*sin(a),.041,2.814+.633*cos(a),0,a,0,1,()=>{
   p.box(0,0,0,.066,.022,.099,gold,20)
   p.sphere(0,.019,.011,.021,.015,.031,0x88ddec,21,7,4)
  })
 }
 for(const [d,c] of [[1,bronze],[.91,gold],[.84,hi]]){
  p.tube(Array.from({length:67},(_,j)=>[d*1.26*sin(j*TAU/66),.032,2.814+d*.636*cos(j*TAU/66),.022]),c,20,6)
 }
}

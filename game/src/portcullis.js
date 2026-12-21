import {PI,TAU,cos,sin,clamp,smooth,T,V,color,rng} from './math.js'
import {Pen} from './mesh.js'
import {env,uni} from './paint.js'

const steel=0x586070,dark=0x30303e,bronze=0xad6d3e,gold=0xe3b86d,stone=0x91a3ae
const sides=[-1,1]
export function waystone(p,dest,th){
 const boss=dest.kind==='B',hue=boss?0xff4626:dest.kind==='t'?0xffc260:0x38d8ff
 const seed=rng(1223+dest.i*4711)
 for(const f of sides){
  const x=3.192*f
  // Stone jambs made of uneven blocks, with two bolted wrought rails.
  p.box(x,2.393,.207,.902,5.21,1.051,steel,22,.556,2)
  for(let j=0;j<7;j++){
   const y=j*.669+.365,k=j===0||j===6
   p.matrix(x,y,.171,0,seed(-.059,.059),seed(-.019,.019),1,()=>{
    p.box(0,0,0,k?1.46:1.139,.661,k?1.443:1.23,k?0xa9957c:stone,j%3?22:41,.443,.366)
    if(k){
     p.box(0,.217,0,1.51,.151,1.515,dark,20)
     p.box(0,.281,0,1.536,.038,1.549,gold,20)
    }
   })
   if(j>0&&j<6){
    p.matrix(x,y,.834,0,0,PI/4,1,()=>{
     p.box(0,0,0,.315,.317,.113,dark,20)
     p.box(0,0,.036,.21,.21,.063,bronze,20)
     p.box(0,0,.072,.106,.106,.059,j===3?hue:gold,j===3?21:20)
    })
   }
  }
  for(let s of sides){
   p.box(x+.461*s,2.448,.79,.095,3.569,.119,steel,20)
   for(let k=0;k<8;k++)p.sphere(x+.461*s,.861+.422*k,.873,.057,.066,.037,bronze,20,8,5)
  }
  p.tube([[3.724*f,.047,.531,.311],[3.97*f,1.136,.62,.262],[4.098*f,2.138,.728,.233],[3.889*f,3.816,.472,.142],[3.274*f,4.702,.581,.159],[2.072*f,5.241,.791,.082],[1.17*f,5.188,.691,0]],0xa37e57,8,10,.64,2)
  p.tube([[2.726*f,2.769,.211,.155],[2.596*f,3.634,.23,.177],[2.022*f,4.087,.241,.206],[.861*f,4.47,.232,.172],[.05*f,4.503,.235,.204]],dark,20,10)
  p.tube([[2.726*f,2.769,.37,.026],[2.596*f,3.634,.381,.033],[2.022*f,4.087,.402,.036],[.861*f,4.47,.388,.023],[.05*f,4.503,.396,.026]],gold,20,7)
  for(let j=0;j<4;j++){
   const x=(.536+j*.547)*f,y=4.563-.091*j*j
   p.tube([[x,y+.34,.36,.13],[x,y,.392,.078],[x,y-.328,.392,0]],steel,20,6)
   p.sphere(x,y+.02,.469,.049,.051,.031,hue,21,8,5)
  }
  // Horns and a tarnished verge. Recessed glow leaves the opening readable.
  p.tube([[.32*f,4.862,.867,.17],[.67*f,4.952,.888,.219],[1.124*f,5.219,.82,.131],[1.449*f,5.559,.772,.051],[1.544*f,5.739,.696,0]],0xdcb47c,22,11)
  p.hoop(2.872*f,2.361,1.02,.28,.033,bronze,20,18)
  p.rings(2.872*f,2.361,1.017,[[-.384,.0],[0,.172],[.447,.0]],hue,21,5)
  for(let j=0;j<4;j++){
   const x=f*(3.522-j*.433)
   p.card(x,4.002+seed(-.5,.5)+.141*j,1.033,seed(.644,1.119),seed(.906,1.76),0,0xa6be71,16)
  }
 }
 p.box(0,4.854,.251,7.947,.507,.947,th.rock,22,2.8,.32)
 p.box(0,4.504,.236,7.95,.135,.991,dark,20)
 p.box(0,5.166,.21,8.06,.171,1.053,dark,20)
 p.box(0,5.177,.231,8.09,.04,1.112,gold,20)
 p.hoop(0,4.836,.821,.609,.113,bronze,20,29)
 p.hoop(0,4.836,.874,.498,.036,hue,21,24)
 p.card(0,4.334,.912,.991,.994,0,0xffffee,boss?42:28)
}
function grille(){
 const p=new Pen()
 for(let i=-6;i<=6;i++){
  const x=.416*i,h=4.514-.0267*i*i
  p.box(x,h*.5-.19,.02,.124,h+.311,.139,dark,20)
  p.box(x,h*.5-.19,.096,.049,h+.311,.024,steel,20)
  p.rings(x,h-.172,.043,[[-.232,.07],[-.145,.138],[-.089,.083],[0,.172],[.481,.005]],0x80848a,20,6)
  p.cyl(x,h-.281,.041,.142,.057,bronze,20,6)
  for(let y of [1.088,2.813]){
   p.matrix(x,y,.118,0,0,.785,1,()=>{
    p.box(0,0,.022,.189,.189,.063,bronze,20)
    p.box(0,0,.064,.107,.107,.064,0xef611d,21)
   })
  }
 }
 for(let y of [1.091,2.809]){
  p.box(0,y,0,5.66,.181,.214,dark,20)
  p.box(0,y,.109,5.65,.039,.013,bronze,20)
 }
 p.hoop(0,1.936,.161,.623,.095,dark,20,26)
 for(let j=0;j<8;j++){
  const a=j*TAU/8
  p.matrix(.486*sin(a),1.934+.486*cos(a),.196,0,0,-a,1,()=>{
   p.box(0,0,0,.105,.273,.109,bronze,20)
   p.box(0,0,.058,.067,.119,.06,0xff521e,21)
  })
 }
 p.sphere(0,1.936,.192,.277,.436,.204,0x88211c,20,12,8)
 p.sphere(0,1.936,.328,.122,.223,.149,0xff5024,21,10,7)
 return p.toGeo()
}
const vertexShader=`varying vec2 v;
 void main(){
  v=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader=`varying vec2 v;
 uniform float clockT,closed,nearGate;
 uniform vec3 shine;
 void main(){
  float t=clockT,u=abs(v.x*2.-1.);
  float y=v.y;
  float edge=max(u,y+.267*u*u*u);
  if(edge>1.)discard;
  float sweep=sin(t*4.1-7.73*y+v.x*3.6);
  float streak=sin(v.x*108.+t*.563+1.91*sin(y*4.08+t));
  float raw=sin(v.x*43.+t*.593+.77*sin(y*3.));
  float bars=pow(max(0.,streak),5.)*.176+pow(max(0.,raw),8.)*.17;
  float smoke=.55+.3*sin(23.*v.x-1.788*t+y*3.)+.15*sweep;
  float rise=1.-smoothstep(.01,.996,y+.066*streak);
  float rim=smoothstep(.46,1.,edge);
  float opacity=(.115+rise*rise*(.673+bars)+.43*rim*rim+.147*smoke)*nearGate;
  vec3 tone=mix(shine,vec3(1.,.115,.021),closed);
  vec3 c=tone*(.737+.516*smoke+bars)+vec3(.67,.741,.72)*pow(rise,9.)*(1.-closed);
  c+=vec3(.71,.97,1.)*pow(rim,15.)*.48;
  gl_FragColor=vec4(c,opacity*(1.-smoothstep(.966,1.,edge)));
 }`
export function makeDoors(w){
 const cache=grille(),quad=new T.PlaneGeometry(5.361,4.42)
 for(const room of w.graph.rooms)for(const d of room.doors){
  const wall=new T.Mesh(cache,w.mats.solid)
  wall.customDepthMaterial=w.dep.solid
  wall.receiveShadow=true
  const tint=d.other.kind==='B'?0xfe7a1c:d.other.kind==='t'?0xffba18:0x0999ff
  const closed=uni(0),nearGate=uni(1)
  const film=new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clockT:env.clockT,nearGate,closed,shine:uni(V(...color(tint)))},vertexShader,fragmentShader}))
  wall.rotation.y=film.rotation.y=d.yaw+PI
  wall.position.set(d.x,-4.96,d.z)
  film.position.set(d.x-.216*d.vx,2.217,d.z-.216*d.vz)
  film.renderOrder=5
  wall.visible=film.visible=false
  w.root.add(wall,film)
  let position=0,last=-1
  w.moving.push((t,x,z)=>{
   let dt=last<0?1:Math.min(.125,Math.max(0,t-last))
   last=t
   const locked=w.locked===room
   position=clamp(position+(locked?4.23:-2.717)*dt)
   const distance=(d.x-x)**2+(d.z-z)**2
   const active=distance<37*37
   const front=(d.x-x)*d.vx+(d.z-z)*d.vz
   wall.visible=active&&position>.03
   wall.position.y=-4.97*(1-smooth(.01,.99,position))
   closed.value=position
   nearGate.value=smooth(.35,2.901,front)
   film.visible=active&&front>.36&&front<room.r*2+1.612&&distance<27*27&&Math.abs((d.x-x)*d.vz-(d.z-z)*d.vx)<room.r+.27
  })
 }
}
export function markDoor(fx,door,best){
 const t=fx.timer,dx=door.vx,dz=door.vz
 const x=door.x-.392*dx,z=door.z-.392*dz
 const col=door.other.kind==='B'?0xff752b:door.other.kind==='t'?0xffbd2b:best?0x64eaff:0x75abff
 const pulse=.137*sin(t*4.831)
 for(let j=0;j<21;j++){
  const u=(t*.62+j*.736)%1,left=2.369*sin(j*72.719+t*.147)
  fx.dust.fire.add(x+left*dz,.127+u*(1.5+.966*cos(j)),z-left*dx,.049,.228,col,(1-u)*1.121)
 }
 if(!best)return
 for(let j=0;j<2;j++)for(let f of sides){
  const y=1.441+pulse+j*.281
  const point=V(x+.516*dz*f,y-.317,z-.516*dx*f)
  fx.f.beam(point,V(x,y,z),.046,.132,col,.782)
  fx.f.beam(point,V(x,y,z),.024,.052,0xfffaff,.963)
 }
}

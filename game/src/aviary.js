import {PI,TAU,HALF,sin,cos,smooth,abs,min,max,clamp,mix,dist,turn,atan2,rng} from './math.js'
import {Pen} from './mesh.js'
import {Rig,skeleton,groundShade} from './rig.js'

// Each wing folds in three places. Coverts overlap the flight feathers so the
// underside is still visible when the bird banks in front of the player.
function bird(morph){
 const p=new Pen(),pos=skeleton()
 pos.forEach(v=>v.setScalar(0))
 const [breast,back,neck,cap,band,pin]=[
  [0xfff6dc,0xf2ebe1,0xe4e8ed,0xfffaf6,0xc5c8d6,0xacb8d1],
  [0xb6c4d3,0x91a4c3,0x598997,0x526186,0x3c3961,0x444664],
  [0xf5eee6,0xcf9d78,0xa86845,0xab643e,0xfbe8c8,0x7a544c],
  [0xfff6ee,0xd5deef,0xfffafe,0xfffaf6,0x9eb3cb,0x293d59],
  [0xffefc7,0x355aa2,0xf69358,0x24366e,0x61e4ec,0x142343]
 ][morph],foot=0xf08559
 pos[0].set(0,.129,0)
 p.rings(0,0,0,[[-.083,.009,.018,0,.026],[-.071,.051,.081,0,.021],[-.037,.076,.117,0,.017],
  [.009,.082,.141,0,-.011],[.037,.075,.124,0,-.021,back],[.062,.063,.086,0,.007,back],[.076,.021,.042,0,.049,back]],breast,0,13)
 p.bone=1
 pos[1].set(0,.016,.084)
 p.rings(0,0,0,[[-.031,.058,.047,0,-.019],[.013,.063,.061,0,-.012],[.056,.057,.048,0,.004,neck],[.113,.039,.041,0,.025,neck],[.122,.033,.029,0,.029,neck]],breast,0,11)
 p.bone=2;pos[2].set(0,.111,.03)
 p.sphere(0,.005,0,.049,.049,.056,cap,0,13,8)
 p.tube([[0,.002,.038,.016,.014],[0,.001,.066,.014,.011],[0,-.011,morph===3?.143:.098,.002,.002]],morph===3?0xffac39:0xd78047,0,8)
 p.sphere(0,.009,.054,.012,.011,.015,0xffe3b6,0,7,5)
 for(let f of [-1,1]){
  p.sphere(.043*f,.012,.014,.007,.013,.013,0xffb957,0,8,5)
  p.sphere(.047*f,.013,.016,.006,.009,.009,0x251d36,0,8,5)
  p.sphere(.051*f,.016,.018,.002,.003,.003,0xfff5dd,21,6,4)
  p.bone=f===1?13:10
  pos[p.bone].set(.032*f,-.058,0)
  p.rod([0,.011,-.018],[0,-.066,.003],.0083,foot,0,6,.006)
  for(let k=-1;k<=1;k++)p.rod([0,-.061,.001],[k*.024,-.071,k?.034:.051],.0064,foot,0,6,.003)
  p.bone=2
 }
 if(morph===4){
  p.bone=1
  p.cyl(0,.064,.009,.063,.029,0x9b1c2b,23,11)
  p.sphere(0,.064,.068,.024,.026,.012,0xffca49,20,8,5)
 }
 p.bone=24;pos[24].set(0,.024,-.089)
 for(let j=-3;j<=3;j++){
  const reach=morph===4?.209+.182*(abs(j)/3)**3:.188-abs(j)*.006
  p.tube([[j*.007,0,0,.018,.026],[j*.018,.017,-.092,.008,.024],
   [j*.025,.035,-reach+.027,.005,.022,pin],[j*.026,.047,-reach,.001,.016,pin]],back,0,7,1,1,[0,1,0])
 }
 for(let f of [-1,1]){
  const id=f===1?7:4
  p.bone=id;pos[id].set(.059*f,.039,.041)
  p.sphere(.054*f,-.003,-.043,.073,.026,.081,back,0,10,6)
  for(let j=0;j<5;j++){
   const x=j*.024*f
   p.tube([[x,.004,-.008,.018,.022],[x+.013*f,.009,-.067,.017,.027],
   [x+.021*f,-.004,-.099,.014,.027,band],[x+.029*f,-.013,-.123,.009,.021,back],[x+.034*f,-.024,-.123,.002,.011]],back,0,7,1,1,[0,1,0])
  }
  p.bone=id+1;pos[id+1].set(.103*f,.002,-.006)
  p.sphere(.058*f,0,-.039,.085,.017,.061,back,0,10,5)
  for(let j=0;j<5;j++){
   const x=j*.023*f
   p.tube([[x,-.003,0,.017,.021],[x+.028*f,.003,-.068,.011,.027],
    [x+.049*f,-.008,-.096,.007,.023,band],[x+.054*f,-.019,-.116,.004,.016,pin],[x+.061*f,-.024,-.13,.001,.008,pin]],back,0,6,1,1,[0,1,0])
  }
  p.bone=id+2;pos[id+2].set(.094*f,-.004,-.012)
  for(let j=0;j<6;j++){
   const x=(morph===3?.282:.191)-j*(morph===3?.038:.022),v=-.029-.023*j
   p.tube([[.0,-.004,-j*.011,.012,.022],[.47*x*f,.01,v*.55,.01,.031,band],
   [.86*x*f,.001,v*.84,.004,.019,pin],[x*f,.001,v,.001,.005,pin]],back,0,6,1,1,[0,1,0])
  }
 }
 return {geo:p.toGeo(),pos,ink:.0011,scale:1}
}

function pose(r,t,flight=0,glide=0,peck=0,step=0){
 const m=r.rot
 let beat=t*39.36,rest=1-flight
 const reach=(1-.946*glide)*flight,bob=cos(beat+.269)
 m[0].x=.216*peck-.103*flight+.066*bob*reach
 m[1].x=mix(1.842*peck+.087*cos(6*t),.624,flight);m[1].y=rest*.13*cos(5.487*t)
 m[2].x=.043*flight-m[1].x*.751+peck*.671
 m[2].y=rest*(1-peck)*.743*sin(1.661*t+sin(2.43*t))
 m[24].x=.315*flight-.136*peck+.061*rest*sin(t*4)
 for(let f of [-1,1]){
  const id=f===1?7:4
  r.pos[id].set((.088*rest+.059*flight)*f,.054-.015*flight,.07-.029*flight)
  r.pos[id+1].x=(.061*rest+.103*flight)*f
  r.pos[id+2].x=(.064*rest+.094*flight)*f
  m[id].set(-1.569*rest-.071*flight,f*(1.561*rest+.119*flight),f*(.967*reach*sin(beat)+.176*flight+.061*rest))
  m[id+1].set(-.067*flight,f*(-.133*rest-.231*flight),f*(.53*reach*sin(beat-.662)-.273*rest+.156*flight))
  m[id+2].set(-.246*flight,f*(-.074*rest+.019*flight),f*(.417*reach*sin(beat-1.5)-.188*rest-.141*flight))
  m[f===1?13:10].x=1.442*flight+.64*f*step-m[0].x
 }
 r.update()
}

const squares=[
 [[1.81,118.954],[-2.628,115.741],[3.09,127.933],[-4.377,126.334]],
 [[38.642,26.104],[44.582,19.237],[36.611,10.188],[44.142,10.446]],
 [[-50.669,34.491],[-56.964,40.872],[-48.881,44.527],[-46.613,32.216]]
]
const pattern=[[.083,.046,.593],[.847,-.801,-2.07],[-.794,-.305,2.36],[.331,.921,-1.04],[-.668,.719,3.1],[1.409,.429,1.97]]
const skins=[0,1,0,2,1,0]
const sq=(x,z)=>x*x+z*z
export class Aviary{
 constructor(w,audio){
  this.w=w;this.audio=audio;this.index=-1;this.chime=0
  const plumage=[0,1,2].map(bird)
  this.birds=pattern.map(([dx,dz,yaw],i)=>{
   const rig=new Rig(plumage[skins[i]],false)
   w.root.add(rig.node);groundShade(rig,w.root)
   rig.node.visible=rig.shade.visible=false
   rig.node.scale.setScalar(1.053-.096*sin(i*4.656))
   rig.node.rotation.order='YXZ'
   return {rig,i,dx,dz,startYaw:yaw,r:rng(3194+i*13)}
  })
 }
 set(i){
  this.index=i
  for(let q of this.birds){
   q.rig.node.visible=q.rig.shade.visible=false;q.flight=null
   if(i<0)continue
   q.target=this.perch(q,i===0||q.i<4?0:1)
   q.x=q.target.x;q.z=q.target.z;q.yaw=q.startYaw;q.next=q.r(3,9);q.walk=0
  }
 }
 perch(q,index){
  const [x,z]=squares[this.index][index]
  return {x:x+q.dx,z:z+q.dz,index}
 }
 launch(q,t,a){
  const {x,z,r}=q
  const choices=squares[this.index].map((p,j)=>this.perch(q,j)).filter(dest=>dest.index!==q.target.index&&dist(dest,a)>3.23)
  if(!choices.length)return
  const to=choices[Math.floor(r(0,choices.length))]
  const y=this.w.field(x,z),Y=this.w.field(to.x,to.z),duration=.693+dist(q,to)/r(6.91,8.41)
  q.flight={x,z,y,Y,to,start:t+r(0,.131),duration,height:min(4.064,.955+.183*dist(q,to))+r(-.16,.18),bow:r(-2.292,2.077)}
  q.walk=0
  if(t>=this.chime){
   this.chime=t+.731
   for(let n=0;n<5;n++)this.audio.sample('page',.079-.009*n,r(1.014,1.536),.104*n,.077*(a.x-x))
   this.audio.sample('chirp',.059,.771,.059)
  }
 }
 paint(a,t,dt,day,preview){
  const index=preview||!day?-1:squares.findIndex(s=>s.some(([x,z])=>sq(a.x-x,a.z-z)<38*38))
  if(index!==this.index)this.set(index)
  if(index<0)return
  for(const q of this.birds){
   const {i,rig,r}=q,now=t+5.617*i,near=dist(a,q)
   let y=this.w.field(q.x,q.z),air=0,f=0,glide=0,peck=0,step=0,bank=0
   if(dt>0&&near<1.421+.136*(i%3)+.77*a.run+(a.act?1.78:0)&&!q.flight)this.launch(q,t,a)
   if(q.flight){
    const {x,z,to,start,duration,height,bow,Y}=q.flight,h=clamp((t-start)/duration)
    const along=h*h*(3-2*h)*.668+.332*h,arc=sin(PI*h)
    const d=dist(q.flight,to),dx=to.x-x,dz=to.z-z
    const ortho=bow*arc*arc
    q.x=mix(x,to.x,along)+ortho*dz/d;q.z=mix(z,to.z,along)-ortho*dx/d
    const v=1.958*h*(1-h)+.174,u=bow*sin(TAU*h)*PI/d
    q.yaw=turn(q.yaw,atan2(dx*v+dz*u,dz*v-dx*u),clamp(dt*27))
    f=smooth(0,.115,h)*(1-smooth(.91,1,h));glide=smooth(.371,.495,h)*(1-smooth(.714,.843,h))
    y=this.w.field(q.x,q.z)
    air=max(0,mix(q.flight.y,Y,along)+height*arc**.834+.034*cos(now*35)*f-y)
    bank=-bow*.188*sin(2*PI*h)*f
    if(h>=1){q.flight=null;q.target=to;q.next=t+r(1,4)}
   }else{
    if(q.next<t&&dt>0){
     q.walk=.476;q.next=t+r(2.451,6.491)
     q.turn=dist(q,q.target)>.381?atan2(q.target.x-q.x,q.target.z-q.z):q.yaw+r(-2.41,2.41)
    }
    if(q.walk>0){
     q.walk-=dt;q.yaw=turn(q.yaw,q.turn,clamp(dt*9.25))
     q.x+=dt*.469*sin(q.yaw);q.z+=dt*.469*cos(q.yaw)
     step=sin(now*23.44);air=.016*abs(step)
    }else peck=smooth(.277,.92,sin(now*5.43))*(1-smooth(.27,.76,sin(now*1.73)))
   }
   const visible=near<34
   rig.node.visible=visible;rig.ink.visible=near<8
   rig.shade.visible=visible&&air<3.6
   if(!visible)continue
   rig.node.position.set(q.x,y+air+.006,q.z)
   rig.node.rotation.set(0,q.yaw,bank)
   rig.shade.position.set(q.x,y+.019,q.z);rig.shade.rotation.y=q.yaw+HALF
   rig.shade.scale.setScalar(.287*(1-smooth(1.1,4,air)))
   pose(rig,now,f,glide,peck,step)
  }
 }
}

// Banking is set by the local curvature of each elliptical route. Companions
// catch the same updraft a beat later, easing their wings into a glide.
export function terns(w,paths,source=rng(1815)){
 const skin=bird(3)
 const flock=[]
 for(const [x,y,z,rx,rz,v,n=4,offset=0] of paths){
  const speed=2*v/(rx+rz)
  for(let i=0;i<n;i++){
   const rig=new Rig(skin,false),f=i%2===0?1:-1
   const dx=source(-.91,.91)+f*(i*.771)
   const lift=source(-1.01,1.341),shift=source(-.08,.08)-i*.133
   rig.node.scale.set(1.712+.117*sin(32*i),1.536,1.467)
   rig.node.rotation.order='YXZ'
   rig.mesh.castShadow=false;rig.node.visible=false
   w.root.add(rig.node)
   flock.push({rig,x,y:y+lift,z,rx:rx+dx,rz:rz+dx,speed,offset:offset+shift,k:i*.147})
  }
 }
 w.moving.push((t,X,Z)=>{
  for(const {rig,x,y,z,rx,rz,speed,offset,k} of flock){
   const a=offset+t*speed,px=x+rx*sin(a),pz=z+rz*cos(a)
   const d=sq(X-px,Z-pz)
   rig.node.visible=d<77*77
   if(!rig.node.visible)continue
   const phase=t-k,dy=.896*sin(a*2.07)+.583*cos(phase*1.361)
   const vx=rx*speed*cos(a),vz=-rz*speed*sin(a)
   const turn=rx*rz*speed*speed*speed/max(.1,sq(vx,vz))
   const bank=clamp(turn*.49,-.446,.446)
   const glide=.093+.88*smooth(-.551,.117,sin(phase*1.326+offset))
   rig.node.position.set(px,y+dy,pz)
   rig.node.rotation.set(.079*sin(phase*1.361)-.054*cos(a*2.07),atan2(vx,vz),bank+.067*sin(a*3.611+offset))
   pose(rig,.429*phase+.21*offset,1,glide)
  }
 })
}


// The lodge courier folds its feet before lifting off. It makes a short
// circuit above the mail slot, then brakes to land on the same rail.
export function courier(parent){
 const rig=new Rig(bird(4))
 const n=rig.node
 n.scale.setScalar(1.312)
 n.rotation.order='YXZ'
 parent.add(n)
 return (time,flight,waiting)=>{
  const u=clamp(flight),a=TAU*u
  const orbit=sin(PI*u)**2
  const glide=smooth(.234,.463,u)*(1-smooth(.597,.798,u))
  const fly=smooth(0,.115,u)*(1-smooth(.816,1,u))
  const peck=(1-fly)*smooth(.879,.999,cos(time*.987+.734*sin(time)))
  const z=1.518*(1-cos(a))+.52*sin(PI*u)
  n.position.set(.183-1.486*sin(a),2.047+orbit*.563+.336*fly+.036*cos(time*24)*fly,z)
  n.rotation.set(.133*fly*(2*u-1),-.77+.316*cos(1.113*time)*(1-fly)+a-.6*fly,.377*fly)
  pose(rig,time*(.731+.04*Number(waiting)),fly,glide,peck)
 }
}


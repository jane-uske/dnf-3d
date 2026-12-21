// The scarlet post coach. Chassis, sprung cabin, independent axles and
// steering head, four revolving spoked wheels and suspended corner lanterns.
import {T,V,PI,TAU,HALF,sin,cos,abs,smooth,tint,mix} from './math.js'
import {adorn} from './outfit.js'
import {Rig,groundShade,placeRig,hero} from './rig.js'
import {Pen} from './mesh.js'
import {surface,depth} from './paint.js'
import {people} from './cast.js'
import {lookAt} from './residents.js'
import {driverDef} from './passers.js'

const ink=0x2b1c25,brass=0x9e551d,amber=0xe99834,gold=0xffcb66,lit=0xffe498
const wood=0xb67b41,oak=0x724126,mahogany=0x702124,scarlet=0xd63821
const leather=0x612d23,iron=0x4c4145,flame=0xffc65d,rope=0xcd9656
const signs=[-1,1]
const painted=[[.006,.006,.49,.464],[.506,.006,.992,.462],[.011,.487,.485,.988],[.509,.483,.992,.993]]
const wheelRadius=[.585,.444],wheelZ=[-.912,1.141]
// Winding as viewed from outside. Curved panels have their own UV chart.
function panel(p,id,x,y,z,w,h,sag=0,col=0xffffff){
 const [a,b,c,d]=painted[id]
 p.grid(8,6,(s,t)=>{
  let U=mix(a,c,s),W=mix(d,b,t)
  p.v(x+w*(s-.5),y+h*(t-.5),z+sag*(sin(s*PI)+sin(t*PI))*.5,U,1-W,30,col)
 })
}
function bead(p,x,y,z,r,c=gold){
 p.sphere(x,y,z,r,r,r*.475,c,20,8,5)
}
function frame(p,x,y,z,w,h,b,c=brass){
 for(let d of signs){
  p.box(x+(w+b)*.5*d,y,z,b,h+2*b,b,c,20)
  p.box(x,y+(h+b)*.5*d,z,w,b,b,c,20)
  for(let f of signs)bead(p,x+(w+b)*.5*d,y+(h+b)*.5*f,z+b*.5,b*.62)
 }
}
function wheel(p,r,front){
 const axle=front?.136:.161
 const t=front?.053:.068
 p.matrix(0,0,0,0,HALF,0,1,()=>{
  // Wheel rim with a wooden felloe and forged iron tire.
  p.matrix(0,0,0,HALF,0,0,1,()=>{
   p.rings(0,0,0,[[-t,r-.073],[-t,r-.012],[-t*.86,r],[t*.86,r],[t,r-.012],[t,r-.073],[t*.713,r-.086],[-t*.713,r-.086],[-t,r-.073]],wood,1,36,6,1)
   p.rings(0,0,0,[[-t*.823,r-.005],[-t*.8,r+.004],[t*.8,r+.004],[t*.823,r-.005]],iron,20,36,6,1)
   p.cyl(0,0,0,.115,axle*1.58,oak,1,18)
   p.cyl(0,0,0,.118,axle*.661,brass,20,18)
   for(let d of signs){
    p.cyl(0,d*axle*.812,0,.119,.036,iron,20,16)
    p.cyl(0,d*axle*.966,0,.086,.051,amber,20,10)
    p.cyl(0,d*axle*1.14,0,.046,.021,iron,20,8)
   }
  })
  const m=front?10:12
  for(let j=0;j<m;j++){
   const q=j/m*TAU
   p.matrix(0,0,0,0,0,q,1,()=>{
    p.rings(0,0,0,[[.062,.037,.033],[.143,.034,.036],[r*.54,.022,.024],[r-.078,.026,.033],[r-.062,.033,.04]],j%2?0xc37c38:0x95502a,1,7)
    p.cyl(0,.142,0,.038,.019,amber,20,8)
    for(let d of signs)bead(p,0,r-.04,t*d,.016,brass)
   })
  }
 })
}
function windowPane(p,z,y,width,height){
 panel(p,1,0,y,z,width,height,.007)
 frame(p,0,y,z,width,height,.033,oak)
 frame(p,0,y,z+.008,width+.052,height+.042,.014,amber)
 p.box(0,y-height/2-.036,z+.011,width+.108,.036,.074,wood,1)
}
function halfSide(p){
 for(let d of signs){
  p.box(d*.89,1.648,.002,.062,1.476,.062,oak,1)
  p.box(d*.89,1.65,.036,.018,1.475,.006,amber,20)
  for(let y of [1.098,1.77,2.212]){
   bead(p,d*.887,y,.047,.027)
  }
  p.matrix(d*.641,0,0,0,0,0,1,()=>{
   panel(p,2,0,1.286,0,.356,.606,.013)
   windowPane(p,0,1.962,.327,.575)
   frame(p,0,1.288,.031,.303,.483,.017,amber)
   p.matrix(0,1.32,.033,0,0,.785,1,()=>p.box(0,0,0,.136,.136,.014,brass,20))
   bead(p,0,1.32,.071,.041)
  })
 }
 p.box(0,1.629,.012,.842,1.407,.066,mahogany,1)
 panel(p,2,0,1.637,.052,.809,1.389,.015)
 windowPane(p,.074,1.978,.716,.603)
 panel(p,0,0,1.308,.074,.634,.541,.012)
 frame(p,0,1.302,.076,.636,.548,.021,amber)
 for(let y of [1.19,1.596]){
  p.box(-.414,y,.089,.038,.108,.037,gold,20)
  p.box(-.389,y,.082,.063,.052,.037,brass,20)
 }
 p.box(.303,1.618,.092,.129,.032,.03,ink,20)
 p.sphere(.35,1.617,.121,.034,.032,.034,lit,20,12)
 for(let y of [.953,2.325]){
  p.box(0,y,0,1.825,.039,.065,amber,20)
  p.box(0,y+.024,.03,1.835,.012,.017,gold,20)
 }
}
function trunk(p,x,y,z,w,h,d,angle,c){
 p.matrix(x,y,z,0,angle,0,1,()=>{
  p.box(0,h*.5,0,w,h,d,c,23)
  p.box(0,h*.926,0,w*1.02,h*.186,d*1.014,tint(c,1.167),23)
  for(let s of signs){
   p.box(0,h*.75,d*s*.5,w,h*.04,.013,ink,23)
   p.box(0,h*.632,d*s*.521,w*.118,h*.21,.021,amber,20)
   for(let u of signs){
    p.box(u*w*.368,h*.5,d*.52*s,.036,h*1.06,.021,ink,23)
    p.box(u*w*.368,h*.528,d*.54*s,.05,h*.154,.018,brass,20)
    p.box(u*w*.479,h*.939,d*.49*s,.043,h*.17,.067,gold,20)
   }
  }
  for(let u of signs)p.box(u*w*.368,h*1.02,0,.039,.025,d*1.079,ink,23)
  p.tube([[-.076,h,0,.011],[-.052,h+.056,0,.016],[.056,h+.056,0,.016],[.076,h,0,.011]],leather,23,8)
 })
}
function parcel(p,x,y,z,r,angle){
 p.matrix(x,y,z,.055,angle,-.113,r,()=>{
  p.rings(0,0,0,[[0,0],[.014,.177,.182],[.041,.211,.247],[.181,.219,.216],[.316,.14,.168],[.37,.061,.064],[.39,.043,.059],[.462,.106,.091],[.484,.04,.03]],0xf6d7a0,1,16,1.2,1,0,([x,y,z],a,j)=>{
   const f=1+sin(7*a+y*7)*(j<4?.069:.132)
   return [x*f,y+sin(5*a+y*3)*.011,z*f]
  })
  p.cyl(0,.374,0,.076,.043,leather,23,14)
  panel(p,3,0,.188,.195,.182,.18,.044)
  p.tube([[0,.388,.064,.006],[.056,.292,.171,.009],[.063,.218,.224,.002]],leather,23,7)
 })
}


function cabin(p){
 // Curved undercarriage with an inset step and projecting coach seat.
 const yoke=(d)=>p.rings(0,0,-.184,[
  [.711,.49,.732],[.756,.566,.791],[.828,.617,.842],[.934,.734,.91],[1.061,.753,.939],[1.151,.748,.927]
 ],d,1,48,4,1,0,([x,y,z],a,j)=>[Math.sign(x)*abs(sin(a))**.314*[.49,.566,.617,.734,.753,.748][j],y,Math.sign(z)*abs(cos(a))**.31*[.732,.791,.842,.91,.939,.927][j]])
 yoke(mahogany)
 p.box(0,1.647,-.184,1.439,1.442,1.805,ink,1,1,2)
 p.box(0,2.364,-.184,1.541,.097,1.926,amber,20)
 p.rings(0,0,-.184,[
  [2.381,.81,.998],[2.407,.822,1.003],[2.477,.736,.937],[2.513,.655,.842],[2.521,0]
 ],0x40202a,23,40,1,1,0,([x,y,z],a,j)=>[Math.sign(x)*abs(sin(a))**.264*[.81,.822,.736,.655,0][j],y,Math.sign(z)*abs(cos(a))**.264*[.998,1.003,.937,.842,0][j]])
 for(let d of signs){
  p.matrix(d*.733,0,-.185,0,d*HALF,0,1,()=>halfSide(p))
  p.matrix(0,0,-.184+.917*d,0,d<0?PI:0,0,1,()=>{
   panel(p,0,0,1.641,0,1.345,1.337,.038)
   frame(p,0,1.641,.022,1.343,1.34,.031,brass)
   for(let y of [.979,2.331])p.box(0,y,.027,1.51,.029,.052,gold,20)
   for(let u of signs){
    p.box(.716*u,1.654,.009,.072,1.469,.083,oak,1)
    for(let y of [1,1.555,2.254])p.box(.714*u,y,.013,.082,.05,.105,amber,20)
   }
  })
  // The irons, rack and step sit clear of the spokes.
  p.box(d*.871,.642,-.121,.272,.054,.656,ink,20)
  for(let k=0;k<3;k++)p.box(d*(.784+.077*k),.673,-.121,.062,.017,.642,wood,1)
  for(let i of signs)p.rod([d*.726,.99,-.126+.251*i],[d*.951,.636,-.126+.251*i],.017,iron,20,8)
  p.box(d*.692,2.606,-.184,.026,.027,1.684,amber,20)
  for(let j=0;j<4;j++){
   p.cyl(d*.692,2.539,-.972+j*.531,.019,.16,brass,20,8)
   bead(p,d*.692,2.612,-.972+j*.531,.021)
  }
  p.box(.676*d,1.302,1.048,.041,.063,.556,iron,20)
  p.rod([.694*d,1.375,.81],[.69*d,.82,1.459],.034,brass,20,9)
  p.box(.689*d,1.493,1.034,.049,.043,.511,leather,23)
  p.tube([[.689*d,1.483,1.213,.024],[.678*d,1.432,1.271,.024],[.648*d,1.286,1.311,.014]],amber,20,8)
 }
 p.box(0,1.189,1.023,1.28,.202,.564,oak,1)
 p.box(0,1.317,1.033,1.35,.131,.513,0x6c2323,23)
 p.box(0,1.255,1.287,1.331,.046,.035,amber,20)
 for(let j=-5;j<=5;j++)bead(p,j*.114,1.322,1.293,.012,amber)
 p.box(0,.85,1.504,1.412,.058,.384,oak,1)
 p.box(0,.847,1.692,1.429,.068,.041,amber,20)
 p.box(0,.912,1.694,1.396,.107,.047,leather,23)
 // Rear fold-down bench and footrest, mounted between the wheels.
 p.box(0,1.067,-1.339,1.292,.078,.448,oak,1)
 p.box(0,1.129,-1.341,1.309,.082,.453,mahogany,23)
 p.box(0,1.084,-1.554,1.286,.028,.031,brass,20)
 p.box(0,.66,-1.843,1.254,.05,.213,oak,1)
 for(let k of signs){
  p.rod([k*.364,.783,-.841],[k*.366,1.032,-1.459],.032,iron,20)
  p.rod([k*.545,.661,-1.828],[k*.568,1.115,-1.382],.026,amber,20)
 }
 // Stacked luggage. The leather bands continue down past the roof line.
 trunk(p,.226,2.506,-.467,.735,.351,.618,.079,0x703624)
 trunk(p,-.438,2.506,-.661,.401,.426,.564,-.086,0x512628)
 trunk(p,.238,2.483,.243,.618,.261,.591,-.084,0x50312a)
 parcel(p,-.367,2.49,.019,1.206,-1.242)
 parcel(p,-.024,2.769,.218,.893,1.297)
 parcel(p,.404,2.847,-.431,.901,2.337)
 for(let u of signs){
  p.tube([[.747*u,2.337,-.361,.012],[.69*u,2.684,-.432,.013],[.55*u,2.945,-.453,.013],[-.261*u,2.998,-.236,.013],[-.609*u,2.884,-.227,.014],[-.729*u,2.402,.053,.012]],rope,1,7)
 }
 p.cyl(-.641,2.874,-.919,.018,.947,brass,20)
 bead(p,-.641,3.39,-.919,.041)
}
function lantern(p){
 const loop=[[-.384,0],[-.35,.078],[-.316,.091],[-.304,.091],[-.109,.111],[-.084,.136],[-.061,.083],[-.033,.031],[-.028,0]]
 p.rings(0,0,0,loop,brass,20,8)
 p.rings(0,0,0,[[-.316,.088],[-.114,.12]],flame,21,8)
 for(let j=0;j<8;j++){
  const a=j*TAU/8
  p.rod([.086*sin(a),-.318,.086*cos(a)],[.117*sin(a),-.108,.117*cos(a)],.007,iron,20,6)
 }
 p.hoop(0,-.029,0,.044,.007,brass,20,11)
}
let frameDef
function model(){
 if(frameDef)return frameDef
 const p=new Pen(),joints=Array(32).fill(0),pos=Array.from({length:32},()=>V())
 p.bone=0
 for(let k=0;k<2;k++){
  const y=wheelRadius[k],z=wheelZ[k]
  p.rod([-.991,y,z],[.991,y,z],.052,iron,20,11)
  for(let s of signs){
   p.box(.42*s,.672,z,.163,1.48-y*2,.11,oak,1)
   p.tube([[s*.683,y+.217,z-.646,.016],[.683*s,y+.099,z-.417,.023],[s*.683,y+.033,z,.026],[.683*s,y+.099,z+.329,.024],[.683*s,y+.201,z+.512,.013]],iron,20,8)
   const b=2+k*2+(s==1?1:0)
   p.bone=b
   pos[b].set(s*.921,y,z)
   wheel(p,y,k===1)
   p.bone=0
  }
 }
 p.box(0,.719,.21,1.148,.141,2.413,0x562814,1)
 p.bone=1
 cabin(p)
 p.bone=1
 for(let s of signs)for(let u of signs){
  const b=6+(s+1)+(u+1)*.5
  const z=u*.865-.18
  p.tube([[s*.68,2.178,z,.017],[s*.834,2.291,z,.016],[s*.942,2.274,z,.016],[s*.976,2.21,z,.008]],iron,20,9)
  p.bone=b;joints[b]=1;pos[b].set(s*.973,2.211,z)
  lantern(p);p.bone=1
 }
 for(let i=0;i<4;i++){
  const b=i+10
  p.bone=b;joints[b]=i?b-1:1
  pos[b].copy(i?V(0,0,-.182):V(-.642,3.224,-.916))
  const end=i===3?.064:.091
  for(let s of signs){
   const pts=[[.003*s,-.09,0],[.003*s,-end,i===3?-.266:-.185],[.003*s,end,-.185],[.003*s,.094,0]]
   if(s===-1)pts.reverse()
   p.face(...pts,scarlet,23,1,1,0xeb5023)
  }
  p.rod([0,.087,0],[0,end,-.183],.0045,0xffae3b,0,5)
 }
 frameDef={skin:'livery',pos,joints,geo:p.toGeo(),scale:1,ink:.0035}
 return frameDef
}


let stave,line
const Y=V(0,1,0)
function coupling(scene){
 if(!stave){
  const p=new Pen()
  p.rings(0,0,0,[[0,0],[0,.025],[.024,.036],[.038,.031],[.059,.026],[.81,.022],[.84,.021],[.992,.017],[1,0]],oak,1,8,.21,2.34)
  for(let t of [.019,.185,.713,.841,.931])p.cyl(0,t,0,t>.6?.024:.032,.015,gold,20,9)
  stave=p.toGeo()
  const q=new Pen()
  q.cyl(0,.5,0,.0106,1,0x57291a,23,7)
  line=q.toGeo()
 }
 const m=surface(['COUPLING']),d=depth()
 const ropes=[]
 for(let i=0;i<10;i++){
  const o=new T.Mesh(i<2?stave:line,m)
  o.visible=false;o.castShadow=i<2;o.receiveShadow=true
  o.customDepthMaterial=d
  scene.add(o);ropes.push(o)
 }
 const delta=V()
 return {
  bind(id,start,end){
   const o=ropes[id]
   delta.subVectors(end,start)
   o.visible=true;o.scale.y=delta.length()
   o.position.copy(start)
   o.quaternion.setFromUnitVectors(Y,delta.normalize())
  },
  hide(){for(let r of ropes)r.visible=false}
 }
}
function seated(rig,t,f,bob){
 rig.reset()
 const r=rig.rot,p=rig.pos
 p[0].set(0,.119,0)
 r[0].y=.041*sin(t*1.137)
 r[1].set(.078+f*bob*.043,-.061*sin(t*1.182),-.011*sin(t*2.35))
 r[2].x=-.063+sin(t*1.728)*.038
 r[2].y=.155*sin(t*1.171)
 for(let s of signs){
  const arm=s<0?4:7,leg=s<0?10:13
  r[arm].set(-.62-.073*s+.026*sin(t*2.4),.028*s,.29*s)
  r[arm+1].set(-1.083+.12*s+.068*bob*f,-.411*s,-.049*s)
  r[arm+2].set(-.042,.047*s,-.167*s)
  r[leg].set(-1.434,.191*s,.148*s)
  r[leg+1].set(1.36,.068*s,.062*s)
  r[leg+2].x=.148
 }
 rig.update()
}
export class Stagecoach{
 constructor(scene){
  this.rig=new Rig(model());this.driver=new Rig(driverDef())
  this.scene=scene;this.passengers=[];this.riders=[]
  scene.add(this.rig.node,this.driver.node)
  groundShade(this.rig,scene)
  this.shafts=coupling(scene)
 }
 board(riders=[],homeward=false){
  this.riders=riders;this.homeward=homeward
  if(homeward&&!this.cen){
   this.cen=new Rig(people(16))
   this.scene.add(this.cen.node)
  }
  if(this.cen)this.cen.node.visible=homeward
  for(let [i,p] of riders.entries()){
   const def=hero(p.k,0,p.job,true)
   let r=this.passengers[i]
   if(!r){r=this.passengers[i]=new Rig(def);this.scene.add(r.node)}
   else r.change(def)
   // Keep hanging packs on the luggage rack. Preserve outfit, dye and armour.
   adorn(r,p.k,p.equip,p.job,[p.weave?.[0]||0,p.weave?.[1]||0,0])
  }
  for(let i=riders.length;i<this.passengers.length;i++)this.passengers[i].node.visible=false
 }
 hide(){
  if(this.cen)this.cen.node.visible=false
  for(let r of this.passengers)r.node.visible=false
  this.rig.node.visible=this.rig.shade.visible=this.driver.node.visible=false
  this.shafts.hide()
 }
 paint(x,z,yaw,t,distance,speed,terrain,horse,steer=0){
  const rig=this.rig,driver=this.driver,s=sin(yaw),c=cos(yaw)
  const {pos,rot}=rig
  rig.node.visible=driver.node.visible=true
  const height=(X,Z)=>terrain(x+X*c+Z*s,z+Z*c-X*s)
  const f=smooth(.03,2.62,speed)
  const aft=height(0,wheelZ[0]),front=height(0,wheelZ[1])
  const h=mix(aft,front,-wheelZ[0]/(wheelZ[1]-wheelZ[0]))
  placeRig(rig,x,h,z,yaw,terrain)
  rig.shade.rotation.order='YXZ';rig.shade.rotation.y=yaw
  rig.shade.scale.set(1.31,1,3.174)
  const bob=cos(distance*TAU/1.285-.47)
  rig.reset()
  const pitch=-Math.atan((front-aft)/(wheelZ[1]-wheelZ[0])),roll=Math.atan((height(.876,0)-height(-.876,0))/1.752)
  rot[0].set(pitch,0,roll)
  pos[1].y=.016*bob*f+.004*sin(t*2.06)
  rot[1].x=f*.009*cos(distance*TAU/1.27)
  rot[1].z=.009*sin(distance*TAU/2.57)*f-steer*.057
  for(let i=0;i<4;i++){
   const k=i>>1,r=wheelRadius[k]
   const wheel=pos[2+i]
   const offset=height(wheel.x,wheel.z)-(h+roll*wheel.x-pitch*wheel.z)
   wheel.y+=offset
   rot[2+i].x=distance/r
   rot[2+i].y=k?steer:0
   rot[6+i].x=.043*sin(t*3.133+i)+.124*sin(distance*4.916+i*.241)*f
   rot[6+i].z=.029*cos(t*2.1+i)-steer*.244
   rot[i+10].y=.247*sin(i*1.691-t*6.217)-.068
   rot[i+10].x=.079*cos(i*1.691-t*3.211)-.021-(i===1?.33*(1-f):0)
  }
  rig.update()
  seated(driver,t,f,bob)
  const together=this.homeward
  driver.node.position.copy(rig.point(1,this.riders.length>(together?1:0)?-.327:0,1.362,.997))
  driver.node.rotation.set(pitch+rot[1].x,yaw,roll+rot[1].z,'YXZ')
  for(let i=0;i<this.riders.length;i++){
   const r=this.passengers[i],k=this.riders[i].k
   seated(r,t+.86,f,bob)
   r.node.visible=true
   r.rot[1].x=.042+.031*bob*f
   r.rot[2].set(-.036+.051*sin(1.7*t),.282*sin(t*.656)+.21,-.034)
   r.rot[0].y=(i?.126:.023)+.03*sin(t*1.13)
   r.rot[16].set(.38,.97,.07);r.rot[17].set(.19,.54+.11*sin(t*1.849),.12)
   r.rot[18].x=-.151*sin(t*3.65)
   for(let s of signs){
    const a=s<0?4:7
    r.rot[a].set(-.202-.08*s,.16*s,.216*s)
    r.rot[a+1].set(-.979,-.39*s,.021)
    r.rot[a+2].x=.246
    r.rot[s<0?19:20].x=.233
    if(k===2)r.rot[s<0?19:20].x=.96
   }
   if(together&&!i){
    for(let s of signs){
     const j=s<0?10:13
     r.rot[j].set(-1.427,.083*s,.081*s)
    }
    r.rot[2].y=.27+.278*sin(t*.914)
    r.rot[7].z=.18;r.rot[8].z=-.108
   }
   r.update()
   const rear=together?!i:i
   r.node.position.copy(rig.point(1,rear?(together?.321:0):.327,rear?1.171:1.364,rear?-1.382:1.046))
   r.node.rotation.set((rear?-1:1)*(pitch+rot[1].x),yaw+(rear?PI:0),(rear?-1:1)*(roll+rot[1].z),'YXZ')
  }
  if(together){
   const r=this.cen
   r.node.visible=true
   seated(r,t+1.3,f,bob)
   r.rot[0].y=-.039+.027*cos(1.224*t)
   r.rot[1].x=.071+.024*bob*f
   r.rot[2].set(-.073+.052*sin(t*2.187),-.369-.328*sin(t*1.329),.056*sin(t))
   r.rot[10].set(-1.394,-.036,-.073)
   r.rot[13].set(-1.432,.126,.101)
   r.rot[4].set(-.29,.121,-.191)
   r.rot[5].set(-1.029,.372,.304)
   r.rot[7].set(-.282,.129,.204)
   r.rot[8].set(-1.042,-.312,-.092)
   lookAt(r,t,true,this.speaking)
   r.update()
   r.node.position.copy(rig.point(1,-.327,1.169,-1.389))
   r.node.rotation.set(-pitch-rot[1].x,yaw+PI,-roll-rot[1].z,'YXZ')
  }
  for(let sign of signs){
   const l=sign>0
   const a=rig.point(0,.491*sign,.691,1.403)
   const end=horse.rig.point(0,.427*sign,1.2,.36)
   this.shafts.bind(l?1:0,a,end)
   const hand=driver.point(l?9:6,0,-.08,0)
   const bit=horse.bit(sign)
   const neck=horse.rig.point(0,.357*sign,1.536,.821)
   const loose=hand.clone().lerp(neck,.515)
   loose.y-=.194+.033*bob*f
   const near=neck.clone().lerp(bit,.56)
   near.y-=.072
   let prev=hand
   for(let [j,q] of [loose,neck,near,bit].entries()){
    this.shafts.bind((l?2:6)+j,prev,q)
    prev=q
   }
  }
 }
}


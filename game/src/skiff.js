// The harbour post's four-oar yawl, converted to a short lug rig. All heights
// below are measured from its waterline. +Z is the bow.
import {T,V,HALF,PI,TAU,sin,cos,max,tint,clamp} from './math.js'
import {Pen} from './mesh.js'
import {surface} from './paint.js'
import {Rig,hero,stand,plant,folds} from './rig.js'
import {adorn} from './outfit.js'
import {holdTool} from './gestures.js'
import {barrel,crate,lantern} from './town.js'
import {duo,ivory,cream,patina,teak,oak,gold,copper,light,rope,disc} from './seaboard.js'
const pitch=0x623125,mahogany=0x98372c,bright=0xe74a2f,trim=0xffd069,green=0x237d87
const rail=0xffc07e,keel=0x342532,deck=.548,helm=-1.053
const breadth=u=>.037+.974*(max(0,sin(.716+2.426*u)))**.622*(1.077-.243*u)
function hull(u,v,f){
 const w=breadth(u),side=.363+.646*sin(v*1.781)
 const high=.327*u**5+.198*(1-u)**4
 return [w*f*side,-.534+v*1.379+high,(u-.5)*4.964+.236*(v-.25)*u]
}
function join(p,a,b,r,c=teak){p.rod(a,b,r,c,c===rope?23:1,8,r*.977)}
function coiled(p,x,y,z,r,N){
 for(let i=0;i<N;i++)p.matrix(x,y+.026*i,z,HALF,0,0,1,()=>p.hoop(0,0,0,r,.016,rope,23,15))
}
function hullAndDeck(p){
 const n=24
 for(let f of duo){
  const strips=[keel,pitch,mahogany,0xc6482f,0xcc7e41,green,patina,mahogany]
  for(let i=0;i<8;i++)p.grid(n,2,(u,t)=>p.v(...hull(u,(i+t)/8,f),u*4.33,.39*t,1,strips[i]),f<0)
  for(let i of [3,4,5,7,8]){
   const pts=[]
   for(let j=0;j<=n;j++)pts.push([...hull(j/n,i/8,f),i===8?.057:.026])
   p.tube(pts,i===3?keel:gold,i===3?1:20,8,6)
  }
  for(let j=0;j<12;j++){
   const t=(j+.316)/12
   let [x,y,z]=hull(t,.768,f)
   p.at(x,y,z,HALF*f+.9*t*t*f-.164*f,()=>{
    p.hoop(0,0,0,.071,.017,copper,20,13)
    p.sphere(0,0,0,.048,.047,.036,keel,22,8,5)
    p.sphere(0,.011,.026,.024,.022,.011,light,21,7,4)
   })
  }
  let railRow=[]
  for(let i=0;i<=n;i++){
   const u=i/n,[x,y,z]=hull(u,1,f),h=.16+.24*u*u+.068*cos(u*TAU)
   if(i%3===0){
    p.rod([x,deck-.111,z],[x,y+h,z],.046,teak,1,9,.041)
    p.cyl(x,y+h,z,.059,.039,trim,20,9)
    p.cyl(x,y+.051,z,.059,.051,gold,20,9)
   }
   railRow.push([x,y+h,z,.037])
  }
  p.tube(railRow,rail,1,8,3)
  // The scored boards, caulking and ribs continue round the curved stern.
  for(let i=0;i<n;i++){
   let u=(i+.032)/n,v=(i+.98)/n
   const h=(d,x)=>[breadth(d)*.989*x*f,deck,(d-.5)*4.964]
   p.face(h(u,0),h(v,0),h(v,1),h(u,1),tint(rail,.916+.061*sin(i*9)),1,1.404,.217)
  }
  p.grid(n,1,(u,v)=>{let [x,y,z]=hull(u,1,f);p.v(x*(v?1:.976),v?y:deck-.173,z,u*6,v*.58,1,pitch)})
  const [x,y,z]=hull(.088,1,f)
  p.cyl(x,y+.223,z,.059,.518,mahogany,1,9)
  lantern(p,x,y+.453,z,.544)
  coiled(p,x,y+.178,z,.068,3)
  p.at(f*.727,deck,-.082,f*.583,()=>{
   barrel(p,0,-.005,0,.536,.083)
   coiled(p,0,.478,0,.151,4)
  })
 }
 p.grid(n,1,(u,t)=>{const [x,,z]=hull(u,.741,t===1?1:-1);p.v(x,deck-.027,z,3*u,t,1,keel)})
 p.grid(1,7,(t,v)=>p.v(...hull(0,v,t?1:-1),t*2,v,1,mahogany))
 for(let j of [.423,.588,.86,1])join(p,hull(0,j,-1),hull(0,j,1),.034,j===.423?pitch:trim)
 disc(p,0,.583,-2.396,.29)
 p.at(0,.517,-2.49,PI,()=>disc(p,0,0,.063,.293))
 for(let f of duo){
  p.box(f*.477,.652,-2.436,.312,.412,.099,ivory,86)
  p.box(f*.477,.666,-2.497,.251,.304,.031,ivory,92)
  for(let i=0;i<6;i++){
   const x=f*(.164+.068*i),y=.781+.012*i
   p.matrix(x,y,-2.548,0,.097*f,-f*(.801-.098*i),1,()=>{
    p.rings(0,0,0,[[0,.019],[.118,.043],[.222,.038],[.288-.013*i,0]],i%2?copper:trim,20,7)
   })
  }
 }
 p.box(0,deck+.314,-2.228,1.297,.101,.44,rail,1)
 p.box(0,.048,-2.597,.119,.893,.247,oak,1)
 for(let j of [0,1])p.box(0,.46*j-.076,-2.618,.151,.064,.264,copper,20)
 p.at(.119,deck+.034,1.224,-.051,()=>{
  crate(p,.18,0,.283,.592,.103)
  for(let i=0;i<7;i++)coiled(p,.011,.019,-.356,.089+.022*i,2)
  p.box(.133,.563,.292,.481,.038,.372,ivory,23)
  p.box(.133,.589,.292,.079,.027,.389,bright,23)
  p.box(.133,.59,.292,.486,.028,.055,bright,23)
 })
 // A carved diving swift on the stem.
 join(p,[0,.297,2.33],[0,1.597,2.974],.091,pitch)
 p.rod([0,1.173,2.742],[0,1.687,3.251],.104,gold,20,10,.018)
 p.sphere(0,1.622,2.977,.091,.111,.154,trim,20)
 for(let f of duo)for(let i=0;i<6;i++){
  const x=f*(.054+.054*i),z=2.866-.078*i
  p.tube([[0,1.234,z,.034],[x,1.413,z,.054],[x*1.74,1.754-.034*i,z-.181,.066],[x*2.15,2.076-.071*i,z-.289,0]],i%2?trim:cream,20,8)
 }
 const Y=5.322,X=-.353,Z=.923
 p.cyl(X,(Y+.234)/2,Z,.084,Y-.234,oak,1,14,.044,2,3)
 for(let a of [.718,1.766,2.684,4.28,5.124])coiled(p,X,a,Z,.091-a*.006,4)
 p.sphere(X,Y+.01,Z,.079,.137,.079,gold,20,11,7)
 for(let d of [[-.897,.929,-.44],[.647,.939,1.739],[-.223,1.093,2.124]]){
  const [x,y,z]=d
  p.rod([X,4.79,Z],[x,y,z],.0121,rope,23,6)
  p.cyl(x,y,z,.038,.21,copper,20,8)
 }
}
function lug(p,ink){
 for(let y of [2.624,4.863]){
  const x=y>3?1.293:1.859
  join(p,[-x,y,0],[.489,y,0],.039,pitch)
  for(let z of [-x,.489]){
   p.sphere(z,y,0,.049,.052,.046,trim,20,8,5)
   p.rod([z,y,0],[0,y+.372,0],.0131,rope,23,5)
  }
 }
 const pt=(s,t)=>[.423-(2.136-.588*t)*s,2.646+2.206*t-.084*sin(PI*s),.016+sin(PI*t)*(.219+.099*sin(s*PI))+.041*sin(s*31.416)*sin(t*PI)]
 p.grid(28,23,(s,t)=>p.v(...pt(s,t),s,t,ink,tint(ivory,.947+.087*cos(31.416*s))))
 for(let s of [0,1]){
  const line=[]
  for(let i=0;i<15;i++)line.push([...pt(s,i/14),.018])
  p.tube(line,rope,23,6)
 }
 for(let i=0;i<=7;i++)p.matrix(.389-i*.212,4.835,0,0,HALF,0,1,()=>p.hoop(0,0,0,.068,.013,rope,23,9))
}
function helmWheel(p){
 p.hoop(0,0,0,.256,.023,pitch,1,39)
 p.hoop(0,0,-.009,.274,.007,trim,20,33)
 for(let j=0;j<10;j++)p.matrix(0,0,0,0,0,j*TAU/10,1,()=>{
  p.rings(0,0,0,[[.026,.013],[.074,.018],[.092,.011],[.164,.014],[.231,.009],[.257,.019],[.318,.012],[.346,.021],[.364,.008]],rail,1,9)
  p.cyl(0,.266,0,.031,.019,gold,20,9)
  p.sphere(0,.363,0,.016,.012,.011,copper,20,8,5)
 })
 disc(p,0,0,-.046,.067)
 p.at(0,0,0,PI,()=>disc(p,0,0,.068,.091))
}
const hand=V(),hold=new T.Quaternion(),tilt=new T.Euler()
function drive(rig,rot,speed,roll,t,dt){
 const k=rig.def.k
 stand(rig,t)
 const [hips,spine,neck]=rig.rot,b=sin(t*2.38)
 hips.set(0,-.067+.052*rot,0)
 spine.set(.138+.019*b+.082*speed-.061*roll,.04+.271*rot,-roll*.543)
 neck.set(-.054-.023*b-speed*.056,rot*.769+.08*sin(t*1.83),-.25*roll)
 rig.pos[0].set(-rot*.079,.91+.008*b-.022*speed,0)
 for(let f of duo){
  plant(rig,f,f*.195,.119,.124*f,.261*f)
  rig.rot[f<0?19:20].x=.308+(k===2?.489:.062)+.215*speed
 }
 rig.rot[16].set(-.153+.352*speed,.321+.271*sin(t*3.93),.239)
 rig.rot[17].set(.134+.174*cos(t*4.691),.181,.241*sin(t*2.16))
 rig.rot[18].set(.16*sin(t*3.826),.212*sin(t*2.48),.082)
 if(rig.mantle)folds(rig,t,{walk:speed,run:speed,stride:t*6},dt)
 rig.update()
 for(let f of duo){
  const a=rot+(f<0?PI-.604:.604)
  hand.set(.253*cos(a),1.101+.253*sin(a),.371)
  hold.setFromEuler(tilt.set(-1.23,-.117*f,rot,'YXZ'))
  holdTool(rig,f,hand,hold)
 }
 rig.update()
}
function passenger(rig,t,speed,roll,dt){
 stand(rig,t,.074)
 rig.rot[1].z-=roll*.816
 rig.rot[2].y+=.393+.26*sin(t*.744)
 rig.rot[4].set(-1.137,.262,-.34)
 rig.rot[5].set(-1.66,.251,-.462)
 rig.rot[6].set(-.45,.328,.085)
 rig.rot[21].set(-.49,.113,.262)
 rig.rot[16].set(-.036+.411*speed,.379+.24*sin(t*4.208),.243)
 rig.rot[17].set(.177+.164*cos(t*4.541),.279,.149*sin(t*2.807))
 if(rig.mantle)folds(rig,t,{walk:speed,run:speed,stride:t*4},dt)
 rig.update()
}
export class Skiff{
 constructor(w){
  const root=this.root=new T.Group()
  w.root.add(root)
  const deckMat=surface(['COUPLING'])
  const cast=(build,parent=root,gloss=deckMat)=>{
   const p=new Pen();build(p)
   const m=new T.Mesh(p.toGeo(),gloss)
   parent.add(m)
   m.customDepthMaterial=w.dep.solid
   m.receiveShadow=m.castShadow=true
   w.mirror.register(m)
   return m
  }
  this.hull=cast(hullAndDeck)
  this.sails=[88,87,89].map(id=>cast(p=>lug(p,id)))
  this.wheel=cast(helmWheel)
  this.column=cast(p=>{
   p.rings(0,0,0,[[0,.119],[.077,.106],[.163,.073],[.917,.052],[1.034,.081],[1.14,.065],[1.171,.02]],oak,1,13)
   p.cyl(0,.906,0,.061,.047,trim,20,9)
   p.rod([0,1.101,-.135],[0,1.101,.057],.036,gold,20,11)
  })
  this.flag=cast(p=>p.grid(16,3,(s,t)=>p.v(-.373-.324*s,5.139+.243*t-.156*s+.072*sin(PI*s),.927-s*1.023,s,t,89,0xffeee2)))
  this.tail=this.flag.geometry.attributes.position.array.slice()
  this.riders=[];this.mirror=w.mirror;this.hide()
 }
 hide(){
  for(let m of this.root.children)m.visible=false
 }
 board(list,style){
  this.hide()
  this.hull.visible=this.wheel.visible=this.column.visible=this.flag.visible=true
  this.sail=this.sails[style]||this.sails[0];this.sail.visible=true
  this.sail.position.set(-.353,0,.923)
  this.cloth=this.sail.userData.rest??=this.sail.geometry.attributes.position.array.slice()
  for(let [i,p] of list.entries()){
   const def=hero(p.k,0,p.job,true)
   let rig=this.riders[i]
   if(!rig){
    rig=this.riders[i]=new Rig(def)
    this.root.add(rig.node);this.mirror.register(rig.mesh,rig.main)
   }else rig.change(def)
   rig.node.visible=true
   adorn(rig,p.k,p.equip,p.job,[p.weave?.[0]||0,p.weave?.[1]||0,0])
   rig.node.position.set(i?.379:0,deck,i?.583:helm)
   rig.node.rotation.y=i?.423:0
  }
  const scale=this.riders[0].def.scale
  this.wheel.scale.setScalar(scale)
  this.wheel.position.set(0,deck+1.101*scale,helm+.371*scale)
  this.column.scale.setScalar(scale);this.column.position.set(0,deck,helm+.482*scale)
 }
 paint(s,t,dt){
  const speed=clamp(s.v/8.997),sp=s.yaw
  const h=.057*sin(t*1.728+s.x*.861)+.039*cos(t*1.147+s.z*.527)
  const roll=-s.rudder*speed*.154+.033*sin(t*1.922+s.x*.612)
  this.root.position.set(s.x,-.45+h,s.z)
  this.root.rotation.set(-.031*speed+.022*sin(1.756*t+.46*s.z),sp,roll,'YXZ')
  this.wheel.rotation.z=s.rudder*.479
  this.sail.rotation.y=.714+.312*sin(s.wind-sp)+.051*sin(t*3.31)
  const cloth=this.sail.geometry.attributes.position
  for(let i=0;i<cloth.count;i++){
   const j=3*i,x=this.cloth[j],y=this.cloth[j+1],z=this.cloth[j+2]
   const q=clamp((y-2.646)/2.206)
   cloth.setZ(i,z+sin(q*PI)*(.089*speed+.113*sin(t*3.42+x)+.043*sin(t*6.03+x*7.08+q)))
  }
  cloth.needsUpdate=true
  const v=this.flag.geometry.attributes.position
  for(let i=0;i<v.count;i++){
   const b=i*3,l=.927-this.tail[b+2]
   v.setX(i,this.tail[b]+(.121*sin(l*7-t*8.191)+.356*sin(sp-s.wind))*l)
   v.setY(i,this.tail[b+1]+.068*l*sin(8.163*t-l*8.273)+l*(speed-.31)*.086)
  }
  v.needsUpdate=true
  drive(this.riders[0],this.wheel.rotation.z,speed,roll,t,dt)
  if(this.riders[1]?.node.visible)passenger(this.riders[1],t,speed,roll,dt)
 }
}


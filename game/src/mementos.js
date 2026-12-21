// The little wind-up figures use the same skeletons as their living counterparts.
// Everything here is a view of the character's journal, never another save key.
import {T,V,PI,HALF,TAU,cos,sin,clamp,damp} from './math.js'
import {gates} from './valley.js'
import {Pen} from './mesh.js'
import {Rig,placeRig} from './rig.js'
import {monster,beastPose} from './beasts.js'

const both=[-1,1],brass=0xe6a453,ivory=0xffdc95,iron=0x564163,blue=0x31305b
const setBack=7.46,base=.883
const plinths=gates.map((g,i)=>{
 const sign=i<4?-1:1
 return {x:sign*setBack,z:-1.013+(i%4)*1.447,i,sign,h:2.186,type:'memorial',action:'查看',name:g.name}
})
export {plinths}

function feet(p,x){
 p.at(x,0,0,0,()=>{
  const body=[[0,.56],[.042,.583],[.123,.577],[.164,.495],[.262,.411],[.345,.378],[.54,.384],[.635,.445],[.685,.531],[.726,.583],[.841,.56],[.852,0]]
  p.rings(0,0,0,body,0xeac5a9,111,16)
  for(let [y,r] of [[.035,.583],[.137,.564],[.244,.456],[.596,.443],[.705,.571],[.814,.574]]){
   p.cyl(0,y,0,r,.035,brass,20,16,r+.014)
   p.cyl(0,y+.022,0,r+.018,.011,ivory,20,16)
  }
  p.cyl(0,.859,0,.511,.048,0x87385c,23,28)
  p.cyl(0,.884,0,.324,.004,0x52263d,23,28)
  for(let j=0;j<16;j++){
   const a=TAU*j/16
   p.at(0,0,0,a,()=>{
    if(j%2){
     p.tube([[0,.179,.474,.025],[0,.286,.422,.022],[0,.404,.373,.037],[0,.566,.415,.02],[0,.661,.513,.018]],brass,20,7)
    }else{
     p.sphere(0,.417,.38,.061,.159,.033,iron,20,9,5)
     p.sphere(0,.417,.401,.035,.116,.028,ivory,20,8,5)
    }
    p.sphere(0,.758,.57,.019,.019,.023,ivory,20,7,5)
   })
  }
  p.box(0,.394,.443,.469,.257,.093,brass,20)
  p.box(0,.397,.499,.427,.21,.023,blue,23)
  for(let f of both){
   p.matrix(f*.223,.388,.498,0,0,PI/4,1,()=>p.box(0,0,0,.154,.154,.074,brass,20))
   p.sphere(f*.226,.39,.529,.051,.046,.033,iron,20,8,6)
  }
 })
}
function vault(p,x,c){
 p.at(x,0,0,0,()=>{
  p.box(0,1.201,-.602,1.439,2.443,.18,iron,20)
  p.box(0,1.341,-.486,1.287,2.149,.081,0x97789d,114)
  p.hoop(0,1.564,-.387,.517,.023,brass,20,36)
  p.hoop(0,1.564,-.397,.481,.009,ivory,20,36)
  for(let f of both){
   p.box(f*.688,1.22,-.396,.067,2.386,.346,iron,20)
   p.box(f*.681,1.23,-.211,.019,2.394,.033,ivory,20)
   p.tube([[f*.687,.56,-.175,.044],[f*.564,.818,-.189,.053],[f*.533,1.138,-.184,.016],[f*.624,1.479,-.196,.024],[f*.546,1.891,-.188,.044],[f*.411,2.202,-.198,.032],[f*.304,2.264,-.188,.025],[f*.236,2.189,-.166,.02],[f*.296,2.127,-.15,.007]],brass,20,8)
   p.tube([[f*.666,1.768,-.171,.037],[f*.597,2.193,-.161,.044],[f*.481,2.333,-.119,.046],[f*.236,2.373,-.122,.024],[0,2.557,-.096,.046]],brass,20,8)
   for(let j=0;j<4;j++){
    let xx=f*(.136+j*.12),yy=2.473-.052*j
    p.tube([[xx,yy,-.12,.032],[xx+f*.086,yy+.029,-.119,.046],[xx+f*.123,yy+.171,-.187,.006]],ivory,20,7)
   }
  }
  p.box(0,2.463,-.449,1.412,.109,.477,0x704571,111)
  p.box(0,2.518,-.404,1.456,.023,.608,brass,20)
  p.hoop(0,2.476,-.039,.123,.024,ivory,20,19)
  p.sphere(0,2.476,-.041,.095,.15,.078,c,22,14,9)
 })
}
function sealed(p,x){
 p.at(x,0,0,0,()=>{
  const y=1.233
  p.cyl(0,.921,0,.241,.074,iron,20,16,.194)
  p.cyl(0,.976,0,.169,.039,brass,20,16,.148)
  p.sphere(0,y,0,.271,.282,.158,0x635288,22,18,9)
  p.hoop(0,y,0,.274,.028,brass,20,28)
  p.hoop(0,y,.117,.196,.019,ivory,20,27)
  for(let f of both){
   for(let j=0;j<3;j++){
    let v=y+.092-j*.085
    p.tube([[f*.188,v,.021,.034],[f*.37,v+.034,-.013,.055],[f*(.524-.047*j),v+.197-.046*j,-.016,.009]],j===1?brass:ivory,20,8)
   }
  }
  p.hoop(0,y+.025,.161,.082,.023,brass,20,17,PI)
  p.box(0,y-.056,.176,.209,.171,.046,ivory,20)
  p.sphere(0,y-.044,.205,.028,.028,.009,blue,23,8,6)
  p.box(0,y-.078,.203,.02,.043,.01,blue)
 })
}

function piece(parent,mat,fn){
 const p=new Pen()
 fn(p)
 let m=new T.Mesh(p.toGeo(),mat)
 m.receiveShadow=true
 parent.add(m)
 return m
}
const size=[.518,.401,.496,.505,.516,.503,.493,.509]
const rotation=[.186,-.109,-.239,.227,.073,.119,.201,.149]
const level=()=>base
const sphere=new T.Sphere(V(),1.53)
const frustum=new T.Frustum(),projection=new T.Matrix4()

export class Memories{
 constructor(hall){
  const mat=hall.material
  this.pairs=both.map(f=>{
   const group=f<0?hall.left:hall.right
   const stops=plinths.filter(n=>n.sign===f)
   let slots=stops.map(n=>{
    let local=f*(n.z-1.043)
    return {n,local,twist:0,raise:0,stars:[]}
   })
   const line=new T.Group()
   line.position.set(f*setBack,0,1.043)
   line.rotation.y=-f*HALF
   group.add(line)
   const stand=piece(line,mat,p=>{
    p.box(0,.094,-.479,5.787,.171,.581,iron,20)
    for(let {local,n} of slots){
     feet(p,local)
     vault(p,local,gates[n.i].color)
    }
   })
   stand.castShadow=true
   for(let o of slots){
    o.seal=piece(line,mat,p=>sealed(p,o.local))
    for(let j=-1;j<=1;j++){
     let gem=piece(line,mat,p=>{
      p.at(o.local+j*.116,.401,.536,0,()=>{
       p.matrix(0,0,.01,0,0,PI/4,1,()=>p.box(0,0,0,.084,.084,.033,ivory,20))
       p.sphere(0,0,.029,.034,.053,.021,gates[o.n.i].color,22,10,6)
       p.sphere(.004,.013,.048,.013,.023,.009,gates[o.n.i].color,21,8,5)
      })
     })
     o.stars.push(gem)
     gem.visible=false
    }
   }
   return {group,line,slots}
  })
 }
 adorn(p){
  if(this.record===p)return
  this.record=p
  for(let {slots} of this.pairs)for(let o of slots){
   const i=o.n.i
   o.victory=!!p.clears[i]
   o.seal.visible=!o.victory
   o.n.name=o.victory?gates[i].boss:gates[i].name+' · 未通关'
   o.n.action=o.victory?'回顾':'查看'
   const grade=p.bests[i]?.grade
   const count=!o.victory?0:grade==='SSS'?3:grade==='SS'?2:1
   o.stars.forEach((el,j)=>{el.visible=count===1?j===1:count===2?j!==1:count===3})
   if(o.rig)o.rig.node.visible=false
   o.twist=o.raise=0
  }
 }
 cut(camera){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(let {line,group,slots} of this.pairs){
   line.visible=group.visible
   if(!group.visible)continue
   for(let o of slots){
    if(!o.victory)continue
    const {x,z}=o.n
    sphere.center.set(x,1.412,z)
    const show=frustum.intersectsSphere(sphere)
    if(o.rig)o.rig.node.visible=show
    o.shown=show
   }
  }
 }
 tick(app,t,dt){
  this.adorn(app.p)
  const near=app.c.nearby
  for(let {group,line,slots} of this.pairs){
   if(!group.visible)continue
   for(let o of slots){
    const n=o.n,{i,x,z,sign}=n
    let active=n===near
    o.raise=damp(o.raise,active?1:0,dt,5)
    if(!o.victory||!o.shown)continue
    if(!o.rig){
     o.rig=new Rig(monster(i+11))
     line.add(o.rig.node)
     o.rig.node.scale.setScalar(size[i])
     o.actor={data:o.rig.def.enemy,x,z,y:base,yaw:0,walk:0,speed:0,air:0,death:0,hurt:0,stride:0,poise:1,seed:i*11.69,phase:0,act:null}
    }
    const r=o.rig
    const view=Math.atan2((app.a.z-z)*sign,Math.abs(app.a.x-x))
    const turn=active?clamp(view*.62,-.441,.441):0
    o.twist=damp(o.twist,turn,dt,3.6)
    const lift=(.049+.013*sin(2.913*t+i))*.81*o.raise
    placeRig(r,o.local,base+lift,-.033,rotation[i]+o.twist,level)
    beastPose(r,o.actor,t*.793+i)
   }
  }
 }
 shine(dust,t){
  const f=dust.fire
  for(const {group,slots} of this.pairs){
   if(!group.visible)continue
   for(let o of slots){
    let {x,z,i}=o.n
    if(o.raise<.012)continue
    let col=gates[i].color
    f.add(x,1.043,z,.937,.478,col,.519*o.raise)
    for(let j=0;j<12;j++){
     let a=j*TAU/12+t*.86,h=(j*.734+t*.546)%1
     f.add(x+.482*cos(a),.899+h*.851,z+.467*sin(a),.033,.066,col,sin(PI*h)*o.raise,.25*sin(a),j%3?2:4)
    }
   }
  }
 }
}

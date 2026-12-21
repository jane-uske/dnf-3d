import {T,TAU,sin,cos,abs,min,max,clamp,rng,damp} from './math.js'
import {slotCount} from './vault.js'
import {newHero} from './book.js'
import {mural} from './selection.js'
import {Pen} from './mesh.js'
import {env,art,surface,uni} from './paint.js'
import {barrel,crate,lantern,flagline} from './town.js'
import {hero,Rig,placeRig,groundShade,gold} from './rig.js'
import {playerPose} from './motion.js'
import {adorn} from './outfit.js'
import {Dust} from './particles.js'
import {photographicPaper,imprint} from './album.js'
import {people,personPose} from './cast.js'

const oak=0xdfa479,wood=0xc09784,old=0x8f6e69,iron=0x604049,copper=0xd38d53,white=0xffffff
const yedges=[1,.692,.374,0],xedges=[0,.334,.667,1]
// Hand-aligned UV islands on the painted sheet. Each surface has its own
// location, outline and lighting in the room, including the creased pennants.
function panel(p,id,x,y,z,w,h,col=white,sag=0){
 const floor=id===4||id===8,L=id%3,U=id/3|0
 const tx=xedges[L]+.005,ty=yedges[U+1]+.005
 p.grid(sag?21:6,sag?12:6,(u,v)=>{
  const k=(u-.5)*w,l=(v-.5)*h
  const wave=sag*(.037*sin(u*22+v)+.023*cos(u*43+v)-.173*abs(u-.5))
  p.v(x+k,y+(floor?0:l)-sag*(1-v)*(.283-.442*abs(u-.5)),z+(floor?-l:wave),
    tx+u*(xedges[L+1]-tx-.005),ty+v*(yedges[U]-ty-.005),30,col)
 })
}
function wrought(p,x,y,z,w,h){
 for(let f of [-1,1]){
  p.box(x+f*w*.5,y,z,.094,h+.08,.142,old,1,.15,h*.73)
  p.box(x+f*w*.461,y,z+.087,.033,h,.046,copper,20)
  p.box(x,y+f*h*.5,z,w+.176,.104,.167,wood,1,w*.61,.2)
  for(let l of [-1,1])p.sphere(x+f*w*.5,y+l*h*.5,z+.119,.069,.069,.057,copper,20,9,6)
 }
}
function tankard(p,x,y,z,r,flask=false){
 p.at(x,y,z,r*.623+.3,()=>{
  if(flask){
   const c=[0x5c7346,0x8d3b28,0x525487,0x3f9478][r%4]
   p.rings(0,0,0,[[.0,.05],[.017,.062],[.151,.064],[.227,.046],[.251,.028],[.304,.022],[.31,.026],[.321,.019]],c,20,10)
   p.cyl(0,.107,0,.066,.087,0xf7c191,22,10)
   p.cyl(0,.329,0,.021,.031,oak,1,8)
  }else{
   p.cyl(0,.086,0,.086,.165,oak,1,10,.071)
   for(let t of [.024,.151])p.cyl(0,t,0,.089,.021,copper,20,10,t<.1?.086:.079)
   p.hoop(.086,.086,0,.046,.009,copper,20,9)
   p.sphere(0,.168,0,.077,.021,.074,0xffde97,22,10,6)
  }
 },.92+.064*(r%4))
}
function stool(p,x,z){
 p.at(x,0,z,x*.48,()=>{
  for(let f of [-1,1])for(let j of [-1,1])p.beam([f*.182,-.014,j*.182],[f*.129,.633,j*.129],.059,.059,oak)
  p.cyl(0,.223,0,.244,.042,copper,20,16)
  p.cyl(0,.592,0,.261,.097,old,1,16)
  p.cyl(0,.652,0,.266,.028,copper,20,16)
  p.cyl(0,.705,0,.264,.076,0x9c3024,23,18,.223)
 })
}
function fireplace(p,x,z){
 p.at(x,.01,z,.23,()=>{
  p.box(0,1.55,-.127,2.895,3.205,1.21,0x977366,4)
  panel(p,3,0,1.606,.49,2.81,3.198,0xcbb5a4)
  for(let f of [-1,1]){
   for(let i=0;i<4;i++){
    p.box(f*.997,.18+i*.409,.64,.376,.39,.587,0xd9b48b,22)
    panel(p,3,f*.997,.18+i*.409,.932,.376,.395,0xd3b587)
   }
  }
  p.box(0,.613,.517,1.687,1.335,.14,0x21131c)
  p.sphere(0,1.191,.577,.887,.644,.11,0x201421,0,24,12)
  for(let i=0;i<=12;i++){
   let a=(i-6)*.245
   p.matrix(sin(a)*.967,1.201+cos(a)*.774,.736,0,0,-a,1,()=>p.box(0,0,0,.211,.378,.495,i%2?0xbb9f88:0xe8b37e,22))
  }
  p.box(0,2.283,.591,2.91,.133,.833,oak,1,2.2,.16)
  p.box(0,2.374,.599,3.04,.081,.918,copper,20)
  p.box(0,.092,.817,2.938,.197,1.281,0xa68a85,22)
  for(let i=0;i<4;i++){
   p.rod([-.64,.215,.827+i*.166],[.66,.32,1.195-i*.131],.096,0x613025,8,10)
  }
  for(let f of [-1,1])lantern(p,f*.923,2.628,.83,.645)
 })
}
function roomMesh(){
 const p=new Pen(),noise=rng(65715),lamps=[],flames=[]
 for(let z=-1;z<=1;z++)for(let i=-3;i<=3;i++){
  panel(p,8,i*3.56,0,z*2.99,3.563,3,0xd0b3a5)
 }
 panel(p,4,0,.014,.279,7.961,3.42,0xe0cdbd)
 p.box(0,2.418,-3.934,21,5.1,.347,0xa88873,4,9.4,2.1)
 p.box(0,.475,-3.671,20.84,.954,.33,old,1,18,.43)
 p.box(0,1.016,-3.524,21,.172,.225,oak,1,17,.181)
 p.box(0,4.176,-3.5,20.98,.373,.448,old,1,11,.318)
 p.box(0,5.46,-.74,20.98,.25,7.381,wood,1,13,4.638)
 for(let i=-4;i<=4;i++){
  let x=i*2.41
  p.box(x,2.43,-3.436,.244,5.28,.269,wood,1,.3,3.9)
  p.box(x,4.66,-.778,.222,.269,6.11,wood,1,.347,5.14)
  for(let h of [.33,1.133,2.93,3.572]){
   p.box(x,h,-3.412,.303,.118,.291,iron,20)
   p.sphere(x,h,-3.247,.037,.037,.04,gold,20,8,5)
  }
  for(let f of [-1,1])p.beam([x,3.278,-3.397],[x+.857*f,4.144,-3.397],.136,.202,oak)
 }
 // Alcoves have a back plane, sill, side posts, and a projecting shelf.
 for(let i=-4;i<=3;i++){
  let x=(i+.5)*2.41,slot=[8,0,2,1,2,0,6,3][i+4]
  let bright=slot===0?white:slot===1?0xe1bc96:0xdfb397
  panel(p,slot,x,2.292,-3.676,2.203,2.364,bright)
  wrought(p,x,2.292,-3.617,2.153,2.393)
  if(slot===2){
   for(let j=0;j<4;j++){
    const h=1.057+j*.783
    p.box(x,h,-3.517,2.21,.081,.344,oak,1,2,.1)
    p.box(x,h+.026,-3.341,2.216,.016,.036,0xc48138,20)
   }
  }
  if(slot===0){
   p.box(x,2.32,-3.517,.069,2.487,.11,wood,1)
   p.box(x,2.283,-3.51,2.235,.062,.12,wood,1)
   p.box(x,1.117,-3.441,2.312,.127,.527,wood,1)
   for(let j of [-1,1])p.box(x+j*.81,.865,-3.374,.093,.643,.123,oak,1)
   lamps.push([x,2.272,-3.187,1.023])
  }
 }
 p.box(-.457,1.014,-2.361,6.4,.117,1.143,oak,1,4,.88)
 for(let i=0;i<7;i++){
  const x=(i-3)*.888-.457
  p.box(x,.461,-2.404,.891,1.021,.91,old,1)
  panel(p,7,x,.515,-1.919,.874,.937,0xd7c2af)
 }
 p.box(-.457,.949,-1.797,6.326,.064,.091,copper,20)
 p.box(-.457,.141,-1.83,6.344,.084,.176,oak,1,5,.118)
 for(let i=0;i<14;i++){
  const x=noise(-3.361,2.538),z=noise(-2.68,-2.011)
  tankard(p,x,1.07,z,i,i%3!==1)
 }
 for(let j of [-2.849,-1.844,.814,1.638])stool(p,j,-1.423)
 for(let x of [-3.332,-.529,2.521]){
  for(let j of [-1,0,1]){
   const h=j===0?.391:.26,x0=x+j*.113
   p.cyl(x0,1.071+h/2,-2.067,.037,h,0xffebbe,22,9)
   p.sphere(x0,1.101+h,-2.067,.019,.055,.017,0xffbc5e,21,9,5)
   flames.push([x0,1.132+h,-2.067,.207])
  }
 }
 fireplace(p,-4.977,-2.91)
 flames.push([-4.763,.592,-1.715,1.9])
 for(let [x,z,s] of [[3.171,-2.291,1.34],[3.785,-1.832,1.129],[-3.716,-1.248,.879],[5.364,-1.01,1.13]])barrel(p,x,.02,z,s,s*.89)
 for(let [x,z,s] of [[-5.038,-.772,.802],[-5.842,-.978,.71],[4.481,-1.016,.763],[5.712,-.452,.633]])crate(p,x,.04,z,s,.137)
 for(let i=0;i<11;i++){
  const x=4.538+i*.27
  p.box(x,i*.222+.093,-2.773,.308,.22,1.76,wood,1)
  p.box(x,i*.222+.202,-2.727,.324,.044,1.892,oak,1)
  if(i%2===0)p.cyl(x,i*.222+.641,-1.911,.051,.902,wood,1,10)
 }
 p.beam([4.44,1.013,-1.912],[7.24,3.323,-1.912],.114,.137,oak)
 for(let x of [-2.411,.014,2.427]){
  let center=abs(x)<.1,top=center?3.83:3.758,h=center?1.517:1.113
  p.rod([x-.688,top,-3.008],[x+.688,top,-3.008],.031,iron,20,8)
  for(let f of [-1,1])p.sphere(x+f*.688,top,-3.008,.064,.064,.064,gold,20,8,6)
  panel(p,5,x,top-h/2,-2.971,center?1.38:.849,h,0xffecdf,.923)
 }
 for(let x of [-3.665,-1.846,1.91,3.807]){
  const z=abs(x)>2.5?-.663:-1.654,y=abs(x)>2.5?2.606:2.914
  p.rod([x,y+.335,z],[x,4.756,z],.019,iron,20,6)
  lantern(p,x,y,z,1.24)
  lamps.push([x,y,z+.067,1.171]);flames.push([x,y,z+.19,.954])
 }
 flagline(p,[-5.224,3.807,-.671],[.016,4.019,-2.461],10,[0x973845,0x287487,0xf4bb51],.626,.397)
 flagline(p,[.016,4.019,-2.461],[5.224,3.891,-.67],10,[0x343c72,0xf8c265,0xbe3c39],.594,.397)
 return {p,lamps,flames}
}


function rugLight(){
 const p=new Pen()
 for(const [a,b,n,col] of [[.707,.688,48,gold],[.579,.576,44,0xffe4ac],[.677,.618,46,0x8e6148]]){
  p.grid(n,1,(s,v)=>{
   const r=v?b:a
   p.v(r*sin(TAU*s),0,r*cos(TAU*s),0,0,20,col)
  })
 }
 for(let j=0;j<16;j++){
  let a=j*TAU/16
  p.matrix(.646*sin(a),.002,.646*cos(a),0,a+.754,0,1,()=>p.box(0,0,0,.053,.012,.053,j%2===0?0xffd990:0x39142a,20))
 }
 return p.toGeo()
}
const plane=()=>0
export class Hearth{
 constructor(app){
  this.app=app
  const {p,flames,lamps}=roomMesh()
  this.flames=flames;this.lamps=lamps
  this.scene=new T.Scene();this.scene.background=new T.Color(0x271525)
  this.camera=new T.PerspectiveCamera(37,1,.067,36)
  const sun=new T.DirectionalLight(0xffe0be,1)
  sun.position.set(3,6,4)
  sun.castShadow=true;const shadow=this.app.view.software?640:1280;sun.shadow.mapSize.set(shadow,shadow)
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.6,far:18})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.012
  this.scene.add(sun,sun.target)
  this.set=new T.Mesh(p.toGeo(),surface(['HEARTH'],{heroMap:uni(art.hearth)}));this.set.receiveShadow=true
  this.scene.add(this.set)
  this.back=mural();this.scene.add(this.back)
  this.dust=new Dust(this.scene)
  const mark=rugLight()
  this.seats=Array.from({length:slotCount},()=>{
   let ring=new T.Mesh(mark,surface(['HEARTH_RING']))
   this.scene.add(ring)
   return {ring,model:null,accent:0}
  })
  this.time=3.81;this.pose=1;this.hover=-1;this.acc=0
  this.friend=null
  this.message='难得人齐，坐下再说。'
  this.host=this.make(people(14))
  placeRig(this.host,-.074,-.018,-3.081,.052,plane)
 }
 make(def){
  const rig=new Rig(def)
  this.scene.add(rig.node);groundShade(rig,this.scene);return rig
 }
 read(list){
  this.files=list;this.hover=-1;this.pose=1;this.acc=1
  this.previews=list.map((p,i)=>p||newHero(i,''))
  for(let [i,p] of this.previews.entries()){
   let seat=this.seats[i]
   {
    const def=hero(p.k,p.equip[0].tier,p.job)
    let r=seat.model
    if(!r)r=seat.model=this.make(def)
    if(r.def!==def)r.change(def)
    r.node.visible=r.shade.visible=true;r.fresh=false
    adorn(r,p.k,p.equip,p.job,p.weave)
   }
   seat.accent=+(i===this.app.slot)
  }
  if(this.reunited&&!this.friend)this.friend=this.make(people(16))
  if(this.friend)this.friend.node.visible=this.friend.shade.visible=false
 }
 get reunited(){return this.files.some(p=>p?.main>=47)}
 select(i,focus=true){
  this.hover=focus?-1:i
  if(focus)this.app.slot=i
  if(i<0)i=this.app.slot
  const items=document.querySelectorAll('.slot-card')
  for(let [k,el] of Array.from(items).entries())el.classList.toggle('selected',k===i)
  if(focus)this.app.audio.ui('page')
 }
 draw(dt=0,photo=false){
  if(this.app.view.software&&!photo){
   const key=[this.pose,innerWidth,innerHeight,this.app.slot].join('/')
   if(dt>0&&this.lastComposition===key)return
   this.lastComposition=key
   for(let i=0;i<this.seats.length;i++)this.seats[i].accent=+(this.app.slot===i)
  }
  this.acc+=dt
  if(dt>0&&this.acc<1/64)return
  const app=this.app,view=app.view,cam=this.camera,t=this.time+=min(.067,this.acc)
  this.acc=0
  const aspect=photo?16/9:innerWidth/innerHeight
  const near=this.files.filter(Boolean).length
  const group=near+(this.reunited?1:0)
  const spacing=photo?1.535:0
  let d=photo?max(4.617,1.97+group*.995):6.21*max(1,1.427/aspect)
  const ht=photo?1.458:1.526,pitch=photo?.103:.146
  cam.position.set(0,ht,d)
  cam.rotation.set(-pitch,0,0);cam.aspect=aspect
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  view.light(0,0,0,t,9.3,0,-1)
  env.cutaway.value.set(0,1,0,0)
  env.day.value=.746
  env.sunD.value.set(.42,.758,.51).normalize()
  env.sunTint.value.set(1.129,1.039,.976)
  env.shadeTint.value.set(.758,.705,.867)
  env.fogRange.value.set(6,31)
  env.mist.value.set(.238,.125,.171)
  env.spot.value.set(-4.7,.752,-1.06)
  env.spotLightRGB.value.set(1,.412,.077).multiplyScalar(.281+.063*sin(t*7.231)+.039*sin(t*12.311))
  for(let i=0;i<5;i++){
   let a=this.lamps[i+1]
   env.lanterns.value[i].set(a[0],a[1],a[2],a[3]*.491)
  }
  for(let [x,y,z,w] of this.flames){
   let k=w*(1+.077*sin(t*4.85+x))
   this.dust.fire.add(x,y,z,k,k,0xff8c48,.473)
   this.dust.fire.add(x,y,z,k*.53,k*.419,0xffe788,.34)
  }
  for(let i=0;i<98;i++){
   const [a,b,c,s,z]=this.dust.seeds[i],v=(s+t*(.69+b*.41))%1
   if(i<36){
    let k=sin(v*3.142)*.454
    this.dust.fire.add(-4.738+a*.592+.045*cos(t*6+i),.379+v*.61+.04*sin(i*8+t*4),-1.74+c*.181,.154*k,.649*k,0xff7323,k*2.13,.29*sin(i+t*3),5)
    this.dust.fire.add(-4.778+a*.756,.47+v*v*1.419,-1.584+c*.284,.012,.021,0xffb565,k*1.927)
   }else{
    this.dust.fire.add(a*4.231+.068*cos(t+i),b*3.47+.078*sin(t*1.36+i),c*2.78,.018,.018,0xffd283,(.63+.27*sin(i+t*1.893))*z,0,i%3===1?4:0)
   }
  }
  this.dust.finish()
  this.host.node.visible=this.host.shade.visible=false
  this.set.visible=photo;this.back.visible=!photo
  this.back.material.uniforms.extent.value=aspect
  personPose(this.host,t,false)
  let distance=(d*cos(pitch)+(ht-1)*sin(pitch))*Math.tan(cam.fov*Math.PI/360)*2
  let step=photo?spacing:distance*aspect*min(.907,1560/app.W)/slotCount
  const hover=this.hover===-1?app.slot:this.hover
  let head=0
  for(let [i,seat] of this.seats.entries()){
   const {ring,model:r}=seat,p=photo?this.files[i]:this.previews[i]
   if(r)r.node.visible=r.shade.visible=!!p
   let j=photo?head:i
   if(p)head++
   let x=step*(j-(photo?group-1:slotCount-1)*.5)
   if(j===0&&p?.k===0&&window.localLibrary?.blade)x+=photo?.24:.116
   if(j===0&&p?.k===4)x+=photo?.146:.089
   let z=photo?-.078*abs(x):0
   ring.visible=!photo
   seat.accent=damp(seat.accent,+(hover===i),dt,11.2)
   ring.position.set(x,.031,0)
   const scale=clamp(.61*step,.743,1.076)
   ring.scale.setScalar(scale)
   ring.material.uniforms.dye.value.set(1-.59*seat.accent,.748+.41*seat.accent,.562+.98*seat.accent).multiplyScalar(.39+1.123*seat.accent)
   if(!p)continue
   const target=Math.atan2(-x,d-z)
   // Fan each gesture towards the lens, leaving headroom on both sides.
   const poseId=this.pose===0&&p.k===4?4:this.pose
   let yaw=target+[[.643,-.197,-.168,-.208,-.328],[-.165,-.176,-.221,-.218,-.342],[-.217,.209,.112,.311,.448],[.582,-.142,-.226,-.198,-.247]][this.pose][p.k]
   if(p.k===4&&j===0&&this.pose===1)yaw=target-.705
   if(p.k===0&&r.def.ascetic&&this.pose===1)yaw=target+(j===0?.559:.412)
   placeRig(r,x,.031,z,yaw,plane)
   const actor={ready:.483+seat.accent*.379,walk:0,stride:0,air:0,dash:0,hurt:0,death:0,poseId,poseBlend:1}
   playerPose(r,actor,t*1.046+i*1.617,dt)
   if(r.def.ascetic)r.node.scale.setScalar(photo?1:.922)
  }
  if(this.friend){
   let r=this.friend
   r.node.visible=r.shade.visible=photo&&this.reunited
   if(r.node.visible){
    placeRig(r,(group-1)*spacing*.5,.041,-.118,-.416,plane)
    personPose(r,t+.789,true)
   }
  }
  view.renderer.render(this.scene,cam);view.submitted()
 }
 async photograph(){
  if(this.busy||!this.files.some(Boolean))return
  this.busy=true
  const app=this.app,{renderer}=app.view
  const list=this.files.filter(Boolean).map(p=>p.name),reunion=this.reunited
  if(reunion)list.push('岑')
  const dst=document.createElement('canvas')
  dst.width=1920;dst.height=1080
  let px=renderer.getPixelRatio()
  try{
   renderer.setPixelRatio(1)
   renderer.setSize(dst.width,dst.height,false)
   this.draw(0,true)
   const g=photographicPaper(dst,renderer.domElement)
   imprint(g,dst.width,dst.height,{app,message:list.length===1?'给未来的自己，留个座。':this.message,party:list})
  }catch{
   this.busy=false;app.notify('合影没有保存下来，请重试。');return
  }finally{
   renderer.setPixelRatio(px);app.view.resize(app.settings.quality)
   this.draw(0)
  }
  const blob=await new Promise(r=>dst.toBlob(r,'image/png'))
  this.busy=false
  if(!blob){app.notify('合影没有保存下来，请重试。');return}
  const link=document.createElement('a'),url=URL.createObjectURL(blob)
  link.download='归风战记_风炉城合影_'+Date.now()+'.png';link.href=url
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  app.audio.ui('rare');app.notify('酒馆合影已生成　1920 × 1080')
 }
}


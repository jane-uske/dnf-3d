import {T,TAU,PI,sin,cos,rng} from './math.js'
import {Pen} from './mesh.js'
import {art,uni,env,surface} from './paint.js'

// The same ground height as the turntable and its sparring preview.
const navy=0x233150,old=0x8c714c,raised=0xd49b54,hi=0xffd289
function dais(p){
 const rim=(y,r,d,c)=>p.rings(0,0,0,[[y-.013,r],[y,r],[y,r-d],[y-.011,r-d]],c,20,104,16,.28)
 p.rings(0,0,0,[[-.351,1.47],[-.261,1.54],[-.229,1.633],[-.202,1.658],[-.13,1.551],[-.094,1.55],[-.049,1.489],[-.022,1.427],[-.014,1.365]],navy,31,96,11,.81)
 p.grid(104,3,(u,v)=>{
  const a=u*TAU,r=(1-v)*1.375,x=sin(a)*r,z=cos(a)*r
  p.v(x,-.015,z,x*.517,z*.517,51,0x809bbc)
 })
 rim(-.068,1.558,.037,old);rim(-.137,1.568,.036,old)
 rim(-.198,1.646,.049,hi)
 rim(-.011,1.421,.034,raised)
 rim(-.009,1.361,.018,old)
 rim(-.009,1.209,.021,old)
 rim(-.008,1.119,.023,raised)
 rim(-.006,.831,.008,hi)
 const pin=(a,r,y=-.003)=>[sin(a)*r,y,cos(a)*r]
 for(let i=0;i<96;i++){
  const a=i*TAU/96
  p.at(0,0,0,a,()=>{
   if(i%8){
    p.box(0,-.006,1.305,.013,.009,i%2?.071:.114,i%2?raised:hi,20)
    return
   }
   const r=i%24?1.113:1.321
   const dip=.711
   p.face(pin(0,r),pin(0,.226),pin(-.152,dip),null,0x7797ad,20)
   p.face(pin(0,r),pin(.152,dip),pin(0,.226),null,0x344369,22)
   p.face(pin(0,1.389),pin(-.085,1.299),pin(0,1.163),pin(.085,1.299),0xc89458,20)
   p.face(pin(0,1.354,.002),pin(-.047,1.3,.002),pin(0,1.202,.002),pin(.047,1.3,.002),0x97e2ff,21)
   p.box(0,-.128,1.56,.14,.064,.053,old,20)
   p.sphere(0,-.133,1.561,.047,.034,.071,hi,20,9,6)
  })
 }
}
// The painterly nave provides far architecture. The model, plinth, shadows,
// motes and all combat sequences are live meshes and share the in-game rig.
export function mural(){
 const mat=new T.ShaderMaterial({
  depthWrite:false,depthTest:false,
  uniforms:{nave:uni(art.emberhall),extent:uni(1)},
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,.999,1.);}',
  fragmentShader:`uniform sampler2D nave;
  varying vec2 coord;
  uniform float extent;
  void main(){
   vec2 fill=vec2(min(1.,extent*.5625),min(1.,1.777778/extent));
   vec2 sampleAt=(coord-.5)*fill+.5;
   vec3 col=texture2D(nave,sampleAt).rgb;
   float side=abs(coord.x-.5)*2.;
   float core=1.-smoothstep(.14,.93,side);
   float left=1.-smoothstep(.06,.41,coord.x);
   col*=vec3(.955,.933,.98)*(.74+.26*core);
   col+=vec3(.013,.005,.012)*(1.-core);
   col=mix(col,col*vec3(.62,.61,.69),left);
   col*=.78+.22*smoothstep(.06,.54,coord.y);
   gl_FragColor=vec4(col,1.);
  }`
 })
 const m=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 m.frustumCulled=false;m.renderOrder=-487
 return m
}
// A folded letter from the star-reader's story. Each creased wing has its
// own hinge. The point of the breast hovers above the animated palm.
function paperSwift(){
 const cream=0xfff2dc,red=0xb64255,brown=0x6b394e,rose=0xd39089
 const group=new T.Group(),mat=surface([]),wings=[]
 const add=p=>{
  const m=new T.Mesh(p.toGeo(),mat)
  m.castShadow=true
  group.add(m)
  return m
 }
 const crease=(p,a,b,size=.0014,c=brown)=>p.rod(a,b,size,c,0,6)
 const p=new Pen()
 for(let f of [-1,1]){
  let chest=[.048,.004,f*.019],back=[-.073,.014,.004*f],ridge=[.001,.035,0],belly=[.013,-.031,0],brow=[.081,.036,.009*f],bill=[.117,.016,0],tail=[-.158,.042,f*.04]
  p.face(back,ridge,chest,null,cream,0)
  p.face(back,belly,chest,null,0xe5b8b2,0)
  p.face(brow,chest,ridge,null,cream,0)
  p.face(brow,bill,chest,null,rose,0)
  p.face(tail,back,belly,null,cream,0)
  p.face(tail,back,[-.075,.016,.023*f],null,red,0)
  p.face([.043,.009,.019*f],[.014,.008,.018*f],[.013,-.012,.014*f],null,red,21)
  crease(p,bill,brow);crease(p,chest,belly);crease(p,back,tail)
  crease(p,brow,ridge,.0017,red)
  crease(p,tail,belly,.0014,red)
  p.sphere(.079,.027,.011*f,.004,.004,.003,brown,0,8,6)
  const w=new Pen()
  let A=[.039,0,0],B=[-.058,0,0],C=[-.083,.016,.072*f],D=[-.109,.002,.153*f],E=[-.009,.008,.11*f],F=[.003,.011,.045*f]
  w.face(A,B,C,F,cream,0)
  w.face(C,D,E,F,0xe1b1aa,0)
  w.face(A,E,F,null,cream,0)
  w.face(D,E,[-.088,.009,.123*f],null,red,0)
  for(let [a,b] of [[A,B],[B,C],[C,D],[D,E],[E,A]])crease(w,a,b)
  crease(w,C,A,.0013,rose);crease(w,D,F,.0014,red)
  for(let i=0;i<5;i++){
   let a=TAU*i/5
   w.sphere(-.029+.009*cos(a),.009,(.047+.009*sin(a))*f,.005,.005,.005,red,0,6,4)
  }
  const wing=add(w)
  wing.position.set(0,.011,.012*f)
  wings.push({f,wing})
 }
 p.face([.081,.036,-.009],[.081,.036,.009],[.001,.035,0],null,cream,0)
 add(p)
 const update=(hand,yaw,t)=>{
  const climb=.074+.015*sin(t*2.83)
  group.position.copy(hand)
  group.position.y+=climb
  group.rotation.set(.078*cos(t*1.17),yaw+.379+.245*sin(t*1.358),.101*sin(t*2.83),'YXZ')
  for(let {f,wing} of wings)wing.rotation.x=-f*(.693+.243*sin(t*4.308)+.237*sin(t*2.83+.7))
 }
 return {group,update}
}
const accents=[0xb6ecff,0xffca72,0x67e6d7,0xebb0ff,0xffd373]
export class SelectionHall{
 constructor(app){
  this.app=app
  const g=this.group=new T.Group(),p=new Pen()
  dais(p)
  this.back=mural()
  this.disc=new T.Mesh(p.toGeo(),surface([]))
  this.disc.receiveShadow=true
  this.swift=paperSwift()
  g.add(this.back,this.disc,this.swift.group)
  app.view.scene.add(g)
  const rand=rng(88)
  this.sparks=Array.from({length:84},()=>[rand(),rand(),rand(),rand()])
 }
 show(visible){
  this.group.visible=visible
  this.app.world.root.visible=!visible
 }
 light(t){
  const app=this.app,a=app.c.a,trial=app.trial
  this.back.material.uniforms.extent.value=app.view.camera.aspect
  this.disc.position.set(0,a.y,a.z)
  this.disc.scale.setScalar(1+(trial?.e||0)*1.668)
  env.sunTint.value.set(1.121,1.052,.967)
  env.shadeTint.value.set(.543,.594,.821)
  env.sunD.value.set(-.581,.627,.537).normalize()
  env.shadowFade.value=.45
  env.spot.value.set(-.167,1.358,a.z-1.457)
  env.spotLightRGB.value.set(.103,.246,.388).multiplyScalar(1+.088*sin(t*2.15))
  env.fogRange.value.set(15,42);env.mist.value.set(.28,.37,.51)
  env.airGlow.value=0
 }
 draw(e,t){
  const app=this.app,a=app.c.a
  const bird=this.swift.group
  bird.visible=app.k===3&&!app.trial&&app.poseId===1
  if(bird.visible)this.swift.update(app.team.rig.point(9,0,-.101,0),a.yaw,t)
  let f=e.f,d=e.dust.fire,col=accents[app.k]
  let r=1.146,phase=t*.17
  if(app.trial||app.magnify>.23)return
  if(bird.visible){
   const q=bird.position
   d.add(q.x,q.y,q.z-.09,.27,.26,col,.29,0,0)
   for(let i=0;i<7;i++){
    const a=t*1.51+i*2.694,r=.106+.048*sin(a*3.11)
    d.add(q.x+r*sin(a),q.y+.06*cos(i+t*3),q.z+cos(a)*r,.019,.023,i%2?0xffdcaf:col,.78+.21*sin(i+t*2.6),a,4)
   }
  }
  f.ring(0,.027,a.z,1.238,1.22,col,.764,TAU,0,.172,true)
  f.ring(0,.021,a.z,1.226,1.125,col,.239,TAU,0,.047,true)
  f.ring(0,.018,a.z,1.409,1.386,col,.718,TAU,0,.33,true)
  for(let k=0;k<8;k++){
   let u=k*PI/4+phase
   f.ring(0,.03,a.z,r,r-.022,col,.86,.563,u,.044,true,12)
   d.add(sin(u)*r,a.y+.018,a.z+cos(u)*r,.112,.125,col,.573,-u,4)
  }
  for(let [u,v,w,q] of this.sparks){
   let y=(v+t*(.031+w*.049))%1
   let x=(u-.5)*6.1+.126*sin(q*34+t*1.4)
   let z=a.z-1.56+q*2.14
   let size=.011+w*.026
   d.add(x,a.y+y*3.38,z,size,size,w>.26?col:0xffdf76,(.39+.31*sin(t*2+v*56))*sin(y*PI),t*.97,v>.64?4:0)
  }
 }
}

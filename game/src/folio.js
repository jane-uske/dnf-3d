import {IM,art} from './paint.js'
import {T,V,clamp,sin,cos,smooth,color,mix,PI} from './math.js'

const shelf=window.localLibrary?.leaves
const pages=window.localLibrary?.pages
export const hasLeaf=id=>!!shelf?.[id]
export function getFrame(id,index=0){
 const q=shelf?.[id]?.frames
 return q?.[clamp(index,0,q.length-1)]
}
export function inkFrame(ctx,id,index,x,y,w,h){
 const f=getFrame(id,index),img=IM[f?.page]
 if(!img)return false
 ctx.drawImage(img,f.u,f.v,f.sw,f.sh,x,y,w||f.w,h||f.h)
 return true
}
export function inkNumber(ctx,id,text,x,y,height,alignment=.5){
 const keys=String(text).split('').map(Number)
 if(!hasLeaf(id)||!keys.length||keys.some(n=>!Number.isInteger(n)))return false
 const frames=keys.map(n=>getFrame(id,n))
 const widths=frames.map(f=>height*f.w/f.h),gap=-Math.max(1,height*.079)
 x-=alignment*(widths.reduce((a,b)=>a+b,0)+gap*(keys.length-1))
 for(let i=0;i<keys.length;i++){
  inkFrame(ctx,id,keys[i],x,y-height,widths[i],height)
  x+=widths[i]+gap
 }
 return true
}
const maxQuads=192
// One transparent dynamic mesh per texture page. Quad basis vectors are
// chosen in world space so floor decals, blade sweeps and upright sparks
// can use the same buffer and share depth testing with actors.
class PaintPage{
 constructor(id,scene){
  const v=new T.BufferGeometry()
  this.w=pages[id].w;this.h=pages[id].h
  const prop=(name,stride)=>{
   const a=new T.BufferAttribute(new Float32Array(maxQuads*4*stride),stride)
   a.setUsage(T.DynamicDrawUsage)
   v.setAttribute(name,a)
   return a
  }
  this.p=prop('position',3);this.uv=prop('uv',2);this.c=prop('rgb',3)
  const idx=[]
  for(let i=0;i<maxQuads;i++){let k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3)}
  v.setIndex(idx);v.setDrawRange(0,0)
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   uniforms:{atlas:{value:art[id]}},
   vertexShader:`attribute vec3 rgb; varying vec3 color; varying vec2 tc;
    void main(){tc=uv;color=rgb;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D atlas; varying vec2 tc;varying vec3 color;
    void main(){vec4 tex=texture2D(atlas,tc);gl_FragColor=vec4(tex.rgb*color,tex.a);}`
  })
  m.forceSinglePass=true
  this.object=new T.Mesh(v,m);this.object.frustumCulled=false;this.object.renderOrder=14;this.object.visible=false
  scene.add(this.object)
  this.count=0
 }
 quad(f,center,right,up,col,alpha,left=-.5,base=-.5){
  if(this.count>=maxQuads||alpha<=.001)return
  const k=(this.count++)*4
  const [r,g,b]=color(col),x0=(f.u+.24)/this.w,dx=(f.sw-.48)/this.w,y0=1-(f.v+f.sh-.24)/this.h,dy=(f.sh-.48)/this.h
  for(let i=0;i<4;i++){
   let a=+(i===1||i===2),d=+(i>=2),s=a+left,t=d+base
   this.p.setXYZ(k+i,center.x+right.x*s+up.x*t,center.y+right.y*s+up.y*t,center.z+right.z*s+up.z*t)
   this.uv.setXY(k+i,x0+dx*a,y0+dy*d)
   this.c.setXYZ(k+i,r*alpha,g*alpha,b*alpha)
  }
 }
 finish(){
  const n=this.count
  this.object.visible=!!n
  if(n){
   for(const a of [this.p,this.c,this.uv]){
    a.clearUpdateRanges()
    a.addUpdateRange(0,4*n*a.itemSize);a.needsUpdate=true
   }
   this.object.geometry.setDrawRange(0,n*6)
  }
  this.count=0
 }
}
export class Kinetics{
 constructor(view){
  this.scene=view.scene;this.camera=view.camera
  this.drawers={};this.active=[];this.time=0
 }
 clear(){
  this.active.length=0
  for(let r of Object.values(this.drawers)){r.count=0;r.finish()}
 }
 add(id,v,w,h,life,config={}){
  if(!shelf?.[id]||this.active.length>=122)return
  this.active.push({id,v:v.clone(),w,h,life,t:0,col:0xffffff,scale:1,alpha:1,spin:0,rot:0,...config})
 }
 hit(v,m,h,power,n){
  if(n>4||h.pull)return
  const s=power*(n===0?1.052:.76)
  this.add('strike',v,1.52*s,1.29*s,.209,{rot:h.clip==='reverse'?1.17:-.24,alpha:n===0?.866:.562})
  if(h.heavy&&n<2)this.add('cinders',v,1.627,1.923,.428,{rise:.534,alpha:.88})
  if(m.i===2)this.add('mist',v,1.767,2.284,.441,{col:0xce79ff,alpha:.852,spin:.72})
 }
 swing(a,m,h,v){
  const yaw=a.yaw,front=(z,y)=>V(a.x+z*sin(yaw),a.y+a.air+y,a.z+z*cos(yaw))
  const dir=h.clip==='reverse'?-1:1,up=h.clip==='rise'||h.clip==='up',s=m.i
  if(h.echo)return
  if(s===2){
   if(h===m.hits[0]){
    this.add('curse',front(1.433,.112),6.6,5.8,.697,{floor:true,alpha:.837,spin:-1.813})
    this.add('spirit',front(.611,1.335),2.44,2.21,.524,{alpha:1.016,col:0xbe79ff,scale:1.39,spin:-.38})
   }
   if(h.pull){
    this.add('dark',front(1.099,1.134),2.217,2.83,.346,{col:0x8725ff,rot:2.6*h.t,spin:1.82,alpha:.914})
    return
   }
   this.add('flare',front(1.547,1.213),5.3,2.768,.296,{col:0xbb4dff,alpha:1.476,rot:-.216,scale:1.251})
   this.add('air',front(1.328,1.282),4.16,1.138,.231,{col:0xf7a4ff,rot:-.384,alpha:.842})
  }else if(h.drawSword){
   this.add('crescent',front(0,1.24),4.9,1.82,.26,{col:0x9eeeff,alpha:1.18,rot:yaw})
   this.add('crescent',front(0,1.24),-4.9,1.82,.26,{col:0xffffff,alpha:.96,rot:yaw+PI})
   this.add('flare',front(.15,1.24),5.6,2.1,.24,{col:0x7be0ff,alpha:1.05,rot:yaw})
   this.add('air',front(.25,1.22),5.8,1.28,.22,{col:0xffffff,alpha:.92,rot:0})
   this.add('embers',front(.1,1.08),2.6,2.8,.38,{col:0x9eeeff,rise:.95,alpha:.9})
  }else if(s===3||s===5&&h.final&&m.art==='blood'){
   this.add('fissure',v,7.8,7.4,.914,{floor:true,alpha:1.632,rot:yaw,scale:1.047})
   this.add('quake',v,7.2,6.676,.563,{floor:true,alpha:1.26,rot:yaw,scale:1.25})
   this.add('fire',v.clone().add(V(0,.81,0)),2.7,2.316,.491,{rise:.51})
   this.add('ash',v.clone().add(V(0,1.13,0)),3.73,3.91,.844,{rise:1.22})
   for(let i=0;i<6;i++){
    let u=i*PI/3+yaw
    this.add('flame',v.clone().add(V(2.512*sin(u),.911,2.512*cos(u))),1.106,2.561,.464,{alpha:.837,rise:.511,t:-.052})
   }
  }else if(up){
   this.add('cut',front(1.19,1.31),3.066,2.71,.262,{alpha:.811,col:0xf6faff,rot:.913,rise:.812})
   this.add('flare',front(1.184,1.373),2.855,3.338,.278,{alpha:.594,col:0x59acff,rot:1.311,rise:.682})
   this.add('embers',front(.95,1.008),1.617,2.011,.401,{rise:1.47})
  }else if(s===1||s===4){
   this.add('crescent',front(1.223,1.261),dir*3.941,1.742,.187,{rot:dir*.427,alpha:.72,col:s===4?0x75c4ff:0xf3eaff})
   if(h.heavy)this.add('cut',front(1.536,1.288),3.361,2.721,.217,{rot:.744,alpha:.779})
  }else if(s===5){
   this.add(m.art==='blood'?'blood':'cut',front(1.55,1.269),dir*3.216,2.47,.21,{rot:dir*.47,alpha:.784})
  }else {
   this.add('air',front(1.087,1.247),dir*3.479,.854,.176,{alpha:.689,rot:-dir*.294,scale:1.15})
  }
 }
 enemy(e){
  const code=e.from?.data?.artCode
  if(!code||e.shape==='shot')return
  const v=V(e.x,e.y,e.z),u=v.clone().add(V(0,.67,0)),s=clamp(2*e.r,1.1,7.74)
  if(code==='kain'){
   this.add('lightning',u,1.76,1.113,.221,{rot:.317,col:0xc5f4ff,alpha:.973})
   if(e.shape==='lane'||e.shape==='cone')this.add('strikeDown',u,2.462,1.941,.224,{rot:-1.362,alpha:.712})
   else this.add('stormSeal',v,s,s,.333,{floor:true,spin:-.51,alpha:.834})
  }else if(code==='klaha'||code==='ghoul'){
   this.add('cold',v,s,s,.524,{floor:true,alpha:.693,spin:.185})
   this.add('ice',u,1.284,2.487,.674,{alpha:.719,rise:.527})
  }else if(code==='pinoche'){
   this.add('pyre',v,s,s,.666,{floor:true,alpha:.833})
   this.add('fireHit',u,2.533,1.986,.462,{rise:.151,alpha:.81})
   this.add('flame',u,1.289,2.971,.661,{rise:.313,alpha:.852})
  }else if(code==='toxin'||code==='venomCat'){
   this.add('mist',u,2.157,1.965,.648,{col:0xc35afa,rise:.27,alpha:.746})
   this.add('rot',v,s,s,.79,{col:0xc984fd,alpha:.657,floor:true,spin:-.52})
  }else if(e.from.data.form==='cat'){
   for(let i=0;i<3;i++)this.add('air',u.clone().add(V(0,.176*i,0)),1.923,.375,.214,{rot:-.539,alpha:.572,t:-.023*i,col:0xe288ff})
  }else if(e.from.data.form==='ox'&&e.shape==='disc'){
   this.add('quake',v,s,s,.419,{floor:true,alpha:.615})
   if(e.kind==='axe'||e.kind==='quake')this.add('fissure',v,s,s,.763,{floor:true,alpha:.827})
  }
 }
 projectiles(b){
  for(let e of b.hazards){
   const code=e.from?.data?.artCode
   if(!code||e.shape!=='shot'||!e.fire||e.kind==='stone')continue
   const fire=code==='pinoche'||code==='emberGob'
   this.paint({id:fire?'fireball':'bolt',v:V(e.x,e.y,e.z),w:fire?.871:1.064,h:.913,alpha:.926,col:0xffffff,rot:(fire?-1.1:0)+.29*sin(this.time*6)},(this.time*2.74)%.87)
  }
 }
 hand(b,r){
  if(!r.def.ascetic||!b.a.act)return
  const m=b.a.act,t=m.t
  if(m.i===2&&m.t<m.last+.05){
   const v=r.point(9,0,-.077,0)
   this.paint({id:'cursed',v,w:.624,h:.968,alpha:1.833,col:0xe148ff,rot:.18},(t*1.763)%1)
   this.paint({id:'dark',v,w:.922,h:1.341,alpha:.78,col:0xad65ff,rot:-t*5},(t*3)%1)
  }
  if((m.i===1||m.i===4)&&t<m.last+.128){
   const v=r.point(21,0,0,.942)
   this.paint({id:'wisp',v,w:.681,h:1.153,col:0x92dfff,alpha:1.152,rot:-.38},(t*3.22)%1)
  }
 }
 paint(e,t){
  const frames=shelf?.[e.id]?.frames
  if(!frames)return
  const f=frames[Math.min(frames.length-1,Math.floor(t*frames.length))]
  const d=this.drawers[f.page]??=new PaintPage(f.page,this.scene)
  const a=e.rot+(e.spin||0)*t,x=cos(a),z=sin(a)
  const w=e.w*mix(1,e.scale||1,t),h=e.h*mix(1,e.scale||1,t)
  const pos=V().copy(e.v)
  let right=V(x,0,z),up=V(z,0,-x)
  if(e.floor){
   pos.y=this.field(pos.x,pos.z)+.093
   right.y=(this.field(pos.x+x,pos.z+z)-this.field(pos.x-x,pos.z-z))*.5
   up.y=(this.field(pos.x+z,pos.z-x)-this.field(pos.x-z,pos.z+x))*.5
  }else{
   right.set(x,z,0).applyQuaternion(this.camera.quaternion)
   up.set(-z,x,0).applyQuaternion(this.camera.quaternion)
   pos.y+=(e.rise||0)*t
  }
  d.quad(f,pos,right.multiplyScalar(w),up.multiplyScalar(h),e.col,e.alpha*(1-smooth(.746,.995,t)))
 }
 tick(b,r,dt){
  this.field=b.w.field;this.time+=dt
  this.hand(b,r)
  this.projectiles(b)
  let n=0
  for(const e of this.active){
   if(e.t>=e.life)continue
   if(e.t>=0)this.paint(e,e.t/e.life)
   this.active[n++]=e;e.t+=dt
  }
  this.active.length=n
  for(const d of Object.values(this.drawers))d.finish()
 }
}

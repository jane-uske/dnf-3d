import {T,V,clamp,smooth,sqrt} from './math.js'

// Each print stores the actor's previous world transform and thirty-two joint
// matrices. It can be examined from any angle, including the frozen F8 camera.
// Reserve bit zero for the main character. Each other bit admits one layer
// of this colour per pixel even with crossed arms, hair or layered clothing.
const vertex=`
 attribute vec4 paint;
 uniform mat4 bones[32];
 uniform float stroke;
 varying float localH,glint,side;
 void main(){
  int id=int(paint.a+.01);
  mat4 bone=bones[id];
  vec4 local=bone*vec4(position,1.);
  localH=local.y;
  vec3 norm=normalize(normalMatrix*(mat3(bone)*normal));
  glint=id==21||id==22?1.:0.;
  side=abs(norm.z);
  vec4 eye=modelViewMatrix*local;
  eye.xy+=normalize(norm.xy+vec2(.001))*stroke*clamp(-eye.z*.143,.69,1.57);
  gl_Position=projectionMatrix*eye;
 }
`
const fragment=`
 uniform vec3 tint;
 uniform float fade,stroke,phase;
 varying float localH,glint,side;
 void main(){
  float rim=1.-smoothstep(.15,.61,side);
  float glow=.16*glint+.09*rim;
  float line=step(.843,fract(localH*18.-phase*1.1));
  vec3 body=mix(tint*.492,tint*1.266,clamp(.47*localH,0.,1.));
  vec3 edge=mix(tint,vec3(1.),.417+glint*.262);
  vec3 ink=stroke>0.?edge:mix(body,vec3(1.),glow+.061*line);
  float strength=stroke>0.?.685:.374+glow+.156*rim+.096*line;
  gl_FragColor=vec4(ink,fade*strength);
 }
`
const base=[0x70bfff,0xff9c44,0x7ad9ee,0xbf89ff,0xffc457]
const uniform=value=>({value})
class Print{
 constructor(scene,i,geo){
  this.mats=Array.from({length:32},()=>new T.Matrix4())
  this.color=V()
  this.opacity=uniform(0)
  this.phase=uniform(0)
  const defaults={bones:uniform(this.mats),tint:uniform(this.color),fade:this.opacity,phase:this.phase}
  const bit=4<<i
  const layer=stroke=>{
   const material=new T.ShaderMaterial({
    uniforms:{...defaults,stroke:uniform(stroke)},vertexShader:vertex,fragmentShader:fragment,
    transparent:true,depthWrite:false,depthTest:true,
    side:stroke?T.BackSide:T.DoubleSide,forceSinglePass:true,
    stencilWrite:true,stencilRef:0,stencilFunc:T.EqualStencilFunc,
    stencilZPass:T.InvertStencilOp,stencilWriteMask:bit,stencilFuncMask:1|bit
   })
   const mesh=new T.Mesh(geo,material)
   mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.visible=false
   mesh.renderOrder=-733+i*2+(stroke?1:0)
   scene.add(mesh)
   return mesh
  }
  this.core=layer(0);this.edge=layer(.016)
  this.t=2;this.life=0
 }
 snap(rig,rgb,life,outline){
  rig.node.updateMatrix()
  this.color.set((rgb>>16&255)/255,(rgb>>8&255)/255,(rgb&255)/255)
  this.life=life;this.t=0;this.outline=outline
  for(let obj of [this.core,this.edge]){
   obj.geometry=rig.mesh.geometry
   obj.matrix.copy(rig.node.matrix)
   obj.matrixWorldNeedsUpdate=true
  }
  for(let j=0;j<32;j++)this.mats[j].copy(rig.mats[j])
 }
 advance(dt){
  this.t+=dt
  const active=this.t<this.life
  this.core.visible=active
  this.edge.visible=active&&this.outline
  if(!active)return
  const f=clamp(this.t/this.life)
  this.phase.value=f
  this.opacity.value=smooth(.022,.131,f)*(1-smooth(.154,1,f))
 }
 end(){
  this.t=2;this.advance(0)
 }
}

export class Afterimages{
 constructor(scene){
  this.scene=scene
  this.seats=[[],[]]
  this.quality=2
  this.enabled=true
 }
 clear(){
  for(let row of this.seats){
   for(let obj of row)obj.end()
   row.clock=0;row.move=null;row.prev=null;row.source=null
  }
 }
 step(slot,b,rig,dt){
  const items=this.seats[slot]
  const a=b?.a
  if(!a||!this.enabled||!rig||a.death||items.source!==a){
   if(items.source)for(let obj of items)obj.end()
   items.source=a;items.move=null;items.clock=0
   if(!this.enabled||!a||!rig||a.death)return
  }
  const limit=this.quality<=0?1:this.quality<2?2:3
  for(let i=0;i<items.length;i++){
   if(i<limit)items[i].advance(dt)
   else items[i].end()
  }
  if(!dt||!rig.node.visible)return
  const m=a.act,dash=a.dash>0
  const skill=!!(m&&m.t<m.last+.092&&((m.k<2||m.k===4)&&(m.i===1||m.i===4||m.i===5)||m.arc>.9||m.flight&&m.idx===2))
  if(!dash&&!skill){
   items.move=null;return
  }
  const action=dash?'dash':m
  const gap=limit===1?.093:dash?.056:.069
  const p=rig.node.position
  const x=p.x,y=p.y+rig.pos[0].y,z=p.z
  if(items.move===action){
   items.clock+=dt
   const D=sqrt((x-items.x)**2+(y-items.y)**2+(z-items.z)**2)
   if(items.clock<gap&&(limit===1||D<1.163)||D<(dash?.287:.186))return
  }
  if(items.length<limit)items.push(new Print(this.scene,slot*3+items.length,rig.mesh.geometry))
  let obj=items[0]
  for(let i=1;i<Math.min(items.length,limit);i++)if(items[i].t>obj.t)obj=items[i]
  const color=slot?0x8be7ff:dash?base[b.p.k]:m.color
  obj.snap(rig,color,dash?.211:.165,this.quality>0)
  items.move=action;items.clock=0;items.x=x;items.y=y;items.z=z
 }
}

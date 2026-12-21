import {T,V,smooth} from './math.js'
import {Surfline} from './surfline.js'
import {surface,uni,fogCode} from './paint.js'
const flip=new T.Matrix4().makeScale(-1,1,1)
// Cull by district, then render a reflected camera against a coastal scene.
// Transform points into the texture with the very matrix that captured it.
// It remains registered while the player rotates between tide updates.
export class Tideglass{
 constructor(w,waterHeight=-.473){
  this.world=w;this.basin=w.id===7
  this.mirrorPoint=new T.Matrix4().makeScale(1,-1,1).setPosition(0,waterHeight*2,0)
  this.camera=new T.PerspectiveCamera()
  this.camera.matrixAutoUpdate=false
  this.scene=new T.Scene()
  this.wash=this.basin?null:new Surfline()
  this.uniforms={waterHeight:uni(waterHeight),shoreShape:uni(this.wash?.map),silver:uni(null),waterVP:uni(new T.Matrix4()),shimmer:uni(0)}
  this.clear=new T.Color();this.last=-1;this.origin=V()
  this.facing=new T.Quaternion()
 }
 prepare(view,team,quality){
  const camera=view.camera,{x,y,z}=camera.position,u=this.uniforms
  const show=this.basin?smooth(-1.93,.47,y):smooth(-87,-145,x)*smooth(-108,-79,z)*smooth(79,56,z)*smooth(-.47,.39,y)
  u.shimmer.value=quality?show*(quality===1?.832:1):0
  if(show<.004||quality<1)return
  const current=this.world.seaTime
  if(!this.parts)this.actors(team)
  if(this.pending){for(let [mesh,m] of this.pending)this.attach(mesh,m||this.boat);this.pending=null}
  if(this.band!==quality){
   const width=[0,448,720,1000][quality],height=width*.625
   this.target?.dispose()
   this.target=new T.WebGLRenderTarget(width,height,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false})
   u.silver.value=this.target.texture
   this.band=quality;this.last=-1
  }
  if(this.last>=0&&Math.abs(current-this.last)<(quality===1?.061:.036)&&
    this.origin.distanceToSquared(camera.position)<.61&&Math.abs(this.facing.dot(camera.quaternion))>.9981)return
  this.last=current;this.origin.copy(camera.position);this.facing.copy(camera.quaternion)
  const c=this.camera,renderer=view.renderer
  camera.updateMatrixWorld()
  c.matrix.copy(this.mirrorPoint).multiply(camera.matrixWorld).multiply(flip)
  c.matrixWorldNeedsUpdate=true;c.updateMatrixWorld(true)
  c.projectionMatrix.copy(camera.projectionMatrix)
  c.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  u.waterVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  for(let {source,image} of this.parts){
   image.visible=source.visible&&source.parent.visible
   if(!image.visible)continue
   source.updateWorldMatrix(true,false)
   image.matrix.copy(source.matrixWorld)
   image.matrixWorldNeedsUpdate=true
   image.geometry=source.geometry
  }
  const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
  renderer.getClearColor(this.clear)
  renderer.setClearColor(0,0);renderer.setRenderTarget(this.target)
  renderer.render(this.scene,c)
  renderer.setRenderTarget(prev);renderer.setClearColor(this.clear,alpha)
 }
 register(mesh,material){
  ;(this.pending??=[]).push([mesh,material])
 }
 actors(team){
  const mat=this.mat=surface(['REFLECTED'],{waterHeight:this.uniforms.waterHeight})
  this.parts=[]
  this.boat=surface(['COUPLING','REFLECTED'],{waterHeight:this.uniforms.waterHeight})
  const attach=this.attach=(source,material)=>{
   const image=new T.Mesh(source.geometry,material)
   image.matrixAutoUpdate=false;image.frustumCulled=source.frustumCulled
   this.scene.add(image);this.parts.push({source,image})
  }
  for(let {m,x,z} of this.world.groups){
   if(!this.basin&&(x> -100||z< -84||z>92)||m.isInstancedMesh||m.material===this.world.mats.earth||m.material===this.world.mats.sprig)continue
   attach(m,mat)
  }
  const rig=team.rig
  attach(rig.mesh,rig.main)
 }
 dispose(){
  this.target?.dispose();this.wash?.map.dispose();this.mat?.dispose();this.boat?.dispose()
 }
}
export const waterFS=`
 uniform float waterHeight;
 uniform sampler2D silver;
 uniform mat4 waterVP;
 uniform float shimmer;
 uniform vec3 sunD;
 uniform float day;
 uniform float rain;
 uniform float biome;
 uniform sampler2D sky;
 ${fogCode}
 vec3 seaHaze(vec3 c,float f){
  if(f<.36)return mix(c,mist,f);
  vec3 dir=normalize(wp-cameraPosition);
  vec3 horizon=mix(mist,skycol(dir),smoothstep(.36,.99,f));
  return mix(c,horizon,f);
 }
 vec3 onWaves(vec3 c,float a,float b,float v,float q,float r){
  vec3 eye=normalize(cameraPosition-wp);
  float dist=distance(cameraPosition,wp);
  float fresnel=1.-smoothstep(.05,.732,eye.y);
  float row=dot(wp.xz,vec2(.513,2.907))+.791*sin(wp.x*1.631+clockT*1.81)
   +.46*cos(wp.z*1.294+wp.x*3.39-.59*clockT)+.824*(r-.5);
  float swell=.49*sin(row+clockT*1.536)+.34*sin(row*1.85-clockT*1.86+wp.x*2.127)+.21*cos(row*4.680+wp.x*2.836+clockT*2.394);
  float glint=pow(max(0.,dot(eye,normalize(vec3(-sunD.x,sunD.y*.43,-sunD.z)))),18.);
  vec3 color=c*sunTint;
  if(shimmer>.002){
   vec4 h=waterVP*vec4(wp.x,waterHeight,wp.z,1.);
   vec2 uv=h.xy/max(.001,h.w)*.5+.5;
   vec2 wave=vec2(.0021*swell+.0048*(a-.5),.013*(q+r-1.)+.021*swell+.004*b);
   wave*=mix(.68,1.53,1.-smoothstep(6.,46.,dist))*(1.+.5*rain);
   float valid=smoothstep(.0,.035,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)))*step(.07,h.w);
   vec4 sampleA=texture2D(silver,uv+wave);
   vec4 sampleB=texture2D(silver,uv+wave*.469+vec2(0.,.007*b));
   vec4 image=mix(sampleA,sampleB,.266);
   vec3 dye=image.rgb/max(.203,image.a);
   vec3 bounced=dye*vec3(.765,.906,.937);
   bounced+=vec3(.062,.16,.184)*sunTint;
   float strength=mix(.34,.712,fresnel)*valid*shimmer*image.a;
   color=mix(color,bounced,strength);
   color+=.12*max(vec3(0.),dye-vec3(.676))*strength*(1.-day);
  }
  float spark=smoothstep(.722,.894,swell+.071*b)*smoothstep(.346,.727,a+r*.31);
  color+=vec3(1.,.957,.812)*(.319+.681*day)*(1.-rain*.771)*
    (spark*(.324+.392*glint)+.126*glint)*smoothstep(-1.,2.,v);
  return color;
 }
`

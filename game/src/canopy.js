import {T,min,max} from './math.js'

// A four-slice light volume, regenerated from this frame's leaf silhouettes.
// Each channel stores the fraction of sunlight in the next 7 m of a view ray.
// Interpolating the slice data in screen space softens the individual samples.
const vertex=`
 uniform mat4 undistort;
 varying vec3 viewRay;
 void main(){
  gl_Position=vec4(position.xy,0.,1.);
  viewRay=(undistort*vec4(position.xy,.1,1.)).xyz;
 }
`
const frag=`
 #include <packing>
 varying vec3 viewRay;
 uniform mat4 lightBasis;
 uniform sampler2D lightMap;
 void main(){
  vec3 ray=(lightBasis*vec4(normalize(viewRay),0.)).xyz*7.;
  vec3 origin=lightBasis[3].xyz;
  vec4 result=vec4(0.);
  const int count=12;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<count;i++){
   float f=(float(i)+.064+.872*jitter)/float(count);
   vec3 a=origin+f*ray;
   vec3 b=a+ray,c=b+ray,d=c+ray;
   vec4 roof=vec4(
    unpackRGBAToDepth(textureLod(lightMap,a.xy,0.)),
    unpackRGBAToDepth(textureLod(lightMap,b.xy,0.)),
    unpackRGBAToDepth(textureLod(lightMap,c.xy,0.)),
    unpackRGBAToDepth(textureLod(lightMap,d.xy,0.)));
   result+=step(vec4(a.z,b.z,c.z,d.z)-.00019,roof);
  }
  gl_FragColor=result/float(count);
 }
`
export const haze=`
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && !defined(INK) && !defined(ACTOR) && !defined(HEARTH)
 #define GLADE
 uniform highp sampler2D rayAtlas;
 uniform vec2 atlasRes;
 vec3 lightPath(vec3 col,vec3 eyeDir,float d,float fog){
  if(airGlow<.002||d<3.31)return col;
  vec4 volume=textureLod(rayAtlas,gl_FragCoord.xy/atlasRes,0.);
  vec4 bins=clamp(vec4(d/7.)-vec4(0.,1.,2.,3.),0.,1.);
  float light=dot(volume,bins)/clamp(d/7.,.001,4.);
  float sun=clamp(dot(-eyeDir,sunD),0.,1.);
  float fade=smoothstep(3.4,10.43,d)*(1.-.782*fog);
  float path=min(1.04,d*.057);
  float g=fade*path*airGlow;
  vec3 rayColor=mix(vec3(.822,.917,.975),vec3(1.055,.978,.683),day);
  vec3 ambient=vec3(.33,.547,.638);
  float forward=.682+1.83*sun*sun;
  vec3 under=col*vec3(.812,.934,1.044)+ambient*.047;
  vec3 lit=col*.949+rayColor*forward*.203;
  vec3 air=mix(under,lit,smoothstep(.035,.928,light));
  return mix(col,air,g);
 }
 #endif
`

export function shafts(dome,sun,env,quality){
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false})
 const uniform={undistort:{value:new T.Matrix4()},lightBasis:{value:new T.Matrix4()},lightMap:{value:null}}
 const layer=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.01,5)
 const panel=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms:uniform,vertexShader:vertex,fragmentShader:frag
 }))
 panel.frustumCulled=false;layer.add(panel)
 env.rayAtlas.value=target.texture
 // The sky is first in the color pass. Its shadow map is already complete.
 dome.onBeforeRender=(renderer,scene,camera)=>{
  if(!sun.shadow.map||env.airGlow.value<.002||!renderer.shadowMap.enabled)return
  const sz=renderer.getDrawingBufferSize(env.atlasRes.value)
  const rate=quality()===3?3.436:5.693
  const scale=min(1/rate,624/max(sz.x,sz.y))
  target.setSize(max(1,Math.ceil(sz.x*scale)),max(1,Math.ceil(sz.y*scale)))
  uniform.lightMap.value=sun.shadow.map.texture
  uniform.undistort.value.copy(camera.projectionMatrixInverse)
  uniform.lightBasis.value.multiplyMatrices(sun.shadow.matrix,camera.matrixWorld)
  const back=renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  renderer.render(layer,ortho)
  renderer.setRenderTarget(back)
 }
 return renderer=>renderer.compile(layer,ortho)
}


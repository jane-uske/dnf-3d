// The reading desk uses the same geometry and pigments as the quest item
// on the ground. Its own lamps, camera and target leave world uniforms alone.
import {T,TAU,rng} from './math.js'
import {env} from './paint.js'
import {handwriting} from './antique.js'

export const width=1152,height=728
export const eye=.021,far=38
function cabinet(){
 const c=document.createElement('canvas'),w=c.width=width,h=c.height=height
 const g=c.getContext('2d'),r=rng(8314)
 let light=g.createRadialGradient(w*.47,h*.398,0,w*.5,h*.51,w*.654)
 for(let [at,col] of [[0,'#9b8471'],[.292,'#645754'],[.519,'#374156'],[.775,'#1f2433'],[1,'#100d19']])light.addColorStop(at,col)
 g.fillStyle=light;g.fillRect(0,0,w,h)
 for(let i=0;i<24000;i++){
  g.fillStyle=i%5?'rgba(33,13,21,.036)':'rgba(252,206,157,.044)'
  g.fillRect(r(0,w),r(0,h),r(1,28),r(.4,2.4))
 }
 g.save()
 g.translate(w*.5,h*.5)
 g.strokeStyle='rgba(254,208,142,.22)';g.lineWidth=1
 for(let R of [244,284,287,301,372,378,486,492,493]){
  g.beginPath();g.arc(0,0,R,0,TAU);g.stroke()
 }
 for(let j=0;j<120;j++){
  g.rotate(TAU/120)
  g.beginPath();g.moveTo(0,304);g.lineTo(0,j%5?311:321);g.stroke()
  if(!(j%10)){
   for(let [x,y] of [[0,0],[.57,.96]]){
    g.beginPath();g.moveTo(0,243);g.lineTo(21,279);g.lineTo(0,334-y*6);g.lineTo(-21,279);g.closePath()
    g.fillStyle='rgba(236,195,130,.045)';g.fill();g.stroke()
    g.beginPath();g.moveTo(0,378);g.lineTo(x*51,418);g.lineTo(0,485);g.stroke()
   }
  }
 }
 g.restore()
 for(let j=0;j<319;j++){
  g.fillStyle='rgba(255,221,175,'+r(.041,.386)+')'
  g.beginPath();g.arc(r(0,w),r(0,h),r(.475,2.15),0,TAU);g.fill()
 }
 const bg=new T.CanvasTexture(c);return bg
}
const vert=`
 attribute vec4 paint,sheet;
 varying vec3 N,V,P,texCoords,col;
 void main(){
  vec4 pos=modelViewMatrix*vec4(position,1.);
  V=-pos.xyz;N=normalMatrix*normal;P=position;
  texCoords=sheet.xyz;col=paint.rgb;
  gl_Position=projectionMatrix*pos;
 }
`
const fs=`
 varying vec3 N,V,P,texCoords,col;
 uniform highp sampler2DArray atlas;
 uniform sampler2D signet;
 vec3 get(int i,vec2 tc){return texture(atlas,vec3(tc,float(i))).rgb;}
 void main(){
  vec3 n=normalize(N),view=normalize(V);
  if(dot(n,view)<.0)n=-n;
  vec2 q=texCoords.xy;vec3 c=col;
  int i=int(texCoords.z+.01);
  float glint=.048,lit=.0;
  if(i==121){
   vec4 stroke=texture2D(signet,q);
   if(stroke.a<.267)discard;
   c*=stroke.rgb;glint=.0;
  }else if(i==20){
   c*=vec3(.278,.262,.281)+get(3,q*1.173)*vec3(.808,.986,1.102);
   glint=.734;
  }else if(i==21||i==122){
   lit=1.;
  }else if(i==22)c*=get(3,q)*vec3(1.251,1.412,1.635);
  else if(i==23)c*=.58+get(1,q*.638)*vec3(.564,.681,.723);
  else if(i==111){
   c*=vec3(.132,.096,.087)+get(111,q)*vec3(1.003,1.249,1.33);
   glint=.213;
  }else if(i==112){
   c*=get(i,q)*vec3(1.001,1.137,1.146)+vec3(.067,.029,.027);
   glint=.832;
  }else if(i==114){
   c*=get(i,q)*vec3(1.227,1.19,1.118);
   glint=.916;
  }else if(i>0){
   vec4 pigment=texture(atlas,vec3(q,float(i)));
   if(i>=9&&i<=16&&pigment.a<.38)discard;
   if(i==43&&pigment.b<.526)discard;
   c*=pigment.rgb;
   if(i==3)c*=vec3(1.003,1.07,1.113);
   if(i==19||i==17)lit=.48;
  }
  vec3 L=normalize(vec3(-.521,.867,.642)),back=normalize(vec3(.684,.546,-.584));
  float d=dot(n,L),v=dot(n,view);
  float lambert=.283*smoothstep(-.134,.083,d)+.717*max(.0,d);
  float edge=pow(1.-abs(v),2.147);
  float reflectivity=clamp(dot(n,back),.0,1.);
  float shine=clamp(dot(n,normalize(view+L)),.0,1.);
  vec3 light=c*mix(vec3(.521,.546,.711),vec3(1.196,1.12,1.061),lambert);
  light+=c*(.066+.107*max(.0,n.y));
  vec3 polish=vec3(1.,.936,.727)*(.162*pow(shine,6.)+.39*pow(shine,22.)+.45*smoothstep(.979,.995,shine));
  float r=dot(reflect(-view,n),vec3(-.133,.655,.24));
  float cut=smoothstep(.211,.276,r)*(1.-smoothstep(.303,.339,r));
  light+=glint*(polish+.237*cut*vec3(.737,.836,1.));
  light+=vec3(.617,.778,1.)*reflectivity*(edge*.529+.12)*(.524+glint);
  light+=vec3(1.,.733,.427)*edge*(.082+.104*glint);
  light-=.704*max(vec3(.0),light-vec3(.931));
  gl_FragColor=vec4(mix(light,c*1.104,lit),1.);
 }
`
const wash=`
 uniform sampler2D pigment,distances,paper;
 varying vec2 coord;
 float depth(vec2 pt){
  float d=texture2D(distances,pt).r;
  return ${eye.toFixed(5)}*${far.toFixed(3)}/(${far.toFixed(3)}-d*${(far-eye).toFixed(5)});
 }
 vec2 px=vec2(1./${width.toFixed(1)},1./${height.toFixed(1)});
 void main(){
  vec2 q=coord;
  float z=depth(q);
  vec3 g;
  if(z>37.9){
   g=texture2D(paper,q).rgb;
   float shadow=.0;
   for(int i=0;i<8;i++){
    float a=float(i)*2.4;
    vec2 offset=vec2(cos(a),sin(a))*px*(1.04+float(i)*2.47);
    shadow+=1.-step(37.9,depth(q+offset+px*vec2(-8.,-21.)));
   }
   g*=1.-.032*shadow;
   float border=min(min(depth(q+px*vec2(1.,.0)),depth(q-px*vec2(1.,.0))),min(depth(q+px*vec2(.0,1.)),depth(q-px*vec2(.0,1.))));
   if(border<37.9)g=mix(g,vec3(.069,.053,.078),.874);
  }else{
   g=texture2D(pigment,q).rgb;
   float nearestPair=.0,pocket=.0;
   for(int j=0;j<12;j++){
    float t=float(j),a=t*2.4;
    vec2 d=vec2(cos(a),sin(a))*px*(1.2+t*t*.232);
    float front=(z-depth(q+d))/z,back=(z-depth(q-d))/z;
    if(j<3)nearestPair=max(nearestPair,max(front,back));
    float indent=front+back;
    pocket+=smoothstep(.0013,.009+.0041*t,indent)*(1.-smoothstep(.191,.298,indent));
   }
   g*=1.-min(.397,.041*pocket);
   float line=smoothstep(.009,.024,nearestPair);
   g=mix(g,vec3(.072,.04,.068)+.174*g,line*.696);
  }
  gl_FragColor=vec4(g,1.);
 }
`
export function atelier(){
 const target=new T.WebGLRenderTarget(width,height)
 target.depthTexture=new T.DepthTexture(width,height,T.UnsignedIntType)
 target.depthTexture.magFilter=target.depthTexture.minFilter=T.NearestFilter
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:fs,uniforms:{
  atlas:env.atlas,signet:{value:handwriting()}
 }})
 const scene=new T.Scene(),plate=new T.Scene()
 const lens=new T.OrthographicCamera(-1,1,1,-1,.01,4)
 const pass=new T.ShaderMaterial({vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:wash,
  uniforms:{pigment:{value:target.texture},distances:{value:target.depthTexture},paper:{value:cabinet()}},depthTest:false,depthWrite:false})
 const panel=new T.Mesh(new T.PlaneGeometry(2,2),pass)
 panel.frustumCulled=false
 plate.add(panel)
 const view=new T.PerspectiveCamera(23.4,width/height,eye,far)
 return {material,scene,view,target,plate,lens}
}


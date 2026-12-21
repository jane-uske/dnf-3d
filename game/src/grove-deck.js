import {T,V,PI,TAU,sin,cos,abs,rng,tone,tint} from './math.js'
import {art,uni,env,surface} from './paint.js'
import {greenRoad} from './green-road.js'
import {Pen} from './mesh.js'
import {getFrame} from './folio.js'
import {plantTree} from './woods.js'
import {landmarksAt} from './grove-stones.js'

// sun, reflected light, aerial colour, time, fog end, stone, reflected
// border, lamplight, floor glaze, local pigments. Some areas share plates
// but have different sun and weather.
const glades=[
 [0xffedbc,0x668bbb,0x265a68,14.1,36,0x637f74,0xe4b366,0xffce7c,[1.08,1.127,.948],[1.72,1.54,1.29]],
 [0xbbdbff,0x585587,0x2e4266,19.03,37,0x6f6589,0x9bbfec,0x52f5e2,[.986,.871,1.282],[1.48,1.381,1.517]],
 [0xc5c6ff,0x8678ac,0x424874,19.436,45,0x7f829e,0xabcaee,0x93e7ff,[.864,.91,1.134],[1.63,1.363,1.447]],
 [0xdabeed,0x9168ad,0x643e78,18.956,39,0x957387,0xee8ce3,0xe885ff,[1.33,.786,1.216],[1.485,1.31,1.451]],
 [0xe3f5ff,0x91caff,0x91bdd7,10.56,46,0xa5cef0,0xbfe2ff,0x98f8ff,[.919,1.342,1.54],[1.199,1.488,1.71]],
 [0xffcc8c,0xab7878,0xc16b40,17.16,41,0x9e7159,0xe3aa45,0xffca63,[1.241,.984,.717],[1.197,1.284,1.314]],
 [0xffb689,0x9b677d,0x9f3e29,18.51,38,0x7a4e45,0xed8a42,0xff7622,[1.234,.742,.693],[1.233,.951,1.262]],
 [0x95c7e9,0x6e698f,0x263553,23,37,0x65647a,0x7794bb,0x669fff,[.849,.911,1.327],[1.233,1.429,1.551]]
]
export function groundSetup(w,graph){
 const j=graph.gran,zone=glades[j],n=greenRoad[j]?.terrain||0
 w.gran=j
 if(zone){
  const [sun,shade,mist,sky,reach,rock,trim,light,hue,base]=zone
  w.theme={...w.theme,sun,shade,mist,sky,reach,rock,trim,light,terrain:n,hue,base}
  w.leafFX=new Glade(w)
 }
 w.mats.earth.dispose()
 w.mats.earth=surface(['LANDSCAPE','SAWYARD'],{groveHue:uni(new T.Vector4(...(zone?.[8]||[1,1,1]),n)),groveFloor:uni(V(...(zone?.[9]||[1.73,1.39,1.22])))})
}
export function forestLight(w,a,t){
 const n=w.gran
 if(n==null)return
 env.day.value=[.681,.432,.57,.552,.833,.645,.623,.426][n]
 env.airGlow.value*=[.697,.572,.567,.611,.842,.839,.764,.492][n]
 env.elms.value=[.887,.857,.352,.747,.597,.782,.451,.359][n]
 w.leafFX.move(a,t)
 if(n===2||n===7){
  const blink=(t+.44)%11.4
  const flash=Math.max(0,1-abs(blink-.679)*6, .66-abs(blink-.966)*5.6)
  if(flash){env.sunTint.value.addScaledVector(V(.546,.712,1.069),flash);env.mist.value.addScaledVector(V(.204,.222,.289),flash)}
 }
}
// One draw for all cut-outs on the same map page within a nearby chunk.
// All walls, drums, roofs and collision silhouettes remain solid geometry.
// The artwork is retained at native aspect and wraps onto the curved
// arch, tree-line and irregular ground meshes.
function printMat(id,w,distant){
 const th=w.theme
 const mat=new T.ShaderMaterial({
  uniforms:{book:uni(art[id]),haze:env.mist,focus:uni(V()),reach:uni(th.reach),time:uni(0),light:uni(V(...th.hue))},
  vertexShader:`
   uniform float time;
   attribute vec4 sheet;attribute vec4 paint;
   varying vec2 tex;varying vec4 dye;varying vec3 point;
   void main(){
    vec3 p=position;
    float drift=sin(time*1.371+p.x*.496+p.z*.208)+.36*sin(time*2.063+p.z*.788);
    p.x+=sheet.w*drift;
    p.z+=sheet.w*.37*sin(time+p.x);
    point=(modelMatrix*vec4(p,1.)).xyz;
    dye=paint;tex=sheet.xy;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
   uniform sampler2D book;uniform vec3 haze;uniform vec3 focus;uniform float reach;uniform float time;uniform vec3 light;
   varying vec2 tex;varying vec4 dye;varying vec3 point;
   void main(){
    vec4 piece=texture2D(book,tex,-.34);
    float D=distance(point,cameraPosition);
    float z=piece.a*dye.w;
    if(z<.234)discard;
    vec3 pig=piece.rgb*dye.rgb;
    ${distant?`
    pig=mix(haze,pig,.836);
    float fade=smoothstep(-13.,1.,point.y)*(1.-smoothstep(19.,27.,point.y));
    gl_FragColor=vec4(pig,z*fade);
    `:`
    vec3 final=mix(pig,haze,.884*smoothstep(7.6,reach,D));
    vec3 axis=focus-cameraPosition;
    float behind=dot(point-focus,axis);
    float nearest=length(axis);
    float ease=smoothstep(nearest-1.35,nearest+.48,D);
    float lift=smoothstep(.18,.54,point.y);
    float fadeOut=mix(1.,.046+.954*ease,lift)*(1.-smoothstep(.28,3.,max(0.,-behind))*(1.-smoothstep(nearest,nearest+1.74,D))*lift);
    if(z*fadeOut<.324 || D<.64)discard;
    gl_FragColor=vec4(final,1.);
    `}
   }`,side:T.DoubleSide,depthWrite:!distant,transparent:distant
 })
 mat.forceSinglePass=true
 return mat
}
class Glade{
 constructor(w){this.w=w;this.kind=w.theme.terrain;this.tables=new Map();this.plates={};this.peaks=[]}
 // Rectangular and curved local frames. Optional arc wraps a vignette
 // around the boundary. The perspective camera is never locked to it.
 plane(id,x,y,z,yaw,width,height,{floor=false,c=0xffffff,top=c,curve=0,flutter=0,sky=false,flip=false}={}){
  const f=getFrame('env'+this.kind+id),page=window.localLibrary?.pages?.[f?.page]
  if(!f||!page)return
  const tx=sky?0:Math.floor(x/45),tz=sky?0:Math.floor(z/45),hash=[+sky,tx,tz,f.page].join('/')
  if(!this.tables.has(hash))this.tables.set(hash,{p:new Pen(),tx,tz,sky,atlas:f.page})
  const p=this.tables.get(hash).p
  const w=width,h=height||width*f.h/f.w,n=curve?12:floor?4:1
  p.bone=1
  p.at(x,y,z,yaw,()=>p.grid(n,flutter?4:1,(s,t)=>{
   const u=(f.u+1+(flip?1-s:s)*(f.sw-2))/page.w,v=1-(f.v+1+(1-t)*(f.sh-2))/page.h
   const d=(s-.5)*w,delta=curve*(s-.5),a=curve?w*sin(delta)/curve:d
   const back=curve?w*(1-cos(delta))/curve:0
   p.v(a,floor?.002*t:t*h,floor?(.5-t)*h:back,u,v,0,tone(c,top,t),flutter*t*t)
  }))
 }
 wall(room,j,door,x,z,yaw){
  let r=rng(98941+room.i*3859+j*71+this.w.gran*701)
  const h=room.r,terrain=this.kind,early=terrain===0,dry=terrain===4,ice=terrain===3
  const dark=terrain===5,blaze=this.w.gran===6
  const glow=ice?0xd7efff:blaze?0xff8d4e:dark?0x95acf0:0xffffff
  const add=(id,u,y,b,l,H,opts={})=>this.plane(id,x+u*cos(yaw)+b*sin(yaw),y,z-u*sin(yaw)+b*cos(yaw),yaw,l,H,{c:glow,...opts})
  const cliff=room.kind==='B'||room.kind==='e'
  if(door){
   // Source arch is approximately 51 percent open. The opening lies
   // entirely outside the walkable 5.6 metre corridor.
   add('arch',0,-.247,-.595,10.132,7.291,{c:tint(glow,1.304),top:tint(glow,1.537),curve:-.227})
  }
  const invert=r()>.5
  for(let f of [-1,1]){
   let bx=f*(h-.972)
   if(!early||room.kind!=='B'){
    add('tree',bx,-.27,-2.241,r(4.98,7.91),null,{flip:f<0,flutter:.063})
    if(!door&&!cliff)add('fir',f*h*.362,-.101,-1.859,3.871,null,{flip:f>0})
    if(!door&&f===1&&room.kind!=='B')add('twin',h*.083,-.492,-3.317,11.49,null,{flip:invert})
   }
   if(!door||f===1){
    add('wall',f*r(.418,.683)*h,-.079,-.507,r(3.496,4.754),null,{flip:invert})
    add('pillar',f*r(.466,.777)*h,-.117,-.031,1.251,null,{c:tint(glow,1.12),flip:f<0})
   }
   if(!door&&!dry&&f<0)add('trunk',f*4.414,-.046,.228,4.769,null,{c:tint(glow,.981)})
   for(let i=0;i<3;i++){
    const center=f*r(door?4.812:.06,h+.065)
    const scale=r(.839,1.34)
    add('bush',center,-.423,r(.04,.462),scale*1.853,null,{flip:!!(i%2),flutter:.046,curve:.467})
    add('herb',center,.009+i*.004,1.216,scale*1.973,1.544,{floor:true,flip:r()>.5})
    if(i===0)add('briar',center,-.119,1.09,scale*.548,null,{flutter:.041})
    if(terrain===2){
     add('crystal',center+.37,-.043,1.07,.473,null)
     add('reed',center-.413,.013,1.428,.744,null,{flutter:.024})
    }
    if(dark)add('flower',center,-.06,1.524,scale*.826,null)
   }
   let u=f*(h-.034)*.649
   add('moss',u,.012,1.531,7.344,1.468,{floor:true,flip:f<0})
   if(terrain===2||terrain===1)add('pool',u,.025,1.77,r(2.511,4.218),1.639,{floor:true})
   if(blaze)add('blaze',u,-.804,-2.883,7.242,5.128,{flutter:.158})
  }
  if(!door)add('woods',0,-.237,-6.7,h*2.43,14.425,{c:tint(glow,1.173),flutter:.037,curve:.531,flip:j%2===0})
 }
 build(){
  for(let j=0;j<6;j++){
   const a=j*PI/3
   this.plane('sky',-48*sin(a),-13,-48*cos(a),a,50.69,40.25,{sky:true,curve:PI/3,flip:!!(j%2),c:0xe4d0b6,top:tint(0xffffff,1.19)})
  }
  const w=this.w
  for(const {p,atlas,tx,tz,sky} of this.tables.values()){
   let mat=this.plates[atlas+sky]??=printMat(atlas,w,sky)
   const mesh=new T.Mesh(p.toGeo(),mat)
   if(sky){
    this.peaks.push(mesh);mesh.frustumCulled=false;mesh.renderOrder=-19
    w.root.add(mesh)
   }else w.add(mesh,'printed',(tx+.5)*45,(tz+.5)*45,0,w.theme.reach+35)
  }
  this.tables.clear()
 }
 move(a,t){
  for(let m of Object.values(this.plates)){m.uniforms.time.value=t;m.uniforms.focus.value.set(a.x,a.y+1.147+(a.air||0),a.z)}
  for(const peak of this.peaks)peak.position.set(a.x,0,a.z)
 }
}


export function forestWall(w,p,room,j,door,x,z,yaw){
 w.leafFX.wall(room,j,door,x,z,yaw)
 landmarksAt(w,p,room,j,door,x,z,yaw)
}
export function forestBelt(w){
 // Reuse instanced near and far trees. Sample around the actual room list,
 // so the longest north paths don't run past the last row of scenery.
 const n=w.gran,r=rng(31459+n*1897),spec=[0,1,7,1,3,2,4,7][n]
 const bins=new Set()
 const clear=(x,z,m)=>!w.bounds.some(q=>abs(q.x-x)<q.rx+m&&abs(q.z-z)<q.rz+m)&&!w.yards.some(q=>abs(q.x-x)<q.rx+1.64&&abs(q.z-z)<q.rz+1.64)
 for(const {x,z,r:radius} of w.graph.rooms){
  for(let j=0;j<72;j++){
   const a=TAU*(j*.6180339+.09),d=r(1.28,3.07)*radius,cx=x+d*cos(a),cz=z+d*sin(a)
   const key=Math.floor(cx/4)+'/'+Math.floor(cz/4)
   if(bins.has(key)||!clear(cx,cz,3.32))continue
   bins.add(key)
   const v=n===2&&r()>.566?1:n===3&&r()>.62?7:n===5&&r()>.831?4:n===6&&r()>.686?2:spec
   plantTree(w,cx,cz,r(.764,1.484),v,false,r(.78,1.143))
  }
 }
 w.leafFX.build()
}


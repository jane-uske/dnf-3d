import {T,PI,TAU,sin,cos,mix,abs,rng,tint} from './math.js'
import {Pen} from './mesh.js'
import {env} from './paint.js'
import {wing,obelisk} from './landmarks.js'

const bone=0xffeaaf,ore=0xe6af53,blue=0x507f9f,cloud=0xc0eef2,ivory=0xfff0bf
const slopes=[
 [2.34,2.13,4.4,1.47,1.31],
 [3.74,2.58,4.92,-.73,1.71],
 [3.54,2.912,5.12,.4,.833],
 [3.12,3.381,7.44,.962,.82],
 [1.974,1.74,3.886,.473,1.31],
 [3.08,2.19,3.264,-1.26,.77]
]
const pairs=[-1,1]

// The ledges follow the same radial contour as their cliffs. Buttresses are
// separate rock strata, so the silhouette stays irregular even from below.
function bedrock(p,id,r){
 const [x,z,h,offset,fold]=slopes[id],limestone=[0xc5c5af,0xe0d6b0,0xb0c7d6,0xc6bccc,0xa5c9be,0xd1bc9e][id]
 const radius=a=>1+.073*sin(a*3+id)+.049*cos(6*a-id)+.041*sin(11*a+id*2)
 const spot=(a,f=1)=>[x*sin(a)*radius(a)*f,z*cos(a)*radius(a)*f]
 const rows=[[-1,.071,.71],[-.927,.16,.735],[-.832,.295,.806],[-.778,.32,.911],[-.742,.42,.883],
 [-.621,.54,.941],[-.566,.545,.827],[-.524,.771,.86],[-.455,.823,1.02],[-.396,.753,.937],
 [-.377,.833,.923],[-.296,.921,1.071],[-.251,.924,.977],[-.232,.885,.927],[-.205,.973,.886],
 [-.111,.989,.973],[-.064,1.025,1.014],[0,.936,1.12],[.024,.014,1.121]]
 p.rings(0,0,0,rows.map(([y,f,b])=>[y*h,f*x,f*z,offset*y*y,y*.43,tint(limestone,b)]),limestone,50,37,5.5,2.87,0,([X,Y,Z],a,j)=>{
  const q=radius(a)+.029*sin(a*4.0+Y*2)
  return [X*q,Y+(.224*cos(a*4+id)+.062*cos(a*12+id))*fold*(j>15?.28:1),Z*q]
 })
 for(let j=0;j<24;j++){
  const a=(j+r(-.284,.31))*TAU/24,[X,Z]=spot(a,r(.68,.994))
  const wide=r(.266,.717),hi=-r(.321,1.27),q=r(.646,1.945)*(.6+sin(3*a+id)**2)
  const c=tint(limestone,r(.91,1.123))
  p.matrix(X,hi,Z,r(-.16,.16),a+.325,r(-.19,.17),1,()=>{
   p.rings(0,0,0,[[-1.51*q,0,0,.153,-.35],[-1.371*q,.108,.097,.1,-.3],
    [-q,.577*wide,.518*wide,-.069,-.28],[-.934*q,.722*wide,.642*wide,-.07,-.18],
    [-.586*q,.749*wide,.936*wide,-.043,-.114],[-.517*q,wide,wide],
    [-.11*q,wide*.983,wide*.862],[.129*q,wide*.84,wide*.77],[.138*q,0]],c,50,11,1.563,1.745,0,
    ([u,y,v],phi,k)=>[u+.048*cos(phi*3+k),y+.128*sin(phi*2+k*.38),v*(1+.154*sin(phi*4))])
  })
 }
 // A living rim of turf, moss and dangling ivy.
 p.rings(0,0,0,[[-.207,x*1.024,z*1.024],[-.057,x*1.066,z*1.066],[.143,x*.912,z*.912],[.146,0]],0xafe395,5,37,6,1.8,0,
  ([X,Y,Z],a,j)=>[X*radius(a),Y+(j===0?.229:.044)*sin(6*a+id),Z*radius(a)])
 for(let j=0;j<21;j++){
  let a=j*TAU/21,[X,Z]=spot(a,1.035)
  const h=r(.91,3.02),flag=r()
  if(flag>.19)p.card(X,.035-h,Z,r(.79,1.936),h,a,0xc8e797,16,r(-.09,.053))
  if(flag>.74){
   p.tube([[X,.091,Z,.103],[X+.191,-h*.442,Z+.12,.076],[X+.076,-h*.851,Z-.06,.052],[X-.152,-h*1.146,Z+.226,.007]],0x695638,8,7)
   p.card(X+.029,-h*1.06,Z+.18,1.007,h*.738,a+.136,0x98d474,16)
  }
  for(let k=0;k<2;k++)p.card(X*.874,.081,Z*.874,r(1.11,2.18),r(.476,1.064),a+k*1.531,0xcfeeaa,(j+k)%4?11:14,r(-.36,.03),.63)
 }
 for(let j=0;j<12;j++){
  const a=(j+.237)*TAU/12,[X,Z]=spot(a,1.13),q=r(.13,.359),y=r(-h*1.145,-.83)
  p.sphere(X+offset*.39,y,Z,q,.59*q,q*.792,limestone,50,9,7,([u,v,w],phi)=>[u*(1+.102*sin(4*phi)),v,w])
 }
}

function canopy(p,x,z,s,r,kind=0){
 p.at(x,.08,z,r(-.6,.6),()=>{
  p.tube([[.0,-.28,0,.461],[.0,.31,.0,.4],[-.316,1.27,.067,.229],[-.153,1.713,0,.173],[.14,2.39,0,.126],[.0,3.41,0,.043]],0xd5ad75,8,11,1,2)
  for(let i=0;i<6;i++){
   const a=i*2.424,d=r(.68,1.755),X=d*cos(a),Z=d*sin(a),H=1.731+i*.31
   p.tube([[-.196,1.287,0,.156],[X*.514,H-.483,Z*.462,.138],[X*.954,H-.434,Z*.918,.052],[X,H,Z,.011]],0xe4b67d,8,9)
   for(let j=0;j<3;j++)p.card(X,H-.643,Z,r(1.611,2.803),r(1.442,2.332),a+j*1.02,kind?0xf8bd77:0xc1df96,kind?46:9,r(-.676,.37),.536)
   if(!kind)p.card(X*1.08,H-r(1.125,2.33),Z,2.094,2.427,a+.6,0xaeeaa2,47,0,.326)
  }
 },s)
}

function tower(p,x,z,h,r,roof=true){
 p.cyl(x,h*.5,z,r,h,ivory,3,21,r*.847,2.6,3.11)
 for(let v of [h*.123,h*.625,h*.896,h])p.cyl(x,v,z,r*1.014,.106,ore,20)
 for(let j=0;j<7;j++){
  let a=j*TAU/7
  p.at(x,h*.73,z,a,()=>{
   p.box(0,0,r*.874,r*.302,h*.253,.085,0x303e69,19)
   p.cyl(.286*r,0,r*.835,.049,h*.396,ivory,22,8)
  })
 }
 if(!roof)return
 p.rings(x,h,z,[[0,1.34*r],[.184,1.37*r],[.38,r],[.577,r*.72],[1.32,r*.28],[1.753,.061]],blue,2,20,3.014,2.523)
 p.cyl(x,h+.16,z,r*1.371,.081,ore,20)
 p.cyl(x,h+1.887,z,.039,.794,ore,20,9,.01)
 p.sphere(x,h+1.819,z,.123,.198,.132,0xffcd62,21)
}

function pennon(p,x,y,z,len,side,sail=53){
 p.rod([x,y,z],[x,y+1.83,z],.042,ore,20,8,.028)
 p.sphere(x,y+1.85,z,.074,.166,.074,ore,20)
 const low=y+1.061,high=y+1.693
 p.grid(15,5,(s,t)=>{
  p.v(x+s*len*side, mix(low,high,t)-.219*sin(s*PI)+.091*sin(s*7.543)-s*s*.206*(.956-abs(t*2-1)),z+.19*sin(7.53*s)*s,s,t,sail,0xfff1c9,s*3)
 })
}

function shrine(p,broken){
 const H=broken?3.907:2.889,sz=broken?2.11:1.73
 for(let f of pairs){
  let low=broken&&f<0
  obelisk(p,f*sz,.043,-.38,.274,low?1.312:H,ivory,low)
  if(!low){
   p.cyl(f*sz,H+.264,-.38,.442,.178,ore,20)
   p.sphere(f*sz,H+.427,-.38,.158,.44,.159,cloud,21)
   pennon(p,f*(sz+.231),H+.023,-.27,1.417,f,broken?53:54)
  }
  obelisk(p,f*(sz+.254),.132,1.11,.173,low?1.38:1.972,bone,true)
  p.card(f*sz+.14,H*.49,-.03,.909,1.851,0,0x93c273,16)
 }
 for(let [rad,t,col,id] of [[sz,.185,bone,22],[sz+.205,.069,ore,20],[sz-.131,.049,0xffee92,20]]){
  p.hoop(0,H+.118,-.376,rad,t,col,id,36,broken?1.964:PI)
 }
 for(let j=0;j<(broken?6:11);j++){
  let a=PI*j/10
  p.matrix(cos(a)*sz,H+.138+sin(a)*sz,-.378,0,0,a,1,()=>{
   p.box(0,0,0,.518,.098,.522,ore,20)
   if(j%2===1)p.sphere(.347,0,0,.248,.109,.1,bone,3,9,5)
  })
 }
 const y=H-.037
 for(let f of pairs)wing(p,.375*f,y,.034,.772,f)
 p.hoop(0,y,.113,.648,.077,ore,20,21)
 p.hoop(0,y,.113,.493,.024,0xffea95,21,19)
 p.rings(0,y+.067,.197,[[-.761,0],[-.069,.257],[.386,.086],[.736,0]],cloud,21,7)
 p.rod([0,y+.767,.163],[0,H+sz,-.249],.037,ore,20)
 p.cyl(0,.18,0,1.416,.231,bone,22,16)
 p.cyl(0,.374,0,.886,.228,bone,22,16)
}

export function sanctuary(i){
 const p=new Pen(),r=rng(6911+i*601)
 bedrock(p,i,r)
 switch(i){
 case 0:
  canopy(p,-.31,-.43,1.455,r)
  canopy(p,1.371,.51,.625,r,1)
  obelisk(p,-1.511,.07,.431,.206,2.734,bone,true)
  break
 case 1:
  canopy(p,-2.311,-.379,1.14,r,1)
  shrine(p,false)
  canopy(p,2.517,-.689,.817,r)
  break
 case 2:
  tower(p,-.51,-.38,5.211,.876)
  tower(p,-1.636,.21,3.218,.586)
  tower(p,.947,-1.16,3.613,.749)
  tower(p,1.927,.051,2.025,.572)
  tower(p,1.045,.281,1.972,.563,false)
  for(let x of [-2.46,-.424,.171,2.093])canopy(p,x,1.65-r(0,.796),r(.478,.827),r)
  pennon(p,-.51,6.71,-.38,2.314,-1,54)
  break
 case 3:
  shrine(p,true)
  canopy(p,-1.851,-.37,1.281,r)
  break
 case 4:
  tower(p,-.151,.091,3.217,.711)
  pennon(p,-.151,4.75,.091,2.614,-1)
  canopy(p,1.08,-.43,.622,r)
  break
 case 5:
  canopy(p,1.392,-.87,1.373,r,1)
  canopy(p,-.74,.029,.924,r)
  tower(p,-1.992,-.171,1.867,.527,false)
  obelisk(p,.163,.059,-1.071,.316,3.32,bone,true)
 }
 return p
}

// The water first runs across the grass lip, accelerates under gravity and
// breaks up into white foam. Its width and trailing mist vary with each islet.
export function spill(m,i,height,s){
 const streams=[[],[[.04,1.271],[-1.667,.312]],[[1.771,.653],[1.193,.312]], [[-.799,.821]],[],[[-.114,.294]]][i]
 for(let [offset,width] of streams){
  const mat=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{
    ...env,lip:{value:new T.Vector4(offset,slopes[i][1],height/s+.895,width)}
   },
   vertexShader:`
    varying vec2 flow;
    varying vec3 wp;
    uniform float clockT;
    uniform vec4 lip;
    void main(){
     float age=1.-uv.y,w=uv.x-.5;
     float current=age*6.34-clockT*1.81;
     float x=lip.x+lip.w*w*(1.+age*.579)+age*(.106*sin(current)+.156*sin(3.*age+lip.x));
     float z=lip.y-.846+2.374*(1.-exp(-age*6.66))+.06*sin(19.47*w+current)+.51*age*age;
     float y=.185-lip.z*age*age+.042*sin(15.*w+current*3.);
     wp=(modelMatrix*vec4(x,y,z,1.)).xyz;
     flow=vec2(uv.x,age);
     gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
   fragmentShader:`
    varying vec2 flow;
    varying vec3 wp;
    uniform vec3 mist,sunTint;
    uniform vec2 fogRange;
    uniform vec4 lip;
    uniform float clockT;
    void main(){
     float u=flow.x,t=flow.y;
     float v=t*6.56-clockT*2.69+lip.x;
     float c=sin(37.*u+3.*v+sin(55.*u))+sin(73.*u+.84*v)*.736;
     float l=sin(u*84.72+v*.42+sin(u*7.3+v)*2.74);
     float edge=abs(u-.5)*2.+.19*sin(v*2.11+u*6.)*t;
     float veil=(1.-smoothstep(.719,1.,edge))*(1.-smoothstep(.649,1.012,t+.107*c));
     float surf=smoothstep(.587,.816,c+.756*l+edge*.446+.315*sin(v*6.));
     vec3 col=mix(vec3(.23,.769,.899),vec3(.953,1.,.983),.26+.716*surf+.061*l);
     col=mix(col*sunTint,mist,smoothstep(fogRange.x,fogRange.y,distance(cameraPosition,wp)));
     gl_FragColor=vec4(col,veil*(.574+.39*surf));
    }`
  })
  mat.forceSinglePass=true
  const water=new T.Mesh(new T.PlaneGeometry(1,1,9,49),mat)
  water.frustumCulled=false;water.renderOrder=5;m.add(water)
 }
}

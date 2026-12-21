// The same ring and needle seen from the waterfront. Up here the smaller
// chambers are cut into the breakwater, with a narrow bridge between them.
import {T,TAU,PI,HALF,sin,cos,abs,max,smooth,noise,rng,tint} from './math.js'
import {Pen} from './mesh.js'
import {terns} from './aviary.js'
import {sanctuary,spill} from './skylands.js'
import {Tideglass,waterFS} from './tideglass.js'
import {env} from './paint.js'
import {animate,disc,pillar,arcade,dome,taper,spire,paint,duo,marble,ivory,azure,gold,copper,patina,shade,xyz} from './seaboard.js'
import {lantern} from './town.js'
import {wing} from './landmarks.js'
const sea=0x60fff4,halo=0xffe6a1,gilt=0xf6b851,moss=0x598985
const wallHue=0xc1cedd
function cast(w,key,build,x,y,z,yaw=0,scale=1,h=scale,kind='solid',far=96){
 const list=w.foundry??={}
 if(!list[key]){
  const p=new Pen()
  build(p)
  list[key]=p.toGeo()
 }
 w.instance(key,list[key],x,y,z,yaw,scale,h,kind,0,far)
}
function medal(p,r,id){
 const N=80,start=p.n
 p.v(0,.017,0,.5,.5,id,0xe8e4df)
 for(let j=0;j<=N;j++){
  const a=TAU*j/N,s=sin(a),c=cos(a)
  p.v(r*s,.017,r*c,.5+.489*s,.5-.489*c,id,0xecebe8)
  if(j)p.tri(start,start+j,start+j+1)
 }
}
function dial(p,r,id=100,detail=true){
 medal(p,r,id)
 const ring=(width,y,outer,col,tex)=>{
  p.rings(0,y,0,[[0,outer-width],[0,outer]],col,tex,88,12,.176)
 }
 ring(.568,.009,r+.48,patina,23)
 ring(.065,.024,r+.035,gold,20)
 ring(.061,.024,r+.482,gold,20)
 ring(.029,.021,r+.662,copper,20)
 for(let i=0;i<48;i++)p.at(0,0,0,TAU*i/48,()=>{
  if(i%6===0&&detail){
   p.box(0,.014,r+.319,.043,.019,1.2,gilt,20)
   p.matrix(0,.017,r+.46,0,PI/4,0,1,()=>{
    p.box(0,0,0,.323,.022,.323,gold,20)
    p.box(0,.019,0,.214,.022,.214,i%12?azure:0x67b5aa,20)
   })
  }else p.box(0,.015,r+.165,.051,.022,i%3?.171:.31,i%3?ivory:gilt,20)
 })
}
function slab(p,x,z,s,heights){
 p.box(x,-1.536,z,s+.284,2.988,s+.284,marble,83,s*.321,1)
 p.box(x,-.341,z,s+.537,.234,s+.537,patina,20)
 p.box(x,-.065,z,s+.44,.081,s+.44,ivory,83,6,6)
 const h=s/2,n=34
 p.grid(n,n,(u,v)=>{
  const X=(u-.5)*s,Z=(.5-v)*s,d=max(abs(X),abs(Z))/h
  const sh=(.793+.211*noise((X+x)*.348,(Z+z)*.361))*(1-.238*smooth(.79,1,d))
  p.v(x+X,.005,z+Z,u*heights,v*heights,101,tint(wallHue,sh))
 })
}
export function seaFloor(w,r){
 const {x,z,r:h,kind}=r,p=w.tile(x,z,'rock')
 const boss=kind==='B',start=kind==='@'
 slab(p,x,z,h*2,boss?6:5)
 p.at(x,0,z,0,()=>{
  for(let j=0;j<4;j++)p.at(0,0,0,j*HALF,()=>{
   for(let cut of [.879,1.643]){
    p.box(0,.012,h-cut,(h-cut)*2,.011,.28,patina,20)
    for(let f of duo)p.box(0,.027,h-cut+f*.118,(h-cut)*2,.013,.053,gilt,20)
   }
   const R=h-1.26
   p.box(0,.014,R,2*R,.014,.49,0xf4e0b3,86,6,.153)
   p.matrix(R,.035,R,0,PI/4,0,1,()=>{
    p.box(0,0,0,1.133,.019,1.133,patina,20)
    p.box(0,.006,0,.866,.022,.866,gilt,20)
    p.box(0,.01,0,.754,.023,.754,marble,101)
   })
  })
  if(!start)dial(p,boss?6.671:kind==='e'?4.613:kind==='d'?4.29:kind==='h'||kind==='t'?2.153:3.196,kind==='h'||kind==='t'?95:100,boss||kind==='e')
  if(start){
   p.at(0,0,-4.311,0,()=>dial(p,2.544,100))
  }
  for(let f of duo)for(let g of duo){
   p.cyl(f*(h-1.317),-3.146,g*(h-1.317),1.821,5.984,marble,83,12,1.421,3,2)
   p.cyl(f*(h-1.317),-.979,g*(h-1.317),1.639,.279,copper,20,14)
  }
 })
}
function trimPier(p,x,z,a,L){
 p.at(x,0,z,a,()=>{
  p.box(0,-.484,0,L,.881,.991,marble,83,L*.317,.321)
  p.box(0,-.187,0,L,.181,1.121,patina,20)
  p.box(0,.284,0,L,.614,.617,ivory,86,L*.496,.476)
  p.box(0,.581,0,L,.124,.761,marble,3)
  p.box(0,.674,0,L,.084,.708,gold,20)
  p.box(0,.028,.23,L,.173,.371,shade,83)
  for(let i=1,n=Math.ceil(L/2.576);i<n;i++){
   const x=L*(i/n-.5)
   p.box(x,.366,0,.236,.736,.841,marble,83)
   p.box(x,.762,0,.324,.097,.836,gold,20)
  }
 })
}
// Banners blow toward the same point of the compass on both sides.
// The top edge stays tied to its yardarm. Loose hems are cut to a point.
function standard(w,x,z,a,bearing,lift,sign,id,scale=1){
 const p=w.tile(x,z,'sprig'),W=1.521,H=2.882,front=.147
 p.at(x,lift,z,a,()=>{
  p.rod([bearing*sign,0,front],[(bearing+W+.247)*sign,0,front],.051,patina,20)
  p.rod([bearing*sign,.72,0],[(bearing+W+.241)*sign,.014,front],.025,gold,20)
  p.sphere((bearing+W+.248)*sign,0,front,.104,.111,.109,gold,20,10)
  p.grid(14,17,(s,t)=>{
   const free=1-t
   const wave=sin(s*PI*4.62+free*1.184)+.336*cos(s*21.86+free*3.568)
   const seam=s<.064||s>.936||t<.059
   const drop=.566*abs(s-.5)
   const c=seam?0xffc661:tint(0xfffaec,.86+.126*cos(12.43*s+free*1.32))
   p.v(sign*(bearing+.175+W*s+.245*free*free),-free*(H-drop),front+free*.343+.139*wave*(1-t*t),s*.991+.005,t*.994+.003,id,c,free*1.41)
  },sign<0)
 },scale)
}
function hanging(w,x,z,a,h,length,seed,flower=false){
 const p=w.tile(x,z,'sprig'),rr=rng(seed*5929+31)
 p.at(x,h,z,a,()=>{
  for(let k=0;k<3;k++){
   const L=length*rr(.544,.971),dx=rr(-.39,.42)
   const thick=flower&&k!==1
   const id=thick?96:16
   p.grid(5,6,(s,t)=>{
    p.v(dx+L*(s-.5),L*(t-.947)*(.776+k*.203),.148*cos((s-.4)*4.8)+k*.073+.047*sin(9*t),s,t,id,thick?0xffdfd6:k%2?0x92c9c3:0xe8f9b8,(1-t)*.653)
   })
  }
 })
}
function pierGate(p,major){
 const h=major?5.219:4.264
 const S=major?1.196:1
 arcade(p,0,h,0,3.113,1.518*S,.822,.485,17)
 for(let f of duo){
  pillar(p,f*3.312,-.08,0,h+.107,.43)
  p.cyl(f*3.26,h+.558,0,.631,1.324,marble,83,12)
  spire(p,f*3.26,h+1.249,0,.793,2.047*S,false)
  p.tube([[f*3.206,h+.566,0,.213],[f*2.069,h+1.767,0,.183],[0,h+2.086,0,.196]],patina,20,8)
  p.box(f*3.292,1.482,.379,.788,1.44,.136,azure,20)
  paint(p,f*3.292,1.481,.461,.751,1.379,87)
  p.rod([f*3.372,3.443,.036],[f*2.582,3.323,.384],.063,gold,20)
  lantern(p,f*2.582,3.054,.384,1.163,major?0xfc6443:sea)
  wing(p,0,h+1.541,.511,1.373*S,f)
 }
 disc(p,0,h+1.617,.684,.867*S,major?103:95)
}

function boatRelief(p){
 p.box(0,2.966,0,5.083,6.27,.631,ivory,83,2,3)
 p.box(0,3.146,.342,4.731,4.994,.246,patina,20)
 paint(p,0,3.146,.48,4.671,4.844,102)
 for(let f of duo)p.at(2.548*f,0,0,0,()=>{
  pillar(p,0,0,0,6.12,.417,marble,false)
  spire(p,0,6.181,0,.814,2.191,false)
 })
 p.box(0,5.631,0,6.491,.413,1.146,patina,20)
 p.box(0,5.841,0,6.573,.146,1.256,gold,20)
 p.hoop(0,5.861,0,1.865,.286,marble,83,22,PI)
 p.hoop(0,5.861,.256,1.862,.069,gold,20,24,PI)
 p.sphere(0,5.95,0,1.799,1.719,.073,azure,20)
 paint(p,0,6.29,.139,2.637,1.116,86)
 p.cyl(0,7.906,0,.367,1.449,copper,20,9,.014)
}
function beacon(p,fancy=false){
 p.rings(0,0,0,[[-3.638,1.038],[-1.362,.802],[1.041,.748],[1.161,.799],[1.937,.548],[2.304,.381]],marble,83,16,2,2)
 p.cyl(0,1.33,0,.829,.336,patina,20,14)
 p.cyl(0,1.63,0,.742,.417,marble,86,14,.734,3,.156)
 p.cyl(0,1.785,0,.769,.136,gold,20)
 p.hoop(0,2.937,0,.726,.116,gold,20,24)
 p.rod([0,2.126,0],[0,3.724,0],.047,patina,20)
 p.matrix(0,2.932,0,.22,.654,0,1,()=>p.hoop(0,0,0,.836,.044,copper,20,27))
 p.sphere(0,2.937,0,.349,.357,.339,sea,21,17,10)
 if(fancy){
  for(let f of duo)wing(p,.41*f,2.786,0,.689,f)
  taper(p,0,3.599,0,.486,1.278,.637,gold,20)
 }
}
function skyTower(p){
 p.cyl(0,-.187,0,1.556,8.226,marble,83,19,1.21,3,2)
 for(let y of [1.387,3.827,6.489]){
  p.cyl(0,y,0,1.567,.473,patina,20,20)
  p.cyl(0,y+.261,0,1.636,.135,gold,20,20)
 }
 p.cyl(0,5.167,0,1.123,2.837,ivory,92,14,1.123,7,1)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  p.cyl(sin(a)*1.214,5.184,cos(a)*1.214,.119,2.684,ivory,3,8)
 }
 dome(p,0,6.793,0,1.63,2.561,false)
}
function spout(p){
 p.box(0,1.799,0,2.71,4.779,1.126,marble,83,2,2)
 p.box(0,4.162,0,3.131,.262,1.413,gilt,20)
 for(let f of duo){
  pillar(p,f*1.372,0,.017,4.162,.224,marble,false)
  p.sphere(f*1.206,4.547,0,.262,.316,.262,gilt,20)
 }
 paint(p,0,2.216,.579,2.819,3.685,90)
 disc(p,0,2.733,.639,1.294,103)
 p.box(0,.637,.527,2.694,.814,1.691,patina,20)
 p.box(0,.973,.562,2.854,.164,1.718,marble,83)
 p.box(0,1.075,.561,2.119,.057,1.552,sea,21)
 p.hoop(0,4.162,0,1.071,.112,gold,20,19,PI)
 wing(p,0,4.368,0,.932,-1)
 wing(p,0,4.368,0,.932,1)
}
export function seaWall(w,r,j){
 const {x,z,r:h}=r,a=j*HALF
 const [X,Z]=xyz(x,z,a,0,-h)
 const door=r.doors.find(d=>Math.hypot(d.x-X,d.z-Z)<.681)
 const p=w.tile(X,Z)
 const start=r.kind==='@',boss=r.kind==='B'
 if(door){
  const major=door.other.kind==='B'
  if(!boss)cast(w,major?'apex':'arch',p=>pierGate(p,major),X,0,Z,a)
  if(!boss)for(let f of duo){
   if(start||major||r.depth>door.other.depth&&r.kind!=='a'){
    standard(w,X,Z,a,3.427,major?5.008:4.172,f,major?29:r.kind==='w'?55:88)
   }
   const [px,pz]=xyz(X,Z,a,f*3.241,.433)
   if(major||start||f<0&&r.i%2)hanging(w,px,pz,a,major?5.311:4.391,1.676,r.i*17+f,major||start)
  }
  for(let f of duo){
   const [lx,lz]=boss?xyz(X,Z,a,f*3.326,0):xyz(X,Z,a,f*2.582,.384)
   if(boss)cast(w,'sphere',beacon,lx,0,lz,a,.553,.417)
   w.lamps.push([lx,boss?1.225:3.09,lz,major?0xfc6443:sea,boss?.62:.987])
   const [tx,tz]=xyz(X,Z,a,(h+2.731)*.5*f,0)
   trimPier(p,tx,tz,a,h-2.723)
   w.rect(tx,tz,h-2.728,1.043,a,.747)
   w.obstacle(...xyz(X,Z,a,3.304*f,0),boss?.465:.621,boss?1.55:5.83)
  }
 }else{
  trimPier(p,X,Z,a,h*2+.41)
  w.rect(X,Z,h*2,.776,a,.769)
  if(!boss&&r.kind==='d'){
   cast(w,'spout',spout,...position(x,z,a,0,-h-1.23),a)
   w.flows.push([X,1.874,Z,.493])
   w.obstacle(X,Z,.776,4.627)
  }else if(!boss&&!(start&&j===2)&&(start||r.kind==='e'||(r.i+j)%4===1)){
   cast(w,'battles',boatRelief,...position(x,z,a,0,-h-.327),a)
   w.rect(X,Z,6.034,1.062,a,5.96)
  }else if(!boss&&j%2===0){
   cast(w,'orb',m=>beacon(m,true),X,0,Z,a,1.037)
   w.obstacle(X,Z,.798,3.6)
  }
  if(!boss)for(let f of duo){
   const [u,v]=xyz(x,z,a,f*h*.575,-h-1.12)
   if(start||r.kind==='w'){
    cast(w,'tower',skyTower,u,0,v,a,.92,.979,'horizon',151)
    const [x0,z0]=xyz(u,v,a,0,1.323)
    hanging(w,x0,z0,a,4.211,2.998,7*r.i+j+f,true)
   }else if((r.i+j+f)%3===0)cast(w,'orb',m=>beacon(m,true),u,0,v,a)
   else{
    const length=2.246+(r.i*13+j)%5
    pillar(p,u,-3.61,v,length+3.61,.486,ivory,false)
    p.sphere(u,length+.294,v,.378,.423,.378,gold,20,11)
   }
  }
 }
 if(!boss&&(start||r.kind==='h'||r.kind==='e'||(j+r.i)%3===2)){
  for(let f of duo){
   const [a1,b1]=xyz(X,Z,a,(h-(door?3.387:2.141))*f,.356)
   hanging(w,a1,b1,a,.815,1.132,j*4+r.i*11+f,r.i%4===0||r.kind==='h')
  }
 }
 const [u,v]=xyz(x,z,a,-h,-h)
 if(boss||r.kind==='t'||(r.i+j)%3!==0){
  cast(w,'sphere',beacon,u,0,v,a+PI*.25,boss?1.516:.961)
  w.obstacle(u,v,boss?1.277:.808,3.811)
 }else{
  cast(w,'tower',skyTower,u,0,v,a,.88,.951,'horizon',159)
  w.obstacle(u,v,1.287,8.51)
 }
}
function position(x,z,a,s,d){
 const [u,v]=xyz(x,z,a,s,d)
 return [u,0,v]
}
export function seaBridge(w,path){
 const {a,b,vx,vz}=path
 const h=(31-a.r-b.r)*.5,x=a.x+vx*(a.r+h),z=a.z+vz*(a.r+h)
 const angle=Math.atan2(vx,vz)
 const p=w.tile(x,z)
 p.at(x,0,z,angle,()=>{
  p.box(0,-.375,0,5.688,.753,h*2+.13,marble,83,2,h*.628)
  p.grid(7,13,(s,t)=>{
   const sx=(s-.5)*5.659
   p.v(sx,.012,(.5-t)*h*2,s*1.427,t*h*.507,101,tint(wallHue,1-.227*abs(2*s-1)))
  })
  p.box(0,.016,0,1.124,.019,h*2,ivory,86,.3,h*.913)
  for(let f of duo){
   p.box(f*.593,.024,0,.091,.018,h*2,gold,20)
   p.box(f*2.778,.243,0,.536,.897,h*2,marble,83,h,1)
   p.box(f*2.778,.758,0,.634,.136,h*2,patina,20)
   p.box(f*2.778,.837,0,.653,.06,h*2,gold,20)
   p.box(f*2.511,.38,0,.046,.492,h*2,marble,86,h*1.5,.173)
   const [x1,z1]=xyz(x,z,angle,f*2.782,0)
   cast(w,'sphere',beacon,x1,0,z1,angle,.541,.567)
   w.rect(x1,z1,.537,h*2,angle,.87)
  }
 })
}

const level=-2.692
function tides(w){
 const geo=new T.PlaneGeometry(643,642,146,148)
 geo.rotateX(-HALF)
 const s=w.mirror=new Tideglass(w,level)
 const m=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{...env,...s.uniforms},side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   uniform float clockT;
   varying vec3 wp;
   void main(){
    wp=(modelMatrix*vec4(position,1.)).xyz;
    float q=sin(.761*wp.x+1.94*clockT+.492*sin(.463*wp.z));
    wp.y+=.28*q+.166*cos(wp.z*.672-clockT);
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:`
   varying vec3 wp;
   uniform vec3 sunTint, mist;
   uniform float clockT;
   uniform vec2 fogRange;
   uniform highp sampler2DArray atlas;
   ${waterFS}
   void main(){
    vec2 u=wp.xz;
    float a=texture(atlas,vec3(u*vec2(.071,.097)-vec2(clockT*.017,.022*clockT),3.)).g;
    float r=texture(atlas,vec3(u*vec2(.126,.039)+vec2(clockT*.011,clockT*.013),7.)).b;
    float t=sin(u.x*1.324+clockT*1.973+.827*sin(u.y*1.291)+r*4.16);
    float q=cos(u.x*.897+u.y*2.333-clockT*1.274+.675*sin(u.y*.789)+a*4.17);
    vec3 c=mix(vec3(.03,.249,.526),vec3(.133,.777,.763),smoothstep(.331,.742,r+.19*a+.066*t));
    c+=.236*(a-.466)+.073*smoothstep(.61,.781,q);
    c=mix(c,vec3(.836,.997,.917),.738*smoothstep(.819,.931,t)*smoothstep(.743,.955,q)+.719*smoothstep(.759,.945,q)*smoothstep(.553,.721,r+.082*a));
    gl_FragColor=vec4(seaHaze(onWaves(c,a,q,5.,t,r),smoothstep(4.,fogRange.y*.832,distance(cameraPosition,wp))),1.);
   }`
 }))
 m.position.set(0,level,-77.5);w.root.add(m)
}
function timeHeap(p,r,n,embellish){
 p.hoop(0,0,0,r,.0196*r,gold,20,67)
 p.hoop(0,0,0,r*.918,.028*r,patina,20,67)
 p.hoop(0,0,.013*r,r*.891,.006*r,halo,21,72)
 for(let i=0;i<n;i++){
  const a=i*TAU/n
  const rare=i%6===0
  p.matrix(r*.936*sin(a),r*.936*cos(a),0,0,0,-a,1,()=>{
   p.box(0,r*.013,0,r*(rare?.051:.013),r*(rare?.23:.114),r*.034,gilt,20)
   if(rare&&embellish){
    p.matrix(0,.036*r,.019*r,0,0,PI*.25,1,()=>p.box(0,0,0,.111*r,.111*r,.047*r,marble,20))
    p.sphere(0,.036*r,.063*r,r*.033,r*.039,r*.026,sea,21,10,5)
   }
  })
 }
}
function armillary(w,r){
 const {x,z,r:h}=r,Y=8.19,Z=z-h-1.284
 const p=w.tile(x,Z,'horizon')
 for(let f of duo){
  for(let i=0;i<2;i++){
   const x1=x+f*(i?9.267:11.39)
   hanging(w,x1,Z+(i?.141:1.972),0,i?10.993:8.416,2.813,i*3+f,i===0)
  }
  standard(w,x,Z+.968,0,8.36,7.413,f,87,1.399)
 }
 p.at(x,Y,Z,0,()=>{
  p.box(0,-8.693,-1.771,21.34,2.761,6.676,marble,83,6,1)
  p.box(0,-7.647,-1.919,22.152,.818,7.137,patina,20)
  p.box(0,-7.151,-1.927,22.264,.222,7.189,gold,20)
  for(let f of duo){
   pillar(p,9.283*f,-8,-1.373,11.317,1.191,ivory)
   spire(p,9.283*f,3.236,-1.373,1.946,6.513)
   pillar(p,11.458*f,-9,.971,9.136,.794,ivory)
   spire(p,11.458*f,.13,.971,1.243,4.331)
   p.tube([[f*8.387,-3.921,-.418,.556],[f*7.033,-1.863,-.372,.365],[f*5.517,1.642,-.383,.178],[f*4.278,1.918,-.424,.098]],gilt,20,13)
   for(let i=0;i<3;i++){
    p.matrix(f*(7.917+.864*i),-1.321+.777*i,.554,0,0,f*.321,1,()=>{
     wing(p,0,0,0,1.815,f,i%2?ivory:gilt)
    })
   }
  }
  p.hoop(0,0,0,8.264,.478,marble,83,87)
  p.hoop(0,0,.427,8.083,.116,gilt,20,70)
  p.hoop(0,0,.327,8.534,.156,copper,20,78)
  p.hoop(0,0,0,9.17,.162,azure,20,54,3.31,-.083)
  for(let i=0;i<=16;i++){
   const a=i*PI/16
   p.matrix(8.56*cos(a),8.56*sin(a),0,0,0,a-HALF,1,()=>{
    const apex=i===8
    p.box(0,.313,0,.427,1.284,.809,gilt,20)
    p.sphere(0,.71,.165,.351,.373,.388,i%2?sea:halo,21,11,8)
    taper(p,0,.722,0,.684,apex?5.71:i%2?1.736:2.915,.684,gold,20)
   })
  }
  disc(p,0,0,-.724,5.788,103)
  p.hoop(0,0,-.482,5.717,.071,halo,21,60)
  p.hoop(0,0,-.446,5.946,.163,patina,20,65)
 })
 const belt=new Pen()
 timeHeap(belt,7.41,54,true)
 animate(w,belt,x,Y,Z,0,(m,t)=>{m.rotation.z=.526+t*.083},1,'horizon',232)
 const pointer=new Pen()
 for(let f of duo)pointer.matrix(0,0,0,0,0,f>0?PI:0,1,()=>{
  taper(pointer,0,0,0,1.639,7.317,1.211,f>0?gold:patina,20)
  taper(pointer,0,.515,.334,.561,5.377,.671,halo,21)
 })
 pointer.hoop(0,0,0,1.36,.221,gold,20,38)
 pointer.sphere(0,0,0,1.137,1.137,.648,sea,21,21,11)
 animate(w,pointer,x,Y,Z+.583,0,(m,t)=>{m.rotation.z=.574-t*.152},1,'horizon',222)
}

function islet(p){
 const path=[[-6,5.369],[-.413,4.047],[.038,3.776],[1.44,3.43],[2.174,2.446],[5.435,2.038],[5.687,1.818],[7.016,1.124]]
 p.rings(0,0,0,path,moss,50,13,3,3,0,([x,y,z],a,i)=>[x*(1+.186*cos(5*a)),y+.414*sin(a*9+i*.41),z*(1+.23*sin(a*7+.18*i))])
 p.cyl(0,6.473,0,1.967,1.396,marble,83,14,1.563,2,1)
 p.at(0,7.04,0,0,()=>skyTower(p))
 for(let f of duo){
  p.cyl(f*1.862,1.661,.37,.413,7.811,ivory,3,10)
  spire(p,f*1.862,5.747,.37,.647,3.01,false)
 }
}
export function azimuth(w){
 tides(w)
 armillary(w,w.graph.boss)
 terns(w,[
  [.841,11.771,-49.163,21.187,15.819,6.326,4,1.856],
  [-3.161,12.561,-80.832,25.322,13.861,-8.461,3,3.644],
  [-12.36,16.251,-143.475,32.34,17.281,7.17,3,.117]
 ])
 for(const [x,y,z,i,s,a] of [[-5.433,13.42,-86.397,1,4.132,-.451],[64.321,18.71,-32.663,2,3.074,-.769],[-72.397,16.43,-156.117,3,3.161,1.268]]){
  const m=animate(w,sanctuary(i),x,y,z,a,(m,t)=>{m.position.y=y+.47*sin(.614*t+x);m.rotation.y=a+.077*cos(t*.214+x)},s,'horizon',152)
  spill(m,i,y-level,s)
 }
 const rand=rng(42028),placed=[]
 for(let i=0;i<59;i++){
  const x=rand(-112,112),z=rand(-224,59)
  if(w.bounds.some(q=>abs(q.x-x)<q.rx+14&&abs(q.z-z)<q.rz+14))continue
  const k=rand(.831,2.992),h=k*rand(.851,1.241)
  if(abs(x)<14&&z<2||placed.some(q=>Math.hypot(q.x-x,q.z-z)<(k+q.k)*4.511))continue
  placed.push({x,z,k})
  cast(w,'islet',islet,x,-1.416,z,i*3.51,k,h,'horizon',243)
 }
}


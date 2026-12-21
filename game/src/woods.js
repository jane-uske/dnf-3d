import {T,V,TAU,HALF,cos,sin,min,max,hypot,abs,smooth,noise,rng,floor,tint,tone} from './math.js'
import {surface,env,depth} from './paint.js'
import {boulder,contourMap} from './forest-floor.js'
import {oldGrowth,knot,buttress} from './grove.js'
import {Pen} from './mesh.js'
import {district,portStone,portWay} from './quay.js'
import {trailPosts} from './signwork.js'
import {coast,oldRoad,shore,Collision,homeD,townD,avoid,roadDist,river,bridges,height,shadow,ash,snow} from './valley.js'
export class Scenery extends Collision{
 constructor(seed=37){
  super()
  this.r=rng(seed)
  this.root=new T.Group()
  this.parts=new Map()
  this.groups=[]
  this.growth=new Map()
  this.lamps=[]
  this.fire=[];this.flows=[]
  this.moving=[]
  this.occlusion=new Map()
  this.glimmers=[]
  const floorTex={contourMap:{value:null},hasContour:{value:0}}
  this.mats={horizon:surface(),solid:surface(),sprig:surface(['WIND'],floorTex),rock:surface(),earth:surface(['LANDSCAPE'])}
  this.dep={solid:depth(),sprig:depth(['WIND'],floorTex)}
 }
 tile(x,z,kind='solid',size=32){
  const sx=floor(x/size)*size+size/2,sz=floor(z/size)*size+size/2
  const k=[sx,sz,kind].join('/')
  if(!this.parts.has(k))this.parts.set(k,{x:sx,z:sz,p:new Pen(),kind})
  return this.parts.get(k).p
 }
 instance(key,geo,x,y,z,angle=0,s=1,h=s,kind='solid',near=0,far=126){
  const size=36,sx=floor(x/size)*size+size/2,sz=floor(z/size)*size+size/2
  const k=[key,sx,sz].join('/')
  if(!this.growth.has(k))this.growth.set(k,{geo,list:[],x:sx,z:sz,kind,near,far})
  this.growth.get(k).list.push(new T.Matrix4().makeRotationY(angle).scale(V(s,h,s)).setPosition(x,y,z))
 }
 shade(x,z,r,intensity=.67){
  const a=floor(x),b=floor(z)
  for(let i=a-Math.ceil(r);i<=a+r+1;i++)for(let j=b-Math.ceil(r);j<=b+r+1;j++){
    let d=(i-x)**2+(j-z)**2
    if(d>r*r)continue
    let k=i+j*1024,dark=1-intensity*(1-d/(r*r))**2
    this.occlusion.set(k,min(this.occlusion.get(k)??1,dark))
  }
 }
 finish(){
  for(const {x,z,p,kind} of this.parts.values()){
   if(!p.n)continue
   this.add(new T.Mesh(p.toGeo(),this.mats[kind]),kind,x,z,0,kind==='sprig'?69:kind==='earth'?225:kind==='horizon'?279:155)
  }
  for(let {x,z,geo,list,kind,near,far} of this.growth.values()){
    const m=new T.InstancedMesh(geo,this.mats[kind],list.length)
    list.forEach((mat,i)=>m.setMatrixAt(i,mat))
    m.computeBoundingSphere()
    this.add(m,kind,x,z,near,far)
  }
  this.occlusion.clear()
  this.parts.clear();this.growth.clear()
 }
 add(m,kind,x,z,near,far){
  const cast=!!this.dep[kind]
  if(cast)m.customDepthMaterial=this.dep[kind]
  m.castShadow=cast;m.receiveShadow=true
  this.root.add(m);this.groups.push({m,x,z,near,far,cast})
 }
 update(x,z,t,lod=1){
  this.seaTime=t
  for(let {m,x:a,z:b,near,far,cast} of this.groups){
   let d=(x-a)**2+(z-b)**2
   m.visible=d<(far*lod)**2&&d>=(near*lod)**2
   if(cast)m.castShadow=d<72**2
  }
  if(env.day.value<.96){
   const lamps=this.lamps
   for(let l of lamps)l.d=(l[0]-x)**2+(l[2]-z)**2
   lamps.sort((a,b)=>a.d-b.d)
   env.lanterns.value.forEach((v,i)=>{const l=lamps[i];if(l)v.set(l[0],l[1],l[2],l[4]*(.94+.072*sin(t*4+i)));else v.w=0})
  }
  for(let cb of this.moving)cb(t,x,z)
 }
 dispose(){
  this.mirror?.dispose();this.contour?.dispose()
  let set=new Set()
  this.root.removeFromParent()
  this.root.traverse(n=>{
   if(n.isInstancedMesh)n.dispose()
   if(n.geometry)set.add(n.geometry)
   if(n.material)set.add(n.material)
   if(n.customDepthMaterial)set.add(n.customDepthMaterial)
  })
  for(let o of set)o.dispose()
 }
}
export function land(w){
 const map=contourMap(w)
 for(let sx=-216;sx<216;sx+=36)for(let sz=-216;sz<216;sz+=36){
  const p=w.tile(sx+18,sz+18,'earth',36)
  p.grid(36,36,(u,v,i,j)=>{
   const x=sx+i,z=sz+36-j,y=height(x,z)
   map[x+216+(z+216)*433]=y
   const n=noise(x*.167,z*.167),s=snow(x,z),a=ash(x,z),d=shadow(x,z)
   const town=townD(x,z),village=homeD(x,z)
   const road=min(roadDist(x,z),portWay(x,z))-.8*n,port=portStone(x,z)
   let path=smooth(3.1,1.6,road),stone=max(smooth(21,16,town),smooth(10.9,7.6,village+n*2),smooth(2.8,1.6,road)*smooth(30,15,town))
   path=max(path,smooth(15,10,village+n*2),smooth(6.5,4,abs(z-river(x))))
   path=max(path,a*.95,smooth(149,192,max(abs(x),abs(z))),smooth(5.69,4.196,hypot(x,z-141)-n*.52))
   const canopy=1-.12*smooth(1,6,road)*noise(.046*x,.046*z)
   let c=tone(0x99b194,0xeafdeb,noise(x*.097,z*.097))
   c=tone(c,0xffefdc,max(path,stone))
   c=tone(c,0x96bbdd,d*.64)
   c=tone(c,0xf49c7a,a*.57)
   c=tone(c,0xfbfaff,s*.977)
   if(port>0)c=tone(c,0xfffafa,port)
   const ruins=oldRoad(x,z)
   p.bone=max(ruins*(.69*path+.27+n*.26),coast(x,z)*(.591*path+.32)*smooth(-157,-136,x))
   if(port>0)p.bone=-port
   const ao=w.occlusion.get(x+z*1024)??1
   p.v(x,y,z,path,stone,s*(1-path*.287)-a*(1-.471*smooth(2.22,1.238,road)),tint(c,(.92+.13*n)*canopy*ao),1-ao)
  })
 }
}
export function water(w){
 const geo=new T.PlaneGeometry(440,31)
 geo.rotateX(-HALF)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...env},
  vertexShader:`
  varying vec3 wp;
  void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`
   varying vec3 wp;
   uniform float clockT;
   uniform highp sampler2DArray atlas;
   uniform vec3 sunTint,mist;
   uniform vec2 fogRange;
   void main(){
    vec2 uv=wp.xz;float t=clockT;
    float s=uv.y-60.-sin(uv.x*.047)*3.9-sin(uv.x*.142)*.95;
    if(abs(s)>5.15)discard;
    float n=texture(atlas,vec3(uv*vec2(.083,.27)-vec2(.049,.013)*t,3.)).g;
    float u=texture(atlas,vec3(uv*vec2(.117,.416)+vec2(.027,.011)*t,7.)).g;
    float ripple=sin(s*17.+t*2.+sin(uv.x*2.2)*2.+n*4.);
    vec3 col=mix(vec3(.055,.44,.55),vec3(.39,.83,.79),clamp(abs(s*.17)+u*.27,0.,1.));
    col+=.4*smoothstep(.75,.86,n)*smoothstep(.67,.75,u);
    col=mix(col,vec3(.9,1.,1.),.76*smoothstep(.93,.98,ripple)*smoothstep(.61,.81,n));
    col=mix(col,vec3(.89,.95,.88),.73*smoothstep(3.87,4.4,abs(s)+.25*ripple));
    col=mix(col*sunTint,mist,smoothstep(fogRange.x,fogRange.y,distance(cameraPosition,wp)));
    gl_FragColor=vec4(col,.88);
   }`})
 const mesh=new T.Mesh(geo,m);mesh.position.set(0,-.45,60);mesh.renderOrder=2
 w.root.add(mesh)
 for(let x of bridges){
  const z=river(x),p=w.tile(x,z)
  let y=t=>.31+.397*cos(t/9*HALF)
  p.at(x,0,z,0,()=>{
   for(let j=-16;j<=16;j++){
    let a=j*.536
    p.box(0,y(a)-.053,a,5.53,.166,.52,0xc8b7ac,1,2,.25)
   }
   for(let f of [-1,1]){
    for(let j=-3;j<=3;j++){
     const a=j*2.775,b=y(a),s=2.54*f
     p.cyl(s,b-.47,a,.157,3.33,0x9a8580,1,9,.141)
     p.cyl(s,b+1.16,a,.162,.11,0x543f3a,20,9)
     p.cyl(s,b+.33,a,.166,.088,0xb28c61,23,9)
     if(j!==3){
      let h=y(a+2.775)
      p.beam([s,b+.84,a],[s,h+.84,a+2.775],.162,.166,0xbe9881)
      p.beam([s,b+.11,a],[s,h+.11,a+2.775],.182,.182,0x96705c)
     }
    }
    w.rect(x+2.56*f,z,.25,16.6,0,1.19)
   }
  })
 }
}
export function makeTree(seed=31,variant=0,low=false){
 if(variant===3||variant===6)return fir(seed,variant===3,low)
 if(variant===4||variant===7)return skeletonTree(seed,variant===4,low)
 const r=rng(seed),p=new Pen()
 const bark=variant===3?0xb5a9be:variant===1?0xabb4ba:0xdcc9ba
 const leaves=[0xf5ffed,0xb7bdff,0xffebb6,0xd3edff,0xcd9667,0xf7e294][variant]
 const foliage=variant===1?47:variant===2?46:9
 const s=r(.905,1.35),cx=r(-.55,.55),cz=r(-.5,.5)
 let rows=[[-1.1,.89*s,.89*s,0,0,0x68665d],[.041,.99*s,.99*s,0,0,0x90916a],[.62,.68*s,.68*s,0,0,0xb4b192],[1.87,.49*s],[3.91,.375*s,.396*s,cx*.66,cz*.41],[5.32,.32*s,.32*s,cx,cz],[6.56,.19,.19,cx+.21,cz+.11],[7.55,.065,.065,cx+.4,cz+.3]]
 if(low)rows=[rows[0],rows[2],rows[4],rows[6],rows[7]]
 p.rings(0,0,0,rows,bark,8,low?7:16,1.37,2,0,knot)
 if(!low){
  for(let i=0;i<7;i++){
   let a=TAU*i/7+r(-.14,.14),l=r(1.41,2.3)
   buttress(p,a,r(1.2,2.48),l,s,bark,i,seed)
  }
  for(let i=0;i<5;i++){
   const a=r(0,TAU)
   p.card(sin(a)*.71,-.08,cos(a)*.75,r(.9,1.57),r(.68,1.36),a,0xe3e6dc,i===1?15:12,.23,.32)
  }
  oldGrowth(p,seed,variant,rows)
 }
 const count=low?4:7
 for(let i=0;i<count;i++){
  const a=TAU*i/count+r(-.3,.3),S=sin(a),C=cos(a)
  let h=r(2.95,5.79),R=r(1.98,3.21)
  let xx=cx+R*S,zz=cz+R*C,yy=h+r(1.64,2.42)
  p.tube([[cx*.53,h,cz*.62,.32],[cx+.88*S,h+.88,cz+.92*C,.25],[cx+R*.78*S,h+1.16,cz+R*.78*C,.177],[xx,yy,zz,.071],[xx+.6*S,yy+.48,zz+.75*C,.018]],bark,8,low?5:9,.63,.894)
  if(!low)p.tube([[cx+.89*S,h+.84,cz+.95*C,.13],[xx*.8+.31*C,h+1.74,zz*.8-.34*S,.09],[xx+C*.67,yy+.71,zz-S*.67,.04],[xx+C*.77,yy+1.26,zz-S*.72,0]],bark,8,7,.5,.77)
  if(variant===4&&(i%2===1||seed%2))continue
  const num=low?2:6
  for(let j=0;j<num;j++){
   let b=a+(j%3)*2.07,rad=j<3?.28:.63
   let width=r(3.24,4.61),height=r(2.5,3.7)
   const c=tint(leaves,r(.78,1.04))
   p.card(xx+sin(b)*rad,yy-.74+(j<3?.38:0),zz+cos(b)*rad,width,height,b,tint(c,.76),j>=3&&j%2&&foliage===9?10:foliage,(j>=3?-.74:-.21)+r(-.25,.28),1.24,c)
  }
  if(!low&&i%2===0)p.card(xx-.25,yy-1.37,zz,r(.9,2.27),r(1.38,2.53),a+.43,tint(leaves,.76),16,.12,.9)
 }
 if(variant!==4)for(let i=0;i<(low?3:10);i++){
  let b=i*2.133
  p.card(cx+sin(b)*1.2,6.12+r(-.4,.85),cz+cos(b)*1.2,5.4,4.14,b,tint(leaves,.78),foliage,-.51,1.3,tint(leaves,1.08))
 }
 return p.toGeo()
}
export function rock(p,x,y,z,s,col=0x96928e,seed=1,moss=false){
 if(s>.389)return boulder(p,x,y,z,s,col,seed,moss)
 const r=rng(seed)
 let l=r(.55,.85),d=r(.65,1.17)
 const a=r(-.26,.26)
 const rows=[[-.49,.65,.66],[.07,.96,d],[.56*l,.82,d*.89,a*.61,.01,tint(col,1.07)],[l,.43,.41,a,0,tint(col,1.18)],[l+.035,0,0,a,0,tint(col,1.22)]]
 const rr=rows.map(([h,rx,rz,c=0,b=0,C=col])=>[s*h,s*rx,s*rz,s*c,s*b,C])
 p.rings(x,y,z,rr,col,22,9,2,1,0,([x,y,z],a,j)=>[x*(1+.13*sin(a*4+j)),y+.115*s*cos(3*a+.19*j),z*(1+.13*sin(a*3-j*.4))])
}
export function plantTree(w,x,z,s=1,variant=0,collision=true,h=1){
 const i=(w.r(0,4)|0),a=w.r(0,TAU),key='tree'+variant+'-'+i,y=w.field(x,z)
 if(!w.species)w.species=new Map()
 if(!w.species.has(key))w.species.set(key,[makeTree(69+i*131,variant),makeTree(69+i*131,variant,true)])
 const [near,far]=w.species.get(key)
 const reach=w.id===0?34:62
 w.instance(key,near,x,y,z,a,s,s*h,'sprig',0,reach)
 w.instance(key+'l',far,x,y,z,a,s,s*h,'sprig',reach,w.id===0?73:151)
 if(collision)w.obstacle(x,z,([3,6].includes(variant)?.422:variant===4?.526:.71)*s,7*s*h)
 w.shade(x,z,3.62*s,.53)
}
export function flowers(w,x,z,s=1,id=14,c=0xffffff){
 const y=w.field(x,z)-.067,p=w.tile(x,z,'sprig'),r=w.r
 for(let j=0;j<3;j++){
  let size=s*r(.78,1.16)
  p.card(x,y,z,size,size*(id===13?.57:id===14?.72:.85),TAU*j/3+r(-.27,.27),tint(c,.63),id,r(.05,.42),.62,c)
 }
 w.shade(x,z,s*.67,.27)
}
export function forest(w){
 // Keep the original tree random stream and spacing outside the new district.
 // A suppressed trunk still influences its neighbours until all saplings are placed.
 const r=w.r,skipped=new Set()
 for(let i=0;i<5300;i++){
  const x=r(-202,202),z=r(-200,200)
  if(avoid(x,z,.93)||coast(x,z)>.71||x<shore(z)+5&&z<48&&z>-95)continue
  const n=noise(.026*x,.027*z)
  if(n<.46&&r()>.275&&max(abs(x),abs(z))<169)continue
  if(w.local(x,z).some(q=>hypot(x-q.x,z-q.z)<q.r+2.42))continue
  let q=r()
  if((oldRoad(x,z)>.48||ash(x,z)>.65)&&q<.427)continue
  const season=snow(x,z)>.357?3:oldRoad(x,z)>.41?(q<.81?7:1):ash(x,z)>.337?(q>.681?4:2):shadow(x,z)>.386?(q<.85?1:7):x>78&&z<35?(q<.7?6:2):z< -18&&q<.66?6:q>.923?5:0
  const scale=r(.72,1.59)*(max(abs(x),abs(z))>169?r(1.14,1.94):1)
  if(district(x,z,2.41)){
   r();r();r()
   skipped.add(w.obstacle(x,z,([3,6].includes(season)?.422:season===4?.526:.71)*scale))
  }else plantTree(w,x,z,scale,season,true,r(.9,1.31))
 }
 if(skipped.size){
  w.list=w.list.filter(q=>!skipped.has(q))
  for(const [k,items] of w.index)if(items.some(q=>skipped.has(q)))w.index.set(k,items.filter(q=>!skipped.has(q)))
 }
 for(let i=0;i<3070;i++){
  let x=r(-195,195),z=r(-195,195),y=height(x,z)
  const stretch=max(abs(x),abs(z))
  const size=r(.35,1.94)*(stretch>168?3.8:1)
  if(avoid(x,z,size)||x<shore(z)+2&&z<48&&z>-95)continue
  let p=w.tile(x,z,'rock')
  const col=snow(x,z)>.4?0xb6cdda:ash(x,z)>.4?0x765964:r.pick([0x8b837b,0x847b79,0x9a9d85,0x888986])
  if(district(x,z,size+.23)){
   if(r()>.5)for(let j=0;j<9;j++)r()
   continue
  }
  boulder(p,x,y,z,size,col,i*573)
  if(size>.63)w.obstacle(x,z,.8*size,.77*size)
  w.shade(x,z,size*1.35,.49)
  if(r()>.5)flowers(w,x+.6*size,z+.6*size,size*.96,12)
 }
 for(let i=0;i<47200;i++){
  let x=r(-175,175),z=r(-175,175),a=roadDist(x,z),side=abs(z-river(x))
  if(abs(x+56.21)<2.518&&z>river(x)-7.38&&z<river(x)||a<1.76||side<4.6||townD(x,z)<19||homeD(x,z)<9)continue
  let t=r(),n=noise(x*.17,z*.17),id=t>.971?15:t>.88?14:t>.816?11:t>.731?12:13
  const s=(id===11?r(1.3,2.4):id===12?r(1,1.78):r(.45,.99))*(.86+.37*n)
  if(id===11&&avoid(x,z,0))continue
  if(ash(x,z)>.53&&r()>.126||oldRoad(x,z)>.62&&r()>.233||coast(x,z)>.48&&r()>.33||x<shore(z)+3&&z<48&&z>-95)continue
  if(snow(x,z)>.572){
   if(t>.918)flowers(w,x,z,s*1.141,44)
   if(t>.835||t<.61)continue
   id=13
  }
  let col=snow(x,z)>.44?0xdeeaff:shadow(x,z)>.49?0x81b8d6:id===13?0xc3e4a4:0xfff8e5
  if(district(x,z,s*.5)||id!==13&&trailPosts.some(([a,b])=>(a-x)**2+(b-z)**2<3.513)){
   if(t>=.76)for(let k=0;k<9;k++)r()
   continue
  }
  if(t<.76){
   if(hypot(x,z-141)<5.19)continue
   const p=w.tile(x,z,'sprig'),y=height(x,z)-.04
   for(let j=0;j<2;j++)p.card(x,y,z,s,s*.61,j*HALF+i,tint(col,.54),id,.07,.47,col)
  }else if(hypot(x,z-141)<5.19){for(let k=0;k<9;k++)r()}
  else flowers(w,x,z,s,id,col)
 }
 for(let i=0;i<1050;i++){
  let x=r(-175,175),z=river(x)+r.pick([-1,1])*r(4.1,6.52)
  if(bridges.some(a=>abs(x-a)<4)||abs(x+56.21)<2.586&&z<river(x))continue
  if(r()<.71)flowers(w,x,z,r(.57,1.32),r.pick([13,14,12]))
  else boulder(w.tile(x,z,'rock'),x,height(x,z),z,r(.19,.86),0x8c918f,i,false)
 }
}


// Each canopy is built from tilted sprays around a tapering trunk, with crossed boughs at the peak.
function fir(seed,frost,low){
 const r=rng(seed+357),p=new Pen(),bark=frost?0xab9292:0xaf8974
 const tall=r(7.33,11.32),wide=r(1.69,2.79),id=frost?44:45
 const sway=r(-.367,.467)
 p.rings(0,0,0,[[-.98,.571],[.037,.57],[.691,.328],[2,.236],[tall*.68,.112,.117,sway*.68],[tall,.007,.007,sway]],bark,8,low?6:10,.89,2.74)
 const n=low?5:8
 for(let j=0;j<n;j++){
  let f=j/n,y=1.724+(tall-2.04)*f,rad=wide*(1-.861*f)
  let k=low?3:6
  for(let l=0;l<k;l++){
   let a=TAU*l/k+j*.883,maxR=rad*r(.78,1.03),S=sin(a),C=cos(a),v=y+r(-.21,.21)
   if(!low&&l%2===0)p.tube([[sway*f,v+.75,0,.073],[S*maxR*.51+sway*f,v+.331,C*maxR*.51,.051],[S*maxR*.94+sway*f,v+.218,C*maxR*.94,.024]],bark,8,6,.23,.71)
   let g=frost?0xf6fbff:0xc8e0cb
   p.card(S*maxR+sway*f,v-.323,C*maxR,maxR*1.537+.338,maxR*1.115+.403,a,tint(g,.714+r()*.121),id,-.858+r(-.17,.12),.811,tint(g,1.11))
  }
  if(!low&&j<4&&frost){
   p.card(0,j*.06-.188,0,wide*.942,1.46,j*.953,0x94b2cc,44,.07,.376,0xe4eeff)
  }
 }
 for(let j=0;j<3;j++)p.card(sway,tall-1.175,0,1.543,1.872,3.516*j,0xd9e9fa,id,.081,.942,0xffffff)
 return p.toGeo()
}
function skeletonTree(seed,fire,low){
 const r=rng(seed),p=new Pen(),col=fire?0x755845:0x92899d,x=r(-.5,.56)
 p.rings(0,0,0,[[-1,.86],[.075,.785],[.771,.476],[1.976,.31,.345,x],[3.24,.31,.242,x-.489],[4.23,.212,.233,x],[5.12,.119,.125,x+.55],[5.99,.106,.119,x+.37],[6.67,.051,.043,x+.28],[6.89,.011,.008,x]],col,8,low?6:13,1.14,2.44)
 if(!low)for(let i=0;i<6;i++){
  const a=i*1.035+r(-.2,.2),c=cos(a),s=sin(a)
  p.tube([[.28*s,.974,.265*c,.186],[.721*s,.302,.732*c,.285],[1.192*s,.152,1.288*c,.137],[1.569*s,-.091,1.767*c,0]],col,8,8)
 }
 for(let i=0;i<(low?4:7);i++){
  let a=i*2.4,c=cos(a),s=sin(a),y=r(1.841,4.687),dx=r(1.3,2.631)
  p.tube([[x-.162,y,.02,.231],[x+.791*s,y+.56,.825*c,.151],[x+dx*.75*s,y+.619,dx*.751*c,.111],[x+dx*s,y+1.597,dx*c,.071],[x+dx*.917*s,y+2.193,dx*.956*c,.063],[x+(dx+.239)*s,y+2.658,dx*c+.125,0]],col,8,low?5:8,.71,1.264)
  if(low)continue
  p.tube([[x+dx*.71*s,y+.612,dx*.721*c,.091],[x+dx*s+c*.631,y+1.123,dx*c-s*.756,.064],[x+(dx+.505)*s+c*.712,y+1.118,(dx+.48)*c-s*.671,.037],[x+(dx+.569)*s+c*.713,y+1.552,(dx+.48)*c-s*.695,0]],col,8,6)
  if(i%3===0)p.card(x+dx*s,y+1.144,dx*c,fire?1.918:1.677,2.144,a+.11,fire?0xff9c63:0x8e96ce,fire?46:47,-.36,.938)
  if(fire&&i===0)p.tube([[x-.152,2.76,.247,.008],[x-.288,3.19,.171,.021],[x-.051,3.638,.178,.016],[x+.181,4.311,.189,.0]],0xe97432,21,5)
 }
 return p.toGeo()
}

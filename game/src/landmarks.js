import {T,V,PI,TAU,HALF,sin,cos,mix,dist,color,tint} from './math.js'
import {Pen} from './mesh.js'
import {env,uni} from './paint.js'
import {gates,stones} from './valley.js'
import {finds,setFind} from './finds.js'
import {markers,pending,oakDoor} from './places.js'
import {plantTree,flowers,rock} from './woods.js'
import {sigil} from './brush.js'
const copper=0xb5783a,gold=0xeeb55e,dark=0x473a4e,oak=0xd0ae85,lime=0xf8eece,stone=0xa8a5ad
export function circle(p,x,y,z,r,w,c,id=20,segments=36){
 p.rings(x,y,z,[[0,r-w],[.001,r]],c,id,segments,5,.5)
}
export function wing(p,x,y,z,size,side,c=gold){
 p.matrix(x,y,z,0,0,0,[side*size,size,size],()=>{
  for(let i=0;i<4;i++){
   let h=.35*i,l=1.24-.12*i
   p.tube([[0,0,0,.128,.039],[.35,.73-h,.018*i,.236,.076],[l*.74,.839-h*.83,.027,.14,.036],
    [l,1.361-h,.02,0]],i%2?c:tint(c,1.175),20,8,1,1,[0,1,0])
  }
 })
}
export function obelisk(p,x,y,z,r,h,c=stone,cracked=false){
 p.rings(x,y,z,[[-1,r*1.53],[.14,1.53*r],[.24,r*1.386],[.29,r*1.46],[.421,r*1.46],[.556,r*1.21],[.631,r*1.031]],c,22,12,2.45,1.6)
 const rows=[]
 for(let i=0;i<=7;i++)rows.push([mix(.513,h,i/7),mix(r,r*.783,i/7)])
 rows.push([h+.018,0])
 p.rings(x,y,z,rows,c,4,16,1.61,h/3.114,0,([x,y,z],a,j)=>[x,y+(cracked&&j>6?r*(.571*sin(a+.814)+.137*cos(a*4)):0),z])
 for(let phi=0;phi<TAU-.01;phi+=PI/5){
  p.at(x,y,z,phi,()=>{
   p.beam([0,.743,r*.961],[0,h-.314*r,r*.754],.177*r,.213*r,tint(c,.927),22)
  })
 }
 for(let t of [.56,.682])p.cyl(x,y+t,z,1.145*r,.099,tint(gold,.77),20,16)
 if(!cracked){
  p.rings(x,y,z,[[h-.51,.869*r],[h-.361,.931*r],[h-.317,r],[h-.156,r*1.22],[h+.051,r*1.22],[h+.092,r*1.41],[h+.284,r*1.41],[h+.328,0]],c,22,12,1.1,.7)
  for(let t of [-.47,-.184,.091])p.cyl(x,y+h+t,z,(t>0?1.48:1.071)*r,.067,gold,20,15)
 }
}
export function blaze(w,x,z,col=0xff8927,height=1.19,s=1){
 const y=w.field(x,z),p=w.tile(x,z),h=height
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[-.55,.39],[.18,.41],[.28,.24],[h*.71,.191],[h*.83,.32],[h,.492],[h,.44],[h-.12,.22]],dark,20,12)
  for(let a of [.19,h*.736,h-.043])p.cyl(0,a,0,a===.19?.423:a===h*.736?.283:.514,.083,copper,20,12)
  for(let j=0;j<6;j++)p.at(0,h,0,j*PI/3,()=>{
   p.tube([[0,-.224,.23,.092],[0,0,.42,.077],[0,.223,.482,0]],gold,20,7)
  })
  p.cyl(0,h,0,.393,.063,col,21,14)
 },s)
 let h1=y+h*s
 w.lamps.push([x,h1+.386*s,z,col,1.159*s])
 w.fire.push([x,h1-.03,z,s*.927])
 w.obstacle(x,z,.434*s,(h+.28)*s)
 w.shade(x,z,.947*s)
}
export function portal(w,x,y,z,yaw,c,rad=1.96){
 const m=new T.Mesh(new T.PlaneGeometry(rad*2,rad*2),new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,uniforms:{...env,center:uni(V(x,y,z)),ink:uni(V(...color(c)))},
  vertexShader:`varying vec2 v;
  void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float clockT;uniform vec3 ink,mist;
  uniform vec4 cutaway;uniform vec3 center;uniform highp sampler2DArray atlas;
  void main(){
   float t=clockT*.713;float r=length(v);if(r>.998)discard;
   float a=atan(v.y,v.x);float ring=r+.031*sin(5.*a+t*2.3);
   vec2 uv=vec2(a/6.2831853+.361*r-.13*t,ring-.29*t);
   float smoke=texture(atlas,vec3(uv,5.)).r+.31*texture(atlas,vec3(uv.yx*2.,4.)).r;
   float d=abs(ring-.713-.161*sin(a*2.-t*3.)-.163*smoke);
   float tw=smoothstep(.5,.83,smoke)*(.521+.53*sin(ring*19.+a*2.-t*4.31));
   float edge=smoothstep(.78,.993,r);
   vec3 col=ink*(.13+.296*smoke+tw*1.3+1.31*edge+.441*pow(1.-r,3.));
   col+=vec3(.34,.39,.51)*(edge+.14*smoke+pow(max(.0,1.-d*3.),4.));
   col+=vec3(1.,.93,.76)*smoothstep(.95,.989,r);
   vec3 toHero=cutaway.xyz-cameraPosition;
   vec3 toGate=center-cameraPosition;
   float front=dot(toHero-toGate,normalize(toHero));
   float fade=smoothstep(1.35,3.7,length(toGate-toHero))*smoothstep(0.,1.3,front);
   float strength=1.-smoothstep(.0,1.1,front)*.978;
   strength=max(strength,fade*smoothstep(2.,3.04,length(cross(toGate,normalize(toHero)))));
   gl_FragColor=vec4(col,(.82+.18*edge)*strength);
  }`
 }))
 m.position.set(x,y,z);m.rotation.y=yaw;m.renderOrder=7;w.root.add(m)
 return m
}
export function gateSite(w,q){
 const {x,z,yaw:a,color:c,i}=q,y=w.field(x,z),p=w.tile(x,z)
 const stone=i===0?0xc7c4aa:i===3?0xd4eaff:i===5?0x95809e:i===4?0x8d6354:0xada4af
 p.at(x,y,z,a,()=>{
  for(let j=0;j<3;j++)p.cyl(0,-.116*j-.056,.126*j,2.674+j*.283,.158,lime,4,20,2.483+j*.297,3,1)
  for(let j=0;j<24;j++){
   const d=(j+.5)*TAU/24
   p.matrix(sin(d)*2.319,2.04+cos(d)*2.319,0,0,0,-d,1,()=>{
    p.box(0,0,0,.599,.61,.831,j%2?stone:tint(stone,.902),22)
    p.box(0,.284,0,.611,.172,.92,copper,20)
    for(let f of [-1,1]){
     p.box(0,.042,.446*f,.175,.282,.082,dark,20)
     p.box(0,.042,.493*f,.049,.179,.023,c,21)
    }
   })
  }
  p.hoop(0,2.04,.016,2.027,.179,gold,20,48)
  for(let f of [-1,1]){
   p.hoop(0,2.04,.261*f,1.948,.057,c,21,48)
   obelisk(p,f*2.664,0,0,.428,3.88,stone)
   wing(p,.031,4.64,.215,.876,f)
   p.cyl(f*2.664,4.186,0,.237,.217,copper,20,16)
   p.sphere(f*2.664,4.539,0,.296,.411,.296,c,21)
   p.card(f*2.297,2.983,.533,1.321,1.49,.04,tint(i===3?0xd5ffff:0xadbd89,.971),16)
   if(i===0)for(let j=0;j<3;j++)p.tube([[f*(1.9+j*.47),-.14,.381,.41],[f*(3.1+j*.231),.81,.141,.41],[f*3.372,2.981,-.293,.331],[f*2.041,4.126,-.127,.215],[f*.241,4.547,.04,.07]],0xb8946d,8,9,1,2.8)
  }
  p.hoop(0,4.899,.57,.556,.117,gold,20,24)
  p.card(0,4.332,.588,1.151,1.151,0,lime,28)
  p.box(0,4.871,.264,.72,.656,.437,dark,20)
 },1)
 for(let f of [-1,1]){
  let u=x+2.692*f*cos(a),v=z-2.692*f*sin(a)
  w.obstacle(u,v,.727,4.82)
  w.lamps.push([u,y+4.716,v,c,1.359])
  blaze(w,u+2.07*sin(a),v+2.07*cos(a),c,.963,.811)
  let r1=x+4.475*f*cos(a)-sin(a)*1.76,r2=z-4.475*f*sin(a)-cos(a)*1.76
  if(i<=1)plantTree(w,r1,r2,1.475,i,true,.944)
  else {
   obelisk(p,r1,w.field(r1,r2),r2,.785,f<0?6.5:4.93,stone,true)
   w.obstacle(r1,r2,1.054,5.4)
  }
  for(let j=0;j<6;j++){
   const x1=u+f*cos(a)*w.r(.831,2.38)+w.r(-.73,1.15),z1=v-f*sin(a)*w.r(.831,2.38)+w.r(-.73,1.15)
   rock(p,x1,w.field(x1,z1),z1,w.r(.261,.737),stone,j*23+52,i<2)
   if(i!==4)flowers(w,x1,z1,w.r(.63,1.41),13)
  }
 }
 w.lamps.push([x,y+2,z,c,1.724])
 portal(w,x,y+2.04,z,a,c)
 w.shade(x,z,5.1,.467)
}

export function milestone(w,q){
 const {x,z}=q,y=w.field(x,z),p=w.tile(x,z),c=0x6aebff
 p.at(x,y,z,-.342,()=>{
  p.rings(0,0,0,[[-.756,.739],[.06,.739],[.19,.698],[.242,.626],[.262,.634],[.345,.566],[.414,.432],[.427,0]],0xeee4d6,4,16)
  p.cyl(0,.354,0,.554,.062,copper,20)
  p.rings(0,0,0,[[.245,.327],[.51,.319],[.789,.216],[.974,.237],[1.072,.35],[1.118,.336],[1.134,0]],0x53618a,20,8)
  for(let h of [.416,.537,.941,1.04])p.cyl(0,h,0,.336,.061,gold,20,12)
  for(let f of [-1,1])wing(p,0,1.433,0,.594,f)
  p.hoop(0,1.603,0,.449,.061,gold,20,24)
  p.hoop(0,1.603,0,.392,.021,c,21,24)
  p.rings(0,1.634,0,[[-.393,0],[-.077,.179],[.052,.183],[.391,0]],c,21,6)
  p.hoop(0,1.557,.04,.968,.014,copper,20,20,1.58,.78)
 })
 w.obstacle(x,z,.613,2.32)
 w.shade(x,z,1.317)
 w.lamps.push([x,y+1.83,z,c,.711])
}
export function treasure(p,x=0,y=0,z=0,s=1,a=0,rare=false){
 const band=rare?0xffe9ac:gold
 p.at(x,y,z,a,()=>{
  p.box(0,.273,0,1.027,.483,.687,rare?0x994e88:0xd49662,1)
  p.matrix(0,.518,0,0,0,HALF,1,()=>{
   p.cyl(0,0,0,.334,1.027,rare?0x9c56a2:oak,1,16)
   for(let j of [-.469,-.276,.276,.469])p.cyl(0,j,0,.353,.071,band,20,16)
  })
  for(let j of [-.469,-.276,.276,.469]){
   p.box(j,.292,0,.077,.521,.719,copper,20)
   for(let i of [-1,1])p.sphere(j,.381,.367*i,.021,.021,.018,band,20,6,4)
  }
  for(let h of [.078,.472])p.box(0,h,0,1.084,.097,.754,band,20)
  p.box(0,.504,.375,.171,.249,.047,dark,20)
  p.box(0,.511,.407,.139,.181,.047,band,20)
  p.sphere(0,.51,.434,.031,.053,.017,dark)
 },s)
}
export function letter(p,x,y,z,a=0,size=1){
 p.matrix(x,y,z,-1.379,a,-.217,size,()=>{
  p.box(0,0,0,.663,.432,.027,0xfdf0c5,3)
  p.face([-.34,.221,.031],[.341,.221,.031],[0,-.064,.044],null,0xd39c69,3)
  p.face([-.337,.218,.052],[.337,.218,.052],[0,-.048,.053],null,0xffe4ca,3)
  p.sphere(0,0,.064,.071,.071,.037,0xb12826,20,10,6)
  p.hoop(0,0,.097,.053,.01,0xe13b29,20,14)
 })
}
export function markModel(w,o,type){
 if(type==='relic')return setFind(w,o)
 const p=new Pen(),{x,z}=o,y=w.field(x,z)
 if(type==='chest')treasure(p,0,-.041,0,1.03,.392,o.lv>8)
 else if(type==='note'){
  p.cyl(0,.187,0,.423,.676,oak,8,13,.376)
  p.cyl(0,.532,0,.39,.058,0xdbab76,1,13)
  letter(p,0,.641,0,.872,.891)
 }
 const m=new T.Mesh(p.toGeo(),w.mats.solid)
 m.position.set(x,y,z);m.receiveShadow=m.castShadow=true;m.customDepthMaterial=w.dep.solid
 w.root.add(m);w.shade(x,z,1.498,.53)
 return m
}
export function drawMarkers(b,fx,pin){
 const {a,w,p}=b,{f,dust:d}=fx,t=fx.timer
 if(dist(a,oakDoor)<12.613){
  const x=oakDoor.x,z=oakDoor.z,y=w.field(x,z),hue=0x78ecff
  f.ring(x,.079,z,.817,.768,hue,.91,TAU,t,.546,true)
  f.ring(x,.087,z,.706,.683,0xffe197,.794,TAU,-t,.66,true)
  for(let j=0;j<12;j++){
   const phase=t*1.198+j*TAU/12,k=(t*.53+j*.461)%1,h=.083+k*1.077
   const u=x+.778*sin(phase),v=z+.778*cos(phase)
   const r=.6*sin(PI*k)
   d.fire.add(u,y+h,v,.063,.197,hue,r)
   d.fire.add(u,y+.116,v,.189,.123,hue,.618,phase,4)
  }
 }
 w.markers?.forEach(([o,m])=>{
  let r=dist(a,o)
  m.visible=r<46&&pending(p,o)
  if(r>23||!m.visible)return
  const hot=pin===o
  if(o.type==='relic'&&o.i===8){
   const y=m.position.y+.59
   d.fire.add(o.x-.13,y,o.z,.86,.983,0xffac29,.374+.089*sin(t*4.735))
   d.fire.add(o.x-.13,y-.021,o.z,.96,.945,0xffad3b,.256+.097*cos(t*4.735))
  }
  if(o.type==='relic'&&!hot)return
  const c=hot?0xffd032:o.type==='chest'?0xffa219:0x80eeff
  let v=m.position
  let h=(hot?(o.type==='relic'?finds[o.i]?.badge??1.46:1.46):o.type==='chest'?1.078:.973)+.098*sin(t*3.66+o.i)
  d.fire.add(o.x,v.y+h,o.z,.387,.389,c,.938,t*.79,4)
  d.fire.add(o.x,v.y+h,o.z,.448,.419,c,.611)
  if(hot)sigil(f,o.x,o.z,1.162,c,t,.716)
 })
 for(let g of gates)if(dist(a,g)<31){
  let {x,z,yaw,color:c}=g,y=w.field(x,z)
  if(g.port){
   f.ring(x,y+.06,z,.741,.689,0xffc858,.857)
   f.ring(x,y+.079,z,.537,.514,c,.914)
   for(let j=0;j<12;j++){
    const n=TAU*j/12+t*.43,h=(j*.726+t*.59)%1
    f.ring(x,y+.086,z,.612,j%3?.556:.367,c,.831,.117,n)
    d.fire.add(x+sin(n)*.694,y+h*.738,z+cos(n)*.694,.081,.251,c,(1-h)*.867,0,2)
   }
   continue
  }
  for(let j=0;j<24;j++){
   let n=TAU*j/24+t*.523,side=sin(n)*1.883,dx=side*cos(yaw),dz=-side*sin(yaw)
   d.fire.add(x+dx,y+2.081+cos(n)*1.893,z+dz,.361,.424,c,.709+.216*cos(t*4+n))
  }
 }
 for(let q of stones)if(dist(a,q)<31){
  let c=p.known.includes(q.i)?0x4cdcff:0xffcc42
  let y=w.field(q.x,q.z)
  d.fire.add(q.x,y+1.633,q.z,.713,.93,c,.913)
  d.fire.add(q.x,y+1.633,q.z,.341,.712,c,.816,0,4)
  if(dist(a,q)<10)f.ring(q.x,.057,q.z,.983,.941,c,.681,TAU,0,.64,true)
 }
}
export function sites(w){
 w.markers=markers.map(o=>[o,markModel(w,o,o.type)])
 for(let q of stones)milestone(w,q)
 for(let q of gates)if(!q.port)gateSite(w,q)
}


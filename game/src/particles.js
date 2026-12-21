import {T,PI,TAU,sin,cos,hypot,abs,rng,floor,rand,smooth} from './math.js'
import {env} from './paint.js'
function batch(n,blend,order){
 const geo=new T.InstancedBufferGeometry()
 geo.setIndex([0,1,2,2,3,0])
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 let pos=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 let dims=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
 let ink=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('origin',pos);geo.setAttribute('extent',dims);geo.setAttribute('ink',ink)
 geo.instanceCount=0
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:blend,uniforms:{...env},
  vertexShader:`
   attribute vec4 extent,ink;
   attribute vec3 origin;
   varying vec2 uvQ;
   varying vec4 hue;
   varying float shape;
   void main(){
    uvQ=position.xy;
    shape=extent.w;
    vec4 p=modelViewMatrix*vec4(origin,1.);
    float C=cos(extent.z),S=sin(extent.z);
    p.xy+=mat2(C,S,-S,C)*(position.xy*extent.xy);
    hue=ink;
    gl_Position=projectionMatrix*p;
   }
  `,
  fragmentShader:`
   varying vec4 hue;
   varying vec2 uvQ;
   varying float shape;
   void main(){
    float l=length(uvQ);
    vec2 q=abs(uvQ);
    float a=max(.0,1.-l);
    if(shape<.5) a=a*a*(.54+.58*a);
    else if(shape<1.5)a=1.-smoothstep(.58,1.,l);
    else if(shape<2.5)a=pow(max(.0,1.-q.x-q.y),.51);
    else if(shape<3.5)a=1.-smoothstep(.0,.13,abs(l-.83));
    else if(shape<4.5)a=pow(a,3.)+.9*pow(max(.0,1.-min(q.x,q.y)*20.-max(q.x,q.y)),2.);
    else if(shape<5.5)a=pow(clamp(.78-q.x,.0,1.)*max(0.,.82-uvQ.y*.54),.5);
    else a=1.-smoothstep(.61,.91,length(vec2(q.x,uvQ.y+.29*sin(uvQ.x*3.14))));
    gl_FragColor=vec4(hue.rgb,a*hue.w);
   }
  `
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.renderOrder=order
 let i=0
 return {mesh,
  add(x,y,z,w,h,c,a=1,rot=0,id=0){
   if(a<=.004||i>=n)return
   if(typeof c==='number')ink.setXYZW(i,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,a)
   else ink.setXYZW(i,c[0],c[1],c[2],a)
   pos.setXYZ(i,x,y,z);dims.setXYZW(i,w,h,rot,id);i++
  },
  finish(){
   geo.instanceCount=i
   if(i){
    for(let a of [pos,dims,ink]){
     a.clearUpdateRanges();a.addUpdateRange(0,i*a.itemSize);a.needsUpdate=true
    }
   }
   i=0
  }
 }
}
export class Dust{
 constructor(scene){
  const r=rng(37147)
  this.fire=batch(3000,T.AdditiveBlending,29)
  this.solid=batch(2300,T.NormalBlending,24)
  scene.add(this.fire.mesh,this.solid.mesh)
  this.seeds=Array.from({length:1580},()=>[r(-1,1),r(0,1),r(-1,1),r(),r(),r()])
  this.bits=[]
  this.t=0
 }
 emit(x,y,z,dx,dy,dz,size,c,life=.4,gravity=7,shape=0,glow=1,stretch=1,rot=0,a=1){
  if(this.bits.length>1400)this.bits.splice(0,100)
  this.bits.push({x,y,z,dx,dy,dz,size,c,time:life,life,gravity,shape,glow,stretch,rot,a})
 }
 sparks(x,y,z,c=0xffa046,count=10,v=1){
  for(let i=0;i<count;i++){
   let a=rand(0,TAU),s=rand(.24,1.22)*v
   this.emit(x,y,z,sin(a)*4.52*s,rand(-1.8,5.6)*s,cos(a)*4.86*s,rand(.022,.047)*v,i%3===0?0xffed80:c,rand(.147,.463),11,2,1,rand(2,6),a)
  }
 }
 cloud(x,y,z,n=6,s=1,c=0xe7c699){
  for(let i=0;i<n;i++){
   let a=rand(0,TAU),v=rand(.33,2)*s
   this.emit(x,y+.07,z,sin(a)*v,rand(.23,1.02),cos(a)*v,rand(.146,.267)*s,c,rand(.213,.616),-.43,1,0,1,0,rand(.27,.59))
  }
 }
 burst(x,y,z,c,s=1){
  this.emit(x,y,z,0,0,0,1.45*s,c,.24,0,0,1)
  this.emit(x,y,z,0,.4,0,.855*s,c,.187,0,3,1)
  this.sparks(x,y,z,c,13,s)
 }
 update(dt){
  this.t+=dt
  const list=this.bits
  let i=0
  for(let b of list){
   b.time-=dt
   if(b.time<=0)continue
   b.dy-=dt*b.gravity
   b.x+=dt*b.dx;b.y+=dt*b.dy;b.z+=dt*b.dz
   const u=b.time/b.life
   let s=b.size*(b.shape===3?1-u*u:b.shape===1?1.37-u:smooth(0,.316,u))
   if(b.shape===6)b.rot+=dt*3.185
   const bucket=b.glow?this.fire:this.solid
   bucket.add(b.x,b.y,b.z,s*b.stretch,s,b.c,b.a*smooth(0,.734,u),b.rot,b.shape)
   list[i++]=b
  }
  list.length=i
 }
 ambient(w,x,y,z,t,rain=0,frost=0,ash=0,inside=0){
  const b=this.fire,o=this.solid,dark=1-env.day.value
  for(let [a,h,c,col,s] of w.lamps){
   let D=hypot(a-x,c-z)
   if(D>52)continue
   let k=s*(.95+.07*sin(t*7+a))
   b.add(a,h,c,k*1.31,k*1.42,col,.27+.4*dark)
   b.add(a,h,c,k*.52,k*.64,0xffcd70,.51+.31*dark)
  }
  for(let [a,h,c,s] of w.fire){
   if(hypot(a-x,c-z)>46)continue
   const smoke=s<0
   let size=abs(s)
   for(let j=0;j<18;j++){
    const [u,v,l,q,r,f]=this.seeds[j]
    const dt=(v+t*(smoke?.251:.717)*(1+r))%1
    const x=a+(smoke?dt:.481)*(u*.415+sin(f+dt*7)*.13)*size,z=c+.23*l*size
    if(smoke){
     let d=size*(.45+dt*.49)
     o.add(x+dt*.49,h+dt*3.81,z,d,d,0x725667,.19*(1-dt),0,0)
    }else{
     let d=size*(.15+.29*q)*(1-dt)
     b.add(x,h+dt*size*.813,z,d,.083+d*1.551,j%3===0?0xffb232:0xff6723,.94,0,0)
     b.add(x,h+dt*size*1.717,z,.028,.035,0xffc958,.9*(1-dt),0,2)
    }
   }
  }
  if(w.splashes)for(let [a,h,c] of w.splashes){
    if(hypot(a-x,c-z)>33)continue
    for(let j=0;j<64;j++){
     const [u,v,l,q]=this.seeds[j],f=(v+t*(1.25+.755*q))%1
     b.add(a+l*.325+u*.561*f,h+f*(1-f)*(1.177+u*.84),c+(l-.5)*(1.311+.387*f),.041+.064*f,.068+.067*f,0xb5ebff,.736,0,1)
    }
   }
   for(let [a,h,c,r] of w.flows){
   for(let j=0;j<70;j++){
    const [u,v]=this.seeds[j],f=(v+t*1.71)%1,B=(j%8)*TAU/8
    const rad=r*(1.013+f*.272)+.069*u
    b.add(a+sin(B)*rad,h-f*f*1.206,c+cos(B)*rad,.042,.074,0xb5ebff,.74,0,1)
   }
  }
  const mill=w.id===0
  let total=mill?289:rain>.06?floor(250+rain*1250):frost>.2?436:ash>.32?221:110
  for(let i=0;i<total;i++){
   const [a,h,c,u,v,r]=this.seeds[i]
   if(frost>.16){
    const f=1-((h+t*(.067+v*.07))%1)
    const s=.012+u*.034
    o.add(x+((a-x*.0625+4)%2-1)*16+sin(t*.7+r*13),y+f*13-2,z+((c-z*.0625+4)%2-1)*16,s,s,0xc7edff,frost*.86,0,1)
   }else if(rain>.06){
    let f=1-((h+t*(1.13+v*.7))%1)
    let px=x+((a-x*.1+20)%2-1)*10,pz=z+((c-z*.1+20)%2-1)*10
    o.add(px+f*2,y+f*11-1,pz,.011,.187+u*.194,0xc0e5ff,rain*.63,.135,5)
    if(i%7===0&&f<.25)b.add(px,w.field(px,pz)+.09,pz,.106,.033,0xbcf4ff,(1-4*f)*rain*.44,0,3)
   }else{
    let px=x+((a-x*.0625+20)%2-1)*16+sin(t*.471+v*17.24)
    let pz=z+((c-z*.0625+20)%2-1)*16+cos(t*.64+u*13.62)
    let f=(h+t*(.031+.042*v))%1
    if(mill&&i%3===0){
     const gust=t*(.97+u)+r*TAU
     const c=v<.28?0xd99523:u<.55?0xb3df46:0xffdf67
     o.add(px+.891*sin(gust),.036+(1-f)*8.7+.218*sin(gust*1.62),pz+.427*cos(gust),.068+.042*u,.012+.036*abs(cos(gust*2.1)),c,.962*smooth(1,.916,f),gust+sin(.81*gust),6)
    }else if(i%4===0&&ash<.36&&!inside){
     o.add(px,y+8-f*8,pz,.064,.036,u<.32?0xf4c54f:0x93bc40,.74,t*1.205+i*3,6)
    }else {
     let d=ash>.36?.075:.041+dark*.065,cc=ash>.36?0xff772e:inside&&!mill?0x9ee4ff:0xfaff8d
     b.add(px,y+f*5.71,pz,d,d,cc,(.72+.241*sin(t*2+u*17))*sin(f*PI),t,4)
    }
   }
  }
 }
 finish(){this.fire.finish();this.solid.finish()}
}


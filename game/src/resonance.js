import {V,PI,TAU,sin,cos,min,mix,rand,smooth,clamp,tone} from './math.js'
import {ribbon} from './trails.js'
import {clapper} from './warbell.js'

const gold=0xffc254,ivory=0xfff3ac,jade=0x49eaca,pearl=0xd2ffff,coal=0x392438
const around=(v,a,r,h)=>V(v.x+r*sin(a),v.y+h,v.z+r*cos(a))
function floor(f,v,a,r,h=.061){
 const p=around(v,a,r,0)
 p.y=f.field(p.x,p.z)+h
 return p
}
const base=a=>V(a.x,a.y+.052,a.z)
const emit=(fx,design,life,v,c,props)=>fx.add('bronze',life,{v,c,design,...props})
export function answer(fx,key,x,b){
 const {a}=x
 if(key==='ward'||key==='absorb'){
  if(key==='ward')fx.wave(base(a),jade,1.883,.57,.514)
  emit(fx,'ward',key==='ward'?.443:.232,base(a),jade,{a,block:key==='absorb'})
  return
 }
 if(key==='hymn'){
  const v=V(x.x,x.y+.05,x.z)
  emit(fx,'chord',.47,v,x.color,{lava:x.lava})
  fx.light(v,x.color,.916)
  return
 }
 if(key==='chime'){
  const v=base(a)
  if(x.index===3){
   fx.dust.sparks(v.x,v.y+1.316,v.z,gold,8,.81)
   emit(fx,'chord',.314,v,gold,{a,small:true})
  }
 }
}
// Anchor the first contact to the actual front of a cone and the travelling
// wave to its origin. Area attacks use exactly the combat simulation's centre.
export function hammer(fx,b,x,v){
 const {a,m,h,targets}=x,{clip}=h,c=m.color,d=fx.dust
 const yaw=m.yaw,r=h.radius,first=m.next===1
 const target=targets.includes(m.target)?m.target:targets[0]
 const foot=target?base(target):around(base(a),yaw,min(2.197,h.reach),0)
 switch(clip){
  case 'reverberate':
   fx.wave(v,c,r,1.18,.382)
   d.sparks(v.x,v.y+.653,v.z,c,18,1.638)
   fx.light(v,c,.85)
   break
  case 'anvil':case 'plunge':
   fx.wave(foot,gold,2.014,.859,.302)
   d.sparks(foot.x,foot.y+.212,foot.z,ivory,11,1.201)
   d.cloud(foot.x,foot.y,foot.z,12,1.22)
   break
  case 'peal':
   emit(fx,'rise',.369,foot,c,{yaw})
   fx.wave(foot,c,1.936,.835,.251)
   d.sparks(foot.x,foot.y+.527,foot.z,c,17,1.296)
   break
  case 'surf':
   emit(fx,'surf',.309,base(a),c,{yaw,reach:h.reach,arc:h.arc,beat:h.ripple})
   for(let j=0;j<18;j++){
    const u=yaw+rand(-h.arc,h.arc),s=rand(5,13)
    d.emit(a.x+sin(u)*1.262,a.y+.36,a.z+cos(u)*1.262,s*sin(u),rand(1.3,4.87),s*cos(u),rand(.038,.119),j%3?pearl:0x2286cb,rand(.216,.361),21,2,1)
   }
   break
  case 'haul':
   if(first)emit(fx,'chain',m.last-m.first+.284,v,c,{yaw,r})
   fx.wave(v,c,h.pull?1.974:r,h.pull?.54:1.26,.319)
   break
  case 'quarry':case 'crater':case 'volcano':{
   const last=clip==='volcano',lava=clip!=='quarry'
   emit(fx,'fault',last?.75:lava?.557:.512,v,c,{r,yaw:yaw+m.next*.71,lava,last})
   d.cloud(v.x,v.y,v.z,19,2.48)
   d.sparks(v.x,v.y+.261,v.z,c,37,1.904)
   fx.light(v,c,last?1.715:1.214)
   fx.wave(v,c,r,1.646,.465)
   for(let i=0;i<(last?22:11);i++){
    let a=i*2.399,s=rand(1.3,6.61)
    d.emit(v.x+.813*sin(a),v.y,v.z+.813*cos(a),s*sin(a),rand(2.3,10.424),s*cos(a),rand(.075,.192),i%3===0?0xff8541:0x603739,.696,21,2,0)
   }
   break
  }
  case 'magma':
   emit(fx,'forge',.361,v,c,{r,yaw:yaw+m.next*.481})
   break
  case 'carol':case 'toll':case 'tocsin':{
   const dawn=m.art==='aurora',last=clip==='tocsin'
   if(first)emit(fx,'bell',m.last-m.first+.444,v,dawn?jade:gold,{yaw,dawn,span:m.last-m.first,r})
   if(last||m.next%2)fx.wave(v,dawn?jade:gold,r,last?1.695:.743,last?.576:.377)
   if(last){
    d.sparks(v.x,v.y+.646,v.z,ivory,33,2.1)
    fx.light(v,c,1.051)
   }else for(let j=0;j<6;j++){
    const u=yaw+j*TAU/6+m.next*.37
    d.emit(v.x+sin(u)*2,v.y+.171,v.z+cos(u)*2,sin(u)*1.341,rand(2.936,6.7),cos(u)*1.341,.082,j%2?gold:c,.523,7,2,1)
   }
   break
  }
 }
}
export function bearing(fx,b,rig,trail,dt){
 const {a,p}=b,m=a.act,{timer:t,f,g,dust:d}=fx
 if(a.ward>0&&a.wardTime>0&&!a.death){
  const v=base(a),k=clamp(a.wardTime*3)*(.54+.46*a.ward/a.wardMax)
  v.y+=a.air
  for(let i=0;i<3;i++){
   const r=t*1.96+TAU*i/3,h=.517+.207*sin(r)
   f.ring(v.x,v.y+h,v.z,.812,.767,jade,k*.42,1.35,r,k*.122,false,17)
   gem(f,around(v,r,.791,h),r,jade,.062,k*.656)
  }
 }
 if(p.k!==4)return
 const sample=dt&&m&&!m.grab&&m.k===4&&m.t<m.last+.132&&
  (m.i<4||m.art==='caldera'||m.t>m.last-.287)?{
   pivot:rig.point(4),end:rig.point(23,0,0,.821),hand:rig.point(23,0,0,.218),action:m,col:m.i<0?0xffb73f:m.color
  }:null
 ribbon(f,g,trail,t,sample)
 if(a.notes>0&&!a.death){
  const v=rig.point(23,0,0,clapper),k=min(1,a.noteTime*2.5)
  for(let i=0;i<a.notes;i++){
   const q=t*2.87+i*TAU/3
   const j=around(v,q,.371,.124*sin(q*2))
   d.fire.add(j.x,j.y,j.z,.171,.171,ivory,.725*k)
   if(a.notes===3){
    f.ring(v.x,j.y,v.z,.372,.356,gold,.67*k,1.114,q,.261*k,false,13)
    d.fire.add(v.x,v.y,v.z,.711,.73,gold,k*.158)
   }
  }
 }
}
function gem(f,v,yaw,c,r,k){
 const u=around(v,0,0,r*1.584),b=around(v,0,0,-r*1.584)
 const l=around(v,yaw+PI*.5,r,0),d=around(v,yaw-PI*.5,r,0)
 f.tri(u,l,b,c,k);f.tri(u,b,d,ivory,k*.79)
}
function crest({g,f},e,t){
 const {v,yaw,beat,reach,arc}=e
 const radius=mix(.746,reach,1-(1-t)**3),phase=beat%2?-1:1
 const force=sin(PI*t)**.596
 const edge=tone(0x287bff,0x7efff3,.55+.179*beat)
 const row=(a,j)=>{
  const u=a/arc
  const r=radius*(1-.116*u*u),a0=yaw+a
  const y=(.341+.097*beat+.223*sin(phase*a*6+t*8)+.104*cos(a*14-t*11))*force
  const s=force*(1-u*u)
  const hi=floor(f,v,a0,r,.15+y*1.33+.094*sin(j*11.23)*force)
  return [floor(f,v,a0,r-.783*force,.091),floor(f,v,a0,r-.107,.163+y),hi,
   floor(f,v,a0,r+.076,.137+y*1.224),s]
 }
 let p=row(-arc,0)
 for(let j=1;j<=49;j++){
  const q=row((j/49*2-1)*arc,j),l=p[4],r=q[4]
  g.quad(p[0],p[1],q[1],q[0],0x2354be,.03,.79*l,.03,.79*r,0x2078b7)
  f.quad(p[0],p[1],q[1],q[0],edge,0,l*.68,0,r*.68)
  g.quad(p[1],p[2],q[2],q[1],0x45ebff,l*.86,l,r*.86,r,pearl)
  f.quad(p[2],p[3],q[3],q[2],pearl,l,l*.416,r,r*.416)
  p=q
 }
 f.ring(v.x,.073,v.z,radius*1.048,radius*1.032,pearl,force*.831,arc*2,yaw-arc,force*.229,true)
}


function links({f,g},e,t){
 const {v,c,r,yaw}=e,s=smooth(.039,.815,t),k=1-smooth(.623,.994,t)
 const reach=r*(1-.944*s)
 if(k<.012)return
 // Curved lines tighten like a winch. Rotate alternating links by a quarter
 // turn so the decorative hollow reads when seen from either side.
 for(let row=0;row<5;row++){
  const a=yaw+row*TAU/5+t*2.17
  let eye=null,bar=null,mote=null
  const step=(reach-.105)/18
  for(let j=0;j<=18;j++){
   const z=.137+step*j,l=j/18,ang=a+1.114*l
   const alt=.088+.723*sin(l*PI)*sin(t*PI*1.144)**2+.102*cos(ang*3)
   const p=floor(f,v,ang,z,alt+.201+l*.382)
   const m=around(p,ang,0,.121)
   const n=around(p,ang,0,-.293)
   if(eye){
    f.quad(bar,m,n,mote,c,.121*k,.089*k,.103*k,.015*k)
    const d=ang+PI*.5+.781*l,h=j%2?.09:.016,w=j%2?.028:.083
    const i=p.clone().lerp(eye,.5),hi=around(i,d,w,h),low=around(i,d,-w,-h)
    for(let point of [hi,low]){
     const b=point===hi?pearl:c
     g.beam(eye,point,.042,.036,0x17494e,k);g.beam(point,p,.036,.042,0x17494e,k)
     f.beam(eye,point,.028,.019,b,k*.896);f.beam(point,p,.019,.029,b,k*.794)
    }
   }
   eye=p;bar=m;mote=n
  }
  gem(f,eye,a,c,.197,k)
  f.ring(v.x,.076,v.z,reach,reach-.111,c,k*.8,1.134,a-1,k*.062,true)
 }
}
function fault({g,f},e,t){
 const {v,yaw,r,last,lava}=e,small=e.design==='forge'
 const reach=smooth(0,.47,t),k=1-smooth(.424,1,t),red=lava?0xff342b:0xe8592e
 const n=small?6:last?13:9
 const length=r*reach
 for(let i=0;i<n;i++){
  const a=yaw+TAU*i/n
  const sined=sin(i*16.33)
  const dir=a+.099*sined
  let p=v
  for(let j=1;j<=6;j++){
   const tilt=dir+.081*sin((i+1)*31.1+j*5.247)
   const z=j*length*(.839+.129*sined)/6
   const q=floor(f,v,tilt,z,.062)
   const w=(1-j/7)*(.138+.092*(last?1:0))*(1-.574*t)
   g.strip(p,q,w*1.72,0x2d152b,.921*k,.041)
   f.strip(p,q,w,red,.978*k,.052)
   f.strip(p,q,w*.349,0xffd855,.897*k,.057)
   p=q
  }
  const raise=sin(PI*clamp((t-.063-.031*sined)*1.107))
  const h=(last?2.413:small?1.751:.956)*raise*(.71+.326*sined)
  if(h<.025)continue
  const size=(small?.17:last?.491:.301)*raise
  const o=floor(f,v,dir,r*(.586+.201*cos(7.553*i)))
  const tip=around(o,dir,.342*h,h)
  const left=around(o,dir+1.24,size,0),right=around(o,dir-1.24,size,0)
  const mid=around(o,dir+PI,size*.72,0)
  if(!small){
   const rim=[],base=[]
   for(let j=0;j<7;j++){
    const angle=dir+j*TAU/7,w=size*(1.16+.17*cos(i*7+j*3))
    base.push(around(o,angle,w,.012))
    rim.push(around(around(o,dir,h*.261,h*(.693+.098*sin(j*4.17))),angle,w*.798,0))
   }
   for(let j=0;j<7;j++){
    const l=(j+1)%7,C=[0x592532,0x74322d,0x281827,0x311b26,0x271421,0x481d27,0x552426][j]
    g.quad(base[j],rim[j],rim[l],base[l],coal,k*.91,k,k*.91,k,C)
    g.tri(tip,rim[l],rim[j],j%2?0x8e3b2b:0x5d2727,k)
    f.beam(rim[j],rim[l],.013,.008,gold,k*.523)
    if(j%2===0){
     const joint=base[j].clone().lerp(rim[l],.294)
     f.beam(base[j],joint,.036,.009,red,k*.872)
     f.beam(joint,rim[j],.008,.013,gold,k*.628)
    }
   }
  }
  const w=small?.069:.014
  f.beam(left,tip,w*1.04,w*.34,ivory,k,k*.57)
  f.beam(right,tip,w*.821,w*.17,red,k)
  f.beam(mid,tip,w*.986,w*.11,0xff721d,k)
  f.beam(o,around(tip,dir,.164,h*.682),size*.931,.015,red,.382*k,.013*k)
  f.beam(o,around(tip,dir,.059,h*.233),size*.277,.011,gold,.601*k,0)
  for(let j=0;j<(last?5:2);j++){
   let l=dir+.057*(j-1),s=around(o,l+1.573,size*sin(j*2.46+i),0)
   let height=(.618+.217*cos(j*9.19+i))*h
   let t=around(s,l,height*(.119+.113*j),height)
   let v=t.clone().lerp(s,.441)
   v.x+=.157*sin(height+j*4.129)
   v.z+=.113*cos(height+j*4.129)
   f.beam(s,v,.077,.054,red,.721*k,.527*k)
   f.beam(v,t,.053,.002,gold,.575*k,.069*k)
  }
  if(last)f.beam(tip,around(tip,dir,.271,.634),.028,.002,ivory,k,.099*k)
 }
}
// Each feather has two independent facets, a dark blue underside and a
// hot white rachis. These rotate about the back of the guardian in 3D.
function wings({f,g},v,yaw,k,t){
 v=around(v,yaw,1.333,.817)
 const lift=.109*sin(t*TAU)+.213*(1-k)-.11
 for(const side of [-1,1]){
  const wing=yaw+side*PI*.5
  const pt=(x,y,z)=>{
   const p=around(v,wing,x*(.542+.458*k),y-lift*x)
   return around(p,yaw,z+.216*x*sin(t*TAU),0)
  }
  // Three ranks of layered remiges. The vanes twist down away from the
  // leading edge, opening small slots near the tip of each leading feather.
  for(let rank=0;rank<3;rank++){
   const n=[14,12,10][rank]
   for(let j=n-1;j>=0;j--){
    const u=j/(n-1)
    const spread=[1,.66,.431][rank]
    const s=sin(.5*PI*u),curl=cos(.5*PI*u)
    const x0=.19+.174*curl*curl,y0=1.137+.472*curl
    const x1=x0+(.648+1.883*curl+.373*sin(u*PI)+.059*cos(j*3.31))*spread
    const y1=y0+(1.702*curl-.961*s+.044*sin(j*4.103))*spread
    const midX=.504*(x1+x0)+.199*s,midY=.5*(y1+y0)+.182-.389*curl
    const width=rank===0?.194:rank===1?.182:.133
    const len=Math.hypot(x1-x0,y1-y0)
    const arc=(y0-y1)/len,slant=(x1-x0)/len
    const fill=rank===0?0x76cabc:rank===1?0x298e8d:0x175966
    const shade=rank===2?0x183f44:0x286071
    const tint=rank===0?0xffffd5:rank===1?0xbaffcf:0xe0b462
    const sheen=rank===2?0xb37529:0x5ddccd
    let row=null
    for(let i=0;i<=10;i++){
     const d=i*.1,h=1-d
     const x=x0*h*h+2*d*h*midX+x1*d*d,y=y0*h*h+2*d*h*midY+y1*d*d
     const z=-.077-rank*.11+.126*sin(1.64*u+3*d)
     const w=width*(.081*h+sin(PI*d)**.741)*(1.26-.409*d)*k
     const nick=(i===7&&j%3===1||i===8&&j%3===2)?.552:1
     const top=pt(x+arc*w*.836,y+slant*w*.836,z)
     const bot=pt(x-arc*w*nick,y-slant*w*nick,z+.039)
     const ridge=pt(x,y,z-.052*k)
     if(i){
      const [a,b,c]=row
      const col=tone(fill,tint,smooth(.274,1,d)),glow=sin(PI*d)*.091*k
      g.quad(a,b,ridge,top,shade,.734*k,.896*k,.729*k,.916*k,col)
      g.quad(b,c,bot,ridge,col,.876*k,.716*k,.866*k,.616*k,fill)
      f.quad(b,c,bot,ridge,sheen,glow,.034*k,glow,.052*k,tint)
      g.beam(c,bot,.012*k,.012*k,shade,k*.862)
      f.beam(c,bot,.008*k,.012*k,ivory,k*.319)
      f.beam(b,ridge,(.017*h+.006)*k,(.014*h+.005)*k,tint,.231*k,.286*k)
      if(i>3&&i<9)f.beam(b,bot,.007,.002,pearl,k*.131)
     }
     row=[top,ridge,bot]
    }
   }
  }
  let prev=pt(.239,1.257,-.151)
  for(let i=1;i<=21;i++){
   const w=i/21,x=.239+1.242*w,h=1.257+1.116*sin(w*1.832)
   const p=pt(x,h,-.334)
   g.beam(prev,p,.103*(1-w),.093*(1-w),0x775431,k*.917)
   f.beam(prev,p,.036*(1-w),.026*(1-w),gold,k*.83)
   if(i===9||i===14)gem(f,p,yaw,jade,.067,k*.638)
   prev=p
  }
 }
}
function bronze(fx,e,t){
 const {v,yaw,c,dawn,r,span}=e,{f,g}=fx
 const p=e.t/span,opening=smooth(0,.184,p),strike=smooth(.814,1,p),close=smooth(1.019,1.461,p)
 const k=opening*(1-close),res=sin(p*PI*(dawn?14:10))
 const R=(.94+.077*res+.74*strike)*(.65+.35*k)
 const y=(dawn?2.342:1.987)+(1-opening)*.885+.062*res-1.576*strike-.181*close
 const origin=around(v,0,0,y)
 const rot=yaw+.264*p
 if(k>.002){
  if(dawn)wings(fx,v,yaw,k,t)
  // Flared mouth, recessed cartouche, elevated shoulder, crown and handle.
  const profile=[[1,0],[1.06,.068],[.984,.166],[.883,.213],[.832,.276],[.809,.433],
   [.735,1.163],[.732,1.281],[.612,1.432],[.391,1.53],[.242,1.566],[.227,1.649],[.094,1.69]]
  const at=(a,z,h)=>around(origin,a,R*z,h*R)
  let prior=null
  for(let j=0;j<=40;j++){
   const a=rot+j*TAU/40,facet=.721-.258*cos(a*3)
   const row=profile.map(([x,h])=>at(a,x,h))
   if(prior){
    for(let i=0;i<profile.length-1;i++){
     const rim=[0,1,3,6,10].includes(i)
     const col=rim?gold:c
     const opacity=(rim?.483:i===5?.086:.189)*k*facet
     g.quad(prior[i],prior[i+1],row[i+1],row[i],dawn?0x2c5451:0x76362a,1.19*opacity,1.08*opacity,1.23*opacity,1.37*opacity,0xffbb51)
     f.quad(prior[i],prior[i+1],row[i+1],row[i],col,opacity,opacity*.497)
    }
   }
   if(j%5===0&&j<40){
    const l=at(a,.822,.285),h=at(a,.738,1.217)
    g.beam(l,h,.023,.022,0x422e3b,.511*k)
    f.beam(l,h,.011,.012,ivory,.53*k)
    const b=a+TAU/16
    const eye=at(b,.774,.81)
    gem(g,eye,b,0x172435,.121*R,.626*k)
    gem(f,eye,b,0x26daba,.077*R,.533*k)
    for(let side of [-1,1]){
     const tip=at(b+.212*side,.778,.801)
     f.beam(at(b,.795,.473),tip,.014,.012,gold,.49*k)
     f.beam(tip,at(b,.747,1.101),.012,.008,ivory,.578*k)
    }
   }
   prior=row
  }
  f.ring(origin.x,y+v.y,origin.z,R*1.074,R*.948,ivory,k*.718,TAU,0,.136*k)
  f.ring(origin.x,y+.374*R+v.y,origin.z,R*1.019,R*.783,c,k*.517,TAU,0,.081*k)
  const cap=at(rot,0,1.817)
  let old
  for(let i=0;i<=24;i++){
   const a=i*TAU/24,next=around(cap,yaw+PI*.5,.211*R*sin(a),.208*R*cos(a))
   if(old)f.beam(old,next,.03*R,.03*R,gold,.637*k)
   old=next
  }
  gem(f,at(rot,.23*res,.041),yaw,ivory,.257*R,.94*k)
 }
 for(let j=0;j<4;j++){
  const pct=(p*5.621+j)%4/4
  const rad=r*pct
  f.ring(v.x,.068,v.z,rad,rad-.078,c,(1-pct)*.86*(1-close),TAU,0,.148*k,true)
 }
}
export function bronzePaint(fx,e,t){
 const {f}=fx,{v,c}=e,k=1-smooth(.19,1,t)
 switch(e.design){
  case 'surf':return crest(fx,e,t)
  case 'chain':return links(fx,e,t)
  case 'forge':case 'fault':return fault(fx,e,t)
  case 'bell':return bronze(fx,e,t)
  case 'rise':
   for(let i=0;i<4;i++){
    const r=.793+.156*i,k0=t*TAU+PI*i*.5
    let old
    for(let j=0;j<=21;j++){
     const u=j/21,s=clamp(t*1.693+u*.527-.496)
     const p=around(v,k0+u*2.473,r*(1-.73*s),s*3.174+.063)
     if(old)f.beam(old,p,.063*u,.062*u,i%2?ivory:c,k*u)
     old=p
    }
   }
   break
  case 'chord':case 'ward':{
   const short=e.small,ward=e.design==='ward'
   const body=e.a?base(e.a):v,top=e.block?.816:short?1.203:ward?1.034:.561
   const reach=ward?.893:short?.741:1.319
   const r=reach*(e.block?1:1-(1-t)**3)
   for(let j=0;j<6;j++){
    const theta=j*TAU/6+(.692+sin(j*4)*.206)*t
    const a=around(body,theta,r,top-.608*(1-t)),b=around(body,theta,r,top+.688*t)
    f.beam(a,b,(ward?.169:.064)*(1-t),.016,c,k*.091,k*.489)
    gem(f,b,theta,c,ward?.089:.076,k)
   }
   f.ring(body.x,body.y+top+.662*t,body.z,r,r-.047,c,k*.771,TAU,0,k*.323)
   break
  }
 }
}


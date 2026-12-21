// Surface and splash are evaluated on the exact collision band. Keep the
// water translucent enough to see the red swept edge underneath it.
import {TAU,sin,cos,max,smooth,clamp,V} from './math.js'
import {ribbon} from './trails.js'
export function swell(g,f,e,t,d){
 const {x,y,z,col:c}=e,early=e.life-t
 if(!e.fire){
  const u=1-clamp(early/(e.delay?.673:e.life))
  const alpha=smooth(0,.296,u),last=1-smooth(.06,.398,early)
  const crest=.73+1.845*(1-u)
  f.ring(x,y,z,crest,crest-.116,0xff7538,.811*alpha)
  f.ring(x,y,z,crest-.146,crest-.187,c,.724*alpha)
  g.ring(x,y,z,.77,0,0xa11128,.782*alpha,TAU,0,.312*alpha)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,q=1.281+.401*sin(5*u)
   const pt=(h,r)=>V(x+sin(h)*r,y,z+cos(h)*r)
   const A=pt(a,q)
   for(let s of [-1,1])f.beam(A,pt(a+.23*s,q*.683),.021,.061,0xffac64,alpha,.581*alpha)
   const R=1.17+((i%3)*.374+u*2.61)%1
   const B=pt(a+t,R)
   d.fire.add(B.x,y+.11+.462*u,B.z,.041,.466,c,.675*alpha,0,2)
  }
  const p=V(x,y,z)
  f.beam(p,V(x,y+1.29+last,z),.038,.019,0xffd375,.73*alpha,0)
  return
 }
 const R=e.r,back=max(.051,e.inner)
 const alpha=1-smooth(e.end-.35,e.end,t)
 // Keep the whitecaps registered to the same bearings as the wave grows.
 // A smoothly travelling lip turns in over a darker wall of water.
 const n=208
 g.ring(x,y,z,R,back,0x064468,.81*alpha,TAU,0,.081*alpha)
 g.ring(x,y+.011,z,R+.12,R-.022,0xff4821,.982*alpha)
 f.ring(x,y+.02,z,R+.074,R-.036,0xff9472,.726*alpha)
 f.ring(x,y+.02,z,back+.046,back,c,.62*alpha)
 const a=.648*alpha,b=.776*alpha,hue=e.delay?0x145ace:0x0088a6,crest=e.delay?0x80bdff:0x91feee
 let A,B,C,D,E,F,H,foam=0
 for(let i=0;i<=n;i++){
  const theta=i*TAU/n,s=sin(theta),k=cos(theta)
  const w=sin(12*theta+9.234*t)+.443*sin(29*theta-12.116*t)
  const fray=cos(49*theta+8.237*t)*sin(37*theta-14.134*t)
  const h=.42+.125*w+.129*cos(theta*7-t*11.33)+.048*fray
  const chip=smooth(-.47,.872,w+.55*fray)
  const pt=(r,height)=>V(x+s*r,y+height,z+k*r)
  const front=pt(R,.022),wall=pt(R-.221+.042*w,h*.57)
  const lip=pt(R-.061+.057*w,h*.892-.048*fray),top=pt(R-.157+.036*w,h)
  const shelf=pt(R-.349+fray*.048,h*.823),foamLine=pt(R-.375-.136*chip,h*(.67-.259*chip+.136*fray))
  const tail=pt(back,0),density=(.233+.74*chip)*alpha
  if(i){
   g.quad(A,B,wall,front,0x003f7c,b,a,b,a,hue)
   g.quad(B,C,lip,wall,hue,a,b,a,b,0x32d3db)
   g.quad(C,D,top,lip,0x99ebff,b,b,b,b,0xf3ffff)
   g.quad(D,E,shelf,top,crest,b,a,b,a,hue)
   g.quad(E,H,tail,shelf,hue,b,.088*alpha,b,.088*alpha,0x4de9ed)
   f.quad(D,F,foamLine,top,0xd0ffff,foam,foam*.162,density,density*.162)
   if(chip>.248){
    f.beam(C,lip,.037*chip,.041*chip,0xb6ffff,foam,density)
    if(i%3===1)f.beam(top,foamLine,.022,.009,0xccefff,density,.04*alpha)
   }
   // The crest sheds foam once per local breaker. The horizontal motion
   // in world space is slower than the band, so the spray falls behind it.
   for(let j=0;j<(i%3===1?2:1);j++){
    const u=(t*3.73+i*.618034+j*.317)%1,p=1-u
    const r=.022+.017*chip+.011*fray
    const spray=pt(max(.06,R-.09-u*(j?1.461:.55)-.16*u*u),h+(.37+.13*fray+.444*chip)*u*(2.63-2.86*u))
    d.solid.add(spray.x,spray.y,spray.z,r*(.73+p*p),r*(1.06+.81*u),j?crest:0xf2ffff,alpha*p*(.312+.766*chip),theta,2)
    if(!j&&chip>.34)d.fire.add(spray.x,spray.y,spray.z,r*.88,r*1.731,0xabffff,alpha*p*.83,theta,2)
   }
  }
  A=front;B=wall;C=lip;D=top;E=shelf;F=foamLine;H=tail;foam=density
 }
}

export function tideStrike(u,rig,g,f,d,t,dt){
 const m=u.act
 if(!rig||!m)return
 const h=m.t-m.wind
 const crab=u.data.form==='hermit',c=u.data.col
 if(h<-.419||h>.627)return
 for(let i=0;i<2;i++){
  const side=i?1:-1
  const hand=crab?rig.point(i?20:17):rig.point(i?9:6)
  const pivot=crab?rig.point(i?19:16):rig.point(i?7:4)
  const end=crab?rig.point(i?21:18,0,.028,.584):rig.point(i?9:6,side*.942,-.033,.02)
  const power=smooth(-.481,-.073,h)*(1-smooth(.021,.511,h))
  d.fire.add(end.x,end.y,end.z,.397,.397,c,.826*power)
  if(crab){
   const other=rig.point(i?20:17,0,-.083,.789)
   f.beam(end,other,.046,.032,0xffb53e,.5*power)
  }else{
   const foot=rig.point(i?15:12,0,-.061,.186)
   d.fire.add(foot.x,foot.y,foot.z,.244,.261,0xcaffff,power)
  }
  if(dt>0&&h>-.246){
   const traces=(m.tips??=[[],[]])
   ribbon(f,g,traces[i],t,{end,hand,pivot,col:c},true)
  }
 }
}


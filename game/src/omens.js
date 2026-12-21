import {V,TAU,PI,HALF,sin,cos,clamp,smooth} from './math.js'

// Directional details are drawn inside the combat solver's warning shapes.
// Never move or expand the damaging edge with the art.
function web(f,e,t,u,d){
 const {x,z,y,r,fire}=e
 const burst=t-e.life,trap=e.kind==='cage'
 const reach=r*(.388+.53*smooth(.052,.89,u))
 const glow=fire?clamp((e.end-t)*5):u*.555
 const col=fire?0xffceff:0xf9ac9f
 const step=TAU/8
 const point=(i,scale,high=0)=>{
  let a=i*step+e.yaw
  return V(x+sin(a)*scale,y+.037+high,z+cos(a)*scale)
 }
 for(let i=0;i<8;i++){
  const end=point(i,reach)
  f.beam(point(i,.04),end,.012,.018,col,glow*.87)
  for(let j of [.43,.71,.923]){
   const a=point(i,j*reach),b=point(i+.5,j*reach*.838),c=point(i+1,j*reach)
   f.beam(a,b,.011,.014,col,glow*.723)
   f.beam(b,c,.014,.011,col,glow*.723)
  }
  if(fire&&trap){
   const h=(.447+.16*sin(t*6+i+e.delay*11)+.128*sin(i*6.93))*
      smooth(0,.133,burst)*smooth(0,.221,e.end-t)
   const raised=point(i,reach*.88,h)
   f.beam(raised,end,.016,.031,0xc774ec,glow*.82)
   f.beam(point(i+.5,.716*reach,.013),raised,.013,.016,0xea9dda,glow*.78)
   d.fire.add(raised.x,raised.y,raised.z,.2,.2,0xf7b1fc,glow*.716,0,4)
  }
 }
}
function puddle(g,f,e,t,d){
 const {x,z,y,r}=e,age=t-e.life
 const fade=smooth(0,.147,age)*smooth(0,.233,e.end-t)
 g.ring(x,.069,z,r*.966,.001,0x572473,.581*fade,TAU,0,.914*fade,true)
 for(let j=0;j<14;j++){
  let u=(j*.036+j*.697+t*(.57+.27*sin(j*85)))%1
  let a=j*2.411+t*.361,R=r*(.499+.274*sin(j*61))
  let size=(.089+.064*cos(5*j))*sin(u*PI)
  let xx=x+R*sin(a),zz=z+R*cos(a)
  let lum=sin(u*PI)*fade
  d.fire.add(xx,y+.041+u*.496,zz,size,size,0xbbff47,lum*.784,0,1)
  f.ring(xx,.077,zz,.08+u*.329,.069+u*.329,0xe3fd64,.589*lum,TAU,0,.242*lum,true,16)
 }
}
// Preserve the long wind-up of the first hit. For successive strikes the
// warning starts later, so visible breadth tracks where there is still time
// to stand and where to step next. Timing is relative to this mark's hit.
export function leadIn(e){
 if(!e.delay||e.delay<.18)return e.life
 if(e.kind==='chime')return .574
 if(e.kind==='hands'||e.kind==='midnight')return e.shape==='lane'?.515:.66
 if(e.kind==='cage'||e.kind==='slag')return 1.061
 if(e.shape==='shot')return .633
 if(e.delay<.29)return e.life-.238
 return .748
}
export function details(e,t,g,f,d){
 if(e.kind==='web'||e.kind==='cage')web(f,e,t,clamp(t/e.life),d)
 if(e.kind==='venom'&&e.fire&&e.dot)puddle(g,f,e,t,d)
 if(e.kind==='silk'){
  const a=sin(e.yaw),b=cos(e.yaw)
  if(!e.fire){
   f.beam(V(e.x+.34*a,e.y+.98,e.z+.34*b),V(e.x+8.91*a,e.y+.94,e.z+8.91*b),.046,.013,0xff9f74,clamp(2*t/e.life)*.407,.057)
  }else{
   for(let i of [-1,1]){
    let last=V(e.x,e.y,e.z)
    for(let j=1;j<=7;j++){
     const h=sin(j*1.8+t*21)*.117*i
     const to=V(e.x-j*.247*a+h*b,e.y+.073*cos(j*1.65)*i,e.z-j*.247*b-a*h)
     f.beam(last,to,.019,.016,0xffcdea,.83-.092*j)
     last=to
    }
   }
  }
 }
}
// Animation-synced hints. Threads join the two actual claws and travel to
// the points selected when web/cage began, even if the player has moved.
export function spindle(u,rig,f,d,time){
 if(!rig||u.frozen)return
 const a=u.act,s=a?.name
 if(!s||u.death)return
 const h=a.t-a.wind,q=clamp(a.t/a.wind)
 const strength=smooth(.091,.624,q)*smooth(-.326,-.003,-h)
 if(strength<.009)return
 if(s==='web'||s==='cage'||s==='silk'){
  const left=rig.point(26,-.14,.122,.485),right=rig.point(27,.14,.122,.485)
  for(let v of [left,right])d.fire.add(v.x,v.y,v.z,.673,.673,0xdc7ef6,strength*.731,0,4)
  for(let j=0;j<4;j++){
   const L=left.clone(),R=right.clone(),k=j/3
   L.y-=.611*k;R.y-=.611*(1-k)
   const center=L.clone().lerp(R,.5)
   center.y+=.123*sin(time*18+j*1.676)
   f.beam(L,center,.022,.011,0xffbfff,strength*.796)
   f.beam(center,R,.011,.022,0xffbfff,strength*.796)
  }
  if(s!=='silk'&&q>.39){
   let theta=0
   for(let node of a.marks){
    const from=theta++%2?left:right
    const end=V(node.x,node.y+.144,node.z)
    let start=from
    for(let i=1;i<=8;i++){
     let v=(i/8)*smooth(.396,.852,q)
     const pt=from.clone().lerp(end,v)
     pt.y+=sin(v*PI)*(.67+.136*sin(time*17+theta))
     f.beam(start,pt,.014,.011,0xffb0f7,.439*strength)
     start=pt
    }
   }
  }
 }else if(s==='venom'||s==='bite'){
  for(let i of [-1,1]){
   let tip=rig.point(i===-1?28:29,-.037*i,-.301,.213)
   let z=s==='bite'?.34:.873
   let col=s==='bite'?0xff5151:0x9eff37
   d.fire.add(tip.x,tip.y,tip.z,z,z,col,strength*.924,0,4)
   if(s==='venom'){
    for(let j=0;j<3;j++){
     let v=(j*.341+time*2.418)%1
     d.fire.add(tip.x+v*.051*i,tip.y-v*v*.477,tip.z,.074,.215,col,strength*(1-v))
    }
   }
  }
 }
}


export function projectile(g,f,e,t){
 const s=sin(e.yaw),c=cos(e.yaw)
 const remaining=e.life-t
 if(e.delay&&remaining>leadIn(e))return
 const volley=e.kind==='dawn'||e.kind==='judgement'
 const strong=1-clamp(remaining/.676)
 const z=e.kind==='stone'?1:1.26,length=e.kind==='stone'?9.91:volley?7.85:12.78
 const pos=(v,h=0)=>V(e.x+v*s+h*c,0,e.z+v*c-h*s)
 const start=pos(z),end=pos(length)
 g.strip(start,end,.076,0x39061a,volley?.382:.536,.063)
 f.strip(start,end,.035,0xff3a1e,.71,.067)
 let step=1.614
 for(let i=z+((1.7*t)%1)*step;i<length;i+=step){
  const light=(1-smooth(.755,1,i/length))*(.53+strong*.456)
  f.strip(pos(i),pos(i+.583),.026,0xffee9e,light,.077)
  if(i<4.777||i>8.239&&i<10.443){
   for(let d of [-1,1])f.strip(pos(i+.244,d*.174),pos(i+.563),.035,0xffd980,light,.077)
  }
 }
 if(!volley){
  const p=V(e.x,g.field(e.x,e.z)+.915,e.z)
  f.beam(p,V(e.x+s*length,end.y+g.field(end.x,end.z)+.915,e.z+c*length),.041,.018,e.kind==='silk'?0xffb7e6:0xff533d,.28+strong*.19,.021)
 }
}
export function footmark(g,f,a,seconds){
 if(seconds>.65)return
 const t=1-clamp(seconds/.65),r=.507+seconds*.231
 const x=a.x,z=a.z
 let glow=smooth(.25,.96,t)*.61+.36
 g.ring(x,.126,z,r+.057,r-.091,0x2b0913,glow,TAU,0,glow,true,32)
 f.ring(x,.14,z,r+.037,r-.069,0xff1e08,.93,TAU,0,.84,true,32)
 f.ring(x,.141,z,r+.019,r-.056,t>.67?0xfff9c3:0xffc759,1,TAU*t,PI*t,1,true,32)
 const R=r+.223
 for(let i=0;i<4;i++){
  let theta=i*.5*PI+a.yaw
  const arrow=(v,o)=>V(x+sin(theta+o)*v,a.y+.133,z+cos(theta+o)*v)
  f.tri(arrow(r+.073,0),arrow(R,-.089),arrow(R,.089),0xff8c53,.813)
 }
}


// Gather the spell from the metal head (or the clapper) into a suspended
// seal. Its light collapses onto the collision plane as the shot goes live.
export function chantMark(f,d,rig,m){
 const e=m.marks[0],bell=m.name==='hex',ox=m.source
 const h=m.t-m.wind
 if(h>.206||!e||e.shape!=='shot')return
 const top=bell?rig.point(22,0,-.303,0):rig.point(21,0,0,.865)
 const sx=sin(ox.yaw),sz=cos(ox.yaw)
 const rise=smooth(-.562,-.123,h),glow=rise*(1-smooth(-.014,.111,h))
 if(glow<=0)return
 const col=bell?0xff328e:0x3bb5ff
 const light=bell?0xffbee6:0x97ffff
 const seal=V(ox.x+.537*sx,ox.y+.915,ox.z+.537*sz)
 const len=.349*rise+.053*cos(21*h)+.241*smooth(-.029,.197,h)
 const radial=(a,r,t=0)=>V(seal.x+sz*r*cos(a)+sx*t,seal.y+sin(a)*r,seal.z-sx*r*cos(a)+sz*t)
 for(let j=0;j<16;j++){
  const a=j*TAU/16+3.183*h
  f.beam(radial(a,len),radial(a+TAU/16,len),.011,.009,j%3?col:light,.86*glow)
 }
 const rays=bell?3:4
 for(let j=0;j<rays;j++){
  const a=j*TAU/rays+HALF
  const mid=radial(a,len)
  f.beam(radial(a,len*.749),radial(a,len*1.253),.019,.001,light,glow)
  f.beam(radial(a+.09,len),radial(a-.09,len),.016,.001,light,.89*glow)
  d.fire.add(mid.x,mid.y,mid.z,.216,.213,col,glow*.653)
 }
 for(let j=0;j<2;j++){
  let prev=top
  const speed=smooth(-.557,-.046,h)
  for(let k=1;k<=6;k++){
   const r=k*speed/6
   const tip=top.clone().lerp(seal,r),a=r*4.71+PI*j+13*h
   const w=sin(PI*r)*.174
   tip.x+=sz*sin(a)*w;tip.z-=sx*sin(a)*w;tip.y+=cos(a)*w
   f.beam(prev,tip,.013,.004,light,glow*.948)
   prev=tip
  }
 }
 d.fire.add(top.x,top.y,top.z,.481,.477,col,glow)
 d.fire.add(seal.x,seal.y,seal.z,.57,.57,col,.46*glow)
 d.fire.add(seal.x,seal.y,seal.z,.27,.063,light,.793*glow)
}


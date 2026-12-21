import {TAU,HALF,PI,sin,cos,rng} from './math.js'
import {southern,arcZ,northPiers,outer} from './seamap.js'
import {Pen} from './mesh.js'
import {animate,duo,ivory,marble,gold,patina,azure,light,cream,blue,arcade,pillar,spire,dome,disc,taper} from './seaboard.js'

function rocks(w,p,x,z,H,radius,j,slope=1){
 const earlier=p.count
 const start=p.n
 const r=rng(54718+j*934)
 const rings=[[-.41,1.352,0x384958],[-.039,1.142,0x7d7880],[.121,1.058,0xaba09d],[.16,.971,0x655d75],[.71,.861,0xa8928b],[.769,.821,0x786b70],[.93,.837,0xc8b590],[1,.72,0x6e9755],[1,.04,0x95b861]]
 p.rings(x,0,z,rings.map(([h,k,c])=>[h*H-1.11,radius*k,k*radius*slope,0,0,c]),0xffffff,50,35,4,2,0,([x,y,z],a,i)=>{
  const l=(.123*sin(a*5+j)+.073*cos(a*9+1.2)+.03*sin(22*a+j)+.019*cos(y*3+a*5))*(i===8?.14:1)
  return [x*(1+l)+.21*cos(y*.913),y+(.087*sin(a*5+.35*j)+.059*cos(a*3+j))*H*(i>=7?.31:1),z*(1+l)]
 })
 for(let i=0;i<16;i++){
  const a=i*TAU/16+j,k=r(.7,1.13),h=r(.275,.958)*H,b=r(.076,.182)*radius
  p.rings(x+radius*k*sin(a),-.97,z+radius*k*cos(a)*slope,[[0,1.5*b],[.15*h,1.18*b],[.934*h,.71*b],[h,.313*b]],r.pick([0x7e7984,0xd8b185,0x8e8992,0xbdada3]),50,9,2,1,0,([x,y,z])=>[x-sin(a)*y*.152,y+.18*sin(a*12+.73*y),z-cos(a)*y*.12])
 }
 // The quarrymen cut a continuous channel through both shelves before the viaduct went up.
 if(j===1||j===4||j===5)for(let i=start;i<p.n;i++){
  const k=i*3+2,f=j===1?-1:1,z=p.p[k],limit=38.63+f*(4.116+.154*cos(.887*p.p[k-2]))
  if((z-limit)*f<0)p.p[k]=limit+(z-limit)*.046
 }
 w.mirror?.wash.cut(p,earlier)
 // Salt-tolerant creepers hanging down from the rim and low sprays of wild thyme.
 const col=[0xd8e881,0xe7f28e,0x87d794,0xa2ed82]
 for(let i=0;i<35;i++){
  const a=i*TAU/35
  const k=(start+6*36+i)*3
  if(r()<.18)continue
  const s=r(.711,1.384)*Math.min(radius*.296,1.94),h=r(1.018,2.876)*s
  const u=p.p[k],v=p.p[k+1],q=p.p[k+2]
  p.at(u,v,q,a,()=>{
   const crop=r.pick(col)
   p.matrix(.024,.115,.211,r(-.574,-.338),r(-.16,.16),.041,1,()=>{
    p.card(.014,.063,.069,s*1.828,s*1.472,0,crop,i%3===0?96:11)
   })
   if(i%5!==1)p.matrix(-.131,-.283*h,.41,r(-.32,-.072),r(-.531,.327),-.097,1,()=>{
    p.card(0,0,0,s*1.743,h,0,i%4===0?0xffedb7:0xe4feb4,16)
   })
   for(let j=0;j<3;j++){
    p.card(r(-.461,.494)*s,r(.087,.37)*s,-s*.443,s,r(.811,1.423)*s,j*.732,ivory,j===1&&i%2?14:11)
   }
  })
 }
}
function lookout(p,x,y,z,s,blueTop=true){
 p.at(x,y,z,0,()=>{
  p.cyl(0,1,0,1.483,2.13,ivory,83,18,1.261,3,1)
  p.cyl(0,2.078,0,1.436,.262,gold,20,18)
  for(let i=0;i<7;i++){
   const a=TAU*i/7
   p.cyl(sin(a)*1.08,3.23,cos(a)*1.08,.121,2.184,marble,3,8)
  }
  p.cyl(0,3.13,0,.728,2.178,light,92,16,.701,4)
  if(blueTop)spire(p,0,4.226,0,1.44,3.665,false)
  else dome(p,0,4.226,0,1.405,1.531,false)
 },s)
}
// An observatory held between the crests of two breakwaters. Its armillary
// frame follows the sea wind. The inner gears turn at different tidal periods.
export function highwater(w){
 const X=-207,Z=21.42,Y=17.96,q=HALF-.072
 const p=w.tile(X,Z,'horizon')
 rocks(w,p,X,Z,5.693,12.31,1,.99)
 p.at(X,0,Z,q,()=>{
  p.cyl(0,2.146,0,9.664,4.815,marble,83,48,8.614,11,1.443)
  p.cyl(0,4.364,0,8.877,.986,cream,86,48,8.92,11,.25)
  p.cyl(0,4.857,0,9.403,.426,ivory,83,48,9.413,11,.175)
  for(let i=0;i<14;i++){
   const a=TAU*i/14,s=sin(a),c=cos(a)
   p.at(s*7.19,4.994,c*7.19,a,()=>{
    pillar(p,-1.639,0,-.17,2.883,.31,marble,false)
    arcade(p,0,2.808,0,1.425,1.52,.553,.341,13,false)
   })
   if(i%2===1)lookout(p,s*8.638,4.109,c*8.638,.955,i!==7)
  }
  p.cyl(0,6.76,0,5.909,4.625,0xffd9a7,92,40,5.12,22,2)
  p.cyl(0,9.386,0,7.735,.446,ivory,83,48,7.891,11,.214)
  p.cyl(0,9.643,0,7.809,.243,gold,20,48)
  for(let f of duo){
   p.at(f*7.641,4.851,-.642,0,()=>{
    p.cyl(0,4.105,0,1.875,8.37,marble,83,16,1.081,4,2)
    p.cyl(0,8.38,0,1.305,.476,gold,20,16)
    taper(p,0,8.586,0,1.827,12.617,1.996,ivory,83)
    taper(p,0,12.982,0,1.15,10.925,.913,gold,20)
    for(let j of duo){
     p.cyl(j*1.366,6.575,0,.361,10.905,marble,3,9,.177)
     spire(p,j*1.366,11.904,0,.547,3.407,false)
    }
   })
   for(let j=0;j<5;j++){
    const y=Y+.012+j*.922
    const c=j%2?gold:ivory,l=4.979-j*.636
    p.matrix(f*(8.153+.46*l),y,0,0,0,f*(.216+j*.08),1,()=>{
     p.rings(0,0,0,[[-.681,0],[0,.454],[.081,.411],[.52,.08],[.61,0]],c,j%2?20:3,9,1,1,0,([x,y,z])=>[x*l*1.866,y+.143*f*x*l,z*1.82])
    })
   }
  }
  p.hoop(0,Y,0,7.768,.539,marble,83,72)
  p.hoop(0,Y,.48,7.517,.156,gold,20,64)
  p.hoop(0,Y,.321,8.163,.114,gold,20,64)
  p.hoop(0,Y,0,8.889,.208,azure,20,72,PI+.58,-.29)
  for(let i=-1;i<=13;i++){
   const a=i*PI/12
   p.matrix(7.86*cos(a),Y+7.86*sin(a),0,0,0,a-HALF,1,()=>{
    p.box(0,.681,0,.386,1.5,.611,gold,20)
    p.sphere(0,1.081,0,.307,.409,.317,i%3===0?light:blue,21,9,5)
    if(i%3===0)taper(p,0,1.143,0,.562,i===6?4.767:2.037,.477,gold,20)
   })
  }
  disc(p,0,Y,-.21,4.331)
  p.hoop(0,Y,.06,4.576,.186,gold,20,44)
  p.hoop(0,Y,.01,4.898,.076,cream,21,44)
 })
 const face=new Pen()
 face.hoop(0,0,0,5.981,.236,gold,20,55)
 face.hoop(0,0,0,6.641,.173,blue,21,65)
 for(let i=0;i<24;i++){
  const a=i*TAU/24
  face.matrix(5.89*cos(a),5.89*sin(a),0,0,0,a-HALF,1,()=>{
   face.box(0,.391,0,.163,.924,.261,gold,20)
   if(i%3===0){
    face.matrix(0,.301,.069,0,0,.785,1,()=>face.box(0,0,0,.733,.733,.516,ivory,20))
    face.sphere(0,.362,.412,.191,.235,.132,light,21,9,6)
   }
  })
 }
 animate(w,face,X+.794,Y,Z,q,(m,t)=>{m.rotation.z=t*.053},1,'horizon',278)
 const needle=new Pen()
 for(let f of duo){
  needle.matrix(0,0,0,0,0,f<0?PI:0,1,()=>{
   taper(needle,0,.084,0,1.937,6.414,1.162,f<0?patina:light,20)
   taper(needle,0,1.227,.285,.857,4.525,.64,ivory,21)
  })
 }
 needle.hoop(0,0,.111,1.477,.278,gold,20,39)
 needle.sphere(0,0,.381,1.079,1.079,.586,0x86ebee,21)
 animate(w,needle,X+1.247,Y,Z,q,(m,t)=>{m.rotation.z=.55-.099*t},1,'horizon',278)
 causeway(w)
 islands(w)
 w.mirror?.wash.finish()
}
function causeway(w){
 const p=w.tile(-187,52,'horizon')
 const south=southern
 for(let [i,[x,z,h,R]] of south.entries()){
  rocks(w,p,x,z,h,R,i+4,.8)
  for(let j of duo){
   const b=1+.431*j
   lookout(p,x+R*.374*j,h-1,z-.17*R,b,j>0)
  }
 }
 for(let i=0;i<4;i++){
  const x=-206.54,z=arcZ[i],h=5.663+i*.361
  p.at(x,0,z,HALF,()=>{
   for(let f of duo){
    p.box(f*4.01,h*.5-1.483,0,.98,h+3.14,1.671,ivory,83,1,3)
    spire(p,f*4.01,h+3.81,0,.811,2.386,false)
   }
   arcade(p,0,h,0,3.608,3.06,1.547,.473,19,false)
   p.box(0,h+3.533,0,8.114,.657,1.968,ivory,83,2,.32)
   p.box(0,h+3.91,0,8.114,.221,2.155,gold,20)
  })
 }
 const t=w.tile(-231,-21,'horizon')
 rocks(w,t,-229,-16,7.292,14.3,6)
 lookout(t,-225,5.447,-15,1.644)
 lookout(t,-234,5.934,-21,1.302,false)
 for(let [j,[x,z]] of northPiers.entries()){
  t.at(x,0,z,HALF-.612,()=>{
   const h=5.78+.239*j
   t.cyl(-3.775,h*.5-1.29,0,.522,h+2.736,ivory,83,9)
   arcade(t,0,h,0,3.348,2.317,1.293,.483,19,false)
   t.box(0,h+2.914,0,7.622,.609,2.022,ivory,83)
  })
 }
}

// Far beyond the harbour the lantern tower, broken yards and sail-powered
// wells give each reach a silhouette a helmsman can recognise at a glance.
function whiteLight(p,x,y,z,s,pier=false){
 p.at(x,y,z,0,()=>{
  const reds=[ivory,0xf26340,marble,0xff7a4f,marble]
  const W=h=>2.162-.069*h
  for(let i=0;i<5;i++){
   const h=i*2.583
   p.cyl(0,h+1.292,0,W(h),2.584,reds[i],83,26,W(h+2.58),7,1)
   p.cyl(0,h,0,W(h)+.091,.171,marble,83,26)
   for(let j=0;j<4;j++){
    const a=j*HALF+.739
    p.at(W(h+.92)*sin(a),h+.929,W(h+.92)*cos(a),a,()=>{
     p.box(0,.131,0,.38,1.011,.121,patina,22)
     p.box(0,.135,.066,.292,.927,.026,ivory,92)
     p.box(0,-.39,0,.461,.065,.227,marble,3)
    })
   }
  }
  p.cyl(0,13.03,0,1.46,.388,ivory,83,25,1.899)
  p.cyl(0,13.34,0,2.035,.284,gold,20,25)
  p.cyl(0,14.82,0,1.413,2.719,0xffecad,92,22,1.37,6,1)
  for(let j=0;j<12;j++){
   const a=j*TAU/12
   p.cyl(1.424*sin(a),14.822,1.424*cos(a),.081,2.731,patina,20,8)
   p.cyl(1.953*sin(a),13.955,1.953*cos(a),.063,1.074,marble,3,6)
  }
  p.matrix(0,14.421,0,HALF,0,0,1,()=>p.hoop(0,0,0,1.94,.086,ivory,3,33))
  p.cyl(0,16.063,0,1.68,.124,patina,20,23)
  dome(p,0,16.274,0,1.765,2.396,pier)
 },s)
}
function windwheel(w,p,x,y,z,yaw){
 p.at(x,y,z,yaw,()=>{
  p.cyl(0,4,0,2.84,9.262,ivory,83,24,1.577,6,3)
  p.cyl(0,5.194,0,2.391,.634,ivory,86,24,2.254,9,.72)
  p.cyl(0,5.52,0,2.431,.211,gold,20,24)
  p.cyl(0,7.821,0,2.026,.927,patina,1,24)
  spire(p,0,8.247,0,2.184,5.681)
  p.rod([0,6.657,1.276],[0,6.657,3.556],.206,gold,20,13)
 })
 const q=new Pen()
 for(let j=0;j<5;j++){
  q.matrix(0,0,0,0,0,TAU*j/5,1,()=>{
   q.box(0,3.334,0,.207,6.841,.241,0x955037,1)
   q.box(1.355,4.182,0,.097,5.179,.113,0x793518,1)
   q.grid(8,15,(s,t)=>q.v(s*1.341,1.74+t*4.813,.34*sin(s*PI)+s*(.42*t-.33),s,t,j%2?87:89,ivory))
   for(let k=0;k<6;k++)q.box(.637,1.68+k*.995,.013,.0+1.58,.098,.127,gold,20)
  })
 }
 disc(q,0,0,.34,.965)
 animate(w,q,x+3.211*sin(yaw),y+6.657,z+3.211*cos(yaw),yaw,(m,t)=>{m.rotation.z=.651*t},1,'horizon',239)
}
function islands(w){
 for(let [i,[x,z,h,r]] of outer.entries()){
  const p=w.tile(x,z,'horizon'),y=h-1.22
  rocks(w,p,x,z,h,r,31+i,.91)
  const rand=rng(i*435+926)
  if(i===3||i===8)whiteLight(p,x,y,z,i===3?1.57:.83,true)
  else if(i===1||i===5)windwheel(w,p,x,y,z,i===1?1.964:-.418)
  else if(i===9||i===10){
   // The bows have long since rotted away. Only the masts and the yards are left.
   p.matrix(x,y,z,.23,i*.751,i===9?-.361:.67,1,()=>{
    p.cyl(0,4.76,0,.293,10.36,0xd3824c,1,12,.151)
    p.box(.259,7.696,0,6.682,.227,.219,0xad653b,1)
    p.grid(26,10,(s,t)=>p.v((s-.5)*5.762,7.627-(1-t)*(1.948+.89*sin(s*18)+.841*cos(s*97)),.491*sin(t*3.14)+.126*sin(s*25),s,t,89,0xffe6be))
    p.rod([0,10,0],[3.203,7.764,0],.045,cream,23,6)
    p.rod([0,10,0],[-2.914,7.764,0],.045,cream,23,6)
   })
  }
  else if(i===11||i===13){
   p.at(x,y,z,i===11?1.337:-.917,()=>{
    for(let f of duo)pillar(p,f*2.199,0,0,5.133,.458,ivory)
    arcade(p,0,4.963,0,1.786,1.968,.916,.682)
    disc(p,0,7.818,.446,1.031)
    p.hoop(0,7.818,0,1.363,.089,gold,20,27)
   })
  }
  else lookout(p,x,y,z,i===4||i===6?3.161:1.332,i!==7)
  const small=r<6
  if(!small)for(let j=0;j<4;j++){
   let a=j*HALF+.74,l=rand(.32,.511)*r,s=rand(.548,1.087)
   lookout(p,x+sin(a)*l,y-.369,z+cos(a)*l,s,j%3>0)
  }
  for(let j=0;j<(small?5:17);j++){
   let a=j*2.3999,l=rand(.44,.656)*r,s=rand(.468,1.172)*(small?.617:1)
   p.at(x+sin(a)*l,y-.601,z+cos(a)*l,a,()=>{
    const bright=j%4>0
    p.cyl(0,1.461,0,.203,3.627,0xaa774c,8,9,.082)
    p.rings(0,1,0,[[0,.04],[.51,.657],[1.713,.678],[2.953,.537],[4.121,.223],[4.74,.006]],bright?0x5ca370:0xe5a333,5,11,2,3)
    p.card(0,1.081,.371,2.097,2.41,.113,ivory,bright?97:96)
   },s)
  }
 }
}


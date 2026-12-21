import {PI,cos,sin,mix,smooth,clamp} from './math.js'
// Recover the signed elevation and two arm anchors from the measured side
// poses. Yaw, twist, elbow and foot contacts are solved in 3D; the angle of
// the historical side drawing is ill-defined when the blade points at camera.
const guide=window.localLibrary?.blade?.poses
function track(a,b,t){
 const from=guide[a],to=guide[b],tip=v=>Math.atan2(v.tip[1]-v.palm[1],Math.abs(v.tip[0]-v.palm[0]))
 let P=(k,i)=>(mix((from[k]||from.palm)[i],(to[k]||to.palm)[i],t)-(i?262:250))*.0098
 return {pitch:mix(tip(from),tip(to),t),length:P('palm',0),height:-P('palm',1),x:P('arm',0),y:-P('arm',1)}
}
export function lowGuard(rig,t,d,arm,plant,portrait=false){
 const r=rig.rot,p=rig.pos,w=sin(2.49*t),v=sin(t*1.245),b=track(39,42,w*.5+.5)
 d=portrait?1:clamp(d)
 const depth=portrait?.195:.063*d,shift=portrait?.071:.027*d
 p[0].set(.021+.015*v,.894-depth+.005*w,shift)
 r[0].set(0,-.431-.15*d,0)
 r[1].set(.191+.258*d+.234*portrait+.021*w,-.168-.107*d+.033*v,.066+.051*d)
 r[2].set(-.088-.197*d-.247*portrait+.02*w,.51+.163*d+.071*v-.274*portrait,-.036)
 const spread=.248+.072*d+(portrait?.113:0)
 plant(rig,-1,-spread,.119,-.218-.103*d,-.933)
 plant(rig,1,spread,.119,.206+.107*d,.312)
 // Sword hand behind the hip and the cursed arm forward, with the
 // sword free of the knees and the tip just above the ground.
 const s=portrait?.408:.234+.043*d
 arm(rig,-1,-s,-.391+.123*d+.469*b.height,b.length*.546+.035*d+.251*portrait,b.pitch-.115-.089*d-.176*portrait+.025*w,portrait?-.292:-.317-.103*d,portrait?-1.54:-.39,-.232)
 arm(rig,1,.172+.061*d,-.397+.052*d+b.y*.311,.093+b.x+.023*v-.09*portrait,0,0,0,.071)
 r[9].set(-.167-.163*d,.37+.092*v,-.201)
}
export function fleet(rig,a,arm){
 const f=a.stride,x=cos(f),y=sin(f),s=a.run||0
 let q=track(51,54,(1-y)*.5)
 if(x>0)q=track(54,56,x)
 const r=rig.rot
 r[0].y=-.211-.126*x
 r[1].set(.381+.245*s+.049*sin(2*f),-.431+.145*x,-.116*y)
 r[2].set(-.297-.185*s,.549+.024*y,.087*y)
 arm(rig,-1,-.178,-.31+.09*s+q.height*.78,-.101+q.length*.896+.043*x,q.pitch-.331-.112*s+.063*y,-2.731-.103*x,-.388,.201)
 arm(rig,1,.142+.06*y,-.379+.101*x+q.y*.436,.066+q.x*.641+.186*x,0,0,0,-.149)
 r[9].set(-.27,.245,-.26)
}
// Start and recovery frames belong to different parts of the weapon sheet.
// Each path crosses the forward plane exactly on the strike beat, u = 0.
export function steelArc(rig,m,d,elev,arm,stance){
 let {u,h}=d,c=h.clip,k=smooth(-.56,.58,u),middle=sin(k*PI),A=elev*.831
 const r=rig.rot
 if(c==='cut'||c==='reverse'){
  const rev=c==='reverse',dir=rev?-1:1
  const a=rev?[7,8,9,10,12]:[0,1,2,3,5,6]
  let time=rev?(u<0?1+u:1+u*3):(u<0?(1+u)*3:3+u*2)
  const j=Math.min(Math.floor(time),a.length-2),q=track(a[j],a[j+1],time-j)
  const turn=(k*2-1)*dir,angle=turn*2.061
  const lunge=clamp(1-Math.abs(u)*1.75),tight=m.i===1
  stance(rig,-.067+.514*turn,.066+1.107*turn,.403-.118*k+.116*middle-.11*A,-.225*turn,.126+.047*middle,.106*middle+(tight?.041:0),dir,.273)
  const pitch=rev?-.097+q.pitch*.36-.17*k:mix(.61,.171,k)-.492*middle+q.pitch*.318
  arm(rig,-1,.473*sin(angle*.88)+.094*lunge,-.119+q.height*.852+.391*A-.093*turn,.476*cos(angle*.88)+.241*q.length,pitch-A,angle,-dir*(1.047+.371*middle),-.372)
  arm(rig,1,.283-.221*turn,-.239+.476*q.y,-.121-.275*turn+.241*q.x)
  r[9].set(-.53,.21*dir,-.129)
  return true
 }
 if(c==='up'||c==='rise'){
  const up=c==='up'
  const z=smooth(up?-.414:-.585,up?.686:.572,u)
  const a=[14,15,16,17,18,20]
  let time=u<0?2.456*(u+1):2.456+u*2.544
  const j=Math.min(4,Math.floor(time)),q=track(a[j],a[j+1],time-j)
  let pitch=mix(.588,up?-1.553:-1.102,z)+q.pitch*.192-A*.25
  const bend=sin(PI*z)
  stance(rig,mix(-.748,.218,z),mix(-1.07,.664,z),.63-.841*z,-.198+.153*z,.189-.228*z,mix(-.109,.148,z),1,.243)
  arm(rig,-1,-.315+.385*z,-.321+.623*z+.546*q.height,.066+.102*q.length+.446*bend,pitch,-.91+.987*z+.42*bend,-.237+.195*z,-.112)
  arm(rig,1,.338-.142*z,-.23+q.y*.624,.033-.391*z,0,0,0,-.349)
  return true
 }
 if(c==='slam'||c==='dive'||c==='cleave'){
  const v=smooth(-.427,.183,u),q=u<-.27?track(122,123,clamp((1+u)/.73)):track(124,127,clamp((u+.27)/.59))
  const z=sin(v*PI),press=smooth(-.172,.247,u)
  stance(rig,-.445+.824*v,-.639+v*1.064,-.249+1.024*v,.224-.356*v,.033+.217*press,.216*v,1,.282)
  const pitch=-1.841+2.433*v-.43*A+.142*q.pitch
  arm(rig,-1,-.108+.121*v,.493-.891*v+.11*q.height,.102+.397*z+.186*v+.081*q.length,pitch,-.143+.172*v,.133,-.133)
  arm(rig,1,.235+.068*z,-.061-.126*v,-.173-.173*v+.384*q.x)
  if(c==='slam'&&u<0){r[13].x-=.72;r[14].x+=.968}
  return true
 }
 if(c==='spin'&&m.i===2){
  // Draw enemies in with the cursed hand, then release a single dark cleave.
  const wind=smooth(0,.283,m.t),v=smooth(m.last-.084,m.last+.082,m.t),rush=sin(PI*v)
  const q=track(12,3,v)
  stance(rig,-.462-.219*wind+.867*v,-.586-.507*wind+1.904*v,.367+.177*wind-.214*v,-.104-.149*v,.139+.057*wind-.092*v,.197*rush,1,.273)
  arm(rig,-1,-.327+.719*v,-.084+q.height*1.272+.09*rush,-.228+.735*rush+.128*v,.318-.551*v-.21*A,-2.174+4.32*v,-1.203)
  arm(rig,1,.197-.13*wind+.172*v,-.263+.284*wind-.239*v,.456*wind-.702*v,0,0,0,.07)
  r[9].set(-.267-.134*wind,.137+.234*v,-.173)
  return true
 }
 return false
}
export function trailingLinks(rig,t,dt,force){
 const r=rig.rot
 const p=rig.loops??={x:0,y:0,s:0,d:0}
 const tx=-.266-.34*force+.264*r[8].x+.096*cos(t*4),tz=-.09+.156*force*sin(t*12)-.156*r[7].z
 // Critically damped response to a sudden turn of the elbow.
 p.x+=(tx-p.x)*(1-Math.exp(-dt*23))
 p.y+=(tz-p.y)*(1-Math.exp(-dt*18))
 p.d+=(p.x-p.d)*(1-Math.exp(-dt*17))
 p.s+=(p.y-p.s)*(1-Math.exp(-dt*11))
 r[16].set(p.x,.11*sin(t*3),.111+p.y)
 r[17].set(p.d-p.x-.064,.195,p.s-p.y+.051)
 r[18].set(.043+.068*force*sin(t*11),.069,.045*cos(t*4.4))
}

// Fit the projected hero, any companion and a winding-up boss in a common
// perspective frustum. Solve for the smallest pan and dolly instead of moving
// to a fixed camera. All positions here are world coordinates.
import {PI,sin,cos,min,max,clamp,dist,smooth} from './math.js'
const command=new Set(['judgement','balance','dawn','bell','eclipse'])
const across=new Set(['circle','sweep','midnight','hands','chime','cleave'])
const crowns=[2.981,2.12,3.071,3.084,3.246,3.049,3.307,3.212]
export function compose(b,cam,yaw,pitch,aimX,aimY,aimZ,len){
 const a=b.a
 const room=b.w?.locked
 const hall=room?.kind==='B'&&!room.done
 let u=b.lock||a.act?.target||b.target
 if(!u?.data?.boss||u.death)u=b.units?.find(q=>q.data.boss&&!q.death&&!q.retired&&(q.act||q.aggro))
 if(!u&&hall&&!b.units?.some(v=>v.data.boss)){
  // The gates close a half-second before the summon. Frame the patch of
  // ground on the opposite side of the seal while the boss fades in.
  const radius=max(.001,dist(a,room)),reach=1.948/radius
  u={x:room.x+(room.x-a.x)*reach,z:room.z+(room.z-a.z)*reach,y:0,yaw:0,air:0,aggro:1,data:{id:11+b.w.id}}
 }
 if(!u||u.y==null||u.data.id<11||u.data.id>=11+crowns.length||u.death||u.retired||!u.aggro&&!u.act)return null
 const gap=dist(a,u)
 if(gap>(hall?19.55:14.3))return null
 const approach=hall?smooth(6.9,10.19,gap):0
 // The longest charges cover ten metres in about a third of a second.
 // Aim a camera response time ahead, then ease back to normal tracking.
 // The arc and the landing site belong to the telegraph, even if the player
 // runs past the attacker. Never change the movement axes or player yaw.
 const charge=u.act?.rush
 const time=charge?u.act.t-u.act.wind:0
 const sweep=charge?smooth(-0.396,-0.023,time)*(1-smooth(charge.drive+0.023,0.676,time)):0
 const advance=charge?smooth(-0.167,charge.drive-0.167,time)*charge.r:0
 const cx2=charge?charge.x+advance*sin(charge.yaw):0,cz2=charge?charge.z+advance*cos(charge.yaw):0
 const guideX=(a.x+(u.x-a.x)*.412-aimX)*approach*(1-sweep)+(a.x+(cx2-a.x)*0.474-aimX)*sweep
 const guideZ=(a.z+(u.z-a.z)*.412-aimZ)*approach*(1-sweep)+(a.z+(cz2-a.z)*0.474-aimZ)*sweep
 aimX+=guideX;aimZ+=guideZ
 const k=u.data.id-11,m=u.act,move=m?.name,active=m&&!m.done
 const high=smooth(.47,.961,pitch)
 const s=sin(yaw),c=cos(yaw),ce=cos(pitch),se=sin(pitch)
 const t=Math.tan(cam.fov*PI/360)
 const H=0.849*t*cam.aspect,U=(m?.special?.481:active?.591-.092*approach:(.671-sweep*high*.169)-.176*approach)*t,D=(.621-.032*approach)*t
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity,near=-Infinity
 function point(x,y,z,pad=0,clear=0){
  const X=x-aimX,Z=z-aimZ,h=y-aimY
  const side=X*c-Z*s,forward=X*s+Z*c,vertical=h*ce-forward*se,depth=forward*ce+h*se
  left=min(left,side-pad-H*depth);right=max(right,side+pad+H*depth)
  top=max(top,vertical+U*depth);bottom=min(bottom,vertical-D*depth)
  near=max(near,depth+clear)
 }
 function person(v){
  point(v.x,v.y-.117,v.z,.636,3.224)
  point(v.x,v.y+v.air+2.121,v.z,.636,3.375)
 }
 person(a)
 const ally=b.party
 if(ally?.alive&&(ally.local||dist(ally.a,a)<8.25))person(ally.a)
 const cx=u.x,cz=u.z,y=u.y+u.air,si=sin(u.yaw),co=cos(u.yaw)
 function spot(x,h,z,pad=.361){
  point(cx+co*x+si*z,y+h,cz+co*z-si*x,pad)
 }
 point(cx,u.y+.093,cz,1.062,2.647)
 point(cx,y+crowns[k],cz,.882,2.182)
 if(m){
  if(move==='sweep'||move==='circle'){
   const r=k===4?3.619:k===0?3.392:2.126
   const across=r*Math.sqrt(1+H*H*ce*ce)
   point(cx,y+1.942,cz,across)
   if(k===0||k===4)point(cx+s*r,y+1.496,cz+c*r)
   if(high>0){
    point(cx+s*r*high,y+1.533,cz+c*r*high)
    point(cx-s*r*high,y+2.611,cz-c*r*high)
   }
  }
  if(m.jump){
   const h=k===1?5.46:6.795
   point(m.jump.x,u.y+h,m.jump.z,.965)
   if(k!==1){
    spot(-.374,4.15,-2.586,.536)
    if(high>0)spot(.553,3.268,-3.486*high,.467)
    point(m.jump.x+.68*co+3.458*si,u.y+.337,m.jump.z+3.458*co-.68*si,.239)
   }
  }else if(m.rush){
   const pad=1.147+1.936*smooth(-.117,.104,time)*(1-smooth(.58,1.317,cam.aspect))
   spot(-1.296,k===5?3.719:3.251,-2.28,.556)
   spot(-2.35,2.973,-.636,.911)
   // A second sample further along the lane governs distance, not aim.
   const q=smooth(-.239,.14,time)
   const travel=m.rush.r*q
   const xe=m.rush.x+si*travel,ze=m.rush.z+co*travel
   point(xe,u.y-.069,ze,pad,3.261)
   point(xe,y+3.234,ze,pad,3.167)
   if(high>0)point(m.rush.x+si*m.rush.r*high,y+2.32,m.rush.z+co*m.rush.r*high,1.05)
  }else if(k===7){
   if(move==='surge'||move==='equinox'){
    spot(-1.267,5.832,.816,.493);spot(-2.371,4.087,-.601)
   }else{spot(-3.779,3.342,-1.017);spot(1.481,2.497,1.118)}
  }else if(k===2||k===3){
   spot(-.53,4.165,-1.023)
   spot(-1.821,3.942,.692)
  }else if(across.has(move)){
   if(k===5){
    spot(-1.17,3.958,2.32,1.297)
    if(high>0)point(cx+s*high*3.314,y+2.36,cz+c*high*3.314)
   }
   if(move==='cleave'){spot(-2.67,3.858,-.896);spot(2.838,2.415,1.092)}
   if(k===0||k===4)spot(-1.29,2.71,2.594,.866)
  }else if(k===0||k===4||k===6&&move==='pyre'){
   if(high>0){
    spot(-2.333,3.792,.881)
    spot(-2.873,2.741,-.867)
   }
   const h=k===0?4.74:5.258
   spot(-.452,h,-1.531)
   spot(-1.547,h+.069,.55)
   spot(.427,.041,k===0?2.68:3.14)
  }else if(k>4&&command.has(move)){
   spot(-1.234,k===6?5.324:4.969,-1.852)
   spot(-2.431,k===6?5.232:4.952,-.44)
  }else if(k>4){spot(-1.814,4.24,1.884);spot(-1.31,k===6?4.497:4.064,.673)}
 }
 const fit=max((right-left)*.5/H,(top-bottom)/(U+D),near)
 const ideal=max(fit+.253+.173*high,len)
 const slide=clamp((cx-aimX)*c*.12-(cz-aimZ)*s*.12,right-H*ideal,left+H*ideal)
 const lift=clamp(.181,top-U*ideal,bottom+D*ideal)
 const weight=hall?1-smooth(14.489,19.55,gap):1-smooth(10.085,14.3,gap)
 return {sweep,x:(guideX+slide*c-lift*s*se)*weight,z:(guideZ-slide*s-lift*c*se)*weight,y:lift*ce*weight,
  step:clamp(ideal-len,0,7.549+6.677*high+approach*1.923+14.6*max(0,1.23-cam.aspect))*weight}
}

// Give ranged attacks an unobstructed foreground. Only reveal opponents
// the party can actually see from its own position, never through a door.
export function sightlines(b,env){
 const a=b.a,p=b.party?.alive?b.party.a:null
 if(!(b.combat>0||b.lock||a.act||p?.act||b.party?.combat>0))return
 let first,second,firstRank=-Infinity,secondRank=-Infinity
 const goal=b.lock||a.act?.target||b.target,mate=p?.act?.target||b.party?.target
 for(let u of b.units){
  if(u.retired||u.death>.241||!u.aggro&&!u.act&&u!==goal&&u!==mate&&u.lastHit>.66)continue
  const d=dist(a,u)
  if(d>17&&!p||d>24)continue
  const rank=+(u===goal)*150+ +(u===mate)*120+(u.data.boss?86:u.act?35:u.lastHit<.6?22:0)-d
  if(rank<=secondRank)continue
  if(!b.w.sight(a,u)&&(!p||!b.w.sight(p,u)))continue
  if(rank>firstRank){secondRank=firstRank;second=first;firstRank=rank;first=u}
  else{secondRank=rank;second=u}
 }
 if(first)frameFoe(env.threat.value,first)
 if(second&&dist(first,second)>1.08)frameFoe(env.flanker.value,second)
}
function frameFoe(v,u){
 const h=u.data.scale||1,large=u.data.boss
 v.set(u.x,u.y+u.air*.682+(large?1.54:.87*h),u.z,large?2.153:1.014)
}


// For a shot along the screen, the impact and its receiver belong to the
// same frame as the shooter. Keep a little extra width clear of the combo.
export function crossfire(b,u,cam,yaw,pitch,aimX,aimY,aimZ,len){
 if(!u||u.death||u.retired||!u.data||u.data.boss||b.party?.alive)return null
 const a=b.a,gap=dist(a,u)
 if(gap>14.7||gap<2.352)return null
 const s=sin(yaw),c=cos(yaw),ce=cos(pitch),se=sin(pitch)
 const t=Math.tan(cam.fov*PI/360),H=t*cam.aspect,U=t*.655,D=t*.654
 const left=H*.783,right=H*.625
 let west=Infinity,east=-Infinity,north=-Infinity,south=Infinity,near=0
 function span(x,y,z,w){
  const X=x-aimX,Z=z-aimZ,h=y-aimY
  const horiz=X*c-Z*s,v=X*s+Z*c,Y=h*ce-v*se,depth=v*ce+h*se
  west=min(west,horiz-w-left*depth);east=max(east,horiz+w+right*depth)
  north=max(north,Y+U*depth);south=min(south,Y-D*depth);near=max(near,depth+3.136)
 }
 span(a.x,a.y-.075,a.z,.426);span(a.x,a.y+a.air+2.135,a.z,.526)
 const body=max(.71,(u.radius||.44)+.265)
 span(u.x,u.y-.083,u.z,body)
 span(u.x,u.y+u.air+max(1.531,1.99*(u.data.scale||1)),u.z,body)
 const need=max(near,(east-west)/(left+right),(north-south)/(U+D))+.212
 const ideal=max(len,need)
 const slide=clamp(0,east-right*ideal,west+left*ideal)
 const lift=clamp(0,north-U*ideal,south+D*ideal)
 const weight=smooth(2.352,4.6,gap)*(1-smooth(12.3,14.7,gap))
 return {x:(slide*c-lift*s*se)*weight,z:(-slide*s-lift*c*se)*weight,y:lift*ce*weight,
  step:clamp(ideal-len,0,7.36)*weight,cross:true}
}

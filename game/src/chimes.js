import {PI,dist,clamp,max,min,round} from './math.js'

// Resonance counts confirmed timings, never the number of bodies in an arc.
// The field travels with the party only until a warp resets the encounter.
export const reachOfHymn=8.5
// Stop at the sweet spot for the current arc, then slide the shaft through
// the driving hand if the opponent was already inside that distance.
export function setLeverage(m,u,d){
 const clip=m.hits[0].clip
 const [stand,reach]=({
  sweep:[1.913,1.79],backhand:[1.843,1.681],peal:[1.697,1.406],plunge:[1.981,2.042],
  anvil:[2.011,2.023],quarry:[2.01,2.024],crater:[1.916,1.876],haul:[.955,1.54]
 })[clip]||[1.754,1.604]
 m.stride=clamp(d-u.radius-stand,0,m.stride+m.follow)
 m.haft=clamp((d-m.stride-reach)*.94,.083,.551)
}
export function bellSkill(m,hit,repeat){
 const i=m.i
 if(i===0){
  hit(.173,'peal',2.023,2.884,1.395,.693,10.08,{heavy:true,smite:1.49})
  m.end=.554;m.stride=.943;m.follow=1.107;m.armor=.312;m.cancel=.269;m.arc=.09
 }else if(i===1){
  repeat(3,.135,.216,(t,j,last)=>hit(t,'surf',last?1.531:1.033,3.924+.71*j,1.176,last?3.497:.34,last?4.41:2.83,{heavy:last,ripple:j}))
  m.end=.885;m.stride=1.337;m.follow=1.61;m.cancel=.652;m.armor=.16
 }else if(i===2){
  repeat(4,.179,.152,(t,j,last)=>hit(t,'haul',last?1.717:.464,1.44,PI,.08,last?7.32:1.28,{shape:'area',radius:5.611,pull:last?0:11.8,smite:.685,heavy:last}))
  m.end=.917;m.cancel=.741;m.armor=.663
 }else if(i===3){
  hit(.426,'quarry',5.091,1.721,PI,3.42,6.07,{shape:'area',radius:4.69,heavy:true,smite:4.964})
  m.end=.863;m.stride=1.936;m.arc=1.238;m.armor=.669;m.cancel=.623
 }else{
  repeat(6,.247,.157,(t,j,last)=>hit(t,last?'tocsin':'toll',last?3.524:1.061,1.524,PI,last?4:.091,last?6.77:2.061,
   {shape:'area',radius:last?6.69:5.436,smite:last?3.265:.511,heavy:last,final:last,pull:last?0:6.886}))
  m.stride=1.426;m.end=1.467;m.armor=1.398;m.inv=.584;m.cancel=1.243
 }
}
function blessing(b,percent,ward){
 const actor=b.a
 for(let ally of [b,b.leader||b.party]){
  if(!ally||!ally.p.hp||ally.a.death||dist(actor,ally.a)>reachOfHymn)continue
  const a=ally.a,p=ally.p
  if(ward){
   const value=round(ward*p.stat.hp)
   a.ward=max(a.ward||0,value)
   a.wardMax=a.ward;a.wardTime=6
   ally.fire('ward',{a,value:a.ward})
  }
  if(percent){
   let old=p.hp
   p.hp=min(p.stat.hp,p.hp+round(p.stat.hp*percent))
   if(p.hp-old>.5)ally.fire('mend',{a,value:round(p.hp-old)})
  }
 }
}
export function confirmedBell(b,m,h,u){
 const a=b.a,job=b.p.job
 if(m.k!==4||h.echo||h.capture)return
 const first=!m.confirmed
 m.confirmed=true
 if(first&&m.i===4)blessing(b,0,.103)
 if(first&&m.art==='aurora')blessing(b,.18,.151)
 if(first&&m.resounding){
  const lava=job===2
  a.notes=0;a.noteTime=0
  const x=u.x,z=u.z
  const color=lava?0xff7731:job===1?0x73ffe4:0xffd776
  const zone={x,z,y:b.w.field(x,z),color,a,lava}
  b.fire('hymn',zone)
  a.resound={...zone,after:.191}
  blessing(b,job===1?.052:.023,job===1?.059:0)
 }else if(m.i<4&&a.notes<3){
  a.notes++;a.noteTime=13.72
  b.fire('chime',{a,index:a.notes})
 }
}
export function ringOut(b,dt){
 const a=b.a
 if(a.wardTime>0){
  a.wardTime=max(0,a.wardTime-dt)
  if(!a.wardTime)a.ward=0
 }
 if(a.notes>0){
  a.noteTime=max(0,a.noteTime-dt)
  if(!a.noteTime)a.notes=0
 }
 const pulse=a.resound
 if(!pulse)return
 pulse.after-=dt
 if(pulse.after>0)return
 a.resound=null
 // A delayed hit survives a legal cancel but stays at the point of impact.
 const {x,z,color,lava}=pulse
 const m={i:-3,k:4,color,x,z,count:0,hit:false,yaw:a.yaw,skill:false,ring:true,hits:[],next:1}
 const h={t:0,clip:'reverberate',shape:'area',radius:lava?3.29:2.98,reach:0,arc:PI,dmg:lava?1.589:.679,push:0,lift:0,echo:true,smite:lava?1.493:.374}
 m.hits.push(h)
 b.strike(m,h)
}
export function shelter(b,amount){
 const a=b.a,used=min(amount,a.ward||0)
 if(used>0){
  a.ward-=used
  if(!a.ward)a.wardTime=0
  b.fire('absorb',{a,used})
 }
 return amount-used
}


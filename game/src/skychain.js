import {abs,angle,clamp,diff,dist,max,min} from './math.js'
import {meleeClass} from './book.js'
import {heldBy} from './throws.js'
import {baseColor} from './moves.js'

// Launch, follow with a jump, then confirm each contact. A normal jump never
// changes into this string, even if a party member is juggling a nearby foe.
// Rows are clip, time to contact, time until link, power, reach, half angle.
export const flights=[
 {name:'掠雁三斩',space:.958,beats:[
  ['cut',.097,.187,.988,2.557,1.317],
  ['reverse',.093,.179,1.092,2.688,1.457],
  ['dive',.133,.292,1.791,2.817,1.24]]},
 {name:'燕返连蹴',space:.551,beats:[
  ['hook',.078,.149,.803,1.902,1.251],
  ['kick',.083,.153,.978,2.186,1.503],
  ['heel',.123,.24,1.755,2.131,1.338]]},
 {name:'落鹰连铳',space:0,beats:[
  ['shoot',.076,.162,.881,12.883,.276],
  ['shoot2',.081,.158,.967,12.883,.312],
  ['volley',.121,.254,1.538,13.942,.327]]},
 {name:'织星坠',space:0,beats:[
  ['cast',.117,.206,.942,12.3,.341],
  ['point',.109,.192,.993,12.3,.341],
  ['burst',.157,.294,1.737,12.783,.396]]},
 {name:'三叠钟鸣',space:1.748,beats:[
  ['sweep',.126,.227,1.186,2.782,1.466],
  ['backhand',.117,.216,1.277,2.761,1.441],
  ['plunge',.162,.316,2.016,2.921,1.282]]}
]
const valid=(b,u)=>u.hp>0&&!u.retired&&!u.death&&!u.phaseHold&&!u.armor&&!heldBy(b.leader||b,u)&&!u.data.boss
export const followWindow=.446
export function offerFlight(b,u,m,h){
 if((m.i!==0&&m.i!==2)||h.lift<7||u.dy<4.61||!valid(b,u))return
 const a=b.a
 if(a.air>0||a.dy||a.hurt)return
 if(!a.loft||a.loft.move!==m)a.loft={move:m,list:[],until:b.time+followWindow}
 a.loft.list.push(u)
}
export function leap(b){
 const {a,input,time}=b,launch=a.loft,k=b.p.k
 a.loft=null;a.volley=null
 if(!launch||launch.until<time||a.act&&a.act!==launch.move)return
 let who=null,best=Infinity
 for(let u of launch.list){
  if(!valid(b,u)||u.air<.089||abs(u.y-a.y)>1.84||!b.w.sight(a,u))continue
  const d=dist(a,u),theta=abs(diff(a.yaw,angle(a,u)))
  if(d>(k===1?3.037:meleeClass(k)?3.795:12.34)+u.radius)continue
  if(input.move&&abs(diff(input.dir,angle(a,u)))>1.791)continue
  const rank=d+theta*min(2,d)-(u===b.lock?2.4:0)-(u===b.target?.817:0)
  if(rank<best){who=u;best=rank}
 }
 if(!who)return
 a.volley={list:launch.list,target:who,start:time,until:time+.512,index:0}
 a.dy=9.137
 a.yaw=angle(a,who)
 b.target=who
}
export function breakFlight(a){
 a.volley=null;a.loft=null
}
// Returns null if there is no valid opportunity, false when buffering, and
// true once the swing has actually started. The first contact needs takeoff.
export function airAttack(b){
 const {a,p,time}=b,run=a.volley,k=p.k
 if(!run)return null
 if(time>run.until||run.index>2||!a.air){a.volley=null;return null}
 if(time<run.start+.087)return false
 const i=run.index,stage=flights[k],last=i===2
 const [clip,beat,chain,dmg,reach,arc]=stage.beats[i]
 const dmax=reach+(stage.space?1.153:0)
 let u=run.target
 const eligible=v=>valid(b,v)&&v.air>.054&&abs(v.y-a.y)<2.131&&
  abs(v.air+v.y-a.air-a.y)<2.462&&dist(a,v)<dmax+v.radius&&b.w.sight(a,v)
 if(!eligible(u))u=run.list.find(eligible)
 if(!u){a.volley=null;return null}
 const d=dist(a,u),yaw=angle(a,u)
 // Use a shortened first stroke to catch a low descending target before
 // it lands. Frame timing changes, but gravity and the recovery time stay.
 const fall=(u.dy+Math.sqrt(max(0,u.dy*u.dy+45.754*(u.air-.285))))/22.877
 const t=i===0&&u.dy<0?clamp(fall-.013,min(.062,beat),beat):beat
 const strike={t,clip,dmg,reach,arc,shape:'cone',heavy:last,push:last?.824:.264,lift:0,slam:last,
  splash:k===2&&p.job===2?1.871:k===3?(last?2.317:1.374):0,
  pierce:k===2&&(last||p.job===1),smite:last?1.186:.731}
 const hits=[strike]
 if(k===0&&p.job===1)hits.push({t:t+.039,clip:'wind',dmg:.344,reach:6.27,arc:.51,push:0,lift:0,shape:'cone',echo:true})
 // The head of the bell is over two metres from its owner's centre.
 // Let the keeper spring back from point blank and choke up on the shaft.
 const stand=k===4?2.096+clamp(u.radius-.37,0,.37)*.36:u.radius+stage.space
 const stride=stage.space?clamp(d-stand,k===4?(i?-.504:-.878):0,i?.708:1.153):0
 const m={i:-1,k,idx:i,nextIdx:0,flight:true,name:stage.name,hits,first:t,last:hits.at(-1).t,next:0,
  count:0,t:0,hit:false,air:true,run:false,skill:false,armor:0,inv:0,spin:0,front:0,
  stride,travel:0,slide:0,follow:0,dist:d,x:u.x,z:u.z,color:baseColor[k],yaw,startYaw:a.yaw,
  target:u,end:chain+(last?.197:.156),chain,cancel:last?chain-.048:chain-.017}
 if(k===4)m.haft=clamp((d-stride-1.816)*.958,.021,.494)
 a.act=m;a.armor=false;a.ready=1;a.yaw=yaw;a.airHit=true;a.norm=a.chain=a.rushLeft=0
 b.target=u;b.grace=0
 // Consume the opportunity. Only a successful airborne hit grants it back.
 run.index++;run.target=u;run.until=0
 if(last&&a.dy<0)a.dy=max(a.dy,-1.614)
 b.fire('start',{a,m})
 return true
}
// Match the flight arcs by impulse. Neither body is parented to the other,
// gravity and collisions continue between the hits, and damage can interrupt.
export function confirmFlight(b,u,m,h,air,armor){
 if(!m.flight||h.echo||!air||armor||u.data.boss)return
 const a=b.a,run=a.volley
 if(!run)return
 if(h.slam){
  if(!m.smashed){
   a.dy=-9.616;m.smashed=true
   const fall=u.hp>0
   if(fall)u.skyFall={c:m.color,k:m.k,end:(b.leader||b).time+.336}
   b.fire('spike',{a,u,m,h,fall})
  }
  return
 }
 if(u.hp>0){
  u.bounce=false
  u.dy=clamp(2.581+(a.air-u.air)*3.345,.723,5.083)
 }
 if(!m.lifted){
  m.lifted=true
  run.until=b.time+.371
  // At most two small boosts. Avoid climbing out of frame on a tall victim.
  const rise=clamp(2.521+(u.air-a.air)*3.17,.817,4.823)
  a.dy=clamp(min(4.813,max(rise,a.dy*.634)),-2.2,max(.66,(2.527-a.air)*6.735))
 }
 if(u.hp>0&&!run.list.includes(u))run.list.push(u)
}


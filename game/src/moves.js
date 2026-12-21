import {PI,min,max,mix,smooth,clamp} from './math.js'
import {finisher} from './arts.js'
import {classes,meleeClass} from './book.js'
import {bellSkill} from './chimes.js'
// Times are measured in seconds of simulation, excluding impact holds.
// An attack is cancellable during its recovery. A new attack will never erase an outstanding hit.
const normals=[
 // clip, first contact, end, damage, step, range, half angle, push, lift
 [['cut',.126,.324,1,.55,2.47,1.31,.52,0],['reverse',.115,.306,1.08,.48,2.57,1.39,.64,0],['cleave',.167,.435,1.48,.73,2.73,1.17,3.85,3.94]],
 [['jab',.077,.223,.74,.52,1.838,.92,.43,0],['cross',.082,.214,.76,.39,1.89,.981,.42,0],['hook',.093,.268,1.15,.61,1.94,1.26,.63,0],['kick',.143,.387,1.42,.74,2.31,1.43,4.62,4.58]],
 [['shoot',.087,.247,.89,0,12.4,.206,.72,0],['shoot2',.077,.216,.77,0,12.6,.196,.78,0],['shoot',.083,.238,.91,0,12.6,.209,.82,0],['volley',.144,.413,1.53,0,14.5,.232,2.19,2.81]],
 [['cast',.127,.316,.94,0,11,.217,.62,0],['point',.116,.293,1.037,0,11.3,.237,.67,0],['burst',.187,.424,1.389,0,12.3,.321,3.31,3.58]],
 [['sweep',.148,.376,1.158,.629,2.671,1.476,.41,0],['backhand',.153,.38,1.241,.546,2.734,1.412,.68,.93],['anvil',.216,.514,1.864,.79,2.795,1.103,3.873,3.621]]
]
export const baseColor=[0xffd173,0xff7e2f,0x62caff,0xc37aff,0xffca71]
export const skillColors=[[0x70cbff,0xffad3a,0x7bffde,0xff6733,0xffce4d],[0xff9433,0xff552f,0xf49250,0xff5d24,0xffaf21],[0x86e7ff,0xffac4e,0x7a93ff,0xff7428,0x86cdff],[0xf6a7ff,0xffaa4c,0x974cff,0x70f6ff,0xb781ff],[0xffdc78,0x68e2ff,0x59ffd8,0xff7b33,0xffdf5a]]
export const strideMotion=(t,d)=>smooth(0,d*1.15,t)
export function makeMove(p,i,idx,air,run){
 const k=p.k,melee=meleeClass(k)
 let m={i,idx,k,t:0,next:0,hits:[],count:0,skill:i>=0,hit:false,air,run,armor:0,inv:0,front:0,
   color:i===5?classes[k].jobs[p.job-1][4]:i<0?baseColor[k]:skillColors[k][i],
   stride:0,follow:0,slide:0,spin:0,travel:0,dist:0}
 if(k===0&&globalThis.localLibrary?.blade&&i<5)m.color=[0xecdefa,0x93d6ff,0xdbc5ff,0x9740df,0xf64a1c,0x97e7ff][i+1]
 const hit=(t,clip,dmg,reach,arc,push=0,lift=0,flags={})=>{
  m.hits.push({t,clip,dmg,reach,arc,push,lift,shape:'cone',...flags})
 }
 const repeat=(n,start,period,fn)=>{for(let j=0;j<n;j++)fn(start+j*period,j,j===n-1)}
 if(i<0){
  let all=normals[k];idx%=all.length
  let [clip,t,duration,dmg,ds,reach,arc,push,lift]=all[idx]
  if((air||run)&&melee){
   clip=k===4?(air?'plunge':'drive'):air?(k?'dropkick':'dive'):(k?'rush':'thrust')
   t=air?.13:.112;duration=.39;dmg=air?1.61:1.36;lift=air?2:4.32;push=air?1.57:2.57
   reach+=.343;ds=air?.74:1.4;arc=1.17
   if(k===0&&air){
    m.plunge=true
    m.shockwave={dmg:p.job===1?1.55:1.35,radius:p.job===1?3.25:2.65,lift:6.4,smite:1.55,color:p.job===1?0x7ce6ff:0xcfe8ff}
   }
   if(k===4){t+=.046;duration+=.072;dmg*=1.119;arc=1.36}
  }
  if(!k&&clip==='cleave'&&globalThis.localLibrary?.blade){clip='rise';lift=5.48;push=2.72}
  let fin=idx===all.length-1
  hit(t,clip,dmg,reach,arc,push,lift,{heavy:fin||air||run,pierce:k===2&&p.job===1,splash:k===2&&p.job===2?1.79:k===3?(fin?2.28:1.24):0})
  m.idx=idx;m.end=duration;m.stride=ds;m.nextIdx=(idx+1)%all.length
  m.slide=k===2?.81:k===3?.38:0
  m.cancel=t+(fin?.137:k===1?.062:.083)
  m.chain=duration-(fin?.037:.05)
  m.follow=melee?.49:.13
  if(k===0&&p.job===1&&!air&&!run){
   m.end*=.9;m.cancel*=.9;m.chain=min(m.end,m.chain*.9)
   if(globalThis.localLibrary?.blade)m.color=0x8beeff
  }
  if(p.job===1&&k===0)hit(t+.052,'wind',fin?.62:.47,fin?6.8:6.27,fin?.62:.51,.13,fin?2.2:0,{echo:true})
 }else if(k===4&&i!==5){
  bellSkill(m,hit,repeat)
 }else if(i===0){
  const t=melee?.154:.162
  hit(t,['up','upper','flare','nova'][k],1.88,melee?2.68:12,melee?1.297:.25,.65,9.87,{heavy:true,splash:melee?0:2.2,smite:1.44})
  m.end=.492;m.stride=melee?.87:0;m.cancel=.255;m.follow=1.2;m.armor=.266;m.arc=.126
 }else if(i===1){
  if(k===0&&p.job===1){
   repeat(5,.095,.135,(t,j,last)=>hit(t,last?'up':j%2?'reverse':'cut',
    last?1.52:.84,3.08,last?PI:1.72,last?3.35:.48,last?5.15:2.65,{heavy:last}))
   m.stride=2.55;m.follow=2.4;m.end=.86;m.arc=.09;m.fiveFold=true
   if(globalThis.localLibrary?.blade)m.color=0x8beeff
  }else if(melee){
   repeat(3,.117,k?.179:.192,(t,j,last)=>hit(t,k?['kick','heel','whirl'][j]:['cut','reverse','spin'][j],
    last?1.48:1.07,k?2.42:2.97,last?PI:1.69,last?3.62:.51,last?4.53:2.94,{heavy:last}))
   m.stride=1.63;m.follow=2.1;m.end=.768;m.arc=k?.21:.07
  }else if(k===2){
   repeat(5,.094,.108,(t,j,last)=>hit(t,j%2?'shoot2':'shoot',last?1.16:.702,12,.668,last?2:.33,last?4:2.614,{heavy:last,pierce:true,fan:true}))
   m.slide=.67;m.end=.791
  }else{
   repeat(3,.247,.201,(t,j,last)=>hit(t,'rain',last?1.83:1.11,11,0,last?1.62:.34,last?4.32:2.74,{shape:'area',radius:3.39,heavy:last}))
   m.end=.887
  }
  m.cancel=m.hits.at(-1).t+.069
 }else if(i===2){
  repeat(4,.16,.151,(t,j,last)=>hit(t,['spin','grasp','gravity','eclipse'][k],last?1.77:.463,melee?1.38:10,PI,
   .06,last?7.65:1.64,{shape:'area',radius:melee?5.73:5.23,pull:last?0:10.7,heavy:last,smite:.67}))
  m.end=.869;m.cancel=.701;m.armor=.662
 }else if(i===3){
  if(k===0&&p.job===1){
   hit(.34,'spin',5.25,0,PI,3.8,5.4,{shape:'area',radius:5.4,heavy:true,smite:4.6,drawSword:true})
   m.self=true;m.end=.74;m.cancel=.51;m.stride=.42;m.arc=0;m.armor=.52;m.drawSword=true
   if(globalThis.localLibrary?.blade)m.color=0x8beeff
  }else{
   hit(melee?.419:.347,['slam','crush','mortar','ice'][k],k===3?4.3:4.84,melee?1.617:12.7,PI,4.2,5.26,
    {shape:'area',radius:melee?4.5:4.2,heavy:true,smite:4.5,freeze:k===3?1.6:0})
   m.end=.811;m.cancel=.574;m.stride=melee?1.8:0;m.arc=melee?1.32:0;m.armor=.61
  }
 }else if(i===5){
  finisher(m,p,hit,repeat)
 }else if(i===4){
  const n=[9,12,10,8][k]
  repeat(n,.21,.9/(n-1),(t,j,last)=>{
   let clip=(k===0?(last?'cleave':j%3===2?'spin':j%2?'reverse':'cut'):k===1?(last?'upper':j%2?'cross':'jab'):k===2?(last?'volley':j%2?'shoot2':'shoot'):(j%2?'point':'cast'))
   let flags={heavy:last,smite:last?3.49:.28,pierce:true,final:last}
   if(!melee)Object.assign(flags,{shape:'area',radius:4.88})
   hit(t,clip,last?2.91:6/(n-1),melee?(k?3.37:5.53):13,k?1.69:1.98,
    last?5:.01,last?6.32:1.91,flags)
  })
  if(k===0&&p.job===1){
   const endT=m.hits.at(-1).t
   hit(endT+.05,'wind',.82,7.4,.92,1.9,1.8,{echo:true,pierce:true})
   hit(endT+.12,'wind',.82,7.4,.92,2.4,2.4,{echo:true,pierce:true})
  }
  m.stride=melee?1.69:0;m.end=m.hits.at(-1).t+.33;m.cancel=m.end-.127;m.armor=m.end;m.inv=.514
 }
 m.first=m.hits[0].t;m.last=m.hits.at(-1).t
 // Let a buffered normal attack link out of recovery as soon as another skill
 // could, keeping the final hit and a short readable follow-through.
 m.chain??=min(m.end,max(m.cancel,m.last+.084))
 return m
}
// Pick the key pose centred on the closest contact in a chain.
export function strikeFrame(m){
 let j=0
 const hits=m.hits
 while(j<hits.length-1&&!hits[j+1].echo&&m.t>(hits[j].t+hits[j+1].t)*.5)j++
 const h=hits[j],a=j?mix(hits[j-1].t,h.t,.5):0
 const b=j<hits.length-1&&!hits[j+1].echo?mix(h.t,hits[j+1].t,.5):min(h.t+.143,m.end)
 const u=clamp((m.t-h.t)/(h.t>m.t?h.t-a:b-h.t),-1,1)
 return {h,u,j,t:m.t-h.t,strength:smooth(0,min(.054,m.first*.64),m.t)*(1-smooth(m.last+.069,m.end,m.t))}
}

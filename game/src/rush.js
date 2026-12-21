import {abs,angle,clamp,diff,dist,max,min,sin,PI} from './math.js'
import {baseColor} from './moves.js'

// A ground dodge can turn into an attack. Entering late spends the distance
// already travelled, so an early X and a late X reach the same empty tile.
export const dashSeconds=.218,dashDistance=3.469,followTime=.341
export const pursuits=[
 {name:'踏风斜斩',extra:1.147,space:.893,end:.419,after:.093,hint:'斜斩挑起前方一排敌人'},
 {name:'飞膝',extra:1.229,space:.381,end:.382,after:.071,hint:'顶膝挑高，落地前能接拳'},
 {name:'铲射',extra:1.309,space:.637,end:.507,after:.069,hint:'低铲后接一发贯穿射击'},
 {name:'卷星杖',extra:.778,space:.881,end:.506,after:.103,hint:'横扫身边的敌人，拉到近处'},
 {name:'撼门槌',extra:.987,space:.833,end:.529,after:.108,hint:'霸体推进，重击削减韧性'}
]
function attacks(k,job){
 const blow=(t,clip,dmg,reach,arc,push,lift,extra)=>({t,clip,dmg,reach,arc,push,lift,shape:'cone',heavy:true,close:true,...extra})
 switch(k){
  case 0:{
   const strikes=[blow(.154,'scythe',1.594,2.68,1.358,1.42,5.46)]
   if(job===1)strikes.push(blow(.209,'wind',.476,6.27,.51,.13,0,{heavy:false,echo:true}))
   return strikes
  }
  case 1:return [blow(.127,'vault',1.427,1.974,1.086,.66,6.815)]
  case 2:return [
   blow(.123,'skid',.813,2.067,1.097,.86,4.17,{heavy:false}),
   blow(.286,'salvo',.996,8.961,.31,.92,3.815,{close:false,pierce:true})]
  case 3:return [blow(.177,'whorl',1.317,0,PI,0,3.237,{shape:'area',radius:3.184,pull:5.195})]
  case 4:return [blow(.209,'breach',1.865,2.646,1.173,2.417,3.81,{smite:1.927})]
 }
}
// Select only targets in the direction the player dodged. Lock-on must
// never pull a disengaging player back across a telegraphed area.
function lane(b,yaw,reach){
 let target=null,best=Infinity
 for(const u of b.units){
  if(u.hp<1||u.retired||u.death||abs(u.y-b.a.y)>3.1)continue
  const d=dist(b.a,u)
  if(d>reach+u.radius)continue
  const side=abs(diff(yaw,angle(b.a,u)))
  if(side>1.27||d*sin(side)>.713+u.radius+d*.247)continue
  const score=d+side*min(d,3)*1.14-(u===b.lock?.619:0)
  if(score<best&&b.w.sight(b.a,u)){target=u;best=score}
 }
 return target
}
export function pursue(b){
 const {a,p}=b,k=p.k,r=pursuits[k],hits=attacks(k,p.job),h=hits[0]
 const distance=max(0,dashDistance-a.dashDist)+r.extra
 const u=lane(b,a.dashYaw,distance+(h.radius||h.reach))
 const yaw=a.dashYaw+(u?clamp(diff(a.dashYaw,angle(a,u)),-.327,.327):0)
 const stride=u?clamp(dist(a,u)-u.radius-r.space,0,distance):distance
 const first=h.t,last=hits.at(-1).t,cancel=last+r.after
 const m={i:-1,k,idx:0,nextIdx:1,rush:true,name:r.name,hits,first,last,next:0,count:0,
  t:0,hit:false,air:false,run:false,skill:false,armor:k===4?.284:0,inv:0,spin:0,front:0,
  stride,travel:0,slide:0,follow:0,dist:0,self:true,x:a.x,z:a.z,
  color:baseColor[k],yaw,startYaw:a.yaw,target:u,end:r.end,chain:cancel+.019,cancel}
 a.act=m;a.armor=m.armor>0;a.dash=0;a.rushLeft=0;a.yaw=yaw;a.ready=1
 a.inv=min(a.inv,first*.79)
 a.chain=m.end+.357;a.norm=1
 b.target=u;b.grace=0
 if(u){b.combat=3.147;if(b.party)b.helpTime=4.161}
 b.fire('start',{a,m})
 return true
}


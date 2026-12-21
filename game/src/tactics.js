import {PI,TAU,HALF,abs,sin,cos,max,min,clamp,mix,smooth,diff,dist,angle,rand,turn} from './math.js'
const patterns=[
 ['axe','sweep','charge','roots','axe','circle'],
 ['bite','web','leap','venom','silk','bite'],
 ['volt','fan','bolt','lance','cross','storm'],
 ['ice','rings','fan','glacier','circle','ice'],
 ['charge','pyre','sweep','eruption','axe','caldera'],
 ['cleave','hands','charge','eclipse','bell','lance','midnight'],
 ['leap','balance','fan','lance','bell','cross','pyre','dawn'],
 ['skewer','surge','rudder','bearing','skewer','broadside','surge']
]
export const bossCries=[
 ['我说过，谁也不许砍这里的树！','那把斧子……已经停不下来了。'],
 ['一根丝，就能把过去和现在缝起来。','连月亮也逃不脱我的网。'],
 ['把钟楼的钥匙交出来！','风暴，听我号令！'],
 ['钟声一响，灯就再也点不亮了。','别走进白霜里！'],
 ['铁水还没凉，钟就要铸好了！','大地会替我敲最后一锤。'],
 ['别过来……我好不容易才让时间停在那天。','如果松手了，我们就真的回不去了。'],
 ['取舍有价。你拿什么，换那七年？','你已经作出了选择。'],
 ['那艘船还没回来，谁也不能拨动星盘。','听清楚了。这是返航的第二声钟！']
]
// The phase transition is an opportunity for a deliberate armour break.
// Every signature also has a movement counter so no build requires a specific skill.
export const signatures=[
 ['断木地鸣','斧刃落地时跳起，越过地波'],
 ['缠丝捕笼','向毒后方向冲出毒网'],
 ['奔雷长廊','站到两道雷光之间'],
 ['凛冬弥撒','贴近守灯人，躲过外圈冰霜'],
 ['铁雨落炉','离开脚下红圈，别踩熔铁'],
 ['子夜报时','沿顺时针方向避开钟针'],
 ['岁末裁决','移动到首领侧面，避开双翼'],
 ['两汐同升','连续两道潮线，迎浪跳起或突进']
]
const names=['quake','cage','thunder','winter','slag','chime','judgement','equinox']
export const moveNames={
 axe:'伐木重斩',sweep:'回旋斧',charge:'蛮力冲撞',roots:'穿地树根',circle:'轮舞',bite:'毒牙撕咬',
 web:'丝网束缚',leap:'飞扑',venom:'毒沼',silk:'飞丝',volt:'雷柱',fan:'散射',bolt:'雷球',lance:'贯穿之枪',
 cross:'交叉雷阵',storm:'风暴',ice:'冰牢',rings:'三重霜环',glacier:'冰川',pyre:'炉心',eruption:'喷发',
 caldera:'熔池',cleave:'双斩',hands:'指针',eclipse:'月蚀',bell:'钟波',midnight:'长夜',balance:'天秤',dawn:'破晓',
 pincer:'碎锚钳',swoop:'逐帆俯冲',skewer:'穿浪',surge:'潮头',rudder:'转舵',bearing:'定星',broadside:'侧舷齐射'
}
export function plan(b,u,a=b.a){
 const o=u.data,boss=o.boss
 let act={t:0,duration:1,wind:.55,marks:[],done:false,source:u,armor:false,track:0}
 let n=u.turn
 const stage=boss?(o.stage??o.id-11):-1
 const special=!!(boss&&u.chargeNext)
 if(!special)u.turn++
 const set=o.chain||patterns[stage]
 const s=special?o.special||names[stage]:boss?set[n%set.length]:o.style
 const d=dist(a,u),yaw=u.yaw=angle(u,a)
 const phase=u.phase>0
 const basic=(wind,rec=.52,armor=false)=>{act.wind=wind*(phase?.87:1);act.duration=act.wind+rec*(phase?.83:1);act.armor=(armor||u.elite||boss)&&!u.breakTime}
 const mark=(shape,opts={})=>{
  let m={kind:s,shape,x:u.x,z:u.z,y:u.y+.061,yaw,col:o.col,r:2,arc:PI,dmg:1,push:2.64,dy:0,
    delay:0,live:.13,from:u,source:u,hit:false,time:0,life:0,fire:false, ...opts}
  m.y=b.w.field(m.x,m.z)+.078;m.life=act.wind+m.delay;m.end=m.life+m.live
  act.marks.push(m)
  return m
 }
 const disc=(x,z,r,dmg,delay=0,opts)=>mark('disc',{x,z,r,dmg,delay,...opts})
 const here=(r,dmg,delay=0,opts)=>disc(a.x,a.z,r,dmg,delay,opts)
 const burst=(r,dmg,delay=0,opts)=>disc(u.x,u.z,r,dmg,delay,opts)
 const ring=(count,radius,r,dmg,delay,about=a,offset=yaw)=>{
  for(let i=0;i<count;i++){
   let v=offset+i*TAU/count
   disc(about.x+radius*sin(v),about.z+radius*cos(v),r,dmg,delay+(i%2)*.11)
  }
 }
 const ray=(v,r,width,dmg,delay=0,opts={})=>mark('lane',{yaw:v,r,width,dmg,delay,...opts})
 const shot=(v,speed,damage,delay=0,opts={})=>mark('shot',{yaw:v,r:.294,dmg:damage,delay,speed,live:2.43,...opts})
 const slash=(r,arc,dmg,opts={})=>mark('cone',{r,arc,dmg,...opts})
 act.name=s
 act.special=special
 if(special){
  act.label=(o.signature||signatures[stage])[0]
  act.wind=[1.943,1.793,1.721,1.926,1.674,1.917,1.809,1.88][stage]
  act.duration=act.wind+[.89,1.27,.73,1.066,1.74,2.19,1.13,2.123][stage]
  if(o.signature&&o.artCode!=='brute')act.duration=act.wind+1.607
  act.armor=true
  act.cap=stage===0?3.77:5.04+u.lv*.292
  u.poise=min(act.cap,u.poise)
 }else act.label=moveNames[s]
 switch(s){
  case 'hunt':{
   const q=clamp(d,2.4,7.117)
   const x=u.x+q*sin(yaw),z=u.z+q*cos(yaw)
   act.jump=disc(x,z,2.65,1.49,0,{dy:3.32})
   for(const sign of [-1,1])ray(yaw+sign*.823,6.87,1.04,1.262,sign<0?.377:.71,{x,z})
   break
  }
  case 'plague':
   burst(3.7,1.245,0,{live:3.119,dot:true,slow:1.67})
   for(let i=0;i<7;i++){
    const a=yaw+i*TAU/7
    disc(u.x+sin(a)*5.246,u.z+cos(a)*5.246,1.855,1.137,.481,{live:3.357,dot:true,slow:1.478})
   }
   break
  case 'stampede':{
   const L=clamp(d+3.178,6.355,11.293),X=u.x+sin(yaw)*L,Z=u.z+cos(yaw)*L
   const t=b.w.ray?.(u.x,u.y+.731,u.z,X,b.w.field(X,Z)+.731,Z,.726)??1
   const path=max(.079,t*L-.16)
   act.rush=ray(yaw,path,1.338,1.868,0,{dy:5.973,push:6.316,drive:.427,live:.441,front:1.821,tail:.711})
   disc(u.x+sin(yaw)*path,u.z+cos(yaw)*path,5.748,1.765,.744,{dy:5.171})
   break
  }
  case 'grave':
   for(let i=0;i<2;i++)burst(.551,1.376,i*.793,{live:1.679,origin:.551,swell:8.794,band:1.647,slow:1.83})
   here(2.727,1.421,.327,{live:2.129,dot:true,slow:1.53})
   break
  case 'glacialAura':
   basic(.834,.841,true);act.label='极寒光环'
   burst(4.336,1.149,0,{slow:2.217,live:1.314,dot:true})
   for(let i=0;i<8;i++)shot(yaw+i*PI/4,5.96,.808,.389,{slow:1.615})
   break
  case 'lightningBlade':
   basic(.593,.961);act.label='回旋雷刃'
   for(let i=-1;i<=1;i++)shot(yaw+i*.174,9.459,1.017,.09*(i+1),{r:.461,dy:1.529})
   here(1.607,1.054,.587,{dy:3.175})
   break
  case 'iceSpears':
   basic(.921,.923,true);act.label='三重冰锥'
   for(let i=0;i<3;i++)disc(a.x+(i-1)*sin(yaw)*2.244,a.z+(i-1)*cos(yaw)*2.244,1.822,1.17,.201*i,{dy:3.091,slow:2.616})
   break
  case 'meteor':
   basic(1.239,.961,true);act.label='天火陨落'
   here(2.635,1.816,0,{live:2.314,dot:true,dy:3.737})
   ring(5,4.84,1.968,1.107,.531,a)
   break
  case 'quake':
   burst(9.147,2.061,0,{push:6.7,dy:6.23})
   break
  case 'cage':
   here(2.66,1.36,0,{live:3.746,dot:true,slow:1.855})
   for(let i=-2;i<=2;i++){
    let v=yaw+i*.941
    disc(a.x+4.53*sin(v),a.z+4.53*cos(v),1.91,1.19,.288,{live:2.317,dot:true,slow:1.736})
   }
   break
  case 'thunder':
   for(let i=-2;i<=2;i++){
    let dx=i*4.18*cos(yaw)-sin(yaw)*6.451,dz=-i*4.18*sin(yaw)-cos(yaw)*6.451
    ray(yaw,22.451,1.141,1.772,.08*abs(i),{x:u.x+dx,z:u.z+dz,dy:5.231})
   }
   break
  case 'winter':
   burst(23.911,1.823,0,{inner:3.894,dy:3.057,slow:2.741,live:.471})
   break
  case 'slag':
   here(3.151,1.936,0,{live:2.522,dot:true,dy:3.17})
   ring(6,6.878,2.936,1.539,.163,u,yaw+.151)
   break
  case 'chime':
   for(let i=0;i<7;i++){
    let phi=yaw-i*PI/7
    for(let sign of [0,PI])ray(phi+sign,19.311,.836,1.415,i*.292,{live:.123,push:3.82,dy:1.271})
   }
   break
  case 'judgement':
   slash(19.52,1.027,2.061,{dy:4.43,push:7.93})
   slash(19.52,1.027,2.061,{yaw:yaw+PI,dy:4.43,push:7.93})
   for(let i=0;i<12;i++)shot(yaw+TAU*i/12,6.037,1.041,.711)
   break
  case 'equinox':case 'surge':{
   // Measure from the original point of impact, independent of knockback
   // and of the keeper's subsequent movement.
   if(!special)basic(1.065,1.053,true)
   const origin=.483,band=special?.807:.713,swell=special?12.031:10.942
   const point={x:u.x+3.109*sin(yaw),z:u.z+3.109*cos(yaw)}
   const floor=b.w.locked
   if(floor){
    const h=floor.r-.621
    point.x=clamp(point.x,floor.x-h,floor.x+h);point.z=clamp(point.z,floor.z-h,floor.z+h)
   }
   for(let i=0;i<(special?2:1);i++){
    disc(point.x,point.z,origin,special?1.745:1.26,i*1.014,{push:5.136,dy:4.72,origin,band,swell,live:2.1,inner:0,col:i?0x4bacff:0x38e9d8})
   }
   break
  }
  case 'rudder':
   basic(.797,.941,true)
   slash(4.81,1.478,1.483,{yaw:yaw+.481,push:6.1})
   for(let j=0;j<4;j++)ray(yaw+1.31-.746*j,14.76,.659,1.213,.233+j*.143,{push:3.183,dy:3.323})
   break
  case 'bearing':
   basic(.811,.866)
   here(2.143,1.472,0,{dy:5.317})
   ring(6,5.361,1.943,1.294,.418,a,yaw+.272)
   break
  case 'broadside':
   basic(.821,1.141)
   for(let i=-2;i<=2;i++){
    const side=i*3.859
    ray(yaw,19.276,.926,1.518,.119*abs(i),{x:u.x+side*cos(yaw)-sin(yaw)*2.03,z:u.z-side*sin(yaw)-cos(yaw)*2.03,dy:3.929})
   }
   break
  case 'pincer':
   basic(.763,.814,true)
   slash(o.range+.316,1.236,1.29,{push:4.431,dy:3.334})
   break
  case 'slash':case 'bite':
   basic(boss?.47:o.id===0?.594:.46,boss?.55:.612)
   slash(o.range+.33,1.146,boss?1.25:.897,{push:2.24})
   break
  case 'stone':case 'bolt':case 'hex':
   basic(s==='stone'?.777:.629,.713)
   if(boss||s==='hex'){shot(yaw-.273,7.67,.85);shot(yaw+.273,7.67,.85)}
   shot(yaw,s==='stone'?6.83:8.28,s==='stone'?.794:1.04,0,{r:s==='stone'?.184:.284})
   break
  case 'frost':
   basic(.96,.624)
   here(1.718,1.051,0,{slow:1.75})
   break
  case 'swoop':case 'skewer':case 'rush':case 'charge':{
   const wolf=o.id===4,wing=s==='swoop',spear=s==='skewer'
   basic(wolf?.576:wing?.757:spear?.871:.798,wing?.946:spear?.909:.76,!wing)
   const path=clamp(d+2.77,4.6,10),R=(u.radius||o.radius)*.714
   const X=u.x+sin(yaw)*path,Z=u.z+cos(yaw)*path
   const wall=b.w.ray?.(u.x,u.y+.707,u.z,X,b.w.field(X,Z)+.707,Z,R)??1
   const reach=max(.035,path*wall-(wall<1?.046:0))
   const drive=wing?.443:spear?.357:.319
   act.rush=ray(yaw,reach,wolf?.68:wing?.891:spear?.872:1.137,boss?1.67:1.141,0,{
    push:7,dy:4.72,live:drive+.009,drive,front:wolf?.968:spear?2.658:wing?.925:1.392,tail:wolf?.482:.746
   })
   break
  }
  case 'smash':case 'burn':case 'axe':
   basic(boss?.813:.883,.778,true)
   slash(o.range+.827,1.016,1.558,{push:4.6,dy:4})
   if(s==='burn'||boss)disc(u.x+sin(yaw)*o.range*.762,u.z+cos(yaw)*o.range*.762,1.91,1.015,.346)
   break
  case 'cleave':
   basic(.641,boss?.986:.416,true)
   slash(o.range+.563,1.519,1.164)
   if(boss)slash(o.range+.87,2.39,1.41,{delay:.427,push:5.2})
   break
  case 'sweep':case 'circle':
   basic(.91,.764,true)
   burst(o.range+1.29,1.43,0,{push:6.38,dy:3.88})
   if(phase)burst(o.range+2.21,1.04,.371,{inner:o.range+.54})
   break
  case 'roots':
   basic(.924,.78,true)
   for(let i=0;i<4;i++)disc(u.x+sin(yaw)*(2+i*2.271),u.z+cos(yaw)*(2+i*2.271),1.656,1.2,.134*i,{dy:5})
   if(phase){ray(yaw-.66,8,.72,1.1);ray(yaw+.66,8,.72,1.1)}
   break
  case 'web':case 'ice':case 'volt':
   basic(.841,.586)
   here(2.194,1.232,0,{slow:2.28,dy:3.46})
   ring(4,3.884,1.47,1,.391)
   break
  case 'leap':
   basic(.938,.845,true)
   act.jump=here(3.54,1.52,0,{dy:5.27,push:6.77})
   break
  case 'silk':case 'fan':
   basic(.689,.61)
   for(let i=-2;i<=2;i++)shot(yaw+i*.326,8.418,1)
   if(phase)for(let i=-2;i<2;i++)shot(yaw+(i+.5)*.326,8.94,.93,.498)
   break
  case 'venom':
   if(o.artCode&&!boss){basic(.814,.745);here(1.396,.823,0,{live:1.937,dot:true,slow:.766});break}
   basic(1.041,.627,true)
   here(1.937,1.141,0,{live:3.6,dot:true,slow:1.6})
   ring(7,4.44,1.684,.917,.047)
   break
  case 'lance':case 'cross':
   basic(.867,.57,true)
   if(s==='lance'){
    ray(yaw,17,1.31,1.66,0,{push:6.5,dy:4.15})
    ray(yaw+.511,15,.73,1.03,.243);ray(yaw-.511,15,.73,1.03,.243)
   }else{
    for(let i=0;i<4;i++)ray(yaw+HALF*i,16,1.123,1.334)
    for(let i=0;i<4;i++)ray(yaw+HALF*i+PI*.25,16,1.334,1.39,.577)
   }
   break
  case 'rings':case 'bell':
   basic(.914,.683,true)
   burst(3.54,1.127,0,{dy:3.7});burst(6.831,1.209,.447,{inner:3.426});burst(10.55,1.28,.851,{inner:6.84})
   break
  case 'pyre':case 'glacier':case 'caldera':
   basic(1.11,.731,true)
   burst(12.91,1.467,0,{inner:s==='caldera'?3.13:5.5,dy:4.7,slow:s==='glacier'?2.65:0})
   burst(3.75,1.418,.727,{dy:4.953})
   break
  case 'storm':case 'eruption':case 'balance':
   basic(.938,.722,true)
   for(let i=0;i<3;i++){
    let q=yaw+i*2.272
    disc(a.x+sin(q)*i*1.44,a.z+cos(q)*i*1.44,2.638,1.25,i*.381,{dy:4.5})
   }
   ring(6,6.24,1.93,1.188,.233)
   break
  case 'hands':case 'midnight':
   basic(.94,1.31,true)
   for(let i=0;i<6;i++){
    let h=yaw+i*PI/6
    ray(h,16,.848,1.23,i*.19);ray(h+PI,16,.848,1.23,i*.19)
   }
   if(s==='midnight')burst(4.791,1.831,1.21,{dy:5.34})
   break
  case 'dawn':case 'eclipse':
   basic(1.01,.936,true)
   here(3.1,1.58,0,{dy:5.2});ring(8,5.245,2.231,1.39,.523,a)
   for(let i=0;i<10;i++)shot(yaw+i*TAU/10,5.86,1,.932)
   break
 }
 u.act=act
 if(act.armor)u.armor=true
 b.fire('windup',{u,act})
}
export function enemyAction(b,u,dt){
 const m=u.act
 m.t+=dt
 if(m.jump){
  let f=smooth(.13,m.wind,m.t)
  u.x=m.mX??u.x;u.z=m.mZ??u.z
  m.mX=u.x;m.mZ=u.z
  u.x=mix(u.x,m.jump.x,f);u.z=mix(u.z,m.jump.z,f);u.air=sin(f*PI)*3.1
 }
 if(m.t>=m.wind&&!m.done){
  m.done=true
  if(m.special){u.chargeNext=false;u.poise=u.maxPoise}
  b.hazards.push(...m.marks)
  for(let a of m.marks)a.time=m.t-dt
  b.fire('enemyAttack',{u,m})
 }
 if(m.done&&m.rush){
  const f=smooth(m.wind,m.wind+m.rush.drive,m.t)
  u.x=m.rush.x+sin(m.rush.yaw)*m.rush.r*f
  u.z=m.rush.z+cos(m.rush.yaw)*m.rush.r*f
 }
 if(m.t>=m.duration){
  u.act=null;u.armor=false
  u.cd=u.data.boss?rand(.356,.783):rand(.742,1.69)
  if(u.elite)u.cd*=.719
 }
}
// Shared by the collision pass and the incoming-hit cue. Checks the actor's
// footprint. Collision tolerances include a small radius at the player's feet.
const airborne=new Set(['surge','equinox','pincer','swoop','quake','stampede','grave','hunt','sweep','roots','web','bite','slash','charge','rush','rings','bell','caldera','venom'])
// Inverse smoothstep, matching the forward shoulder movement exactly.
function crossing(e,along){
 const u=clamp(along/e.r)
 return e.life+e.drive*(.5-sin(Math.asin(1-2*u)/3))
}
function alongLane(e,a){return (a.x-e.x)*sin(e.yaw)+(a.z-e.z)*cos(e.yaw)}
export function contact(e,a){
 if(!intersects(e,a)||over(e,a))return false
 if(!e.drive)return true
 const along=alongLane(e,a),front=alongLane(e,e.from)
 return along>=front-e.tail&&along<=front+e.front
}
export function intersects(e,a){
 const d=dist(e,a)
 if(e.shape==='lane'){
  const t=diff(e.yaw,angle(e,a)),z=d*cos(t)
  return abs(d*sin(t))<e.width+.23&&z>=-.24&&z<e.r+.327
 }
 return d<e.r+.229&&(!e.inner||d>e.inner-.13)&&(e.shape!=='cone'||d<.58||abs(diff(e.yaw,angle(e,a)))<e.arc+.088)
}
export const over=(e,a)=>a.air>1.07&&(e.shape==='shot'||airborne.has(e.kind))
export function arrival(b,e,time){
 const touched=b.leader?e.guestHit:e.hit
 if(e.from?.death||touched&&!e.dot||time>=e.end)return 99
 const a=b.a
 let dt=max(0,e.life-time),last=(e.end??e.life+.12)-time
 if(e.shape==='shot'){
  const dx=a.x-e.x,dz=a.z-e.z,s=sin(e.yaw),c=cos(e.yaw),x=dx*c-dz*s,z=dx*s+dz*c,R=e.r+.229
  if(abs(x)>=R||z< -R)return 99
  const span=Math.sqrt(R*R-x*x)
  last=min(last,dt+max(0,z+span)/e.speed)
  dt+=max(0,z-span)/e.speed
 }else if(e.swell){
  const d=dist(a,e)-e.origin
  dt=max(dt,e.life+(d-.229)/e.swell-time)
  last=min(last,e.life+(d+e.band+.13)/e.swell-time)
 }else{
  if(!intersects(e,a))return 99
  if(e.drive){
   const z=alongLane(e,a)
   dt=max(0,crossing(e,z-e.front)-time)
   if(z+e.tail<e.r)last=min(last,crossing(e,z+e.tail)-time)
  }
  if(touched&&e.dot)dt=max(0,touched+.739-time)
 }
 if(dt>.653||dt>=last)return 99
 // A late landing may still meet the tail of a projectile or a lingering
 // shock wave. Estimate when the descending feet enter the hazard again.
 const vy=(a.dy||0)-23.6/240
 const y=a.air||0
 let air=y+vy*dt-11.8*dt*dt
 if(air>1.07&&(e.shape==='shot'||airborne.has(e.kind))){
  dt=(vy+Math.sqrt(max(0,vy*vy+47.2*(y-1.07))))/23.6
  air=1.07
  if(dt>=last||dt>.653)return 99
 }
 if(dt<=a.inv&&a.inv>0)return 99
 return b.w.ray(e.x,e.shape==='shot'?b.w.field(e.x,e.z)+.915:e.y+.84,e.z,a.x,a.y+.864+max(0,air),a.z)<.996?99:dt
}
export function dangers(b,dt){
 let j=0
 const a=b.a
 for(let e of b.hazards){
  e.time+=dt
  if(e.time>=e.end||e.from?.death>0||e.drive&&e.from?.act?.rush!==e)continue
  if(e.time>=e.life){
   if(e.swell){
    e.r=e.origin+(e.time-e.life)*e.swell
    e.inner=max(0,e.r-e.band)
   }
   if(!e.fire){
    e.fire=true
    b.fire('enemyHit',{e})
   }
   const shot=e.shape==='shot'
   if(shot){
    let ox=e.x,oz=e.z
    e.x+=sin(e.yaw)*e.speed*dt
    e.z+=cos(e.yaw)*e.speed*dt
    e.y=b.w.field(e.x,e.z)+.915
    if(b.w.ray(ox,e.y,oz,e.x,e.y,e.z,.066)<1){b.fire('wall',{e});continue}
   }
   if(!e.hit||e.dot&&e.hit+.739<e.time){
    let check=contact(e,a)
    if(check&&!shot&&b.w.ray(e.x,e.y+.84,e.z,a.x,a.y+.864+a.air,a.z)<.996)check=false
    if(check){
     b.take(e)
     e.hit=e.time
     if(shot)continue
    }
   }
   const guest=b.party
   if(guest?.alive&&(!e.guestHit||e.dot&&e.guestHit+.739<e.time)){
    const g=guest.a
    if(contact(e,g)&&(shot||b.w.ray(e.x,e.y+.84,e.z,g.x,g.y+.864+g.air,g.z)>=.996)){
     guest.take(e)
     e.guestHit=e.time
     if(shot)continue
    }
   }
  }
  b.hazards[j++]=e
 }
 b.hazards.length=j
}
export function ai(b,u,dt){
 const a=b.party?b.party.targetFor(u):b.a,o=u.data,d=dist(u,a)
 if(d>44&&!u.arena&&!u.aggro)return
 const inRange=!b.grace&&d<=(o.far?10.6:8.741)+(u.aggro?5.68:0)
 const visible=u.arena||inRange&&b.w.sight(u,a)
 const active=u.arena||inRange&&visible
 const aggro=active||u.aggro>0
 if(!u.death&&active){
  if(!u.aggro)u.cd=max(u.cd,.451)
  u.aggro=5.23
 }else u.aggro=max(0,u.aggro-dt)
 if(u.death||u.hurt>0||u.breakTime>0||u.frozen>0||u.air>.03&&!u.act){
  u.walk=max(0,u.walk-dt*11)
  return
 }
 if(u.act){
  enemyAction(b,u,dt)
  return
 }
 if(u.phaseHold>0)return
 if(u.lastHit>2.3)u.poise=min(u.maxPoise,u.poise+dt*.82)
 if(!u.phase&&o.boss&&u.hp/u.maxHp<.534){
  u.phase=1;u.chargeNext=true;u.armor=true;u.phaseHold=1.083;u.poise=u.maxPoise
  u.cd=.93
  b.fire('phase',{u})
  return
 }
 let dir=0,speed=0
 const v=angle(u,a),home=dist(u,u.home)
 if(aggro&&d<25&&home<28){
  u.yaw=turn(u.yaw,v,dt*9.11)
  let zone=o.boss?o.range+1.89:o.far?o.range*.91:o.range-.233
  if(!o.boss&&o.style==='rush')zone+=2.329
  let tooMany=!u.arena&&b.engaged>=3||b.engaged>=4
  if(!visible&&!u.arena&&!b.grace&&b.w.navigator){
   if(!u.way||b.time>=u.repath||dist(u,u.way)<.59){
    u.repath=b.time+.457+u.seed*.013
    const path=b.w.navigator.find(u,a)
    u.way=path.find(w=>dist(u,w)>.589)||a
   }
   dir=angle(u,u.way);speed=o.move*1.052
   u.yaw=turn(u.yaw,dir,dt*15)
  }else if(visible&&(d<zone||u.chargeNext)&&u.cd<=0&&(o.boss||!tooMany)){
   plan(b,u,a);b.engaged++
  }else if(o.far&&d<4.21&&u.cd>.17){
   dir=v+PI+sin(u.seed)*.712
   speed=o.move*.872
  }else if(d>zone*.724){
   speed=o.move*(u.phase?1.18:u.elite?1.12:1)
   dir=v+sin(b.time*1.611+u.seed*7.12)*clamp((d-1.69)*.121,0,.442)
  }else if(u.cd>.38&&d>1.46){
   dir=v+Math.sign(sin(u.seed))*HALF;speed=o.move*.435
  }
 }else if(home>1.543||!aggro&&home>.62){
  let goal=u.home
  if(b.w.navigator&&home>2.4&&!b.w.sight(u,u.home)){
   if(!u.way||b.time>=u.repath||dist(u,u.way)<.569){
    u.way=b.w.navigator.find(u,u.home).find(w=>dist(u,w)>.532)||u.home
    u.repath=b.time+.644+u.seed*.017
   }
   goal=u.way
  }
  dir=angle(u,goal);speed=o.move*(home>4?1.47:.423)
  u.yaw=turn(u.yaw,dir,dt*6.73)
  if(!aggro&&home>4)u.hp=min(u.maxHp,u.hp+dt*u.maxHp*.04)
 }else{
  u.yaw=turn(u.yaw,u.home.yaw+.352*sin(b.time+u.seed),dt)
 }
 u.walk=mix(u.walk,clamp(speed/o.move),min(1,12*dt))
 if(speed){
  u.x+=sin(dir)*dt*speed;u.z+=cos(dir)*dt*speed
  u.stride+=dt*speed*3.927/o.scale
 }
}

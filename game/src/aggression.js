import {PI,TAU,min,max,sqrt,mix,sin,cos,clamp,smooth} from './math.js'
import {plant} from './rig.js'
// Each animation uses the telegraph's own impact clock. Torsos drive the follow-through,
// feet are then solved from the ground up. Last three angles are for the weapon socket.
export function aggression(rig,u,t){
 const {act:m,data:k}=u
 if(!m||k.form==='spider')return
 const {wind:w,t:h,duration:d,name:s}=m,r=rig.rot,p=rig.pos,j=sin(t*2.73)
 const ox=k.form==='ox',wolf=k.form==='wolf',gob=k.form==='gob',sword=k.form==='knight'
 let pre=smooth(0,.762*w,h),aft=1-smooth(w+.11+(d-w-.11)*.26,d,h)
 let gain=pre*aft,hit=smooth(w-.174,w+.046,h)
 let height=k.form==='gob'?.54:ox?.806:.895,lead=0,pivot=0
 const b=(bone,x,y=0,z=0)=>{
  const v=r[bone];v.x=mix(v.x,x,gain);v.y=mix(v.y,y,gain);v.z=mix(v.z,z,gain)
 }
 const to=(a,b)=>mix(a,b,hit)
 const arms=(x,y,z,joint,twist,wx,wy,wz)=>{
  b(4,x,y,z);b(5,joint,twist,0);b(21,wx,wy,wz)
 }
 if(m.rush){
  // Low shoulder tackle. Face and weapon stay clear of the charge corridor.
  aft=1-smooth(w+.321,d,h);gain=pre*aft
  height=ox?.642:wolf?.75:.807
  lead=.12+.076*hit
  b(0,0,-.299-.091*hit)
  b(1,to(.467,.722),-.09,.086)
  b(2,wolf?-.654:-.373,.27,-.072)
  arms(.521,-.281,-.501,-.314,-.367,.136,-2.266,.167)
  b(7,wolf?.559:-.433,-.271,wolf?.398:.548);b(8,wolf?-.477:-1.216,-.427,-.057)
 }else if(s==='sweep'||s==='circle'||s==='cleave'||s==='slash' ||s==='hands'||s==='chime'||s==='midnight'){
  const spin=s==='sweep'||s==='circle',clock=s==='hands'||s==='chime'||s==='midnight'
  const twice=s==='cleave'&&k.boss
  if(clock||twice||spin)gain=pre*(1-smooth(d-(clock?.24:twice?.251:.34),d,h))
  let twist=0
  if(clock){
   const secs=s==='chime'?1.752:.95
   twist=(s==='chime'?-1:1)*PI*clamp((h-w)/secs)
   hit=smooth(w-.216,w+.022,h)
   // Rotate by a half-turn in step with the two hands of the clock.
   if(h>w+secs)twist*=1-smooth(w+secs,d,h)
  }else if(spin){
   twist=TAU*smooth(w-.194,w+.231,h)
   hit=smooth(w-.296,w-.012,h)
  }else if(twice){
   // The return slash crosses the centre of its cone at +427 ms.
   hit=smooth(w-.143,w+.108,h)-smooth(w+.321,w+.568,h)
  }
  else hit=smooth(w-.139,w+.099,h)
  height=gob?.509:ox?.769:.841
  const Y=spin?-.421:clock?.11:to(-.57,.592)
  b(0,0,Y)
  r[0].y+=twist;pivot=twist
  b(1,spin?.185:clock?.043:to(.05,.231),spin?.244:clock?.082:to(-.442,.516),to(-.071,.164))
  b(2,-.141,-Y*.88,.057)
  arms(to(-1.06,-1.348),spin?.08:clock?.221:to(-.458,.16),spin?-.173:clock?-.19:to(-.562,.143),to(-.648,-.087),.121,to(1.229,1.143),clock?-.17:to(-.27,.152),1.499)
  b(7,clock?-1.333:to(-1.048,.816),clock?-.129:.081,clock?1.271:to(.579,.84))
  b(8,clock?-.043:-.56,-.244)
  if(spin)lead=.069
 }else if(s==='stone'){
  height=.572
  b(0,0,to(-.561,.539));b(1,to(-.444,.637),to(-.442,.448),-.124);b(2,to(.168,-.481),to(.73,-.728))
  arms(to(-2.359,-1.634),-.172,-.619,to(-1.424,-.06),-.097,.061,.28,0)
  b(7,to(-1.396,.671),.374,.541);b(8,-.314)
 }else if(k.far){
  // The staff traces a vertical flourish. A second hand calls down the spell.
  const both=m.special||s==='rings'||s==='storm'||s==='glacier'||s==='cross'
  const shot=s==='bolt'||s==='hex'||s==='fan'||s==='lance'
  const frost=k.form==='frost'
  const dip=sin(pre*PI)
  height=(k.boss?1.118:1.031)+.066*j+(both?.198:.105)*(1-hit)-.051*hit-.088*dip
  b(0,0,to(-.295,.167))
  b(1,to(-.136,.178),to(-.273,.194),to(.063,-.048))
  b(2,to(.007,-.079),to(.452,-.272),frost?-.076:.03)
  if(shot)arms(to(-1.464,-1.491),to(-.296,.03),to(-.94,-.096),to(-1.111,-.152),.022,to(.948,1.459),to(-.77,-.261),.453)
  else arms(to(-1.414,-1.161),-.364,to(-1.434,-.509),to(-.736,-.361),-.08,to(.521,1.111),to(-.434,-.319),.886)
  b(7,to(both?-1.877:-.746,shot?.156:-1.356),to(.194,-.432),to(both?1.446:.536,shot?.968:.316))
  b(8,to(-.489,shot?-.588:-.121),-.14)
  b(23,.34+.28*sin(h*4.1),.181*j,0)
 }else if(s==='balance'||s==='judgement'||s==='fan'||s==='lance'||s==='cross'||s==='bell'||s==='dawn'||s==='eclipse'){
  const shot=s==='lance'||s==='fan'||s==='cross'
  height=.851+.066*(1-hit);lead=hit*.137
  b(0,0,to(-.303,.23))
  b(1,to(-.106,.114),to(-.245,.12),to(-.078,.101))
  b(2,to(.081,-.033),to(.54,-.262))
  if(shot)arms(to(-.529,-1.612),-.136,-.326,to(-1.519,-.097),.126,to(1.61,1.708),to(.479,-.161),.137)
  else arms(to(-2.417,-.96),to(-.359,.115),to(-.479,-.765),to(-.348,-.184),-.27,to(1.277,1.384),to(-.26,.233),.147)
  b(7,to(-.834,-1.28),.202,to(.681,.977));b(8,to(-.94,-.192))
  b(22,1.649,0,-.87)
  b(23,.381-.29*hit,.094*j)
 }else{
  // Chops, leaping strikes and the hammer's furnace slam.
  const heavy=m.special||s==='caldera'||s==='eruption'||s==='pyre'
  hit=smooth(w-(heavy?.236:s==='leap'?.214:.179),w+.017,h)
  height=(ox?.813:sword?.902:.57)-hit*(ox?.124:.081)
  lead=to(-.032,.094)
  b(0,0,to(-.281,.19))
  b(1,to(-.204,.552),to(-.283,.144),to(-.121,.123))
  b(2,to(.032,-.379),to(.435,-.313),-.05)
  arms(to(-2.241,-1.586),to(-.208,.079),to(-.228,-.082),to(-.53,-.19),0,to(.656,ox?1.829:1.751),to(-.322,-.174),k.id===11?to(2.483,PI):to(.13,.011))
  b(7,to(-1.585,.181),.126,to(.594,.976));b(8,to(-.43,-.814),-.153)
  if(heavy){b(7,to(-1.999,-1.264),-.022,to(-.209,-.038));b(8,to(-.861,-.316),to(-.058,-.268))}
 }
 p[0].y=mix(p[0].y,height,gain)
 p[0].z=lead*gain
 enemyStance(rig,u,gain,pivot)
}

// Resolve after the attack, role and wind-up have moved the pelvis. Limit
// root height against *both* legs before solving either knee. The stance
// foot eases backwards at the speed of the ground, while the other lifts.
export function enemyStance(rig,u,gain=0,pivot=0){
 const {pos:p,rot:r}=rig,k=u.data
 const ox=k.form==='ox',gob=k.form==='gob',floats=k.far&&k.boss
 const walk=(1-gain)*(u.walk||0),stride=u.stride||0,q=sin(stride)
 const span=(ox?.28:gob?.147:k.far?.114:.189)+.046*gain
 const z=mix(gob?.116:.162,gob?.138:ox?.206:k.far?.157:.239,gain)
 const travel=q*(1+.183*q*q)*(gob?.169:.286)
 const step=mix(z,travel,walk)
 const x=span*cos(pivot)+step*sin(pivot),d=step*cos(pivot)-span*sin(pivot)
 const lift=walk*(gob?.093:.144)*cos(stride)+.06*sin(2*pivot)
 if(!floats){
  const hip=p[10],L=p[11].y,M=p[12].y,yaw=r[0].y
  const leg2=L*L+M*M+1.993*L*M
  const offsetX=x+hip.x*cos(yaw),offsetZ=d-hip.x*sin(yaw)
  const root=p[0]
  for(let f of [-1,1]){
   const a=offsetX*f-root.x,b=offsetZ*f-root.z
   const high=.14+max(0,f*lift)+sqrt(max(0,leg2-a*a-b*b))
   root.y=min(root.y,high)
  }
 }
 for(let f of [-1,1]){
  plant(rig,f,f*x,.14+max(0,f*lift),f*d,pivot+f*(.35-walk*.192))
 }
}

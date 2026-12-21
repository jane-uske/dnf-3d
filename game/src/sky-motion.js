import {PI,cos,sin,mix,smooth,clamp} from './math.js'

// Keep the hips between the rising knee and the trailing ankle. The hinge
// axis of the leg follows the hip, the hands use actor-space targets.
function flight(rig,hip,twist,lean,bank,lift,rear,advance,high){
 const r=rig.rot,p=rig.pos
 p[0].set(.039*lift,.887-.044*rear,advance)
 r[0].set(.037*rear,hip,-.086*lift)
 r[1].set(lean,twist-hip,bank)
 r[2].set(-lean*.694-.419*high,-clamp(twist,-.942,.942)*.76,-.791*bank)
 for(let f of [-1,1]){
  const leg=f<0?10:13,bend=(1+f*lift)/2
  r[leg].set(.46-.228*rear-1.791*bend,f*(.193+.168*bend),f*(.153+.115*bend))
  r[leg+1].set(.734+.442*bend+.411*rear,0,0)
  r[leg+2].set(.248-.161*bend,-f*.117,0)
 }
 r[19].x+=.63+.25*rear;r[20].x+=.44+.25*rear
}
export function skyPose(rig,arm,m,elev,tuck){
 const i=m.idx,k=m.k,f=i===1?-1:1,last=i===2
 // A coarse time step may have advanced through the whole edge. Hold the
 // exact contact pose on impact, then repay the overshoot during recovery.
 const over=m.contact?m.contact-m.first:0
 const q=m.t-m.first-over*(1-smooth(.006,.083,m.t-m.first-over)),high=clamp(elev,-.641,.916)
 const v=smooth(-minTime(m,.08),minTime(m,.08),q),t=smooth(-minTime(m,.107),.057,q)
 const arch=sin(PI*v),turn=(v*2-1)*f
 const pr=smooth(-minTime(m,.083),-.006,q)*(1-smooth(.039,.167,q))
 const follow=smooth(-.017,.154,q)
 const r=rig.rot
 if(k===0){
  if(!last){
   flight(rig,.521*turn,-.914*f+1.855*f*t,.163+.087*arch-high*.317,-.328*turn,f*(1-.23*v),.42*arch,.176*arch,high)
   const yaw=turn*1.824
   const sweep=i?.25*turn:-.541*turn
   arm(rig,-1,sin(yaw)*.497+.076*arch,-.107-.124*i-sweep*.593+high*.392,.088+cos(yaw)*.461,
    sweep+.171-.741*high,yaw+.099,f*1.137,-.566)
   arm(rig,1,.283-.179*turn,-.097-.178*arch,.041-.521*turn,.134,0,0,-.51)
  }else{
   const cut=smooth(-.082,.058,q)
   flight(rig,-.457+.913*cut,-.728+1.228*t,-.413+1.17*cut,.237-.39*cut,1-1.664*v,.847-.32*cut,.144*cut,high)
   arm(rig,-1,-.144+.273*cut,.448-.954*cut+.274*high,.019+.527*arch,-1.338+2.843*cut-.767*high,-.312+.59*cut,.022,-.486)
   arm(rig,1,.168+.153*arch,.127-.511*cut,-.311-.111*cut)
  }
 }else if(k===1){
  // Inside kick, returning heel, then drive the opposite heel down.
  const side=i===1?1:-1
  const leg=side<0?10:13
  const heel=last?smooth(-.091,.068,q):v
  const twist=side*(.611-1.082*t)
  flight(rig,twist,side*(.329-.964*v),-.596*pr+.21*follow,-.321*side*pr,-side,1,.186*pr,high)
  const pitch=last?mix(-2.818,-.516,heel):mix(-1.349,-1.853,pr)
  r[leg].set(pitch-.587*high,-twist+.736*turn-side*.169,side*(.229-.104*pr))
  r[leg+1].set((last?.832:1.671)*(1-pr)+.123,0,0)
  r[leg+2].set(last?-.183:.26,0,-side*.117)
  r[2].x+=.147
  arm(rig,side,side*.378,-.193+.227*follow,.184-.482*pr,0,0,0,.44)
  arm(rig,-side,side*.07,.184-.13*pr,.217+.097*pr,0,0,0,-.733)
 }else if(k===2){
  const kick=sin(PI*smooth(-.003,.132,q)),angle=-high-.214*kick
  const twist=last?.16:.746*f
  flight(rig,twist*.654,twist,-.033-.268*kick-.177*high,-.181*f-.143*kick,f*(last?.317:.91),last?.998:.467,-.106*kick,high)
  for(const hand of [-1,1]){
   if(hand===-f||last){
    const inside=hand===-f
    arm(rig,hand,-hand*.071+hand*.227*tuck,-.103-angle*.385-.446*tuck+(inside?.074:0),
     .412+.141*pr-.09*kick-.946*tuck,angle,.047*hand,.317*hand,-.519)
   }else arm(rig,hand,.327*hand,-.223,-.278,.304,hand*2.58,hand*.32,.381)
  }
 }else if(k===3){
  const gather=1-pr,toss=smooth(-.118,.057,q)
  const rise=last?.514*(1-toss):.15*f
  flight(rig,-.391*f,.527-1.019*pr,.179*pr-.157*high,.18*f-.22*follow,-.953*f,.47+.321*gather,.114*pr,high)
  const sweep=last?-1.667+1.818*toss:-.773+.552*turn
  arm(rig,-1,-.312+.106*arch,.077+rise-.219*pr+.176*high,.26+.194*pr,sweep-high*.477,-.828+.516*arch,-.221,-.343)
  arm(rig,1,-.116+.194*gather,.056+.264*high+rise*.49,.512-.271*gather)
 }else{
  // A wide horizontal return keeps the weighted bell clear of the chest.
  const pull=last?smooth(-.101,.077,q):v
  const yaw=last?-.323+.614*pull:1.873*turn+.049-.091*f
  const pitch=last?-1.305+2.468*pull-.654*high:.201-.634*high-(i?-.16:.278)*turn
  flight(rig,-.656*f+1.083*t*f,-1.051*f+1.879*t*f,last?-.416+1.293*pull:.237*arch-.179*high,.206*f-.381*pull,f*(1-.451*pull),last?.893:.427,.137*arch,high)
  arm(rig,-1,.459*sin(yaw)+.064*arch,-.125+.264*high-.486*sin(pitch),.087+.456*cos(yaw)*cos(pitch),pitch,yaw,last?-.233:-1.197*f,-.646)
  arm(rig,1,.232-.083*turn,-.03-.193*pr,.19-.516*turn)
 }
}
function minTime(m,span){return Math.min(m.first*.917,span)}


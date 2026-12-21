import {PI,clamp,cos,sin,smooth} from './math.js'
import {plant} from './rig.js'

// All local targets use the facing chosen on take-off. The hips initiate
// each turn, then the shoulder leads the edge through the contact frame.
export function rushPose(rig,arm,stance,m,elev,shorten){
 const r=rig.rot,p=rig.pos,t=m.t,q=t-m.first,high=clamp(elev,-.37,.71)
 if(m.k===0){
  const turn=smooth(-.125,.05,q),cut=smooth(-.083,.087,q),up=smooth(-.044,.114,q),reach=sin(cut*PI)
  const yaw=-1.95+3.597*cut
  stance(rig,-.65+.994*turn,-1.06+1.977*turn,.623-.391*up-.143*high,.24-.31*turn,.227-.161*up,.023+.195*turn,-1,.287)
  plant(rig,1,.239,.127,-.224+.131*up,.719,.112+.219*up)
  plant(rig,-1,-.176,.117,.396,-.14,0)
  arm(rig,-1,sin(yaw)*.452+.09*reach,-.413+.681*up+.23*high,.198+.38*cos(yaw),.383-.861*cut-high*.69,yaw,-.941,-.283)
  arm(rig,1,.161+.136*reach,-.084-.24*turn,.319-.767*turn,0,0,0,-.84)
 }else if(m.k===1){
  const kick=smooth(-.108,-.004,q)*(1-smooth(.041,.169,q)),fly=sin(PI*clamp((q+.1)/.259))
  const knee=kick*(1.188+high*.41)
  stance(rig,-.31+.654*kick,.141-.767*kick,.538-.664*kick,.133*kick,.221-.191*kick,.067+.103*kick,1)
  p[0].y+=.122*fly
  r[10].set(-.561-knee,-.264,.126);r[11].set(1.213+.842*kick,0,0);r[12].set(.213+.242*kick,0,0)
  plant(rig,1,.207,.121+.276*fly,-.234-.037*fly,.438,.36+.731*fly)
  arm(rig,-1,-.221,-.04-.203*kick,.196-.574*kick,0,0,0,.31)
  arm(rig,1,-.211,.146-.068*kick,.333+.123*kick,0,0,0,-.81)
 }else if(m.k===2){
  const slide=smooth(-.103,-.019,q)*(1-smooth(.034,.174,q))
  const shot=smooth(.032,.144,q),kick=sin(PI*smooth(.162,.307,q))
  stance(rig,.467-.166*shot,.544+.173*shot,-.603*slide+.154*shot-.144*kick,.264*slide-.105*shot,.304+.294*slide-.079*shot,.193*slide,-1,.196)
  // Lift the split riding coat before the hip reaches the ground.
  r[19].x+=.932*slide+.277*shot;r[20].x+=.836*slide+.342*shot
  plant(rig,-1,-.19,.127+.012*slide,.417+.635*slide,-.113,-.274*slide)
  plant(rig,1,.311,.12,-.286+.279*slide,.736,.34*slide)
  const pitch=-.696*(1-shot)-shot*(.262+.621*high+.218*kick)
  const tuck=shorten*shot
  arm(rig,-1,-.269+.343*shot-.263*tuck,.139-.039*shot+.12*kick+.238*high*shot-.442*tuck,.178+.382*shot-.091*kick-tuck,pitch,-.784*(1-shot),-.123,-.505)
  arm(rig,1,.3,-.299-.106*slide,-.272-.091*slide,.172,-2.807,.14,.016)
 }else if(m.k===3){
  const twist=smooth(-.13,.11,q),cut=smooth(-.111,.12,q),s=sin(PI*twist)
  const yaw=-2.314+4.81*cut
  stance(rig,-.801+1.77*twist,-1.228+2.61*twist,.231+.124*s,.168-.358*twist,.089+.128*s,.103*s,-1,.28)
  arm(rig,-1,.481*sin(yaw)+.073*s,-.161+.17*high-.017*s,.087+.466*cos(yaw),.144-.233*cut-.184*high,yaw,-1.317,-.314)
  arm(rig,1,.326-.115*twist,.028-.167*twist,.282-.603*twist)
 }else{
  const brace=smooth(-.198,-.074,q),drive=smooth(-.121,.027,q),up=smooth(-.049,.137,q)
  const turn=smooth(-.083,.102,q),yaw=-1.911+3.339*turn
  m.haft=.262+.277*drive
  stance(rig,-.641+.917*drive,-1.181+1.934*drive,.392+.321*brace-.493*up-.13*high,.186-.224*drive,.217+.054*brace-.196*up,.063+.191*drive,-1,.341)
  plant(rig,1,.314,.122,-.294+.219*up,.62,.071+.184*up)
  plant(rig,-1,-.186,.118,.432,-.131,0)
  arm(rig,-1,.026+.457*sin(yaw),-.285+.398*up+.263*high,.088+.439*cos(yaw),.121-.531*turn-.244*high,yaw,-1.294,-.34)
  arm(rig,1,-.104+.405*drive,.116-.317*up,.431-.812*drive,0,0,0,-.81)
 }
}


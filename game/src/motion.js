import {T,V,PI,TAU,sin,cos,max,hypot,clamp,mix,diff,smooth,dist} from './math.js'
import {stand,plant,folds} from './rig.js'
import {beforeBlend,transition,desired,carry} from './grip.js'
import {readyBell,marchBell,grappleBell,tollPose} from './bell-motion.js'
import {skyPose} from './sky-motion.js'
import {rushPose} from './rush-motion.js'
import {lowGuard,fleet,steelArc,trailingLinks} from './edge-motion.js'
import {strikeFrame} from './moves.js'
const qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion(),qd=new T.Quaternion(),e=new T.Euler(),axes=new T.Matrix4()
function rot(q,v){return q.setFromEuler(e.set(v.x,v.y,v.z,'YXZ'))}
function apply(q,v){e.setFromQuaternion(q,'YXZ');v.set(e.x,e.y,e.z)}
function orient(v,x,y,z,q){
 qa.copy(q).invert().multiply(qb.setFromEuler(e.set(x,y,z,'YXZ')))
 apply(qa,v)
}
function waist(r,q){
 return rot(q,r[0]).multiply(rot(qb,r[1]))
}
const X=V(),Y=V(),Z=V(),D=V(),E=V()
// Solve the shoulder in character space against an elbow pole, then orient the blade in world axes.
function arm(rig,f,x,y,z,pitch=0,yaw=0,roll=0,pole=-.73){
 const r=rig.rot,p=rig.pos,a=f<0?4:7
 const l=-p[a+1].y,h=-p[a+2].y
 const radius=clamp(hypot(x,y,z),.11,l+h-.002)
 const bend=Math.acos(clamp((radius*radius-l*l-h*h)/(2*l*h),-.989,.999))
 const theta=Math.atan2(h*sin(bend),l+h*cos(bend))
 D.set(x,y,z).normalize()
 E.set(f*.97,pole,-.26)
 E.addScaledVector(D,-D.dot(E)).normalize()
 Y.copy(D).multiplyScalar(-cos(theta)).addScaledVector(E,-sin(theta))
 Z.copy(D).multiplyScalar(sin(theta)).addScaledVector(E,-cos(theta))
 X.crossVectors(Y,Z)
 qc.setFromRotationMatrix(axes.makeBasis(X,Y,Z))
 waist(r,qd).invert().multiply(qc)
 apply(qd,r[a]);r[a+1].set(-bend,0,0);r[a+2].set(0,0,0)
 qc.multiply(qa.setFromEuler(e.set(-bend,0,0,'YXZ')))
 if(f===-1||rig.def.k===2)orient(r[f===-1?21:22],pitch,yaw,roll,qc)
}
function blend(rig,weight,action){
 if(weight<.002)return
 if(weight>.998){action();return}
 let {pos,rot:r}=rig
 if(!rig.prior)rig.prior={p:pos.map(a=>a.clone()),r:r.map(a=>a.clone())}
 let {p,r:s}=rig.prior
 for(let i=0;i<23;i++){p[i].copy(pos[i]);s[i].copy(r[i])}
 action()
 const grip=rig.def.k===0||rig.def.k===3||rig.def.k===4
 if(grip)beforeBlend(r)
 for(let i=0;i<23;i++){
  pos[i].lerp(p[i],1-weight)
  rot(qa,s[i]).slerp(rot(qb,r[i]),weight)
  apply(qa,r[i])
 }
 if(grip)transition(r,s,weight)
}
function walk(rig,a,t){
 const r=rig.rot,p=rig.pos,k=rig.def.k,f=a.stride,q=sin(f),w=cos(f),sprint=a.run
 const yaw=diff(a.yaw,a.walkDir),runX=sin(yaw),runZ=cos(yaw)
 const stride=.449+sprint*.072
 p[0].y=.902+.074*q*q-.053*sprint
 p[0].x=.048*q
 r[0].y=-w*.23*runZ-.1
 r[1].set(.334+sprint*.223+.046*sin(2*f),w*.492*runZ-.04,-.057*q)
 r[2].set(-.217-sprint*.13,-.29*w*runZ+.073,.045*q)
 for(let f of [-1,1]){
  const s=-f*q,c=f*w
  const lift=max(0,s)
  const ht=.122+.351*lift**1.27+.068*sprint*lift
  const step=-(stride+.115*lift)*c
  plant(rig,f,.113*f+runX*step,ht,runZ*step,f*.118+runX*.54,.653*lift-.127*c)
  const i=f===-1?4:7
  r[i].set(.11+step*1.47-.481*s+.53,f*.047,f*.246)
  r[i+1].set(-1.046-.228*c,0,-f*.076)
 }
 if(rig.def.ascetic){fleet(rig,a,arm)}else if(k===0){
  r[4].set(.517+.213*w,-.32,-.417)
  r[5].set(-.426-.187*w,0,0)
  waist(r,qd).multiply(rot(qa,r[4])).multiply(rot(qa,r[5]))
  orient(r[21],.113+.091*q,-2.572-.125*w,.274,qd)
 }else if(k===1){
  r[5].x-=.541;r[8].x-=.64
 }else if(k===2){
  r[21].x=1.516;r[22].x=1.517
 }else if(k===4){
  marchBell(rig,arm,a)
 }else{
  r[5].x=-.572;r[4].z=-.412;r[4].x=.211+.121*w
  r[21].set(-1.241,-.462,.023)
 }
}
function suspended(rig,a){
 let r=rig.rot,p=rig.pos,k=rig.def.k,h=clamp(a.dy/8.6,-1,1)
 p[0].y=.905
 r[0].y=-.502
 r[1].set(.209-.201*h,-.226,.124)
 r[2].set(.164*h-.13,.527,-.062)
 r[10].set(-.072+.437*h,-.26,-.195)
 r[11].set(.94-.324*h,0,0);r[12].x=.203
 r[13].set(-1.23-.317*h,.43,.22);r[14].x=1.516;r[15].x=.22
 r[4].set(-.283-.259*h,-.141,-.675+.122*h);r[5].x=-.416
 r[7].set(-.137+.327*h,.132,1.03-.327*h);r[8].x=-.464
 if(k===0)r[21].set(-.073,-.332,-.337)
 if(k===1)r[5].x=-1.719
 if(k===2){r[21].x=1.01;r[22].x=1.16}
 if(k===4)arm(rig,-1,-.231,.232-.117*h,.064,-1.774-.294*h,-1.079,-.658,-.366)
}
function stance(rig,hip,waistY,lean,tilt,low,go,lead,spread=.245){
 const r=rig.rot,p=rig.pos
 p[0].set(.015*lead,.887-low,go)
 r[0].set(0,hip,0)
 r[1].set(lean,waistY-hip,tilt)
 r[2].set(-lean*.6,-clamp(waistY,-1.23,1.23)*.729,-tilt*.72)
 for(let f of [-1,1]){
  const g=f*lead
  plant(rig,f,spread*f,.118+.121*max(g,0)*max(go,0),(.321+low*.49)*g,
    f*(g>0?.026:.772),max(0,-g)*max(go,0)*.558)
 }
}
function sword(rig,a,m,d,elev){
 if(rig.def.ascetic&&steelArc(rig,m,d,elev,arm,stance))return
 const {h,u}=d,r=rig.rot,p=rig.pos
 const c=h.clip
 let k=smooth(-.64,.748,u)
 const twist=c==='reverse'?-1:1
 const slash=twist*(k*2-1)
 const A=elev*.79
 const recoil=sin(PI*k)
 const s=c==='spin'||m.i===2
 if(c==='up'){
  k=smooth(-.389,.993,u)
  const z=mix(.717,-1.541,k)
  stance(rig,mix(-.68,.168,k),mix(-.914,.565,k),.643-.937*k,-.085,.202-.239*k,mix(-.082,.155,k),1)
  arm(rig,-1,mix(-.247,.12,k),-.469*sin(z),.557*cos(z),z,-.213+.344*k,-.089,-.411)
  arm(rig,1,.379,-.204,-.167-.218*k)
 }else if(['cleave','dive','slam'].includes(c)){
  let v=c==='slam'?smooth(-.295,.48,u):smooth(-.646,.739,u)
  const q=clamp((u+.12)*1.65)
  const pitch=mix(-1.67,.587,v)-A*.79
  stance(rig,mix(-.413,.323,v),-.648+v*1.1,-.188+.816*v,.214-.347*v,.019+.218*q,.148*v,1)
  arm(rig,-1,-.08+.168*v,.54*cos(v*2.911)+A*.157,.041+.472*sin(v*2.204),pitch,.174*(v-.69),.086)
  arm(rig,1,.26,-.21,-.309-.132*v)
  if(c==='slam'&&u<0){
   r[13].x-=.696;r[14].x+=.928
  }
 }else if(c==='thrust'){
  let v=smooth(-.72,0,u)
  stance(rig,.217,.538*v,.417,-.16,.127,v*.234,-1)
  arm(rig,-1,.153,-.175+A*.32,.621*v-.121,-.105-A,.02,-.24)
  arm(rig,1,.24,-.171,-.471)
 }else{
  let blade=slash*1.684,lean=.277+.114*recoil-A*.26
  if(s){
   let q=m.i===2?m.t/.745:k
   r[0].y=0
   blade=TAU*q*(m.i===2?2:1)-PI
   const v=blade+.51
   p[0].set(0,.799,0)
   r[0].y=v;r[1].set(.117,0,-.156);r[2].set(-.12,.348,.193)
   r[10].set(.066,-.64,-.234);r[11].x=.316
   r[13].set(-.874,.43,.319);r[14].x=1.12
   arm(rig,-1,sin(blade)*.519,-.113+A*.45,cos(blade)*.519,-A*.6,blade,-1.23)
   arm(rig,1,sin(blade+PI)*.418,-.184,cos(blade+PI)*.418)
  }else{
   stance(rig,-.093+slash*.568,slash*.994+.178,lean,-.213*slash,.093+.035*recoil,.126*recoil,twist)
   let side=sin(blade)*.495
   let height=-.138+elev*.447-.197*slash
   arm(rig,-1,side+.119*recoil,height,.565*cos(blade*.873),slash*.213-A,blade,-twist*1.226,-.85)
   arm(rig,1,.339-.257*slash,-.201,-.309*slash-.129)
  }
 }
}
function brawl(rig,a,m,d,elev){
 const {h,u}=d,r=rig.rot,p=rig.pos
 const c=h.clip
 const k=smooth(-.768,.14,u)*(1-.817*smooth(.171,1,u))
 const l=smooth(-.62,.787,u)
 const kick=['kick','heel','whirl','dropkick'].includes(c)
 const f=['jab','heel','grasp'].includes(c)?1:-1
 const v=sin(PI*l)
 const H=elev*.471
 stance(rig,-f*(k*.633-.296),f*(.764-k*1.435),.287+k*.188-elev*.298,-f*.136,.131-.037*k,.164*k,f)
 if(kick){
  const b=f===-1?10:13
  let spin=(c==='whirl'||c==='heel')?TAU*(l-.5):0
  r[0].y=spin+f*(.434-k*.71)
  r[1].set(-.53*k,f*.469,.18*f)
  r[2].x=.19
  r[b].set(-.83-k*.786-.446*H,f*(l*1.723-.78),f*.173)
  r[b+1].set(1.882*(1-k)+.257,0,0);r[b+2].x=.195
  p[0].y=.914
  arm(rig,-f,-f*.394,-.11,-.373)
  arm(rig,f,f*.243,.179,.171)
 }else if(c==='upper'){
  stance(rig,.057+.466*l,-.69+1.278*l,.739-1.072*l,-.093,.205-.327*l,.091*l,-1)
  arm(rig,-1,.151,-.391+.831*l,.181+.311*v)
  arm(rig,1,.365,-.117,-.413)
 }else if(c==='crush'){
  let v=smooth(-.297,.266,u)
  stance(rig,.31,.158,-.186+v*1.151,-.18,.244*v,.173*v,-1,.342)
  arm(rig,-1,.03,.488-v*1.03,.1+sin(v*PI)*.361)
  arm(rig,1,.417,-.145,-.157)
 }else if(c==='grasp'){
  const s=m.t/.704
  stance(rig,.377*sin(TAU*s),.713*sin(TAU*s),.53-.716*s,-.06,.149,.031,1)
  for(let f of [-1,1])arm(rig,f,f*(.511-.616*s),-.29+.417*s,.121+.384*s)
 }else{
  arm(rig,f,-f*(.061+.091*k),.013+(H+.081)*k,.079+.48*k)
  arm(rig,-f,.149*f,.181,.139)
 }
}
function shorten(a,m,h){
 const u=h.aim||m.target
 return u?clamp((1.556-dist(a,u))*.9,0,.596):0
}
function ranged(rig,a,m,d,elev){
 const {h,u}=d,r=rig.rot
 const v=smooth(-1,-.052,u)
 const recoil=sin(PI*smooth(-.029,.939,u))
 const g=m.k===2
 const f=h.clip==='shoot2'?1:-1
 const yaw=g?-f*.657:.379-.935*v
 let angle=-elev*.74-.103*recoil
 const moving=a.walk>.177
 if(!moving)stance(rig,yaw*.73,yaw,.139-recoil*.193,-.074*f,.042,.016,f)
 else{
  r[1].set(.109-recoil*.142,yaw-r[0].y,-.062*f);r[2].set(-.126,-yaw*.813,.031)
 }
 if(g){
  if(h.clip==='flare')angle+=.36-.802*smooth(-.412,.476,u)
  if(h.clip==='mortar')angle-=.326
  const cross=h.clip==='volley'||m.i>3
  const tuck=shorten(a,m,h)
  arm(rig,f,-f*.114+f*.219*tuck,-.041-angle*.43-.447*tuck,.442+.114*v-recoil*.076-tuck,angle,.015*f,.176*f)
  if(cross)arm(rig,-f,f*.111-f*.174*tuck,-.096-angle*.43-.398*tuck,.50-recoil*.048-.844*tuck,angle,-.073*f,-.121*f)
  else arm(rig,-f,-f*.219,-.318,.181,.22,-f*.466,.189)
 }else{
  const rain=m.i===1||m.i===4
  const q=rain?1:smooth(-.551,.23,u)
  const up=rain?1:.24+.76*(1-q)
  arm(rig,-1,-.26+.076*q,.436*up-.121,.294*q+.09,-1.49*up-.317*elev,-.436-.172*sin(m.t*8),.21)
  arm(rig,1,-.093,.079+.254*elev,.558-.218*(1-v))
  r[3].x+=.092*recoil
 }
}

function secret(rig,a,m,d,elev){
 const {h,u,j}=d,r=rig.rot,p=rig.pos
 const s=clamp(m.t/m.last),t=m.t
 const swing=smooth(-.858,.256,u)*(1-.792*smooth(.183,1,u))
 const blast=smooth(m.last-.154,m.last+.086,m.t)
 if(m.art==='blood'){
  sword(rig,a,m,d,elev)
  if(h.final){
   const v=smooth(-.451,.629,u)
   stance(rig,mix(-.671,.633,v),mix(-1.014,.973,v),-.123+.922*v,-.286+.521*v,.03+.281*v,.338*v,-1,.322)
   arm(rig,-1,mix(-.35,.298,v),.345-.629*v,.153+.493*sin(v*PI),mix(-1.322,.482,v)-.54*elev,mix(-1.673,1.113,v),-.74,-.97)
   arm(rig,1,.256+.22*sin(PI*v),-.226+.211*sin(PI*v),.416-.941*v)
  }
 }else if(m.art==='gale'){
  const progress=smooth(.131,.943,s),turn=progress*TAU*2
  const lift=.38*sin(PI*s)
  if(h.final){sword(rig,a,m,d,elev);return}
  p[0].set(0,.889+lift,0)
  r[0].y=turn+.23
  r[1].set(.147+.073*cos(t*TAU*7),.073,-.199+.138*sin(turn))
  r[2].set(-.037,.416,.169)
  r[10].set(-.243,-.673,-.421);r[11].x=.467
  r[13].set(-1.064,.613,.372);r[14].x=1.102
  const blade=turn-.521
  arm(rig,-1,sin(blade)*.55,-.091+elev*.422,cos(blade)*.55,-.097-.427*elev+.198*sin(turn),blade,-1.373)
  arm(rig,1,-sin(blade)*.431,-.104,-cos(blade)*.431)
 }else if(m.art==='phoenix'){
  brawl(rig,a,m,d,elev)
  p[0].z+=.04*swing
  if(j>=12){
   const v=clamp((t-.948)/.397)
   p[0].y+=.604*sin(v*PI)
   r[10].x-=.432;r[11].x+=.512
  }
 }else if(m.art==='mountain'){
  if(j<2){brawl(rig,a,m,d,elev);return}
  const v=smooth(-.437,.273,u),q=sin(smooth(-1,.074,u)*PI)
  stance(rig,.082,.093,-.356+v*1.347,-.011,.01+.307*v,.171*v,-1,.365)
  for(let f of [-1,1]){
   arm(rig,f,-f*(.079+.061*v),.516-v*1.086,.102+.374*sin(v*PI),0,0,0,.101)
   const b=f<0?10:13
   r[b].x-=q*(f>0?.872:.516);r[b+1].x+=q*.828
  }
  p[0].y+=q*(h.final?1.273:.45)
 }else if(m.art==='flurry'){
  const turn=TAU*2*smooth(.07,.946,s)
  if(h.final){ranged(rig,a,m,d,elev);return}
  const tilt=.173*sin(turn)
  if(a.walk<.211)stance(rig,-.367,-.681,.09+.16*cos(turn),tilt,.113,.081,-1,.314)
  r[0].y+=turn
  r[1].y+=.391
  for(let f of [-1,1]){
   const heading=turn+f*1.124
   const v=f===(j%2?1:-1)?swing:0
   arm(rig,f,.507*sin(heading),.123*sin(turn+f)+elev*.17,.507*cos(heading),-.116*v-.186*elev,heading,.242*f)
  }
 }else if(m.art==='cannon'){
  const up=smooth(.621,.82,t),v=up*(1-blast),kick=smooth(1.083,1.183,t)
  stance(rig,.318,.19,.251-.427*kick,-.057,.123-.047*v,-.276*kick,-1,.387)
  for(let f of [-1,1]){
   arm(rig,f,-f*.123,.173+.291*v+.083*swing,.53-.239*v-.16*kick,-.53-v*.936-.076*swing,f*.044,-f*.762)
  }
 }else{
  const dark=m.art==='eclipse'
  const orbit=sin(s*PI)
  const pose=dark?1-blast:.33+.477*orbit
  stance(rig,-.256,-.612+1.048*blast,-.113+.349*blast,.087,.061,.172*blast,-1)
  p[0].y+=.074+orbit*(dark?.542:.34)
  r[10].x-=.583*orbit;r[11].x+=.646*orbit
  r[13].x+=.212*orbit;r[14].x+=.283*orbit
  arm(rig,-1,-.322-.084*orbit,.464*pose-.037,.083+.414*blast,-1.653*pose-.237*elev, -.214+.146*sin(t*8),.298)
  arm(rig,1,.517*pose-.084,.356*pose-.137+.087*swing,.273+.23*blast)
 }
}


// Whole-body character studies for the turntable, an idle flourish and
// portraits. Arm targets are relative to the shoulder, in actor space.
function flourish(rig,k,id,t,hearth=false){
 const r=rig.rot,p=rig.pos,j=sin(t*2.701),s=cos(t*1.924),v=cos(t*.894)
 const breath=j*.012
 if(k===4){
  if(id===1){
   p[0].set(.013,.931+.004*j,0)
   r[0].set(-.02,-.264,.016);r[1].set(-.057+.026*j,.176,-.037)
   r[2].set(.034+.022*s,.375+.083*v,.052)
   plant(rig,-1,-.235,.117,-.138,-.612)
   plant(rig,1,.259,.117,.146,.157)
   arm(rig,-1,-.276,-.467,.155,-1.628+.008*s,.813,-2.585,-.413)
   arm(rig,1,.007,-.397,.072,0,0,0,-.115)
   r[9].set(.326,-.381,-.433)
  }else if(id===2){
   stance(rig,.518,.937,.229+breath,.103,.113,.163,1,.337)
   arm(rig,-1,-.275,.02,.254,-.532,-.841,-1.218,-.721)
   arm(rig,1,.182,.096,.418,0,0,0,-.758)
  }else if(id===4){
   stance(rig,.116,.517,.16+breath,.011,.071,.032,-1,.293)
   r[2].set(.12-.032*s,-.177+.142*v,-.074)
   arm(rig,-1,-.262,-.311,.285,-1.254+.017*s,.489,-1.544,-.471)
   arm(rig,1,-.211,-.19,.326,0,0,0,-1.047)
  }else{
   stance(rig,-.294,-.139,.128+breath,-.01,.012,0,1,.269)
   r[2].set(.206+.014*s,.436+.068*v,-.086)
   arm(rig,-1,-.155,-.228,.321,-1.369,-.472,-1.409,-.229)
   arm(rig,1,-.12,-.071,.173,0,0,0,-1.99)
  }
  return
 }
 if(id===1){
  if(k===0){
   p[0].set(.023,.941+.006*j,-.01)
   r[0].set(0,-.441,.018)
   r[1].set(.038+.021*j,-.101-.017*s,-.054+breath)
   r[2].set(.068-.024*j,.447+.116*v,.104)
   plant(rig,-1,-.21,.117,-.19,-.94);plant(rig,1,.243,.117,.19,.081)
   if(hearth)arm(rig,-1,-.082,.043+breath,.431,-.722+.018*s,3.364+.021*v,-.174,-1.266)
   else arm(rig,-1,-.426,-.024+breath,.192,-.239+.019*s,2.189,.244,-1.312)
   arm(rig,1,.141,-.524,.093+.024*v,0,0,0,-.287)
   r[16].set(-.176,.841+.11*s,.51)
  }else if(k===1){
   stance(rig,-.211,-.226,.161+breath,-.097,-.016,.011,1,.283)
   r[2].set(-.127+.027*s,.189+.152*v,-.054)
   arm(rig,-1,-.061,.012+breath,.219,0,0,0,-.461)
   arm(rig,1,.047,-.14+breath,.413,0,0,0,-1.49)
   r[6].y=-.385;r[9].z=.364
  }else if(k===2){
   r[1].set(-.091+breath,-.17-.056*s,.079)
   r[2].set(.224-.016*j,.536+.142*v,-.079)
   p[0].y=.928
   arm(rig,-1,-.171,.109+breath,.263,-1.398-.057*s,-.432,.341,-2.124)
   arm(rig,1,.114,-.503,.014+.037*s,1.182+.077*j,.866,-.387)
  }else{
   r[1].set(-.076+breath,-.048,.094)
   r[2].set(.113-.018*j,.493+.134*v,-.112)
   arm(rig,-1,-.261,-.396+breath,.141,-1.333-.057*j,-1.034,-.296)
   arm(rig,1,.284,-.126+breath,.382,0,0,0,-1.396)
   orient(r[9],-.135,2.119,-1.416,qc)
  }
 }else if(id===2){
  if(k===0){
   stance(rig,-.624,-.816,.281+breath,.096,.077,.084,1,.307)
   arm(rig,-1,-.216,-.285,.387,.069+breath,.929,-.191,-.027)
   arm(rig,1,.046,-.234,.459,0,0,0,-.787)
   r[2].set(-.238,.762,-.163)
  }else if(k===1){
   stance(rig,-.543,-.861,.249+breath,.206,.096,.07,1,.292)
   arm(rig,-1,.074,.169+breath,.236,0,0,0,-1.71)
   arm(rig,1,.044,-.041+breath,.531,0,0,0,-1.52)
   r[2].set(-.144,.671,-.223)
  }else if(k===2){
   stance(rig,-.234,.031,.241+breath,.213,.094,.144,1,.334)
   arm(rig,-1,-.371,.015,.436,.214,-.914,-.426)
   arm(rig,1,.296,-.091,.467,.017,.572,.386)
   r[2].set(-.196,-.262,-.19)
  }else{
   stance(rig,-.442,-.723,.256+breath,-.146,.062,.03,1,.232)
   arm(rig,-1,-.243,.137,.415,-.676+breath,-1.369,.491)
   arm(rig,1,.027,-.041,.531,0,0,0,-1.61)
   r[2].set(-.149,.673,.081)
  }
 }else if(id===3){
  r[1].set(-.082+breath,-.067+.083*s,.102)
  r[2].set(-.082,.375+.143*v,-.055)
  if(k===0)arm(rig,-1,-.23,-.39,.267,.516+breath,-.654,-1.166)
  if(k===1)arm(rig,-1,.024,-.471,.157,0,0,0,-.374)
  if(k===2)arm(rig,-1,-.193,-.467,.227,1.189,-.621,-.773)
  if(k===3)arm(rig,-1,-.234,-.432,.159,-1.111,-.784,.241)
  arm(rig,1,.197+.072*s,.446+breath,.177,k===2?-1.274:0,1.041,.732,-.452)
  r[9].z=-.167+.089*j
 }
}
// A separate rest pose for the lateral view. The lead foot and shoulder
// exchange places when the character turns. The weapon stays in its hand.
function quarter(rig,k,t,side,carry){
 const r=rig.rot,p=rig.pos,j=sin(t*3.227),s=sin(t*1.883),go=side>0?1:-1
 const nose=go===1?-1:1,tilt=.023*j
 if(k===4){flourish(rig,k,go===1?1:3,t);return}
 if(k===0){
  const front=go===-1,heel=.309,braced=!carry
  const lean=(braced?.17:.101)+tilt*.669
  p[0].set(-.031*go,(braced?.851:.882)+.009*j,-.061)
  r[0].set(0,.512*nose,0)
  r[1].set(lean,.276*nose+.013*s,-.072*nose)
  r[2].set(.038-.012*j,-.319*nose+.041*s,-.096*go)
  for(let f of [-1,1]){
   let ahead=f*go===1
   plant(rig,f,.214*f,.117,ahead?heel+.03:-heel-.094,f*(ahead?.173:.965))
  }
  if(braced){
   arm(rig,-1,-.281,-.423+.011*j,front?.163:-.089,.583+tilt,front?-.457:-2.486,.181,-.646)
  }else{
   arm(rig,-1,front?-.227:-.211,(front?.018:-.03)+.006*j,front?.263:.376,(front?-.246:-.147)+.011*s,front?2.884:3.063,-.123,-2.11)
  }
  arm(rig,1,front?.116:.074,(front?-.436:braced?-.219:-.331)+.008*s,front?-.156:braced?.389:.306,0,0,0,-.251)
  r[9].z=-.093
  r[16].set(-.336+.075*j,.601*go+.06*s,.336*go)
 }else if(k===1){
  const weight=.038*sin(t*5.08)
  p[0].set(-.025*go+weight,.849+.014*sin(t*10.16),-.013-weight*1.14)
  r[0].set(0,.47*nose,0)
  r[1].set(.163+tilt,.23*nose-weight*1.01,.11*nose)
  r[2].set(-.065+.027*s,-.361*nose+.021*j,-.067*nose)
  for(let f of [-1,1]){
   let ahead=f*go===1
   plant(rig,f,.209*f,.117+(ahead?.005:.052)+.015*j,ahead?.34:-.342,f*(ahead?.113:.843),ahead?0:.189+.046*j)
   arm(rig,f,.105*f,ahead?-.047+weight:-.047-weight*.42,ahead?.412-weight*.44:.211,0,0,0,-1.726)
   r[f<0?6:9].z=f*(ahead?.263:.084)
  }
 }else if(k===2){
  const lean=-.069+.015*j
  p[0].set(-.033*go,.915+.004*j,-.059)
  r[0].set(0,.486*nose,-.036*go)
  r[1].set(lean,.269*nose+.011*s,.075*go)
  r[2].set(.172-.011*j,-.343*nose+.031*s,-.037*go)
  for(let f of [-1,1]){
   let ahead=f*go===1
   plant(rig,f,.209*f,.117,ahead?.301:-.247,f*(ahead?.062:.931))
   if(ahead)arm(rig,f,.062*f,-.411+.009*j,.264,1.096+.028*j,f*.173,f*.196,-.849)
   else arm(rig,f,.214*f,.114+.007*j,-.132,-1.331-.047*s,f*1.193,-f*.35,-2.312)
  }
 }else{
  p[0].set(-.038*go,.921+.007*j,-.068)
  r[0].set(0,.353*nose,0)
  r[1].set(-.056+tilt*.64,.298*nose+.013*s,.111*go)
  r[2].set(.073-.012*j,-.273*nose+.051*s,-.133*go)
  for(let f of [-1,1]){
   let ahead=f*go===1
   plant(rig,f,.134*f,.117,ahead?.254:-.181,f*(ahead?.114:.763))
  }
  arm(rig,-1,-.211,-.289+.011*j,go===1?-.055:.22,-.957-.016*j,go===1?-2.714:-.411,-.228,-.937)
  arm(rig,1,.12,-.113+.015*j,go===1?.368:.307,0,0,0,-1.266)
  r[9].x=-.707;r[9].y=-.46
 }
}
export function playerPose(rig,a,t,dt=1/60){
 const {pos:p,rot:r}=rig,k=rig.def.k,m=a.act
 stand(rig,t,a.ready)
 if(k===4)readyBell(rig,arm,t,a.ready||0)
 if(rig.def.ascetic)lowGuard(rig,t,a.ready||0,arm,plant)
 if(a.streetPose&&!rig.def.ascetic){
  quarter(rig,k,t,a.streetPose,false)
  if(k===0&&a.shoulder)blend(rig,a.shoulder,()=>quarter(rig,k,t,a.streetPose,true))
 }
 const face=rig.main?.uniforms.expression?.value
 if(face){
  if(rig.def.ascetic)face.y=1
  if(m||a.dash||a.air>.07||a.poseId===2)face.set(0,1)
  if(a.hurt||a.death)face.set(a.death?1:smooth(.054,.187,a.hurt),1)
 }
 if(a.poseId)blend(rig,a.poseBlend??1,()=>rig.def.ascetic&&a.poseId===1?lowGuard(rig,t,1,arm,plant,true):flourish(rig,k,a.poseId,t,a.hearth))
 blend(rig,a.walk,()=>walk(rig,a,t))
 blend(rig,smooth(0,.278,a.air),()=>suspended(rig,a))
 const goal=m?.target
 if(m){
  const d=strikeFrame(m),elev=goal?clamp(Math.atan2(goal.y+goal.air+goal.data.scale*.78-a.y-a.air-1.013,max(.965,dist(goal,a))),-.46,1.06):0
  blend(rig,d.strength,()=>{
   if(m.flight)skyPose(rig,arm,m,elev,k===2?shorten(a,m,m.hits[0]):0)
   else if(m.rush)rushPose(rig,arm,stance,m,elev,k===2?shorten(a,m,m.hits[1]):0)
   else if(k===4){
    if(m.grab)grappleBell(rig,arm,stance,m)
    else tollPose(rig,arm,stance,m,d,elev)
   }else if(m.grab)throwPose(rig,a,m)
   else if(m.art)secret(rig,a,m,d,elev)
   else if(k===0)sword(rig,a,m,d,elev)
   else if(k===1)brawl(rig,a,m,d,elev)
   else ranged(rig,a,m,d,elev)
   if(a.air>.18&&k!==1&&!m.flight){
    r[10].x+=.291;r[11].x+=.53
    r[13].x-=.363;r[14].x+=.573
   }
  })
  if(m.arc){
   let jump=sin(PI*clamp((m.t-.017)/(m.first+(m.i===3?-.017:.14))))*m.arc
   p[0].y+=jump
  }
  if((m.i===1||m.i===4||m.i===5)&&(k<2||k===4&&m.i===1)&&goal){
   let spring=clamp((goal.air-.3)*.447)*d.strength
   p[0].y+=spring;r[10].x+=spring*.31;r[11].x+=spring*.796;r[13].x-=spring*.664;r[14].x+=spring*.674
  }
 }
 if(a.dash){
  blend(rig,smooth(0,.082,a.dash),()=>{
   stance(rig,-.374,-.701,.911,.163,.277,.221,1)
   r[10].set(.216,-.311,-.197);r[11].x=.468
   const j=smooth(.038,.21,a.dash)
    if(k===0){
     arm(rig,-1,-.168,-.236-.067*j,-.446,.129+.059*j,-2.814+.067*j,.226,.271)
     arm(rig,1,.137,-.142,.309,-.042,.212,-.23)
    }else if(k===1){
     r[1].x-=.073;r[2].x-=.046
     arm(rig,-1,-.294,-.297,-.223,0,0,0,.31)
     arm(rig,1,-.177,.117,.308,0,0,0,-.938)
    }else if(k===2){
     r[0].y+=.186;r[2].x-=.086
     arm(rig,-1,-.324,-.357,-.302,.703,-2.721,-.119,.31)
     arm(rig,1,.211,.029,.419,.027,.127,.521,-.527)
    }else if(k===4){
     r[1].x-=.191
     arm(rig,-1,-.347,-.216,-.326,.042,-2.471,-1.593,.169)
     arm(rig,1,.132,.037,.464,0,0,0,-1.09)
    }else{
     r[1].x-=.208;r[2].x+=.111
     arm(rig,-1,-.197,-.279,-.407,-.197,-2.772,.133,.237)
     arm(rig,1,.33,.138,.184,0,0,0,-.719)
    }
  })
 }
 if(a.hurt||a.death){
  blend(rig,a.death?1:smooth(0,.21,a.hurt),()=>{
   stance(rig,-.33,-.67,-.416,.216,.12,-.127,1)
   r[2].x=-.243;r[4].x=.324;r[7].x=.877;r[8].x=-.306
   r[21].x=.189
   if(a.death){
    const v=smooth(0,.673,a.death)
    r[0].x=-v*1.62;p[0].y=mix(.793,.179,v)
    r[1].x+=v*.537;r[2].x+=v*.31
   }
  })
 }
 const force=clamp(a.walk+.581*(m?1:0)+a.dash*8+.24*a.air)
 for(let j=0;j<3;j++){
  let v=r[16+j]
  v.x=mix(v.x,-.126+.182*sin(t*11.1-j*.73),force)
  v.y=mix(v.y,.283+.24*cos(t*7.376-j*.84),force)
  v.z+=.11*force*sin(t*9.218+j)
 }
 r[19].x+=.387*force+.078*force*sin(t*9.97)
 r[20].x+=.481*force+.093*force*cos(t*8.93)
 r[3].x+=.17*force*sin(t*10.1)
 // Dampen the first two frames of a cancelled pose to prevent hard snaps at the shoulder.
 if(k===4){
  const active=m?strikeFrame(m).strength:0
  const offset=mix(a.poseId||a.streetPose?0:a.walk>.31?.219:.183+.094*a.ready,m?.haft??.517,active)
  rig.slideZ=!rig.fresh||!dt?offset:mix(rig.slideZ||0,offset,1-Math.exp(-dt*34))
  p[23].z=rig.slideZ
 }
 if(rig.def.ascetic)trailingLinks(rig,t,dt,force)
 if(k===0||k===3||k===4)desired(rig)
 if(!rig.history)rig.history=r.map(q=>new T.Quaternion())
 const fade=dt>0?1-Math.exp(-dt*(m?68:41)):1
 for(let j=0;j<23;j++){
  let h=rig.history[j];rot(qa,r[j])
  if(!rig.fresh||j===21||j===22||j>=10&&j<16)h.copy(qa)
  else h.slerp(qa,fade)
  apply(h,r[j])
 }
 if(k>=0&&k<=4)carry(rig,dt,a)
 if(k===4&&m&&!m.grab&&!a.death&&!a.dash&&!a.hurt&&
  (m.i===0||m.i===3||m.art==='caldera'||['anvil','plunge'].includes(m.hits[0].clip))){
  steady(rig,strikeFrame(m).strength)
 }
 rig.fresh=true
 if(rig.mantle)folds(rig,t,a,dt)
 rig.update()
}

export function runPostRoad(rig,a,t,prepared=false){
 if(!prepared)stand(rig,t,0)
 blend(rig,a.walk,()=>{
  if(prepared)stand(rig,t,0)
  walk(rig,a,t)
  const r=rig.rot,q=sin(a.stride),h=smooth(0,.81,a.air)
  r[4].set(.22-.67*q-.59*h,0,-.171-.368*h);r[5].x=-1.221+.26*q
  r[7].set(.22+.67*q,0,.184+.53*h);r[8].x=-1.311-.18*q
  r[10].x-=.45*h;r[14].x+=.61*h
 })
 rig.update()
}

// The fist catch aims both arms at the victim in shoulder space. The
// collision solver may stop the throw short of its intended landing.
const reachPt=V()
function gripAt(rig,a,f,u){
 const r=rig.rot,p=rig.pos,s=rig.def.scale
 const x=(u.x-a.x)/s,z=(u.z-a.z)/s
 const radius=u.radius/s
 const handX=x*cos(a.yaw)-z*sin(a.yaw)+f*radius*.588
 const handZ=x*sin(a.yaw)+z*cos(a.yaw)-radius*.612
 const handY=(u.y+u.air-a.y+(u.data.form==='gob'?.647:u.data.form==='hermit'?.502:u.data.form==='spider'?.531:.867)*u.data.scale)/s
 reachPt.copy(p[f<0?4:7]).applyQuaternion(waist(r,qd))
 reachPt.add(X.copy(p[1]).applyQuaternion(rot(qa,r[0]))).add(p[0])
 arm(rig,f,handX-reachPt.x,handY-reachPt.y,handZ-reachPt.z,0,0,0,-.36)
}
function throwPose(rig,a,m){
 const r=rig.rot,t=m.t
 const ready=smooth(0,m.first,t),p=clamp((t-m.first)/(m.last-m.first))
 const v=sin(p*PI),hit=smooth(.65,1,p),settle=smooth(m.last,m.last+.185,t)
 const b=m.braced
 switch(m.k){
  case 0:{
   const l=smooth(.024,.548,p),s=smooth(.588,.999,p)
   const yRot=-.47-.271*ready+.37*l+.92*s
   stance(rig,yRot*.61,yRot,.463*ready-.711*l+.953*s-.164*settle,-.164+.216*l,.161*ready-.198*l+.258*s,.089*ready-.071*l+.176*s,-1,.329)
   const pitch=.351-1.457*l+(b?1.27:1.773)*s
   arm(rig,-1,-.193+.207*ready+.179*s,-.361*ready+.837*l-.794*s,.461*ready-.173*l+.296*s,pitch,-.154+.239*s,-.337+.11*s,-.27)
   arm(rig,1,.247+.136*v,-.314+.268*v,.127-.466*s)
   r[2].x-=.123*v
   break
  }
  case 1:{
   const turn=smooth(.352,.968,p)
   const lift=b?.342*v:sin(PI*smooth(.028,.928,p))
   const squeeze=.331+.326*ready+.158*lift-.423*turn
   stance(rig,-.207+.244*v,.363-.942*lift+.187*hit,.314+.314*ready-.934*lift+.261*hit,-.155-.273*lift,
    .16*ready-.173*lift+.083*turn,.061*ready+.154*turn,1,.292)
   r[2].y+=.412*lift
   for(let f of [-1,1]){
    if(m.bound)gripAt(rig,a,f,m.bound)
    else arm(rig,f,-f*.013-f*.062*lift,-.331*ready+.68*lift-.118*hit,.611*squeeze+.139)
   }
   break
  }
  case 2:{
   const knee=smooth(.048,.427,p)*(1-smooth(.462,.876,p)),aim=smooth(.381,.844,p)
   const recoil=sin(PI*clamp((t-m.last+.011)/.14))
   stance(rig,-.231+.186*knee,-.314+.53*knee+.487*aim,.297-.571*knee-.314*aim-.16*recoil,.106+.088*knee,.105-.066*knee,.074+.074*knee,-1,.19)
   r[10].x=mix(r[10].x,-2.103,knee);r[10].z=mix(r[10].z,.031,knee);r[10].y*=1-knee;r[11].x=mix(r[11].x,2.19,knee)
   r[12].x+=.343*knee
   for(const f of [-1,1]){
    const pitch=.103-.442*aim-.194*recoil
    arm(rig,f,f*(.286-.356*aim),-.218+.324*aim+.114*recoil,.274+.344*aim-.096*recoil,pitch,-f*.043,f*(1.078-.735*aim))
   }
   break
  }
  case 3:{
   const angle=.813*v-.289*hit,twist=.254+.761*v-.84*hit
   stance(rig,twist*.62,twist,.171-.419*v+.341*hit,.079+.193*v,.093-.077*v+.119*hit,.126*hit,-1,.278)
   const z=-.371-.987*v+.431*hit
   arm(rig,-1,-.101+.409*v,-.136+.513*v-.118*hit,.408-.309*v+.084*hit,z,angle,-.29)
   arm(rig,1,.416*sin(angle)-.081,.024+.198*v-.14*hit,.548*cos(angle))
   r[2].y+=.213*v
   break
  }
 }
}

// Solve the off-hand from the actual post-blend shaft. The palm may slide
// along the handle, and releases it when the leading arm reaches full span.
const shaftQ=new T.Quaternion(),chestQ=new T.Quaternion(),handQ=new T.Quaternion(),goalQ=new T.Quaternion()
const origin=V(),lead=V(),shoulder=V(),toward=V(),axial=V(),radial=V(),normal=V()
function steady(rig,factor){
 const r=rig.rot,p=rig.pos
 origin.copy(p[0]).add(toward.copy(p[1]).applyQuaternion(rot(qa,r[0])))
 waist(r,chestQ)
 shoulder.copy(p[7]).applyQuaternion(chestQ).add(origin)
 shaftQ.copy(chestQ);lead.copy(origin)
 for(let i of [4,5,6,21]){
  lead.add(toward.copy(p[i]).applyQuaternion(shaftQ))
  shaftQ.multiply(rot(qa,r[i]))
 }
 axial.set(0,0,1).applyQuaternion(shaftQ)
 radial.subVectors(shoulder,lead)
 const pos=clamp(axial.dot(radial),.213,.386)
 lead.addScaledVector(axial,pos)
 radial.addScaledVector(axial,-radial.dot(axial)).normalize()
 normal.crossVectors(radial,axial)
 toward.subVectors(lead,shoulder).addScaledVector(radial,.091).addScaledVector(normal,.025)
 const k=factor*(1-smooth(.547,.667,toward.length()))
 if(k<.002)return
 handQ.setFromRotationMatrix(axes.makeBasis(normal,radial,axial))
 blend(rig,k,()=>{
  arm(rig,1,toward.x,toward.y,toward.z,0,0,0,-1.211)
  goalQ.copy(qc).invert().multiply(handQ)
  apply(goalQ,r[9])
 })
}


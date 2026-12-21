import {TAU,PI,sin,cos,max,mix,clamp,smooth} from './math.js'
// Weight passes through the planted leg first. The shoulder, wrist and head
// of the hammer follow the hips by successively larger fractions of a beat.
export function readyBell(rig,arm,t,ready){
 const r=rig.rot,s=sin(t*2.92),v=cos(t*2.017)
 r[0].y=-.234-.237*ready;r[1].y=.139-.101*ready
 r[1].x=-.026+.215*ready+.017*s
 r[2].y=.104+.316*ready;r[2].x=.031-.084*ready
 arm(rig,-1,-.193-.133*ready,-.386+.116*ready,.189+.097*ready,
  -.921+.745*ready+.063*v,-.583-.629*ready,-1.51+.554*ready,-.543)
 arm(rig,1,.117-.225*ready,-.47+.352*ready,.008+.332*ready+.036*s,0,0,0,-.338)
}
export function marchBell(rig,arm,a){
 const r=rig.rot,q=sin(a.stride),s=cos(a.stride)
 r[1].x-=.157;r[1].y*=.55
 r[2].y*=.68
 arm(rig,-1,-.316,-.316+.063*s,-.116+.081*q,.197+.044*q,-2.511-.153*s,-1.29,-.414)
 r[8].x-=.071
}
export function grappleBell(rig,arm,stance,m){
 const p=clamp((m.t-m.first)/(m.last-m.first))
 const catchUp=smooth(0,.222,m.t),up=smooth(.056,.442,p),impact=smooth(.334,.689,p),glide=smooth(.597,1,p)
 const theta=-.753-.882*up+2.189*impact+.551*glide
 stance(rig,theta*.521,theta,.427-.677*up+.614*impact,-.148+.328*impact,.12-.117*up+.133*impact,.232*impact,-1,.34)
 const reach=.271+.267*impact
 arm(rig,-1,reach*sin(theta),-.211+.369*up-.199*impact,reach*cos(theta),-.188+.29*up-.396*impact,theta,-1.416,-.387)
 arm(rig,1,-.143+.179*glide,-.231+.537*up-.631*impact,.316+.139*catchUp-.278*impact,0,0,0,-1.05)
}
export function tollPose(rig,arm,stance,m,d,elev){
 const {h,j}=d,r=rig.rot,t=m.t,q=t-m.first
 const lift=max(0,elev)*.851
 const heavy=(land,force=1)=>{
  const up=smooth(0,land*.493,t),down=smooth(land-.193,land-.023,t),hit=smooth(land-.147,land-.014,t),recover=smooth(land+.062,land+.297,t)
  const torque=-.79*up+1.269*down,low=.017-.118*up+.383*hit-.169*recover
  stance(rig,torque*.58,torque,-.438*up+1.337*down-.436*recover,.094-.213*down,low,.258*down,-1,.359)
  const y=-.141+.637*up-.746*down+.102*recover
  arm(rig,-1,-.122+.213*down,y,.149+.309*down,-2.49*up+(2.49+.883*force)*hit-.349*recover,
   -.424+.36*down,-.172-.127*recover,-.817)
  arm(rig,1,-.207,.381*up-.649*down,.13+.342*down,0,0,0,-.636)
 }
 if(m.art==='aurora'||m.i===4){
  const dawn=m.art==='aurora'
  const s=clamp(t/m.last),reach=smooth(.04,.433,s),hit=smooth(.661,1.035,s)
  const beat=sin((t-m.first)*TAU/(dawn?.14:.157))
  const a=.24-.83*reach+1.137*hit
  stance(rig,a*.582,a,-.269*reach+.836*hit,-.118+.146*hit,.043+.204*hit-.088*reach,.118*hit,-1,.362)
  r[2].x-=.253*reach-.439*hit
  arm(rig,-1,-.317+.251*hit,.601*reach-.204-.582*hit+.037*beat,.128+.287*hit,
   -.267-1.277*reach+2.117*hit,-.981+.939*hit,-1.073+.812*hit,-.481)
  arm(rig,1,.212-.237*reach+.352*hit,-.19+.431*reach-.57*hit,.221+.211*reach-.339*hit,0,0,0,-.57)
  r[9].x=-.607+.13*beat
 }else if(m.art==='caldera'){
  // Two distinct blows. The second stays buried while the fault propagates.
  const second=smooth(.374,.678,t),first=smooth(.085,.281,t),retract=smooth(.346,.551,t)
  const fall=first-retract+second,impact=first*(1-retract)+smooth(.59,.728,t)
  const turn=.569-.893*first+.867*retract+.479*second
  const shock=smooth(.811,1.234,t)*sin(t*38.71)
  stance(rig,turn*.441,turn,-.347+fall*1.16-.158*shock,.128-.227*second,.233*impact,.209*impact,-1,.37)
  arm(rig,-1,-.161+.193*fall,.412-.681*fall+.03*shock,.124+.363*fall,-2.126+2.783*fall,.147+.057*first-.349*second,-.343,-.431)
  arm(rig,1,-.22,.406-.638*fall,.187+.266*fall,0,0,0,-.419)
 }else if(h.clip==='quarry'||h.clip==='anvil'||h.clip==='plunge'){
  heavy(m.first,h.clip==='anvil'?.934:1)
 }else if(m.i===2){
  const circle=smooth(.017,m.last+.019,t),s=sin(circle*PI),turn=TAU*circle
  const eye=turn-TAU
  stance(rig,-.416+.476*circle,-.781+.956*circle,.344,.194*sin(turn),.121+.09*s,.134*circle,1,.303)
  r[0].y+=turn
  r[2].y+=.231*sin(turn)
  const phi=eye-.875+.897*circle
  arm(rig,-1,.516*sin(phi),-.217+.296*circle,.516*cos(phi),.241-.34*circle-.632*circle**5,phi-.564+.492*circle,-1.61,-.646)
  arm(rig,1,-.422*sin(phi),-.162,-.441*cos(phi),0,0,0,-.723)
 }else if(m.i===0){
  const wind=smooth(.06,.268,t),v=smooth(-.063,.169,q),s=smooth(-.137,.144,q)
  stance(rig,-.423+.616*s,-.659+.98*s,.591-.866*s+.077*wind,-.203+.301*v,.198-.289*s,.213*s,-1,.298)
  arm(rig,-1,-.02+.298*s,-.468+.852*v,.372+.196*sin(v*PI),.771-1.976*v,-.046+.47*v,-.114,-.512)
  arm(rig,1,-.137+.38*s,-.021-.288*s,.423-.268*s,0,0,0,-.293)
 }else{
  const surf=m.i===1,drive=h.clip==='drive'
  const f=h.clip==='backhand'||surf&&j===1?-1:1
  const dt=t-h.t
  const spin=smooth(surf?-.11:-.151,surf?.116:.151,dt)
  const turn=smooth(surf?-.166:-.213,surf?.071:.119,dt)
  const swing=(spin-.5)*f
  const a=(turn-.5)*(surf?1.427:1.916)*f
  const theta=swing*(drive?1.537:surf?2.621:3.462)
  const surge=sin(PI*spin)
  stance(rig,a*.607,a,.193+.156*surge-.24*lift,-a*.221,.076+.04*surge,.142*surge,-f,.29)
  const reach=drive?.603:.528
  arm(rig,-1,.095+reach*sin(theta*.927),-.224+lift*.299+.091*swing,reach*cos(theta*.947),
   mix(.243,-.053,spin)-lift*.682+f*.113,theta,-1.427+.213*f,-.787)
  arm(rig,1,.214-.227*sin(theta),-.126-.192*surge,.247-.391*turn,0,0,0,-.993)
 }
}


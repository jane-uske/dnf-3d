// A full-volume coach horse. The profile painting is also the cutting guide for
// the flanks. Separate transverse, barrel and jaw rings keep it rounded end-on.
import {V,PI,HALF,TAU,sin,cos,atan2,max,mix,sqrt,abs,hypot,clamp,smooth,rng,tint} from './math.js'
import {Rig,groundShade,placeRig,lock} from './rig.js'
import {Pen} from './mesh.js'
const S=.002142,Y=p=>(1014-p)*S,Z=q=>(782-q)*S
const leather=0x532b27,line=0x261824,edge=0xb56730,gold=0xffc255,shine=0xffe19a
const black=0x211723,blue=0x494065,red=0xbc3326
const sides=[1,-1]
const at=(a,u,v)=>[a*S,Y(v),Z(u)]
const axis=([j,b,c])=>V(...at(j,b,c))
// Each section specifies screen height, near and far longitudinal extent, width
// at the centre, then optional texture cuts. Neither side has a camera constraint.
function crossSection(p,x,sections,n=20,opt={}){
 const {tinting=1,tilt=0,face=false}=opt
 p.grid(n,sections.length-1,(t,z,i,j)=>{
  const [y,u,v,r,tx=u+3,vx=v-3,ty=y,dx=0]=sections[j]
  const a=t*TAU,s=sin(a),c=cos(a)
  const ix=mix(v,u,(c+1)/2)
  const stripe=face&&{81:181,100:174,122:158,143:148,169:134,184:126,201:116,213:109,219:105,228:101}[y]
  const uv=stripe&&c>0?mix(stripe,mix(vx,tx,.5),(1-c)**.804):mix(vx,tx,(c*.968+1)/2)
  const shade=(.869+.15*abs(s)**.42)*tinting
  p.v(S*(x+dx+s*r),Y(y+c*tilt),Z(ix),uv/1536,1-ty/1024,30,tint(0xffffff,shade))
 },true)
}
function barrel(p){
 const slices=[
  [332,423,464,1,368],[344,365,503,62,368],[362,339,526,92,374],
  [384,308,546,116],[414,277,560,138],[463,252,569,150],
  [503,236,578,157],[556,235,578,155],[631,261,573,159],
  [694,289,577,161],[747,295,575,157],[788,290,564,153],[843,280,543,149],
  [899,266,520,136],[944,255,509,133],[970,247,510,143],
  [1009,243,528,158],[1051,245,541,167],[1101,256,552,162],
  [1148,272,542,149],[1172,290,515,134],[1196,307,488,110],
  [1213,334,450,80],[1222,365,413,49,1209],[1228,381,393,1,1211]
 ]
 p.grid(36,slices.length-1,(u,v,i,j)=>{
  const [cx,high,low,r,tx=cx]=slices[j],q=u*TAU,c=cos(q),s=sin(q)
  const y=high+(low-high)*(.5-c*.5)
  const ty=mix(high+8,low-7,.5-c*.5)
  const muscle=1+.056*c+.062*cos(q*3+1.44)*smooth(500,353,cx)+.042*cos(q*4)*smooth(916,1157,cx)
  p.v(r*s*S*muscle,Y(y),Z(cx),tx/1536,1-ty/1024,30,tint(0xffffff,(.958+.073*c)*(.932+.083*abs(s)**.4)))
 })
}
function crest(p,rand){
 crossSection(p,0,[
  [40,242,312,15,247,313,49],[51,209,357,47],[82,214,432,68],
  [116,221,487,72],[162,237,516,82],[198,255,561,86],[232,283,604,96],
  [275,301,648,111],[318,322,644,123],[364,341,599,117],[411,361,546,105],[449,386,478,32]
 ],26)
 // A comb of tapered, bent clumps along the crest and shorter loose locks.
 for(let i=0;i<24;i++){
  const t=i/24.0,q=230+329*t,j=28+225*t*t+11*t
  const h=rand(35,90),dx=rand(-16,16)
  const side=i%3===0?-1:1
  const col=[black,0x342433,0x251b2c,0x3c2d38][i%4]
  lock(p,[
   [...at(dx,q,j+19),.012],
   [...at(dx+side*25,q+21,j+2),.046],
   [...at(dx+side*59,q+43,j+16),.053],
   [...at(dx+side*(73+43*t),q+59,j+43),.039],
   [...at(dx+side*(82+40*t),q+56,j+h),.014],
   [...at(dx+side*(79+47*t),q+71,j+h+18),0]],
   col,i%2?blue:0x815048,8,[0,1,0])
 }
}
function ear(p,s){
 // Outer ridge and pink-brown underside.
 const data=[[0,0,0,.017,.018],[0,.038,-.023,.027,.03],[s*.006,.083,-.023,.021,.016],[s*.016,.123,-.018,.009,.007],[s*.018,.135,-.013,.001,.001]]
 p.tube(data,0x3f1b19,23,10,1,1,[1,0,0])
 p.tube(data.map(([x,y,z,r,w])=>[x,y,z+w-.004,r*.787,w*.213]),0x925239,0,9,1,1,[1,0,0])
}
function cheek(p,rand){
 crossSection(p,0,[
  [48,180,237,18,186,228,56],[63,161,266,36,174,251,68],
  [81,153,281,53,157,273],[100,153,289,57],[122,146,282,60],
  [143,137,277,62,143,268],[169,122,278,58],[184,114,275,53],[201,104,258,49],
  [213,99,239,44,106,231],[219,96,210,41,101,197],
  [228,92,193,38,97,173],[241,90,174,39],[255,94,161,38],
  [269,99,156,32],[279,108,152,23,111,146],[286,124,142,6,119,146,281],[288,131,134,1,117,142,280]
 ],30,{face:true})
 // The forelock is split clear of the eyes; the bridle runs behind their rims.
 for(let i=-3;i<=3;i++){
  const f=rand(-.86,1.1),j=rand(26,47)
  lock(p,[[...at(8*i+21,224,52),.017],[...at(8*i+15,193,44+f*9),rand(.024,.039)],[...at(8.72*i,162+f*9,54+f*12),.033],
   [...at(11.72*i-10,148+f*6,68+j*.47),.021],[...at(14*i+2,137+f*7,70+j),.012],[...at(15*i-9,135+15*f,77+j),0]],black,i%2?0x423251:0x654639,7,[0,1,.1])
 }
 // The bridge uses one continuous blaze, with the painted eyes on the cheeks.
 const harness=(rows,c=leather,r=.014)=>p.tube(rows.map(d=>[...at(...d),r]),c,0,9)
 for(let s of sides){
  // Muzzle, lip, leather cheek pieces, bit ring and gilded sockets.
  p.sphere(...at(27*s,104,245),.014,.022,.018,0x22151d,0,11,7)
  p.sphere(...at(36*s,109,243),.003,.005,.011,0x865344,0,8,6)
  harness([[0,95,259],[21*s,107,265],[32*s,124,266],[31*s,153,261]],line,.0037)
  harness([[39*s,144,244],[53*s,176,202],[61*s,211,165],[63*s,242,136],[59*s,252,93],[29*s,238,62],[0,222,43]])
  harness([[43*s,142,242],[58*s,181,196],[67*s,211,161],[67*s,242,134],[65*s,252,93],[34*s,238,62],[0,222,41]],edge,.004)
  harness([[0,135,132],[33*s,154,103],[46*s,179,88],[52*s,217,81],[57*s,261,103]],leather,.011)
  harness([[0,103,198],[22*s,110,202],[42*s,125,207],[49*s,169,222],[34*s,180,228],[0,186,228]],leather,.016)
  harness([[0,99,201],[22*s,105,206],[45*s,125,211],[51*s,168,225],[31*s,181,233]],gold,.004)
  for(let [x,u,v] of [[54,167,209],[61,249,128],[54,228,82],[42,127,208]]){
   p.sphere(...at(x*s,u,v),.015,.019,.021,gold,20,11,8)
   p.sphere(...at((x+6)*s,u,v),.006,.008,.009,0xfbeed1,20,8,6)
  }
  p.matrix(...at(s*44,140,246),0,HALF,0,1,()=>p.hoop(0,0,0,.038,.0071,shine,20,18))
 }
}


// A shoulder, carpus, fetlock and pastern per leg. The rear hock folds in
// the opposite direction to the carpus. Each joint has an overlapping cuff.
const front=[
 [[433,457,512,28,459,515],[486,438,549,56],[538,441,558,53],[579,451,546,45],[616,460,539,36],[696,475,536,25],[731,478,544,26],[749,481,540,22],[764,493,525,9]],
 [[686,487,526,13],[715,479,538,21],[737,475,543,27],[755,481,540,25],[785,493,536,20,499,532],[853,498,543,18,504,535],[897,493,550,23,503,542],[918,495,545,23],[934,500,538,8]],
 [[872,508,537,11],[887,497,543,21],[907,493,550,28],[928,488,544,27,499,537],[944,480,529,21,493,526],[966,465,521,24,480,517],[981,464,529,27,477,520],[987,468,517,12,473,514]],
 [[957,485,518,18],[963,473,521,24],[975,464,529,32],[987,457,534,34],[1004,448,530,38],[1013,445,526,39,453,524,1006],[1014,456,519,2,463,510,1005]]
]
const rear=[
 [[457,1067,1163,44],[490,1031,1182,62],[542,1037,1179,57],[576,1074,1179,46],[641,1119,1201,34],[682,1133,1222,31],[703,1141,1218,30],[729,1148,1216,25],[746,1170,1211,12]],
 [[677,1154,1203,17],[700,1141,1218,31],[737,1156,1220,30,1164,1214],[773,1166,1215,19,1174,1211],[822,1173,1217,19,1181,1212],[880,1173,1226,21,1182,1214],[911,1169,1232,27],[934,1172,1219,19],[940,1179,1213,8]],
 [[877,1177,1216,14],[900,1171,1227,23],[915,1168,1230,29],[933,1160,1217,29,1173,1213],[946,1155,1207,24,1168,1206],[957,1145,1203,27,1157,1201],[977,1141,1204,33,1154,1199,965],[987,1151,1201,19,1161,1198,962]],
 [[956,1162,1190,18,1159,1197],[970,1144,1203,30,1152,1203,973],[984,1136,1214,37],[1002,1129,1210,42],[1013,1126,1203,43,1131,1206,1007],[1014,1139,1199,2,1140,1196,1007]]
]
const jointsF=[[475,489],[508,734],[520,910],[495,978]],jointsR=[[1111,524],[1181,708],[1198,914],[1175,978]]
function leg(p,joint,back,s){
 const rows=back?rear:front,x=(back?92:88)*s
 const frames=back?jointsR:jointsF
 const N=8+(s===-1?4:0)+(back?8:0)
 for(let k=0;k<4;k++){
  joint(N+k,k?N+k-1:0,[x,...frames[k]],()=>{
   crossSection(p,x,rows[k],k===0?18:14,{tinting:back&&k===1&&s===1?.693:.993})
   if(k===3){
    const x1=back?1166:484
    p.rings(...at(x,x1,1011),[[-.006,0],[-.006,.077,.081],[-.001,.08,.086],[.002,.078,.086],[.002,.011,.021]],0x4d3844,20,16)
   }
  })
 }
}
function tuft(p,id,rand){
 const parts=[
  [[265,1149,1216,12,1157,1205,279],[268,1158,1256,43,1168,1256,276],[286,1164,1304,61,1184,1298],[336,1191,1358,67,1220,1347],[411,1223,1385,66,1232,1373],[478,1231,1391,69,1239,1378],[536,1236,1396,61,1244,1381]],
  [[426,1234,1362,55,1247,1361],[499,1227,1391,68,1241,1382],[551,1223,1401,71,1241,1383],[619,1231,1395,76,1243,1387],[715,1268,1410,63,1276,1398],[780,1269,1394,59,1276,1386]],
  [[689,1267,1397,55,1281,1381],[763,1259,1413,59,1273,1394],[864,1297,1441,64,1312,1424],[929,1315,1421,49,1323,1410],[977,1291,1386,26,1317,1381],[999,1254,1318,2,1303,1347,987]]
 ]
 crossSection(p,0,parts[id],20)
 for(let j=0;j<7;j++){
  const angle=TAU*j/7+.11,x=sin(angle),z=cos(angle)
  const rows=parts[id]
  const pts=rows.map(([y,lo,hi,r],i)=>{
    const top=i===0,last=i===rows.length-1,adj=top?.74:1.035
    return [...at(x*r*adj+rand(-7,7),mix(lo,hi,.52+adj*.49*z),y+rand(-21,20)),last?0:top?.017:rand(.018,.039)]
  })
  lock(p,pts,j%3?black:0x4d2823,j%3?blue:0x874032,7,[x,0,z])
 }
}
function trace(p){
 // The vertical belly surcingle is elliptical. Trace rings sit outside the skin.
 for(let [u,w,d,r] of [[629,.028,.356,.346],[761,.019,.32,.31]]){
  for(let edgeMark of [-1,0,1]){
   const points=[]
   for(let i=0;i<=36;i++){
    const a=i*TAU/36
    points.push([sin(a)*(d+.012),Y(u<700?414:434)+(r+.026)*cos(a),Z(u)+edgeMark*w*.976,edgeMark?.0041:.016,edgeMark?.0041:w])
   }
   p.tube(points,edgeMark?edge:leather,0,9,1,1,[1,0,0])
  }
 }
 for(let s of sides){
  const wrap=(u,c,r=.029)=>p.tube(u.map(([x,y,z,sz])=>[...at(x*s,y,z),sz??r]),c,0,9)
  wrap([[0,334,438],[64,343,439],[111,367,438],[148,411,433],[160,469,428],[162,570,413],[177,633,416],[167,777,418],[139,926,397],[174,1057,395],[151,1158,406],[100,1208,419],[0,1228,417]],leather,.027)
  wrap([[0,329,436],[68,339,435],[116,367,434],[154,411,429],[165,469,424],[168,570,410],[185,633,410],[171,777,412],[146,926,391],[179,1057,393],[155,1158,402],[105,1209,414],[0,1232,413]],gold,.006)
  const collar=[[0,324,425],[46,330,421],[85,351,403],[108,371,383],[127,391,353],[136,420,321],[136,452,296],[129,484,268],[109,520,245],[83,548,233],[54,567,222],[0,578,216]]
  wrap(collar,0x382027,.044)
  wrap(collar.map(([x,u,v])=>[x+7,u-9,v-9]),red,.024)
  wrap(collar.map(([x,u,v])=>[x+14,u-14,v-2]),gold,.006)
  for(let [x,u,v,size] of [[166,441,321,.039],[174,455,428,.048],[188,630,414,.041],[177,762,416,.03],[187,1051,395,.033]]){
   p.sphere(...at(x*s,u,v),.013,size,size,0xb8752f,20,14,9)
   p.sphere(...at((x+5)*s,u,v),.012,size*.75,size*.75,shine,20,12,8)
  }
  p.matrix(...at(197*s,631,440),0,HALF,0,1,()=>p.hoop(0,0,0,.041,.0081,gold,20,18))
 }
}
let source
export function courser(){
 if(source)return source
 const p=new Pen(),rand=rng(984)
 const joints=Array(32).fill(0),pos=Array.from({length:32},()=>V()),offset=pos.map(v=>v.clone())
 function joint(n,parent,origin,body){
  joints[n]=parent
  const pt=offset[n]=axis(origin)
  pos[n].copy(pt).sub(offset[parent])
  p.bone=n
  p.matrix(-pt.x,-pt.y,-pt.z,0,0,0,1,body)
 }
 barrel(p)
 trace(p)
 joint(1,0,[0,477,363],()=>crest(p,rand))
 joint(2,1,[0,240,114],()=>cheek(p,rand))
 for(let s of sides){
  joint(s===1?3:4,2,[s*30,214,65],()=>{
   const q=at(s*30,214,65)
   p.matrix(...q,0,0,-s*.21,1,()=>ear(p,s))
  })
  leg(p,joint,false,s);leg(p,joint,true,s)
 }
 ;[[1183,311],[1311,471],[1336,748]].forEach(([u,v],i)=>joint(i+5,i?i+4:0,[0,u,v],()=>tuft(p,i,rand)))
 source={skin:'rouan',geo:p.toGeo(),pos,joints,scale:1,ink:.0036}
 return source
}


// Distance sets the trot phase. The hoof moves backwards at road speed during
// stance. In the swing phase it curls under the body and overtakes the chest.
// Two independent IK pairs prevent a pitched road from leaving legs in midair.
const stride=2.57,contact=.356
function placeLeg(r,b,phase,amount,field,bob,rest){
 const back=b>=16,orig=r.def.pos
 const pos=r.pos,rot=r.rot,A=pos[b],B=pos[b+1],C=pos[b+2]
 const d1=hypot(B.y,B.z),d2=hypot(C.y,C.z)
 const swing=clamp((phase-contact)/(1-contact)),s=sin(PI*swing),cycle=s*s
 const zShift=phase<contact?stride*(contact*.5-phase):
  stride*(-.5*contact*cos(swing*PI)-(1-contact)*sin(swing*TAU)/TAU)
 const forward=mix(rest,zShift,amount)
 const lift=cycle*amount
 const hoofY=field(A.x,orig[b].z+B.z+C.z+forward)+lift*(back?.246:.312)
 const Y=B.y+C.y+hoofY-bob,Z=B.z+C.z+forward
 // Permit a small sliding excursion of the scapula or stifle under the barrel.
 const slide=forward*(back?.249:.322)
 A.z+=slide
 A.y+=hoofY*(1-lift)*.275-bob*.352
 const Zto=Z-slide,Y0=Y-A.y+orig[b].y
 const reachable=d1+d2-.00008
 const Yto=max(Y0,-sqrt(max(.0001,reachable*reachable-Zto*Zto)))
 A.y+=Y0-Yto
 const L=clamp(hypot(Zto,Yto),abs(d1-d2)+.0001,reachable)
 const aim=atan2(-Zto,-Yto),sign=back?1:-1
 const angle1=Math.acos(clamp((d1*d1+L*L-d2*d2)/(2*d1*L),-1,1))
 const angle2=Math.acos(clamp((d2*d2+L*L-d1*d1)/(2*d2*L),-1,1))
 const upper=rot[b].x=aim+sign*angle1-atan2(-B.z,-B.y)
 const lower=rot[b+1].x=aim-sign*angle2-atan2(-C.z,-C.y)-upper
 const curl=lift*(.46+.693*cos(swing*PI))
 rot[b+2].x=curl-upper-lower
 rot[b+3].x=curl*.51
}
export function poseHorse(r,t,meters,f,field,look=0){
 r.reset()
 const theta=meters/stride,ang=theta*TAU,d=cos(ang*2-1.897),q=r.rot
 const bob=mix(.003*sin(t*1.9),-.026-.033*d,f)
 r.pos[0].y=bob
 const peek=sin(t*.953)*(1-f)
 q[1].x=.027*sin(t*1.482)+.059*d*f+.297*look
 q[1].y=.078*peek+.021*sin(ang)*f
 q[2].x=.033*cos(t*1.47)+.094*f*sin(ang*2+.24)+.162*look
 q[2].y=.108*peek+.092*cos(1.334*t)*(1-f)
 q[3].x=.162*sin(t*3.13)+.254*smooth(.798,1,cos(t*2.34))
 q[4].x=.132*cos(t*2.57)+.306*smooth(.826,1,sin(t*2.34))
 q[5].x=.018+.272*f+.063*cos(t*2.83)
 q[5].z=.131*sin(t*2.61)
 q[6].z=.127*sin(t*2.61-.66)+f*.076*sin(ang)
 q[6].x=.209*f+.041*sin(t*2.112)+.108*f*cos(ang*2-.58)
 q[7].z=.112*sin(t*2.61-1.65)
 q[7].x=.161*f*sin(ang*2-1.19)-.081*f
 // Opposite diagonal pairs meet the road together.
 for(let i=0;i<4;i++){
  const p=theta+([0,.5,.53,.03][i])
  placeLeg(r,8+i*4,p-Math.floor(p),f,field,bob,[.037,-.081,.121,-.08][i])
 }
 r.update()
}
export class Horse{
 constructor(scene){
  const r=this.rig=new Rig(courser())
  scene.add(r.node);groundShade(r,scene)
 }
 hide(){this.rig.node.visible=this.rig.shade.visible=false}
 paint(x,z,yaw,t,distance,speed,terrain,bow=0){
  const r=this.rig,s=sin(yaw),c=cos(yaw)
  r.node.visible=true
  const y=terrain(x,z)
  const height=(u,v)=>terrain(x+u*c+v*s,z+v*c-u*s)-y
  placeRig(r,x,y,z,yaw,terrain)
  r.shade.rotation.order='YXZ'
  r.shade.rotation.y=yaw
  r.shade.scale.set(1.12,1,2.69)
  poseHorse(r,t,distance,smooth(.03,2.62,speed),height,bow)
 }
 // Anchor the leather reins to the bit even as the horse nods.
 bit(s){return this.rig.point(2,s*.096,-.283,.214)}
}


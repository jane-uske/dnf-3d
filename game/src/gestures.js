// Contact poses, in ribcage space. Authored from the contact patch outward.
// The tray has a level rim. The thumb pinches the thin side of the letter.
// The musician's two hands follow the fingerboard and pick separately.
import {T,V,sin,cos,max,clamp,mix,smooth} from './math.js'
import {gold,cream,leather,plant} from './rig.js'
import {portHands,portGrip} from './ship-tools.js'
const elbow=V(),fore=V(),hand=V(),axis=V(),pole=V(),x=V(),y=V(),z=V()
const rot=new T.Euler(),basis=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),qc=new T.Quaternion()
function angle(result,q){
 rot.setFromQuaternion(q,'YXZ')
 result.set(rot.x,rot.y,rot.z)
}
function pointDown(q,v){
 y.copy(v).normalize().negate()
 z.crossVectors(x,y).normalize()
 q.setFromRotationMatrix(basis.makeBasis(x,y,z))
}
function serve(rig,f,h,prop,spin){
 const arm=f<0?4:7,p=rig.pos,r=rig.rot
 hand.copy(h).applyQuaternion(spin).add(prop)
 axis.subVectors(hand,p[arm])
 const L=-p[arm+1].y,R=-p[arm+2].y,D=clamp(axis.length(),.041,L+R-.003)
 axis.normalize()
 const a=(L*L-R*R+D*D)/(2*D)
 pole.set(f*.631,-.947,-.597)
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 elbow.copy(axis).multiplyScalar(a).addScaledVector(pole,Math.sqrt(max(0,L*L-a*a)))
 fore.copy(axis).multiplyScalar(D).sub(elbow)
 x.crossVectors(fore,elbow).normalize()
 pointDown(q0,elbow);pointDown(q1,fore)
 angle(r[arm],q0)
 angle(r[arm+1],q0.invert().multiply(q1))
 angle(r[arm+2],q1.invert().multiply(spin))
 if(f<0){
  p[21].copy(h).negate()
  r[21].set(0,0,0)
 }
}
const page=V(-.127,-.045,-.003),plate=V(0,-.032,-.061)
const fret=V(-.085,.229,.024),pick=V(.088,-.052,.168),where=V(),slide=V()
export function presentation(rig,i,t,talk){
 if(i>=18)return portHands(rig,i,t,talk,qc,rot,serve)
 if(i===17){
  // The prop origin, squeeze position and visible neck are in one space.
  qc.setFromEuler(rot.set(0,-.131,.86,'YXZ'))
  where.set(.029,.145,.179)
  const melody=talk?0:.391*sin(1.82*t)+.193*cos(t*4.86)+.416*sin(2.39*t)
  const tempo=talk?-.21:sin(t*10.79+.207*sin(5.4*t))
  slide.copy(fret)
  slide.y+=.05*melody
  serve(rig,-1,slide,where,qc)
  slide.copy(pick)
  slide.x+=.042*tempo
  slide.y+=.012*cos(t*10.79)
  slide.z+=.006*tempo
  serve(rig,1,slide,where,qc)
 }else if(i===14){
  qc.setFromEuler(rot.set(-.022+.019*sin(t*1.131),.144,-.041,'YXZ'))
  where.set(-.229,.124+.007*sin(t*1.919),.374+.033*talk)
  serve(rig,-1,plate,where,qc)
 }else if(i===6){
  const lifted=talk?.061:.067+.059*cos(t*1.11)
  qc.setFromEuler(rot.set(.111-.311*lifted,.151,-.164+.109*sin(2.181*t),'YXZ'))
  where.set(-.078,.129+lifted,.391-.084*talk)
  serve(rig,-1,page,where,qc)
 }
}
export function contactHand(p,i,f,skin){
 if(i>=18)return portGrip(p,i,f,skin)
 if(i!==17&&(f>0||i!==14&&i!==6))return false
 p.bone=f<0?6:9
 const c=i===17?0x502334:skin,id=i===17?23:0
 const finger=(pts)=>p.tube(pts,c,id,9)
 const joint=(x,y,z,w,h,d)=>p.sphere(x,y,z,w,h,d,c,id,13,8)
 const local=(pt,fn)=>p.matrix(-pt.x,-pt.y,-pt.z,0,0,0,1,fn)
 if(i===6)local(page,()=>{
  joint(-.123,-.039,-.014,.046,.044,.022)
  for(let j=0;j<4;j++){
   const y=-.001-.019*j,x=-.052-.006*j
   finger([[-.137,y-.007,-.016,.012],[-.106,y,-.024,.012],[-.074,y+.006,-.023,.011],[x,y+.013,-.021,.009],[x+.009,y+.016,-.023,0]])
  }
  finger([[-.142,-.035,0,.019],[-.123,-.013,.011,.019],[-.107,-.003,.022,.016],[-.084,.014,.028,.015],[-.073,.017,.025,.01],[-.067,.021,.023,0]])
 })
 if(i===14)local(plate,()=>{
  joint(0,-.005,-.027,.046,.026,.057)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.021,z=.091-.007*j
   finger([[x,-.009,-.021,.015],[x*1.114,.006,.027,.012],[x*1.22,.017,.053,.011],[x*1.26,.019,z,.008],[x*1.28,.018,z+.01,0]])
  }
  finger([[.017,-.016,-.041,.02],[.04,-.005,-.034,.016],[.062,.009,-.012,.014],[.075,.015,.014,.012],[.082,.016,.023,0]])
 })
 if(i===17&&f<0)local(fret,()=>{
  joint(-.058,.237,.031,.044,.053,.029)
  for(let j=0;j<4;j++){
   let y=.27-j*.021
   finger([[-.074,y,.028,.013],[-.051,y,.049,.016],[-.036,y+.002,.077,.013],[-.016,y+.004,.102,.011],[.003,y+.005,.102,.009],[.014,y+.007,.092,.008],[.017,y+.008,.086,0]])
  }
  finger([[-.045,.237,.026,.019],[-.019,.226,.009,.018],[.011,.229,.005,.016],[.032,.243,.02,.014],[.038,.251,.041,.01],[.034,.256,.048,0]])
  p.cyl(-.084,.235,.024,.031,.094,leather,23,12)
 })
 if(i===17&&f>0)local(pick,()=>{
  joint(.061,-.048,.159,.051,.042,.028)
  for(let j=0;j<4;j++){
   let y=-.021-j*.019,x=.012+.004*j
   finger([[.064,y,.155,.014],[.031,y-.001,.153,.014],[x-.021,y-.004,.137,.011],[x-.024,y-.007,.116,.01],[x-.015,y-.013,.109,.006],[x-.011,y-.015,.109,0]])
  }
  finger([[.061,-.025,.149,.016],[.049,-.022,.13,.017],[.022,-.024,.12,.014],[.009,-.036,.113,.011],[.001,-.042,.113,0]])
  p.tube([[.01,-.036,.121,.012],[-.007,-.045,.108,.014],[-.009,-.054,.092,0]],cream,20,8)
  for(let y of [-.023,-.065])p.rod([.056,y,.183],[.08,y,.187],.0058,gold,20,8)
 })
 return true
}


// Width, half-stride, turn of the hips and side bias at rest. Replant
// after shifting weight rather than letting either heel follow the hips.
const gait=[
 [.116,.078,-.101,.019],[.236,-.099,.033,-.009],[.154,.037,.138,.032],
 [.183,-.071,-.158,-.016],[.205,.079,-.193,.017],[.174,-.105,.205,.039],
 [.124,-.042,.053,.008],[.219,.006,-.079,0],[.236,.046,-.177,.021],
 [.149,-.068,-.151,.029],[.151,-.081,.12,-.039],[.127,.043,.039,-.016],
 [.233,-.078,.194,.014],[.184,.074,-.153,-.024],[.159,.026,-.037,.019],
 [.135,.093,-.293,.028],[.188,.106,-.083,.017],[.134,-.106,.139,-.039],
 [.199,.097,-.192,.026],[.154,.086,.126,.023],[.142,-.021,.121,.026],
 [.256,-.067,.177,.041],[.131,.103,-.191,.022],[.182,.041,.107,-.011]
]
export function shiftWeight(rig,i,t,talk){
 const r=rig.rot,p=rig.pos,[w,d,turn,lean]=gait[i]
 const stride=sin(1.713*t+.671*i),breathe=sin(2.281*t)
 p[0].x=lean+.011*stride
 p[0].y-=.006+.004*breathe
 r[0].y=turn+.019*stride
 plant(rig,-1,-w,.118,-d,-.344+turn*.58)
 plant(rig,1,w,.118,d,.286+turn*.47)
 r[1].z-=.841*lean
 r[1].y-=.446*turn
 r[2].y-=.48*turn
 if(i===0||i===11)r[26].set(.029*sin(t*1.931),.028*sin(t*1.184),-.021*cos(t*2.741))
 if(i===10)r[3].set(.063*sin(t*2.138),.026+.065*cos(t*2.093),.032+.081*sin(t*1.934))
 if((i===0||i===6||i===14||i===17)&&!talk)r[2].z+=.064*stride
 if(i===0){r[4].x=-.093;r[5].set(-1.107,.663,.516);r[8].set(-1.17,-.543,-.41)}
 if(i===2||i===9){
  r[7].set(.177,-.244,.469)
  r[8].set(-.879,-.494,-.917)
  if(i===9){
   r[4].set(-.562,.024,-.307);r[5].set(-2.127,.29,.474)
   r[6].set(.011,.234,.118)
   r[2].z-=.103
  }
 }
 if(i===3||i===4||i===10){
  const salute=!talk&&i!==3?smooth(.681,.984,cos(.866*t)):0
  r[7].set(.022,-.128,.259+.083*salute)
  r[8].set(-.297-1.843*salute,-.629*salute,-.139-.465*salute)
 }
 if(i===11){
  r[4].set(-.284,.082,-.227);r[5].set(-1.99,.552,.338)
  r[7].set(-.168,-.192,.212);r[8].set(-1.44,-.546,-.31)
 }
 if(i===13){r[1].x+=.061;r[7].set(.046,-.029,.272);r[8].set(-.317,-.237,-.361)}
 if(i===15){r[7].x=.323;r[8].set(-.036,-.251,-.604)}
}

// Distinct conversational beats. A half-circle gesture for an invitation,
// a hand to the breast for a promise, a small nod for a wary listener.
const gestures=[0,2,1,3,1,4,3,5,4,0,4,1,3,1,0,5,2,5,3,4,5,2,5,1]
const reaches=[
 [-.468,.19,.498,-1.297,.027,.048,.046,-1.231],
 [-.223,-.11,.279,-1.979,-.701,-.443,.222,-.644],
 [-.031,-.052,.496,-1.126,.156,-.039,.096,-.317],
 [-.674,.29,.321,-.912,-.351,-.291,.367,-.94],
 [-.298,-.076,.592,-1.376,.202,.027,-.267,-.491]
]
export function answer(rig,i,line,t){
 const r=rig.rot,s=line?.hand||1
 const beat=line?line.hero?0:line.beat:1
 const phase=(line?.elapsed||0)*4.321+i*.217
 const motion=beat*(.821+.132*sin(phase))
 const bow=i===3||i===7||i===13?.058:.007
 r[1].x+=bow+.028*beat
 r[1].y+=.171*s
 r[2].x=-(line?.pitch||0)-r[1].x+.021+.017*sin(t*3.31)+(line?.dip||0)
 r[2].y=-r[1].y-r[0].y+.139*s+.023*sin(t*2.41)
 r[2].z=.024*sin(t*1.81)-.017*s
 // On the pole side shift the elbow back. The planting solver still
 // pins the ferrule to the ground and derives a matching wrist angle.
 if(s<0&&[3,4,10,13].includes(i))r[4].set(.196,-.413,-.408)
 const mode=gestures[i]
 if(mode===5){r[2].x+=.064*motion;return}
 const u=(i===4||i===10?.814:1)*motion
 const [a,b,c,d,e,f,g,h]=reaches[mode]
 r[7].set(mix(r[7].x,a,u),mix(r[7].y,b,u),mix(r[7].z,c-.046*cos(phase*.638),u))
 r[8].set(mix(r[8].x,d+sin(phase)*.14,u),mix(r[8].y,e,u),mix(r[8].z,f,u))
 r[9].z+=sin(phase)*.116*u
 r[9].x+=g*u;r[9].y+=h*u
}


// Place an implement by its actual working origin. The hand wraps the
// grip just above it. Solve against the final ribcage tilt of this frame.
const chest=new T.Matrix4(),mount=new T.Quaternion(),grip=V(),attach=V()
export function holdTool(rig,f,origin,rotation){
 chest.copy(rig.mats[1]).invert()
 attach.copy(origin).applyMatrix4(chest)
 mount.setFromRotationMatrix(chest).multiply(rotation)
 grip.set(0,.066,-.006)
 serve(rig,f,grip,attach,mount)
 if(f>0){
  rig.pos[22].copy(grip).negate()
  rig.rot[22].set(0,0,0)
 }
}

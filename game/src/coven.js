// The storm priests catch lightning in a metal fork. The vespers monks
// answer with their bell hand. The hood is open all the way to the clavicle.
import {T,TAU,PI,HALF,sin,cos,abs,mix,tint,smooth} from './math.js'
import {gold,brass,iron,cream,edge} from './rig.js'
const sides=[-1,1],onyx=0x120c1d,linen=0xfff9db,shade=0x381a28,silver=0xbfcde6
const colors={5:[0xac1930,0xff5245,0x16bbfd],9:[0x65082b,0xd73155,0xff146b],13:[0x203777,0x437bca,0x13bfff],7:[0x163567,0x7595e5,0x22aaff]}

// Facet highlights are painted separately from the luminous centre, which
// keeps its local color in moonlight. Origin is on the stone's central ridge.
export function jewel(p,x,y,z,w,h,c,accent=gold,depth=.41){
 p.matrix(x,y,z,0,0,0,[w,h,w],()=>{
  for(const f of sides){
   p.tube([[0,-1.29,0,.093],[f*1.13,0,0,.138],[0,1.31,0,.086]],accent,20,7)
   for(const j of sides){
    const a=[f,0,.009],b=[0,j,.017],t=[.184,-.117,depth],l=[.252*f,.238*j,depth*.88]
    const s=(j===-1?(f<0?.816:.511):f<0?1.31:1.094)
    p.face(a,b,l,null,tint(c,s),j===1?20:23)
    p.face(a,l,t,null,tint(c,s+.16),21)
    p.face(t,l,b,null,tint(c,s),20)
   }
  }
  p.tube([[-.07,-.32,depth,.008],[-.26,.27,depth,.117],[-.14,.918,.055,0]],linen,21,5)
 })
}
function skull(p,x,y,z,r){
 p.matrix(x,y,z,0,0,0,r,()=>{
  p.rings(0,0,0,[[-.74,.468,.469,0,.351,brass],[-.473,.794,.711,0,.098],[-.107,.864,.719],[.256,.882,.749],[.64,.746,.701,0,0,edge],[.874,.445,.471,0,0,cream],[.958,.126,.166]],gold,20,11)
  for(const f of sides){
   p.sphere(.428*f,.012,.616,.298,.271,.127,onyx,0,8,5)
   p.tube([[.037*f,.076,.768,.071],[.419*f,.298,.695,.118],[.785*f,.274,.469,.041]],edge,20,6)
   p.tube([[.608*f,-.46,.582,.083],[.924*f,-.321,.366,.123],[.716*f,-.19,.426,.064]],brass,20,6)
   for(let j=0;j<2;j++){
    const a=f*(.13+.224*j)
    p.tube([[a,-.53,.642,.143],[a,-.816,.727,.112],[a*.931,-1.073+j*.091,.747,.081]],gold,20,6)
   }
  }
  p.face([-.193,-.462,.845],[.193,-.462,.845],[0,-.098,.765],null,onyx)
 })
}
// A dark inner oval and the hems warp together along the same curve.
export function hood(p,pos,k){
 const id=k.id,red=id!==13,bell=id===9
 const [low,hi,color]=colors[id]
 const hue=bell?0xff325e:0x2be4ff
 const cloth=red?70:72
 const bright=red?bell?0xfc84de:0xffe2df:0xaccbff
 p.rings(0,0,0,[[-.154,.059,.049,0,-.029],[-.073,.099,.083,0,-.017],[.02,.11,.118,0,-.006],[.123,.111,.117,0,-.002],[.205,.111,.089,0,.002],[.247,.048,.061],[.27,0]],0x0e0a17,0,19)
 // Loom of the hood. Each cross-section goes from one seam to the nape.
 const arch=[
  [-.123,.174,.064,.087,-.091,1.022],[-.079,.134,.099,.124,-.083,.926],
  [-.017,.108,.117,.133,-.058,.798],[.056,.093,.141,.143,-.038,.723],
  [.108,.082,.148,.148,-.022,.661],[.157,.066,.158,.148,-.017,.53],
  [.204,.037,.168,.126,-.024,.417],[.249,.002,.18,.103,-.043,.298],
  [.273,0,.131,.086,-.078,.228],[.291,0,.063,.071,-.112,.161],
  [.302,0,-.029,.043,-.149,.079],[.306,0,-.161,.003,-.171,.001]
 ]
 for(const f of sides){
  p.grid(20,arch.length-1,(u,v,i,j)=>{
   const [y,gap,front,R,back,V]=arch[j]
   const a=PI*u
   const fold=.012*sin(5*a-v*4.1)+.008*cos(6.1*a+v*7.2)
   const x=(gap*(1-u)**2+sin(a)*R+fold*sin(a))*f
   const Z=mix(back-R*.623,front,.5+.5*cos(a))+fold*sin(a)*.91
   const s=sin(5.1*a-v*4.1)
   p.v(x,y-.02*sin(a)+fold*cos(a)*sin(a),Z,u,V,cloth,tint(bright,(.71+.337*s)*(.863+v*.341)))
  },f>0)
  // Under-fold seals the underside without a flat portrait decal.
  const rim=arch.slice(0,8)
  p.grid(4,rim.length-1,(u,v,i,j)=>{
   const [y,x,z]=rim[j]
   p.v(f*x*(1+.282*u),y+.017*u,z*(1-u)-.032*u,.32+u*.125,v,23,tint(low,.576-.289*u))
  },f<0)
  p.tube(rim.map(([y,x,z],j)=>[f*x,y,z+.001,j===0?.002:j<3?.013:.01]),hi,23,7)
  const trim=[[0,.249,.184],[.039,.213,.177],[.072,.17,.169],[.098,.127,.145],[.122,.083,.123],[.141,.007,.103],[.179,-.065,.059]]
  p.tube(trim.map(([x,y,z],j)=>[f*x,y,z,.006+.004*cos(j*1.27),j===6?.001:.011]),gold,20,6)
  p.tube([[0,.308,.112,.004],[.045*f,.266,.112,.006],[.082*f,.196,.119,.008],[.114*f,.14,.099,.002]],brass,20,6)
  p.tube([[.032*f,.223,.178,.005],[.055*f,.221,.154,.007],[.059*f,.257,.119,.002]],edge,20,6)
  p.tube([[.072*f,.17,.165,.007],[.091*f,.182,.13,.008],[.112*f,.216,.068,0]],gold,20,6)
  p.tube([[.096*f,.109,.142,.007],[.136*f,.075,.101,.005],[.159*f,.057,.04,0]],cream,20,5)
  p.tube([[.102*f,.068,.141,.006],[.119*f,.019,.131,.027],[.096*f,-.071,.112,.017],[.157*f,-.165,.137,0]],low,69,7)
  const x=.088*f
  p.tube([[.016*f,.083,.116,.001],[.032*f,.1,.117,.012],[.05*f,.108,.108,.014],[.066*f,.114,.097,.008],[x,.14,.078,0]],hue,21,9)
  p.tube([[.023*f,.092,.119,.001],[.041*f,.101,.12,.007],[.054*f,.111,.112,.005],[.072*f,.121,.092,0]],0xfffffe,21,6)
  p.tube([[.015*f,.092,.119,.002],[.029*f,.113,.114,.013],[.091*f,.149,.085,0]],0x0a0713,0,6)
  for(let j=0;j<4;j++){
   const d=j*.039
   p.tube([[f*(.02+d*.44),.239-.24*d,.049,.026],[f*(.08+d*.41),.273-.93*d,-.127,.046],[f*(.117+d*.53),.182-.094*j,-.279,.038],[f*(.032+.093*sin(j*4)),.157-.106*j,-.354-.075*sin(j*4+.2),0]],low,69,6)
  }
 }
 if(bell)skull(p,0,.259,.172,.046)
 else jewel(p,0,.26,.18,.028,.046,color)
 p.tube([[0,.262,-.063,.068],[.026,.292,-.145,.081],[.081,.273,-.238,.043],[.147,.188,-.327,.033],[.123,.147,-.42,0]],low,69,8)
 // Long folds trail the head movement.
 p.bone=3
 pos[3].set(0,.182,-.141)
 for(let j=0;j<3;j++)p.grid(7,6,(u,v)=>{
  const x=(j-1)*(.038+.185*v)+.154*sin(4.2*v-j*.48)*v+(u-.5)*(.163+.044*v)
  const len=.52+.167*sin(3.5*j+.76)+.071*sin(16.871*u+j*.129)
  const y=.017-len*v+.073*sin(6.1*v)
  const z=-.051-.24*v-.051*sin(v*7+j*.4)-.04*cos(8*u)-j*.035
  p.v(x,y,z,u,v,cloth,tint(bright,.713+.27*cos(u*12+v)))
 },true)
 p.bone=2
}


// Shell of the shoulder cape with cord edging, front clasp and an open,
// scalloped hem. The garment follows the sleeve when the arm rises.
export function mantle(p,k,f){
 const bell=k.id===9
 const [low,hi,color]=colors[k.id]
 const bright=bell?0xb279d5:0xf7b4be
 const flare=[[0,-.133,.162],[.16,-.061,.162],[.42,.034,.138],[.64,.068,.106],[.838,.084,.067],[1,.086,.004]]
 const front=(a,t)=>{
  const [v,y,r]=flare[t]
  const c=cos(a),s=sin(a)
  const rise=s*f*.061+.038*abs(s)
  const d=.008*sin(8*a-2*v)+.006*sin(12*a-v)
  return [(r+d)*s+f*(.056-.059*v),y+rise*(.644+.616*v)+.063*(1-v)**5*(.56*cos(6*a)-.52),(r+d)*c*.897]
 }
 p.grid(36,5,(u,v,i,j)=>{
  const a=u*TAU
  p.v(...front(a,j),u,v,70,tint(bright,.872+.192*cos(a*8-2*v)))
 })
 for(let j of [0,1])p.tube(Array.from({length:37},(_,i)=>[...front(i/36*TAU,j),j===0?.008:.004]),j===0?gold:brass,20,5)
 p.tube([[.002,-.098,.134,.011],[.157*f,-.012,.136,.013],[.195*f,.014,.086,.013],[.197*f,.059,.033,.012],[.181*f,.136,-.137,.001]],gold,20,7)
 for(let i=0;i<3;i++){
  const y=i*.035,x=(.096+i*.003)*f,z=.067-.071*i
  p.tube([[.031*f,.021,z,.028],[x,.041+y,z,.056],[(.189+i*.013)*f,.115+y,z-.031,.023],[(.233+i*.017)*f,.19+y,z-.071,.002]],bell?0x44253e:0x73384d,20,8)
  p.tube([[x,.107+y,z,.007],[(.185+i*.013)*f,.153+y,z-.031,.009],[(.233+i*.017)*f,.19+y,z-.071,.001]],gold,20,6)
 }
 p.tube([[.08*f,-.135,.114,.005],[.139*f,-.091,.092,.033],[.171*f,.006,.048,.034],[.236*f,.077,.031,.001]],low,69,8)
 p.tube([[.043*f,.062,.079,.019],[.081*f,.089,.093,.037],[.122*f,.112,.071,.016],[.163*f,.156,-.011,0]],hi,69,8)
 if(bell)jewel(p,.051*f,-.021,.141,.024,.044,color)
 else skull(p,.045*f,-.039,.145,.033)
}
function throat(p,id){
 const bell=id===9,storm=id===13
 const [low,hi]=colors[id]
 p.bone=1
 p.rings(0,0,0,[[.304,.124,.12,0,.032],[.337,.149,.153,0,.008],[.39,.164,.151,0,.002],[.464,.138,.094],[.48,.068,.083]],storm?0xe6deff:bell?0xba63b2:0xff9696,storm?72:70,18)
 for(const f of sides){
  p.tube([[.155*f,.465,-.01,.016],[.139*f,.375,.109,.046],[.101*f,.298,.138,.031],[-.086*f,.231,.13,.019],[-.136*f,.203,.093,0]],low,69,8)
  p.tube([[-.043*f,.326,.181,.008],[.054*f,.334,.177,.028],[.127*f,.367,.146,.029],[.168*f,.428,.069,.032],[.167*f,.452,.043,0]],hi,69,7)
 }
 if(storm)return
 p.tube([[-.168,.351,.094,.009],[-.131,.291,.125,.011],[0,.247,.17,.008],[.131,.291,.125,.011],[.168,.351,.094,.009]],brass,20,7)
 for(let i=-7;i<=7;i++){
  const x=i*.02
  p.matrix(x,.243+3.12*x*x,.17-2.812*x*x,i%2?.298:.726,-2.6*x,4.16*x,[1.467,.86,.868],()=>{
   p.hoop(0,0,0,.012,.0038,gold,20,7)
  })
 }
 for(const f of sides){
  const y=.211
  p.tube([[.106*f,.34,.099,.009],[.133*f,y,.134,.014],[.159*f,.137,.13,.006],[.124*f,.038,.122,.04],[.101*f,-.083,.121,.008]],low,23,7)
  for(let j=0;j<3;j++)p.sphere(.123*f,y-j*.049,.144,.012,.019,.012,gold,20,6,4)
 }
 if(bell)jewel(p,0,.196,.177,.038,.059,0xcb156b,edge)
 else skull(p,0,.215,.173,.042)
}
// The crystal has a dark core and a moving light carried on the surrounding
// tines. A red-purple fork and a cold six-pointed head read at distance.
function focus(p,k){
 const frost=k.id===7,bell=k.id===9
 const [low,,color]=colors[k.id]
 const metal=frost?silver:gold,col=bell?0xff3b91:frost?0xb1faff:0x43ebff
 p.rod([0,0,-.777],[0,0,.681],.021,frost?0x375894:0x472439,23,10,.028)
 for(const [z,r,n] of [[-.762,.035,.041],[-.693,.029,.031],[-.14,.031,.022],[.135,.039,.037],[.174,.03,.016],[.461,.039,.071],[.572,.052,.06],[.648,.046,.054]]){
  p.rod([0,0,z],[0,0,z+n],r,metal,20,8,r*.853)
 }
 p.tube([[0,0,-.646,.024],[0,0,-.736,.032],[0,0,-.794,.054],[0,0,-.884,.002]],metal,20,9)
 for(let i=0;i<2;i++){
  const q=[]
  for(let j=0;j<12;j++){
   const a=TAU*j/11+PI*i,d=.032+.007*sin(j*.43)
   q.push([d*sin(a),d*cos(a),.191+.031*j,j===11?0:.0048])
  }
  p.tube(q,brass,20,5)
 }
 const n=frost?6:bell?4:3
 p.matrix(0,0,.867,HALF,0,0,1,()=>{
  p.rings(0,0,0,[[-.19,.002,0,0,0,low],[-.108,.057,.057,0,0,color],[-.018,.079,.079,0,0,col],[.021,.077,.077,0,0,low],[.159,.002,.002,0,0,linen]],color,20,n*2)
  for(let i=0;i<n;i++){
   const a=TAU*i/n+(frost?.531:0)
   p.matrix(0,0,0,0,a,0,1,()=>{
    p.tube([[.009,-.157,0,.002],[.063,-.092,0,.006],[.079,-.032,0,.009],[.043,.093,0,.004],[0,.176,0,0]],col,21,6)
    p.tube([[.003,-.129,0,.001],[.042,-.096,0,.021],[.044,-.021,0,.051],[.023,.087,0,.026],[0,.14,0,0]],i%2?color:col,21,7)
    const l=i===0||bell&&i===2?.121:.035
    const r=frost?.204:bell?.153:.211
    p.tube([[.018,-.342,0,.019],[.055,-.218,0,.038],[r*.804,-.152,0,.027],[r,-.039,0,.023],[r*.879,.067,0,.017],[r*(bell?.581:1.14),.133+l,0,0]],metal,20,8)
    p.tube([[r*.801,-.158,.006,.006],[r,-.048,.008,.009],[r*.889,.056,.007,.004],[r*(bell?.581:1.14),.133+l,.001,0]],col,21,5)
    p.tube([[.036,-.263,0,.01],[r*.71,-.222,0,.023],[r*1.17,-.119,0,.017],[r*1.239,.029+l,0,0]],low,20,7)
    if(frost||!bell)p.tube([[r*.802,-.106,0,.019],[r*1.237,-.073,0,.023],[r*1.441,.04+l*.5,0,0]],metal,20,6)
    else p.hoop(r,-.137,0,.052,.008,gold,20,12)
   })
  }
  if(!bell){
   p.matrix(0,.011,0,HALF,.487,0,1,()=>p.hoop(0,0,0,.123,.007,metal,20,20))
  }else skull(p,0,-.189,.074,.045)
 })
}


function handbell(p){
 p.bone=22
 p.rod([0,.059,0],[0,-.117,0],.017,brass,20,8,.014)
 p.hoop(0,-.109,0,.038,.009,gold,20,12)
 p.rings(0,-.227,0,[[-.069,.096,.096,0,0,brass],[-.053,.111,.111,0,0,edge],[-.012,.086],[.044,.067],[.068,.059],[.084,0]],gold,74,18)
 p.rings(0,-.227,0,[[-.07,.096],[-.054,.099],[.053,.054],[.069,0]],shade,20,18,1,1,0,null,true)
 for(const [y,r] of [[-.063,.11],[-.034,.099],[.051,.071]])p.rings(0,-.227+y,0,[[-.005,r*.982],[0,r],[.005,r*.998]],gold,20,18)
 for(let i=0;i<8;i++)p.matrix(0,-.217,0,0,TAU*i/8,0,1,()=>{
  for(let f of sides)p.tube([[0,-.04,.092,.003],[.021*f,-.004,.071,.005],[0,.038,.065,.003]],brass,20,5)
  p.sphere(0,-.007,.081,.008,.013,.008,0xffb06f,21,6,4)
 })
 p.rod([0,-.184,0],[0,-.316,0],.006,iron,20,6)
 p.sphere(0,-.314,0,.023,.027,.023,edge,20,9,6)
}
export function vestments(p,pos,k){
 if(k.id===14)return
 if(k.id!==13){
  p.bone=21
  focus(p,k)
 }
 if(k.id!==7)throat(p,k.id)
 if(k.id===9){
  pos[22].set(.021,-.083,.039)
  handbell(p)
 }
}
// Resolve the hand chain into the bell's socket before secondary swing.
// The bell always hangs from the handle, including mid-turn and mid-throw.
const rotation=new T.Quaternion(),local=new T.Quaternion(),euler=new T.Euler()
export function chant(rig,u,t,wind,strike){
 const r=rig.rot,id=rig.def.enemy.id,step=u.walk||0
 r[3].x=.218*step+.124*sin(4.1*t)+.552*wind
 r[3].y=sin(2.92*t)*.14+.216*strike
 r[3].z=.175*sin(3.1*t)
 if(id===13)return
 if(id===9){
  const s=sin(2.898*t)
  const m=u.act
  const lift=m?smooth(0,m.wind*.62,m.t)*(1-smooth(m.wind+.091,m.duration,m.t)):0
  const swing=m?smooth(-.143,.06,m.t-m.wind):0
  const hand=(i,x,y,z)=>{
   r[i].x=mix(x,r[i].x,.14*lift)
   r[i].y=mix(y,r[i].y,.16*lift)
   r[i].z=mix(z,r[i].z,.16*lift)
  }
  hand(7,-.614-.734*lift,.229-.464*swing*lift,.477+.469*lift)
  hand(8,-1.27-.15*s-.683*lift+1.201*lift*swing,-.13-.137*lift,-.113)
  r[9].z=-.338
  r[2].z-=.071+.151*lift*(1-swing)
  r[21].y+=.351*lift
  rotation.identity()
  for(let idx of [0,1,7,8,9]){
   const v=r[idx]
   rotation.multiply(local.setFromEuler(euler.set(v.x,v.y,v.z,'YXZ')))
  }
  const ring=lift*sin((m?m.t-m.wind+.122:0)*17.81)
  const x=.073+.117*s+.218*step+.74*ring
  const y=.127+.158*s
  const z=.216+.093*step-.537*ring
  rotation.invert().multiply(local.setFromEuler(euler.set(x,y,z,'YXZ')))
  euler.setFromQuaternion(rotation,'YXZ')
  r[22].set(euler.x,euler.y,euler.z)
 }else if(!u.act){
  r[7].z+=.233+.072*sin(t*2.8)
  r[8].x-=.943+.196*sin(t*2.8)
  r[9].z+=.57
 }
}


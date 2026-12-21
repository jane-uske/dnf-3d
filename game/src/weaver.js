import {PI,TAU,sin,cos,abs,atan2,clamp,hypot} from './math.js'
import {cream,gold,coal} from './rig.js'
// Four pairs, each with a femur, tibia and articulated hooked tarsus.
// Keep 26 and 27 free for the large sickles, 28 and 29 for the chelicerae.
const legs=[[4,5,6],[7,8,9],[10,11,12],[13,14,15],[16,17,18],[19,20,21],[22,23,24],[25,30,31]]
export const joints=[-1,0,1,0,0,4,5,0,7,8,0,10,11,0,13,14,0,16,17,0,19,20,0,22,23,0,1,1,2,2,25,30]
const A=.686,B=.742,C=.207
const sides=[-1,1]
const tiles=[[.25,.75],[.75,.75],[.25,.25],[.75,.25]]
function material(p,cell,build,proj){
 const index=p.n
 build()
 const [U,V]=tiles[cell]
 for(let i=index;i<p.n;i++){
  let j=i*4,v=i*3
  const [x,y]=proj?proj(p.p[v],p.p[v+1],p.p[v+2]):[p.u[j]*2-1,p.u[j+1]*2-1]
  p.u[j]=U+.236*clamp(x,-1,1);p.u[j+1]=V+.236*clamp(y,-1,1)
 }
}
function jewel(p,x,y,z,r,rx=0,ry=0){
 p.matrix(x,y,z,rx,ry,0,1,()=>{
  const n=p.n
  p.grid(16,6,(s,t)=>{
   const v=t*1.649,a=s*TAU,X=cos(a)*sin(v),Y=sin(a)*sin(v)
   p.v(r*X,r*Y,.513*r*cos(v),.75+.228*X,.25+.228*Y,p.shell,0xfff5ff)
  })
  if(p.n>n)p.hoop(0,0,0,r,.114*r,p.metal,20,16)
 })
}
const upper=(n,big)=>[.092,.184,.157,.071][n]*(big?1:.77)
function leg(p,pos,i,big){
 const [a,b,c]=legs[i],f=i%2?1:-1,n=i>>1
 const ring=big?0xda9941:0x968b57
 const cut=big?0x361b38:0x212b29,tip=big?0xf09cb4:0xc8c671
 const crest=big?0x962762:0x729626
 const detail=big?12:9
 const shade=big?0xebc5ff:0xe8eae1
 pos[a].set(f*(.171+.061*sin(n*.99)),n===2?.046:0,.287-.23*n)
 pos[b].set(0,0,A);pos[c].set(0,0,B)
 p.bone=a
 p.sphere(0,0,0,.117,.106,.11,cut,23,10,6)
 material(p,2,()=>p.tube([[0,0,-.014,.013],[0,.009,.09,.084],[0,.022,.164,.106],[0,.019,.221,.09],[0,.015,A*.63,.068],[0,.022,A-.095,.081],[0,.0,A,.06]],shade,p.shell,detail))
 p.tube([[0,.055,.123,.032],[0,.11,.219,.019],[0,.097,.323,.013],[0,.086,A-.094,.002]],ring,20,7)
 p.rod([0,.02,.162],[0,.02,.179],.107,ring,20,detail)
 p.bone=b
 p.sphere(0,0,0,.105,.121,.139,cut,23,detail,8)
 const spike=.223+upper(n,big)
 material(p,2,()=>p.tube([[0,.036,-.049,.069],[.021*f,.117,-.056,.079],[.045*f,.174,-.071,.045],[.07*f,spike,-.156,0]],0xffafd5,p.shell,11))
 p.tube([[f*.056,.046,.013,.021],[f*.076,.095,-.038,.021],[f*.062,.145,-.061,.015],[f*.07,spike,-.156,0]],tip,22,7)
 material(p,2,()=>p.tube([[0,0,0,.076],[0,.013,.093,.094],[0,.034,.152,.101],[0,.041,.272,.074],[0,.038,B*.55,.063],[0,.021,B-.11,.044],[0,0,B,.033]],0xffedee,p.shell,detail))
 for(let side of sides){
  p.tube([[.067*side,.056,.036,.021],[.083*side,.086,.134,.023],[.062*side,.084,.236,.014],[.031*side,.072,.488,0]],ring,20,7)
 }
 for(let d of [.086,.178,.521]){
  let r=d>.4?.06:.099,x=d>.4?.025:.021
  p.rod([0,x,d],[0,x+.004,d+.021],r,d===.178?crest:ring,20,detail)
 }
 p.tube([[0,.076,.041,.066],[0,.099,.147,.071],[0,.108,.256,.041],[0,.088,.442,.002]],cut,20,9)
 if(big)jewel(p,0,.158,.144,.06,-1.5,0)
 p.bone=c
 p.sphere(0,0,0,.052,.055,.062,ring,20,10,6)
 p.tube([[0,0,-.002,.049],[0,-.008,.052,.041],[0,-.018,.079,.034],[0,-.014,.133,.023],[0,0,C,.002]],coal,20,9)
 p.tube([[.038*f,0,.035,.014],[.031*f,-.005,.081,.012],[.018*f,-.004,.146,.009],[0,0,C,0]],cream,22,6)
}


// Front/side and back projections share an equator. The gem and its relief
// stay locked to the same point as the abdomen rises and tilts.
export function weaver(p,pos,k){
 const big=k.boss
 p.metal=big?gold:0x99a457;p.shell=big?30:61
 const shell=big?0x542348:0x345238,berry=big?0xe74395:0xc0dc4d
 const lip=big?0xe4ad5f:0xa0ba43
 pos[0].set(0,.486,0)
 pos[1].set(0,.026,.085)
 pos[2].set(0,.066,.321)
 pos[3].set(0,.08,-.349)
 p.bone=3
 // Local Z points back and up, presenting the motif to a pursuing player.
 p.matrix(0,.064,-.064,-2.594,0,0,1,()=>{
  const n=p.n
  p.sphere(0,0,0,.487,.452,.634,0xffe8ff,p.shell,big?36:26,big?25:16)
  for(let i=n;i<p.n;i++){
   let X=p.p[i*3],Y=p.p[i*3+1]-.064,Z=p.p[i*3+2]+.064
   const v=-.854*Y-.521*Z
   let dx=X/.487,dy=-v/.452
   p.u[i*4]=.25-clamp(dx*(.817+.218*dx*dx),-1,1)*.228
   p.u[i*4+1]=.75+clamp(dy*(.872+.172*dy*dy),-1,1)*.233
  }
 })
 if(big){
  for(let f of sides){
   for(let i=0;i<4;i++){
    const k=1-i*.118
    let x=f*(.407+.036*sin(i*1.84)),y=.041+i*.067,z=.173-i*.188
    p.tube([[.274*f,.047,z+.051,.039],[x*.971,y-.062,z,.081],[x*1.08,y+.043,z-.031,.065],[x*1.198,y+.12*k,z-.114,.049],[x*1.238,y+.162*k,z-.233,0]],shell,20,11)
    p.tube([[x*.927,y+.026,z,.032],[x*1.071,y+.106,z-.053,.036],[x*1.183,y+.148*k,z-.117,.017],[x*1.238,y+.162*k,z-.233,.001]],berry,20,8)
    p.tube([[x*.964,y-.117,z,.022],[x*1.141,y+.018,z-.04,.017],[x*1.238,y+.162*k,z-.233,.001]],lip,20,7)
   }

  }
 }
 p.bone=1
 material(p,2,()=>p.sphere(0,.032,-.052,.317,.244,.438,0xe4c2ec,p.shell,20,14))
 for(let j=0;j<3;j++){
  const z=-.172+j*.193,h=.233+.043*sin(j*1.622)
  let a=[[-.353,.054,z,.004],[-.261,h*.67,z-.037,.021],[0,h,z-.054,.023],[.261,h*.67,z-.037,.021],[.353,.054,z,.004]]
  p.tube(a,p.metal,20,7)
 }
 p.bone=2
 const X=big?.334:.299,Y=big?.269:.232
 material(p,1,()=>p.sphere(0,.024,.02,X,Y,.284,0xfff7ff,p.shell,30,21),
  (x,y)=>[x/X,(y-.024)/Y])
 for(let f of sides){
  const b=f<0?28:29
  if(big){
   // Slender swept horns echo the two tips of the front diadem.
   p.tube([[.237*f,.127,.044,.078],[.317*f,.216,.065,.066],[.373*f,.327,.021,.038],[.394*f,.417,-.067,0]],lip,20,13)
   p.tube([[.244*f,.139,.059,.044],[.331*f,.258,.092,.032],[.352*f,.349,.047,.009]],cream,22,8)
  }
  for(let j=0;j<2;j++){
   let h=.093-.031*j,dx=.122+.093*j
   p.sphere(f*dx,h,.274-j*.048,.015-j*.004,.018-j*.004,.014,0xffbcc9,21,7,5)
  }
  pos[b].set(f*.123,-.091,.19)
  p.bone=b
  material(p,2,()=>p.tube([[0,0,-.031,.026],[.049*f,-.011,.024,.086],[.09*f,-.068,.099,.09],[.094*f,-.136,.15,.064],[.084*f,-.177,.153,.041]],0xef9ec1,p.shell,12))
  p.tube([[.055*f,-.05,.11,.074],[.082*f,-.134,.146,.059],[.078*f,-.196,.157,.046],[.039*f,-.264,.173,.026],[-.037*f,-.301,.213,0]],lip,20,11)
  p.tube([[.082*f,-.072,.179,.028],[.109*f,-.149,.18,.013],[.079*f,-.216,.189,.01],[.015*f,-.278,.193,0]],cream,22,6)
  p.tube([[.037*f,-.073,.132,.028],[.024*f,-.16,.138,.023],[-.03*f,-.222,.131,0]],berry,21,8)
  p.bone=2
 }
 for(let i=0;i<8;i++)leg(p,pos,i,big)
}


export function skitter(rig,u,t,wind,strike,flinch){
 const {stride=0,walk=0,death=0}=u,p=rig.pos,r=rig.rot
 const hold=clamp(wind-strike),rise=sin(t*3.36+u.seed)
 const name=u.act?.name,stitch=name==='silk'||name==='web'||name==='cage',spit=name==='venom'
 const trapping=name==='cage',pounce=name==='leap',beat=sin(15*t)
 const leap=clamp(u.air*3.71),fall=clamp(death*2.1)
 p[0].y+=.016*rise+.055*walk*abs(sin(stride))+.153*wind-.224*strike-.063*flinch
 r[1].x=-.42*wind+.827*strike+.092*flinch
 r[1].z=.034*rise+.074*walk*sin(stride)
 r[2].y=.112*sin(t*1.874)
 r[2].x=-.152-.19*wind+.16*strike
 r[3].x=.171+.071*rise+.324*hold-.14*strike
 r[3].y=.028*rise+.079*walk*sin(stride+.331)
 p[3].y+=.023*rise+.13*hold
 if(stitch){
  p[0].y+=.138*hold
  p[3].y+=.234*hold
  r[3].x+=.43*hold-.235*strike
  r[1].x+=.183*hold
  r[2].y+=.247*beat*hold
 }else if(spit){
  r[1].x-=.47*hold
  r[2].x+=.213*strike
  p[2].z+=.22*strike
 }else if(pounce){
  r[3].x+=.76*leap
  r[2].x-=.26*leap
  p[0].y+=.077*leap
 }else if(name==='bite'){
  p[1].z+=.201*strike-.091*hold
  r[2].x-=.394*hold
 }
 for(let f of sides){
  const i=f===-1?28:29
  r[i].set(-.077-.244*hold+.348*strike,.132*f*rise,.137*f+.923*f*hold-.489*f*strike)
 }
 for(let i=0;i<8;i++){
  let [a,b,c]=legs[i],n=i>>1,f=i%2?1:-1
  const phase=(stride*1.367+((n+i)%2)*PI+n*.282)/TAU
  let q=phase-Math.floor(phase)
  const plant=q<.604
  let reach=plant?.5-q/.604:-.5+.5-.5*cos((q-.604)/.396*PI)
  let swing=plant?0:sin((q-.604)/.396*PI)**1.493
  const front=n===0?1:n===1?.24:0
  let y=.014+walk*.212*swing+front*(.869*hold+.039*strike)+leap*(.093+.076*sin(4*t+i))+.193*fall
  let x=f*((n===0?.601:n===1?.929:n===2?.977:.779)-.053*hold+.084*strike-.313*fall)
  let z=(1.407-n)*.503+.614*reach*walk+front*(.113*wind+.14*strike)
  if(stitch){
   x+=f*((trapping?.193:.099)*hold-.196*front*strike)
   const side=.41*hold*f*beat
   y+=front*(hold*.106+side*.79)+hold*(n===1?.223:n===3?.136:0)
   z+=front*(.184*strike+.153*side)
  }
  if(pounce){x-=f*.26*leap;z*=1-leap*.416;y+=.133*leap}
  if(spit&&n===0){x+=.228*f*hold;z-=.171*hold}
  let tip=1.472+.062*rise+.229*swing-.681*hold*front+.57*fall
  let depth=hypot(x,z)-C*cos(tip)
  let dy=y-(p[0].y+p[a].y)+C*sin(tip)
  let len=clamp(hypot(dy,depth),.16,A+B-.002)
  const angle=-atan2(dy,depth)-Math.acos(clamp((A*A+len*len-B*B)/(2*A*len),-1,1))
  const knee=PI-Math.acos(clamp((A*A+B*B-len*len)/(2*A*B),-1,1))
  r[a].set(angle,atan2(x,z),0)
  r[b].x=knee;r[c].x=tip-angle-knee
 }
}

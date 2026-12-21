// The port's two sentries telegraph threats in different planes. A hermit
// rocks on six feet and closes the pinnae from both sides. The osprey spends
// its attack folding its primaries, then drags the tips almost to the ground.
import {TAU,T,V,PI,abs,atan2,cos,sin,clamp,min,max,smooth,tint,tone,rng} from './math.js'
const gold=0xe5a04c,sun=0xffe395,bone=0xf5dabb,red=0xca4530,lemon=0xffdd33,jet=0x231520,bronze=0x99572c,steel=0x444158,pearl=0xfdf5e0
function casework(p,build,bird=false,repeat=1){
 const first=p.n
 build()
 for(let j=first*4;j<p.n*4;j+=4){
  p.u[j]=(bird?.75:.25)+.481*(p.u[j]-.5)*repeat
  p.u[j+1]=.25+.484*(p.u[j+1]-.5)*repeat
 }
}
function barnacle(p,x,y,z,r){
 p.rings(x,y,z,[[0,r,r],[r*.51,r*.91,r*.883],[r,r*.607,r*.592,0,0,bone],[r*.94,r*.317,r*.386,0,0,0xba8d64],[r*.631,r*.164,r*.143,0,0,jet],[r*.5,0]],0xbb9580,22,8)
}
function shell(p,pos,parent){
 parent[1]=0;pos[1].set(0,.029,-.141)
 p.bone=1
 const roll=(x,a)=>[x[0],x[1]+.013*sin(a*18+.542)-.134*x[2],x[2]]
 const stock=[
  [-.148,.276,.368],[-.088,.493,.476],[-.04,.567,.497],[.061,.602,.56],[.142,.587,.526],[.181,.639,.57],[.261,.584,.557],[.281,.533,.483],[.339,.491,.451],[.362,.542,.444],[.414,.474,.409],[.511,.326,.331],[.542,.209,.204],[.578,.081,.101],[.592,0]
 ]
 casework(p,()=>p.rings(0,0,0,stock,0xfff7f8,30,36,1,1,PI,roll))
 const Rand=rng(143)
 for(let d of [1,-1]){
  const R=d>0?.42:.356
  for(let j=0;j<5;j++){
   const a=(j-2)*1.258+R*d
   const X=sin(a),Z=cos(a)
   if(d<0){
    p.tube([[X*.433,.279-Z*.074,Z*.387,.036],[X*.588,.299-Z*.072,Z*.544,.021],[X*.681,.247-Z*.071,Z*.626,0]],bone,20,7)
   }else{
    p.tube([[X*.52,-.082-Z*.057,Z*.46,.041],[X*.618,.112-Z*.072,Z*.564,.057],[X*.573,.264-Z*.065,Z*.554,.046],[X*.354,.496-Z*.042,Z*.336,.038],[X*.126,.561-Z*.026,Z*.108,.034]],bronze,20,9)
    p.sphere(X*.606,.225-Z*.064,Z*.564,.037,.038,.033,gold,20,9,7)
   }
  }
  for(let i=0;i<7;i++){
   const x=d*Rand(.041,.327),z=Rand(-.224,.136),r=.546-z*.129-x*x*.606-z*z*.81
   barnacle(p,x,r,z,Rand(.037,.088))
  }
 }
 // Ribs of a broken wooden skiff are still bolted to the carapace.
 p.matrix(.024,.516,-.113,.21,-.638,.294,1,()=>{
  for(let j=0;j<3;j++){
   let x=-.319-j*.017
   p.box(x,.056*j,0,.317-j*.049,.055,.037,0x925039,1)
   p.box(.227,.05*j,-.197,.148-j*.034,.04,.053,0xb07348,1)
  }
  for(let j of [0,1,2])p.box(-.341+j*.087,.037,.022,.031,.296-j*.039,.029,steel,20)
  p.rod([-.017,-.067,.001],[-.119,.448,0],.029,0xaa704a,1,9,.02)
  p.rod([-.264,.308,0],[.132,.372,.014],.021,gold,20,8)
  p.tube([[-.117,.39,0,.006],[.042,.177,-.08,.005],[.223,.062,-.19,.006]],bone,23,5)
  p.grid(9,3,(u,v)=>p.v(-.083+u*.354-v*.017,.303+v*.084+.037*u+.034*sin(9*u)*u-.041*abs(v*2-1)*u**8,.043*sin(8*u),u,v,54,0xfbceb0))
 })
}
function stalks(p,pos,parent){
 p.bone=0
 casework(p,()=>p.sphere(0,.081,.225,.294,.194,.263,0xffe3dd,30,19,13))
 p.sphere(0,.014,.463,.151,.145,.075,jet,23,13,8)
 p.sphere(0,-.031,.523,.082,.043,.018,0xb54f38,0,12)
 for(let i=-3;i<=3;i++){
  const x=i*.034,d=.024+abs(i)*.014
  for(let f of [-1,1]){
   const y=f*(.105-.006*abs(i))+.012
   p.tube([[x,y,.483,.026],[x,y-f*d*.371,.534,.016],[x*.879,y-f*d,.561,0]],bone,20,7)
  }
 }
 for(let f of [-1,1]){
  p.tube([[f*.21,.083,.239,.061],[f*.241,.036,.447,.041],[f*.321,.134,.561,.019],[f*.369,.079,.664,.013],[f*.327,.011,.718,0]],red,23,9)
  p.tube([[f*.195,-.059,.292,.055],[f*.178,-.086,.417,.052],[f*.181,-.059,.563,.042],[f*.146,-.031,.631,.021],[f*.073,.021,.641,0]],0xab3427,20,8)
  const b=f<0?2:3
  parent[b]=0;pos[b].set(f*.088,.169,.362);p.bone=b
  p.tube([[0,0,0,.046],[0,.143,0,.027],[0,.207,.011,.043]],red,20,10)
  p.cyl(0,.037,0,.043,.026,gold,20,12)
  p.sphere(0,.233,.012,.078,.081,.073,0x8e251c,23,15,11)
  p.sphere(0,.239,.051,.066,.076,.055,jet,0,18,12)
  p.sphere(0,.234,.084,.054,.06,.029,lemon,21,15,12)
  p.sphere(-.006*f,.244,.111,.011,.043,.006,jet,0,11,8)
  p.sphere(-.017,.267,.109,.012,.013,.009,pearl,21,9,7)
  p.bone=0
 }
}

const L=.423,R=.631
function scuttle(p,pos,parent,f,i){
 const b=(f<0?4:10)+2*i
 parent[b]=0;parent[b+1]=b
 pos[b].set(f*(.283-i*.014),-.029,.172-i*.227)
 pos[b+1].set(f*L,0,0)
 p.bone=b
 casework(p,()=>p.tube([[0,0,0,.071],[f*.159,0,0,.108],[f*.28,0,0,.122],[f*.383,0,0,.101],[f*.446,0,0,.056]],0xffefed,30,10))
 p.tube([[f*.299,.069,.002,.043],[f*.389,.13,0,.021],[f*.458,.136,0,0]],bone,20,7)
 p.bone=b+1
 p.sphere(0,0,0,.079,.076,.083,jet,23,10,8)
 casework(p,()=>p.tube([[0,0,0,.06],[f*.058,.012,0,.089],[f*.146,0,0,.071],[f*.274,0,0,.053],[f*.493,-.013,0,.037]],0xffded2,30,11))
 p.tube([[f*.417,-.017,0,.032],[f*.457,-.012,0,.041],[f*.571,-.008,0,.028],[f*R,0,0,0]],bone,20,8)
 for(let j of [0,1])p.tube([[f*(.059+j*.117),-.026,0,.032],[f*(.117+j*.117),-.118,0,.024],[f*(.156+j*.117),-.166,0,0]],gold,20,7)
}
function claw(p,pos,parent,f){
 const b=f<0?16:19
 parent[b]=0;parent[b+1]=b;parent[b+2]=b+1
 pos[b].set(f*.272,-.064,.23)
 pos[b+1].set(f*.401,.013,.312)
 pos[b+2].set(0,.008,.228)
 p.bone=b
 casework(p,()=>p.tube([[0,0,0,.104],[f*.209,-.082,.058,.144],[f*.36,-.046,.173,.137],[f*.392,.01,.294,.102]],0xf5c7a7,30,12))
 p.sphere(f*.401,.013,.312,.104,.101,.103,jet,0,14)
 p.bone=b+1
 const size=f<0?1.189:.975
 p.matrix(0,0,0,0,0,0,size,()=>{
  casework(p,()=>p.tube([[0,0,0,.093],[0,0,.078,.176,.136],[.021*f,.026,.209,.209,.186],[.009*f,.031,.314,.169,.171],[0,-.013,.361,.119,.138],[0,-.026,.379,.057,.113]],0xfff2db,30,17,1,1,[0,1,0]))
  for(let j=0;j<4;j++){
   const z=.043+j*.079
   p.tube([[0,.123,z,.059],[0,.177,z,.046],[0,.249+.029*sin(j),z+.064,0]],j%2?gold:bone,20,9)
  }
  for(let j of [-1,1])p.rod([0,.044,j*.021+.042],[j*.127,.017,.11],.027,gold,20,7)
  casework(p,()=>p.tube([[0,-.039,.213,.111,.156],[f*.024,-.081,.345,.096,.11],[f*.025,-.101,.517,.064,.087],[f*.024,-.122,.697,.053,.051],[0,-.102,.756,.032,.022],[-.021*f,-.061,.79,0]],0xffceaf,30,13,1,1,[0,1,0]))
  for(let j=0;j<6;j++){
   let z=.349+.067*j,h=-.012-.014*j
   p.tube([[0,h-.036,z,.041],[0,h,z+.016,.032],[0,h+.036+(j%2)*.034,z+.033,0]],bone,20,7)
  }
 })
 p.bone=b+2
 p.matrix(0,0,0,0,0,0,size,()=>{
  casework(p,()=>p.tube([[0,.053,.027,.129,.17],[f*.013,.097,.167,.12,.16],[f*.023,.139,.249,.116,.122],[f*.021,.136,.351,.084,.091],[f*.003,.084,.457,.059,.066],[0,.024,.544,.031,.034],[-.012*f,-.033,.583,0]],0xfff8e2,30,15,1,1,[0,1,0]))
  for(let j=0;j<5;j++){
   const z=.182+.067*j,h=.047+.014*sin(j*.91)
   p.tube([[0,h+.046,z,.039],[0,h-.004,z+.017,.031],[0,h-.056,z+.032,0]],bone,20,8)
  }
  barnacle(p,.027,.232,.182,.031)
 })
}
export function hermit(p,pos,parent){
 pos[0].y=.438
 shell(p,pos,parent)
 stalks(p,pos,parent)
 for(let f of [-1,1]){
  for(let i=0;i<3;i++)scuttle(p,pos,parent,f,i)
  claw(p,pos,parent,f)
 }
}
function action(a){
 let wind=0,hit=0
 const m=a.act
 if(m){
  const stop=1-smooth(m.wind+.176,m.duration,m.t)
  hit=smooth(m.wind-.163,m.wind+.076,m.t)*stop
  wind=smooth(0,m.wind*.696,m.t)*stop-hit
 }
 return [wind,hit,clamp((a.hurt||0)*4),smooth(0,.614,a.death||0),clamp((a.air||0)*2)]
}
// Infer the ankle height in the moving shell's local frame. Do a second
// iteration where a bank's slope also alters the horizontal contact point.
const basis=new T.Matrix4(),foot=V(),angles=new T.Euler()
function solveFeet(rig){
 rig.node.updateMatrix()
 basis.makeRotationFromEuler(angles.set(rig.rot[0].x,rig.rot[0].y,rig.rot[0].z,'YXZ')).setPosition(rig.pos[0])
 basis.premultiply(rig.node.matrix)
}
function ankle(rig,b,x,z,level){
 const {field,pos}=rig,p=pos[b]
 if(!field||basis.elements[5]<.54)return level
 let y=p.y-level
 for(let i=0;i<2;i++){
  foot.set(p.x+x,y,p.z+z).applyMatrix4(basis)
  const error=(field(foot.x,foot.z)-foot.y)/basis.elements[5]
  if(abs(error)<.001)break
  y+=error
 }
 return clamp(p.y-y,level-.311,level+.306)
}
export function shuffle(rig,a,t){
 const {rot:r,pos:p}=rig
 const [load,snap,hurt,death,flying]=action(a)
 const walk=a.walk||0,stride=a.stride||0
 const j=sin(4.05*t)
 p[0].y=.437+.023*j+.039*walk*abs(cos(stride*2))-.068*load+.124*snap-.116*death
 r[0].x=(a.tipped||0)+.109*snap-.059*load-.198*hurt
 r[0].z=(a.rolled||0)+PI*death+.099*sin(stride)*walk+.34*flying
 solveFeet(rig)
 r[1].set(.044*j-.079*snap,.061*cos(t*1.638),.045*sin(t*2.71)-r[0].z*.039)
 for(let f of [-1,1]){
  r[f<0?2:3].set(.279+.102*sin(4*t+f)+.692*hurt+.38*load+.97*death,-f*.119,-f*(.467+.162*sin(t*3.57)+.142*snap))
  for(let i=0;i<3;i++){
   const b=(f<0?4:10)+i*2,q=(i+(f<0?1:0))*PI+stride*1.266
   const dz=sin(q)*.163*walk+(1-i)*.492-.046,dx=(i===1?.658:.464)-.137*load-.09*snap
   const ground=p[0].y+p[b].y
   const h=(flying||death?ground:ankle(rig,b,f*dx,dz,ground))-.186*max(0,cos(q))*walk-.159*flying
   const d=Math.hypot(dx,dz),v=Math.acos(clamp((d*d+h*h-L*L-R*R)/(2*L*R),-.97,.998))
   const roll=atan2(R*sin(v),L+R*cos(v))-atan2(h,d)
   r[b].set(0,-f*atan2(dz,dx),f*(roll+flying*.41))
   r[b+1].z=-f*v
  }
  const b=f<0?16:19
  r[b].set(-.216+.083*j*f+.184*walk*sin(stride)*f-.257*load-.273*snap+.811*hurt,-f*(.188-.897*load+.399*snap+.136*hurt),f*(.111*j+.238*load-.131*snap))
  r[b+1].set(.133+.089*drift(t,f)+.297*load+.191*snap,-f*(.392-.142*load-.325*snap),f*(.816+.123*snap+.446*load))
  r[b+2].x=-.366-.117*drift(t,2*f)-.813*load+.319*snap+.213*hurt
 }
}
const drift=(t,f)=>cos(t*3.77+f*.97)


const ash=0x566288,blue=0x34476b,ivory=0xffebdb
// Each flight feather has two vanes and a bright rachis. The direction of
// the UV grain follows the shaft even at the wrist's narrowest fold.
function feather(p,base,tip,width,c,edge,tilt=0,curl=.04,rows=6){
 const [x,y,z]=base,[u,v,w]=tip
 let d=Math.hypot(w-z,u-x),a=d?(w-z)/d:1,b=d?(x-u)/d:0
 p.grid(4,rows,(s,t)=>{
  const cross=2*s-1,n=sin(t**1.241*PI)**.568
  const h=width*cross*(.184*(1-t)+n)*(1-.126*cross)
  const cut=.043*n*(1-Math.abs(cross)),cup=-tilt*h+curl*t*(1-t)*4
  const g=tone(c,edge,t**1.6)
  const color=tint(g,(.657+.343*min(1,t*3.73))*(1+.112*cross))
  p.v(x+(u-x)*t+a*h,y+(v-y)*t+cup+cut*width*2.94,z+(w-z)*t+b*h,s,t,80,color)
 })
}
function plumage(p,pos,parent,f){
 const b=f<0?4:7
 parent[b]=0;parent[b+1]=b;parent[b+2]=b+1
 pos[b].set(.107*f,.116,.133);pos[b+1].set(.412*f,.051,-.116);pos[b+2].set(f*.381,.019,.054)
 for(let j=0;j<2;j++){
  p.bone=b+j
  const arc=j===0?-.119:.05
  casework(p,()=>p.tube([[0,0,0,.139,.103],[f*.14,.027,arc*.38,.178,.109],[f*.277,.037,arc*.717,.166,.094],[f*.413,.027,arc,.121,.068]],j===0?0xfff3db:0xdfe6ff,30,12,1,1,[0,0,1]),true,.88)
  for(let i=0;i<5;i++){
   const s=i*.085,x=(s+.035)*f,z=arc*s/.415
   const t=j?.95+.16*sin(i):.848+.15*cos(i)
   feather(p,[x,.006,z+.02],[x+f*(.069+j*.189+s*.09),-.067-i*.008,z-.537*t],.097,ash,j?blue:steel,f*.344,.059)
   feather(p,[x,.077,z+.045],[x+f*(.145+j*.052),.021,z-.326*t],.092,0x8394ae,i%2?ash:pearl,f*.3,.024)
   feather(p,[x,.092,z+.108],[x+f*.117,.084,z-.202*t],.066,0xe4cfce,0xa8abbf,f*.08,.035)
  }
 }
 p.bone=b+2
 casework(p,()=>p.tube([[0,0,0,.098,.071],[f*.124,.008,.032,.111,.072],[f*.262,.006,-.027,.079,.043],[f*.351,.017,-.079,.012,.01]],0xe3e2ff,30,11),true,.81)
 for(let i=0;i<8;i++){
  const s=i/7,a=1.577*s-.114,l=.81+.071*sin(i*.627)-.197*s
  const tx=cos(a)*l,ty=-.141+.18*cos(i*.471),tz=-sin(a)*l
  feather(p,[f*(.091+s*.107),0,-.009],[f*(tx+.237),ty,tz],.108,i<4?blue:ash,jet,f*(.163+.411*s),.071)
  feather(p,[f*.137,.007,.003],[f*(.27+tx*.668),ty*.517+.033,tz*.721],.079,ash,i%3?0x627599:0xcac9d9,f*.441,.039)
  feather(p,[f*.027,.053,.073],[f*(.167+tx*.537),ty*.2+.034,tz*.52],.083,0xb4b4cb,blue,f*.231,.029)
 }
 p.tube([[0,.046,.081,.023],[.102*f,.021,.122,.03],[.256*f,.022,.099,.019],[.441*f,.008,.132,0]],gold,20,9)
 for(let a of [0,1,2])p.tube([[f*(.09+.037*a),0,.109,.019],[f*(.13+.037*a),.019,.17-.004*a,.011],[f*(.19+.037*a),.021,.214-.021*a,0]],sun,20,7)
}
function talon(p,pos,parent,f){
 const b=f<0?10:13
 parent[b]=0;parent[b+1]=b;parent[b+2]=b+1
 pos[b].set(f*.107,-.069,-.074)
 pos[b+1].set(0,-.186,.047)
 pos[b+2].set(0,-.194,.023)
 p.bone=b
 casework(p,()=>p.rings(0,0,0,[[-.257,.031,.051,0,.059],[-.177,.067,.08,0,.049],[-.114,.096,.104,0,.014],[-.046,.099,.097],[.039,.056,.069]],0xf8eef1,30,13),true)
 p.bone=b+1
 p.tube([[0,0,0,.049],[0,-.071,.019,.037],[0,-.114,0,.03],[0,-.194,.023,.038]],0xd18738,23,11)
 for(let n=0;n<4;n++)p.cyl(0,-.136-n*.016,.012,.038,.006,bronze,20,8)
 p.cyl(0,-.094,.009,.047,.053,gold,20,13)
 p.cyl(0,-.094,.009,.05,.018,red,0,12)
 p.bone=b+2
 p.sphere(0,-.011,0,.049,.034,.067,gold,23,9,7)
 for(let i of [-1,0,1,2]){
  const z=i===2?-.091:i?.107:.161,x=i===2?0:i*.071
  p.tube([[0,-.006,0,.024],[x*.67,-.022,z*.613,.024],[x,-.011,z,.017]],gold,23,8)
  p.tube([[x*.947,-.012,z*.926,.021],[x,-.013,z,.02],[x*1.13,-.042,z*1.24,.016],[x*1.11,-.094,z*1.35,.009],[x,-.137,z*.984,0]],jet,20,8)
 }
}

function down(p,draw){
 const start=p.n
 draw()
 for(let k=start*4;k<p.n*4;k+=4){
  p.u[k]=.512+p.u[k]*.474
  p.u[k+1]=.397+p.u[k+1]*.096
 }
}
function falcon(p,pos,parent){
 parent[1]=0;parent[2]=1;parent[3]=2
 pos[1].set(0,.114,.169);pos[2].set(0,.107,.129);pos[3].set(0,-.042,.144)
 p.bone=1
 casework(p,()=>p.sphere(0,.03,.038,.199,.245,.184,0xfff7ec,30,17,11),true)
 for(let i=0;i<15;i++){
  const a=i*TAU/15,x=sin(a),z=cos(a)
  const X=.23*x,Y=.014-.061*sin(5*a),Z=.236*z
  feather(p,[x*.068,.202,.048+z*.068],[X,Y-.206,Z-.083],.084,pearl,i%3===0?ivory:0xbdb2ba,sin(a),.076)
 }
 p.bone=2
 down(p,()=>p.sphere(0,.027,-.016,.186,.191,.198,0xfff4ea,30,25,17))
 for(let f of [-1,1]){
  p.matrix(.083*f,.042,.142,-.063,.46*f,.427*f,1,()=>{
   p.sphere(0,0,0,.097,.061,.037,jet,0,17,11)
   p.sphere(0,0,.011,.061,.045,.033,0x902421,0,18,11)
   p.sphere(-.013*f,0,.028,.043,.032,.024,0xf94623,21,15,11)
   p.sphere(-.018*f,.002,.046,.016,.021,.011,jet,0,13,9)
   p.sphere(-.027*f,.013,.058,.008,.008,.007,pearl,21,9,7)
   p.tube([[-.08,.009,.042,.012],[-.034,.032,.036,.024],[.061,.056,.029,.021],[.159,.049,-.044,.009],[.193,.096,-.096,0]],0x282037,0,9)
   down(p,()=>p.tube([[-.08,.021,.036,.013],[-.037,.049,.034,.022],[.033,.072,.031,.024],[.143,.071,-.013,.019],[.173,.084,-.096,0]],pearl,30,10))
  })
  p.tube([[.062*f,.021,.167,.014],[.141*f,-.024,.135,.024],[.16*f,-.057,.096,.017],[.224*f,-.116,.1,0]],jet,0,8)
  for(let i=0;i<7;i++){
   const y=.06-i*.027
   const w=sin(2.84*i)*.039
   down(p,()=>p.tube([[f*.105,y+.013,.086,.036],[f*.157,y+.017,.013,.043],[f*.178,y-.033,-.056,.043],[f*(.187+w),y-.049,-.128,.034],[f*(.206+w),y-.026-.013*i,-.227+w,.013],[f*(.284+w),y+.049-.021*i,-.293-w,0]],i%3?0xfff0e1:0xc1bbc4,30,10))
   feather(p,[f*.146,y+.027,.044],[f*(.207+w),y-.084-.017*i,-.213],.039,pearl,0xbba9a6,f*.358,.032,8)
  }
  for(let j=0;j<6;j++){
   const x=f*j*.03
   const high=.301-.018*j+.021*sin(j*2.817)
   feather(p,[x*.539,.146,.101],[x*1.854,high,-.311+.087*cos(j)],.046,pearl,j%2?0x928ea9:ivory,.486*f,.048+.02*cos(j),9)
   down(p,()=>p.tube([[x*.477,.15,.074,.021],[x*.72,.201,.016,.03],[x,.219,-.042,.046],[x*1.139,high-.047,-.194,.027],[x*1.456,high+.012,-.274-.021*j,0]],j%2?0xffecdb:pearl,30,7))
  }
  p.tube([[0,.138,.169,.021],[f*.127,.142,.087,.016],[f*.194,.114,.007,.013],[.196*f,.091,-.116,.012]],gold,20,9)
  p.tube([[0,.096,.192,.009],[.067*f,.15,.146,.016],[.134*f,.176,.08,.014],[.217*f,.223,.014,0]],gold,20,8)
 }
 p.rings(0,.145,.18,[[-.071,0],[-.008,.034,.017],[.074,0]],sun,20,4)
 p.sphere(0,.151,.196,.017,.028,.011,0xd12b19,21,8,6)
 p.tube([[0,.017,.122,.079,.063],[0,.011,.197,.062,.063],[0,-.021,.262,.05,.053],[0,-.068,.309,.029,.031],[0,-.124,.312,.012,.017],[0,-.147,.287,0]],0xe49426,20,15,1,1,[1,0,0])
 p.tube([[0,.073,.176,.013],[0,.072,.211,.011],[0,.034,.264,.009],[0,-.041,.318,.003]],sun,0,7)
 for(const f of [-1,1])p.sphere(.061*f,.018,.21,.012,.009,.027,jet,0,9,6)
 p.bone=3
 p.tube([[0,-.016,-.049,.076,.049],[0,-.02,.052,.058,.031],[0,-.048,.133,.016,.02],[0,-.066,.159,0]],bronze,20,11,1,1,[1,0,0])
 p.tube([[0,-.009,-.021,.068,.031],[0,.006,.044,.043,.022],[0,-.033,.112,.02,.009]],0x872534,0,9,1,1,[1,0,0])
}
export function osprey(p,pos,parent){
 p.bone=0
 pos[0].set(0,1,0)
 casework(p,()=>p.sphere(0,0,0,.237,.264,.398,0xdde4ff,30,19,13),true)
 for(let f of [-1,1]){
  plumage(p,pos,parent,f)
  talon(p,pos,parent,f)
 }
 falcon(p,pos,parent)
 p.bone=16;parent[16]=0;pos[16].set(0,-.034,-.254)
 for(let i=-5;i<=5;i++){
  const v=i*.057
  feather(p,[v*.173,0,.074],[v*1.54,-.194,-.76+abs(v)*.617],.087,blue,i%3?0x212035:ivory,i*.04,.039)
  feather(p,[v*.096,.139,.097],[v*.96,-.077,-.543+abs(v)*.461],.074,0x909dbf,blue,i*.16,.023)
 }
}
export function glide(rig,a,t){
 const {pos:p,rot:r}=rig
 const [pull,dive,hurt,death,flying]=action(a)
 const walk=a.walk||0,flap=t*10.054,s=sin(flap)
 const diveIn=a.act?smooth(a.act.wind,a.act.wind+.32,a.act.t)*(1-smooth(a.act.duration-.44,a.act.duration,a.act.t)):0
 p[0].y=1.034+.063*sin(3*t)-.099*s+.496*pull-.278*dive-.617*death-.11*flying
 r[0].x=(a.tipped||0)+.23*walk+.104*cos(3*t)-.338*pull+.341*dive-.541*hurt
 r[0].z=(a.rolled||0)+.076*sin(t*2.796)+death*2.146
 r[1].x=.062*s+.111*walk+.136*pull-.079*dive
 r[2].set(-r[0].x*.679-.041*s+.16*pull,.109*cos(3*t)*(1-dive),-.097*s)
 r[3].x=.083+.064*sin(t*2)+.488*pull+.718*dive+.344*hurt
 r[16].set(.148*s-.177*dive+.293*walk,.281*sin(3.77*t),.256*pull+.12*death)
 for(let f of [-1,1]){
  const b=f<0?4:7
  const power=1-clamp(.891*pull+dive+.873*death)
  r[b].set(-.122+.199*cos(flap)*power,f*(.006+.122*walk+.486*pull+.642*dive+.616*death),f*(.607*s*power+.243+.861*pull-.469*dive+.816*hurt-.557*death))
  r[b+1].set(-.223,f*(.017+.441*pull+.297*dive),f*(.572*sin(flap-.979)*power-.154+.479*pull+.687*dive))
  r[b+2].set(.136,-f*(.124+.271*pull+.249*dive),f*(.613*sin(flap-1.713)*power-.213-.799*pull-.474*dive+.143*hurt))
  const l=f<0?10:13
  r[l].set(.079+.603*walk+.069*s+.36*pull-1.137*dive-.614*diveIn,f*.481,f*(.063+.274*pull+.141*dive))
  r[l+1].x=.63+.07*cos(flap)-.684*dive
  r[l+2].x=.18+.495*pull-.136*dive
 }
}


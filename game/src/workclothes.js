// After the bell. Coordinated outfits for four of the former wardens.
// The wrap is unrolled from the centre of the sternum to each side seam.
// All of the tools and mementos are separate from their facial animation.
import {T,PI,TAU,HALF,V,cos,sin,max,smooth,abs,rng,tint,tone} from './math.js'
import {plant,skeleton,brass,gold,iron,leather,cream,coal} from './rig.js'
import {Pen} from './mesh.js'
import {strand} from './visage.js'
import {calmHead} from './wild.js'
import {holdTool} from './gestures.js'
const sides=[-1,1]
const indigo=0x262042,ink=0x211623,hide=0x613535,ecru=0xffedc9,silver=0xb9ccde,steel=0x63677e
const chest=[0xe49a61,0xa57866,0x3d629b,0x363571]
const glove=[0x653721,0x492831,0xf5f1fe,0x3e2a35]
const weights=[1.706,1.795,.938,1.164],heights=[1.142,1.159,1.013,1.051]
const gem=[0xa2cc63,0xff6a24,0x82e9ff,0x77baff]

// Thick locks follow a curved scalp, so keep the highlight attached to the
// outer surface even where a lock bends from the forehead to the nape.
function lock(p,points,light,cold){
 const curve=new T.CatmullRomCurve3(points.map(v=>V(...v)))
 const radius=new T.CatmullRomCurve3(points.map((v,j)=>V(v[3],j,0)))
 const v=V(),out=V(),axis=V(),tangent=V(),dir=V()
 const base=cold?0xacaecc:0x221c36,hi=cold?0xffffed:0x615782
 const seed=points[1][0]*231,steps=3*(points.length-1)
 let width
 p.grid(9,steps,(s,t,j)=>{
  if(!j){
   curve.getPoint(t,v);curve.getTangent(t,dir)
   width=max(0,radius.getPoint(t).x)
   out.copy(v);out.y-=.136;out.z+=.045
   tangent.crossVectors(dir,out).normalize()
   axis.crossVectors(tangent,dir).normalize()
  }
  const a=TAU*(s-.5),C=cos(a),S=sin(a)
  const lift=C*.693*width,edge=S*width
  const g=max(.03,C*.917+.08)*light
  const color=tone(base,hi,g)
  const col=tint(color,(cold?.859:.756)+.162*C+.071*cos(3.116*j+seed)+.081*sin(t*5)-.185*t**5)
  p.v(v.x+lift*axis.x+edge*tangent.x,v.y+lift*axis.y+edge*tangent.y,v.z+lift*axis.z+edge*tangent.z,Math.floor(seed)+s,t,69,col)
 })
}
function hairAndBraids(p,i){
 const cold=i===2,base=cold?0xc3bfd9:0x292340,hi=cold?0xffffff:0x73699e
 p.bone=2
 if(cold){
  // One of the two returned bells, tied into her left braid.
  p.rings(0,0,-.012,[[.141,.094,.084],[.197,.101,.103],[.218,.094,.096],[.245,.084,.078],[.267,.057,.061],[.274,.039,.043],[.277,0]],0xaaa7c8,79,31,5,1)
  const r=rng(6969)
  for(let f of sides)for(let j=0;j<14;j++){
   const z=.083-.012*j,y=.239+.031*sin(PI*j/13)
   const apex=y+.019+r(0,.016),x=.121+.012*sin(j*1.37)
   lock(p,[[.009,.214,z*.741,.011],[.022*f+.011,y,z,.023],[.052*f+.011,apex,z+.003,.024],[.093*f,y-.009,z+.01,.026],[f*x,.16,.922*z,.019],[f*(x+.016),.086+r(-.051,.031),z-.021,.01],[f*(x+.023),r(-.018,.058),z-.017,0]],r(.75,1.11),true)
  }
  for(let j=0;j<4;j++){
   const f=j%2===0?1:-1
   strand(p,[[-.014,.228,.081,.005],[f*.023,.204,.103,.013],[f*.045,.17,.108,.007],[f*(.014+j*.014),.119+.014*j,.103,0]],0xb6b4d1,hi,6,[f*.36,.277,1],3)
  }
  for(let j=-4;j<=4;j++){
   let x=j/4
   strand(p,[[x*.07,.201,-.042,.012],[x*.093,.258,-.056,.036],[x*.118,.17,-.106,.048],[x*.145,-.104,-.164,.042],[x*.246,-.253+.09*cos(j),-.176,.028],[x*.208,-.427+.113*cos(j),-.233,0]],base,hi,7,[x,.163,-.77])
  }
  for(let f of sides){
   for(let j=0;j<4;j++){
    const x=.137+.014*j,z=.092-.014*j
    lock(p,[[.017,.211,.077,.01],[.068*f,.234-.002*j,.073,.021],[.096*f,.183,z,.014],[.116*f,.113,z-.019,.016],[x*f,.063-.017*j,z-.011,.009],[f*(x+.009),.044-.031*j,z+.011,0]],.813,true)
   }
   p.sphere(.092*f,.052,.033,.01,.013,.015,0x489bc6,20)
   p.rod([.092*f,.045,.033],[.099*f,.025,.038],.003,gold,20,7)
   p.sphere(.1*f,.022,.039,.006,.009,.006,gold,20)
  }
  for(let j=0;j<7;j++){
   const x=.122+.007*sin(j*1.04),z=.045+j*.01
   p.sphere(x,.032-j*.028,z,.021,.028,.025,0xcfd7ef,23)
   strand(p,[[x-.014,.051-j*.028,z,.007],[x+.012,.041-j*.028,z+.018,.016],[x+.021,.024-j*.028,z+.01,.01],[x,.005-j*.028,z,0]],base,hi,7)
  }
  p.sphere(.121,-.158,.117,.021,.013,.02,0x244285,23)
  chime(p,.122,-.165,.118,.75)
  return
 }
 p.sphere(0,.142,-.032,.123,.147,.143,base,23,23,14)
 const r=rng(4719)
 for(let j=-13;j<=13;j++){
  const a=j*.107,x=sin(a),z=cos(a),y=r(.254,.308)-.054*x*x
  const h=r(.092,.154)
  lock(p,[[x*.096,.133,z*.083,.006],[x*.105,.174-.018*x,z*.108,.02],[x*.104-.018,y-.061,z*.137-.022,.027],[x*.129-.031,y,z*.111-.057,.031],[x*.141-.011,y+.008,z*.086-h,.02],[x*.146+.018,y-.014,z*.042-.179,.016],[x*.174+.036,y+r(-.061,.041),z*.041-r(.19,.252),0]],r(.639,1.092),false)
 }
 for(let j=0;j<7;j++){
  const x=.036-.011*j
  lock(p,[[.072,.161,.037,.018],[.071,.232,.082,.024],[x,.249,.112-.005*j,.023],[x-.066,.198,.132-.002*j,.016],[x-.083,.144+.005*j,.121,.009],[x-.057,.114+.008*j,.133,0]],.825,false)
 }
 for(let f of sides)for(let j=0;j<6;j++){
  const x=.086+.009*j
  lock(p,[[x*f*.76,.151,.052,.012],[f*x,.19,.062-.013*j,.021],[x*1.137*f,.226+.006*j,-.012,.026],[x*1.261*f,.227,-.091,.021],[x*1.437*f,.234+.015*j,-.156,0]],r(.621,1),false)
 }
 for(let f of sides)for(let j=0;j<9;j++){
  const x=f*.107,y=.082+.009*j,z=.054-.011*j
  strand(p,[[x*.68,y,.047,.012],[x*.979,y+.038,z,.029],[x*1.167,y+.071,z-.029,.021],[x*1.284,y+.083,z-.076,.018],[x*r(1.327,1.697),y+.072+r(-.038,.043),z-.147,0]],base,hi,7,[f,.213,.426],3)
 }
 p.rings(0,0,-.048,[[-.128,.067,.053],[-.047,.079,.065],[.034,.09,.095],[.083,.05,.056]],0xc07b4f,0,19)
 for(let f of sides){
  p.sphere(.114*f,.057,-.014,.023,.053,.029,0xdc844c,23,14,9)
  p.hoop(f*.126,.007,-.003,.014,.0031,gold,20,16)
  for(let j=0;j<7;j++){
   const a=.75+j*.36,x=f*sin(a),z=cos(a)
   strand(p,[[x*.092,.168,z*.097,.031],[x*.102,.102,z*.106,.034],[x*.121,.051,z*.137-.051,.031],[x*.126,.008,z*.124-.046,.033],[x*.143,-.084+.062*cos(j*2.17),z*.142-.018,0]],base,hi,7,[x,.14,z])
  }
  strand(p,[[.079*f,.152,.059,.013],[.089*f,.118,.067,.017],[.092*f,.094,.061,.01],[.088*f,.042,.063,0]],base,hi,7)
  strand(p,[[.026*f,.199,.069,.012],[.036*f,.216,.101,.021],[.049*f,.182,.113,.018],[.036*f,.141,.118,.008],[.016*f,.12,.124,0]],base,hi,7,[f*.22,.31,1],3)
 }
 strand(p,[[-.063,.195,.024,.011],[-.036,.233,.082,.019],[-.044,.198,.116,.019],[-.059,.149,.112,.008],[-.042,.135,.131,0]],base,hi,7)
 strand(p,[[0,-.034,.111,.017],[.008,-.058,.109,.02],[0,-.079,.087,.011],[.003,-.085,.102,0]],base,hi,8)
}
function chime(p,x,y,z,s){
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[-.047,.026],[-.04,.03],[-.035,.025],[-.025,.018],[-.009,.017],[0,.011],[.003,.004]],gold,20,14)
  p.cyl(0,-.044,0,.024,.002,ink,23,16)
  p.sphere(0,-.048,0,.008,.008,.008,brass,20)
 },s)
}
function mantel(p,i,width){
 // X, Z and heights use the actual shoulder and pelvis dimensions.
 const ox=i<2,cold=i===2
 const shape=[
  [-.047,.143,.103,0],[.01,.141,.107,.008],[.059,.136,.098,.005],
  [.112,.133,.091,.009],[.166,.146,.104,.012],[.209,.156,.111,.016],
  [.251,.162,.104,.013],[.304,.171,.091,.004],[.337,.169,.082,.001],
  [.371,.138,.071,.001],[.406,.077,.062,.004],[.434,.052,.044,0]
 ]
 p.bone=1
 for(let front of [1,-1]){
  p.grid(26,shape.length-1,(s,t,u,j)=>{
   const [y,w,d,z]=shape[j],a=(s-.5)*PI,S=sin(a),C=cos(a)
   const g=.005*sin(21*s+y*4.1)*smooth(.192,.05,y)
   const X=(w+g)*S*width,Z=((d+g)*C+z*C)*width*front
   const Y=y+(ox?.026*(j/11)**2:0)
   const tx=(i%2+.5+.479*(.431*S+.569*(2*s-1)))*.5
   const ty=(1-(i>>1)+.019+.962*(y+.047)/.481)*.5
   const shade=.644+.413*C**.528
   p.v(X,Y,Z,front>0?tx:s,front>0?ty:t,front>0?30:ox?73:75,front>0?tint(0xffffff,shade):tint(chest[i],.77+.244*C))
  },front<0)
 }
 if(ox){
  for(let f of sides){
   const x=.184*f
   p.tube([[x*.838,.163,.13,.018],[x,.241,.116,.022],[x*1.062,.305,.102,.022],[x*1.126,.368,.047,.026],[x*1.043,.386,-.041,.023],[x,.302,-.105,.024],[x*.621,.143,-.14,.019]],0x46221d,23,9)
   p.sphere(x,.289,.124,.022,.02,.01,gold,20)
   p.tube([[x,.284,.129,.004],[x,.359,.088,.007],[x,.38,-.036,.007],[x*.966,.279,-.105,.003]],0xdf9541,20,8)
  }
  p.rings(0,.419,0,[[-.097,.172,.146],[-.062,.203,.175],[-.031,.172,.151],[.027,.181,.136],[.032,.129,.134]],i?0xbe8661:0x8bb68c,i?70:76,28,1,1,0,([x,y,z],a)=>[x,y-.27*z+.013*cos(5*a),z])
 }else if(cold){
  p.rings(0,.357,.001,[[-.049,.154,.135],[-.012,.192,.123],[.039,.217,.157],[.087,.181,.125],[.093,.111,.089],[.077,.087,.079]],0xfaf4fa,75,31,1,1,0,([x,y,z],a)=>[x,y-.257*z+.018*cos(4*a),z])
  const r=rng(843)
  for(let j=0;j<27;j++){
   const a=j*TAU/27,x=.164*sin(a),z=.12*cos(a),y=.366-.216*z+.016*cos(a*4)
   p.sphere(x,y,z,.049,.033+r(.009,.031),.047,0xfff4fd,75,10,6)
   strand(p,[[x*.934,y+.017,z,.019],[x*1.23,y-.013,z*1.063,.031],[x*1.334,y-.048,z*1.263,.023],[x*1.321,y-r(.066,.112),z*1.309,0]],0xdddaf4,0xfffdf9,6,[x*3,.15,z*6],1)
  }
  p.sphere(-.053,.286,.148,.032,.041,.011,gold,20)
  p.sphere(-.053,.287,.162,.024,.031,.012,gem[i],20)
 }else{
  p.rings(0,.388,-.017,[[-.053,.156,.125],[-.021,.187,.142],[.018,.169,.132],[.073,.115,.102],[.087,.079,.065]],0xb3acde,72,28,1,1,0,([x,y,z])=>[x,y-.153*z,z])
  p.rings(0,.377,-.022,[[-.043,.183,.138],[-.029,.185,.141]],gold,20,28,1,1,0,([x,y,z])=>[x,y-.257*z,z])
  for(let f of sides)for(let j=0;j<3;j++){
   const y=.246-.079*j
   p.sphere(.112*f,y,.113,.01,.012,.007,brass,20)
  }
 }
}

function lower(p,pos,i,W){
 const ox=i<2,cold=i===2
 pos[0].y=ox?.896:cold?.517:.984
 p.bone=0
 p.sphere(0,.054,.006,.146*W,.147,.109*W,i===3?indigo:hide,23,22,13)
 p.rings(0,.116,.005,[[-.038,.158*W,.127*W],[-.019,.161*W,.13*W],[.029,.155*W,.13*W],[.037,.146*W,.123*W]],0xe6cfbc,78,24,2)
 p.box(.012,.112,.13*W,.108,.084,.027,brass,20)
 p.box(.012,.114,.13*W+.01,.088,.062,.021,coal)
 p.sphere(.013,.117,.13*W+.023,.021,.024,.015,gem[i],20,9,6)
 if(ox){
  p.grid(24,9,(u,v)=>{
   const s=u*2-1
   const x=s*(.227+.03*(1-v)),y=.092*v-.346*(1-v)+.031*abs(s)**4
   const z=.231-.076*s*s+.073*(1-v)+.008*cos(7.1*s)
   p.v(x,y,z,u,v,(v<.129||abs(s)>.9)?78:73,i===0?0xfbd8c2:0x936b67)
  })
  for(let j=-5;j<6;j++)p.sphere(j*.041,-.314,.303-.00217*j*j,.011,.012,.011,brass,20,7,4)
 }
 if(cold){
  // One continuous skirt shell from the seat over the knees and shins.
  const hem=[
   [-.34,.219,.104,0,.463],[-.323,.224,.117,0,.471],[-.286,.217,.116,0,.472],
   [-.194,.204,.161,0,.438],[-.086,.186,.223,0,.353],
   [.007,.182,.346,0,.204],[.063,.187,.331,0,.186],[.107,.193,.296,0,.127],[.127,.174,.22,0,.076],[.154,.129,.115]
  ]
  const warp=([x,y,z],a,j)=>[x*(1+.042*sin(8*a+.2*j)),y-.019*sin(7*a)*smooth(5,0,j),z+.014*cos(13*a+.312*j)]
  p.rings(0,0,0,hem,0x7891cf,75,31,1,1,0,warp)
  p.rings(0,0,0,hem.slice(0,3).map(([y,w,d,u,v])=>[y,w+.006,d+.005,u,v]),gold,20,31,1,1,0,warp)
  // The front selvage follows the length of the skirt across both knees.
  for(let f of sides){
   p.grid(9,hem.length-1,(u,v,h,j)=>{
    const [y,w,d,,z=0]=hem[j],a=f*(.27+.566*u)*(.811+.173*v)
    const [X,Y,Z]=warp([sin(a)*(w+.008),y,cos(a)*(d+.008)+z],a,j)
    const col=h===0||h===9?gold:0xb5c7ed
    p.v(X,Y,Z,(.5+.482*(f*(.214+.563*u)))*.5,.017+.459*v,30,col)
   },f<0)
  }
  for(let j=-3;j<=3;j++){
   const a=j*.203
   const [x,y,z]=warp([.223*sin(a),-.279,.488+.119*cos(a)],a,2)
   p.sphere(x,y,z,.007,.009,.007,cream,20,8,5)
  }
 }
 for(let f of sides){
  const b=f<0?10:13
  const w=ox?.144:cold?.072:.092
  const L=ox?.37:.428
  pos[b].x=f*w
  pos[b+1].y=pos[b+2].y=-L
  p.bone=b
  const shade=i===1?0xc7a397:0xdcc8bb
  if(!cold)p.rings(0,0,0,[[-L-.049,.73*w],[-L,.912*w],[-L+.056,.92*w],[-L+.098,.971*w],[-.206,1.021*w],[-.132,1.069*w],[-.058,1.141*w],[.012,1.037*w],[.056,.841*w],[.106,.421*w]],shade,ox?73:72,21,1,1,0,([x,y,z],a)=>[x*(1+.071*cos(5*a)),y+.011*sin(15*y+4*a),z])
  p.bone=b+1
  const boot=ox?.116:.068,shoe=ox?.162:.093
  if(cold)p.rings(0,0,0,[[-L-.048,.057],[-L+.033,.065],[-.278,.068]],indigo,23,17)
  else p.sphere(0,0,0,.973*w,.897*w,.961*w,i===3?0x242238:hide,23)
  if(i===3){
   p.sphere(0,-.007,.069,.08,.112,.034,brass,20,19,9)
   p.sphere(0,-.007,.075,.07,.102,.035,steel,20,19,9)
   p.sphere(0,.014,.109,.019,.031,.006,gold,20)
   for(let k of sides)p.sphere(.051*k,-.043,.098,.009,.009,.009,cream,20)
  }
  if(!cold)p.rings(0,0,0,[[-L-.063,.966*boot],[-L+.043,.922*boot],[-L+.116,.943*boot],[-.174,1.091*boot],[-.106,1.128*boot],[-.064,1.053*boot],[-.026,1.06*boot],[.013,.938*boot]],shade,73,16)
  for(let h of (cold?[-L+.057]:[-.098,-L+.057])){
   p.rings(0,h,0,[[-.034,1.184*boot],[-.02,1.203*boot],[.019,1.143*boot],[.028,1.096*boot]],0xd2936b,78,19)
   p.sphere(f*(boot*1.01),h+.002,boot*.597,.019,.021,.017,gold,20)
  }
  p.bone=b+2
  const depth=ox?.182:.15
  const h=ox?-.154:cold?-.109:-.124
  p.rings(0,0,.038,[[h,shoe*.578,depth*.631],[h+.01,shoe*.938,depth],[h+.036,shoe,depth*1.02],[h+.048,shoe*.965,depth],[h+.092,shoe*.978,depth*.948],[h+.12,shoe*.836,depth*.881],[.029,boot,boot,0,-.027],[.068,boot*.817,boot,0,-.034]],ox?0x4a3430:0x784538,23,22)
  p.rings(0,0,.038,[[h,0,0],[h,shoe,depth],[h+.029,1.009*shoe,depth*1.024],[h+.035,.97*shoe,depth]],ink,23,21)
  if(!ox){
   p.rings(0,0,.038,[[h+.029,shoe*1.002,depth*1.037],[h+.04,shoe*1.013,depth*1.038]],brass,20,21)
   p.matrix(0,h+.094,.104,.138,0,0,1,()=>{
    p.hoop(0,0,.084,.023,.005,gold,20,13)
    p.sphere(0,0,.086,.014,.014,.007,gem[i],20)
   })
  }
  if(ox)p.tube([[0,h,.21,.019],[0,h+.063,.213,.018],[0,h+.118,.192,.008],[0,.013,.081,0]],ink,22,7)
  else for(let j=0;j<3;j++)p.rod([-.053,.01-j*.017,.071+j*.019],[.056,.006-j*.017,.068+j*.021],.0054,ecru,23,6)
 }
}
function sleeves(p,pos,i,W){
 const ox=i<2,cold=i===2
 for(let f of sides){
  const arm=f<0?4:7
  pos[arm].set(f*(ox?.339:cold?.151:.187),ox?.284:.341,0)
  const a=ox?.373:.291,b=ox?.354:.272
  pos[arm+1].y=-a;pos[arm+2].y=-b
  const r=ox?.144:cold?.078:.087
  p.bone=arm
  p.rings(0,0,0,[[-a-.036,.61*r],[-a,.817*r],[-a+.066,.996*r],[-.163,1.019*r],[-.083,1.17*r],[.008,r],[.046,.831*r],[.066,.533*r],[.084,0]],i===0?0xd9c9ad:i===1?0xe9ab97:i===2?0x698dc8:0x9379b3,ox?75:cold?75:72,19,1,1,0,([x,y,z],t)=>[x*(1+.083*sin(t*5+y*7)),y+.012*sin(t*4+y*17),z])
  if(ox){
   p.rings(0,-.23,0,[[-.056,r*.947],[-.03,r*1.131],[.008,r*1.119],[.018,r*1.09],[.05,.988*r]],i===0?0xffffff:0xd49b81,75,22,1,1,0,([x,y,z],a)=>[x,y+.016*cos(4*a),z])
  }else if(!cold){
   p.rings(0,.026,0,[[-.023,.113],[-.01,.127],[.009,.126],[.027,.116],[.061,.071],[.074,0]],indigo,23,21)
   p.rings(0,.016,0,[[0,.128],[.009,.13],[.017,.129]],gold,20,21)
   for(let j=0;j<18;j++){
    const a=j*TAU/18,x=sin(a),z=cos(a)
    p.tube([[x*.122,.003,z*.123,.006],[x*.129,-.042,z*.121,.012],[x*.131,-.075-.013*sin(j),z*.13,.006]],j%2?brass:gold,20,6)
   }
  }
  p.bone=arm+1
  const col=cold?0x7393d6:i===3?0xb5a1cb:glove[i]
  p.rings(0,0,0,[[-b-.019,.461*r],[-b+.043,.622*r],[-b+.091,.659*r],[-.151,.847*r],[-.092,.941*r],[-.039,.862*r],[.034,.641*r],[.069,.412*r]],col,ox?23:cold?75:72,18,1,1,0,([x,y,z],a)=>[x,y+.008*sin(a*2+31*y),z])
  p.rings(0,-b+.06,0,[[-.062,.692*r],[-.031,.741*r],[-.002,.816*r],[.044,.88*r],[.061,.814*r]],cold?0xf3ecff:0xe0b288,cold?75:ox?73:78,17)
  for(let h of [-b+.018,-b+.084])p.cyl(0,h,0,r*(h<-b+.035?.746:.891),.011,gold,20,16)
  p.bone=arm+2
  const S=ox?1.618:W
  p.matrix(0,0,0,0,0,0,S,()=>{
   const c=glove[i]
   p.sphere(0,.001,0,.045,.043,.043,c,23,16,10)
   p.rings(0,0,0,[[-.084,.013,.033],[-.073,.032,.043],[-.056,.039,.051],[-.021,.043,.045],[.009,.041,.036]],c,23,15)
   for(let j=0;j<4;j++){
    const z=(j-1.5)*.023
    p.tube([[f*.014,-.061,z,.016],[f*.022,-.086,z,.013],[f*.013,-.105+.008*abs(j-2),z,.012],[-f*.027,-.114+.011*abs(j-2),z,.011],[-f*.043,-.095,z,.01],[-f*.043,-.078,z,0]],c,23,8)
   }
   p.tube([[-f*.021,-.024,.012,.024],[-f*.041,-.036,.042,.022],[-f*.047,-.052,.054,.015],[-f*.051,-.072,.039,.014],[-f*.049,-.074,.02,0]],c,23,9)
  })
 }
}

function sapling(p){
 // Soft earth in a piece of linen that was once a postal sack.
 p.sphere(0,.089,0,.155,.054,.115,0x583327,8,21,9)
 p.rings(0,0,0,[[-.144,.024],[-.121,.136,.079],[-.064,.18,.125],[.006,.192,.134],[.063,.168,.108],[.124,.174,.104],[.116,.148,.096]],0xe8b880,75,31,1,1,0,([x,y,z],a,j)=>[x,y-.015*cos(a*4.9)*j/5,z*(1+.061*sin(a*7))])
 for(let y of [-.043,.02,.039])p.rings(0,y,0,[[0,.195,.134],[.009,.196,.136],[.014,.193,.138]],leather,23,23,1,1,0,([x,y,z],a)=>[x,y+.021*sin(a+.04*y),z])
 p.tube([[.013,.069,0,.038],[.034,.166,.004,.031],[.016,.27,.01,.024],[.018,.368,.016,.016],[.046,.463,-.005,.012],[.084,.532,0,.006], [.069,.578,-.008,.001]],leather,8,12)
 for(let f of sides){
  let y=.274+.063*f
  p.tube([[.016,y,.018,.017],[.121*f,y+.052,.04,.012],[.216*f,y+.062,.073,.009],[.287*f,y+.146,.064,.003]],leather,8,9)
 }
 for(let j=0;j<13;j++){
  const f=j%2===0?1:-1
  const s=j<8?.139+floor2(j)*.046:.056
  const a=(j<8?.087+j*.252:.141+(j-8)*1.432)*(f===1?1:-1)
  const y=j<8?.337+floor2(j)*.016+f*.051:.377+.046*(j-8)
  p.matrix(j<8?s*f:.047,y,j<8?.061:0,.19,a,j<8?f*.086:.36,1,()=>{
   for(let k of sides)p.grid(4,11,(u,v)=>{
    const x=sin(v*PI)**.731*(1+.119*cos(12*PI*v))*.053*u
    const shade=k===1?0xc7ed53:0x7ad255
    p.v(x*k,v*.136+.055*sin(v*PI)-.046*u,.19*v,v,u,22,tint(shade,.589+.542*v-.07*u))
   },k===-1)
   p.tube([[0,0,0,.004],[0,.087,.063,.003],[0,.135,.11,.002],[0,.139,.19,0]],0xffef9c,22,6)
  })
 }
}
const floor2=j=>Math.floor(j*.5)
function knocker(p){
 p.matrix(0,.063,0,-.13,0,0,1,()=>{
  for(let [z,r,h,c] of [[-.012,.174,.038,iron],[.015,.156,.032,gold],[.044,.143,.021,brass],[.062,.129,.025,coal]]){
   p.matrix(0,0,z,HALF,0,0,1,()=>p.cyl(0,0,0,r,h,c,20,33))
  }
  for(let j=0;j<14;j++){
   const a=TAU*j/14,x=.142*sin(a),y=.142*cos(a)
   p.sphere(x,y,.052,.009,.009,.009,cream,20,8,6)
  }
  p.sphere(0,0,.074,.106,.123,.031,gold,20,16,9)
  p.sphere(0,.017,.104,.057,.063,.035,0xe55016,20)
  for(let f of sides){
   for(let j=0;j<3;j++)p.tube([[f*.031,-.028+.023*j,.092,.018],[f*(.052+.014*j),-.012+.02*j,.157,.018],[f*(.087+.01*j),.031+.015*j,.126,.015],[f*(.114+.011*j),.057+.018*j,.102,0]],gold,20,8)
   p.rod([.061*f,-.068,.102],[.061*f,-.072,.162],.031,gold,20,12,.026)
  }
  p.rod([-.094,-.079,.146],[.094,-.079,.146],.024,brass,20,9)
  p.hoop(0,-.168,.143,.102,.022,gold,20,37)
 })
}
function stew(p){
 p.rings(0,0,0,[[-.058,.039],[-.055,.053],[-.042,.049],[-.036,.063],[-.013,.096],[.028,.116],[.049,.119],[.053,.115],[.052,.107],[.02,.103],[0,.081]],0x32568c,23,34)
 p.rings(0,0,0,[[.022,.115],[.032,.118],[.036,.119]],0xfcf1df,22,33)
 p.rings(0,0,0,[[.043,.12],[.051,.12]],gold,20,29)
 p.cyl(0,.027,0,.107,.019,0xed7a22,22,29)
 for(let j=0;j<14;j++){
  const r=.073+.014*cos(4*j),a=TAU*j/14
  p.sphere(r*sin(a),.038,r*cos(a),.012,.007,.013,j%4===1?0x63ad35:j%3===0?0xe34e18:0xffc95a,22,7,4)
  p.sphere(.047*sin(a),.034,.034*cos(a),.011,.009,.013,0xffd992,22,7,6)
 }
 for(let f of sides)p.hoop(.114*f,.008,0,.029,.0064,0xe6b863,20,12)
 p.tube([[-.064,.031,.007,.006],[-.103,.066,.016,.006],[-.162,.132,.028,.009],[-.166,.14,.028,0]],0x88552f,23,9)
 p.sphere(-.052,.035,.007,.03,.006,.016,0xad7240,23,14,6)
}
function furlough(p){
 // The lightning officer receives an order bearing two stamps, one faded.
 p.grid(18,13,(u,v)=>{
  const c=v<.07||v>.94||u<.082||u>.93?0xe8b272:0xffe3b2
  p.v((u-.5)*.342,(v-.5)*.263,.024*cos(u*TAU)+.019*v+.006*cos(v*2.06),u,v,75,c)
 })
 p.sphere(.006,-.021,-.012,.038,.041,.011,0x881e16,23,16,8)
 p.hoop(.006,-.021,.001,.026,.002,gold,20,15)
 for(let f of sides)for(let j=0;j<3;j++){
  const x=(.054+.029*j)*f,z=-.024*cos(6.283*x/.342)+.008
  p.rod([x,-.103,z+.002],[x,.098-.018*j,z+.01],.0019,0xa65a37,22,6)
 }
 p.tube([[-.059,-.1,.046,.002],[.072,.071,.054,.004],[.146,.197,.026,.003],[.217,.264,-.022,0]],gold,20,7)
 for(let j=0;j<8;j++){
  const x=.047+j*.018,y=.046+j*.024,z=.059-j*.008
  p.tube([[x,y,z,.008],[x+.029,y+.013,z,.013],[x+.073-.005*j,y+.012,z-.011,0]],silver,22,7)
 }
}
function seat(p){
 p.bone=24
 p.rings(0,0,0,[[-.587,.258,.231],[-.521,.214,.206],[-.409,.218,.213],[-.146,.197,.198],[-.098,.203,.192]],0x94694d,8,21,1,1,0,([x,y,z],a)=>[x+.015*sin(6*a),y,z+.016*cos(9*a)])
 p.rings(0,0,0,[[-.115,.217],[-.098,.211],[-.084,.181],[-.082,0]],0xe1b879,1,22)
 p.sphere(0,-.067,-.032,.207,.047,.169,0xb65428,70,22,9)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.133
  p.sphere(x,-.543,.086+.048*cos(j*4),.105,.092,.117,0xd9eaff,22)
 }
}
const store=new Map()
export function everyday(i){
 if(store.has(i))return store.get(i)
 const p=new Pen(),pos=skeleton(),W=weights[i]
 pos[1].y=.151
 pos[2].set(0,i===3?.481:i===2?.435:.466,i<2?.116:.024)
 calmHead(p,i)
 if(i>1)hairAndBraids(p,i)
 mantel(p,i,W)
 lower(p,pos,i,W)
 sleeves(p,pos,i,W)
 if(i===2)seat(p)
 p.bone=25
 ;[sapling,knocker,stew,furlough][i](p)
 const def={skin:'woolens',redeemed:true,i,scale:heights[i],pos,geo:p.toGeo(),ink:i<2?.003:.0027}
 store.set(i,def)
 return def
}


const cups=[[-.194,-.013,.023],[.166,.041,.036],[-.122,.004,.005],[.153,-.021,.02]]
const knob=new T.Quaternion(),shift=new T.Quaternion(),turn=new T.Euler(),grip=V()
export function afterPose(rig,t,attend=0,word=0,look=0,nod=0){
 const {i}=rig.def,ox=i<2,cold=i===2
 rig.reset()
 const {rot:r,pos:p}=rig
 const time=t+i*.744
 const breathe=sin(2.426*time),slow=sin(.813*time)
 const a=i===2?(time*1.022)%9.374:(time*.917)%8.81
 const present=smooth(.621,1.596,a)*(1-smooth(3.767,5.051,a))*(1-attend)
 const sip=cold?present:0
 const dip=.5+.5*sin(t*2.74)
 p[24].set(0,0,-.027)
 if(!cold)p[0].y-=.042+.012*breathe+.013*present
 for(let f of sides){
  const x=cold?.087:ox?.227:.169
  const z=cold?.468+.027*f:.068*f
  plant(rig,f,x*f,cold?.109:ox?.154:.125,z,(cold?.054:.291)*f)
 }
 const lean=present*(cold?.143:i===3?.077:.086)
 r[1].set(.081+.016*breathe+lean+(ox?.029:0),.021*slow+look*.217,-.022*slow)
 r[2].set(.102-.13*attend+(cold?.159*present:i===3?.174*present:-.098*present)+.025*breathe+nod-.063*word,look*.688+(i===0?-.167:i===3?.114:.017)*(1-attend),.031*slow+.031*word)
 const prop=p[25],twist=r[25]
 const rise=.009*breathe+.014*word
 if(i===0){
  prop.set(-.161-.045*present,.106+rise+.042*present,.423+.012*present)
  twist.set(.048+.094*present,-.618,.517+.139*present)
 }else if(i===1){
  prop.set(.089+.041*slow,.101+rise+.067*present,.446+.021*present)
  twist.set(.127-present*.251,.219*slow,.13-.21*present)
 }else if(i===2){
  prop.set(-.019+.018*sip,.286+rise+.26*sip,.324+.041*sin(PI*sip)-.041*sip)
  twist.set(-.107*sip,.039*slow,.018*cos(t*2))
 }else{
  prop.set(.088+.028*slow,.154+rise+.146*present,.368+.036*present)
  twist.set(-.438-.09*present+.05*dip,-.086*slow,.124-.051*dip)
 }
 rig.main.uniforms.expression.value.set(1-smooth(.018,.087,abs(((time+.296)%3.743)-.97)),word)
 rig.update()
 knob.setFromEuler(turn.set(...twist.toArray(),'YXZ'))
 const [gripX,gripY,gripZ]=cups[i]
 for(let f of sides){
  grip.set(f*abs(gripX),gripY+(ox?.027*f:0),gripZ)
  grip.applyQuaternion(knob).add(prop).add(p[0])
  shift.setFromEuler(turn.set(-1.103-.089*sin(t*2.76),f*-.367,-f*.891,'YXZ'))
  holdTool(rig,f,grip,shift)
 }
 rig.update()
 return sip
}


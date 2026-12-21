import {pinion} from './wardens.js'
import {strand} from './visage.js'
// One set of skinned ornaments per adversary. All the animated parts share the body draw call.
import {PI,TAU,HALF,abs,sin,cos,min,max,tint} from './math.js'
import {gold,brass,edge,cream,iron,coal,lock} from './rig.js'
const silver=0xa9b5c8, navy=0x20243a, linen=0xf2f1db,steel=0x68738a
const sides=[-1,1]
function jewel(p,x,y,z,r,col,rim=gold,glow=true){
 p.hoop(x,y,z,r,.184*r,rim,20,14)
 // Reflected bezel and warm facets around a small luminous core.
 const rows=[[-.447,.229,.291],[-.169,.873,.58],[.143,.942,.298],[.352,.789,.54],[.638,.457,1],[.731,0,.911]]
 p.grid(12,5,(u,v,i,j)=>{
  const a=u*TAU
  const [d,w,h]=rows[j]
  const c=tint(col,h*(1+.233*sin(5*a)+.099*sin(3*a)-.133*sin(a)))
  p.v(x+w*r*sin(a),y+w*r*cos(a),z+r*d,u,v,glow?21:20,c)
 },true)
 p.sphere(x-.318*r,y+.404*r,z+.599*r,r*.183,r*.131,r*.084,linen,21,6,4)
 p.tube([[x+.091*r,y-.624*r,z+r*.481,r*.017],[x+.362*r,y-.559*r,z+r*.511,r*.049],[x+.491*r,y-.419*r,z+r*.521,r*.006]],linen,21,5)
}
// A deliberately angular edge with two bevels, raised central rib and taper.
function fang(p,a,b,c,w,base,hi,dark=coal){
 let t=[a,b,c],ps=t.map(([x,y,z],i)=>[x,y,z,[.47,1,0][i]*w,[.164,.34,.008][i]*w,[base,hi,hi][i]])
 p.tube(ps,base,20,6,1,1,[b[1]-a[1],a[0]-b[0],0])
 p.tube(t.map(([x,y,z],i)=>[x,y,z+.3*w*(i===2?.08:1),[.083,.087,0][i]*w]),dark,20,4)
}
function sail(p,x,y,z,span,len,col,s=1,fray=.15){
 p.grid(13,10,(u,v)=>{
  const edge=abs(u-.5)*2
  const w=span*(.7+.386*v),fold=sin(u*18+v*2),end=sin(u*37)*v**7*fray
  const color=v>.89?brass:edge>.814?gold:tint(col,.89+.24*fold-.17*edge+.12*v)
  p.v(x+s*((u-.5)*w+.142*v*v),y-len*v+len*(end+.116*v**3*edge),z+.049*fold-.193*v**1.27,u,v,23,color)
 },s>0)
}
function mane(p,furnace){
 const deep=furnace?0x251521:0x361923,mid=furnace?0x3c2027:0x6c2f18,hi=furnace?0x943a23:0xcc6a2c
 p.bone=2
 for(let i=0;i<24;i++){
  let a=(i/24-.5)*4.41,x=sin(a),z=-cos(a),y=.176+.076*cos(5*a),sz=.099+.034*cos(13*a)
  strand(p,[[x*.089,y,.085*z,sz*.67],[x*.192,.129+.068*cos(i*5),z*.211-.015,sz],[x*(.284+.041*cos(i*7)),.021+.063*cos(i*2),.278*z-.09,sz*.72],[x*(.394+.046*cos(9*i)),-.232+.149*cos(7*i),.338*z-.133,0]],i%3?mid:deep,hi,8,[x,.41,z])
 }
 for(let j=0;j<15;j++){
  let x=(j%5-2)*.055,z=.097-.077*Math.floor(j/5),h=.337+.061*cos(j*7)
  strand(p,[[x,.216,z,.065],[x*1.27,h-.052,z+.013,.058],[x*1.94+.045*sin(j),h+.095,z-.103,0]],j%3?mid:deep,hi,7)
 }
 for(let f of sides){
  for(let j=0;j<3;j++){
   const x=(.097+j*.041)*f
   strand(p,[[x,-.023,.125,.056],[x*1.09,-.144,.164,.052],[x*.884,-.296+j*.056,.17,0]],deep,hi,8)
  }
  p.hoop(f*.277,-.017,.047,.046,.01,gold,20,12)
  if(!furnace)for(let j=0;j<4;j++){
   const a=.125+j*.211
   const band=u=>[f*(.568+.029*u),.278+.149*u,.082+.029*u]
   p.rod(band(a),band(a+.082),.086-.028*a,j%3?0xa35c2d:0xefd078,20,10)
  }
 }
}
function woodman(p){
 mane(p,false)
 p.bone=1
 // Ripped forester sash, knife strap and matching woodcutting axe.
 p.tube([[-.29,.343,.079,.057,.03],[-.216,.286,.195,.071,.027],[-.096,.209,.246,.064,.031],[.05,.132,.218,.061,.023],[.201,.006,.146,.055,.029]],0x663421,23,9,1,1,[.66,.97,0])
 for(let i=0;i<6;i++){
  let x=-.222+i*.068
  p.sphere(x,.141-.643*x,.272-.084*(i/3-1)**2,.013,.014,.013,gold,20,6,5)
 }
 p.matrix(.022,.135,.246,0,0,-.591,1,()=>{
  for(let f of sides){p.box(.066*f,0,0,.013,.154,.023,gold,20);p.box(0,.058*f,0,.133,.018,.023,gold,20)}
 })
 p.bone=0
 p.grid(9,8,(u,v)=>{
  let x=u-.5,fold=cos(u*20+.32*v)
  p.v(x*(.363-.158*v)+.066*v,.063-.483*v+(.209*x*x+.064*sin(u*36))*v**5,.203+.082*v+.028*fold,u,v,23,tint(0x8c2330,1+.243*fold))
 })
 p.bone=21
 p.rod([0,0,-.355],[0,0,1.127],.038,0xb17842,1,11,.052)
 for(let j=0;j<18;j++){
  const z=-.28+j*.058
  p.rod([0,0,z],[0,0,z+.036],.049+j*.00032,j%4?0x492323:brass,j%4?23:20,9)
 }
 p.sphere(0,0,-.351,.063,.063,.077,iron,20)
 for(let z of [.67,1.123])p.rod([0,0,z],[0,0,z+.087],.073,brass,20,9,.087)
 p.box(0,0,.931,.171,.245,.36,steel,20)
 for(let s of sides){
  p.grid(18,12,(u,v,i,j)=>{
   const x=s*(.067-.067*v**3)*(.03+.97*min(1,sin(u*PI)*4))
   let h=.094+.394*v-.079*(2*u-1)**2*v+.027*sin(6*u),t=.912+(u-.5)*(.294+.538*v**1.61)+.064*v
   let c=j===12?linen:j===11?silver:j===10?steel:j===9?brass:j===8?gold:j<2?steel:navy
   p.v(x,h,t,u,v,20,tint(c,.87+.138*sin(u*8.51)))
  },s>0)
  p.tube([[s*.085,.121,.821,.013],[s*.077,.181,.893,.018],[s*.075,.216,.992,.013],[s*.063,.287,1.122,0]],edge,20,6)
  p.sphere(s*.092,.012,.942,.024,.073,.061,gold,20,10,7)
  p.sphere(s*.11,.012,.942,.023,.036,.037,0x8a3036,20,8,5)
 }
 p.tube([[0,-.088,.941,.093],[0,-.199,.941,.08],[0,-.269,.955,.043],[0,-.363,1.056,0]],iron,20,8)
 p.rod([0,-.13,.941],[0,-.161,.941],.096,gold,20,8)
}
function queen(p,pos){
 for(let f of sides){
  // Secondary jointed sickles under the front claws.
  let b=f<0?26:27
  pos[b].set(.184*f,-.091,.255);p.bone=b
  p.tube([[0,0,0,.071],[.147*f,-.016,.184,.063],[.189*f,.132,.391,.042],[.191*f,.154,.461,.077],[.143*f,.103,.562,.082],[.086*f,-.036,.679,.047],[.024*f,-.214,.659,0]],0x692348,23,9)
  p.tube([[.189*f,.137,.414,.037],[.139*f,.077,.548,.044],[.076*f,-.056,.666,.04],[.024*f,-.214,.659,0]],cream,20,8)
  jewel(p,.188*f,.161,.511,.045,0xf747c2)
  p.bone=2
 }
}
function haloRay(p,x,y,z,r,f,col,cold=false){
 p.matrix(x,y,z,0,0,f,r,()=>{
  fang(p,[0,.0,0],[0,.14,0],[.014,.331,0],.054,cold?0x4994df:navy,cold?0xebffff:gold)
  p.tube([[0,.061,.021,.012],[.005,.19,.024,.013],[.012,.301,.012,0]],col,21,6)
 })
}
function thunder(p,pos,k){
 const blue=0x233880
 p.bone=2
 for(let f of sides){
  p.bone=f<0?4:7
  jewel(p,0,-.011,.131,.064,0x016cdc)
  p.bone=2
 }
 p.bone=1
 p.tube([[-.151,.311,.114,.026],[-.021,.192,.157,.043],[.104,.301,.127,.031],[.172,.412,.039,.021]],0x2d419b,23,8)
 jewel(p,0,.196,.198,.038,k.col)
 // A rotating bank of lightning conductors with three distinct blades on either side.
 pos[26].set(0,.368,-.257)
 p.bone=26
 p.hoop(0,0,0,.519,.016,gold,20,42)
 p.hoop(0,0,0,.552,.007,k.col,21,42)
 for(let m=0;m<6;m++){
  p.matrix(0,0,0,0,0,TAU*m/6,1,()=>{
   fang(p,[0,.346,.009],[0,.562,.01],[0,.84,.028],.072,steel,cream)
   jewel(p,0,.519,.033,.043,0x48e2fd)
   for(let f of sides){
    p.tube([[.023*f,.549,.012,.017],[.086*f,.623,.021,.014],[.046*f,.731,.019,0]],brass,20,6)
    p.tube([[.028*f,.411,.022,.009],[.016*f,.511,.046,.012],[.017*f,.586,.036,.01],[0,.783,.048,0]],k.col,21,5)
   }
  })
 }
 for(let f of sides){
  p.bone=f<0?27:30
  pos[p.bone].set(f*.181,.28,-.105)
  sail(p,f*.103,0,0,.269,1.149,blue,f)
 }
 p.bone=21
 p.rod([0,0,-.845],[0,0,.639],.026,navy,20,9,.032)
 for(let z of [-.826,-.486,.193,.317,.573])p.rod([0,0,z],[0,0,z+.041],.04,gold,20,9,.05)
 p.tube([[0,0,.469,.066],[0,0,.799,.028],[0,0,1.18,0]],0xdce9ef,20,8)
 for(let f of sides){
  p.tube([[0,0,.514,.052],[0,.151*f,.629,.023],[0,.09*f,.714,.016],[0,.095*f,.923,.019],[0,.046*f,1.099,0]],gold,20,8)
  p.tube([[0,.139*f,.681,.017],[0,.161*f,.887,.012],[0,.123*f,.931,.011],[0,.151*f,1.019,0]],k.col,21,6)
 }
 p.sphere(0,0,.772,.073,.074,.142,k.col,21)
}
function frost(p,pos,k){
 let cobalt=0x345495
 p.bone=2
 // Layered tiara and cone of white hair spreading behind shoulders.
 for(let f of sides){
  p.tube([[0,.169,.114,.016],[.086*f,.208,.067,.018],[.103*f,.186,-.029,.009]],silver,20,8)
  p.sphere(f*.097,.066,.024,.014,.019,.016,gold,20,7,5)
  fang(p,[.097*f,.053,.023],[.098*f,.021,.024],[.104*f,-.021,.047],.014,0x2c4dfc,k.col)
  for(let i=0;i<7;i++){
   let s=i/6,x=sin(s*PI*.79),z=cos(s*PI*.79)
   fang(p,[f*.097*x,.166,.091*z],[f*.116*x,.269-.04*s,.111*z],[f*.231*x,.411-.1*s+.028*sin(i*2),.174*z],.028,0x2a60af,0xc2ffff)
   if(i<2)continue
   strand(p,[[.105*x*f,.192,.062*z,.032],[.144*x*f,.096,.081*z-.024,.041],[.249*x*f,-.016,.119*z-.208,.05],[.331*x*f,-.228,.204*z-.323,.076],[.42*x*f,-.521,.249*z-.386,.061],[.424*x*f,-.919,.29*z-.542,0]],0xb9c9ec,0xffffff)
  }
 }
  p.bone=1
 for(let f of sides){
  let b=f<0?26:27
  pos[b].set(.178*f,.24,-.206)
  p.bone=b
  for(let i=0;i<6;i++){
   const a=.34+i*.467,l=(i<3?.84:.67)+.071*sin(i*5)
   let x=sin(a)*f,y=cos(a),z=-.11-.12*cos(i*.638)
   fang(p,[x*.159,y*.131,z*.2],[x*l*.652,y*l*.642,z],[x*l,y*l,z*1.27],i<3?.081:.051,i%2?0x6496d3:0x3661ae,0xccffff,0x5c9edf)
   p.tube([[x*.166,y*.136,.031,.009],[x*l*.665,y*l*.646,z+.02,.012],[x*l,y*l,z*1.27,.003]],k.col,21,6)
  }
  for(let i=0;i<4;i++){
   const a=.44+i*.577
   p.sphere(sin(a)*.277*f,cos(a)*.277,-.027,.033,.033,.033,silver,20,7,5)
  }
  p.bone=1
 }
 p.bone=21
 p.rod([0,0,-.726],[0,0,.6],.023,cobalt,20,10,.032)
 p.matrix(0,0,.769,HALF,0,0,1,()=>{
  p.rings(0,0,0,[[-.254,.047],[-.226,.062],[-.172,.137],[-.15,.121],[-.138,.049],[.133,.048],[.141,.139],[.178,.125],[.226,.084],[.281,.037],[.365,0]],silver,20,10)
  p.rings(0,0,0,[[-.157,.019,.014,0,0,cobalt],[-.073,.083,.079,0,0,0x3099ef],[-.008,.087,.087,0,0,0x46f4ff],[.091,.064,.064,0,0,0x33b6ea],[.151,.006,.006,0,0,cobalt]],k.col,21,16)
  p.rings(0,.011,0,[[-.033,.082],[0,.09],[.034,.081]],0xe5ffff,21,18)
  for(let i=0;i<6;i++){
   p.matrix(0,0,0,0,i*TAU/6,0,1,()=>{
    for(let f of sides){
     p.tube([[0,.137,.115,.007],[.041*f,.068,.106,.006],[.029*f,.006,.103,.006],[0,-.031,.109,.003]],silver,20,6)
     p.tube([[0,-.136,.103,.005],[.043*f,-.081,.091,.007],[.033*f,-.047,.093,.004],[0,-.011,.114,0]],gold,20,6)
    }
    p.tube([[0,-.073,.113,.003],[0,-.037,.12,.014],[0,.056,.116,0]],gold,20,6)
   })
  }
  for(let i=0;i<6;i++){
   let a=i*TAU/6
   p.tube([[.109*sin(a),-.162,.109*cos(a),.011],[.129*sin(a),.048,.129*cos(a),.016],[.107*sin(a),.183,.107*cos(a),.012],[.138*sin(a),.252,.138*cos(a),0]],cobalt,20,7)
  }
  for(let f of sides)p.cyl(0,.141*f,0,.143,.021,gold,20,10)
 })
}
function furnace(p,pos,k){
 mane(p,true)
 const plates=0x40313c,fire=k.col
 p.bone=1
 for(let f of sides){
  // The foundry on his shoulders. Splayed, with asymmetric second chimney.
  for(let i=0;i<2;i++){
   let h=i?.313:.706
   p.matrix((.253+i*.176)*f,.206,-.223-i*.019,-.293,0,f*(i?-.754:-.468),1,()=>{
    p.rings(0,0,0,[[-.116,.119],[.137,.111],[.253,.088],[h,.079],[h+.027,.103],[h+.057,.103],[h+.057,.069],[h-.037,.067],[h-.038,0]],navy,20,11)
    for(let y of [.09,.246,h-.034,h+.055])p.cyl(0,y,0,y>.16?.108:.124,.022,y===.246||y===h-.034?fire:brass,y===.246||y===h-.034?21:20,11)
    p.cyl(0,h+.051,0,.069,.008,0xff7021,21,11)
   })
  }
  p.tube([[f*.029,.062,.19,.013],[f*.105,.149,.215,.008],[f*.179,.15,.201,.014],[f*.244,.237,.173,.009],[f*.31,.29,.099,0]],0xff6f2c,21,6)
  p.bone=f<0?4:7
  for(let j=0;j<3;j++){
   const size=1.06-j*.11
   p.rings(.044*f,-.114+.091*j,0,[[-.06,.245*size,.24*size],[-.044,.25*size,.243*size],[.041,.221*size,.208*size],[.078,.167*size,.167*size],[.126,.074,.074]],j===1?iron:plates,20,11,1,1,0,([x,y,z],a)=>[x,y+.036*f*sin(a)+.024*cos(a*4),z])
   for(let s of [-1,0,1]){
    const x=.21*size*f*cos(.913*s)+.04*f,z=.238*size*sin(.913*s)
    p.sphere(x,-.092+.086*j,z,.031,.03,.031,brass,20,7,5)
   }
  }
  jewel(p,.06*f,-.041,.234,.059,0xf97621,brass)
  p.bone=f<0?5:8
  for(let y of [-.239,-.133,-.019])p.cyl(0,y,0,.148,.019,fire,21,13)
  p.bone=1
 }
 p.bone=0
 sail(p,-.041,.101,.237,.314,.461,0xd44819,-1,.166)
 jewel(p,0,.071,.233,.068,0xff7919,iron)
 p.bone=21
 p.rod([0,0,-.319],[0,0,.944],.04,navy,20,10,.067)
 for(let i=0;i<14;i++){
  let z=-.256+.065*i
  p.rod([0,0,z],[0,0,z+.023],.056+.002*i,i%3?iron:brass,20,10)
 }
 p.rings(0,0,.92,[[-.417,.231],[-.374,.248],[-.301,.263],[-.216,.208],[.216,.208],[.301,.263],[.374,.248],[.417,.231]],plates,20,8,1,1,PI/8)
 for(let f of sides){
  for(let i=0;i<4;i++){
   let y=[.159,.221,.3,.387][i]*f
   p.cyl(0,y,.92,[.232,.246,.271,.254][i],.047,i===1||i===3?fire:steel,i===1||i===3?21:20,8)
  }
  p.cyl(0,f*.422,.92,.217,.019,brass,20,8)
  p.cyl(0,f*.44,.92,.162,.034,iron,20,8)
  p.cyl(0,f*.463,.92,.088,.026,fire,21,8)
  p.matrix(f*.196,0,.92,0,HALF*f,0,1,()=>jewel(p,0,0,0,.122,fire,steel))
 }
 p.rod([0,0,1.079],[0,0,1.188],.114,iron,20,8,.076)
 jewel(p,0,0,1.189,.067,fire,brass)
}

const crown=[woodman,queen,thunder,frost,furnace,paladin,paladin]
export function regalia(p,pos,k){crown[k.id-11]?.(p,pos,k)}
export function court(r,p,u,id,t,wind,strike,j){
 const hold=max(0,wind-strike),still=1-wind
 if(id===16||id===17){
  const sun=id===17
  p[0].y+=sun?.034:.013
  for(let f of sides){
   let b=f<0?26:27
   r[b].set(.033*j,f*(.119+.133*sin(t*2.9)+.682*hold-.159*strike),f*(.181+.077*j-.241*hold))
   r[f<0?19:20].x=-.231-.228*wind-.038*sin(t*4.21+f)
  }
  if(!sun)r[30].x=.207+.117*(u.walk||0)+.065*sin(t*3.4)
  r[30].z=(sun?-.133:.082)*t+(u.act?.special?(sun?.83*wind:-PI*strike):0)
  if(!sun){
   r[4].x-=.312*still
   r[4].z-=.341*still
   r[21].set(.487-.73*wind+.944*strike,-.829+.674*strike,.726)
   r[7].x-=.95*still
   r[8].x-=.672+.164*j
   r[7].z+=.331*still
  }else{
   r[0].y+=.198*still
   r[1].x-=.12*still
   r[4].x-=.316*still
   r[4].z-=.217*still
   r[21].set(-.947+.932*wind+.641*strike,-.778+.51*strike,1.12)
   r[7].z+=.084+.378*hold
   r[8].x-=1.143*still
   r[22].set(-r[7].x-r[8].x-r[1].x,0,-r[7].z-.223*j)
  }
 }
 if(id===12){
  for(let f of sides){
   let i=f<0?26:27
   r[i].set(-.09+.14*j-hold*1.243+.74*strike,f*(.18+.077*j+.622*hold-.322*strike),.123*f)
   if(['silk','web','cage'].includes(u.act?.name)){
    r[i].z+=f*.54*hold+.374*sin(t*14.18)*hold
    r[i].x+=f*.441*sin(t*12.11)*hold
   }
  }
 }
 if(id===13){
  r[26].z=.177*t+(u.act?.special?wind*1.573:0)
  for(let f of sides){
   const b=f<0?27:30
   r[b].x=.201+.128*sin(t*3.71+f)+.67*wind
   r[b].z=f*(.026*j+.372*hold)
  }
 }
 if(id===14){
  for(let f of sides){
   let b=f<0?26:27
   r[b].z=f*(.224+.133*j+.317*hold)
   r[b].y=f*(.19+.066*j+.313*hold-.214*strike)
  }
 }
 if(id===13||id===14){
  p[0].y+=.17+.068*sin(2.272*t)+hold*.242-.109*strike
  r[0].y+=.195+.131*j
  r[1].x-=.043
  r[4].x+=.433*hold
  r[4].z-=.393+.31*hold
  r[5].x+=.178*still-.32*hold
  r[7].x-=.269+.642*hold
  r[7].z+=.342+.12*j
  r[8].x-=.498+.163*j
  r[21].set(-.621+1.41*hold+1.712*strike,-.912-.092*hold+.54*strike,.92)
 }else if(id===11||id===15){
  r[4].z-=.157*still
  r[5].x-=.217*still
  r[21].z=(id===15?-.95:2.593)*still-.371*hold
  r[21].y-=.666*still
  r[21].x-=.286*still
  if(id===15){
   r[1].x+=.172-.3*wind
   r[4].x+=.082*still
   r[7].x-=.16+.217*j
  }
 }
}

function paladin(p,pos,k) {
 const sun=k.id===17,metal=sun?gold:silver,ink=sun?0x986035:0x392648,foil=sun?0xfff9d2:0xbda1cf
 p.bone=2
 if(sun){
  p.rings(0,0,-.024,[[.131,.136,.159],[.152,.134,.162],[.181,.139,.154],[.243,.103,.097],[.271,.061,.068],[.291,0]],linen,74,18)
  for(let f of sides){
   fang(p,[.094*f,.126,.075],[.104*f,.055,.101],[.085*f,-.071,.116],.024,0x915526,linen)
   p.tube([[.136*f,.096,.008,.038],[.143*f,.158,.016,.024],[0,.211,.127,.02]],edge,20,9)
   p.tube([[.105*f,.1,.089,.016],[.056*f,.128,.127,.014],[0,.108,.143,.016]],gold,20,7)
   p.tube([[.096*f,.122,.109,.021],[.119*f,.138,.066,.042],[.131*f,.103,-.017,.062],[.119*f,-.072,-.038,.073]],gold,74,10)
   p.tube([[.111*f,.117,.084,.019],[.131*f,.085,.077,.026],[.127*f,-.074,.051,.028],[.144*f,-.09,.033,.001]],linen,20,7)
   for(let j=0;j<6;j++){
    let a=.565+j*.307
    lock(p,[[.092*f,.101,.009,.017],[.17*f,.116+cos(a)*.069,.037,.026],[(.152+.129*sin(a))*f,.141+.149*cos(a),.044,0]],0xd58d24,cream,7)
   }
  }
  fang(p,[0,.114,.133],[0,.214,.124],[0,.421,.056],.036,gold,cream)
  jewel(p,0,.146,.161,.029,0xf0f8ff)
 }else{
  p.tube([[0,.168,.111,.016],[0,.312,.042,.033],[0,.401,-.054,0]],steel,20,7)
  for(let f of sides){
   p.tube([[.016*f,.113,.143,.018],[.099*f,.136,.102,.039],[.149*f,.239,.027,0]],iron,20,8)
   fang(p,[.062*f,.06,.107],[.086*f,.015,.122],[.063*f,-.117,.144],.032,navy,0x967db7)
  }
 }
 p.bone=1
 jewel(p,0,.223,.198,.047,sun?0xffce67:0xaa4fd1,metal)
 for(let f of sides){
  if(sun){
   for(let j=0;j<8;j++){
    let a=(j+.5)*PI/8,x=f*sin(a),y=cos(a)
    fang(p,[x*.054,.223+.054*y,.217],[x*.078,.223+.078*y,.199],[x*.155,.221+.146*y,.091],.016,gold,linen)
   }
  }
  p.bone=f<0?4:7
  for(let j=0;j<3;j++){
   let r=.139-.008*j,y=-.139+.042*j
   p.rings(.032*f,y,0,[[-.041,1.17*r],[-.019,1.157*r],[.058,.969*r],[.131,.44*r]],sun?linen:0x453858,20,14,1,1,0,([x,y,z])=>[x,y+f*x*.41,z])
   p.tube([[-.044*f,y-.052,r*.934,.014],[.039*f,y-.032,r*1.147,.017],[.161*f,y+.009,r*.683,.011],[.179*f,y+.018,.017,.016]],metal,20,7)
  }
  if(sun)for(let i=0;i<4;i++){
   let z=.076-i*.054
   lock(p,[[.031*f,.016,z,.044],[.118*f,.067,.133-i*.084,.049],[(.183+.039*sin(i))*f,.171-.019*i,.185-i*.112,0]],gold,cream)
  }
  else fang(p,[.026*f,-.029,.142],[.062*f,.031,.139],[.171*f,.208,.152],.042,ink,silver)
  jewel(p,.066*f,-.038,.147,.047,sun?0xf8cc45:k.col,metal)
  p.bone=f<0?19:20
  pos[p.bone].set(.101*f,.079,.042)
  sail(p,0,0,.094,.209,.498,sun?0x9b1736:0x7d2b80,f,.117)
  if(!sun){
   p.bone=f<0?26:27
   pos[p.bone].set(f*.122,.309,-.168)
   sail(p,.095*f,.02,.004,.243,1.037,0x551c52,f,.124)
   sail(p,.008*f,0,.054,.124,.826,0x642565,f,.133)
   for(let i=0;i<4;i++){
    let z=-.182+.052*i
    fang(p,[.051*f,.072,z],[.187*f,.169-i*.018,z-.067],[(.233+.09*i)*f,.343-.098*i,z-.129],.049,0x352442,0xab96cd)
   }
  }else{
   p.bone=f<0?26:27
   pos[p.bone].set(.168*f,.319,-.247)
   pinion(p,f,true)
  }
 }
 p.bone=30;pos[30].set(0,sun?.562:.36,sun?-.165:-.593)
 const size=sun?.312:.643
 p.hoop(0,0,0,size,sun?.014:.022,metal,20,52)
 p.hoop(0,0,.015,size-.051,.008,k.col,21,52)
 if(!sun){
  p.hoop(0,0,-.01,.373,.009,0xb08c67,20,36)
  p.tube([[-.517,.318,.004,.007],[0,0,.002,.039],[.376,.159,.008,0]],k.col,21,6)
 }
 for(let i=0;i<12;i++){
  let t=i*TAU/12
  if(sun)haloRay(p,sin(t)*size,cos(t)*size,.008,i%3?.348:.674,-t,0xffe297)
  else p.matrix(0,0,0,0,0,t,1,()=>{
   p.box(0,.624,0,.043,.096,.044,edge,20)
   if(i%3===0)fang(p,[0,.509,0],[0,.663,0],[0,.861,0],.061,ink,0x998cad)
   jewel(p,0,.636,.033,.029,k.col)
   for(let j=1;j<5;j++)p.matrix(0,0,0,0,0,j*PI/30,1,()=>p.box(0,.616,-.007,.008,.052,.014,gold,20))
  })
 }
 p.bone=21
 p.rod([0,0,-.248],[0,0,.204],.033,ink,23,10)
 for(let i=0;i<7;i++){
  let z=-.187+i*.041
  p.rod([0,0,z],[0,0,z+.014],.037,brass,20,9)
 }
 p.sphere(0,0,-.217,.049,.051,.088,metal,20,10,8)
 for(let f of sides){
  p.tube([[0,0,.123,.049],[0,.143*f,.156,.042],[0,.197*f,.138,.034],[0,.245*f,.231,.01]],metal,20,8)
  for(let i=0;i<3;i++)p.tube([[0,.083*f,.206,.039],[0,(.169+i*.037)*f,.264,.022],[0,(.223+i*.031)*f,.396-.064*i,0]],i===0?cream:metal,20,7)
  const L=sun?1.184:1.287
  p.grid(10,18,(s,t,i,j)=>{
   let m=1-(max(0,t-.732)/.268)**1.491,v=max(0,m)*(.75+.38*sin(PI*t)+.163*cos(t*TAU*2))
   const w=sun?.128:.093
   let col=i===0||i===10?linen:i===1||i===9?silver:i===2||i===8?metal:i===5?foil:ink
   p.v(f*(.041-.082*abs(s-.5))*v,(2*s-1)*w*v,.14+t*L,s,t,20,tint(col,1+.127*cos(j*1.03)))
  },f<0)
  p.tube([[.04*f,0,.18,.011],[.051*f,0,.499,.012],[.049*f,0,.973,.006],[0,0,.14+L,0]],k.col,21,6)
  p.matrix(.053*f,0,.207,0,HALF*f,0,1,()=>jewel(p,0,0,0,.067,k.col,metal))
 }
 if(sun){
  // The empty scale is chained to the left hand.
  p.bone=22
  p.tube([[0,.016,0,.017],[0,.097,.068,.013],[0,.114,.171,.019],[0,.05,.284,.017]],gold,20,8)
  for(let i=0;i<5;i++){
   let a=TAU*i/5
   p.tube([[0,.045,.282,.006],[.127*sin(a),-.234,.282+.126*cos(a),.005]],edge,20,6)
  }
  p.rings(0,-.247,.282,[[-.067,0],[-.038,.106],[0,.142],[.013,.148],[.008,.134],[-.018,.088],[-.027,0]],gold,20,16)
  p.sphere(0,-.207,.282,.052,.052,.052,0xffcf59,21,10,6)
 }
}



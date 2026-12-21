// The upper room in the hollow oak. Each wall and its furniture is a
// separate set so the third-person camera can pass through the outside.
import {T,V,PI,TAU,HALF,sin,cos,smooth,abs,mix,rng} from './math.js'
import {Pen} from './mesh.js'
import {env,art,surface,uni} from './paint.js'
import {barrel,crate,lantern,bell} from './town.js'
import {Memories} from './mementos.js'
import {Fittings} from './locksmith.js'
import {azureFloor,gallery,blueWing,blueSide,blueFront,canopy} from './pavilion.js'
import {arbor,footplate} from './hollow.js'
import {Dust} from './particles.js'
const oak=0xdda481,dark=0x99574d,roots=0xd9a28e,iron=0x523f4c,gold=0xe6a450,foil=0xffcf77,bronze=0xab6339,cream=0xffedbf
const deep=0x3a1427,velvet=0x962435,white=0xffffff
const maps=[
 [.004,.541,.497,.997],[.503,.541,.996,.997],
 [.004,.004,.497,.531],[.503,.004,.996,.531],
 [.006,.01,.33,.993],[.337,.01,.663,.993],[.671,.01,.993,.993]
]
function panel(p,id,x,y,z,w,h,color=white,flat=false,bend=0){
 const [l,b,r,t]=maps[id]
 p.grid(bend?30:8,bend?22:8,(u,v)=>{
  const X=(u-.5)*w,Y=(v-.5)*h,B=bend*(1-cos((u-.5)*2.06))
  p.v(x+X,y+(flat?0:Y),z+(flat?-Y:B),mix(l,r,u),mix(b,t,v),id<4?30:62,color)
 })
}
function frame(p,x,y,z,w,h,s=.079){
 for(const f of [-1,1]){
  p.box(x+f*w*.5,y,z,s*1.4,h+s,s*1.72,dark,1,.18,1.53)
  p.box(x+f*w*.5,y,z+s*.85,s*.72,h+s*.33,s*.47,gold,20)
  p.box(x,y+f*h*.5,z,w+s,s*1.5,s*1.51,dark,1,1.47,.22)
  p.box(x,y+f*h*.5,z+s*.77,w,s*.43,s*.667,gold,20)
  for(const m of [-1,1])p.sphere(x+f*w*.5,y+m*h*.5,z+s*1.236,s*.764,s*.764,s*.33,foil,20,8,5)
 }
}
function boards(p,room=false){
 p.box(0,-.201,0,20,.385,13,0x5a332d,1,4,2)
 for(let k=-2;k<=2;k++)for(let j=-1;j<=1;j++)panel(p,0,k*4,0,j*4,4,4,0xa2aabc,true)
 // Imitate a beaten-down pile at the ends of the carpet and thread a fringe.
 if(room){
  // Reproject the original trapezoidal carpet onto the walkable XZ plane.
  p.grid(28,34,(u,v)=>{
   const f=1+1.212*v
   p.v(.07+(u-.5)*7.87,.016,-.24-(v-.5)*6.363,.5+(u-.5)*.737/f,.003+.365*2.212*v/f,63,0xeae1ec)
  })
 }else panel(p,1,.07,.016,-.24,7.87,6.363,0xc2ccdc,true)
 for(let f of [-1,1]){
  p.box(.07,.01,-.24+3.176*f,7.87,.021,.033,bronze,22,5,.05)
  for(let i=0;i<=80;i++){
   let x=-3.802+i*.096
   p.box(x,.007,-.24+3.245*f,.037,.014,.144+.03*sin(i*3.171),i%3===0?bronze:gold,22,.05,.2)
  }
 }
 for(let x of [-5.089,5.089]){
  p.box(x,.012,0,.156,.021,10.2,0x53313b,1,.19,4)
  for(let f of [-1,1])p.box(x+f*.06,.026,0,.022,.014,10.19,bronze,20,.06,3)
  for(let i=-6;i<=6;i++)p.cyl(x,.027,i*.739,.054,.021,gold,20,8,.033)
 }
}
function drape(p,x,y,z,w,h,f=1,c=velvet){
 const xyz=(u,v)=>{
  let a=u-.5,r=sin(u*31.416+.387*v)
  const rope=1-smooth(0,.342,abs(v-.356)),weight=.497*rope+.217*(1-v)
  return [x+f*(a*w*(1-weight)+w*(.32*(1-v)+.19*rope)),y+h*v-.079*cos(14*u)*(1-v)-.16*(1-v)*u,
   z+(.112+.096*(1-v))*r+.09*sin(9.4*v)-.067*rope]
 }
 p.grid(40,19,(u,v)=>p.v(...xyz(u,v),u,v,23,c))
 for(let [v,d] of [[.011,.026],[.044,.011],[.364,.044]]){
  const pts=Array.from({length:41},(_,i)=>[...xyz(i/40,v),d])
  p.tube(pts,v<.4?gold:bronze,20,6)
 }
 const a=xyz(.36,.357)
 p.tube([[a[0],a[1],a[2]+.02,.031],[a[0]-.13*f,a[1]-.16,a[2]+.23,.033],[a[0]-.16*f,a[1]-.371,a[2]+.18,.024]],foil,20,7)
 p.cyl(a[0]-.16*f,a[1]-.469,a[2]+.18,.072,.203,gold,22,8,.034)
}
function root(p,x,z,f,s=1){
 p.at(x,0,z,0,()=>{
  p.rings(0,0,0,[[-.24,.72],[.24,.631],[.86,.448],[2.34,.331,.384,-.077*f],[3.16,.448,.404],[4.43,.339,.361,-.19*f],[6.61,.552,.465,.33*f],[8,.416]],roots,8,17,1.41,1.318,0,([x,y,z],a,j)=>[x*(1+.106*sin(a*5+j*.671)),y,z*(1+.114*sin(a*8+j*.381))])
  for(let j of [-1,1]){
   p.tube([[.03,1.763,.03,.353],[.336*j,.727,.163,.261],[.591*j,.236,.282,.195],[.829*j,.14,.519,.186],[1.31*j,-.122,.768,.078]],roots,8,10,.738,.6)
   p.tube([[0,3.67,0,.271],[.16*j,4.31,.154,.351],[.585*j,4.827,.116,.211],[1.349*j,5.53,.184,.201],[2.05*j,5.72,.109,.154],[3.163*j,6.421,.061,.071]],roots,8,11,1,1)
  }
  for(let h of [.623,.76,2.561,2.664]){
   let r=h<1?.565:.418
   p.cyl(.046*f,h,0,r,.074,gold,20,17,r-.017)
  }
  for(let j=0;j<6;j++)p.card(f*.124+.566*cos(j*6.283/6),4.71+(j%3)*.446,.184+.32*sin(j),1.576,1.539,j*1.17,0xdbeda8,16,j%2?.14:-.12,.38)
 },s)
}
function bookcase(p,x,z,w,h,sy=0){
 p.at(x,.002,z,sy,()=>{
  p.box(0,h*.5,-.238,w,h,.434,0x753b3b,1,1.44,2)
  panel(p,3,0,h*.5,.01,w*.94,h-.224)
  frame(p,0,h*.5,.107,w*.95,h-.19,.094)
  for(let j=1;j<=3;j++){
   const y=.07+(h-.18)*j/4
   p.box(0,y,.057,w,.076,.276,dark,1,1.21,.15)
   p.box(0,y+.024,.194,w,.027,.061,bronze,20)
  }
  for(let H of [0,h-.121]){
   p.box(0,H+.044,.017,w+.104,.124,.394,oak,1,1.38,.13)
   p.box(0,H+.094,.027,w+.137,.039,.417,bronze,20)
  }
 })
}
function candle(p,x,y,z,size){
 p.at(x,y,z,0,()=>{
  p.cyl(0,.014,0,.089,.028,bronze,20,10)
  p.cyl(0,.036,0,.069,.032,foil,20,12,.085)
  p.cyl(0,.144,0,.045,.202,cream,0,10,.047)
  p.rod([0,.232,0],[.014,.347,-.004],.043,0xffb625,21,7,.002)
  p.sphere(-.003,.266,.013,.034,.046,.031,0xffeb91,21,8,5)
 },size)
}
function vase(p,x,y,z,s,j){
 const r=rng(j*797+19)
 p.at(x,y,z,s*.71,()=>{
  const color=[0x48649a,0x3dbda7,0xba5130,0x30406d,0x994467][j%5]
  p.rings(0,0,0,[[0,.141],[.069,.171],[.276,.278],[.391,.247],[.469,.137],[.621,.103],[.646,.134],[.712,.142]],color,22,16)
  for(let [h,a] of [[.034,.181],[.22,.258],[.296,.281],[.371,.264],[.607,.126],[.701,.15]])p.cyl(0,h,0,a,.027,foil,20,15)
  const rim=0xa96842
  p.cyl(0,.707,0,.115,.018,rim,20,11)
  for(let n=0;n<9;n++){
   const a=n*TAU/9,dx=sin(a),dz=cos(a)
   const R=r(.13,.386),Y=r(.821,1.3)
   p.tube([[0,.68,0,.018],[dx*R*.38,.79,dz*R*.5,.016],[dx*R,Y,dz*R,.011]],0x7eb26b,0,6)
   p.card(dx*R*.82,.809,dz*R*.92,.477,.447,a,0x90c480,16,-.26)
   let petal=[0xff8154,0xe9c7e3,0xffce68][(j+n)%3]
   for(let k=0;k<5;k++){
    let t=k*1.257
    p.sphere(dx*R+.056*sin(t),Y+.023*cos(t),dz*R+.056*cos(t),.052,.049,.048,petal,0,6,4)
   }
   p.sphere(dx*R,Y+.034,dz*R,.049,.041,.043,0xffcd40,21,6,4)
  }
 },s)
}
function ledger(p,x,y,z,a,count){
 p.at(x,y,z,a,()=>{
  for(let j=0;j<count;j++){
   const hue=[0xad4a38,0x356883,0x593044,0x568979,0xac6e38][j%5]
   p.at(0,j*.115,0,.129*sin(j*4.817),()=>{
    p.box(.005,.055,0,.397,.081,.318,0xffd58f,1)
    for(let f of [.01,.102])p.box(0,f,0,.431,.023,.339,hue,23)
    p.rod([-.202,.056,.148],[.202,.056,.148],.058,hue,22,10)
    for(let s of [-1,1])for(let d of [.127,.161])p.rod([s*d,.058,.149],[s*d+.009,.058,.149],.062,foil,20,8)
   })
  }
 })
}
function niche(p){
 p.box(.14,3.52,-5.047,10.71,7.66,.297,dark,1,3.67,2.362)
 p.box(.14,.29,-4.873,6.43,.68,.491,dark,1,2.281,.56)
 for(let f of [-1,1])panel(p,2,3.642*f+.15,2.721,-4.842,1.126,5.44,0xb68682)
 for(let n of [-1,0,1]){
  const x=.148+n*2.035,z=-4.729
  panel(p,n+5,x,2.946,z,2.035,4.612)
  for(let s of [-1,1]){
   const a=x+s*1.013
   p.box(a,2.93,z+.048,.117,4.78,.139,iron,20)
   p.box(a,2.93,z+.122,.054,4.71,.037,gold,20)
   p.box(a,2.93,z+.143,.019,4.71,.022,foil,20)
   for(let t of [.628,2.32,4.926]){
    p.cyl(a,t,z+.048,.102,.131,bronze,20,8,.089)
    p.cyl(a,t+.078,z+.048,.092,.034,foil,20,8,.113)
   }
  }
  for(let k=0;k<3;k++){
   const y=[.659,2.302,5.241][k],thick=k===1?.027:.123
   p.box(x,y,z+.024,2.134,thick,.083,iron,20)
   p.box(x,y,z+.075,2.13,thick*.333,.015,gold,20)
  }
  // Thin curved irons and corner lancets.
  for(let f of [-1,1]){
   p.tube([[x+f*.979,4.05,z+.108,.023],[x+f*.923,4.57,z+.108,.037],[x+f*.62,4.955,z+.108,.031],[x,5.189,z+.108,.03]],iron,20,7)
   p.tube([[x+f*.963,.701,z+.107,.026],[x+f*.561,.827,z+.118,.036],[x,.703,z+.122,.022]],gold,20,7)
  }
 }
 p.box(.14,.602,-4.593,6.65,.144,.747,oak,1,3.3,.19)
 p.box(.14,.662,-4.577,6.69,.051,.765,gold,20)
 for(let f of [-1,1]){
  drape(p,3.416*f+.14,.772,-4.496,1.287,4.885,f,0xb12b30)
  root(p,3.927*f+.131,-4.384,f)
  p.tube([[3.857*f,.262,-4.321,.243],[3.986*f,2.59,-4.19,.232],[3.487*f,4.1,-4.122,.218],[2.576*f,5.13,-4.07,.136],[1.615*f,5.43,-4.031,.133],[.028*f,5.699,-4.071,.029]],oak,8,10,.442,1)
  lantern(p,3.71*f+.134,2.357,-3.892,1.182)
  vase(p,2.64*f+.152,.689,-4.391,.841,f+2)
  for(let k=0;k<4;k++)candle(p,2.387*f-.273*k*f,.688,-4.393+.068*sin(k),.81+.113*k)
 }
 p.box(.15,6.41,-4.89,7.71,2.34,.414,dark,1,3.68,1.11)
 p.box(.15,5.428,-4.47,7.68,.238,.492,oak,1,2.31,.36)
}

function chimney(p){
 p.box(0,2.008,-.06,2.779,4.116,.892,0xb07c69,4,1.78,2.61)
 p.box(0,.671,.386,1.682,1.38,.044,deep)
 p.sphere(0,1.19,.411,.803,.767,.061,0x170b1c,0,22,11)
 for(let f of [-1,1]){
  for(let j=0;j<4;j++)p.box(f*.937,.172+.311*j,.482,.362,.296,.584,j%2?0xc1937d:0xdba986,22)
  for(let j=0;j<5;j++){
   let a=(j+.58)*.299
   p.matrix(f*.943*cos(a),1.171+.942*sin(a),.51,0,0,f*a,1,()=>p.box(0,0,0,.376,.273,.589,0xe1af87,22))
  }
  for(let dx of [.119,.311,.548,.677])p.cyl(f*dx,.42,.971,.024,.572,iron,20,8)
  candle(p,.877*f,2.461,.728,1.3);candle(p,1.104*f,2.461,.689,.833)
 }
 p.box(0,2.331,.454,2.906,.186,.776,oak,1,2,.15)
 p.box(0,2.425,.454,2.942,.075,.84,gold,20)
 p.box(0,.081,.698,2.924,.186,1.35,0xb37f73,22)
 p.rod([-.761,.641,.97],[.761,.641,.97],.031,bronze,20)
 for(let i=0;i<5;i++)p.rod([-.672,.27+i*.054,.633+i*.041],[.61,.318+i*.019,.964-i*.062],.076,0x923c23,8,8)
 // The clock in front of the flue has an embossed brass case.
 p.matrix(0,3.151,.465,HALF,0,0,1,()=>p.cyl(0,0,0,.664,.219,oak,1,22))
 p.hoop(0,3.151,.623,.614,.056,gold,20,30)
 p.card(0,2.602,.627,1.098,1.098,0,0xffeed4,28)
 p.box(0,5.31,-.13,2.32,2.59,.88,0x94594c,4,1.4,1.4)
}
function wardrobe(p,x,z,yaw){
 p.at(x,0,z,yaw,()=>{
  p.box(0,1.334,0,1.712,2.71,.716,0x965443,1,1.3,2)
  panel(p,2,0,1.341,.364,1.526,2.357)
  frame(p,0,1.341,.391,1.574,2.376,.122)
  p.box(0,1.324,.441,.1,2.279,.112,oak,1,.21,1.34)
  for(let f of [-1,1]){
   p.hoop(.124*f,1.392,.542,.06,.019,foil,20,12)
   p.sphere(.124*f,1.478,.518,.047,.053,.063,gold,20,7,5)
  }
  p.box(0,2.656,0,1.924,.173,1.025,bronze,20)
  p.box(0,2.767,0,2.008,.053,1.055,oak,1,1.387,.14)
  vase(p,-.568,2.79,.19,.584,3)
  ledger(p,.218,2.79,.093,-.08,3)
 })
}
function exit(p,x,z,yaw){
 p.at(x,0,z,yaw,()=>{
  p.box(0,.025,.029,2.764,.052,1.386,0xc89b7a,1)
  p.box(0,.059,.731,2.805,.029,.039,foil,20)
  p.box(0,1.263,-.073,2.364,2.545,.16,0x4a2440)
  p.box(0,1.289,.033,1.84,2.565,.102,0xffdea5,21)
  p.card(0,.056,.113,2.058,2.852,0,0xffd5a8,18)
  p.box(0,1.436,.123,.032,2.569,.055,0xffe899,21)
  p.box(0,.118,.154,2.027,.04,.094,0xffd057,21)
  for(let f of [-1,1]){
   p.box(f*1.14,1.329,.027,.253,2.56,.367,oak,1,.29,1.57)
   p.box(f*1.04,1.353,.213,.049,2.618,.047,foil,20)
   p.hoop(f*.252,1.36,.204,.112,.027,bronze,20,15)
   p.sphere(f*.252,1.449,.194,.072,.081,.104,foil,20,11,6)
   p.tube([[f*1.112,2.37,.096,.134],[f*1.042,2.811,.104,.152],[f*.748,3.121,.108,.156],[f*.403,3.295,.131,.148],[0,3.379,.167,.119]],oak,1,10)
   for(let j=0;j<6;j++){
    const a=(j+.5)*.253
    p.matrix(f*1.158*sin(a),2.42+1.033*cos(a),.037,0,0,-f*a,1,()=>p.box(0,0,0,.255,.357,.342,j%2?0xc68f6b:0xf2b587,22))
   }
   p.card(f*.72,3.33,.276,1.243,.781,0,0x9ebc79,16)
   lantern(p,f*1.343,2.112,.288,.836)
  }
  bell(p,0,3.321,.294,.882)
 })
}

function letterDesk(p,x,z,yaw=0){
 p.at(x,0,z,yaw,()=>{
  for(let f of [-1,1])for(let s of [-1,1]){
   p.rings(f*.961,0,s*.367,[[0,.079],[.052,.119],[.13,.067],[.41,.058],[.565,.092],[.641,.122],[.744,.079],[.823,.09]],oak,1,10)
   p.cyl(f*.961,.692,s*.367,.111,.069,gold,20,12)
  }
  p.box(0,.872,0,2.175,.176,.89,dark,1,1.416,.31)
  p.box(0,.967,0,2.261,.112,1.15,oak,1,1.872,.641)
  p.box(0,1.015,0,2.275,.037,1.16,gold,20)
  p.box(0,1.046,0,2.293,.054,1.168,0xcb9574,1,1.26,.67)
  ledger(p,-.734,1.079,-.148,.164,4)
  for(let k=0;k<5;k++)p.at(-.127,1.081+k*.021,.142,.092*k,()=>{
   p.box(0,0,0,.49,.02,.296,cream)
   if(k===4){
    p.box(0,.012,0,.054,.017,.299,0xbc252b,23)
    p.cyl(0,.027,0,.069,.019,0xb21321,22,9)
   }
  })
  candle(p,.802,1.073,-.106,1.472)
  candle(p,.909,1.073,.086,.962)
  p.rings(.413,1.074,.03,[[0,.061],[.115,.087],[.158,.047],[.207,.055]],0x343073,22,10)
  p.rod([.415,1.219,.034],[.579,1.694,-.157],.012,foil,20)
  p.tube([[.462,1.365,-.037,.016],[.537,1.568,-.117,.058],[.657,1.744,-.156,.053],[.73,1.843,-.177,.002]],cream,0,7)
 })
}
function wing(p,f){
 const angle=-f*.514
 p.at(f*6.186,0,-3.64,angle,()=>{
  p.box(0,3.704,-.33,5.672,7.636,.392,0xaa7362,1,3.6,3)
  panel(p,2,0,2.075,-.105,5.542,4.184,0xbd9d94)
  for(let y of [.214,3.951,4.298,5.469])p.box(0,y,-.03,5.663,.134,.386,oak,1,2.338,.266)
  if(f===1){
   exit(p,-.207,.086,0)
   bookcase(p,1.886,.336,1.351,3.673)
   crate(p,1.293,0,1.073,.773,.277)
   vase(p,1.446,.738,1.012,.779,1)
   barrel(p,-1.83,.024,.879,.893)
  }else{
   bookcase(p,1.471,.314,2.369,3.764)
   ledger(p,1.233,3.752,.424,.079,4)
   bookcase(p,-2.201,.293,1.476,3.208)
   wardrobe(p,-.76,.356,.063)
   barrel(p,-1.956,.022,1.044,.861,.16)
  }
 })
 root(p,f*8.07,-2.363,f,.839)
}
function longside(p,f){
 p.at(f*8.431,0,1.384,-f*HALF,()=>{
  p.box(0,3.611,-.143,8.292,7.385,.291,dark,1,4.64,2.71)
  for(let x of [-2.692,0,2.692]){
   panel(p,2,x,2.18,.032,2.681,4.238,0xe6bca3)
   frame(p,x,2.142,.051,2.683,4.416,.146)
  }
  if(f===-1){
   chimney(p)
   bookcase(p,2.74,.557,2.179,4.26)
   barrel(p,-2.28,.03,.832,.933,.071)
   barrel(p,-2.842,.083,1.552,.671,-.09)
   crate(p,-3.384,0,.673,.866,.03)
  }else{
   bookcase(p,.979,.553,4.46,4.44)
   letterDesk(p,.056,1.433)
   bookcase(p,-2.618,.434,1.856,3.772)
   lantern(p,-1.48,2.942,.686,1.18)
   crate(p,2.786,-.014,1.107,.971,.192)
   candle(p,2.923,.916,1.187,1.342)
  }
  for(let x of [-1.451,3.389])root(p,x,.219,1,.869)
  for(let y of [4.331,4.617,5.8])p.box(0,y,.114,8.445,.16,.39,oak,1,4,.186)
 })
}
function front(p){
 p.at(0,0,5.214,PI,()=>{
  p.box(0,3.57,-.16,17.6,7.24,.34,dark,1,6.44,2.84)
  for(let i=-2;i<=2;i++){
   if(abs(i)<2)panel(p,2,i*3.456,2.3,.067,3.441,4.641,0xbd9083)
   else bookcase(p,i*3.114,.426,3.746,3.816)
   frame(p,i*3.456,2.25,.111,3.442,4.551,.139)
  }
  p.card(0,1.431,.26,3.207,2.35,0,0xffddca,53)
  frame(p,0,2.606,.314,3.207,2.378,.129)
  for(let f of [-1,1]){
   p.box(0,1.379,.176,9.341,.154,.431,dark,1,4,.212)
   drape(p,2.603*f,.479,.486,1.973,4.406,f,0x314472)
   root(p,4.014*f,.092,f)
   lantern(p,3.801*f,2.371,.63,1.04)
   vase(p,2.988*f,.023,1.013,1.234,2+f)
  }
  letterDesk(p,.012,.861)
  p.box(0,4.7,.191,17.263,.294,.492,oak,1,6.642,.287)
 })
}
function beams(p){
 // The upper rafters form a shallow roof under the heartwood.
 p.box(0,7.051,0,18,.231,11.641,0xaa715b,1,6,5)
 for(let f of [-1,1])for(let z of [-4.02,-1.982,1.262,4.67]){
  p.beam([8.426*f,4.148,z],[0,6.874,z],.358,.417,oak)
  p.beam([8.426*f,3.715,z],[7.391*f,4.645,z],.194,.25,oak)
  for(let j=0;j<6;j++){
   let u=(j+.036)*.158
   p.card(f*mix(8.4,.2,u),mix(4.418,6.764,u),z+.093,2.776,2.284,.1,0xdddf9b,10,-.275,.21)
  }
 }
 p.box(0,6.756,0,.38,.392,10.81,oak,1,1,4.331)
 for(let x of [-3.8,3.8])for(let z of [-2,1.29]){
  p.rod([x,5.624,z],[x,4.083,z],.026,bronze,20)
  lantern(p,x,4,z,1.098)
 }
}



export class OakHall{
 constructor(view,style=0){
  this.view=view;this.style=style
  const airy=this.airy=style===0,hollow=this.hollow=style===2
  const room=hollow&&!!art.roomSource
  const glass=airy?art.daybreak:hollow?art.roomSource||art.oathwood:art.sunwindow
  const shader=airy?['OAKROOM','PAVILION']:hollow?['OAKROOM','TREEHOUSE']:['OAKROOM']
  this.root=new T.Group()
  this.root.visible=false
  this.day=uni(1)
  this.material=surface(shader,{heroMap:uni(airy?art.opal:art.oakhall),birdglass:uni(glass),daylight:this.day,detailMap:uni(art.belfry),moonlit:uni(art.moonbridge)})
  const block=(fn,n=0,shade=true)=>{
   let p=new Pen()
   fn(p,n)
   let mesh=new T.Mesh(p.toGeo(),this.material)
   mesh.receiveShadow=true;mesh.castShadow=shade
   this.root.add(mesh)
   return mesh
  }
  this.floor=block(airy?azureFloor:hollow?(p=>{boards(p,room);footplate(p)}):boards,0,false)
  this.wall=block(airy?gallery:hollow?(p=>arbor(p,{room,vase,candle,root,drape,lantern,stack:ledger})):niche,0,false)
  this.east=block(airy?blueWing:wing,1);this.west=block(airy?blueWing:wing,-1)
  this.left=block(airy?blueSide:longside,-1);this.right=block(airy?blueSide:longside,1)
  this.front=block(airy?blueFront:front)
  const hardware=surface([...shader,'FITTINGS'],{detailMap:uni(art.cabinet),birdglass:uni(glass),daylight:this.day,moonlit:uni(art.moonbridge)})
  if(airy)this.memories=new Memories(this)
  this.storage=new Fittings(this.root,hardware)
  this.top=block(airy?canopy:beams,0,false)
  this.dust=new Dust(this.root)
  view.scene.add(this.root)
 }
 open(){this.root.visible=true;this.storage.enter();if(this.memories)this.memories.record=null}
 hide(){this.root.visible=false}
 cut(camera){
  const {x,y:h,z}=camera.position
  this.front.visible=z<4.113
  this.wall.visible=z> -4.019
  this.left.visible=x> -7.222
  this.right.visible=x<7.004
  this.west.visible=(x+6.186)*.492+(z+3.64)*.871>1.036
  this.east.visible=-(x-6.186)*.492+(z+3.64)*.871>1.04
  this.memories?.cut(camera)
  this.top.visible=h<5.797&&abs(x)<8.12&&abs(z)<4.868
 }
 light(a,t,hour,camera){
  let {view,dust}=this
  view.light(a.x,0,a.z,t,hour,0,-1)
  env.cutaway.value.set(a.x,a.y+.928+(a.air||0),a.z,.08)
  env.secondViewer.value.w=0
  const y=this.day.value=env.day.value
  env.day.value=.487+y*.341
  env.sunD.value.set(-.37,.571,.691).normalize()
  env.sunTint.value.set(.916,.761,.811).lerp(V(1.154,1.034,.954),y)
  env.shadeTint.value.set(.596,.517,.706).lerp(V(.817,.739,.853),y)
  env.mist.value.set(.176,.093,.177);env.fogRange.value.set(10,46)
  env.spot.value.set(-7.308,.81,1.347)
  env.spotLightRGB.value.set(1,.423,.086).multiplyScalar(.422+.069*sin(t*5.338)+.021*sin(t*19.131))
  const lamps=[[3.821,2.383,-3.91,.716],[-3.554,2.365,-3.89,.868],[5.293,1.621,-2.86,.926],[-7.126,.897,1.389,1.16],[.05,1.889,3.719,.793]]
  for(let j=0;j<5;j++)env.lanterns.value[j].set(...lamps[j])
  if(this.airy){
   env.sunTint.value.set(.827,.811,1.13).lerp(V(1.072,.999,1.156),y)
   env.shadeTint.value.set(.594,.559,.883).lerp(V(.717,.694,.963),y)
   env.mist.value.set(.575,.473,.802);env.fogRange.value.set(14,66)
   env.spot.value.set(0,3.338,-4.492)
   env.spotLightRGB.value.set(.487,.931,1).multiplyScalar(.24+.124*y)
   env.day.value=.863+.127*y
   env.lanterns.value[0].set(2.414,2.664,-3.864,.361+.743*(1-y))
   env.lanterns.value[1].set(-2.469,2.714,-3.914,.413+.708*(1-y))
   env.lanterns.value[3].w=0
   env.lanterns.value[4].w=.327
  }
  if(this.hollow){
   env.sunTint.value.set(.921,.758,.779).lerp(V(1.061,1.103,.873),y)
   env.shadeTint.value.set(.596,.487,.647).lerp(V(.704,.856,.806),y)
   env.fogRange.value.set(13,62)
   env.day.value=.583+.231*y
   env.lanterns.value[0].set(3.633,2.396,-3.85,.71+.371*(1-y))
   env.lanterns.value[1].set(-3.633,2.396,-3.85,.711+.371*(1-y))
  }
  this.cut(camera)
  const f=dust.fire
  if(this.hollow){
   for(let i=0;i<51;i++){
    const s=i*93.731,x=3.41*sin(s)+.174*cos(t+i),z=-4.113-.718*cos(i*5.37+t*.176)
    const yp=.599+((.044*t+i*.7323)%1)*3.31
    const weight=.411+.58*Math.abs(sin(t*1.738+i*5.12))
    f.add(x,yp,z,.086,.079,0xffdc5c,weight*.628)
    f.add(x,yp,z,.021,.019,0xffffaf,weight)
   }
  }
  for(let j=0;j<2;j++){
   const l=lamps[j]
   if(!this.airy&&this.wall.visible)f.add(...l.slice(0,3),1.42,1.419,0xff9f3c,.403+.076*sin(t*4.02+j*8))
  }
  for(let k=0;k<275;k++){
   let [x,y,z,s,m]=dust.seeds[k]
   if(k<60){
    if(!this.left.visible||this.airy)continue
    const v=(s+t*(.791+y*.697))%1,w=sin(PI*v)*.528
    f.add(-7.47+x*.183,.352+v*.736+.069*cos(4*t+k),1.38+z*.501,.225*w,.649*w,0xff5818,1.671*w,.144*sin(k+t*2.2),5)
    f.add(-7.26+x*.216,.566+v*v*1.126,1.375+.762*z,.017,.036,0xffc948,w*1.387)
   }else{
    const v=(s+t*(.017+.01*y))%1
    f.add(x*6.29+.074*cos(t+k),v*4.616,z*3.874+.317*sin(t*.47+k),.022,.019,0xffdf89,m*(.86+.303*sin(t*1.92+k))*sin(v*PI),0,k%4===0?4:0)
   }
  }
  this.memories?.shine(dust,t)
  this.storage.shine(dust)
  dust.finish()
 }
}


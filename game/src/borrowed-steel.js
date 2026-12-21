import {PI,TAU,HALF,sin,cos,rng,tint,mix} from './math.js'
import {handprint} from './maker.js'
import {hide,silver,bronze,birch,cream,white,ink,iron,indigo,brass,coal,ivory,stud,words,nick,carving,both,fabric,arc,string,stitch} from './antique.js'

function ring(p,x,outer,w,c,id=20){
 p.matrix(x,0,0,0,0,-HALF,1,()=>p.rings(0,0,0,[[-w/2,0],[-w/2,outer*.9],[-w*.36,outer],[w*.36,outer],[w/2,outer*.9],[w/2,0]],c,id,19))
}
function guard(p,x,wood){
 const colour=wood?0xe1c8ae:white,id=wood?birch:bronze
 p.at(x,0,0,0,()=>{
  for(let f of both){
   const length=wood?.337:.437
   const pts=[[-.106,0],[-.068,.53*length*f],[-.122,length*f],[-.01,(length+.018)*f],[.084,length*f],[.134,.396*length*f],[.12,0]]
   carving(p,pts,.122,colour,id,wood?0xcd8e62:cream,.76)
   for(let d of both){
    p.at(0,0,0,d===1?0:PI,()=>{
     stud(p,.006*d,.72*length*f,.089,wood?.019:.029,wood?0x805d38:iron)
     stud(p,.006*d,.72*length*f,.101,wood?.007:.015,white,id)
     if(!wood){
      p.tube([[.081*d,.016*f,.091,.018],[.044*d,.187*f,.123,.012],[-.021*d,.224*f,.111,.008],[-.041*d,.317*f,.089,.003]],cream,bronze,7)
      p.hoop(.011*d,.308*f,.101,.048,.011,brass,20,18)
     }
    })
   }
  }
  if(!wood){
   for(let f of both)p.at(0,0,.099*f,f===1?0:PI,()=>{
    carving(p,[[0,.153],[-.124,0],[0,-.157],[.153,0]],.041,0xcc9849,20,cream)
    carving(p,[[0,.107],[-.086,0],[0,-.107],[.093,0]],.048,iron,20)
    stud(p,0,0,.042,.046,0xdd6238)
   })
  }
 })
}
// Each line is a separate V cut. Cross the preceding four for every fifth
// bout instead of placing a fixed decal. The bottom row ends one cut short.
function score(p,count,y,seed){
 const rand=rng(seed),length=.049
 for(let i=0;i<count;i++){
  const g=Math.floor(i/5),j=i%5,x=-1.037+g*.06153+j*.011
  let a=x+rand(-.0012,.0012),b=y-length*.5+rand(-.003,.001)
  let c=a+.006+rand(-.002,.001),d=y+length*.5+rand(-.001,.002)
  if(j===4){
   a=x-.048;b=y+.014;c=x-.001;d=y-.014
  }
  const z=j===4?.0861:.0841
  nick(p,a,b,c,d,z,.005,0x2c1520,0xfceaa7)
  p.rod([a,b,z],[c,d,z],.00147,0x39181c,0,4)
 }
}
function oath(p){
 const knot=(u,t,d)=>{
  const a=TAU*t,q=u-.5
  return [.247+q*.142-.047*cos(a*2)+.014*sin(u*PI*3),(.196+d)*sin(a),(.089+d)*cos(a)]
 }
 fabric(p,13,30,knot,0xffc045,52,.008)
 p.sphere(.27,.16,.071,.114,.062,.068,0xffbc46,52,16,9)
 for(let j=0;j<2;j++){
  const tail=(u,t,d)=>{
   const a=u-.5,l=.043*(sin(76*u)+.47*sin(32*u))*Math.pow(t,11)
   return [.268+.211*a+(.27+j*.281)*t+.053*sin(t*7),.19-t*(.561+j*.062)-.139*sin(t*2.566)+.093*a+l,.106+.084*sin(t*3.87+j*.613)+.062*a+.023*cos(u*8.78+t*3.187)+d+j*.044]
  }
  fabric(p,39,21,tail,(u,t)=>tint(0xffbd47,.953+.15*sin(t*5)+.116*sin(9*u)),52,.003,1,.928)
  stitch(p,t=>tail(.063,t,.006),15,.002)
 }
}
function plinth(p,c){
 const shape=([x,y,z],a)=>[x*(Math.abs(sin(a))+.00001)**(-.676),y,z*(Math.abs(cos(a))+.00001)**(-.638)]
 p.rings(0,0,0,[[-.926,1.163,.38],[-.303,1.26,.513],[-.279,1.32,.557],[-.177,1.292,.524],[-.138,1.236,.498],[-.138,0]],c,22,28,3.41,.773,0,shape)
 p.box(0,-.141,0,2.429,.018,.969,c,4,1.768,1.22)
 for(let f of both){
  p.card(f*1.076,-.63,.413,.744,.586,.273,0xf5eac9,14,-.328)
  p.card(f*.94,-.533,-.394,.687,.697,-.228,0xd4ff8e,13,.188)
 }
}
export function practiceSword(p,base){
 // Blond wood follows the long grain. A split, rounded tip and dark butt
 // distinguish the toy from the steel weapon of the smith.
 const shape=[[-.422,-.166],[.494,-.151],[.784,-.137],[1.079,-.109],[1.184,-.066],[1.219,-.019],[1.212,.041],[1.139,.103],[.44,.15],[-.429,.164]]
 carving(p,shape,.062,ivory,birch,0xcb8e59,.884)
 const r=rng(346037)
 for(let f of both){
  p.at(0,0,0,f===1?0:PI,()=>{
   for(let k=0;k<26;k++){
    const x=r(-.16,.998),y=r(-.119,.121)
    const z=.061-.012*Math.abs(y/.12)-.012*Math.abs(x-.4)
    nick(p,f*x,y,f*(x+r(.016,.134)),y+r(-.016,.016),z+.004,.003,0x8a572e,cream)
   }
  })
 }
 p.box(-.783,0,0,.79,.188,.166,ivory,birch,1.51,.391)
 for(let f of both){
  p.beam([-1.13,.094*f,.062],[-.407,.094*f,.062],.014,.037,0xcd8752,birch)
  p.beam([-1.129,.094*f,-.063],[-.407,.094*f,-.063],.011,.039,0xca7246,birch)
 }
 p.rod([-1.119,.001,.084],[-.439,.001,.084],.0018,brass,0,5)
 score(p,37,.043,1847);score(p,36,-.043,1310)
 words(p,8,-1.085,.042,.085,.054,.052)
 words(p,9,-1.085,-.043,.085,.049,.054)
 p.at(-.788,0,-.085,PI,()=>{
  words(p,12,0,.043,0,.176,.061,.028)
  words(p,13,0,-.042,0,.176,.061,-.034)
 })
 guard(p,-.377,true)
 for(let i=0;i<3;i++){
  ring(p,-1.15-.023*i,.124,.026,indigo,23)
  ring(p,-.537+.018*i,.119,.018,indigo,23)
 }
 for(let f of [-1.112,-.557])ring(p,f,.117,.014,white,bronze)
 ring(p,-1.254,.141,.144,cream,birch)
 ring(p,-1.334,.112,.033,brass,20)
 oath(p)
 plinth(base,0xb3adb6)
}


// Struck die, inset in the flat between the bevels.
function hallmark(p){
 p.at(-.126,0,.066,0,()=>{
  const stamp=(pts,h,c,id=bronze)=>carving(p,pts,h,c,id,cream)
  const lip=[[-.136,.018],[.15,.018],[.121,-.027],[.036,-.035],[.029,-.054],[.058,-.079],[-.067,-.079],[-.043,-.043],[-.097,-.034]]
  p.at(0,-.032,0,0,()=>{
   stamp(lip,.006,coal,0)
   p.at(0,0,.004,0,()=>stamp(lip,.005,cream),.864)
  })
  p.matrix(-.047,.048,.007,0,0,.435,1,()=>{
   p.box(.073,0,0,.167,.031,.011,ink,0)
   p.box(.081,0,.006,.145,.019,.008,cream,bronze)
   const head=[[-.039,.062],[.038,.062],[.038,-.055],[.026,-.069],[-.024,-.069],[-.04,-.055]]
   stamp(head,.011,coal,0)
   p.at(.001,0,.008,0,()=>stamp(head,.013,cream),.826)
   for(let x of [.041,.15])p.box(x,0,.009,.011,.042,.009,cream,bronze)
  })
  handprint(p,.048,.087,.017,.081)
  for(let f of both)for(let j=0;j<3;j++){
   const x=f*(.108+.034*j)
   nick(p,.071*f,-.01,x,.069-.022*j,.002,.0045,ink,cream)
  }
 })
}
// One contour cut in both halves. The tip tapers on all four edges
// independently to keep a cross section, including at the broken end.
const teeth=[[-1,.434],[-.876,.421],[-.716,.533],[-.632,.426],[-.541,.471],[-.36,.376],[-.293,.39],[-.208,.318],[-.119,.405],[.047,.448],[.141,.493],[.235,.48],[.47,.555],[.51,.503],[.609,.518],[.682,.396],[.831,.462],[.943,.407],[1,.476]]
function blade(p,tip){
 const col=0xe0e3f7,worn=0xa6a6b9
 const ridge=(v)=>Math.min(1,(1-Math.abs(v))*3.636)
 function point(v,i,t,f){
  const x=teeth[i][1],a=ridge(v)
  if(!tip)return [mix(-.417,x,t),v*mix(.217,.196,t),f*(.006+.061*a)]
  const q=Math.sqrt(1-t*t)
  return [mix(x,1.354-Math.abs(v)*.041,t),.196*v*q,f*(.006+.061*a)*q]
 }
 for(let f of both)for(let j=0;j<teeth.length-1;j++){
  const mid=(teeth[j][0]+teeth[j+1][0])*.5,sharp=Math.abs(mid)>.69
  p.grid(tip?13:2,1,(u,v,i,k)=>{
   const t=tip?sin(u*HALF):u,a=teeth[j+k][0]
   const [x,y,z]=point(a,j+k,t,f)
   p.v(x,y,z,x*1.222+.598,.5+a*.496,silver,sharp?white:Math.abs(mid)>.584?worn:col)
  },f<0)
  const k=f===1?0:teeth.length-1
  if(j===0)p.grid(13,1,(u,v)=>{
   const t=tip?sin(u*HALF):u
   p.v(...point(-f,k,t,v*2-1),u,v,silver,white)
  },f<0)
 }
 for(let k=0;k<teeth.length-1;k++){
  const edge=(i,f)=>point(teeth[i][0],i,tip?0:1,f)
  const a=edge(k,-1),b=edge(k+1,-1),c=edge(k+1,1),d=edge(k,1)
  p.face(a,b,c,d,k%2?worn:iron,silver,.34,.288)
  p.rod(d,c,.0038,k%5===1?cream:white,k%5===1?bronze:silver,4)
 }
 const r=rng(tip?3121:628433)
 for(let k=0;k<31;k++){
  const y=r(-.129,.134)
  const x=tip?r(.576,.956):r(-.258,.32)
  if(tip&&Math.abs(y)>.096)continue
  nick(p,x,y,x+r(.009,.097),y+r(-.029,.011),tip?.067*Math.sqrt(1-((x-.485)/.837)**2):.0678,.0031,iron,white)
 }
 const vein=(a,b,c,d)=>{
  p.rod([a,b,.067],[c,d,.068],.0037,ink,0,5)
  p.rod([a,b+.004,.068],[c,d+.004,.068],.0023,white,silver,5)
 }
 if(!tip){
  vein(.36,-.048,.292,-.019);vein(.292,-.019,.267,-.044)
  vein(.267,-.044,.153,-.019);vein(.292,-.019,.224,.036)
  vein(.47,.108,.383,.072);vein(.383,.072,.347,.087)
 }
 for(let i of [3,5,7,10,13,15]){
  const [v,x]=teeth[i]
  p.at(x+(tip?.021:-.018),.196*v,.042,0,()=>{
   const w=r(.009,.024)
   p.sphere(0,0,0,w*1.378,w,w*1.372,0xffa05b,bronze,7,4)
  })
 }
}
export function brokenSword(p,base){
 guard(p,-.422,false)
 p.rod([-1.224,0,0],[-.47,0,0],.121,0x904737,hide,14,.104)
 for(let j=0;j<10;j++){
  const path=arc(-.531,TAU-.509,24,(a,t)=>{
   const x=-1.23+.071*(j+t),r=.119-.0023*j
   return [x,r*sin(a),r*cos(a),.041]
  })
  p.tube(path,j%3===0?0xb4785e:0xa46152,hide,8,.42,1.64)
  p.tube(path.map(([x,y,z])=>[x-.027,y*1.233,z*1.233,.0046]),0xeab072,23,5)
 }
 for(let f of both)for(let i=0;i<5;i++){
  const x=-1.153+.139*i
  stud(p,x,0,.159*f,.011,cream,bronze)
 }
 for(let x of [-1.218,-.561]){
  ring(p,x,.164,.068,cream,bronze)
  ring(p,x,.171,.027,iron,silver)
 }
 ring(p,-1.319,.199,.127,white,bronze)
 ring(p,-1.394,.164,.031,cream,bronze)
 ring(p,-1.429,.089,.064,0x985957,20)
 blade(p,false)
 hallmark(p)
 p.matrix(.217,-.216,-.029,.116,-.044,.123,1,()=>blade(p,true))
 const r=rng(83321)
 for(let j=0;j<7;j++){
  const z=r(-.077,-.04),w=r(.012,.041)
  p.matrix(r(.487,.596),r(-.229,.228),z,0,r(-1,1),r(-3,3),w,()=>{
   carving(p,[[-1.39,-.69],[.072,-1.19],[1,.117],[-.69,1.33]],.57,j%2?white:0xff9f62,j%2?silver:bronze)
  })
 }
 plinth(base,0x785965)
 string(base,[[-1.211,-.21,.416],[-.637,-.192,.453],[-.106,-.172,.517],[.274,-.241,.523],[1.088,-.302,.477]],.011,0xff5631,21)
}

export function stroke(p){
 nick(p,0,0,0,-.049,0,.005,0x351517,0xffec92)
 p.rod([0,0,0],[0,-.049,0],.00141,0x512010,0,5)
}

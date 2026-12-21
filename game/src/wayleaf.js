// A radially spun web, with slack between supporting threads. The strands
// sag in two planes and hold droplets mostly at the low points.
import {PI,TAU,sin,cos,sqrt,rng,mix,tint} from './math.js'
import {birch,bronze,ivory,white,ink,iron,brass,stud,words,nick,carving,arc,string,both} from './antique.js'

function spiderLace(p,r){
 const anchors=[
  [.087,2.063,.211],[-.152,1.981,.162],[-.213,1.814,.176],[-.161,1.582,.183],
  [-.254,1.362,.221],[-.371,1.048,.267],[-.739,.808,.318],[-.938,.896,.311],
  [-1.092,1.119,.359],[-1.368,1.452,.344],[-1.273,1.596,.251],[-1.099,1.914,.129],
  [-.886,1.926,.148],[-.679,1.717,.156],[-.438,1.857,.163]]
 const hub=[-.692,1.374,.341],N=anchors.length,silk=0xe8dcff
 function ray(i,t){
  const [x,y,z]=anchors[i%N]
  return [mix(hub[0],x,t),mix(hub[1],y,t)-sin(t*PI)*.017,mix(hub[2],z,t)+sin(t*PI)*.038]
 }
 for(let i=0;i<N;i++){
  const rr=r(.00181,.00273)
  p.tube(arc(0,1,10,t=>[...ray(i,t),rr]),silk,0,4)
  for(let j=0;j<8;j++){
   const q=.135+j*.115
   if(j>2&&(r()<.133||j>5&&i<4))continue
   const a=ray(i,q+r(-.027,.012)),b=ray(i+1,q+r(.004,.034))
   const sag=-(.003+q*.03)*r(.523,1.42)
   const strand=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u)+sin(u*PI)*sag,mix(a[2],b[2],u)+.022*sin(u*PI),.00152+r(-.00021,.00044)]
   const line=arc(0,1,7,strand)
   p.tube(line,j%4===0?white:0xacb8de,0,3)
   if(j>1&&r()<.385){
    const [x,y,z]=line[3],d=r(.005,.016)
    p.sphere(x,y-d*.72,z,d,d*1.178,d,0xc2e6fe,20,7,5)
    stud(p,x-.24*d,y-.336*d,z+d,d*.371,white,21)
   }
  }
 }
 for(let j=0;j<3;j++)string(p,[[.156,1.68-j*.113,.182],[.711,1.329-j*.187,.208],[1.133,1.667,.149]],.0027,silk,0)
 for(let i of [3,6,9,11,14]){
  const [x,y,z]=anchors[i]
  string(p,[anchors[i],[x+.043,y-.137,z+.032],[x-.08,y-.27,z+.044],[x-.104,y-.372,z+.062]],.0038,silk,0)
 }
}
function sign(p,r){
 p.rings(0,0,0,[[0,.156],[.806,.113],[1.54,.148],[1.96,.133],[2.142,.127],[2.149,0]],0xad8765,8,14,1.23,3,0,([x,y,z],a)=>{
  const f=.912+.141*sin(5*a+y*.424)
  return [x*f-.123+y*.11,y>2?y+.034*sin(4*a):y,z*f-.144]
 })
 for(let j=0;j<10;j++){
  const a=TAU*j/10
  p.tube([[.148*sin(a)-.14,.076,.165*cos(a)-.14,.023],[.144*sin(a),1.301,.145*cos(a)-.135,.011],[.106+.124*sin(a),2.126,.121*cos(a)-.141,.007]],j%2?0x83604d:0xe3bc7d,1,5)
 }
 p.box(.012,1.549,-.037,.349,.765,.136,0x865e42,1)
 for(let j=0;j<3;j++){
  const y=1.32+j*.203,right=j===1?1.24:.971,back=-.997+r(-.088,.047)
  const L=back,S=j===0?-.181:j===2?.24:0
  const top=j===0?1.184:j===1?1.37:1.146,low=j===0?1.025:j===1?1.168:1.223
  const points=[[L,.091],[L+.081,.009],[L-.086,-.036],[L+.051,-.049],[L+.004,-.1],[right-.342,-.091],[low,-.098],[top,.034],[j===0?1.221:j===1?1.194:1.012,.098],[.731,.095],[.676,.063],[.673,.094],[L+.354,.092],[L+.211,.096+S*.036]]
  p.at(0,y,.082,0,()=>{
   carving(p,points,.091,j===1?ivory:0xf3dcba,birch,0xa17151,.943)
   for(let i=0;i<23;i++){
    const x=r(-.89,.913),v=r(-.072,.074)
    const z=.174-.035*Math.abs(x)-.209*Math.abs(v)-.081
    nick(p,x,v,x+r(.067,.216),v+r(-.019,.013),z+.011,.004,0x865137,0xefcd95)
   }
  })
 }
 for(let f of both){
  p.box(.098*f,1.541,.176,.041,.681,.029,iron,20)
  for(let j=0;j<3;j++){
   stud(p,.098*f,1.32+j*.203,.197,.026,brass,bronze)
   nick(p,.098*f-.01,1.312+j*.203,.098*f+.011,1.33+j*.203,.208,.003,ink,ivory)
  }
  p.box(f*.73,1.562,-.019,.071,.621,.066,0x916553,birch)
 }
 words(p,10,.565,1.629,.175,.829,.488,.016)
 // A narrow origin field under the inscription catches the light.
 p.rod([.245,1.306,.166],[.884,1.306,.166],.006,0x734126,0,5)
 for(let j=0;j<3;j++){
  const x=.805+.094*j
  for(let f of both)p.rod([x,1.306+.049*f,.171],[x+.062,1.306,.171],.009,0x6c3821,0,6)
 }
}

function leaf(p,r){
 const droop=r(.113,.423),twist=r(.12,.396),colour=r()>.371?0x70862d:0x9d9234
 const sample=(t,u)=>{
  const x=t*.504-.091*u*u*(t-.455),w=sqrt(Math.max(0,sin(t*PI)))*(.122+.023*sin(t*TAU))
  return [x,t*.342-t*t*droop+.012*sin(16*t)+.043*u*u-.093*u*t+.049*sin(t*PI),u*w-t*twist+.041*sin(t*PI)]
 }
 p.grid(22,6,(t,q,i,j)=>{
  const edge=(j===0||j===6)&&i%2===0
  p.v(...sample(t,(q*2-1)*(edge?.823:1)),t,q,5,tint(colour,j===3?1.547:edge?1.192:1))
 })
 const raised=(t,u)=>{const a=sample(t,u);a[1]+=.006;return a}
 p.tube(arc(0,1,12,t=>[...raised(t,0),.002+.004*(1-t)]),0xd8ca6c,0,4)
 for(let f of both)for(let j=1;j<6;j++){
  p.tube(arc(0,1,4,t=>[...raised(j*.142+t*.158,f*t*.96),.0021*(1-t*.81)]),0x9fa454,0,3)
 }
}
function umbel(p,r,x,y,z,n,scale){
 p.at(x,y,z,0,()=>{
  for(let j=0;j<n;j++){
   const a=j*2.399963,L=.192*sqrt(j/n)
   const px=sin(a)*L,pz=cos(a)*L,h=.123-L*.342+r(-.023,.042)
   p.rod([0,-.036,0],[px,h,pz],.0046,0xbca24b,0,5,.0027)
   p.matrix(px,h,pz,-.219+cos(a)*.826,sin(a)*.181,-.931*sin(a),r(.716,1.32),()=>{
    const c=j%3?0xffe58b:0xffbd3a
    for(let k=0;k<5;k++){
     const d=k*TAU/5
     const point=(q,l,t)=>[q*sin(d)-l*cos(d),t,q*cos(d)+l*sin(d)]
     p.face([0,.001,0],point(.022,-.017,.015),point(.024,0,.006),point(.022,.016,.013),0xe88622,0,1,1,c)
     p.face(point(.022,-.017,.015),point(.033,-.009,.022),point(.036,.006,.017),point(.024,0,.006),c,0,1,1,0xffefa9)
     p.face(point(.024,0,.006),point(.036,.006,.017),point(.03,.016,.019),point(.022,.016,.013),0xffb438,0,1,1,c)
    }
    p.sphere(0,.009,0,.012,.015,.011,0xffae2f,0,6,3)
    if(j%4===0)stud(p,.004,.022,.008,.009,ivory,21)
   })
  }
 },scale)
}
function coriander(p,r){
 for(let [x,y,z,n,s] of [[-.924,1.145,.402,31,1.284],[-.621,.734,.697,26,.898],[-1.192,.637,.435,19,.738]]){
  const stalk=arc(0,1,16,t=>[mix(-.905,x,t)+.052*sin(t*6.28),y*t-.026,mix(.414,z,t)+.026*sin(t*4.82),.018-.011*t])
  p.tube(stalk,0x888a33,1,7)
  for(let k=0;k<=5;k++){
   const [a,b,c]=stalk[2+k*2]
   p.matrix(a,b,c,r(-.496,.429),k*2.333+y,r(-.393,.327),r(.671,1.313),()=>leaf(p,r))
  }
  umbel(p,r,x,y,z,n,s)
 }
 const wood=0x595032
 string(p,[[-.108,.019,-.13],[-.347,.317,-.191],[-.63,.616,-.219],[-.994,.933,.187],[-1.371,1.45,.358],[-1.293,1.599,.251],[-1.128,1.679,.203],[-1.099,1.914,.129]],.018,wood,1)
 string(p,[[-.211,1.542,.166],[-.431,1.845,.164],[-.711,1.713,.162],[-.886,1.926,.149],[-1.099,1.914,.129],[-1.31,1.983,.242]],.014,wood,1)
 for(let [x,y,z] of [[-1.293,1.599,.251],[-1.099,1.914,.129],[-.508,1.775,.131],[-.211,1.542,.163],[-.139,.374,.143],[.162,.417,.122],[.16,.787,.041]]){
  for(let f of both)p.matrix(x,y,z,-.846,f*1.281-1.2,r(-.327,.428),r(.471,.754),()=>leaf(p,r))
 }
 // The white bells droop away from the dry seed heads.
 const stalk=arc(0,1,14,t=>[-.091+.953*t,.159+t*.309+sin(PI*t)*.382,-.123+.387*t,.013-.005*t])
 p.tube(stalk,wood,0,6)
 for(let k of [10,12,13,14]){
  const [x,y,z]=stalk[k]
  p.rod([x,y,z],[x,y-.093,z],.005,wood,0,5)
  p.matrix(x,y-.101,z,-.185,0,.391,1,()=>{
   p.rings(0,0,0,[[-.151,.051],[-.133,.035],[-.063,.038],[-.011,.026],[0,.012],[0,0]],0xe8e4ff,3,14,1,1,0,([x,y,z],a)=>[x,y+(y<-.139?.011*sin(a*7):0),z])
   p.rod([0,-.022,0],[0,-.169,0],.0035,0xff912a,0,5)
   p.sphere(0,-.172,0,.008,.012,.008,0xff912a,0,7,4)
  })
 }
}
export function tangledPost(p,stage){
 const r=rng(461213)
 sign(p,r)
 spiderLace(p,r)
 coriander(p,r)
 for(let i=0;i<13;i++){
  const x=r(-1.22,.703),z=r(-.112,.671)
  stage.sphere(x,.027,z,r(.067,.214),r(.059,.132),r(.114,.182),i%3===2?0x6d7955:0x9f8a7a,22,9,5)
  stage.card(x,.053,z,r(.343,.715),r(.284,.578),r(-1.57,1.57),0xbadb79,13,r(-.347,.239))
 }
 stage.cyl(-.067,-.164,.05,.216,.534,0x714f49,8,11,.14)
}

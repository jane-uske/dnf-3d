import {PI,TAU,HALF,sin,cos,rng,tint} from './math.js'
import {bronze,white,iron,both,stud,torusY,arc,string} from './antique.js'

const berry=0xa01834,plum=0x60152c,frost=0xdefaff,gilt=0xfff8d2
function jingle(p,iced){
 p.rings(0,0,0,[[-.284,0],[-.279,.077],[-.246,.149],[-.199,.208],[-.11,.252],[-.064,.258],[.004,.257],[.044,.251],[.081,.239],[.142,.199],[.193,.124],[.219,.086],[.243,.058],[.255,0]],iced?0xc1dfee:white,bronze,34,2,1.06)
 for(let [i,y] of [-.064,.066].entries()){
  torusY(p,0,y,0,i?.244:.261,.022,iced?frost:gilt,20,33)
  torusY(p,0,y-.02,0,i?.248:.266,.007,0x6b3829,20)
 }
 for(let k=0;k<12;k++){
  const angle=k*TAU/12
  p.at(0,0,0,angle,()=>{
   // Interlaced strip of small bronze curls around the equator.
   p.at(.03,.002,.261,0,()=>{
    p.hoop(0,0,0,.032,.007,0xc27632,20,12,PI*1.653,.418)
    stud(p,0,0,0,.017,gilt,20)
    p.tube([[-.093,-.024,-.011,.007],[-.073,-.037,-.009,.008],[-.042,.036,.003,.008],[.019,.032,.006,.004]],gilt,20,5)
   })
   if(k%3===0){
    const gap=arc(.0,1.227,10,a=>[0,-.082-.202*sin(a),.257*cos(a),.016])
    p.tube(gap,0x211a21,0,6)
    p.matrix(0,-.149,.246,.317,0,0,1,()=>{
     stud(p,0,0,0,.044,0x2a1921,0)
     p.hoop(0,0,-.004,.044,.006,0x80502e,20,12)
    })
   }
   p.sphere(0,.132,.201,.027,.038,.026,k%3?gilt:iron,20,9,6)
  })
 }
 p.cyl(0,.209,0,.107,.051,white,bronze,16,.081)
 p.hoop(0,.301,0,.089,.021,white,bronze,24)
 if(iced){
  // Wrap both prints directly over the curved ice. The outer ridges
  // follow the shell, even when viewed in profile from above.
  const edge=a=>.722+.666*cos(a+2.804)+.11*cos(7*a)+.051*sin(13*a)
  const ice=(a,b,lift=0)=>{
   const h=cos(b)*(.304+.007*sin(9*a+b)+lift)
   return [h*sin(a),-.036+(.288+lift)*sin(b),h*cos(a)]
  }
  p.grid(61,20,(u,v)=>{
   const a=TAU*u,b=-1.427+v*(1.427+edge(a))
   p.v(...ice(a,b),u*1.95,v,114,tint(0xc4f8ff,.951+.095*sin(17*a-.421*v)))
  })
  p.tube(arc(0,TAU,72,a=>[...ice(a,edge(a),.006),.008+.005*sin(4*a)]),frost,0,7)
  for(let f of both){
   const point=(angle,t,r=0)=>{
    const a=.279*f+.179*t*cos(angle)+.042*sin(angle)
    const b=-.354+.116*f+.249*t*sin(angle)*(f<0?.844:1)
    return ice(a,b,r)
   }
   p.grid(24,4,(u,v)=>p.v(...point(u*TAU,v,.003),u,v,0,tint(0x92ccec,.84+.22*v)))
   for(let j=1;j<=6;j++)p.tube(arc(.651*j,.651*j+4.8+.063*j,28,a=>[...point(a,j/6,.005),j===6?.0028:.0017]),j===6?frost:0xb5dfeb,0,5)
  }
 }
}
function fringe(p,x,y,z,seed){
 const r=rng(seed)
 p.matrix(x,y,z,0,.216,-.973,1,()=>{
  for(let i=0;i<22;i++){
   const a=i*TAU/22,d=sin(a)*r(.053,.096),l=r(.213,.319)
   p.tube([[0,0,0,.011],[.023*sin(a),-.038,.02*cos(a),.012],[.033*sin(a),-.087,.041*cos(a),.014],[d,-l+.011,d*sin(a*.31),.012],[d*1.08,-l,d*sin(a*.31)+.011,0]],i%3?berry:plum,23,6)
  }
  for(let k=0;k<3;k++)torusY(p,0,-.013*k,0,.029,.009,gilt,bronze,14)
  p.sphere(0,.019,0,.024,.033,.024,0xff993d,20)
 })
}
export function snowbells(p,base){
 p.matrix(-.312,.327,.128,-.109,.168,-.374,1,()=>jingle(p,false))
 p.matrix(.312,.348,-.043,-.17,.256,.318,1.134,()=>jingle(p,true))
 const line=[[-.563,.177,.283],[-.628,.357,.204],[-.414,.664,.162],[-.167,.638,.092],[-.117,.735,.146],[.032,.879,.061],[.141,.854,-.022],[.107,.743,-.123],[.271,.654,-.164],[.491,.704,-.113],[.686,.461,-.054],[.692,.193,.037],[.793,.146,.133]]
 string(p,line,.029,plum)
 string(p,line.map(([x,y,z],i)=>[x-.009,y+.008,z+.019+.017*sin(i*PI*.773)]),.018,berry)
 fringe(p,-.563,.177,.283,73)
 fringe(p,.804,.149,.124,43)
 const r=rng(713)
 for(let j=0;j<12;j++){
  const a=r(0,TAU),R=r(.257,.396)
  p.sphere(.299+R*sin(a),.083,.008+R*.865*cos(a),r(.063,.138),r(.037,.088),r(.043,.136),frost,0,11,5)
 }
 base.rings(0,0,0,[[-.47,.689,.52],[-.316,.728,.509],[-.081,1.037,.714],[.041,.982,.681],[.089,.47,.369],[.089,0]],0xe0f5ff,0,31,1.4,1.3,0,([x,y,z],a)=>[x+.063*sin(a*8),y+.017*sin(a*3),z])
 for(let i=0;i<6;i++){
  const a=i*1.411
  base.card(.726*sin(a),-.071,.557*cos(a),.579,.365,a,0xbde5ff,13,-HALF*.487)
 }
}


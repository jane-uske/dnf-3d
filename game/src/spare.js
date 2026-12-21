import {PI,HALF,TAU,sin,cos,rng,tint,mix} from './math.js'
import {birch,bronze,silver,cream,white,iron,brass,coal,ink,both,stud,arc,words,nick} from './antique.js'

function rim(p,r,intact=false){
 const cut=intact?0:.876,edge=intact?TAU:6.737
 // A section of a flattened, bevelled wooden felloe and an iron tyre.
 const profile=[[.809,-.088],[.832,-.109],[.961,-.109],[.993,-.078],
  [.993,.078],[.961,.109],[.832,.109],[.809,.088],[.809,-.088]]
 const strap=[[.984,-.106],[1.018,-.103],[1.031,-.088],[1.031,.088],[1.018,.103],[.984,.106]]
 const splinter=[.044,-.012,.123,.041,.13,.022,.089,.001,.044]
 const split=[-.071,-.039,-.136,-.017,-.031,-.009,-.082,-.034,-.071]
 const vertex=(a,h,i=0,c=0,delta=0)=>{
  const q=a+delta+splinter[i]*h-split[i]*c
  const [d,z]=profile[i]
  return [cos(q)*d,sin(q)*d,z]
 }
 for(let j=0;j<9;j++){
  const start=mix(cut,edge,j/9),end=mix(cut,edge,(j+1)/9)-.002
  const colour=tint(j%3===1?0xd8b492:cream,r(.78,.979))
  const at=(u,k)=>vertex(mix(start,end,u),!intact&&j===0?1-u:0,k,!intact&&j===8?u:0)
  p.grid(12,8,(u,v,i,k)=>p.v(...at(u,k),u*.892,v*1.22,birch,k===6?0xffe2a2:colour))
  for(let u of [0,1])for(let k=0;k<3;k++)p.face(at(u,k),at(u,k+1),at(u,6-k),at(u,7-k),0xd0a275,birch,.243,.416)
  if(!intact)for(let f of both)for(let i=0;i<15;i++){
   const a=r(start+.035,end-.091),d=r(.836,.954),b=a+r(.024,.11)
   nick(p,cos(a)*d,sin(a)*d,cos(b)*d,sin(b)*d,.11*f,.0031,0x704122,0xffe4ab)
  }
 }
 p.grid(96,5,(u,v,i,k)=>{
  const q=intact?TAU*u:mix(.931,6.684,u),[h,z]=strap[k]
  const d=intact?h:h+.133*Math.pow(u,58)+.063*Math.pow(1-u,43)
  p.v(cos(q)*d,sin(q)*d,intact?z:z+.12*Math.pow(u,31),u*7,v,silver,k===1||k===4?0xab9787:0x655257)
 })
 for(let i=0;i<=8;i++){
  const q=cut+(edge-cut)*(i+.5)/9
  p.matrix(0,0,0,0,0,q-HALF,1,()=>{
   for(let f of both){
    p.box(0,.93,.11*f,.049,.161,.013,iron,silver)
    stud(p,0,.877,.121*f,.018,brass,bronze)
    stud(p,0,.97,.121*f,.016,brass,bronze)
   }
  })
 }
}
function spokes(p,r,intact=false){
 for(let j=0;j<12;j++){
  const q=j/12*TAU,broken=!intact&&j===1
  p.matrix(0,0,0,0,0,q-HALF,1,()=>{
   const end=broken?.471:.839
   p.rings(0,0,0,[[.156,.081,.074],[.298,.069,.068],[end*.741,.037,.05],[end,.041,.056],[end+.034,0]],j%2?0xb99477:0xd2a771,birch,10,.671,1.831,0,([x,y,z],a,i)=>{
    if(i>=3&&broken)y+=.074*sin(3*a)+.027*sin(a*5)
    return [x,y,z]
   })
   p.cyl(0,.276,0,.078,.057,0xb2906c,bronze,12,.073)
   if(!broken){
    p.cyl(0,.803,0,.064,.062,0x946c59,1,9,.078)
    for(let j=0;j<3;j++){
     const x=r(-.023,.024),y=r(.339,.662)
     nick(p,x,y,x*.6,y+.087,.057,.0049,ink,cream)
    }
   }else for(let j=0;j<8;j++){
    const x=r(-.034,.032),z=r(-.046,.046)
    p.rod([x,.416,z],[x+.014,r(.495,.586),z],.014,cream,birch,5,0)
   }
  })
 }
}
function bolt(p,thread){
 if(thread){
  p.cyl(0,-.184,0,.051,.398,0xcdd5ee,silver,22,.053)
  p.tube(arc(0,27*PI,241,(a,t)=>[sin(a)*.051,-.389+.351*t,cos(a)*.051,.0092]),white,silver,6,1,3.16)
  p.cyl(0,-.39,0,.045,.027,0x9a90a3,silver,18,.051)
  p.cyl(0,-.045,0,.081,.022,brass,bronze,16)
 }
 p.rings(0,0,0,[[-.038,0],[-.038,.081],[-.03,.09],[.031,.09],[.046,.078],[.046,0]],white,silver,6,.76,.751)
 p.matrix(0,.047,0,-HALF,0,0,1,()=>{
  p.hoop(0,0,0,.046,.0038,iron,silver,24)
  for(let f of both){
   nick(p,.029*f,.014,0,-.022,.002,.0064,ink,white)
   p.rod([.029*f,.014,.002],[0,-.022,.002],.0041,iron,0,5)
  }
 })
}

function hub(p,intact=false){
 p.rod([0,0,-.223],[0,0,.172],.259,0xa8795a,birch,22,.259)
 p.rod([0,0,-.268],[0,0,-.182],.275,iron,silver,22,.28)
 p.rod([0,0,-.316],[0,0,-.204],.166,cream,bronze,18,.176)
 p.rod([0,0,.134],[0,0,.186],.284,0xb19a75,bronze,26)
 p.hoop(0,0,.178,.271,.019,iron,silver,36)
 p.rod([0,0,.169],[0,0,.317],.128,white,bronze,18,.106)
 p.hoop(0,0,.224,.122,.014,0x825b3d,bronze,26)
 p.hoop(0,0,.311,.106,.014,white,bronze,26)
 p.rod([0,0,.322],[0,0,.347],.096,0xa98163,bronze,12,.091)
 p.hoop(0,0,.348,.06,.008,white,bronze,18)
 stud(p,0,0,.352,.052,iron,silver)
 for(let i=0;i<8;i++){
  const a=(i-1)*TAU/8,x=.201*cos(a),y=.201*sin(a)
  stud(p,x,y,.181,.056,coal,0)
  p.hoop(x,y,.187,.048,.008,0xf5d190,bronze,15)
  if(intact||i>0)p.matrix(x,y,.211,HALF,0,0,.544,()=>p.at(0,0,0,-a,()=>bolt(p,false)))
 }
}
export const wheelScale=.642*1.123/1.031
export function fittedWheel(p,x,y,z,side){
 const r=rng(836621)
 p.at(x,y,z,side===1?0:PI,()=>{
  spokes(p,r,true);rim(p,r,true);hub(p,true)
 },wheelScale)
}
export function cartwheel(p,stage){
 const r=rng(146684)
 p.matrix(-.122,1.036,-.122,-.224,-.098,.048,1,()=>{
  spokes(p,r);rim(p,r);hub(p)
  p.matrix(-.021,.881,.117,0,0,.028,1,()=>{
   p.box(0,0,.006,.368,.119,.019,white,bronze)
   for(let f of both)stud(p,.17*f,0,.022,.019,iron,silver)
   words(p,11,0,0,.018,.264,.121)
  })
 })
 p.matrix(.667,.122,.562,-.028,-.518,-1.493,1,()=>bolt(p,true))
 for(let f of both){
  p.matrix(.674,.076,.193*f-.052,-.891,-.523,.113*f,1,()=>{
   p.hoop(0,0,0,.061,.017,brass,bronze,16)
  })
 }
 for(let i=0;i<15;i++){
  const x=r(-1,.994),z=r(-.321,.362),h=r(.011,.062)
  if(Math.abs(x)<.29)continue
  stage.sphere(x,.006,z,h*1.286,h,h*1.115,i%2?0xaa9674:0x908685,22,9,5)
  if(x<0)stage.card(x,.023,z,.439,.367,r(-1.57,1.57),0xfffccc,14,.153)
 }
}

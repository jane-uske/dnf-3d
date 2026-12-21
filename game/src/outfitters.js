import {PI,TAU,sin,cos,mix,tint,max} from './math.js'
import {gold,brass,cream,leather} from './rig.js'
import {instruments} from './ship-tools.js'
const sides=[-1,1]
const plum=0x382545,teal=0x276566,red=0xc22311,silk=0x751235,ink=0x271824,ivory=0xffeed3

// A free opening, separate lining and roll of gilt braid on both greatcoats.
// Set the lead corners outside the planted boots, on a different bias from the back.
export function seaCoat(p,i,m){
 const cap=i===18,len=cap?.809:.641,c=cap?plum:teal
 const point=(u,v,layer=0)=>{
  const t=1-v,gap=.336+.494*t,a=gap+(TAU-2*gap)*u
  const r=(1+.041*sin(a*10+1.21*t)+.026*cos(a*6-1.3*t))*layer
  const w=(.155*m+.252*t+.019*sin(PI*t))*(1+.037*sin(10*a)+.036*cos(6*a-t))+r
  const x=sin(a)*w
  const z=cos(a)*(.111*m+.191*t+.031*sin(5*a)*t+r)-.081*t
  return [x,.132-(.132+len)*t-.051*t*t*sin(4*a)-.073*t*(cap?cos(a):sin(a)),z]
 }
 for(let shell of [1,0]){
  p.grid(49,14,(u,v,k,j)=>{
   const a=u*TAU
   const shade=.869+.16*cos(a*8+v*.64)+.088*sin(a*18+v)
   const cloth=shell?j===1?cap?gold:0xa78d5a:c:cap?0x8b1723:0x37282a
   const spot=point(u,v,(shell?1:-1)*.004)
   if(p.reverse&&shell){
    const y=mix(cap?854:817,388,v),d=mix(cap?182:162,64,v)
    const x=(cap?265:1269)+d*cos(PI*u)
    p.v(...spot,x/1536,(1024-y)/2048,30,tint(0xffffff,shade))
   }else p.v(...spot,u*4,v,23,tint(cloth,shade))
  },!shell)
 }
 for(let f of [0,1]){
  for(let j of [0,1]){
   const path=[]
   for(let k=0;k<=18;k++)path.push([...point(f+(f?-1:1)*.019*j,k/18,.005),j?.0026:.0077])
   p.tube(path,j?brass:gold,20,7)
  }
  for(let j of [0,1,2,3])p.sphere(...point(f+(f?-1:1)*.044,1-j*.087,.013),.014,.014,.011,gold,20)
 }
 for(let f of sides){
  const c=cap?gold:0xc19851
  p.tube([[0,.163,-.133,.014],[.063*f,.122,-.163,.011],[.1*f,.035,-.175,.009],[.074*f,-.061,-.227,.009],[.021*f,-.118,-.241,.007]],c,20,8)
  p.tube([[.016*f,-.116,-.241,.007],[.023*f,-.135,-.245,.018],[.028*f,-.192,-.253,.021],[.028*f,-.204,-.253,0]],c,20,9)
 }
 const hem=[]
 for(let k=0;k<=61;k++)hem.push([...point(k/61,0),.006])
 p.tube(hem,cap?gold:0xb49456,20,6)
}
function collar(p,c,large){
 for(let f of sides){
  const knots=[]
  p.grid(10,12,(u,v,k,j)=>{
   const t=v,a=mix(.473,PI,t),w=.085+.054*u+.028*sin(PI*v)
   const x=sin(a)*f*w,y=.31+.111*t+.109*u-.051*(1-sin(a))*u,z=.151*cos(a)+.026-.022*u
   if(k===10)knots.push([x,y,z,.005])
   p.v(x,y,z,u,v,23,tint(c,.601+.46*u-.114*sin(7*v)))
  })
  p.tube(knots,gold,20,8)
  const edge=[[.061*f,.027,.089,.004],[.09*f,.143,.119,.006],[.118*f,.299,.106,.006],[.121*f,.367,.081,.006],[.076*f,.404,.067,.005]]
  p.tube(edge,gold,20,7)
  for(let j=0;j<4;j++){
   const x=(.071+.009*j)*f,y=.132+j*.055,z=.115+.019*sin(PI*j/3)
   p.sphere(x,y,z,.015,.015,.009,brass,20)
   p.sphere(x,y,z+.008,.012,.012,.007,gold,20)
  }
  if(large){
   p.bone=f<0?4:7
   p.sphere(0,.053,0,.092,.023,.085,0x8a481c,20,19,6)
   p.sphere(0,.067,0,.074,.014,.067,gold,20)
   for(let j=0;j<11;j++){
    const a=PI*(.041+.925*j/10),x=f*.088*sin(a),z=.086*cos(a)
    p.tube([[x*.66,.072,z*.629,.006],[x,.052,z,.011],[x*1.125,.018,z,.009],[x*1.18,-.024,z*1.12,.009],[x*1.179,-.057-.023*sin(a),z*1.2,.013],[x*1.176,-.069-.025*sin(a),z*1.204,0]],j%2?gold:0xd0812b,20,7)
   }
   p.bone=1
  }
 }
}
function knot(p,c,thin){
 for(let j=0;j<3;j++)p.rings(0,.356+j*.024,.014,[[-.035,.097,.087],[-.012,.102,.096],[.004,.108,.095],[.019,.097,.086]],tint(c,[.746,1,.886][j]),23,23,1,1,0,([x,y,z],a)=>[x,y-.04*max(0,cos(a))+.022*sin(a+.749*j),z+.019*cos(a)])
 p.sphere(.023,.336,.115,.049,.036,.035,c,23,15,9)
 for(let i of sides){
  p.tube([[.017,.339,.12,.024],[.041,.302,.144,.032],[.039+.023*i,.257,.15,.029],[.063+.026*i,.19,.147,.019],[.087+.031*i,.112-.04*i,.135,0]],i>0?c:tint(c,.866),23,8)
 }
 if(!thin)return
 p.rings(0,.339,-.088,[[-.209,.002,.002,0,-.047],[-.137,.086,.037,0,-.064],[-.063,.141,.039,0,-.046],[.054,.119,.043,0,-.022],[.089,.082,.054]],teal,23,18)
}
function twine(p,points,R,turns){
 let path=[]
 for(let j=0;j<points.length-1;j++)for(let i=0;i<8;i++){
  const t=i/8,[x,y,z]=points[j].map((v,k)=>mix(v,points[j+1][k],t))
  path.push([x,y,z,R,R,(i+j*8)%3?0xe2a558:0xb57438])
 }
 p.tube(path,0xe5ae64,23,11,turns)
 if(R>.02)for(let s=0;s<3;s++){
  const strand=[]
  for(let j=0;j<=40;j++){
   const [x,y,z]=path[j]
   const a=j*.856+TAU*s/3
   strand.push([x+R*.733*cos(a),y,z+R*.73*sin(a),.0124,.013,s===1?0xeab963:s?0x995025:0xcf873d])
  }
  p.tube(strand,0xffba74,23,5)
 }
}
function hawser(p){
 for(let f of sides)for(let j of [0,1]){
  const x=(.126+.048*j)*f
  twine(p,[[x,-.107-.026*f,.125],[x,.029,.132],[x,.144,.159],[x,.299,.152],[x,.417,.084],[x,.458,-.004],[x,.427,-.082],[x,.341,-.142],[x,.184,-.159],[.103*f,.024,-.139],[.028*f,-.107,-.134],[0,-.108,-.127]],.029,7)
  p.sphere(x,-.057,.126,.036,.025,.038,gold,23)
  for(let k=-2;k<=2;k++)p.tube([[x,-.068,.136,.011],[x+.009*k,-.121,.129+.005*k,.009],[x+.016*k,-.174,.121,.006],[x+.018*k,-.186,.121,0]],0xbf7839,23,6)
 }
 p.tube([[-.109,.402,.078,.011],[0,.327,.189,.008],[.107,.4,.078,.011]],ink,23,9)
 p.sphere(0,.331,.19,.021,.019,.014,gold,20)
 p.tube([[0,.325,.19,.014],[.018,.307,.191,.022],[.012,.264,.209,.018],[-.014,.229,.224,.009],[-.043,.216,.225,0]],cream,0,10)
}
export function seaAttire(p,i,m){
 p.bone=1
 if(i===18){collar(p,plum,true);knot(p,red)}
 if(i===19){
  knot(p,teal,true)
  p.bone=0
  p.hoop(-.113,-.043,.141,.052,.008,gold,20,20)
  p.rod([-.113,-.043,.129],[-.113,-.043,.143],.051,cream,0,17)
  p.rod([-.145,-.011,.151],[-.079,-.076,.151],.006,ink,20,7)
  p.rod([-.12,.103,.115],[-.113,.012,.139],.009,leather,23,6)
  p.box(.13,.024,.111,.114,.139,.077,leather,23)
  p.box(.13,.068,.149,.117,.064,.021,0x9a582c,23)
  p.box(.13,.032,.163,.019,.031,.007,gold,20)
 }
 if(i===20){
  for(let f of sides){
   p.tube([[.082*f,.153,.146,.019],[.106*f,.261,.146,.021],[.116*f,.365,.078,.019],[.11*f,.401,-.016,.021],[.104*f,.297,-.127,.019],[.068*f,.121,-.128,.017]],leather,23,8)
   p.box(.105*f,.263,.159,.045,.052,.016,gold,20)
   p.box(.105*f,.263,.17,.029,.035,.007,leather)
  }
  p.bone=0
  let path=[]
  for(let j=0;j<26;j++){const a=TAU*j/25;path.push([.191*sin(a),.113+.019*sin(a*2),.154*cos(a)])}
  twine(p,path,.015,14)
  for(let k=0;k<4;k++)p.rod([-.132,.018,.164],[-.121+.032*k,.131+.023*cos(k),.185],.007,leather,23,7,.004)
 }
 if(i===21)hawser(p)
 if(i===22){
  p.hoop(-.085,.301,.119,.025,.005,cream,20,18,PI*1.5,1.27)
  p.sphere(-.095,.283,.125,.01,.01,.007,0xad224d,20)
  p.bone=0
  p.rings(0,.121,-.003,[[-.061,.167,.131],[-.038,.172,.143],[.007,.166,.146],[.04,.157,.131],[.076,.138,.116]],silk,23,21,1,1,0,([x,y,z],a,j)=>[x,y+.026*sin(2*a+j*.453),z])
  p.tube([[.091,.127,.111,.043],[.108,.019,.169,.048],[.17,-.089,.196,.041],[.172,-.189,.21,.038],[.142,-.291,.247,0]],silk,23,9)
 }
 if(i===23)collar(p,teal,false)
 instruments(p,i,m)
}

export function seaSleeves(p,i,f,A,color){
 p.bone=f<0?4:7
 if(i===20){
  p.grid(36,10,(u,v,k,j)=>{
   const [y,d]=[[-.257,.073],[-.221,.066],[-.204,.068],[-.191,.089],[-.161,.113],[-.106,.123],[-.059,.123],[-.019,.11],[.022,.099],[.064,.075],[.083,.009]][j]
   let a=TAU*u,b=j===1?0x52224d:j===0?cream:k%4<2?0x474187:0xffc26b,w=d*1.04*(1+.026*sin(a*16+v))
   p.v(w*sin(a),y+.007*cos(a*4+.19*j),w*cos(a),u,v,23,tint(b,.969+.179*sin(a*9)))
  })
 }
 if(i===19||i===20){
  p.bone=f<0?5:8
  p.rings(0,0,0,[[-.266,.038],[-.199,.043],[-.16,.055],[-.106,.066],[-.056,.069],[-.013,.064],[.038,.055]].map(([y,d])=>[y,d*A]),color,0,18)
  p.rings(0,-.067,0,[[-.046,.069],[-.021,.093],[-.006,.09],[.012,.092],[.032,.08],[.06,.084]].map(([y,d])=>[y,d*A]),ivory,23,19,1,1,0,([x,y,z],a,j)=>[x,y+.012*cos(5*a+.678*j),z])
  return
 }
 p.bone=f<0?5:8
 if(i===22){
  p.rings(0,-.127,0,[[-.151,.062],[-.081,.048],[-.06,.049],[-.039,.078],[-.003,.082],[.051,.088],[.132,.069],[.181,.055]],0xffd1a6,23,21,1,1,0,([x,y,z],a,j)=>[x,y+.011*cos(4*a+.476*j),z+.005*cos(a*7+.069*j)])
  p.cyl(0,-.194,0,.058,.021,0xa63732,23)
  return
 }
 if(i===21){
  p.rings(0,-.206,0,[[-.068,.057],[-.044,.073],[.008,.085],[.057,.096],[.061,.089]],leather,23,18)
  for(let y of [-.239,-.174])p.cyl(0,y,0,y<-.19?.08:.096,.018,gold,20,18)
  return
 }
 p.rings(0,-.213,0,[[-.066,.077],[-.061,.082],[-.045,.073],[.048,.082],[.061,.091],[.082,.089],[.086,.077]],i===18?plum:teal,23,17,1,1,0,([x,y,z],a)=>[x,y+.011*sin(a),z])
 for(let d of [-.06,.068])p.cyl(0,-.213+d,0,d<0?.082:.092,.012,gold,20,19)
 for(let j=0;j<2;j++)p.sphere((.071+.004*j)*f,-.227+j*.036,.027,.013,.011,.011,gold,20)
}

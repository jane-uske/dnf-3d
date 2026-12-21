import {PI,TAU,sin,cos,abs,smooth,tone,tint,color} from './math.js'
import {Pen} from './mesh.js'
import {brass,gold,iron,leather,lock} from './rig.js'
import {bolts,strands} from './textiles.js'
const bags=new Map()
const blue=0x4492c7,bronze=0xbf7138,chalk=0xece5cd,glow=0x53ecfc
function mail(p){
 p.bone=1
 p.matrix(-.011,.106,-.119,.04,0,-.203,1,()=>{
  p.box(0,0,-.081,.402,.286,.164,leather,23)
  p.box(0,.112,-.089,.407,.084,.169,0x723b27,23)
  p.grid(12,9,(s,t)=>p.v((s-.5)*.411,(.5-t)*.286,-.177-.021*sin(t*PI),.509+s*.482,.994-t*.464,67,0xffffff))
  for(let f of [-1,1]){
   p.tube([[.187*f,.144,-.168,.017],[.192*f,.018,-.198,.013],[.184*f,-.131,-.169,.011]],leather,23,7)
   p.box(.174*f,.005,-.205,.052,.063,.017,gold,20)
   p.box(.174*f,.005,-.216,.039,.04,.011,leather,23)
  }
  p.rod([-.223,.173,-.074],[.177,.173,-.074],.057,0xe6b776,22,14)
  p.rod([.174,.173,-.074],[.183,.173,-.074],.036,0x8a4f32,22)
  for(let d of [-1,1])p.rod([.108*d,.173,-.074],[.132*d,.173,-.074],.063,0x893321,23,14)
  p.matrix(.089,.158,-.131,.02,.016,-.231,1,()=>{
   p.box(0,0,0,.14,.093,.016,chalk,22)
   p.face([-.067,.042,-.011],[.067,.042,-.011],[0,-.012,-.011],null,0xfff4a9,22)
   p.sphere(0,-.006,-.013,.013,.013,.005,0xcf282c,22)
  })
 })
 p.tube([[-.17,.148,-.12,.024],[-.016,.259,-.124,.025],[.123,.406,-.091,.027],[.126,.422,.061,.021]],leather,23,7)
 p.tube([[.12,.388,-.079,.026],[.145,.322,-.112,.022],[.178,.199,-.093,.023]],0x623427,23,7)
}
function roundel(p){
 p.bone=1
 p.matrix(0,.172,-.142,-.094,0,0,1,()=>{
  p.sphere(0,0,-.057,.313,.313,.044,0x48303a,20,30,13)
  p.hoop(0,0,-.103,.313,.012,gold,20,41)
  p.hoop(0,0,-.072,.305,.025,iron,20,41)
  p.grid(52,12,(u,v)=>{
   let a=TAU*u,r=.307*v,x=r*sin(a),y=r*cos(a),z=-.206+.099*v*v
   p.v(x,y,z,.25+.241*sin(a)*v,.759+.235*cos(a)*v,67,0xfff6dc)
  },true)
  for(let j=0;j<12;j++){
   const a=TAU*j/12
   p.sphere(.286*cos(a),.286*sin(a),-.124,.01,.01,.015,gold,20,9,6)
  }
 })
}
function stars(p){
 p.bone=1
 p.matrix(0,.203,-.212,-.083,0,-.2,1,()=>{
  p.hoop(0,0,.009,.251,.016,iron,20,42)
  for(let k of [-1,1])p.hoop(0,0,.024*k,.247,.007,gold,20,48)
  p.matrix(0,0,0,.476,.228,.31,1,()=>p.hoop(0,0,0,.227,.013,bronze,20,44))
  p.matrix(0,0,0,-.572,.146,-.253,1,()=>p.hoop(0,0,0,.171,.009,gold,20,42))
  for(let j=0;j<36;j++){
   const a=TAU*j/36,d=j%3===0?.208:.228
   p.rod([d*cos(a),d*sin(a),-.03],[.25*cos(a),.25*sin(a),-.03],j%3===0?.009:.004,j%3===0?gold:brass,20,6)
  }
  for(let j=0;j<8;j++){
   const a=TAU*j/8
   p.sphere(.247*sin(a),.247*cos(a),-.036,.021,.021,.019,j%2===0?glow:gold,j%2===0?21:20,9,5)
  }
  p.sphere(0,0,0,.084,.084,.079,blue,20,21,12)
  p.sphere(-.017,.024,-.066,.031,.043,.028,glow,21,9,7)
  p.hoop(0,0,-.046,.094,.012,gold,20,24)
  for(let j=0;j<4;j++){
   let a=TAU*j/4,L=j%2?.233:.346
   lock(p,[[.043*sin(a),.043*cos(a),-.021,.021],[.119*sin(a),.119*cos(a),-.058,.048],[L*sin(a),L*cos(a),-.053,.001]],bronze,chalk)
  }
 })
}
function cape(p,night){
 const ink=night?0x242042:0x842334,metal=night?0xbdd8e3:0xf1b15d
 // Five linked sections. Authors share the row at every seam, down to its
 // bone index, so lateral folds stay closed during turns and aerial attacks.
 p.grid(30,25,(s,t,ix,iy)=>{
  const j=Math.min(4,Math.floor(iy/5)),u=s*2-1
  p.bone=26+j
  const w=.148+.143*smooth(0,.665,t)+.058*t*t
  const edge=t**7
  const fold=sin(u*10.771+t*.67)*.022+cos(u*21.498-t*.464)*.009
  let x=u*w
  let y=-(t*5-j)*.192+edge*(.074*abs(u)+(night?.045*cos(u*23):.04*sin(u*8)**2))
  let z=fold*(.466+t*.618)+u*u*(.044+.022*t)-.017*t
  let uv=(night?.506:.006)+s*.487,V=.516-t*.51
  const seam=ix===0||ix===30||iy===25
  p.v(x,y,z,uv,V,67,seam?tone(metal,0xffffff,.19):tint(0xffffff,.83+.183*sin(u*10.77+.49*t)))
 })
 p.bone=1
 for(let d of [-1,1]){
  p.tube([[d*.117,.357,.069,.028],[d*.149,.403,-.016,.038],[d*.145,.371,-.117,.036],[d*.126,.31,-.166,.027],[d*.112,.232,-.181,.001]],ink,23,10)
  p.sphere(.117*d,.366,.087,.041,.041,.029,metal,20,11,7)
  p.sphere(.117*d,.368,.113,.02,.024,.012,night?0xa765db:0xce3335,21,9,6)
  for(let j=0;j<5;j++){
   const x=d*(.068+j*.022),h=.426-.018*j
   if(night)lock(p,[[x,h-.054,-.087,.013],[x+.017*d,h,-.101,.038],[x+.093*d,h+.036,-.151,.027],[x+.137*d,h+.127,-.147,.002]],0x282448,0x8581ab,7)
   else lock(p,[[x,h-.067,-.084,.02],[x,h+.015,-.087,.046],[x+.028*d,h+.074,-.107,.041],[x+.068*d,h+.096,-.121,.002]],0xb79a81,0xffedc4,9)
  }
 }
}
export function cloth(rig,k,weave){
 const [bolt=0,head=0,id=0]=weave||[]
 const u=rig.main.uniforms,p=bolts[bolt]
 if(rig.bolt!==bolt||rig.head!==head||rig.dressed!==k){
  u.weaveMain.value.set(...color(p[1]),bolt?[1.936,1.461,1.946,1.82,1.736][k]:0)
  u.weaveTrim.value.set(...color(p[2]),bolt?[1.192,.857,1.04,2.216,1.26][k]:0)
  u.weaveDark.value.set(...color(p[3]),bolt?1.417:0)
  u.weaveHair.value.set(...color(strands[head][1]),head?[2.853,1.62,.769,2.68,2.164][k]:0)
  rig.bolt=bolt;rig.head=head;rig.dressed=k
 }
 rig.mantle=id>=4
 if(!id)return null
 if(!bags.has(id)){
  const p=new Pen()
  if(id===1)mail(p)
  if(id===2)roundel(p)
  if(id===3)stars(p)
  if(id>=4)cape(p,id===5)
  const geo=p.toGeo()
  if(id>=4){
   // The position data uses joint-local coordinates. Join the strips in bind
   // space to evaluate normals, then return vertices to their joint frames.
   const v=geo.attributes.position,ids=geo.attributes.paint,src=v.array.slice()
   for(let i=0;i<v.count;i++){
    const j=ids.getW(i)
    if(j>=26)v.setY(i,v.getY(i)-.192*(j-26))
   }
   geo.computeVertexNormals()
   v.array.set(src)
  }
  bags.set(id,geo)
 }
 return bags.get(id)
}

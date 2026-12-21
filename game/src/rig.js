import {T,V,PI,TAU,HALF,abs,cos,sin,mix,min,max,clamp,tint,tone,rng} from './math.js'
import {swordman,cleaver} from './ash-blade.js'
import {fitBody} from './pose-bounds.js'
import {hilt,wand,sixStar} from './armory.js'
import {keeper} from './cantor.js'
import {hammer,clapper} from './warbell.js'
import {hands,fightingGlove} from './hands.js'
import {scarf,shoulder,gorget,bracers,lapels,capelet,epaulet,ridingCoat,almanac,cinch,travelBelt} from './tailor.js'
import {features,strand,haircut,neck} from './visage.js'
import {Pen} from './mesh.js'
import {art,IM,skins,depth,surface,uni} from './paint.js'

const sk=new T.Vector3(1,1,1),q=new T.Quaternion(),e=new T.Euler()
export const parents=[-1,0,1,2,1,4,5,1,7,8,0,10,11,0,13,14,1,16,17,0,0,6,9,1,0,0,1,1,2,2,1,0]
const base=[
 [0,.98,0],[0,.17,0],[0,.45,.01],[0,.207,-.07],
 [-.176,.365,0],[0,-.296,0],[0,-.271,0],[.176,.365,0],[0,-.296,0],[0,-.271,0],
 [-.092,0,0],[0,-.431,0],[0,-.432,0],[.092,0,0],[0,-.431,0],[0,-.432,0],
 [0,.408,-.10],[0,0,-.272],[0,0,-.255],[-.092,.11,-.065],[.092,.11,-.065],
 [0,-.066,.006],[0,-.066,.006],[0,.385,-.095],[0,.13,0],[0,.15,.1],[0,.415,-.01],[0,.47,0],[0,.12,0],[0,.12,0],[0,.41,0],[0,0,0]
]
export function skeleton(){
 return base.map((p,i)=>V(...p))
}
export class Rig{
 constructor(def,outline=true){
  this.def=def
  this.node=new T.Group()
  this.mats=Array.from({length:32},()=>new T.Matrix4())
  this.pos=def.pos.map(x=>x.clone())
  this.rot=Array.from({length:32},()=>V())
  const shared={obscure:uni(0),mouthing:uni(0),expression:uni(new T.Vector2()),bones:uni(this.mats),heroMap:uni(art[def.skin]||art.blade),burn:uni(0)}
  this.main=surface(['ACTOR'],shared)
  this.faceAtlas(def)
  this.outline=surface(['ACTOR','INK'],shared)
  this.outline.uniforms.outlineSize.value=def.ink??.0043
  this.depth=depth(['ACTOR'],shared)
  this.mesh=new T.Mesh(def.geo,this.main)
  this.mesh.receiveShadow=this.mesh.castShadow=true
  this.mesh.customDepthMaterial=this.depth
  this.ink=new T.Mesh(def.geo,this.outline)
  this.ink.visible=outline
  this.mesh.boundingSphere=this.ink.boundingSphere=new T.Sphere()
  this.node.add(this.mesh,this.ink)
  this.node.scale.setScalar(def.scale||1)
  this.update()
 }
 faceAtlas(def){
  const uniforms=this.main.uniforms
  uniforms.gazes.value=def.admiral?art.tempestEyes:def.cantor?art.canticle:def.redeemed?art.kindred:def.resident?art[def.resident+'faces']:def.royal?art.royal:def.wild?art.wildfaces:art.gazes
  uniforms.listening.value=def.admiral?art.stormTrim:def.redeemed?art.kindredblink:def.resident?art[def.resident+'quiet']:def.royal?art.royalhit:def.wild?art.wildhit:art.listening
  uniforms.expression.value.set(0,def.resident?1:0)
 }
 change(def){
  this.faceAtlas(def)
  this.outline.uniforms.outlineSize.value=def.ink??.0043
  this.def=def;this.mesh.geometry=this.ink.geometry=def.geo
  this.main.uniforms.heroMap.value=art[def.skin]||art.blade
  this.node.scale.setScalar(def.scale||1)
 }
 dispose(){
  this.node.removeFromParent();this.shade?.removeFromParent()
  this.main.dispose();this.outline.dispose();this.depth.dispose()
 }
 reset(){
  for(let i=0;i<32;i++){this.pos[i].copy(this.def.pos[i]);this.rot[i].set(0,0,0)}
 }
 update(){
  if(this.mantle&&!this.folded)folds(this,this.restClock||0)
  const {mats,pos,rot}=this
  for(let i=0;i<32;i++){
   const r=rot[i]
   if(i===24&&this.def.cantor){
    const m=mats[21].elements,t=this.bellTime||0
    const Y=clamp(m[5],-1,1)
    r.set(-Math.asin(Y)+.13*sin(t*4.514),Math.atan2(m[1],m[9])+.186*sin(t*3.864),0)
   }
   mats[i].compose(pos[i],q.setFromEuler(e.set(r.x,r.y,r.z,'YXZ')),sk)
   if(i)mats[i].premultiply(mats[(this.def.joints||parents)[i]])
  }
  fitBody(this)
  this.main.uniformsNeedUpdate=this.outline.uniformsNeedUpdate=this.depth.uniformsNeedUpdate=true
 }
 point(id,x=0,y=0,z=0){
  this.node.updateMatrix()
  return V(x,y,z).applyMatrix4(this.mats[id]).applyMatrix4(this.node.matrix)
 }
}
// Sculpt a changing cross-section and unwrap its front and back independently.
// Row: height, half-width, depth radius, Z, Y texel, front centre, sample radius,
//      back Y, back centre, back radius, X, local shade.
const shapeMasks={}
export function silhouette(key) {
 if(shapeMasks[key])return shapeMasks[key]
 const img=IM[key],c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
 const rgb=ctx.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h)
 // Front and rear portrait sheets have already been stacked on a separate texture.
 if(key.endsWith('rear')||IM[key+'rear'])img.close?.()
 c.width=c.height=1
 for(let i=0;i<mask.length;i++){
  const r=rgb[i*4],g=rgb[i*4+1],b=rgb[i*4+2]
  mask[i]=+(r<162||max(r,g,b)-min(r,g,b)>14)
 }
 return shapeMasks[key]=(x,y,range)=>{
  const line=w*Math.floor(y)
  let center=Math.round(x)
  for(let i=0;i<90;i++){
   if(mask[line+center+i]){center+=i;break}
   if(mask[line+center-i]){center-=i;break}
  }
  let a=center,b=center
  const seek=s=>mask[line+s]||mask[line+s-1]||mask[line+s+1]
  while(a>0&&seek(a-1))a--
  while(b<w-1&&seek(b+1))b++
  const rad=min(range,(b-a)*.39)
  return [clamp(center,a+rad+4,b-rad-4),rad]
 }
}
export function skin(p,rows,opt={}){
 const {n=12,w=1122,h=1402,flip=1,warp,shape=1,col=0xffffff}=opt
 for(const dir of [1,-1]){
  const mask=dir<0&&p.reverse?p.reverse:p.mask
  const bounds=mask&&rows.map(r=>mask(dir===1?r[5]:(r[8]??r[5]),dir===1?r[4]:(r[7]??r[4]),dir===1?r[6]:(r[9]??r[6])))
  p.grid(n,rows.length-1,(s,t,i,j)=>{
   const row=rows[j]
   const [y,rx,rz,z,fy,fx,fr,by=fy,bx=fx,br=fr,x=0,shade=1]=row
   const a=(s-.5)*PI
   let sx=sin(a)*dir,sz=cos(a)*dir
   const tx=(bounds?bounds[j][0]:(dir===1?fx:bx))+flip*(.82*sin(a)+.18*(2*s-1))*(bounds?bounds[j][1]:(dir===1?fr:br))
   const ty=dir===1?fy:by
   let pt=[x+sx*rx,y,z+Math.sign(sz)*abs(sz)**shape*rz]
   if(warp)pt=warp(pt,sx,sz,j)
   const v=p.reverse?(dir>0?ty/h:(1+ty/h))*.5:ty/h
   p.v(...pt,tx/w,1-v,30,tint(col,shade*(.83+.17*abs(sz)**.42)))
  })
 }
}
export const gold=0xe9af53,brass=0xac6736,iron=0x4e5267,leather=0x714133,coal=0x262032,cream=0xffe8ad,edge=0xffdc83
const defs=new Map()
const skinColor=[0xe5a077,0xde9468,0xe5a376,0xffdbbf]
const albumArt=!!window.localLibrary
const hairInk=albumArt?[0xc6b3bf,0x9d3221,0xcfb8b7,0xb12f3e]:[0x221e38,0x9d3221,0xe5a453,0x3c295d]
const hairHi=albumArt?[0xfff5de,0xe88148,0xfff8ec,0xff7464]:[0x414794,0xd54d25,0xffdb75,0x765399]
// Hand-painted outlines in the clumps are paired with sculpted individual locks.
export function lock(p,pts,col,hi,n=7,side=[0,0,1]){
 const dark=tint(col,.38)
 let v=V(...side)
 const l=pts.length
 for(let j=0;j<l;j++){
  const a=pts[max(0,j-1)],b=pts[min(l-1,j+1)],r=pts[j]
  const N=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  if(abs(v.dot(N))>.97)v=V(1,0,0)
  const other=V().crossVectors(N,v).normalize()
  v.crossVectors(other,N).normalize()
  for(let i=0;i<=n;i++){
   const q=TAU*i/n,dx=cos(q)*r[3]*.7,dy=sin(q)*r[3]
   let c=cos(q)<-.15?dark:i===0||i===1?hi:col
   if(j===0||j===l-1)c=tint(col,.52)
   const k=p.v(r[0]+v.x*dx+other.x*dy,r[1]+v.y*dx+other.y*dy,r[2]+v.z*dx+other.z*dy,0,0,0,c)
   if(i&&j)p.quad(k-n-2,k-n-1,k,k-1)
  }
 }
}
function head(p,k){
 p.bone=2
 const hair=hairInk[k],hi=hairHi[k],skinC=skinColor[k]
 features(p,k,skinC,hair)
 p.bone=1
 neck(p,k,skinC)
 gorget(p,k)
 p.bone=2
 for(let f of [-1,1]){
  p.sphere(f*.073,.09,-.001,.015,.026,.014,skinC)
  p.sphere(f*.083,.09,.006,.006,.014,.007,tint(skinC,.65),0,8,5)
  if(k===3||k===2||f===-1)p.hoop(f*.08,.062,.003,k===3?.015:.009,.0029,gold,20,12)
 }
 // The unused negative range of sheet.w identifies hair and fabric dye zones.
 p.wind=-3
 // swept-back cap
 p.rings(0,0,0,[[.065,0,0,0,-.052],[.073,.069,.043,0,-.045],[.128,.086,.066,0,-.025],[.165,.086,.094,0,-.009],[.201,.082,.091,0,-.012],[.228,.058,.068,0,-.01],[.241,0,0]],hair,0,22)
 haircut(p,k,hair,hi)
 if(albumArt&&k===0){
  p.wind=0
  // The blindfold follows the forehead independently of the face texture.
  const edge=(u,v)=>{
   const a=(u-.5)*3.88
   return [.103*sin(a),.138+.044*v+.02*abs(a)*.54,.108*cos(a)-.005]
  }
  p.grid(28,5,(u,v)=>p.v(...edge(u,v),u,v,23,tone(0x161021,0x504456,v*.7+.226*cos(u*21))))
  for(const v of [.04,.94])p.tube(Array.from({length:31},(_,i)=>[...edge(i/30,v),.0015]),0x8b7862,20,6)
  for(const u of [.213,.284,.714,.785])p.sphere(...edge(u,.414),.0036,.0036,.0036,0xc0936e,20,6,4)
 }
 const r=rng(227)
 if(k===1){
  p.bone=3
  p.sphere(0,.006,-.018,.056,.05,.055,0x20818b,20)
  for(let i=0;i<16;i++){
   const a=i*TAU/16,dx=sin(a),dy=cos(a),l=r(.27,.49)
   strand(p,[[0,.005,-.018,.025],[.054*dx,.08+.052*dy,-.095,.034],[.088*dx,.097+.089*dy,-.159,.036],[.096*dx,.033+.086*dy,-l*.71,.029],[.079*dx,-.076+.089*dy,-l*.91,.014],[.113*dx,-.042+.138*dy,-l-.033,0]],hair,tone(hair,hi,r(.18,.9)),8,[dx,dy,-.2],3)
  }
  p.wind=-2
  for(let f of [-1,1])p.tube([[0,0,-.02,.027,.008],[.11*f,-.043,-.05,.023,.005],[.133*f,-.124,-.18,.022,.005],[.145*f,-.18,-.25,0]],0x32b0ae,22,8)
 }
 if(k===2){
  p.wind=-1
  const slate=0x302637,rim=0x79616b
  const fold=([x,y,z],a,j)=>{
   const curl=max(0,abs(x)-.107)**1.41*1.246
   const d=j<6?-cos(a)*.011+curl+.008*sin(a*2.1):j>8?-.016*abs(cos(a))**3+.006*sin(a+.2):0
   return [x,y+d,z-j*.00043]
  }
  p.rings(0,0,0,[[.161,.082,.092,0,0,0x1f1927],[.159,.149,.126],[.148,.208,.171],[.151,.218,.176,0,0,rim],[.157,.217,.176,0,0,0x574457],[.159,.185,.159],[.179,.109,.114],[.19,.103,.112],[.235,.091,.109],[.279,.096,.097],[.285,.088,.092],[.277,.074,.076],[.255,.023,.064],[.258,0]],slate,23,60,1,1,PI,fold)
  p.wind=-2
  const sash=0xffbc48
  p.rings(0,0,0,[[.175,.105,.119],[.187,.113,.122],[.196,.108,.119],[.201,.107,.118,0,0,0x89401a],[.205,.11,.12],[.219,.106,.116],[.225,.097,.115]],sash,23,54,1,1,PI,([x,y,z],a)=>[x,y+.004*sin(3*a)+x*.048,z])
  for(let f of [-1,1]){
   p.tube([[.014,.19,-.119,.014,.01],[.046*f,.198,-.153,.023,.007],[.106*f,.174,-.192,.023,.006],[.159*f,.171,-.234,.016,.005],[.213*f,.117,-.232,.002,.002]],sash,23,9,1,1,[.28,1,0])
   p.tube([[.01,.19,-.132,.004],[.042*f,.212,-.153,.004],[.107*f,.188,-.193,.004],[.154*f,.181,-.235,.003],[.212*f,.119,-.233,0]],0xffcc5e,20,7)
  }
  p.sphere(.009,.196,-.127,.033,.021,.023,0xea8c25,23)
  p.sphere(.103,.206,-.024,.009,.022,.018,gold,20)
  p.sphere(.109,.206,-.024,.006,.014,.012,0x1a859c,20)
 }
 if(k===3){
  p.wind=-1
  const hat=0x682551
  const bend=([x,y,z],a,j)=>[x,y+(j<7?.016*sin(a*3.0)-.009*cos(a):0)+x*.091,z]
  p.rings(0,0,0,[[.181,.089,.112],[.146,.234,.216],[.153,.284,.235],[.158,.287,.237,0,0,0xffdeff],[.165,.283,.231],[.172,.212,.186],[.19,.126,.138],[.248,.108,.116],[.285,.092,.098,0,-.016],[.302,.079,.081,.012,-.059],[.317,.048,.063,.041,-.103],[.308,0,.023,.092,-.138]],tint(0xffe1ff,1.155),77,60,1,1,PI,bend)
  lock(p,[[.0,.255,-.049,.096],[.052,.3,-.107,.079],[.113,.304,-.151,.063],[.179,.255,-.17,.047],[.209,.171,-.165,.021],[.196,.113,-.135,.001]],hat,0xb54f93,12)
  for(let f of [-1,1])p.tube([[f*.082,.251,-.093,.006],[.026+f*.078,.302,-.134,.017],[.11+f*.054,.301,-.158,.012],[.175+f*.037,.25,-.173,.004],[.201,.16,-.155,0]],0x772c66,23,7)
  p.wind=-2
  p.rings(0,0,0,[[.18,.128,.14],[.198,.129,.141],[.211,.116,.135],[.228,.113,.128]],0xffd5d1,77,52,1,1,PI,([x,y,z])=>[x,y+x*.07,z])
  const crest=[]
  for(let i=0;i<=24;i++){
   let a=.69+i*4.56/24
   crest.push([.04+.037*cos(a),.222+.037*sin(a),.136-.007*cos(a),.0116*sin(PI*i/24)**.69+.0003])
  }
  p.tube(crest,0xffc861,20,11)
  p.sphere(.202,.125,-.139,.016,.018,.016,gold,20)
  p.sphere(.197,.098,-.134,.012,.016,.012,0xffc0f7,21)
 }
 p.wind=0
}

function body(p,k){
 const a=k===0,b=k===1,g=k===2,m=k===3,fem=m||b
 const x=[266,293,281,283][k],u=[849,823,849,844][k]
 const cut=[[-.06,.083,.067,633,63],[.008,.144,.102,594,110],[.062,.153,.106,556,108],[.095,.143,.103,531,99],[.143,.134,.096,501,93],[.175,.12,.089,472,79],[.215,.119,.09,438,78],[.254,.137,.098,398,88],[.301,.162,.113,349,100],[.357,.177,.11,302,98],[.387,.172,.098,274,91],[.409,.127,.08,243,73],[.428,.073,.065,217,39]]
 p.wind=b?-5:-1
 for(let part of [0,1]){
  p.bone=part
  const rows=(part?cut.slice(4):cut.slice(0,6)).map(([y,rx,rz,py,fr],j)=>{
   let z=0
   if(fem){
    if(y>.1)rx*=.82
    if(y>.135&&y<.262){fr*=.7;rz*=.8}
    if(y>.26&&y<.39){z=.024;rz*=1.08;fr*=.85}
    if(y>.39)fr*=.74
   }
   let fy=py
   if(g)fy-=18
   if(b)fy+=y>.2?26:4
   if(m)fy+=y>.18?36:0
   return [part?(y-.143)*1.59-.027:y,rx,rz,z,fy,x,fr,fy,u,fr]
  })
  skin(p,rows,{n:14,shape:.84})
 }
 p.wind=0
 // belts, sash tails, metal
 p.bone=0
 const rim=b?0xf0a735:0x603a31
 for(let d of [0,1]){
  const y=d?.145:.087
  p.rings(0,y,0,[[0,.144,.107],[.008,.148,.109]],d?tint(rim,1.35):tint(rim,.55),23,22,1.1,.1,0,([x,y,z],ang)=>[x,y+.013*sin(ang+.8),z])
 }
 if(b){
  p.sphere(.083,.135,.096,.041,.056,.018,gold,20)
  p.sphere(.085,.139,.11,.031,.04,.012,0x259590,20)
  cinch(p)
  p.bone=25;p.wind=-2
  for(let f of [-1,1])p.tube([[.09,0,.01,.05,.022],[.136,-.083,.043,.044,.014],[.15+.068*f,-.213,.053,.051,.014],[.13+.08*f,-.32+f*.045,.062,.023,.012],[.14+.076*f,-.363+f*.042,.051,0]],0xffb325,22,8,1,1,[1,0,0])
 }else travelBelt(p,k)
 p.wind=-1
 if(a||g)ridingCoat(p,g)
 if(a){
  p.bone=1;p.wind=-2
  scarf(p)
  for(let i=0;i<3;i++){
   p.bone=16+i
   p.grid(6,6,(s,t,l,j)=>{
    const f=(i+t)/3
    const w=.071*(1+.187*sin(f*5))
    const hem=i===2?t**6*.078*(sin(s*6)+.69*sin(s*19)):0
    let x=(s-.5)*w*2-.03*sin(t*PI)
    p.bone=16+i+(j===6&&i<2?1:0)
    p.v(x,-.02*cos(s*PI)+.013*sin(f*9+s*4),j===6&&i<2?0:-t*[.272,.255,.341][i]+hem,s,f,70,tint(0xffefea,[.65,.77,1.03,.919,1.086,.97,.778][l]))
   })
   // A second narrow, torn length of the same scarf. Both ends use
   // the moving joint's local frame at each seam, even in a full spin.
   p.bone=16+i
   p.grid(5,6,(s,t,l,j)=>{
    const f=(i+t)/3
    const w=.046*(1-.21*f+.18*sin(7*f))
    const hem=i===2?t**6*.045*(sin(s*8)+.83*sin(s*17)):0
    const x=(s-.5)*w*2+.043+f*.099+.063*sin(4.7*f)
    p.bone=16+i+(j===6&&i<2?1:0)
    p.v(x,-.041-.046*f+.016*cos(s*PI+f*5.4)+.026*sin(9.2*f),j===6&&i<2?0:-t*[.272,.255,.187][i]+hem,s,f,70,tint(0xffc8af,[.65,1.1,.79,.73,.92,.96][l]))
   })
  }
 }
 if(g){
  p.bone=1
  lapels(p,k)
 }
 if(m){
  p.wind=-1
  p.bone=24
  skin(p,[[ -.161,.20,.156,0,687,276,105,692,842,108],[-.142,.236,.182,0,665,281,109,673,843,108],[-.057,.205,.151,0,603,280,114,602,841,107],[.071,.147,.122,0,520,285,80,517,839,86]],{n:28,warp:([x,y,z],s,b,j)=>[x*(1+.064*sin(Math.atan2(s,b)*16)),y+.018*sin(s*10),z*(1+.064*sin(Math.atan2(s,b)*16))]})
  p.bone=1;p.wind=-2
  capelet(p)
  almanac(p)
  p.bone=0
  for(let f=0;f<=1;f++){
   p.sphere(.103+f*.044,.052-f*.021,.084,.031,.036,.032,f?0x246fae:0xd11832,20)
   p.cyl(.103+f*.044,.092-f*.021,.084,.019,.023,gold,20,10)
  }
 }
}
function legs(p,k,f){
 const a=k===0,b=k===1,g=k===2,m=k===3
 const leg=f<0?10:13
 p.wind=k===1?-1:-4
 p.bone=leg
 const flip=-f
 const tx= [265,284,275,278][k],bx=[845,822,845,842][k]
 const rad=m?.76:g?.79:b?1.12:1
 const rows=[
 [-.474,.069,.073,.011,930,92,49],[-.432,.098,.092,.005,898,92,48],[-.398,.106,.089,.001,867,92,51],
 [-.36,.089,.081,0,831,89,48],[-.294,.106,.098,-.004,790,83,45],[-.211,.103,.106,-.006,738,77,42],
 [-.086,.108,.106,-.001,659,60,35],[.004,.099,.097,0,603,55,33],[.05,.077,.065,.002,574,55,32]
 ].map(([y,r,d,z,ty,s,c])=>{
  if(m){c*=.78;ty=clamp(ty,733,962);s=75+(-y)*47}
  if(b){s+=5;ty+=5}
  if(g){c*=.87;ty-=26;s+=12}
  let ry=m?mix(.69,.96,clamp((y+.432)*2.86)):rad
  return [y,r*ry,d*ry,z,ty,tx+s*f,c,ty,g?tx+s*f:bx-s*f,c]
 })
 skin(p,rows,{n:12,flip})
 p.bone=leg+1
 const cut=m?-.21:g?-.24:b?-.16:-.18
 let x=tx+f*[88,93,108,94][k],x2=bx-f*[91,86,105,93][k]
 const tib=[
 [-.475,.042,.042,0,1301,24],[-.433,.049,.057,0,1260,27],[-.39,.054,.055,-.002,1227,25],
 [-.367,.061,.069,-.003,1200,27],[-.346,.05,.058,-.005,1175,25],[-.277,.062,.075,-.014,1127,31],
 [cut-.022,.075,.083,-.009,1081,32],[cut-.011,.082,.085,-.007,1060,31],[cut,.081,.085,-.007,1051,34],
 [cut+.012,.062,.067,-.006,1039,32],[cut+.034,.092,.089,-.016,1019,37],[cut*.52,.102,.092,-.015,975,43],
 [-.04,.086,.08,.004,950,42],[.01,.082,.085,.003,915,42],[.041,.054,.052,0,896,37]
 ].map(([y,r,d,z,ty,size],i)=>{
  if(b)ty-=i<9?30:21
  if(g)ty+=i>5?28:0
  if(i>8){size*=m?.7:g?.78:1;r*=rad;d*=rad}
  if(m&&i<9){r*=.94;size*=.87}
  return [y,r,d,z,ty,x,size,ty,x2,size]
 })
 skin(p,tib,{flip,n:12})
 p.wind=0
 // Sculpted boots, toe caps and welt
 p.bone=leg+2
 p.rings(0,0,0,[[-.117,0,0,.004*f,.061],[-.116,.078,.148,.006*f,.06],[-.091,.079,.151,.006*f,.062],[-.084,.077,.15,.006*f,.061]],0x2a1e26,23,18)
 skin(p,[[-.087,.077,.149,.06,1368,x+f*14,30,1367,x2,25],[-.038,.076,.132,.05,1340,x+f*14,31,1336,x2,27],[.005,.058,.087,.02,1309,x+f*5,24,1311,x2,23],[.044,.047,.055,-.004,1286,x,23,1285,x2,20]],{flip,n:12,shape:.8})
 if(a||b||g){
  p.rings(0,0,.128,[[-.089,.074,.09],[-.043,.069,.084],[-.026,.05,.064],[-.018,0,0]],b?brass:g?0x423035:0x47404a,20,16)
  p.sphere(.05*f,-.016,.034,.02,.02,.026,gold,20,9,6)
 }
}
function arms(p,k,f){
 const a=k===0,b=k===1,g=k===2,m=k===3
 const arm=f<0?4:7
 const x=[268,290,280,281][k],u=[846,823,845,842][k],flip=-f
 const off=b?35:m?64:g?-11:0
 const skinC=skinColor[k]
 p.bone=arm
 const scale=a?1:b?.93:g?1.17:.86
 const upper=[
 [-.334,.04,.041,463,166,19],[-.29,.051,.05,432,158,22],[-.236,.056,.061,401,148,24],[-.167,.065,.067,364,135,27],[-.117,.057,.06,330,133,24],[-.063,.075,.077,302,133,25],[0,.072,.074,272,128,20],[.039,.058,.06,261,128,16],[.054,.041,.044,260,127,14],[.063,.018,.021,259,126,11],[.066,0,0,259,126,7]
 ].map(([y,r,d,ty,s,c],i)=>{
  if(b){
   // Shoulder and the two triceps drawings meet at different heights.
   const [fy,right,by,left,width]=[
    [459,161,465,155,13],[443,155,442,147,18],[411,147,415,139,21],
    [375,136,379,128,19],[349,128,349,117,18],[332,118,330,113,21],
    [318,108,319,102,19],[308,106,311,97,15],[302,105,304,95,11],
    [300,103,301,92,9],[299,101,301,92,7]
   ][i]
   return [y,r*scale,d*scale,0,fy,x+f*right,width,by,u-f*left,width]
  }
  if(m&&i<4)c*=.68
  if(g&&i<3){r*=1.11;d*=1.15}
  return [y,r*scale,d*scale,0,ty+off,x+f*s,c,ty+off,u-f*s,c]
 })
 skin(p,upper,{n:18,flip})
 if(a&&f===1)shoulder(p)
 p.bone=arm+1
 const lower=[[-.3,.04,617,212,18],[-.268,.047,598,214,19],[-.213,.052,565,211,21],[-.195,.058,551,205,22],[-.173,.044,536,205,20],[-.149,.047,513,198,17],[-.083,.062,476,192,23],[-.037,.06,454,182,24],[.002,.05,437,171,19],[.041,.026,431,163,13]].map(([y,r,ty,s,c],i)=>{
  if(b&&i<5){r*=1.22;s+=4}
  if(m){s+=5;c*=.57;ty+=18;r*=i<4?.68:1.85}
  if(g){s+=12;ty-=24}
  return [y,r,r*1.04,0,ty,x+f*s,c,ty,u-f*s,c]
 })
 skin(p,lower,{n:16,flip})
 if(!b)return
 p.bone=arm+2
 const S=b?1.22:m?.83:1
 p.matrix(0,0,0,0,0,0,S,()=>{
  skin(p,[[-.119,.018,.023,-.003,679,x+f*208,14,674,u-f*215,15],[-.103,.047,.058,0,664,x+f*214,24,659,u-f*215,26],[-.055,.055,.061,0,639,x+f*218,26,634,u-f*218,28],[-.017,.045,.046,0,617,x+f*217,21,610,u-f*216,20],[.021,.04,.037,0,589,x+f*214,18,590,u-f*215,16]].map(row=>{let ofs=m?30:g?-35:0;row[4]+=ofs;row[7]+=ofs;return row}),{n:10,flip})
  p.sphere(-.031*f,-.04,.042,.018,.039,.022,a?skinC:leather,23,8,6)
  for(let i=0;i<4;i++)p.sphere(-.021*f,-.088,.036-i*.022,.028,.023,.013,a?skinC:0x4a3032,23,8,5)
 })
}

export function weapon(p,k,tier=0,job=0){
 if(k===0&&window.localLibrary?.blade)return cleaver(p,tier,job)
 if(k===4)return hammer(p,tier,job)
 const gem=tier===4&&job?(job===1?[0x69d2ff,0x4db3e9,0x9cddff,0x80caff]:[0xff5665,0xff772a,0xff9053,0xaa59f3])[k]:[0xc06c36,0x62e4ff,0xc675ff,0xff5285,0xffc13a][tier]||0xee8666
 const band=tier===0?0x977149:tier===1?0xb7d7fa:tier===2?0xb8926a:0xf6ba5d
 const steel=tier===4&&job?(job===1?0x89c1de:k===3?0x9c6bd5:0xe87a4a):[0x93a4ae,0x7fc7fa,0x645586,0xc34a6a,0xf9bd77][tier]
 const fire=tier>=2?21:20
 p.wind=1
 p.bone=21
 if(k===0){
  // Grip along Z, edge facing down. Asymmetric cleaver spine.
  hilt(p)
  p.sphere(0,0,-.195,.041,.043,.058,band,20)
  p.sphere(0,0,-.233,.029,.028,.031,gem,fire)
  if(!tier){
   for(let sign of [-1,1]){
    // Quillons flare back toward the grip, feather by feather.
    const flame=sign<0?.229:.183
    p.tube([[0,0,.139,.043],[0,sign*.064,.133,.038],[0,sign*.116,.127,.03],[0,sign*flame*.805,.066,.017],[0,sign*flame,.042,.001]],0xb86d23,20,13)
    for(let s of [-1,1]){
     for(let i=0;i<4;i++){
      const x=(.027-i*.003)*s,y=.061+i*.034
      p.tube([[x,y*sign,.137-i*.009,.006],[x*1.13,(y+.019)*sign,.126-i*.014,.012],[x*.87,(y+.04)*sign,.103-i*.017,.009],[x*.39,(y+.061)*sign,.108-i*.021,.0004]],i%2?0xb46925:0xe5983a,20,9)
     }
     p.tube([[s*.034,0,.113,.009],[s*.03,sign*.067,.1,.006],[s*.027,sign*.119,.091,.005],[s*.012,sign*.179,.054,.004],[0,sign*flame,.042,0]],0xffdb73,20,8)
    }
   }
   p.rod([-.052,0,.157],[.052,0,.157],.057,0xd3903b,20,24)
   p.rod([-.057,0,.157],[.057,0,.157],.044,0x653725,20,24)
  }else p.tube([[0,-.184,.226,.002],[0,-.111,.159,.036],[0,-.064,.142,.031],[0,.065,.141,.044],[0,.105,.115,.031],[0,.157,.08,.002]],band,20,10)
  p.box(0,0,.166,.088,.1,.125,0x443648,20)
  let len=1.26+tier*.053
  const r=.095+tier*.0059
  for(let f of [-1,1]){
   const line=tier===0?[[.19,r,-r],[.25,r*1.08,-r*1.18],[.29,r*.85,-r*.93],[.621,r*.89,-r*.98],[.644,r*.89,-r*.58],[.676,r*.9,-r],[.941,r*.96,-r*1.08],[.963,r*.98,-r*.78],[.976,r,-r*1.08],[len*.89,r*1.19,-r*.84],[len,r*1.45,r*1.45]]:
    tier===1?[[.19,r,-r],[.241,1.29*r,-1.18*r],[.331,r,-r],[len*.74,r*.92,-r*.98],[len*.88,.816*r,-.837*r],[len,.14*r,.14*r]]:
    tier===3?[[.19,r,-r],[.34,1.281*r,-1.372*r],[.468,r,-r],[.6,r*1.58,-r],[.59,r*.88,-r],[len*.705,r*1.021,-r*1.24],[len*.862,r*1.45,-r],[len,r*2.192,r*2.192]]:
    tier===4?[[.19,r,-r],[.25,r*1.19,-r*1.18],[.324,r*1.284,-r*1.33],[.47,r*.96,-r*.94],[len*.76,r*1.089,-r*1.17],[len*.873,1.21*r,-1.19*r],[len,.39*r,.39*r]]:
    [[.19,r,-r],[.25,r*1.08,-r*1.18],[.29,r*.85,-r*.93],[len*.78,r*.97,-r*1.14],[len*.89,r*1.19,-r*.84],[len,r*1.45,r*1.45]]
   for(let i=0;i<line.length-1;i++){
    const q=(j,l)=>{const [z,h,b]=line[j];return [l[0]*f*(j===line.length-1?.02:1),mix(b,h,l[1]),z]}
    const stripe=[[0,0],[.019,.21],[.026,.51],[.024,.77],[.013,.84],[0,1]]
    const cols=tier?[0xf5faff,steel,tint(steel,.59),gem,0x584758]:[0xfff7db,0x86909d,0x3d4054,0xe7b265,0x322631]
    for(let j=0;j<5;j++)p.face(q(i,stripe[j]),q(i+1,stripe[j]),q(i+1,stripe[j+1]),q(i,stripe[j+1]),cols[j],j===3?fire:20)
   }
   p.tube([[f*.044,-.041,.151,.022],[f*.042,.014,.21,.023],[f*.032,.026,.367,.002]],band,20,8)
   p.sphere(f*(tier?.045:.056),0,.162,.017,.034,.037,tier?gem:0xf9c054,fire)
   if(!tier){
    const x=f*.027
    for(let j=0;j<3;j++){
     const z=.369+j*.045
     p.tube([[x,.041,z,.001],[x,.016,z+.027,.0056],[x,-.026,z+.011,.0004]],j===0?0xffde92:0xae7439,20,6)
    }
    p.tube([[x,.012,.508,.003],[x,.024,.544,.009],[x,.017,.857,.0004]],0x241b2c,20,6)
   }
   if(tier>1){
    for(let j=0;j<3;j++)p.tube([[.03*f,.06,.32+j*.083,.01],[.033*f,.015,.344+j*.083,.008],[.028*f,-.021,.315+j*.083,.002]],gem,21,6)
    if(f<0)p.tube([[0,.062,.193,.037],[0,.112,.311,.027],[0,.114,.477,.001]],band,20)
    if(tier===2){
      p.tube([[0,.063*f,.153,.027],[0,.137*f,.127,.031],[0,.208*f,.083,.018],[0,.277*f,.101,0]],steel,20,8)
      for(let j=0;j<5;j++){
       const z=.493+j*.119,y=.042*sin(j*3.9)
       p.rod([.027*f,y,z],[.031*f,.042*sin((j+1)*3.9),z+.119],.0066,gem,21,5,.0033)
      }
    }else if(tier===3){
      p.tube([[0,.06*f,.192,.034],[0,.122*f,.206,.041],[0,.196*f,.337,.028],[0,.209*f,.444,0]],0x732737,20)
      p.tube([[0,.07*f,.166,.025],[0,.112*f,.262,.018],[0,.151*f,.38,0]],gem,21)
    }else if(tier===4){
      for(let j=0;j<4;j++){
       const s=.095+j*.031
       lock(p,[[0,f*s,.177,.021],[0,f*(s+.059),.25,.04],[0,f*(s+.097),.364-.047*j,.029],[0,f*(s+.138),.482-.076*j,0]],0xd2781f,0xffdf88,9,[1,0,0])
       p.tube([[.024*f,.017,.402,.012],[.028*f,.059-.017*j,.521,.005],[.024*f,.044-.019*j,.892,0]],0xffe694,21)
      }
      p.sphere(f*.042,0,.271,.024,.052,.071,0x783625,20)
      p.sphere(f*.062,0,.268,.011,.036,.054,gem,21)
    }
   }else if(tier===1){
    p.tube([[.017*f,.084,.163,.019],[.013*f,.135,.196,.021],[.006*f,.168,.279,.015],[0,.19,.388,0]],0x3263af,20)
    p.tube([[0,.019,-.144,.021],[f*.035,.103,-.184,.025],[f*.049,.169,-.276,.019],[f*.084,.175,-.311,.014],[f*.109,.162,-.369,0]],0x236db9,22,8)
   }else{
    for(let j=0;j<3;j++)p.rod([f*.026,-.041,.526+j*.048],[f*.029,.025,.511+j*.05],.004,0x3d3c45,20,5,.002)
   }
  }
 }
 if(k===1){
  for(let f of [-1,1]){
   p.bone=f<0?6:9
   if(tier===0){
    fightingGlove(p,f)
    continue
   }
   p.rings(0,0,0,[[-.075,.082,.087],[-.064,.089,.096],[-.031,.085,.09],[.016,.089,.093],[.033,.09,.093],[.043,.071,.068]],band,20)
   p.rings(0,0,0,[[-.053,.09,.097],[.01,.09,.098]],0x8e3231,23)
   p.sphere(.077*f,-.025,0,.026,.052,.057,brass,20)
   p.sphere(.096*f,-.025,0,.016,.038,.04,gem,fire)
   for(let j=0;j<4;j++)p.sphere(f*.032,-.122,.051-.034*j,.042,.033,.021,band,20,10,6)
   if(tier>=2)for(let j=0;j<3;j++)p.tube([[f*.07,-.087,.041-.039*j,.017],[f*.093,-.155,.047-.046*j,.012],[f*.067,-(tier===2?.272:.214),.04-.044*j,0]],gem,20)
   if(tier===4){
    p.matrix(f*.096,-.033,.008,0,f*HALF,0,1,()=>{
     for(let j=0;j<14;j++){
      let c=cos(j*TAU/14),s=sin(j*TAU/14)
      lock(p,[[c*.043,s*.046,.013,.024],[c*.071,s*.08,.034,.023],[c*.111,s*.115,.006,0]],0xa84b26,0xffbd44)
     }
     p.sphere(0,0,.032,.067,.065,.04,band,20)
     for(let s of [-1,1]){
      p.sphere(s*.029,.008,.068,.009,.006,.006,0xff6754,21,7,5)
      p.sphere(s*.016,-.017,.071,.022,.018,.013,edge,20,9,6)
      p.tube([[s*.029,-.029,.073,.007],[s*.024,-.057,.071,0]],cream,20)
     }
     p.sphere(0,-.006,.08,.012,.01,.009,coal,20)
    })
   }
   p.bone=f<0?5:8
   p.rings(0,0,0,[[-.261,.079],[-.223,.084],[-.189,.09],[-.143,.091],[-.125,.075]],steel,20,15)
   for(let j=0;j<3;j++)p.cyl(0,-.237+.044*j,0,.091,.011,j===1?gem:band,j===1?fire:20,14)
   if(tier===3||job===2)for(let j=0;j<3;j++){
    let y=-.227+j*.04
    p.tube([[f*.062,y,.005,.023],[f*.124,y+.043,0,.021],[f*.156,y+.117,-.015,0]],band,20,8)
   }
  }
 }
 if(k===2){
  for(let f of [-1,1]){
   p.bone=f<0?21:22
   const end=.358+.024*tier
   sixStar(p,f,end,steel,band,gem,fire)
   if(tier>1)p.tube([[0,.052,.15,.02],[0,.007,.24,.023],[0,.034,end+.13,.001]],steel,20)
   if(tier===1)p.box(0,.044,end*.71,.063,.056,.166,0x367dca,20)
   if(tier===2||tier===3){
    p.rod([0,.08,end-.23],[0,.08,end-.132],.054,steel,20,8,.067)
    for(let j=0;j<3;j++)p.rod([0,.08,end-.13+j*.032],[0,.08,end-.105+j*.032],.054,tier===2?0x3c2d58:0xab345b,20,8)
   }
   if(tier===4||job===2){
    p.rod([0,.083,.119],[0,.083,end-.01],.068,band,20,12,.074)
    for(let i=0;i<8;i++){
     let t=TAU*i/8
     p.rod([.061*cos(t),.083+.062*sin(t),.166],[.073*cos(t),.083+.073*sin(t),end-.051],.011,brass,20,7,.006)
    }
    for(let j=0;j<3;j++){
     p.tube([[.057*f,.115,.176+.035*j,.014],[.058*f,.17-j*.021,.14,.024],[.061*f,.19-j*.019,.049-.056*j,0]],gold,20,8)
    }
    p.sphere(.065*f,.062,.117,.021,.033,.034,gem,21)
    p.rod([0,.083,.145],[0,.083,.169],.077,steel,20,12)
    p.rod([0,.083,end-.107],[0,.083,end-.079],.079,gem,21,12)
    p.rod([0,.08,end-.042],[0,.08,end],.082,0xae5c2d,20,10)
    p.rod([0,.08,end],[0,.08,end+.003],.061,band,20,10)
    p.rod([0,.08,end+.003],[0,.08,end+.007],.045,coal,20,10)
   }
  }
 }
 if(k===3){
  p.rod([0,0,-.74],[0,0,tier?.787:.691],.023,0x863d2c,23,12,.031)
  for(let z of [-.715,-.58,.14,.18,.61,.66,.712])if(tier||z<.69)p.rod([0,0,z],[0,0,z+.029],.035,band,20,10)
  p.sphere(0,0,-.742,.032,.034,.068,band,20)
  if(!tier){
   wand(p)
  }else p.matrix(0,0,.917,0,HALF,0,1,()=>{
   p.hoop(0,0,0,.166,.026,band,20,24,4.53,.87)
   p.sphere(0,0,0,.097,.097,.097,gem,20,16,12)
   p.sphere(-.022,.034,.074,.032,.032,.026,0xfff3ff,21)
   for(let f of [-1,1]){
    p.tube([[.045,f*.152,0,.038],[.155,f*.114,0,.022],[.223,f*.102,0,0]],edge,20)
    p.tube([[-.21,0,0,.03],[-.146,.166*f,.013,.041],[-.074,.226*f,0,0]],steel,20)
   }
   for(let j=0;j<=tier;j++)p.sphere(-.2+j*.063,.078+j*.049,.04,.022,.024,.016,gem,21)
   if(tier===2||tier===3){
    for(let j=0;j<5;j++){
     const u=j*TAU/5+.09,v=(j+2)*TAU/5+.09
     p.rod([.237*cos(u),.237*sin(u),-.012],[.237*cos(v),.237*sin(v),-.012],.009,gem,21,6)
     p.sphere(.237*cos(u),.237*sin(u),-.012,.021,.02,.023,steel,20,9,6)
    }
   }
   if(tier===4){
    p.hoop(0,0,0,.218,.012,gem,21,32)
    for(let f of [-1,1])for(let j=0;j<5;j++){
     const s=.085+j*.039
     lock(p,[[-.118,.123*f,0,.021],[-.096+j*.036,.212*f,0,.033],[.039+j*.028,(.252+j*.013)*f,0,.023],[.17+.068*j,(.279+j*.028)*f,0,0]],0xcd6622,0xffcf65)
     p.sphere(-.187+s,.24*f,.026,.012,.011,.013,cream,21)
    }
    p.tube([[.1,0,0,.027],[.249,0,0,.051],[.376,0,0,0]],band,20,8)
   }
  })
 }
 p.wind=0
}
export function hero(k=0,tier=0,job=0,passenger=false){
 const id=[k,tier,job,passenger].join('-')
 if(defs.has(id))return defs.get(id)
 const p=new Pen(),pos=skeleton()
 if(k===0&&window.localLibrary?.blade){
  const joints=parents.slice()
  pos[26].set(0,.389,-.166)
  for(let j=27;j<=30;j++){pos[j].set(0,-.192,0);joints[j]=j-1}
  swordman(p,pos,joints,tier,job,passenger)
  const def={pos,joints,geo:p.toGeo(),skin:'profession0',ascetic:true,ink:.00305,scale:1.043,k,tier,job}
  defs.set(id,def)
  return def
 }
 if(k===4){
  p.mask=silhouette('cantor')
  keeper(p,pos,job,passenger)
  if(!passenger)hammer(p,tier,job,true)
  const joints=parents.slice()
  joints[23]=21;joints[24]=23
  pos[23].set(0,0,0)
  pos[24].set(0,-.119,clapper-.135)
  pos[26].set(0,.394,-.184)
  for(let i=27;i<=30;i++){pos[i].set(0,-.197,0);joints[i]=i-1}
  const def={pos,joints,geo:p.toGeo(),skin:skins[k],cantor:true,scale:1.133,k,tier}
  defs.set(id,def)
  return def
 }
 p.mask=silhouette(skins[k]);head(p,k);body(p,k)
 for(let f of [-1,1]){
  legs(p,k,f);arms(p,k,f);bracers(p,k,f);epaulet(p,k,f);hands(p,k,f,passenger)
 }
 if(!passenger)weapon(p,k,tier,job)
 if(job>0){
  const col=(job===1?[0x71deff,0x48fcec,0xa2e3ff,0x81daff]:[0xff5445,0xff9027,0xffbe44,0xde90ff])[k]
  const metal=job===1?0xc9deed:k===3?0xaa8be1:gold,shadow=job===1?0x32547c:k===3?0x2b1e50:0x652531
  for(let f of [-1,1]){
   p.bone=1
   if(job===1){
    for(let i=0;i<4;i++){
     let t=i*.034
     lock(p,[[f*.074,.354,-.086,.021],[f*(.137+t),.428-.77*t,-.122,.036],[f*(.17+1.07*t),.503-.91*t,-.173,.019],[f*(.223+1.35*t),.583-1.11*t,-.253,0]],0x4863a0,metal,8,[0,-.27,-1])
     p.tube([[f*.104,.39,-.128,.013],[f*(.14+t),.447-.73*t,-.162,.014],[f*(.201+1.31*t),.548-.89*t,-.231,0]],col,21,7)
    }
   }else{
    p.tube([[.088*f,.363,-.05,.032],[.105*f,.421,-.096,.061],[.119*f,.498,-.134,.051],[.17*f,.568,-.12,.012]],shadow,20,10)
    p.tube([[.127*f,.386,-.014,.009],[.144*f,.468,-.057,.021],[.163*f,.533,-.097,.014],[.191*f,.589,-.118,0]],metal,20,8)
    for(let j=0;j<3;j++){
     let y=.423-j*.046
     p.tube([[.104*f,y,-.103,.031],[.189*f,y+.022,-.141,.039],[.251*f,y+.067,-.175,.021],[.332*f,y+.131,-.183,0]],shadow,20,7)
     p.tube([[.136*f,y+.024,-.161,.011],[.214*f,y+.047,-.183,.012],[.297*f,y+.111,-.193,0]],col,21,7)
    }
   }
   if(k===0){
    p.bone=5
    p.rings(0,0,0,[[-.231,.064,.067],[-.184,.069,.074],[-.076,.076,.08],[-.052,.064,.067]],shadow,20,16)
    for(let j=0;j<3;j++){
     let y=-.181+j*.053
     p.tube([[.062*f,y,.0,.012],[.04*f,y-.029,.056,.014],[0,y-.037,.077,.011]],metal,20,7)
    }
   }else if(k===1){
    p.bone=2
    for(let j=0;j<3;j++){
     let t=j*.031
     lock(p,[[.071*f,.107,-.004,.009],[.102*f,.133+t,-.042,.027],[.13*f,.15+t,-.076,.019],[.167*f,.159+t*1.44,-.12,0]],shadow,metal)
    }
    p.sphere(.108*f,.114,-.011,.019,.027,.021,col,21)
   }else if(k===2){
    p.bone=0
    for(let j=0;j<4;j++){
     let x=f*(.08+.021*j),z=.101-.014*j
     p.cyl(x,.063,z,.014,.078,metal,20,9)
     p.sphere(x,.1,z,.014,.024,.013,col,21,7,5)
    }
   }else{
    p.bone=2
    p.hoop(0,.199,-.117,.159,.007,metal,20,27)
    for(let j=0;j<4;j++){
     let a=.17+j*.376
     const x=.163*f*sin(a),y=.199+.163*cos(a)
     p.tube([[x,y-.044,-.114,.001],[x,y,-.114,.016],[x,y+.049,-.114,0]],col,21,6)
    }
   }
  }
 }
 const joints=parents.slice()
 pos[26].set(0,.389,-.166)
 for(let j=27;j<=30;j++){pos[j].set(0,-.192,0);joints[j]=j-1}
 const def={pos,joints,geo:p.toGeo(),skin:skins[k],scale:[1,.947,1.055,.91][k],k,tier}
 defs.set(id,def)
 return def
}
export function stand(rig,t,ready=0){
 rig.reset()
 const k=rig.def.k,r=rig.rot,p=rig.pos,j=sin(t*2.89),s=sin(t*1.43),g=k===2,f=k===1
 if(rig.main?.uniforms.expression){
  const phase=(t+(k??0)*.541)%10.641
  const d=min(abs(phase-2.143),abs(phase-7.022),abs(phase-9.391))
  rig.main.uniforms.expression.value.set(clamp((.083-d)*22),0)
 }
 const bend=f?.205:g?.082:.13
 const d=ready
 const waist=(g?.47:f?.29:.38)+d*.21
 r[0].y=-waist
 r[1].set(.051+.021*j+d*.211,-.071+.04*s-.098*d,.023*s)
 r[2].set(-.016-.033*j-.115*d,waist*.86+.075+.052*s,.034)
 p[1].y+=.008*j
 p[0].y-=.032+.096*d+.004*(1-j)
 r[10].set(-.05+d*.08,-.34,-bend-d*.195)
 r[11].x=.205+.179*d
 r[12].x=-.155-d*.259
 r[13].set(-.341-d*.475,.38,bend+.164*d)
 r[14].x=.36+.42*d
 r[15].x=-.019+.045*d
 for(let f of [-1,1]){
  const spread=f*(.177+.158*d+(k===1?.022:0))
  plant(rig,f,spread,.117,f*(.12+.14*d),f<0?-.84:.017)
 }
 r[4].set(.128+.052*s,-.12,-.204-.19*d)
 r[5].x=-.32-.224*d
 r[7].set(.045+.024*s,.06,.235+.13*d)
 r[8].x=-.369-d*1.16
 r[9].z=-.056
 if(k===0){
  r[21].set(.699+.036*j-.124*d,.033+.12*d,-.311)
  r[5].z=-.05
  r[7].x-=.19*d
 }
 if(f){
  r[4].set(-.21-.17*d,-.09,-.227)
  r[5].set(-2.24-.15*d+.091*j,.19,.052)
  r[7].set(-.41-.19*d,-.26,.262)
  r[8].set(-1.74-.11*d+.09*j,-.16,-.056)
  r[3].set(.02*j,.08*s,.04*s)
 }
 if(g){
  r[4].z=-.139;r[7].z=.174
  r[8].x=-.18-.39*d
  r[21].set(1.13,.03,-.13);r[22].set(1.162,-.08,.094)
 }
 if(k===3){
  r[4].z=-.42;r[5].x=-.786
  r[21].set(-.906,-.63,.35);r[8].x=-1.14
 }
 if(k===4){
  rig.bellTime=t
  r[4].set(.157,-.45,-.394)
  r[5].set(-1.083+.097*s,.17,.071)
  r[21].set(-.845,.316,-.328)
  r[7].z=.489;r[8].x=-.704-.148*j
 }
 r[16].set(-.43+.065*j,.57+.16*s,.43)
 r[17].set(-.52+.12*s,.26,.3*j)
 r[18].set(.113+.25*j,-.31+s*.2,.2)
 for(let i of [19,20])r[i].x=.07+.055*sin(t*2.47+i)
 if(rig.mantle){rig.restClock=t;rig.folded=false}
}


// Secondary motion of the five garment links. The leading link responds to
// the torso, while the lower ends trail the pace, jump and a change of yaw.
export function folds(rig,t,a=null,dt=0){
 const r=rig.rot,k=rig.def.k,walk=a?.walk||0,air=clamp((a?.air||0)*.874)
 const speed=a?.dash?1.16:.438*walk+.317*air+(a?.run||0)*.385
 const yaw=rig.node.rotation.y+r[0].y+r[1].y
 let d=yaw-(rig.heading??yaw)
 rig.heading=yaw
 let acc=dt>0?clamp(Math.atan2(sin(d),cos(d))/dt,-14,14):0
 let spring=rig.sway??=Array.from({length:5},()=>({x:.16,y:0,v:0,w:0}))
 const rests=[.613,.485,.252,.073,.017]
 let prev=0,rot=0
 for(let j=0;j<5;j++){
  let n=spring[j],p=j*.25
  let tz=rests[j]+.125*(k===2||k===3?1:0)+speed*(.63+p*.469)+(.034+.046*p)*sin(t*2.9-p*3)+.071*walk*cos(a?.stride||0)
  let ty=.091*sin(t*2.37-p*2.9)-acc*(.014+.049*p)
  if(!a||dt<=0||!rig.mantleTick){n.x=tz;n.y=ty;n.v=n.w=0}
  else{
   const steps=Math.ceil(dt*128),f=dt/steps,omega=21-8*p
   for(let step=0;step<steps;step++){
    n.v+=((tz-n.x)*omega*omega-1.42*omega*n.v)*f
    n.w+=((ty-n.y)*omega*omega-1.27*omega*n.w)*f
    n.x+=n.v*f;n.y+=n.w*f
   }
  }
  const rx=clamp(n.x,-.138,1.51),ry=clamp(n.y,-.917,.917)
  r[26+j].set(rx-prev-(j?0:r[1].x*.711),ry-rot,.038*sin(t*2.3+p*2.19))
  prev=rx;rot=ry
 }
 if(a)rig.mantleTick=true
 rig.folded=true
}

// Foot placement solver in the actor frame. The ankle counter-rotates hip and knee.
const qi=new T.Quaternion(),qj=new T.Quaternion(),ej=new T.Euler()
export function plant(rig,f,x,y,z,footYaw=0,footPitch=0){
 const r=rig.rot,p=rig.pos,b=f<0?10:13
 const yaw=r[0].y,tw=footYaw-yaw
 x-=p[0].x;z-=p[0].z
 const dx=x*cos(yaw)-z*sin(yaw)-p[b].x,dz=x*sin(yaw)+z*cos(yaw)-p[b].z
 const xx=dx*cos(tw)-dz*sin(tw),zz=dx*sin(tw)+dz*cos(tw)
 const yy=p[0].y+p[b].y-y,L=-p[b+1].y,M=-p[b+2].y
 const k=Math.acos(clamp((xx*xx+yy*yy+zz*zz-L*L-M*M)/(2*L*M),-.96,.999))
 const Y=L+M*cos(k),Z=M*sin(k)
 const roll=Math.asin(clamp(xx/(Y||1),-.92,.92))
 const pitch=Math.atan2(-zz,yy)-Math.atan2(Z,Y*cos(roll))
 r[b].set(pitch,tw,roll);r[b+1].set(k,0,0)
 qi.setFromEuler(ej.set(pitch,tw,roll,'YXZ')).multiply(qj.setFromEuler(ej.set(k,0,0))).invert()
 qi.multiply(qj.setFromEuler(ej.set(footPitch,tw,0,'YXZ')))
 ej.setFromQuaternion(qi,'YXZ')
 r[b+2].set(ej.x,ej.y,ej.z)
}

const disc=new T.PlaneGeometry(1.64,1.04,5,4)
disc.rotateX(-HALF)
const shadowMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
 vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float d=length(v)*2.;
  gl_FragColor=vec4(.055,.024,.068,.67*(1.-smoothstep(.11,1.,d)));}`
})
export function groundShade(rig,scene){
 const m=new T.Mesh(disc,shadowMat)
 m.renderOrder=3
 scene.add(m)
 rig.shade=m
}
export function placeRig(rig,x,y,z,yaw,terrain,air=0){
 const obj=rig.node
 rig.field=terrain
 obj.position.set(x,y+air,z);obj.rotation.y=yaw
 if(!rig.shade)return
 const m=rig.shade
 m.position.set(x,y+.036,z)
 m.rotation.z=Math.atan(terrain(x+.28,z)-terrain(x-.28,z))/.56
 m.rotation.x=Math.atan(terrain(x,z-.28)-terrain(x,z+.28))/.56
 m.scale.setScalar(obj.scale.x*max(.47,1-air*.16))
 m.visible=obj.visible
}


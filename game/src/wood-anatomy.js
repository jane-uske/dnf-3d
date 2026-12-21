import {Pen} from './mesh.js'
import {cos,sin,PI,TAU,tint,tone} from './math.js'
import {dyes} from './wood-dyes.js'
export const brass=0xe5a74a,shadow=0x251721,ivory=0xffedbf,coal=0x211a29,strap=0x572d25,steel=0x66717c
export const sides=[-1,1]
// Preserve the original cel palette on a closed surface. Warm planes on the
// crown, cooler stippling near an occlusion, continuous circumference seam.
export class Fur extends Pen{
 constructor(k,pos,joints){
  super()
  this.k=k;this.pos=pos;this.joints=joints
  const dyes0=dyes[k.artCode],src=globalThis.localLibrary?.leaves?.['mob'+k.artCode]?.dyes||dyes0
  ;[this.hide,this.mane,this.trim]=src.map((c,i)=>tone(c,dyes0[i],.22))
  this.hide=tint(this.hide,k.form==='ox'?.919:k.form==='witch'?.986:.958)
  this.dark=tone(this.hide,0x23162d,.56);this.light=tone(this.hide,0xffecac,.32)
 }
 atBone(i,x,y,z,parent){
  this.bone=i
  if(x!=null)this.pos[i].set(x,y,z)
  if(parent!=null)this.joints[i]=parent
 }
 v(x,y,z,u,v,id,c=0xffffff,alpha){
  if(!id||id===23){
   // Thin hand-painted bands. The colour ramp belongs to the mesh and
   // stays in place as the actor rotates, independent of the view normal.
   const lobe=cos(TAU*u+.18*sin(v*6.2)),a=sin(PI*v)
   const k=.806+v*.197+.119*a+.052*lobe+.051*sin(TAU*3*u+v*4.8)
   const l=k>.966?k<1.055?.913:1.075:.713
   c=tint(c,k*.417+l*.583)
  }
  return super.v(x,y,z,u,v,id||123,c,alpha)
 }
 // y, half width, half depth, local Z, shade/light gain, local X.
 body(rows,c=this.hide,n=18,id=0,warp=null){
  this.rings(0,0,0,rows.map(([y,w,d=w,z=0,t=1,x=0])=>[y,w,d,x,z,tint(c,t)]),c,id,n,1,1,0,warp)
 }
 tuft(points,c=this.mane,gloss=.57,board=[1,0,0]){
  const tube=points.map(([x,y,z,w,d=w],j)=>[x,y,z,w,d,j===points.length-1?tint(c,.6):j===0?tint(c,.73):c])
  this.tube(tube,c,0,10,1,1,board)
  if(gloss){
   const mark=points.map(([x,y,z,w,d=w],j)=>[x-.116*w,y,z+(z<-.02?-1:1)*d*.93,w*(j===1?.21:.053),d*.148])
   this.tube(mark,tone(c,0xffce91,gloss*.46),0,6,1,1,board)
  }
 }
 band(y,w,h,c=brass,d=w,id=20){
  this.body([[y-h*.5,w*.948,d*.95,0,.76],[y-h*.37,w,d],[y+h*.33,w,d,0,1.03],[y+h*.5,w*.92,d*.92,0,1.28]],c,16,id)
 }
 orb(x,y,z,r,c,id=0){this.sphere(x,y,z,r,r,r,c,id,10,6)}
}
export function taper(p,points,c=p.hide,n=12){
 p.tube(points.map(([x,y,z,r,g=1])=>[x,y,z,r,r,tint(c,g)]),c,0,n)
}
export function lid(p,s,x,y,z,w,h,d,angle,col,iris,magic=false){
 p.matrix(x*s,y,z,0,s*.35,s*angle,1,()=>{
  p.sphere(0,0,0,w*1.21,h*1.37,d,shadow)
  p.sphere(0,0,d*.31,w,h,d,col,magic?21:0)
  p.sphere(-s*w*.187,.001,d*1.2,h*.53,h*.95,d*.4,iris,magic?21:0)
  p.sphere(-s*w*.21,.001,d*1.512,h*.222,h*.827,d*.24,coal)
  if(!magic)p.orb(-s*w*.299,h*.31,d*1.707,h*.147,0xfff8d7,21)
 })
}
export function claws(p,f,r,c,sz=1,grip=false,evil=false){
 p.matrix(0,0,0,0,0,0,sz,()=>{
  p.sphere(0,-.053,0,r*.9,.085,r*1.15,c)
  for(let i=0;i<4;i++){
   let z=(i-1.45)*r*.474,x=-f*(r*.374+.019*sin(i*.88)),len=(i===0||i===3?.091:.111)*(evil?1.51:1)
   const tip=x+f*(grip?r*1.16:.036),dy=-.081-len
   taper(p,[[x,-.057,z,r*.404],[x-f*.008,-.116,z*1.16,r*.371],[tip,dy,z*(grip?1.086:1.47),r*.287,.77]],c,7)
   if(!grip)p.tube([[tip,dy+.018,z*1.47,.019],[tip+f*.021,dy-.02,z*1.52,.013],[tip+f*.048,dy-.041,z*1.623,0]],evil?0x170f23:ivory,0,7)
   if(evil&&!grip)p.rod([tip+f*.014,dy-.013,z*1.48],[tip+f*.044,dy-.04,z*1.59],.008,0xdcd7ed,0,6,0)
  }
  taper(p,[[r*.16*f,-.027,r*.57,r*.47],[r*.87*f,-.081,r*.96,r*.377],[r*.57*f,-.129,r*.74,r*.285,.83]],c,8)
 })
}
export function ribcage(p,w,h,d,c=p.hide,hard=false){
 for(const s of sides){
  p.matrix(s*w*.471,h,d*.674,0,s*.31,s*.09,1,()=>{
   p.sphere(0,0,0,w*.517,w*.375,d*.444,tint(c,1.045),0,16,10)
   p.tube([[-s*w*.443,w*.183,0,.009],[-s*w*.07,w*.205,d*.377,.015],[s*w*.376,w*.355,.0,.002]],tone(c,ivory,.18))
  })
  for(let i=0;i<3;i++){
   const w0=w*(.293-.033*i),y=h-(.53+.352*i)*w,z=d*(.762-i*.067)
   p.sphere(s*w0*.885,y,z,w0,w*.201,d*.253,tint(c,1.037-i*.072),0,12,7)
   if(hard)p.tube([[s*w*.28,y+.071,z+.021,.005],[s*w*.48,y+.115,z-.074,.023],[s*w*.57,y+.113,z-.125,0]],p.dark)
  }
 }
}
export function browEar(p,f,x,y,z,len,c=p.hide){
 const s=len
 p.tube([[x*f,y,z,.044*s,.062*s],[(x+.062*s)*f,y+.01*s,z-.028*s,.031*s,.071*s],[(x+.208*s)*f,y+.071*s,z-.129*s,.006*s,.014*s],[(x+.252*s)*f,y+.096*s,z-.149*s,0]],c,0,11,1,1,[0,0,1])
 p.tube([[(x-.005*s)*f,y,z+.045*s,.007*s,.023*s],[(x+.049*s)*f,y+.005*s,z+.008*s,.01*s,.043*s],[(x+.177*s)*f,y+.062*s,z-.102*s,0]],tone(c,0x56212e,.69),0,7,1,1,[0,0,1])
}

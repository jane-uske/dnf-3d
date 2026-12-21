import {PI,TAU,sin,cos,abs,tint,smooth} from './math.js'
import {hide,bronze,silver,white,steel,ivory,brass,ink,iron,both,stud,fabric,stitch,brim,buckler,envelope} from './antique.js'

const seam=0xa35633,gilt=0xffedbe
const curve=(a,k)=>Math.sign(a)*abs(a)**k
const bagShape=([x,y,z],a)=>[x*(abs(sin(a))+.0001)**(-.652),y,z*(abs(cos(a))+.0001)**(-.619)]
function handle(p){
 const belt=(u,t,d)=>{
  const a=PI*t
  return [-.367*cos(a),.92+.316*sin(a)+sin(a)*d,-.058+.084*(u-.5)-.044*sin(a)]
 }
 fabric(p,3,30,belt,white,hide,.019,1,.563)
 for(let f of both){
  p.tube(Array.from({length:29},(_,i)=>[...belt(f<0?.02:.98,i/28,0),.009]),f>0?seam:ink,23,5)
  brim(p,.358*f,.973,-.036,.132,.164,.023,.015,gilt,bronze)
 }
}
function strap(p,f){
 const belt=(u,t,d)=>{
  const l=1.23*t
  return [f*(.667+.27*sin(l*3.924)+.45*t+d),.736*(1-t)**2+.03+.064*sin(PI*t),-.034-.228*sin(PI*t*1.356)+.114*(u-.5)]
 }
 fabric(p,3,23,belt,white,hide,.014,1,.732)
 p.tube(Array.from({length:23},(_,i)=>[...belt(1,i/22,0),.008]),seam,23,5)
 stitch(p,u=>belt(.86,u,.018),18,.003)
 p.matrix(.691*f,.72,-.039,0,PI*.5*f,0,1,()=>{
  brim(p,0,0,0,.233,.206,.041,.024,gilt,bronze)
  p.box(0,.008,.011,.144,.402,.033,white,hide)
  for(let i of both)stud(p,0,.118*i,.029,.039,gilt,bronze)
 })
}
export function postbag(p){
 // Body of the case. Rounded gussets enclose a dark suede liner with three
 // layers of correspondence just visible below the flap.
 const rows=[[-.02,.47,.187],[.01,.591,.24],[.094,.656,.292],[.326,.649,.286],[.674,.61,.256],[.817,.627,.223],[.884,.574,.211],[.928,.466,.149],[.929,0]]
 p.rings(0,0,-.102,rows,white,hide,36,3.21,1,0,bagShape)
 p.rings(0,0,.076,[[.016,.492,.124],[.041,.601,.207],[.161,.609,.227],[.393,.562,.225],[.402,.527,.194],[.203,.489,.189],[.186,0]],0xe9d7cb,hide,34,2.84,.647,0,bagShape)
 for(let f of both){
  const theta=TAU*(f>0?.25:.75)
  for(let i=0;i<2;i++){
   const edge=[]
   for(let j=0;j<13;j++){
    const a=theta-1.289+2.578*j/12
    edge.push([.651*curve(sin(a),.348),i?.715:.085,-.101+.298*curve(cos(a),.381),.012])
   }
   p.tube(edge,seam,23,6)
  }
  strap(p,f)
 }
 handle(p)
 envelope(p,-.046,.511,.22,-.338,.013,.081,1.14,0)
 envelope(p,.031,.424,.329,-.299,.012,-.142,.978,1)
 const flap=(u,t,d)=>{
  const f=u*2-1,q=abs(f),roll=smooth(.619,1,t)
  const tw=.084*sin(f*2.141)+.032*sin(f*4.111+.82)
  const warp=.011*sin(t*3.14+f*6.27)
  const x=f*(.655+.048*sin(PI*t)-.089*roll)
  const y=.584+.412*t+.098*roll-.266*roll**2+.118*q**2*(1-t)+tw*(1-t)
  const z=.361-.038*t-.076*q**3-.619*roll+warp
  return [x,y+d*roll+.015*sin(PI*t),z+d*(1-roll)]
 }
 fabric(p,28,18,flap,(u,t)=>tint(white,.97+.052*sin(PI*u+5*t)),hide,.025,1,1)
 for(let s of [0,1]){
  const curve=Array.from({length:31},(_,i)=>[...flap(s,i/30,.012),.018])
  p.tube(curve,seam,23,7)
  stitch(p,q=>flap(s?.977:.023,q,.029),26,.0036)
 }
 p.tube(Array.from({length:38},(_,i)=>[...flap(i/37,0,.007),.014]),seam,23,6)
 stitch(p,u=>flap(u,.052,.028),34,.0042)
 for(let f of both){
  p.matrix(.466*f,.478,.347,-.064,.08*f,-.096*f,1,()=>{
   p.box(0,0,0,.102,.517,.036,white,hide)
   p.sphere(0,-.249,0,.051,.062,.02,white,hide,10,6)
   brim(p,0,.034,.031,.161,.141,.024,.016,white,bronze)
   p.rod([0,.088,.038],[0,-.026,.054],.012,white,bronze,8)
   for(let i=0;i<3;i++)stud(p,0,-.081-i*.048,.021,.012,ink,0)
   for(let i of both)stud(p,0,i*.208,.021,.028,gilt,bronze)
  })
  // Narrow leather reinforcements continue over the back.
  p.at(f*.436,.415,-.391,PI,()=>{
   p.box(0,0,0,.153,.663,.019,0xe8b59d,hide)
   stitch(p,t=>[-.058,t*.61-.304,.014],13,.0036)
   stitch(p,t=>[.058,t*.61-.304,.014],13,.0036)
   for(let i of both)stud(p,0,i*.269,.014,.022,white,bronze)
  })
 }
 p.sphere(0,.681,.376,.142,.136,.029,iron,silver,21,10)
 buckler(p,0,.679,.423,1.037,steel,true)
 p.at(.1,0,.46,.081,()=>{
  envelope(p,-.242,.103,.186,-1.316,-.164,.048,1.047,0,true)
  envelope(p,.331,.148,.289,-1.268,.137,-.117,.953,1)
 })
 p.tube([[-.057,.623,.414,.021],[-.032,.539,.429,.022],[.055,.512,.442,.018],[.091,.514,.431,.011]],brass,20,6)
 p.rod([.085,.523,.433],[.121,.495,.44],.02,ivory,bronze,8)
}


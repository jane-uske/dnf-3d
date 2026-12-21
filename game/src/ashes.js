import {PI,TAU,sin,cos,rng,mix,tint} from './math.js'
import {bronze,brass,both,ink,coal,carving,torusY,stud,wax,words,string,arc,fabric} from './antique.js'

const snow=0xe8fcff,soot=0x625053,ash=0x8e7476,rust=0x994c31
function charred(p){
 const edge=[.14,.18,.131,.189,.238,.241,.163,.154,.13,.162,.12,.06,.012,.092,.151,.207,.142,.131,.041,.019,.066,.103,.103,.052,.091,.142,.176]
 const torn=u=>mix(edge[Math.floor(u*25.999)],edge[Math.floor(u*25.999)+1],u*25.999%1)
 const corners=(u,v,d=0)=>{
  const q=(v-.5)
  return [u*.823-.413,q*.539+torn(u)*(1-v),.123*(q*q+u*u)+.017*sin(9*u+.73)-.067*u+.027*cos(11*u)*q+d]
 }
 const shade=(u,v)=>v<.03?coal:v<.106?0x6d362a:v<.235?0xc47f56:v<.33?0xdda476:0xf5daa4
 fabric(p,26,17,corners,shade,3,.011)
 p.tube(arc(0,1,26,u=>[...corners(u,0,.009),.011]),coal,23,6)
 for(let f of both)p.tube(arc(0,1,20,v=>[...corners(.5+v*.492*f,.375+.619*v,.018),.0055]),0x8d5136,23,5)
 wax(p,.016,.009,.023,.091)
 words(p,4,.191,.156,.096,.254,.117,-.117)
 // A single hair embedded in the soft wax.
 string(p,[[-.24,.109,.051],[-.151,.101,.058],[-.04,.047,.043],[.021,.027,.069],[.078,.019,.06],[.129,-.061,.028],[.126,-.114,.046],[.183,-.195,.086]],.0028,0x3a2428,0)
}
function acanthus(p){
 for(let f of both){
  p.tube([[0,-.164,.016,.022],[f*.014,-.049,.018,.019],[f*.059,.043,.021,.023],[f*.126,.068,.026,.021],[f*.164,.022,.031,.019],[f*.137,-.016,.038,.016],[f*.108,-.009,.041,.003]],brass,20,7)
  p.matrix(.033*f,.081,0,0,0,-.41*f,1,()=>carving(p,[[0,-.122],[.081,0],[0,.114],[-.044,.012]],.027,0xedc7a8,bronze))
 }
}
export function brazier(p){
 const r=rng(64589)
 const profile=[[.351,0,0,0,0,ink],[.389,.231],[.451,.362],[.529,.551],[.669,.68],[.774,.72],[.829,.691],[.849,.636],[.792,.609],[.579,.469,undefined,0,0,ink],[.49,.279],[.437,0]]
 p.rings(0,0,0,profile,0x765551,20,47,3.18,.8)
 for(let y of [.42,.529,.705,.827]){
  const radius=y===.42?.283:y===.529?.541:.706
  torusY(p,0,y,0,radius,.023,y===.705?0x492f38:brass,20,42)
 }
 for(let j=0;j<8;j++){
  const a=j*TAU/8
  p.at(.681*sin(a),.661,.681*cos(a),a,()=>{
   if(j%2===0){
    p.matrix(0,-.028,-.02,-.51,0,0,.987,()=>acanthus(p))
    p.tube([[0,-.017,.011,.051],[0,-.215,-.126,.076],[0,-.381,-.208,.059],[0,-.552,-.169,.041],[0,-.67,-.068,.038],[0,-.632,.014,.047],[0,-.57,.006,.027],[0,-.578,-.022,0]],0x61424a,20,11)
    p.sphere(0,-.678,-.068,.083,.032,.081,soot,20,12,6)
   }else{
    for(let i of both)stud(p,i*.116,.066,.029,.027,rust,20)
    stud(p,0,.062,.04,.073,0xb88050,20)
    p.hoop(0,-.073,.069,.14,.021,0x765050,20,22)
   }
  })
 }
 p.rings(0,0,0,[[.787,.604],[.815,.571],[.812,.442],[.776,0]],soot,22,36,2,1,0,([x,y,z],a)=>[x,y+.012*sin(a*7),z])
 for(let i=0;i<53;i++){
  const a=i*TAU/53,rad=r(.322,.581)
  p.matrix(sin(a)*rad,.809,cos(a)*rad,r(-.41,.41),a+.341,r(-.42,.42),1,()=>{
   const s=r(.114,.231),c=i%3?tint(ash,r(.62,1.21)):ink
   p.grid(4,3,(u,v)=>{
    const h=.023*sin(4*u+1.3*i)+.021*cos(4*v+.735*i)
    p.v((u-.5)*s,h+.021+.027*(i%2),s*.794*(v-.5)+.018*sin(11*u),u,v,3,u<.06?soot:c)
   })
   if(i%4===1)p.box(.034,.049,.031,.107,.006,.049,i%3?0xc9b1a4:rust,3)
  })
 }
 // Snow collects in irregular scallops on the northern rim.
 for(let j=0;j<6;j++){
  const turn=j*TAU/6+.061
  const len=r(.475,1.1)
  p.tube(arc(turn,turn+len,17,(a,t)=>{
   let h=sin(t*PI)**.321*(.054+.013*sin(a*31))
   return [.673*sin(a),.859+.011*cos(5*a),.673*cos(a),h*.72,h*1.6]
  }),snow,0,8,1,1,[0,1,0])
 }
 p.matrix(-.023,.913,.036,-1.003,.259,-.124,1.015,()=>charred(p))
 for(let k=0;k<3;k++){
  const a=k*TAU/3+.023
  p.at(.436*sin(a),.868,.436*cos(a),a,()=>{
   p.matrix(0,0,0,-1.467,0,.33,1,()=>p.face([-.094,-.063,.048],[.112,-.036,.061],[.117,.039,.056],[-.063,.109,.036],k===0?0xe9c99c:0xbc9173,3))
  })
 }
}


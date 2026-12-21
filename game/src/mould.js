import {PI,TAU,HALF,sin,cos,tint,rng,mix} from './math.js'
import {bronze,iron,ink,cream,brass,coal,white,words,carving,stud,both,arc} from './antique.js'

const cool=0x8a7864,shade=0x664133
const curved=(a,y,r,d)=>[sin(a)*r,y,-cos(a)*r,d]
function band(p,y,r,d,c,from=-1.56,to=1.554){
 p.tube(arc(from,to,54,a=>curved(a,y,r,d)),c,bronze,7,1.67,3.62)
}
function casting(p){
 // Section runs along the inside, around the fillet and back along the
 // fired clay shell. Both fracture faces expose a strip of the core.
 const section=[
  [.025,.972],[.086,.967],[.119,.926],[.156,.894],[.189,.903],[.221,.893],[.26,.852],
  [.337,.838],[.42,.765],[.537,.719],[.613,.702],[.664,.702],[1.106,.702],[1.174,.697],
  [1.318,.627],[1.43,.515],[1.502,.302],[1.517,.092],
  [1.649,.097],[1.634,.284],[1.571,.494],[1.436,.688],[1.252,.793],[1.118,.817],[.883,.821],[.714,.844],
  [.517,.884],[.419,.947],[.307,1.016],[.178,1.079],[.081,1.121],[.021,1.114],[.025,.972]
 ]
 const r=rng(757411)
 const drift=section.map(([y],i)=>r(-.058,.059)+.053*sin(y*15)+.075*sin(y*3.83)+(i<18?.058:0))
 function surf(u,i){
  const [y,r]=section[i],a=mix(-1.772-drift[i],1.617+drift[i]*.992,u)
  return curved(a,y,r).slice(0,3)
 }
 for(let j=0;j<section.length-1;j++){
  const outside=j>=18,edge=j===17||j===31,base=outside?0xbb8c67:j===11?0xccaa77:white
  p.grid(58,1,(u,v,i,k)=>{
   p.v(...surf(u,j+k),u*3.34,section[j+k][0]*1.746,outside?22:bronze,edge?shade:tint(base,r(.906,1.07)))
  })
 }
 for(let e of [0,1]){
  for(let j=0;j<17;j++){
   const k=31-Math.round(j*13/17),l=31-Math.round((j+1)*13/17)
   p.face(surf(e,j),surf(e,j+1),surf(e,l),surf(e,k),r()>.418?0xa06d5c:0xb47d5e,22,.264,.27)
  }
 }
 for(let [h,R,t,c] of [[.078,.948,.022,shade],[.212,.879,.031,cream],[.31,.835,.029,brass],[.592,.689,.018,brass],[.639,.683,.014,cream],[1.107,.683,.017,cream],[1.161,.681,.022,brass],[1.28,.623,.019,cream],[1.162,.82,.041,white],[.79,.851,.034,white],[.173,1.071,.032,brass]])band(p,h,R,t,c)
 // Engraved plaques are concave on the inside, with the writing towards
 // the bell. The two children are grouped under a single little arch.
 for(let j=-1;j<=1;j++){
  p.at(0,0,0,-j*1.043,()=>{
   p.grid(19,3,(u,v)=>{
    const a=(u-.5)*.996
    p.v(...curved(a,.672+.407*v,.691).slice(0,3),u,v,bronze,0xfff6c6)
   })
   words(p,j===0?6:j<0?5:15,0,.877,-.678,.631,.431,0,white,-1/.678)
   for(let f of both){
    const a=f*.492
    p.rod(curved(a,.654,.679).slice(0,3),curved(a,1.094,.679).slice(0,3),.013,shade,bronze,7)
    for(let y of [.689,1.057]){
     p.at(0,0,0,-a*.936,()=>stud(p,0,y,-.668,.028,cream,bronze))
    }
   }
   for(let y of [.671,1.083])band(p,y,.677,.008,brass,-.49,.49)
   p.matrix(0,1.194,-.638,-.404,0,0,.502,()=>{
    carving(p,[[0,.18],[-.311,0],[0,-.097],[.311,0]],.042,white,bronze)
    stud(p,0,.008,.04,.063,0xa42322,20)
   })
  })
 }
 for(let j=-7;j<=7;j++)p.at(0,0,0,-j*.2018,()=>{
  p.matrix(0,.427,-.752,-.571,0,0,j%2?.91:.752,()=>{
   carving(p,[[0,.157],[-.07,0],[-.049,-.051],[0,-.106],[.049,-.051],[.07,0]],.031,j%2?white:0x9ea489,bronze)
   stud(p,0,.018,.032,.024,cream,bronze)
  })
  p.at(0,0,-.852,PI,()=>{
   p.hoop(0,.952,.003,.066,.009,cool,bronze,13)
   stud(p,0,.957,.003,.049,j%2?cream:brass,bronze)
   carving(p,[[0,.799],[-.071,.501],[.056,.411]],.071,brass,bronze)
  })
 })
 // Broken eye on the mould crown.
 p.hoop(.012,1.647,-.181,.149,.037,cool,bronze,25,PI*1.182,-.23)
 for(let i=0;i<7;i++){
  const a=(i+1)*.483
  p.rod([.246*cos(a),1.57,-.23*sin(a)],[.771*cos(a),1.301,-.771*sin(a)],.028,brass,bronze,7,.02)
 }
}
function knocker(p,c,cub){
 p.rings(0,0,0,[[-.243,0],[-.219,.033],[-.184,.05],[.21,.03],[.249,0]],c,bronze)
 p.at(0,0,-.075,0,()=>{
  p.rod([0,0,-.098],[0,0,.017],.27,shade,bronze,14,.267)
  p.hoop(0,0,0,.277,.028,c,bronze,32)
  for(let i=0;i<15;i++){
   const a=TAU*i/15
   stud(p,.26*cos(a),.26*sin(a),.031,.023,cream,bronze)
  }
 })
 if(!cub){
  p.sphere(0,.071,.073,.091,.094,.112,c,bronze)
  p.hoop(0,-.077,.13,.155,.032,c,bronze,30)
  for(let i=0;i<8;i++)p.matrix(0,0,.033,0,0,TAU*i/8,.72,()=>carving(p,[[0,.08],[-.071,.238],[0,.32],[.071,.239]],.036,white,bronze))
  return
 }
 for(let j=-5;j<=5;j++){
  const a=j*.464
  p.matrix(0,.019,.017,0,0,a,1,()=>{
   const s=j%2?1:.915
   carving(p,[[-.074,.09],[-.062,.186],[.019,.298*s],[.047,.223],[.087,.17],[.043,.123]],.106,j%2?cream:c,bronze)
   p.tube([[0,.124,.118,.011],[-.023,.189,.086,.008],[.015,.254,.071,.004]],shade,bronze,6)
  })
 }
 p.sphere(0,.008,.11,.163,.184,.104,c,bronze,14,7)
 for(let f of both){
  const x=f*.078
  p.sphere(f*.142,.142,.076,.068,.079,.061,c,bronze,13,9,([x,y,z])=>f<0&&x<-.002&&y>.025?[x*.756,.023,z*.87]:[x,y,z])
  p.hoop(f*.149,.142,.139,.039,.011,brass,bronze,16,f<0?TAU-1.647:TAU,2.863)
  p.sphere(x,.039,.191,.051,.032,.016,coal,0)
  p.sphere(x,.04,.197,.026,.018,.02,0xef994c,20)
  stud(p,x,.039,.217,.008,ink,0)
  p.tube([[f*.023,.043,.211,.018],[f*.067,.072,.221,.022],[f*.12,.093,.181,.019],[f*.183,.116,.143,.006]],white,bronze,8)
  p.sphere(f*.05,-.049,.192,.069,.054,.062,cream,bronze,13,9)
  for(let j=0;j<3;j++)stud(p,f*(.031+.021*j),-.056+(j%2)*.014,.252,.005,shade,0)
 }
 p.tube([[0,.146,.15,.054],[0,.042,.209,.033],[0,-.022,.236,.051]],white,bronze,8)
 carving(p,[[0,-.093],[-.044,-.128],[0,-.187],[.047,-.14]],.216,shade,bronze)
 p.sphere(0,-.022,.268,.049,.021,.027,ink,bronze,8,5)
 p.hoop(0,-.231,.219,.166,.027,c,bronze,28)
 for(let a of [-.686,0,.686]){
  p.matrix(0,-.231,.219,0,0,a,1,()=>p.rod([-.027,-.166,0],[.027,-.166,0],.034,white,bronze,9))
 }
}
export function bellMould(p,stage){
 casting(p)
 p.matrix(-.436,.441,.446,-.25,.327,-.164,1,()=>knocker(p,white,true))
 p.matrix(.443,.164,.467,-1.217,.083,.634,.991,()=>knocker(p,0xf2c896,false))
 p.matrix(.683,.325,-.038,-.36,-.768,.313,.792,()=>knocker(p,0xb08b73,true))
 p.matrix(.047,.113,.708,-HALF,0,0,1,()=>p.hoop(0,0,0,.142,.029,iron,bronze,28))
 stage.rings(0,0,0,[[-.861,1.2],[-.322,1.178],[-.25,1.139],[-.157,1.168],[-.047,1.168],[-.037,0]],0x957b75,22,20,5,1)
 for(let j=0;j<4;j++)stage.box(0,-.018,(j-1.5)*.533,j===0||j===3?1.794:2.242,.061,.519,0x896453,1,2,.34)
}

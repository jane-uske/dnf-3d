// Upper galleries. The hills and roofs beyond the columns are distant from
// the back arcade, so the arcades slide across the view during a camera orbit.
import {PI,TAU,HALF,cos,sin} from './math.js'
const stone=0xffeacf,peach=0xfab998,leaf=0x5fbacb,plum=0x704369,berry=0xb45d79,gold=0xde9353,light=0xffdd91,deep=0x463e76
const white=0xffffff
function silk(p,k,x,y,z,w,h,flat=false,c=white){
 const left=(k%2)*.5+.004,bottom=(k<2?.5:0)+.004
 p.grid(8,8,(u,v)=>{
  const sx=(u-.5)*w,sy=(v-.5)*h
  p.v(x+sx,y+(flat?0:sy),z+(flat?-sy:0),left+u*.492,bottom+v*.492,30,c)
 })
}
function rose(p,x,y,z,r){
 p.hoop(x,y,z,r,.036,gold,20,30)
 for(let q of [-1,1]){
  p.hoop(x,y,z+.032,r*(q<0?.837:1.077),.016,light,20,32)
  for(let f of [-1,1]){
   p.tube([[x,y+q*.958*r,z,.025],[x+.118*f*r,y+q*.62*r,z,.033],[x+.353*f*r,y+q*.26*r,z,.025],[x+.52*f*r,y+q*.08*r,z,.019],[x+.57*f*r,y,z,.014]],light,20,7)
   p.tube([[x+.84*f*r,y,z,.013],[x+.547*f*r,y+q*.174*r,z,.026],[x+.346*f*r,y+q*.331*r,z,.021],[x+.238*f*r,y+q*.578*r,z,.016]],gold,20,6)
  }
 }
 p.sphere(x,y,z+.032,.197*r,.319*r,.17*r,0x81f8ff,21,11,7)
}
function shaft(p,x,z,h=3.6,r=.17){
 const stages=[[0,2.135],[.091,2.135],[.118,1.963],[.201,1.758],[.508,1.664],[.599,1.821],[.841,1.537],[.902,1.257],[1.064,1.322],[1.146,1.04],[h-1.023,.79],[h-.884,.944],[h-.713,1.32],[h-.26,1.679],[h-.071,2.057],[h,2.001]]
 p.rings(x,0,z,stages.map(([a,b])=>[a,r*b]),0xfff7ef,111,20)
 for(let [a,scale] of [[.109,2.22],[.614,1.922],[.81,1.734],[1.104,1.377],[h-.79,1.35],[h-.18,1.915],[h-.047,2.093]]){
  p.cyl(x,a,z,r*scale,.041,gold,20,16,r*(scale+.09))
  p.cyl(x,a+.035,z,r*(scale+.116),.019,light,20,16)
 }
 for(let k=0;k<8;k++){
  const a=TAU*k/8,s=sin(a),c=cos(a)
  p.rod([x+1.032*r*s,1.108,z+r*c],[x+r*s*.809,h-.82,z+r*c*.809],.011,peach,20,6)
  p.sphere(x+1.69*r*s,.386,z+1.69*r*c,.037,.142,.044,k%2?leaf:berry,22,7,4)
  p.tube([[x+.971*r*s,h-.942,z+r*c,.022],[x+r*1.91*s,h-.441,z+r*1.91*c,.044],[x+r*2.227*s,h-.308,z+r*2.227*c,.051],[x+r*1.963*s,h-.253,z+r*1.963*c,.018]],gold,20,6)
 }
}
function arch(p,x,y,z,span,high,tint=peach){
 const curve=t=>[span*cos(t),high*sin(t)]
 for(let j=0;j<28;j++){
  let a=j*PI/28,b=(j+1)*PI/28
  const [xa,ya]=curve(a),[xb,yb]=curve(b)
  p.beam([x+xa,y+ya,z],[x+xb,y+yb,z],.288,.361,tint,111,1,1)
  for(let i of [-1,0,1]){
   const l=span+.117*i,h=high+.121*i
   p.rod([x+l*cos(a),y+h*sin(a),z+.175],[x+l*cos(b),y+h*sin(b),z+.175],i?.026:.049,i?gold:stone,i?20:0,8)
  }
 }
 for(let f of [-1,1]){
  p.tube([[x+span*f,y-.125,z,.054],[x+.76*span*f,y+high*.631,z,.033],[x+.64*span*f,y+high*.676,z,.021],[x+.544*span*f,y+high*.635,z,.018],[x+.52*span*f,y+high*.516,z,.01]],gold,20,8)
 }
 p.matrix(x,y+high,z+.18,0,0,PI/4,1,()=>p.box(0,0,0,.251,.251,.21,gold,20))
 p.sphere(x,y+high,z+.337,.104,.151,.077,0x41bbc8,22,9,7)
}
export function azureFloor(p){
 p.box(0,-.176,0,23,.318,15,deep)
 for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){
  silk(p,0,x*3.125,-.002,z*3.125,3.125,3.125,true,0x88a4cb)
 }
 // Keep the carpet's destination readable from the side as well.
 silk(p,1,.01,.014,2.72,3.913,4.854,true,0xd0c6f8)
 for(let f of [-1,1]){
  for(let x of [1.969,2.051])p.box(f*x,.015,2.758,.064,.024,4.929,x<2?plum:gold,20)
  for(let z of [1.524,2.418,3.312,4.206]){
   p.matrix(f*2.236,.027,z,0,PI/4,0,1,()=>p.box(0,0,0,.174,.017,.174,light,20))
  }
  for(let x of [3.187,6.119])p.box(f*x,.006,-3.191,.093,.01,3.695,0xfbbe86,20)
  p.box(f*4.662,.011,-1.268,3.001,.014,.081,0xffcf87,20)
  p.box(f*4.662,.015,-2.83,2.841,.022,2.912,0x9a7fcb,23)
  for(let k=0;k<13;k++){
   const x=f*(3.249+.228*k)
   p.matrix(x,.042,-1.436,0,PI/4,0,1,()=>p.box(0,0,0,.081,.018,.081,0xa6e7fc,21))
  }
 }
 for(let t=0;t<32;t++){
  const a=TAU*t/32,u=cos(a),v=sin(a)
  p.matrix(1.391*u,.007,-2.038+1.325*v,0,-a,0,1,()=>p.box(0,0,0,.035,.018,.224,gold,20))
 }
}
function silkLeaf(p,x,y,z,f,s=1){
 p.at(x,y,z,0,()=>{
  for(let j=0;j<5;j++){
   const w=.328+j*.091
   p.rings(0,0,0,[[0,.044,.029,0],[.177,.108,.038,f*.147],[.466,.139,.046,f*w],[.923,.079,.033,f*(w+.056)],[1.273,.013,.011,f*(w-.056)]],j%2?0xffc496:stone,0,9,1,1,0,([x,y,z])=>[x,y*(1-.113*j),z-.036*j])
   p.tube([[0,.02,.036-.036*j,.013],[f*.155,.193,.053-.036*j,.021],[f*w,.431*(1-j*.117),.046-.036*j,.021],[f*(w+.064),.938*(1-.112*j),.043-.036*j,.015],[f*(w-.042),1.255*(1-j*.11),.013-.036*j,.008]],gold,20,6)
  }
 },s)
}

function crystal(p,x,y,z,r){
 p.hoop(x,y,z,r+.034,.083,plum,0,44)
 p.hoop(x,y,z+.054,r+.049,.038,gold,20,48)
 p.hoop(x,y,z+.071,r,.019,light,20,48)
 p.grid(58,9,(u,v)=>{
  const a=u*TAU,X=sin(a)*v,Y=cos(a)*v
  p.v(x+X*r,y+Y*r,z+.047+.072*(1-v*v),.50+X*.491,.5+Y*.49,112,white)
 })
 for(let j=0;j<12;j++){
  const s=sin(j*PI/6),c=cos(j*PI/6)
  p.sphere(x+s*r,y+c*r,z+.093,.036,.043,.021,j%3?light:0xe27349,20,8,6)
 }
}
function streamer(p,x,y,z,f,scale=1){
 p.at(x,y,z,0,()=>{
  const w=.91,h=2.857
  p.rod([-.556,.067,0],[.544,.067,0],.037,gold,20,11)
  for(let side of [-1,1]){
   p.sphere(.548*side,.068,0,.079,.094,.081,light,20)
   p.rod([.414*side,.069,0],[0,.486,-.095],.016,gold,20,6)
  }
  p.grid(27,29,(s,t)=>{
   const fold=sin(s*16.341+.914*t)
   const x=(s-.5)*w+.239*f*(1-t)**2
   const k=.907+.141*cos(s*16.342+.314*t)
   const hem=.209*(s-.5)**2+.126*sin(s*PI)
   const drop=(h+hem+.052*fold)*(1-t)
   p.v(x,.074-drop,.143*(1-t)+fold*.072,s,t,113,[k,.967*k,.861*k])
  })
 },scale)
}
function finial(p,x,y,z,f){
 p.at(x,y,z,0,()=>{
  p.rod([0,-.007,0],[0,.137,0],.007,gold,20,7)
  p.sphere(0,-.054,0,.051,.086,.048,leaf,20,8,7)
  p.rings(0,-.237,0,[[0,.013],[.141,.029],[.198,.073],[.278,.012]],0xffbc55,20,10)
  p.rings(0,-.443,0,[[0,.001],[.104,.074],[.18,.067],[.251,.011]],f<0?0x82f1fc:0xffbd61,21,9)
  p.hoop(0,-.299,0,.131,.016,gold,20)
 })
}
export function gallery(p){
 // Plaster arches and a distant curved panorama in real depth.
 p.grid(54,12,(u,v)=>{
  let a=(u-.5)*2.574
  const y=-18.37+v*32.34
  let height=(y+2.321)/16.291
  const side=sin(u*PI)
  const look=u-.042*side*side
  const sky=height+.036*Math.max(0,Math.min(1,(height-.19)/.161))
  p.v(15.621*sin(a),y,-1.564-15.621*cos(a),look,sky,62,white)
 })
 rooftops(p)
 p.box(0,-.292,-5.372,19,.562,1.368,0x795178,111)
 for(let i=-6;i<=6;i++){
  p.box(i*1.37,-.021,-5.226,1.359,.046,1.724,0xaaaac7,111)
 }
 p.box(0,.179,-5.802,16.971,.449,.681,0xaa7a97,111,1,1)
 p.box(0,.472,-5.791,17.114,.148,.772,stone,111)
 p.box(0,.423,-5.412,17.292,.046,.026,gold,20)
 p.box(0,.131,-5.548,16.824,.237,.389,0xb47595,0)
 for(let n=-2;n<=2;n++){
  p.box(n*2.631,.302,-5.523,2.61,.116,.256,stone)
  p.box(n*2.631,.394,-5.528,2.621,.079,.251,light,20)
  for(let f of [-1,1])p.cyl(n*2.631+f*.939,.61,-5.5,.051,.735,peach,0,10,.04)
 }
 p.box(0,.984,-5.541,16.711,.055,.133,peach,111)
 p.box(0,1.022,-5.541,16.711,.019,.138,light,20)
 for(let j=-2;j<=2;j++){
  for(let i=-1;i<=1;i++){
   const x=j*2.514+i*.572
   p.hoop(x,.72,-5.537,.198,.018,gold,20,10)
   p.matrix(x,.727,-5.526,0,0,PI*.25,1,()=>p.box(0,0,0,.184,.184,.052,leaf,22))
  }
  const h=j===0?3.183:2.591,m=j===0?1.633:1.178
  const x=j*2.514
  arch(p,x,h,-5.318,1.257,m,0xc68a9b)
  for(let f of [-1,1]){
   const X=x+1.257*f
   if(f===-1||j===2)shaft(p,X,-5.308,h,.127)
   p.rod([X,.154,-5.711],[X,6.711,-5.711],.052,berry,20,10)
   p.rod([X-.026*f,.156,-5.611],[X-.026*f,6.717,-5.611],.013,light,20,8)
  }
 }
 p.box(0,6.34,-5.348,12.811,1.765,.331,0x775483,0)
 for(let i=-4;i<=4;i++){
  const x=i*1.481
  silk(p,3,x,6.041,-5.148,1.487,2.45,false,0xfce6ef)
  p.box(x-.731,6.031,-5.084,.048,2.412,.115,peach,111)
  p.hoop(x,5.618,-5.099,.416,.024,gold,20,22)
  for(let f of [-1,1]){
   p.matrix(x+.471*f,5.206,-5.062,0,0,PI/4,1,()=>p.box(0,0,0,.161,.161,.047,light,20))
   p.tube([[x,6.587,-5.079,.046],[x+.498*f,6.163,-5.077,.039],[x+.536*f,5.669,-5.046,.047],[x+.643*f,5.281,-5.013,.012]],peach,111,7)
  }
  p.sphere(x,5.601,-5.079,.089,.153,.064,leaf,22,9,7)
 }
 for(let h of [4.81,4.921,6.523]){
  p.box(0,h,-5.019,12.84,.084,.322,peach,111)
  p.box(0,h+.039,-4.846,12.875,.03,.024,light,20)
 }
 for(let f of [-1,1]){
  const X=3.278*f
  streamer(p,f*3.685,4.887,-3.799,f,.918)
  finial(p,2.884*f,1.158,-4.393,f)
  finial(p,1.744*f,3.937,-4.062,f)
  shaft(p,X,-4.227,4.676,.202)
  p.tube([[X,2.439,-4.059,.052],[3.119*f,3.456,-4.061,.092],[2.601*f,4.077,-4.084,.105],[1.816*f,4.649,-4.139,.127],[.868*f,4.982,-4.193,.109],[0,5.631,-4.21,.133]],stone,0,12)
  for(let s of [-.117,.115])p.tube([[X+s,2.437,-4.033,.026],[3.119*f+s,3.456,-4.03,.034],[2.601*f+s,4.077,-3.96,.039],[1.816*f+s,4.649,-4.017,.032],[.868*f+s,4.982,-4.07,.027],[s,5.631,-4.079,.033]],gold,20,8)
  p.tube([[X,.673,-4.201,.041],[2.914*f,.894,-4.231,.058],[2.643*f,1.244,-4.271,.044],[2.736*f,1.467,-4.293,.039],[2.908*f,1.429,-4.348,.031],[2.883*f,1.272,-4.393,.011]],gold,20,8)
  silkLeaf(p,.036*f,4.684,-4.085,f,1.882)
  silkLeaf(p,X,3.581,-4.002,-f,.921)
  p.tube([[0,4.735,-4.228,.021],[f*1.349,4.097,-4.23,.028],[f*2.343,3.891,-4.233,.024],[f*3.28,3.893,-4.235,.012]],gold,20,7)
  for(let j=1;j<=13;j++){
   const t=j/13
   p.sphere(f*3.168*t,3.861+.829*(1-t)**2,-4.189,.048,.054,.046,j%3?light:leaf,20,7,4)
  }
 }
 crystal(p,0,4.177,-4.079,.601)
 p.hoop(0,4.177,-4.123,.738,.042,berry,0,36)
 p.rod([0,3.532,-4.034],[0,3.462,-4.034],.009,gold,20,7)
 p.rings(0,3.191,-4.034,[[0,.004],[.129,.073],[.247,.031],[.274,.012]],0x6fefff,21,7)
}
export function blueWing(p,f){
 p.at(f*6.187,0,-3.872,-f*.458,()=>{
  // A pierced arc traces the outside of the jade arch.
  p.box(0,3.153,-.429,6.041,8.547,.51,plum,0)
  silk(p,2,0,3.28,-.136,6.037,7.413,false,0xffe2f5)
  for(let j of [-1,0,1]){
   let x=j*1.971
   silk(p,3,x,2.17,-.059,1.899,4.511,false,0xc4ccf7)
   for(let s of [-1,1])p.box(x+s*.958,2.25,.045,.047,4.538,.162,gold,20)
   p.box(x,.318,.015,1.912,.677,.12,berry,111)
   if(j===0)crystal(p,x,2.82,.159,.399)
   for(let k=0;k<3;k++){
    const y=1.456*k+(j===0?1.369:.76)
    for(let n of [-1,1]){
     p.rod([x,y,.073],[x+n*.916,y+.764,.073],.023,light,20,6)
     p.rod([x,y+1.456,.073],[x+n*.916,y+.764,.073],.023,light,20,6)
    }
   }
   arch(p,x,3.06,.221,.967,1.438)
   if(j!==0)rose(p,x,2.206,.111,.327)
  }
  for(let h of [.156,.713,4.461,4.722,5.83]){
   p.box(0,h,.066,6.012,.166,.42,peach)
   p.box(0,h+.047,.283,6.006,.049,.037,light,20)
  }
  shaft(p,-1.979*f,.53,5.279,.206)
  shaft(p,2.25*f,.384,4.658,.225)
  for(let n of [-1,1]){
   const X=-2.21*f+n*.037
   p.tube([[X,.054,.465,.123],[X-.181*f,1.146,.494,.174],[X-.312*f,2.607,.466,.157],[X-.247*f,3.425,.41,.189],[X+.134*f,4.296,.39,.146],[X+1.301*f,5.542,.414,.185],[X+2.876*f,6.355,.431,.106]],n>0?stone:plum,0,14)
  }
  silkLeaf(p,-2.161*f,2.911,.76,f,1.513)
 })
}
export function blueSide(p,f){
 p.at(8.433*f,0,1.364,-f*HALF,()=>{
  for(let j of [-1,0,1]){
   let x=j*2.861
   p.box(x,3.433,-.274,2.907,7.502,.28,deep)
   silk(p,2,x,3.398,-.119,2.833,7.338,false,0xe1c8ed)
   shaft(p,x-1.39,.045,4.734,.136)
   arch(p,x,3.137,.133,1.384,1.418,berry)
   for(let y of [.216,2.92,4.728])p.box(x,y,.119,2.888,.176,.289,0xc27f8d)
   crystal(p,x,3.674,.181,.524)
  }
 })
}


export function canopy(p){
 p.box(0,6.929,0,18,.198,13.223,0xa7a5dc,0)
 for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
  p.matrix(j*3.521,6.794,k*4.062,HALF,0,0,1,()=>{
   silk(p,0,0,0,0,3.523,4.068,false,0xdcb6ef)
   p.hoop(0,0,.038,.971,.036,peach,111,32)
   rose(p,0,0,.039,.782)
   for(let f of [-1,1])for(let s of [-1,1]){
    p.rod([1.731*f,1.974*s,.019],[.568*f,.693*s,.055],.031,light,20,7)
   }
  })
 }
 for(let z of [-3.045,1.092,4.4]){
  arch(p,0,3.044,z,8.37,3.737,0xce85a7)
  for(let f of [-1,1]){
   p.rod([f*4.806,6.2,z],[f*4.806,4.507,z],.019,gold,20,6)
   p.hoop(f*4.806,4.483,z,.171,.028,light,20,18)
   p.rings(f*4.806,3.806,z,[[0,0],[.137,.114],[.419,.219],[.669,.053],[.725,.021]],0xffdf8e,21,8)
   p.cyl(f*4.806,4.194,z,.226,.034,gold,20,8)
  }
 }
}
export function blueFront(p){
 p.at(0,0,5.356,PI,()=>{
  p.box(0,3,-.214,17.447,8,.286,plum)
  for(let i=-2;i<=2;i++){
   let X=i*3.39
   silk(p,i===0?3:2,X,3.441,.031,3.401,6.967,false,0xe8ddff)
   shaft(p,X-1.681,.284,4.27,.19)
   arch(p,X,3.698,.249,1.673,1.692,leaf)
   if(Math.abs(i)===1)crystal(p,X,3.019,.122,.813)
   if(Math.abs(i)===2)rose(p,X,3.019,.122,.859)
  }
  for(let f of [-1,1])silkLeaf(p,.017*f,2.476,.467,f,1.953)
  crystal(p,0,3.144,.52,.773)
  p.box(0,.006,.116,3.555,.019,.124,0xb898d6)
 })
}

// The arcaded houses are real geometry below the cut stone parapet.
// Their roofs cover the base of the curved sky when looking down.
function spire(p,x,y,z,r,style,tile,body){
 p.at(x,y,z,x*.061,()=>{
  p.rings(0,0,0,[[-11,.613],[-.22,.613],[-.178,.751],[-.116,.747],[-.089,.698],[.036,.698]],body,111,14)
  for(let h of [-1.507,-.128])p.cyl(0,h,0,.728,.041,stone,111,16)
  const h=style===0?2.384:style===1?1.194:.701
  const rows=[[0,1.113],[.067,1.127],[.132,.969],[.276,.831],[h*.511,.548],[h*.747,.269],[h,.049],[h+.114,.016]]
  p.rings(0,0,0,rows,tile,84,18,4,3)
  for(let j=0;j<9;j++){
   const a=TAU*j/9,s=sin(a),c=cos(a)
   p.tube(rows.slice(1).map(([v,b])=>[s*b,v,c*b,.016]),0xd79c78,20,5)
   if(c<-.437)continue
   p.at(.607*s,-.792,.607*c,a,()=>{
    p.box(0,0,0,.204,.603,.071,peach,111)
    p.box(0,.023,.039,.141,.519,.022,0xffc36e,115)
    p.rod([0,.269,.064],[0,-.223,.064],.012,berry,20,5)
    p.box(0,-.303,.018,.266,.068,.145,stone)
   })
  }
  for(let k of [1,3,4,5]){
   let [yy,r]=rows[k]
   p.cyl(0,yy,0,r+.026,.029,k===1?light:peach,20,18,r+.012)
  }
  p.cyl(0,h+.208,0,.037,.516,gold,20,8,.014)
  p.sphere(0,h+.147,0,.084,.101,.084,light,20,9,6)
  if(!style){
   p.rod([0,h+.443,0],[0,h+.941,0],.019,light,20)
   p.face([0,h+.906,0],[0,h+.573,0],[-.632,h+.514,0],[-.533,h+.719,0],0xf45682,23)
  }
 },r)
}
function rooftops(p){
 const tiles=[0x69a8c2,0xffba85,0xb584d9,0x6085c4]
 // Two streets at unequal heights. The nearest towers lean into the side arches.
 for(let j=-9;j<=9;j++){
  const x=1.776*j+.345
  const z=-13.346+.03*x*x+.387*cos(1.832*j)
  const y=-2.863+1.06*sin(j*3.829)+.014*x*x
  const r=.893+.212*sin(8.34*j)
  spire(p,x,y,z,r,(j+15)%3,tiles[(j+14)%4],0xffde9c)
  p.box(x,-7.368,z,1.966,8.743,.947,peach,111)
 }
 for(let j=-8;j<=8;j++){
  const x=1.95*j-.786
  const z=-8.434+.013*x*x+.511*sin(7.18*j)
  const y=-3.893+.644*cos(j*1.184)+.004*x*x
  spire(p,x,y,z,1.071+.21*cos(x),1+(j+8)%2,tiles[(j+8)%4],0xf2bfa1)
  p.box(x,-8.815,z,2.068,8.956,1.316,peach,111)
 }
 for(let [x,y,z,r,k] of [[-5.45,-1.682,-9.914,1.011,3],[6.168,-1.757,-11.487,.949,1],[-10.521,-2.283,-8.109,1.191,0],[8.133,-.933,-9.363,1.129,2]]){
  spire(p,x,y,z,r,0,tiles[k],stone)
 }
}

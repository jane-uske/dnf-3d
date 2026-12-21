import {TAU,HALF,sin,cos,rng,mix,tint} from './math.js'
import {white,cream,brass,bronze,silver,iron,coal,ink,both,torusY,carving,stud,arc,string,envelope} from './antique.js'

const copper=0xd77737,deep=0x40404e,shade=0x2e2f43,pale=0x97dcf6
function ribs(p,n,y,h,r,u,c,broken){
 // Build each pane separately so a hole reveals the metalwork inside.
 for(let i=0;i<n;i++){
  const a=(i+.5)*TAU/n,b=(i-.5)*TAU/n,f=i*TAU/n
  const q=(x,v,z=0)=>{
   const width=mix(r,u,v),l=mix(sin(b),sin(a),x)*width,d=mix(cos(b),cos(a),x)*width
   return [l+sin(f)*z,y+h*v,d+cos(f)*z]
  }
  if(broken&&i<2){
   const profile=[[0,.33],[.078,.53],[.264,.288],[.193,.069],[.583,.208],[.641,.08],[.847,.168],[1,.077]]
   for(let [m,[t,v]] of profile.entries())if(m){
    const [s,w]=profile[m-1]
    p.face(q(s,0),q(t,0),q(t,v),q(s,w),pale,silver)
    p.rod(q(s,w),q(t,v),.006,0xc8f6ff,20,4)
   }
   p.face(q(0,.527),q(.315,.818),q(.442,1),q(0,1),0xbcd9e6,silver)
   p.face(q(1,.701),q(.736,.772),q(.853,1),q(1,1),0x5095b5,silver)
  }else{
   p.face(q(0,0),q(1,0),q(1,1),q(0,1),broken?0x256b85:0xff9d31,broken?silver:21,1,1,broken?0xa7ecff:0xffef9a)
   for(let j of both){
    let x=j===1?.019:.981
    p.rod(q(x,.031,.007),q(1-x,.969,.007),broken?.009:.012,c,20,7)
   }
   if(!broken){
    p.at(...q(.5,.496,.016),f,()=>{
     carving(p,[[0,.086],[.039,0],[0,-.086],[-.039,0]],.009,brass,bronze)
     stud(p,0,0,.012,.021,0xffe073,21)
    })
   }
  }
  p.rod(q(0,-.031),q(0,1.031),broken?.028:.019,c,20,9)
  p.rod(q(.066,.041,.009),q(.066,.96,.009),.006,broken?brass:cream,bronze,6)
  for(let k of [.063,.939])p.sphere(...q(0,k),.042,.041,.042,white,bronze,9,6)
 }
}
function finial(p,x,y,z,s){
 p.at(x,y,z,0,()=>{
  p.rings(0,0,0,[[0,0],[0,.141],[.072,.13],[.094,.11],[.137,.116],[.22,.076],[.272,.132],[.344,.123],[.467,.032],[.534,0]],white,bronze,12)
  torusY(p,0,.081,0,.124,.013,cream)
  torusY(p,0,.235,0,.101,.014,shade)
 },s)
}
function lightning(p,path,col,w){
 const r=rng(6869)
 let line=[]
 for(let i=1;i<path.length;i++)for(let j=0;j<6;j++){
  const u=j/6
  const th=j===0?0:.037
  line.push([...path[i].map((v,k)=>mix(path[i-1][k],v,u)+r(-th,th)),r(w*.66,w*1.211)])
 }
 line.push([...path.at(-1),w*.31])
 p.tube(line,col,122,5,.67,1)
}
function conduit(p,end,a,n){
 for(let i=0;i<3;i++){
  const w=n?.077:.053
  const points=arc(0,1,17,t=>{
   const b=t*4.117+TAU*i/3,x=t*n*a
   return [end[0]+x,end[1]+w*cos(b)+.024*sin(x*4),end[2]+w*sin(b)+t*.012,.024]
  })
  p.tube(points,i===1?0x6e3b2f:i===2?deep:0x342b2e,23,8)
  const [x,y,z]=points.at(-1)
  for(let k=-1;k<=1;k++)p.tube([[x,y,z,.009],[x+a*.114,y+.011*k,z+.009,.007],[x+a*(.141+k*.032),y+.019*k,z-.034*k,.004]],i?copper:0xffab55,20,6)
 }
}
export function streetLight(p,ground){
 // A lamp torn from its bracket. Lay it across the splintered foot.
 p.matrix(-.32,.519,.014,.104,.171,1.368,1,()=>{
  ribs(p,6,-.511,.912,.331,.469,deep,true)
  p.rings(0,0,0,[[-.711,0],[-.683,.114],[-.607,.291],[-.527,.361],[-.457,.351],[-.457,.303],[-.504,0]],deep,20,6)
  for(let [y,r] of [[-.518,.339],[-.59,.301],[.408,.448],[.493,.468]])torusY(p,0,y,0,r,.021,brass,20,12)
  p.rings(0,0,0,[[.381,0],[.385,.521],[.461,.537],[.528,.431],[.581,.376],[.744,.181],[.766,.091],[.805,0]],0x545265,silver,6)
  for(let i=0;i<6;i++){
   const a=(i+.5)*TAU/6
   p.at(0,.464,0,a,()=>{
    p.tube([[0,0,.537,.016],[0,.068,.442,.024],[0,.117,.391,.026],[0,.301,.128,.013]],cream,bronze,6)
    for(let f of both){
     p.tube([[0,-.041,.53,.015],[f*.062,.014,.501,.012],[f*.119,.027,.474,.011],[f*.159,.068,.403,.017],[f*.116,.093,.383,.004]],white,bronze,7)
    }
   })
  }
  finial(p,0,.727,0,.75)
  p.rod([0,-.508,0],[0,.312,.031],.059,coal,20,9,.037)
  p.sphere(0,-.214,.057,.118,.209,.095,0x427a87,silver,13,8)
  p.hoop(0,-.128,.025,.171,.013,brass,20,16)
  lightning(p,[[.018,-.217,.196],[.067,.018,.361],[-.121,.158,.291],[-.219,.332,.378]],0x87ffff,.009)
 })
 p.tube([[.202,.409,-.036,.123],[.473,.321,-.088,.104],[.635,.266,-.077,.104],[.719,.249,-.065,.071],[.739,.249,-.06,.031]],deep,silver,14)
 for(let j=0;j<5;j++){
  const path=arc(0,TAU,19,a=>[.292+j*.074,.37-j*.022+.123*sin(a),-.081+.126*cos(a),.014])
  p.tube(path,j%2?copper:iron,20,6)
 }
 conduit(p,[.623,.266,-.072],1,.317)
 conduit(p,[1.328,.284,-.03],-1,.094)
 lightning(p,[[1.041,.265,.04],[1.083,.418,.056],[1.172,.403,.035],[1.174,.286,.028]],0x9cffff,.009)
 lightning(p,[[.593,.306,.089],[.236,.411,.318],[.151,.564,.373],[-.062,.541,.241],[-.291,.473,.254]],0x62fbff,.011)
 p.rod([1.32,.286,-.011],[1.52,.338,.026],.128,shade,20,12,.17)
 p.rod([1.42,.321,.008],[1.488,.327,.019],.183,white,bronze,16)
 // The stone plinth stays in the world when the light is picked up.
 ground.rings(1.561,0,.04,[[-.414,.287],[.101,.313],[.201,.286],[.247,.184],[.467,.143],[.618,.132],[.62,0]],iron,20,8)
 torusY(ground,1.561,.209,.04,.236,.019,cream,bronze,14)
 ground.tube([[1.562,.566,.04,.137],[1.648,.784,-.098,.134],[1.711,1.043,-.254,.079],[1.72,1.14,-.255,0]],shade,silver,7)
 for(let i=0;i<6;i++){
  const a=i*2.399
  ground.face([.23*sin(a),.039,.236*cos(a)],[.411*sin(a+.107),.069,.416*cos(a+.107)],[.566*sin(a),.083,.568*cos(a)],null,pale,silver)
 }
}
export function watchLight(p,ground){
 p.at(-.139,.005,-.061,0,()=>{
  const base=0x6f4e44
  p.rings(0,0,0,[[0,0],[.007,.318],[.043,.316],[.092,.262],[.147,.223],[.187,.33],[.219,.309],[.243,0]],base,bronze,32)
  for(let [y,r] of [[.025,.313],[.088,.267],[.172,.29],[.227,.303],[.901,.288],[.971,.313],[1.112,.202],[1.187,.167]])
   torusY(p,0,y,0,r,.016,y===.971?iron:cream,bronze,28)
  ribs(p,8,.234,.672,.289,.289,shade,false)
  p.rings(0,0,0,[[.877,0],[.891,.317],[.922,.346],[.961,.356],[1.011,.267],[1.078,.242],[1.126,.189],[1.23,.153],[1.258,.14],[1.274,0]],white,bronze,26)
  p.rings(0,0,0,[[1.008,.266],[1.067,.251]],iron,20,24)
  for(let j=0;j<16;j++){
   const a=j*TAU/16
   p.at(.26*sin(a),1.036,.26*cos(a),a,()=>{
    stud(p,0,0,0,.017,j%2?brass:0xff9c2c,j%2?20:21)
   })
  }
  finial(p,0,1.241,0,.431)
  for(let f of both){
   p.at(.334*f,.88,0,HALF*f,()=>{
    stud(p,0,0,0,.079,shade)
    stud(p,0,0,.031,.041,white,bronze)
   })
   string(p,[[.339*f,.875,0],[.466*f,.921,0],[.461*f,1.175,0],[.392*f,1.443,0],[.201*f,1.616,0],[0,1.671,0]],.023,ink,20)
  }
  p.matrix(0,1.645,0,0,0,-.037,1,()=>p.tube(arc(.994,2.147,14,a=>[.337*cos(a),.337*sin(a)-.304,0,.042]),0x7f4029,23,11))
 })
 envelope(p,.283,.179,.332,-.813,.337,-.052,1.037,4)
 string(p,[[.482,.041,.257],[.711,.014,.321],[.61,.02,.535],[.542,.087,.489],[.616,.173,.231]],.007,tint(brass,1.4))
 for(let j=0;j<2;j++)ground.box(0,-.474+.299*j,0,1.793-j*.221,.366,1.623-j*.32,j?0xbdaea6:0xa1938d,22)
 ground.box(0,-.101,0,1.612,.187,1.372,0xbeb8b3,22)
 for(let f of both){
  ground.grid(6,8,(u,v)=>{
   const t=1-v,w=(u-.5)*.472
   const a=.41+.29*f
   const x=f*(.571+.064*sin(5*t)+.092*t)+w
   const z=.354+.358*Math.min(1,t*3.77)+w*.19*f+.04*cos(4*t+a)
   ground.v(x,.012-.533*Math.max(0,t-.264)+.021*sin(a+7*u),z,u,v,16,0xeafbba)
  })
 }
}


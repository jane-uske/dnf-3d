// Swordman's equipment and clothing. All geometry is articulated, including
// the chain and loose straps. Coordinates in wash() refer to the 783 x 600
// profession illustration supplied with the local album.
import {PI,TAU,cos,sin,tint,tone,mix,abs,min,max,rng,clamp} from './math.js'
import {features,neck} from './visage.js'
import {lightSword,scabbards,wildBack,splitSash,wildArm} from './blade-jobs.js'
import {hands} from './hands.js'
const black=0x211827,leather=0x392436,brass=0xbc7d54,light=0xf3d6ae,steel=0x726775,iron=0x312c3d
const cloth=0x2c284e,skin=0xe89269,scar=0xba4b43,wine=0x710d1d,blood=0xae1b19
const white=0xfff6ef,teal=0x068c77,ink=0x180e22
const both=[-1,1]
function wash(p,x,y,z,tx,ty,c=0xffffff){p.v(x,y,z,tx/783,1-ty/600,30,c)}
function band(p,y,r,w,c,b=1,id=20,n=20){
 const lip=min(.004,w*.2)
 p.rings(0,y,0,[[-w*.5,r-.009,(r-.009)*b],[-w*.5,r-.003,(r-.003)*b],[-w*.5+lip,r,r*b,0,0,tint(c,1.4)],[w*.5-lip,r,r*b],[w*.5,r-.004,(r-.004)*b,0,0,tint(c,.64)],[w*.5,r-.009,(r-.009)*b]],c,id,n)
}
function link(p,x,y,z,ry,rx,s=1,col=steel){
 p.matrix(x,y,z,rx,ry,0,s,()=>{
  const loop=[]
  for(let j=0;j<=12;j++){
   const a=j*TAU/12
   loop.push([.013*cos(a),.024*sin(a),0,.0048,.0048,j===3||j===4?0xd7c5b6:j>7?iron:col])
  }
  p.tube(loop,col,20,6)
 })
}
// Tapered pressure strokes. Opposed normals keep the white tips legible from
// the rear, especially at gameplay distances when most strands are < 2 pixels.
function tuft(p,guide,col=0xe0cbd4,shine=0xfffbf0,side=[0,1,-.6],n=8){
 const ps=[]
 for(let i=0;i<guide.length-1;i++){
  let a=guide[max(0,i-1)],b=guide[i],c=guide[i+1],d=guide[min(i+2,guide.length-1)]
  for(let u of [0,.5]){
   let k=(i+u)/(guide.length-1)
   const [x,y,z,r]=b.map((v,j)=>mix(v,c[j],u*u*(3-2*u))+.45*u*(1-u)*((1-u)*(c[j]-a[j])+u*(v-d[j])))
   ps.push([x,y,z,r*.68,r,k<.19?tint(col,.554):k<.64?tone(col,shine,.51):tint(col,.869)])
  }
 }
 let a=guide.at(-1);ps.push([...a.slice(0,3),.0003,.0004,tint(col,.71)])
 const start=p.n
 p.tube(ps,col,69,n,1,1,side)
 for(let j=0;j<ps.length;j++)for(let i=0;i<=n;i++){
  const a=cos(i*TAU/n),f=a<-.65?.65:a<-.11?.8:a<.49?.925:.981
  let h=(start+j*(n+1)+i)*4
  p.c[h]*=f;p.c[h+1]*=f;p.c[h+2]*=f
 }
}
function crest(p,job){
 p.bone=1;neck(p,0,skin)
 p.bone=2
 p.matrix(0,-.005,0,0,0,0,[1.067,1.048,1.064],()=>features(p,0,skin,0xefe3da,job===2?124:68))
 const r=rng(67)
 for(const f of both){
  p.sphere(f*.081,.091,.001,.017,.029,.013,skin,0,14,7)
  p.sphere(f*.089,.092,.007,.006,.018,.009,scar,0,10,6)
  p.hoop(f*.086,.06,.006,.011,.0027,steel,20,10)
 }
 p.wind=-3
 p.rings(0,0,0,[[.05,0,0,0,-.06],[.073,.075,.056,0,-.056],[.123,.093,.082,0,-.036],[.171,.097,.106,0,-.016],[.214,.098,.103,0,-.019],[.241,.084,.089,0,-.026],[.271,.038,.046,0,-.04],[.276,0,0,0,-.072]],0xeadad9,69,26)
 const fur=0xf1dfe4
 // Front fan converges on the V of the visor.
 for(let j=-6;j<=6;j++){
  const v=j/6,a=abs(v),l=r(-.008,.031)+(.448-.073*a)
  tuft(p,[[v*.057,.138+a*.018,.093-a*a*.043,.016],[v*.09,.21,.091-.058*a,.033],[v*.123,.308-.037*a,.061-a*.111,.026],[v*.196+r(-.033,.025),l,.014-a*.177-r(0,.094),0]],j%3===0?0xf4dbce:fur,0xfffadd,[v*.35,.74,1],9)
 }
 // A second, wider crown and a shorter layer of locks on the nape.
 for(let i=0;i<3;i++)for(let j=-5;j<=5;j++){
  const u=(j+.23*(i%2))/5,a=abs(u),z=-.282+.024*i+.041*a+r(-.068,.026)
  const h=.361-.082*i-.063*a+r(-.023,.023)
  const x=u*(.239-.026*i)+r(-.024,.024)
  tuft(p,[[u*.068,.219-.041*i,-.041+.037*a,.032],[x*.545,.25-.044*i-.034*a,-.121+.034*a,.045],[x*.78,h*(.932+.057*i),z*.726,.024],[x,h,z,.001]],i===2?0xc5aec1:i===1?0xe3cfdd:0xffebdc,white,[u*.77,.63-i*.36,-1])
 }
 for(const f of both){
  for(let i=0;i<5;i++){
   const x=(.13+i*.015)*f
   tuft(p,[[.065*f,.157-i*.013,.045,.029],[.094*f,.181-i*.014,-.018,.024],[x*.85,.2-i*.017,-.08,.019],[x,.221-i*.025,-.147,0]],fur,white,[f,.3,.1])
  }
  tuft(p,[[.072*f,.222,.022,.023],[.093*f,.158,.034,.02],[.082*f,.104,.048,.013],[.087*f,.077,.063,0]],fur,white,[f,.1,.8])
 }
 p.wind=0
 if(job===2)return
 // Smoked black-steel V visor, burnished on one side, riveted on both.
 function visor(u,v){
  let a=(u-.5)*TAU,b=abs(sin(.5*a)),v0=min(1,b*2.13)
  return [.1008*sin(a),.082+v0*.058+v*(.081-.011*v0),.116*cos(a)+.005*(1-v0)]
 }
 p.grid(60,6,(u,v)=>p.v(...visor(u,v),u,v,20,tint(job===1?(u<.5?0x072149:0x10559c):u<.5?0x271f2b:0x51454a,.574+.651*v+.371*sin(u*18))))
 for(let v of [.01,.99])p.tube(Array.from({length:49},(_,j)=>[...visor(j/48,v),.0034]),job===1?0xd18b40:ink,0,6)
 for(const f of both)for(let i of [0,1]){
  const u=.5+f*(.022+.095*i)
  for(const v of [.2,.78])p.sphere(...visor(u,v),.0048,.0048,.0048,i?light:0xc1a895,20,8,5)
 }
 p.tube([[0,.083,.121,.0029],[0,.164,.121,.0031]],black,20,6)
}
function collar(p){
 const r=rng(319)
 p.bone=1
 for(const f of both){
  for(let i=0;i<16;i++){
   let a=i/15*PI
   const x=f*(.072+.05*sin(a)),y=.336+.102*sin(a*.92)+.031*(1-cos(a)),z=.119*cos(a)
   const s=r(.8,1.33)
   tuft(p,[[x*.88,y-.032,z*.73,.019],[x,y,z,.039],[x+f*.038*s,y+.021,z*1.14,.026],[x+f*r(.043,.104),y+r(.024,.089),z*1.287,0]],i%2?0xe8d3e0:0xffebe4,white,[f,.41,cos(a)],7)
  }
  for(let i=0;i<9;i++){
   let a=i*TAU/9
   tuft(p,[[f*.102,.384,.079,.026],[f*.09,.375,.123,.022],[f*(.091+sin(a)*.056),.372+.058*cos(a),.141,0]],0xe1cdda,0xfff9ed,[f*.31,.1,1],7)
  }
 }
 for(let i=-6;i<=6;i++){
  const x=i*.017
  tuft(p,[[x,.344,-.071,.021],[x,.388,-.102,.032],[x*1.26,.387+r(-.061,.066),-.187+r(-.017,.017),0]],0xe6d1dc,white,[0,.14,-1],7)
 }
}
function trunk(p,job){
 p.bone=1
 // Anatomy beneath the open doublet. A sculpted rib cage, waist and abdomen
 // are visible all the way round below the short hem.
 p.rings(0,0,0,[[-.139,.116,.089],[-.086,.135,.104],[.046,.127,.087,0,0,0xc16654],[.128,.139,.093],[.198,.158,.108,0,0,0xe79c76],[.249,.172,.117],[.308,.181,.118],[.36,.186,.098],[.407,.149,.081],[.441,.074,.064],[.453,0,0]],skin,0,32,1,1,0,([x,y,z])=>[x,y,z+(z>0?-.009*max(0,1-abs(x)*61):0)])
 for(const f of both){
  for(let i=0;i<3;i++){
   const y=.067+i*.058
   p.sphere(.043*f,y,.081+i*.008,.042,.037,.019,tone(skin,0xffc598,.26),0,14,8)
   p.tube([[f*.006,y-.027,.093+i*.008,.0005],[f*.044,y-.03,.092+i*.008,.0021],[f*.076,y-.019,.074+i*.008,0]],0xb75240,0,7)
  }
  p.sphere(.076*f,.298,.084,.084,.066,.038,skin,0,19,10)
  p.tube([[f*.008,.373,.091,.003],[f*.046,.37,.095,.005],[f*.105,.389,.074,.001]],0xd57958,0,8)
  p.tube([[f*.008,.246,.115,.001],[f*.046,.237,.115,.006],[f*.119,.244,.094,0]],scar)
 }
 p.tube([[0,.241,.114,.0025],[0,.272,.117,.0017],[0,.333,.116,0]],scar)
 if(job===2)wildBack(p)
 else{
 // An open V front with a second ivory facing and individual metal teeth.
 const vest=(u,v,f,inner=0)=>{
  let a=.811-.614*v+u*(PI-.811+.614*v)
  let y=mix(.119-.104*(1-u)**4+.04*sin(PI*u),.396+.032*cos(a*1.85)-.024*sin(PI*u),v)
  let w=.164+.041*sin(v*2.135)+.01*v,depth=.122+.041*sin(v*2.92)
  if(inner)y-=.061*(1-v)*(.61+.38*cos(a))
  return [f*sin(a)*(w-.004*inner),y,cos(a)*(depth-.004*inner)-.006]
 }
 for(const f of both){
  p.grid(26,10,(u,v)=>p.v(...vest(u,v,f,1),u,v,23,tone(0xb79488,0xf8e4d6,1-u)),f<0)
  p.wind=-1
  p.grid(32,18,(u,v)=>wash(p,...vest(u,v,f),535-u*22+sin(v*6)*3,275-v*32+sin(u*15)*3,tint(0xfffaff,1.134+.187*cos(19*u+v*3))),f<0)
  p.wind=0
  for(let [u,c,d] of [[0,black,.0087],[.024,0xa58b80,.0026],[.039,black,.0023]]){
   p.tube(Array.from({length:25},(_,i)=>[...vest(u,i/24,f),d]),c,23,7)
  }
  if(job===1){
   const seam=(u,v)=>{
    const a=vest(.339*u,1,f),b=vest(1-.327*u,1,f),s=sin(v*PI)
    return [f*mix(abs(mix(a[0],b[0],v)),.088+u*.098,s),mix(a[1],b[1],v)+(.082+.023*u)*s,mix(a[2],b[2],v)-.007*s]
   }
   p.grid(12,22,(u,v)=>p.v(...seam(u,v),u,v,23,tint(0x211c32,.81+.274*cos(18*u+7*v))),f<0)
   for(const u of [0,.031,.071,.962,1])p.tube(Array.from({length:22},(_,i)=>[...seam(u,i/21),u===0||u===1?.007:.003]),u===0||u===1?0x201729:0xf3ce90,23,7)
   for(let j=0;j<3;j++)p.sphere(...seam(.045,.085+j*.071),.005,.005,.005,brass,20,7,4)
  }
  for(let i=0;i<=24;i++)p.sphere(...vest(.003,i/24,f),.0067,.0039,.0075,i%2?light:steel,20,6,4)
  for(const v of [0,.036])p.tube(Array.from({length:35},(_,i)=>[...vest(i/34,v,f),v?.002:.005]),v?0x915948:ink,23,6)
  for(let i=0;i<3;i++){
   let x=f*(.007+.018*i)
   p.tube([[x*.5,.274,.151,.002],[x,.218,.148,.004],[x,.201-.027*(i%2),.144,.005],[x,.176-.027*(i%2),.143,0]],light,20,7)
  }
  for(let i=0;i<8;i++){
   const s=i/8
   link(p,f*.093*s,.271+.111*s,.153-.034*s*s,(i%2)*1.24,-.27,.52,i%2?steel:light)
  }
 }
 // Centre back seam and buckles leave the shoulder blades free.
 p.tube([[0,.121,-.131,.003],[0,.262,-.165,.003],[0,.395,-.148,.002]],0x847180,23,6)
 for(let y of [.161,.205]){
  p.tube([[-.067,y,-.135,.01],[0,y,-.163,.012],[.067,y,-.135,.01]],black,23,8)
  p.box(0,y,-.172,.032,.022,.005,brass,20)
 }
 }
 p.bone=0;p.wind=-4
 p.rings(0,0,0,[[-.096,0,0],[-.063,.168,.109],[.014,.195,.132],[.079,.178,.122],[.147,.151,.116]],cloth,23,25)
 p.wind=0
 for(let i=0;i<3;i++){
  const y=.137-i*.034,w=.166+i*.009
  p.matrix(0,y,0,.017,0,i===0?.062:i===1?-.091:.128,1,()=>{
   band(p,0,w,.035,job===2?0xdbcfc1:leather,.793,23,30)
   for(let j of both)band(p,j*.014,w+.001,.0032,i===1?0x9c5133:0xcc9669,.793,20,25)
   for(let j=0;j<11;j++){
    let a=j*TAU/11
    p.sphere(w*sin(a),0,w*.791*cos(a),.004,.004,.004,brass,20,6,4)
   }
  })
 }
 p.box(-.021,.102,.148,.073,.053,.013,black,23)
 for(let s of both){
  p.box(-.021+s*.034,.102,.155,.006,.051,.008,light,20)
  p.box(-.021,.102+.024*s,.155,.071,.006,.008,brass,20)
 }
 p.box(.001,.102,.159,.049,.005,.004,light,20)
 for(let f of both){
  p.bone=f<0?19:20
  for(let j=0;j<(f<0?2:1);j++){
   let len=.351+.098*j+.102*(f>0)
   let pt=(u,v)=>[.024*u+f*(.038+j*.067)+f*v*.039,-len*v+.019*abs(u)*v**5,-.074-.087*v+.042*j+.022*sin(v*5)]
   p.grid(4,12,(u,v)=>p.v(...pt(2*u-1,v),u,v,23,leather))
   for(let s of both)p.tube(Array.from({length:11},(_,i)=>[...pt(s*.91,i/10),.0028]),s===-1?0xa34c26:brass,20,6)
   for(let j of [.108,.184,.914])p.sphere(...pt(0,j),.006,.006,.005,steel,20,6,4)
  }
 }
 if(job===2)splitSash(p)
 else if(job===1)scabbards(p)
 else collar(p)
}
function legs(p,f){
 let b=f<0?10:13
 p.bone=b;p.wind=-4
 const rows=[[-.439,.065,.07],[-.391,.089,.092],[-.371,.104,.097],[-.359,.097,.101],[-.332,.104,.107],[-.305,.103,.098],[-.246,.108,.107],[-.127,.115,.125],[-.071,.11,.123],[.014,.103,.105],[.063,.084,.091],[.091,.036,.039]]
 p.grid(32,rows.length-1,(u,v,i,j)=>{
  const [y,a,d]=rows[j],h=u*TAU,puff=1+.027*sin(5*h+4*v)+.013*cos(h*8-5*v)
  wash(p,sin(h)*a*puff,y+.014*sin(h*2.1)*sin(v*PI),d*cos(h)*puff,360+39*v+7*cos(h),396+7*sin(h)-17*v, tint(0xfff6ff,1.14+.181*sin(h*4+1.7*v)+.12*cos(h)))
 })
 p.wind=0
 const piping=(u,t)=>{
  let a=.64+.179*cos(t*3.141)+u*.268
  let d=.112+.018*t
  return [f*d*sin(a),-.342+.364*t+.023*t**6+.018*u*u*(1-t)**5,d*cos(a)]
 }
 p.grid(8,10,(u,v)=>p.v(...piping(u*2-1,v),u,v,23,tone(0xe5c6bf,white,v)),f<0)
 for(let s of [-.99,.34,.99])p.tube(Array.from({length:14},(_,i)=>[...piping(s,i/13),.0037]),s<.9?iron:0xbfa092,23,6)
 if(f<0)for(let i of [0,1,2]){
  let y=-.09-.059*i,w=.131-.003*i
  p.matrix(0,y,0,.012,0,.136-.24*(i===2),1,()=>{
   band(p,0,w,.035,black,1,23)
   for(let s of both)band(p,s*.016,w+.001,.0027,0xaa6349)
   p.sphere(-w,0,0,.006,.005,.005,light,20,7,4)
  })
 }
 p.bone=b+1
 p.rings(0,0,0,[[-.461,.057,.065],[-.352,.062,.064],[-.263,.069,.073],[-.143,.08,.087],[-.07,.074,.077],[.018,.078,.079],[.065,.049,.057]],cloth,23,20)
 p.sphere(0,-.008,.026,.105,.103,.089,iron,23,21,11)
 for(let y of [-.087,-.125,-.361])band(p,y,y<-.3?.073:.086,.031,black,1.073,23)
 // Riveted greave with a centre ridge and hinged black leather knee.
 const plate=(u,v)=>{
  const a=u*(1.297-.26*sin(v*PI)),s=.068+.021*v
  return [sin(a)*s,-.383+.286*v+.026*abs(u)*v,(cos(a)+.117-.118*abs(u))*s+.009]
 }
 p.grid(14,12,(u,v)=>p.v(...plate(u*2-1,v),u,v,20,tone(0x403849,0x998887,clamp(v*.671+.296*sin(u*9)))),false)
 for(let s of [-1,0,1])p.tube(Array.from({length:13},(_,i)=>[...plate(s,i/12),.0036]),s?iron:0xdbcec0,20,6)
 for(let s of both){
  for(let j=1;j<6;j++)p.sphere(...plate(s*.67,j/6),.0046,.005,.0046,black,0,7,4)
  p.sphere(s*.098,-.018,.022,.014,.031,.032,steel,20,11,6)
  p.sphere(s*.111,-.018,.022,.007,.011,.011,light,20,9,6)
 }
 p.rings(0,-.008,.069,[[-.089,0,0],[-.072,.067,.033],[-.017,.104,.062],[.057,.094,.057],[.065,.082,.048],[.062,0,0]],0x897b76,20,12,1,1,0,([x,y,z])=>[x,y+.014*abs(x)*10,z])
 for(let s of both)for(let y of [0,.039])p.sphere(.062*s,y,.11,.007,.007,.007,iron,20,8,5)
 band(p,-.335,.087,.071,iron,1.025)
 band(p,-.335,.089,.03,teal,1.025,21)
 for(let s of both)p.sphere(.085*s,-.335,0,.009,.026,.026,steel,20,11,6)
 p.bone=b+2
 const rows2=[[-.116,.085,.157,0,.066],[-.103,.087,.159,0,.066],[-.081,.087,.161,0,.068],[-.072,.086,.159,0,.067],[-.04,.084,.151,0,.066],[-.02,.075,.128,0,.049],[.017,.068,.092,0,.017],[.063,.064,.068],[.071,0,0]]
 p.rings(0,0,0,rows2.map((v,i)=>[...v.slice(0,3),v[3]||0,v[4]||0,i<2?ink:i===2?0x6d514b:cloth]),cloth,23,24)
 for(let j=0;j<3;j++){
  let y=.021-.02*j,z=.04+.045*j
  p.tube([[-.069,y-.046,z,.011],[-.042,y,z,.012],[0,y+.008,z,.012],[.042,y,z,.012],[.069,y-.046,z,.011]],j===2?steel:iron,20,9)
 }
 p.box(0,.018,.111,.043,.008,.071,0xb5a698,20)
}
function demon(p,job){
 const pale=job===1,red=pale?0xfeead3:job===2?0xdb2419:blood
 p.bone=7
 // Painted triceps and biceps sampled separately, not mirrored on normals.
 const rows=[[-.324,.04],[-.29,.062],[-.222,.067],[-.161,.081],[-.107,.066],[-.069,.087],[.007,.093],[.061,.062],[.078,0]]
 p.grid(28,rows.length-1,(u,v,i,j)=>{
  const a=u*TAU,[y,r]=rows[j],b=cos(a)
  if(pale)return p.v(r*sin(a),y,r*b+.015*sin(2*v*PI),u,v,0,tint(red,.902+.074*b+.038*sin(a*5+2*v)))
  wash(p,r*sin(a),y,r*b+.015*sin(2*v*PI),590+14*sin(a)+21*(1-v),231-46*v+4*cos(3*a),tint(0xffddd7,1.256+.198*b))
 })
 p.tube([[.061,-.102,.015,.013],[.079,-.169,.006,.016],[.052,-.249,.018,.01],[.046,-.27,.014,.001]],red,0,9)
 p.tube([[-.009,-.101,.053,.026],[.015,-.163,.061,.032],[.009,-.227,.062,.022],[.001,-.267,.042,.003 ]],pale?0xffecd9:0xdd3023,0,12)
 p.grid(32,15,(u,v)=>{
  const h=(v-.5)*PI,a=u*TAU,R=.09*cos(h)
  if(pale)return p.v(.009+R*sin(a),.006+.091*sin(h),R*cos(a),u,v,0,tint(red,.778+.203*v+.069*cos(3*a+v)-.028*sin(9*a+3*v)))
  wash(p,.009+R*sin(a),.006+.091*sin(h),R*cos(a),567+9*cos(a)+14*v,204-21*v+6*sin(a),tint(white,1.122+.18*cos(3*a-.51*h)))
 })
 shackle(p,-.058,.106,.078,job)
 p.bone=8
 p.rings(0,0,0,[[-.297,.048],[-.247,.05],[-.163,.068],[-.105,.077],[-.045,.073],[.007,.062],[.03,.046]],red,0,24)
 for(let i=0;i<7;i++){
  let a=i*TAU/7
  p.matrix(0,0,0,0,a,0,1,()=>p.tube([[0,-.04,.064,.012],[.01,-.086,.067,.017],[-.006,-.15,.057,.018],[-.007,-.218,.045,.006]],pale?(i%2?0xfff7eb:0xe6bba5):i%2?0xe13924:0xa9151c,0,8))
 }
 // Interlaced double wrap. Oval links alternate orientation around the cuff.
 for(let j=0;j<2;j++)for(let i=0;i<22;i++){
  const a=i*TAU/18+j*2,y=-.017-.0061*i-.029*j,r=.073+.008*sin(a*2)+.009*j
  p.matrix(sin(a)*r,y,cos(a)*r,0,a,-1.69,1,()=>link(p,0,0,0,i%2?1.243:-.08,.013,.886,0x93878a))
 }
 shackle(p,-.228,.093,.087,job)
 for(let s of both)p.sphere(.09*s,-.228,0,.013,.025,.025,iron,20,11,6)
 p.bone=9
 p.rings(0,0,0,[[-.115,.018,.05],[-.086,.039,.071],[-.058,.046,.065],[-.025,.045,.054],[0,.043,.047],[.035,.043,.05]],red,0,22)
 // Four hooked fingers + opposable thumb and a dark nail on each, visible
 // from behind the shoulder and the side.
 for(let i=0;i<4;i++){
  let z=.053-i*.034,l=[.183,.194,.189,.17][i],s=.023-i*.0013,d=(1.53-i)*.015
  p.tube([[.021,-.047,z*.84,.014],[.03,-.083,z,s],[.023,-.111,z+d*.46,s],[.005,-.143,z+d,s*.832],[-.032,-l+.013,z+d,s*.58],[-.056,-l,z+d*.92,0]],i===0&&!pale?0xeb3d28:red,0,10)
  p.tube([[.014,-.139,z+d,.009],[-.012,-l+.017,z+d,s*.51],[-.03,-l+.005,z+d,.009],[-.056,-l-.006,z+d,0]],pale?0xa78576:wine,20,8)
  p.tube([[.046,-.019,z*.4,.001],[.043,-.074,z,.005],[.03,-.108,z+d*.45,.001]],pale?0xfff3eb:0xff6240,0,6)
 }
 p.tube([[-.029,-.023,.023,.028],[-.054,-.039,.056,.026],[-.071,-.07,.072,.021],[-.073,-.109,.065,.016],[-.061,-.126,.054,.002]],red,0,11)
 for(let j=0;j<3;j++){
  p.bone=16+j
  for(let i=0;i<3;i++)link(p,0,-i*.032,0,i%2===(j%2)?.131:1.513,0,1.061)
 }
}
function shackle(p,y,r,w,job){
 const gold=job===1
 band(p,y,r,w,gold?0xcb7836:0x59484c)
 for(let s of both)band(p,y+s*w*.418,r+.003,.014,iron)
 band(p,y,r+.002,w*.344,gold?0xf5a833:0x066659)
 band(p,y,r+.003,w*.229,gold?0xffc85b:0x026452,1,21)
}
function bind(p,passenger,job){
 p.bone=4
 p.rings(0,0,0,[[-.33,.037],[-.26,.051],[-.214,.06],[-.151,.065],[-.105,.059],[-.061,.078],[.008,.086],[.061,.059],[.074,0]],skin,0,22)
 p.grid(24,14,(u,v)=>{
  const h=(v-.5)*PI,a=u*TAU,R=.084*cos(h)
  if(job)return p.v(-.005+R*sin(a),.004+.084*sin(h),R*cos(a),u,v,0,tint(skin,.899+.098*v+.046*cos(5*a+h)))
  wash(p,-.005+R*sin(a),.004+.084*sin(h),R*cos(a),353+6*cos(a)+15*v,232-28*v+5*sin(a),tint(white,1.139+.157*cos(3*a-.611*h)))
 })
 p.sphere(.004,-.167,.045,.048,.081,.037,0xe37b53,0,16,10)
 for(let y of [-.131,-.209,-.261])band(p,y,.072-.016*(y===-.261),.043,black,1.074,23)
 for(let y of [-.145,-.226])band(p,y,.074,.009,0xc1ab9f,1.04)
 for(let s of both){
  p.tube([[-.052,-.104,s*.028,.016],[-.071,-.151,s*.037,.017],[-.069,-.232,s*.014,.019],[-.05,-.261,0,.013]],iron,20,10)
  p.sphere(-.087,-.166,.03*s,.007,.008,.007,light,20,9,5)
 }
 p.bone=5
 p.rings(0,0,0,[[-.29,.041],[-.23,.044],[-.161,.051],[-.091,.063],[-.038,.064],[.012,.05]],0xe8c7ba,23,19)
 for(let i=0;i<8;i++){
  let y=-.109-i*.022
  p.matrix(0,y,0,.14,-.1,.16*(i%2?1:-1),1,()=>band(p,0,.064-i*.0025,.028,i%3===0?0xc9a7a5:0xeacac1,1,23))
 }
 band(p,-.051,.073,.092,black,1,23)
 p.tube([[-.051,.011,0,.02],[-.07,-.052,0,.024],[-.065,-.093,.004,.02],[-.051,-.132,.014,.002]],iron,20)
 p.sphere(-.086,-.052,0,.012,.012,.012,steel,20)
 hands(p,0,-1,passenger)
}
export function cleaver(p,tier,job){
 if(job===1)return lightSword(p)
 const wild=job===2
 p.wind=1;p.bone=21
 const trim=wild?0x42142c:[0x3a3e61,0x617596,0x74548a,0xad3541,0xcca050][tier]||iron
 const edge=wild?0xe64933:[0xf1dfc7,0xcee4ff,0xb398ff,0xeb8671,0xffdd7e][tier]
 p.rod([0,0,-.238],[0,0,.168],.027,leather,23,13)
 for(let j=0;j<14;j++)p.rod([0,0,-.212+j*.027],[0,0,-.201+j*.027],.028,0xc3a197,23,9)
 p.rod([0,0,-.251],[0,0,-.198],.045,steel,20,10,.036)
 p.rod([0,0,-.264],[0,0,-.246],.021,trim,20,10,.034)
 const len=1.282+tier*.018+(wild?.077:0)
 // Broad, flat spine; sloped cutting planes and a squared, asymmetric tip.
 const tip=(s,t,f)=>{
  let w=mix(.094,.157,t)+tier*.004
  if(wild)w+=.028+.036*t-(s>0?.042*max(0,cos(t*TAU*7))**4:0)
  return [f*mix(.031,.021,t)*(abs(s)>.73?clamp((1-abs(s))/.27):1),s*w,.139+t*(len-.139-.034*s)]
 }
 for(const f of both){
  p.grid(20,18,(u,t)=>{
   const s=2*u-1
   // Register the blade directly to the painted flat of the original.
   let x=mix(252+23*s,108+72*s,t),y=mix(309+11*s,497+12*s,t)
   let refl=.933+.071*sin(t*8)+.166*sin(u*5+1)-.161*abs(s)+.097*cos(s*3.337+t*4.374)
   wash(p,...tip(s*.701,t,f),x,y,tint(wild?0xcd6b76:tier?tone(white,edge,.312):white,refl))
  },f<0)
  for(let s of both)p.grid(3,wild?84:14,(u,t)=>p.v(...tip(s*(.699+.301*u),t,f),u,t,20,tint(edge,1.073+.17*cos(t*9)-.21*u)),s*f<0)
  if(f===1)p.face(tip(-.714,1,-1),tip(.724,1,-1),tip(.724,1,1),tip(-.714,1,1),0x615253,20)
  for(let s of both){
   p.tube([[.032*f,.087*s,.128,.012],[.038*f,.027*s,.182,.013],[.037*f,-.089*s,.282,.013]],trim,23,9)
   p.sphere(.039*f,s*.039,.162,.012,.012,.012,light,20,9,5)
  }
  // Ferrules and cutting bevels remain visible from the trailing camera.
   for(const s of both){
    p.tube([[.031*f,.054*s,.196,.006],[.033*f,.065*s,.293,.004],[.026*f,.071*s,.698,.002],[.024*f,.085*s,1.151,.0]],tint(trim,1.19),20,6)
   }
   p.tube([[.025*f,-.107,len-.021,.005],[.027*f,0,len-.024,.006],[.026*f,.112,len-.061,.003]],tint(edge,.607),20,7)
   if(wild)for(let i=0;i<7;i++){
    const z=.221+.155*i,x=f*(.034-.00125*i),s=i%2?-1:1
    p.tube([[x,-.011*s,z,.009],[x,.029*s,z+.053,.012],[x,.008*s,z+.099,.009],[x,.011*s,z+.158,.007]],0xe31c31,21,8)
    p.tube([[x,s*.029,z+.053,.009],[x,s*.071,z+.094,.005],[x,s*.055,z+.121,.004],[x,s*.109,z+.183,.0]],0xfd613b,21,7)
   }
   else if(tier)for(let i=0;i<tier;i++){
   let z=.42+.072*i
   p.tube([[.033*f,.041,z,.002],[.034*f,0,z+.039,.006],[.033*f,-.041,z,.002]],edge,21,6)
  }
 }
 p.box(0,0,.117,.069,.18,.069,trim,20)
 p.wind=0
}
export function swordman(p,pos,joints,tier,job,passenger){
 pos[4].x=-.193;pos[7].x=.193
 pos[5].y=pos[8].y=-.307
 pos[6].y=pos[9].y=-.282
 pos[16].set(.083,-.214,-.018);joints[16]=8
 for(let j of [17,18])pos[j].set(0,-.096,0)
 crest(p,job);trunk(p,job)
 for(let f of both)legs(p,f)
 bind(p,passenger,job);demon(p,job)
 if(job===2)wildArm(p)
 if(!passenger)cleaver(p,tier,job)
}

import {PI,TAU,sin,cos,tint} from './math.js'
const dark=0x352635, brass=0xb57948, silver=0xc8cddc, gold=0xeab354
// Ornamental silhouettes and chased surfaces for the starter weapons.
// Keep the local Z convention used by the trails and the support-point sampler.
export function sixStar(p,f,end,steel,band,gem,fire){
 p.rings(0,0,0,[[-.124,0,0,0,-.038],[-.119,.026,.034,0,-.037],[-.108,.028,.037,0,-.037],[-.082,.027,.031,0,-.028],[-.038,.022,.027,0,-.013],[.012,.025,.031,0,.007],[.047,.027,.039,0,.017]],0xffd5a0,73,18,1,1,PI)
 p.rings(0,0,0,[[-.128,0,0,0,-.039],[-.124,.024,.034,0,-.038],[-.116,.032,.039,0,-.038],[-.11,.031,.039,0,-.038],[-.108,.028,.037,0,-.038]],0xfde5c7,74,22,1,1,PI)
 for(let x of [-1,1]){
  p.sphere(x*.028,-.088,-.028,.005,.011,.01,band,20,11)
  p.tube([[x*.014,-.112,-.006,.003],[x*.019,-.097,-.014,.004],[x*.017,-.079,-.021,.004],[x*.016,-.061,-.014,0]],gold,20,7)
  p.tube([[x*.024,.061,-.024,.006],[x*.029,.077,-.035,.012],[x*.021,.116,-.051,.008],[x*.016,.128,-.066,0]],band,20,8)
 }
 p.tube([[0,-.028,.007,.009],[0,-.041,.071,.008],[0,-.029,.099,.008],[0,.036,.119,.007]],band,20,10)
 const blue=0x545370,edge=0xffdc8c
 p.rod([0,.085,-.033],[0,.085,.157],.037,blue,20,20)
 p.rod([0,.085,.145],[0,.085,end],.033,tint(steel,.91),20,22,.028)
 p.rod([0,.085,-.046],[0,.085,-.026],.04,band,20,20)
 p.rod([0,.085,-.047],[0,.085,-.044],.031,dark,20,16)
 p.sphere(0,.086,-.048,.021,.022,.006,brass,20,12,8)
 p.sphere(0,.086,-.055,.01,.012,.005,gem,fire)
 p.rod([0,.121,-.01],[0,.116,end-.022],.009,band,20,10,.005)
 p.rod([0,.085,end-.033],[0,.085,end-.009],.033,band,20,22)
 p.rod([0,.085,end-.012],[0,.085,end+.003],.035,steel,20,22)
 p.rod([0,.085,end+.003],[0,.085,end+.006],.022,0x151024,0,22)
 p.rod([0,.052,.122],[0,.052,end-.05],.013,blue,20,14,.008)
 // A separate flute for each chamber, with steel lips and brass pins.
 p.rod([0,.059,.01],[0,.059,.144],.053,tint(steel,.65),20,24)
 for(let i=0;i<6;i++){
  const x=.045*sin(i*PI/3),y=.045*cos(i*PI/3)
  p.rod([x,.059+y,.021],[x,.059+y,.119],.019,i%2?band:steel,20,14)
  p.rod([1.35*x,.059+y*1.35,.029],[1.35*x,.059+y*1.35,.102],.0068,dark,20,8,.006)
  p.sphere(x*.79,.059+.79*y,.006,.011,.01,.007,gold,20,9)
  p.sphere(x*.79,.059+.79*y,.001,.006,.006,.004,dark,20,8)
  p.sphere(x*.79,.059+.79*y,.144,.013,.013,.004,dark,20,10)
 }
 for(let z of [.014,.12]){
  p.rod([0,.059,z],[0,.059,z+.014],.066,band,20,24)
  p.rod([0,.059,z+.003],[0,.059,z+.006],.067,edge,20,24)
 }
 for(let j of [-1,1]){
  p.rod([.031*j,.085,.137],[.027*j,.085,end-.019],.0046,gem,fire,9)
  p.tube([[.042*j,.103,.123,.006],[.035*j,.105,.155,.009],[.031*j,.092,.214,.005],[.031*j,.083,.264,0]],gold,20,9)
  p.tube([[.043*j,.032,.009,.007],[.068*j,.066,.002,.009],[.058*j,.092,.009,.008],[.037*j,.108,.036,0]],brass,20,9)
 }
 p.tube([[0,.111,end-.066,.004],[0,.132,end-.041,.009],[0,.113,end-.028,.004]],brass,20,8)
 p.sphere(f*.054,.064,.071,.014,.026,.026,band,20)
 p.sphere(f*.063,.064,.071,.009,.015,.017,gem,fire)
}
export function wand(p){
 const z=.925,bright=0xffeb9e
 // The moon is a band of chased metal seen along X. A pinched cross
 // section gives both sides a sharp light edge even on a moving staff.
 function moon(a,span,r,w,C,B,x,stretch=0){
  let row=[[.74,-.67,B],[1,.13,C],[.75,.71,B],[.22,1,C],[-.22,1,C],[-.82,.71,B],[-1,.15,C],[-.73,-.71,B],[0,-1,C],[.74,-.67,B]]
  p.grid(row.length-1,47,(u,v,i)=>{
   let t=a+v*span,k=sin(PI*v)**.71
   const [dx,h,c]=row[i],rad=r+(h*w+stretch)*k
   p.v(x+.024*dx*k,cos(t)*rad-.018,z+sin(t)*rad,u,v,20,c)
  })
  for(let f of [-1,1]){
   let pts=[]
   for(let j=0;j<=27;j++){
    let v=j/27,t=a+span*v,k=sin(PI*v)**.74,rad=r+(stretch-.59*w)*k
    pts.push([x+f*.022*k,cos(t)*rad-.018,z+sin(t)*rad,.0036*k])
   }
   p.tube(pts,B,20,6)
  }
 }
 moon(.651,4.742,.172,.037,0xcb782a,bright,0,.01)
 moon(4.132,3.024,.118,.021,0x8a6e87,0xffebb9,.005,.011)
 for(let f of [-1,1]){
  for(let a of [2.455,3.084,3.713]){
   let y=.191*cos(a)-.018,u=z+.191*sin(a)
   p.sphere(.021*f,y,u,.007,.016,.016,0x914619,20)
   p.sphere(.027*f,y,u,.007,.011,.011,gold,20)
  }
  p.tube([[0,0,.59,.009],[.025*f,.016,.667,.032],[.034*f,-.053,.707,.022],[.025*f,-.126,.723,.009],[.013*f,-.158,.678,.001]],gold,20,10)
  p.tube([[0,0,.589,.003],[.038*f,-.015,.651,.009],[.039*f,-.053,.711,.005],[.021*f,-.11,.73,0]],bright,20,8)
 }
 p.rod([0,0,.541],[0,0,.674],.028,brass,20,14,.047)
 for(let i=0;i<4;i++)p.rod([0,0,.559+i*.037],[0,0,.567+i*.037],.038+i*.006,gold,20,16)
 p.tube([[0,0,.639,.024],[0,.014,.691,.043],[0,.121,.766,.024],[0,.157,.859,0]],brass,20,10)
 // Amethyst compass suspended by four gold wires.
 const corner=(i,f)=>{
  let t=TAU*i/8,r=i%2?.034:i%4?.107:.094
  return [0,cos(t)*r*f,z+sin(t)*r*f]
 }
 for(let i=0;i<8;i++){
  const a=corner(i,1),b=corner(i+1,1)
  if(i%2===0){
   p.sphere(...a,.007,.008,.008,bright,20)
   p.rod(a,[0,a[1]*1.22,z+(a[2]-z)*1.47],.003,gold,20,7)
  }
  p.rod(a,b,.0026,bright,20,7)
  for(let f of [-1,1]){
   let A=corner(i,.76),B=corner(i+1,.76);A[0]=B[0]=f*.012
   p.face(a,b,B,A,i%2?0x8a49ba:0xffdffc,20)
   p.face(A,B,[f*.041,0,z],null,i%2?0xd7a1ff:0x914bf9,21)
   p.rod([f*.042,0,z],A,i%2?.0009:.0025,0xffeaff,21,5,.0001)
  }
 }
 p.sphere(0,0,z,.047,.02,.02,0xffeeff,21,14,9)
}
export function hilt(p){
 p.rod([0,0,-.198],[0,0,.147],.026,0xffeaee,78,18)
 // One wound strip, tapering into the pommel.
 const pts=[]
 for(let j=0;j<=102;j++){
  const a=j*TAU/13
  pts.push([.026*cos(a),.026*sin(a),-.169+j*.00282,.003])
 }
 p.tube(pts,0xc9834d,20,6)
 p.rod([0,0,-.178],[0,0,-.149],.035,gold,20,17)
 p.rod([0,0,.084],[0,0,.108],.035,silver,20,17)
}


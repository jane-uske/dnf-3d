import {TAU,PI,sin,cos,abs,smooth,tint} from './math.js'
const ivory=0xffe6b4,brass=0xb37932,gilt=0xffd471,leaf=0x629445,red=0xc12419,green=0x247465
// The stems turn through the locks. The bells hang free from the pinned ends.
export function garland(p,ink){
 const sides=[-1,1]
 for(const f of sides){
  for(let i=0;i<7;i++){
   const q=i/6,x=.04-.04*q,z=.031-.126*q
   ink([[x,.21,z,.014],[x-.024,.246,z+.023,.024],[f*.058,.229,z+.011,.029],[f*.09,.191,z-.001,.022],[f*.104,.13,z-.019,.015],[f*.106,.095,z-.061,0]],[f*.8,1,1],.61+.367*q,9,3)
  }
  ink([[.024,.237,.03,.019],[.044*f,.219,.089,.032],[.083*f,.182,.092,.028],[.117*f,.147,.068,.016],[.123*f,.098,.061,.007],[.105*f,.071,.057,0]],[f,.6,1],.77)
  ink([[.02,.236,.046,.021],[.052*f,.218,.097,.023],[.086*f,.17,.092,.01],[.102*f,.134,.079,.005],[.096*f,.079,.079,0]],[0,.735,1],.516)
  const band=Array.from({length:14},(_,i)=>{
   const a=i*.231
   return [f*.112*sin(a),.235-.065*sin(a)+.007*cos(3*a),.078*cos(a)-.018,.006]
  })
  p.tube(band,brass,20,7)
  for(let j=0;j<11;j++){
   const a=.273*j+.108,[x,y,z]=band[j+1]
   p.matrix(x+.004*f,y+.005,z,.11,f*a,(j%2?-1:1)*.71,1,()=>{
    p.sphere(0,.002,.003,.012,.026,.009,j%2?0x4c7828:leaf,23,8,5)
    p.tube([[0,-.016,.01,.001],[0,.009,.015,.002],[0,.03,.009,0]],gilt,20,5)
   })
  }
 }
 // Seven small bells and a crescent on the braid side.
 for(let j=0;j<7;j++){
  const X=-.116+.021*cos(j*2.734),Z=.028+.042*sin(j*2.734)
  const Y=.152+.017*cos(j*4.97)
  p.tube([[-.086,.205,.037,.005],[X,.205-.004*j,Z,.004],[X-.005,Y+.008,Z,.002]],leaf,23,6)
  p.rings(X-.005,Y,Z,[[-.016,.014],[-.011,.012],[.002,.013],[.01,.009],[.013,.004]],ivory,75,10,1,1,0,([x,y,z],a,i)=>[x,y+(i===0?.004*sin(a*5):0),z])
  p.sphere(X-.005,Y-.014,Z,.007,.009,.006,gilt,20,8,5)
 }
 p.tube(Array.from({length:13},(_,j)=>{
  const a=PI*(.42+j/8)
  return [-.083+.021*cos(a),.201+.024*sin(a),.084+.015*cos(a),.001+.007*sin(PI*j/12)]
 }),gilt,20,8)
 p.sphere(-.092,.209,.094,.008,.008,.005,0xfff9cc,21,7,5)
}

export function ribbon(p,x,y,z,k=1){
 p.matrix(x,y,z,0,.118,.14,k,()=>{
  for(const f of [-1,1]){
   p.tube([[.002*f,0,0,.005],[.027*f,.018,.003,.014],[.041*f,.012,.004,.015],[.031*f,-.003,.007,.014],[.006*f,0,.004,.006]],red,23,8)
   p.tube([[0,-.004,0,.007],[.023*f,-.023,.009,.011],[.033*f,-.054,.012,.014],[.047*f,-.079,.018,.008],[.04*f,-.098,.024,0]],red,23,7)
  }
  p.sphere(0,0,.008,.017,.019,.012,gilt,20,12,8)
  p.sphere(0,.001,.016,.011,.014,.008,0x15b89f,20,9,7)
  p.sphere(-.003,.006,.023,.004,.004,.002,0xe2ffee,21,7,4)
 })
}

export function mantle(p){
 p.bone=1
 for(const f of [-1,1]){
  const pt=(u,v,r=0)=>{
   const a=PI*(.049-.068*v+u*(.92+.111*v))
   const w=.088+.185*v+.012*sin(21*a)*v+r
   return [f*w*sin(a),.431-.133*v*v-.069*abs(cos(a))+.022*sin(a*4.3+.42)*v,.006+cos(a)*(.112+.047*v+.017*sin(a*9)*v+r)]
  }
  p.grid(41,11,(u,v)=>{
   const h=1+(.14*sin(u*34)+.08*cos(u*49))*v
   p.v(...pt(u,v),u,v,75,tint(ivory,h))
  })
  for(const [v,r,col] of [[1,.009,brass],[.976,.005,gilt],[.88,.004,brass],[.846,.003,gilt]])p.tube(Array.from({length:38},(_,i)=>[...pt(i/37,v,.004),r]),col,20,7)
  for(let j=0;j<9;j++){
   const u=(j+1)*.1
   p.tube([[...pt(u-.04,.818,.006),.002],[...pt(u-.016,.76,.007),.005],[...pt(u,.63,.006),.005],[...pt(u+.02,.752,.006),.004],[...pt(u+.04,.818,.006),.002]],brass,20,5)
   p.sphere(...pt(u,.812,.009),.009,.01,.007,j%2?gilt:green,20,7,4)
  }
 }
 ribbon(p,0,.402,.13,1.19)
}

export function hem(p){
 p.bone=0
 const skirt=(u,v,r=0)=>{
  const a=TAU*(u-.5),f=.049*sin(13*a+.61*v)+.019*sin(18*a-v*2.7),h=.76**(1-v)
  const shape=1+f*(.61+.57*v)
  return [(r+.18+.179*v**1.61)*shape*sin(a),.055-.766*v+.021*cos(a*8)*v,(r+.132+.168*v**1.31)*shape*cos(a)+.019*h]
 }
 p.grid(96,17,(u,v)=>{
  const a=TAU*(u-.5)
  const under=smooth(.017,.36,v)*.393>abs(a)
  p.v(...skirt(u,v),u*2.81,v,under?75:23,tint(under?ivory:green,.965+.163*sin(13*a+.61*v)+.049*sin(a*7-v*5)))
 })
 for(const [t,r,col] of [[.844,.008,brass],[.862,.006,gilt],[.968,.013,brass],[.983,.007,gilt],[.999,.005,0x18372c]]){
  p.tube(Array.from({length:109},(_,i)=>[...skirt(i/108,t,.004),r]),col,20,7)
 }
 for(let j=0;j<24;j++){
  let u=j/24
  p.tube([[...skirt(u-.017,.906,.012),.002],[...skirt(u-.008,.92,.012),.006],[...skirt(u,.949,.012),.006],[...skirt(u+.008,.92,.012),.006],[...skirt(u+.017,.906,.012),.002]],gilt,20,6)
  p.sphere(...skirt(u,.899,.01),.008,.013,.009,brass,20,6,5)
 }
 for(const f of [-1,1]){
  p.tube(Array.from({length:17},(_,j)=>[...skirt(.5+f*.063*smooth(.017,.36,j/16),j/16,.005),.006]),gilt,20,7)
 }
 p.hoop(.11,.082,.106,.044,.006,gilt,20,21)
 for(let j=0;j<3;j++){
  p.matrix(.071+j*.018,.056,.114+j*.004,0,.05,.093+j*.191,1,()=>{
   p.hoop(0,0,0,.013,.004,brass,20,12)
   p.box(0,-.044,0,.009,.071,.011,gilt,20)
   p.box(.008,-.064,0,.02,.012,.013,gilt,20)
  })
 }
}

export function letter(p){
 // Folded flap and a red seal, held in her left hand.
 p.bone=9
 p.matrix(0,-.112,.019,-1.239,.031,-.046,1,()=>{
  p.box(.012,-.045,.011,.206,.129,.007,0xffe1a9,0)
  for(let f of [-1,1]){
   p.rod([.012+f*.101,.017,.017],[.012,-.058,.017],.0026,0xab7344,23,5)
   p.rod([.012+f*.101,-.107,.017],[.012,-.059,.017],.0019,0xb98551,23,5)
  }
  p.sphere(.012,-.061,.018,.021,.019,.007,0xdd1e18,23,10,6)
  p.hoop(.012,-.061,.026,.012,.002,gilt,20,10)
 })
}

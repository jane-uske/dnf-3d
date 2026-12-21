// The hill witch wears a silver tiara. A jagged halo distinguishes Flore,
// where ice has grown into the metalwork of the old lamp-keeper's crown.
import {TAU,PI,sin,cos,tone,smooth} from './math.js'
import {strand} from './visage.js'
import {jewel} from './coven.js'
const sides=[-1,1]
const white=0xfffbf1,shade=0x727ebb,pearl=0xcddff6,steel=0x696e93,navy=0x173c88,azure=0x1e78d8,deep=0x1c1b35,ice=0x6cdafe
function crescent(p,f,a,b,c,r,d=.005,base=steel){
 const here=(v,w)=>[f*v[0],v[1],v[2],w,w*.47]
 p.tube([here(a,r*.571),here(b,r),here(c,0)],base,20,9,1,1,[b[1]-a[1],f*(a[0]-b[0]),0])
 const light=(v,w)=>[f*v[0],v[1],v[2]+.41*w,w*.21]
 p.tube([light(a,r*.639),light(b,r+d),light(c,0)],pearl,20,6)
}
export function circlet(p,boss){
 p.bone=2
 p.rings(0,0,-.008,[[.177,.098,.096,0,0,shade],[.211,.107,.098,0,0,pearl],[.263,.074,.085,0,-.009,white],[.281,.019,.029,0,-.017],[.284,.001,.001]],pearl,79,24,4,1)
 for(let i=0;i<8;i++){
  const s=(i-3.5)/3.5
  strand(p,[[.038*s,.254,-.01,.016],[.082*s,.203,-.103,.032],[.113*s,.053,-.16,.04],[.157*s,-.111,-.229,.047],[.24*s,-.29,-.291,.031],[.245*s,-.417,-.264,0]],0x858eb5,pearl,6,[s,.16,-1],1)
 }
 for(const f of sides){
  // Forehead frame. The band follows the brow line around the ear.
  p.tube([[0,.153,.106,.006],[.057*f,.205,.094,.014],[.098*f,.17,.049,.011],[.117*f,.189,-.019,.009],[.093*f,.211,-.089,.018],[0,.247,-.101,.012]],boss?pearl:steel,20,8)
  p.tube([[0,.149,.109,.004],[.058*f,.194,.102,.006],[.098*f,.162,.053,.004],[.118*f,.187,-.013,.003]],white,20,6)
  p.tube([[0,.164,.109,.006],[.024*f,.158,.103,.005],[.051*f,.187,.099,.002]],navy,20,6)
  if(boss)continue
  p.tube([[0,.268,.084,.002],[.034*f,.211,.111,.009],[0,.167,.116,.007]],pearl,20,8)
  for(let j=0;j<4;j++){
   const x=.036+.024*j,y=.186+.009*(j%2),z=.09-.051*j
   const l=j===0?.339:j===1?.284:.304-j*.011
   const end=x+.044
   crescent(p,f,[x-.013,y+.008,z],[x+.033,.246,z+.011],[end,l,z-.036],.018)
   crescent(p,f,[x-.006,y+.003,z],[x+.038,.231,z],[x+.065,.224,z-.012],.016,0,navy)
   p.tube([[x*f,y,z,.004],[(x+.049)*f,.238,z-.042,.006],[(x+.036)*f,.279,z-.067,0]],pearl,20,6)
  }
  p.tube([[.052*f,.195,.097,.003],[.064*f,.213,.11,.014],[.082*f,.241,.091,.008],[.088*f,.276,.069,.001]],navy,20,6)
  p.tube([[.083*f,.207,.086,.01],[.12*f,.189,.033,.015],[.138*f,.224,-.039,.008],[.134*f,.284,-.138,0]],pearl,20,7)
  p.tube([[.079*f,.193,.069,.008],[.12*f,.178,.035,.006],[.134*f,.156,.019,.002]],navy,20,6)
  p.sphere(.092*f,.19,.07,.008,.013,.011,ice,21,8,5)
 }
 if(boss){
  jewel(p,0,.196,.121,.025,.039,0x2f7be7,pearl,.57)
 }else{
  p.tube([[0,.17,.112,.007],[0,.209,.082,.039],[0,.255,.076,.016],[0,.307,.069,.001]],navy,20,8)
  jewel(p,0,.211,.116,.019,.032,azure,pearl,.83)
  p.tube([[0,.17,.117,.004],[0,.158,.111,.007],[0,.14,.103,0]],ice,20,7)
 }
}


// A short mantle, attached to the collarbone rather than the elbow, stays
// smooth while the staff hand points to the ground.
export function stole(p,boss){
 p.bone=1
 p.rings(0,0,.008,[[.268,.092,.117],[.312,.148,.131],[.366,.145,.133],[.386,.118,.131],[.406,.102,.124],[.418,.078,.074],[.432,.058,.055],[.438,.05,.049]],deep,23,22)
 p.rings(0,0,.008,[[.346,.149,.14],[.383,.133,.144],[.401,.118,.135],[.416,.096,.098],[.425,.061,.06]],deep,23,22)
 p.rings(0,0,.012,[[.365,.091,.10],[.399,.078,.076],[.41,.074,.072],[.437,.063,.059],[.446,.051,.046]],navy,20,22)
 for(const [y,r] of [[.387,.093],[.433,.068]]){
  p.rings(0,y,.012,[[-.003,r],[0,r+.004],[.004,r]],pearl,20,20)
 }
 for(const f of sides){
  // Layers dip down around the blue pendant.
  p.tube([[.136*f,.33,.052,.011],[.107*f,.327,.091,.031],[.066*f,.359,.139,.026],[.049*f,.389,.139,.013],[0,.399,.138,.008]],steel,20,7)
  p.tube([[.13*f,.377,.058,.009],[.102*f,.299,.116,.017],[.021*f,.289,.126,.013],[0,.246,.132,.008]],deep,20,8)
  p.tube([[.161*f,.364,.102,.008],[.106*f,.309,.131,.007],[.038*f,.297,.132,.006],[0,.239,.127,0]],pearl,20,6)
  p.tube([[0,.375,.157,.007],[.071*f,.363,.141,.006],[.105*f,.386,.091,.004],[.134*f,.411,.062,0]],white,20,6)
  p.tube([[0,.317,.148,.01],[.026*f,.316,.149,.014],[.059*f,.344,.138,.009],[.084*f,.351,.117,0]],steel,20,6)
  for(let i=1;i<5;i++)p.sphere(.022*i*f,.282+.004*i*i,.139-.001*i*i,.007,.008,.009,white,20,7,5)
  // Soft underlayer, collar brushwork and alternating long guard hairs.
  const l=boss?1.066:1
  p.matrix(f*.178,.338,-.014,0,0,.298*f,l,()=>{
   p.sphere(0,0,0,.128,.087,.128,pearl,75,14,7)
   p.sphere(.076*f,-.041,0,.106,.097,.126,shade,75,14,7)
  })
  const layers=boss?3:2
  for(let j=0;j<layers;j++)for(let i=0;i<19;i++){
   // The crest is smooth, the hem breaks into sweeping ivory strokes.
   const a=(i+j*.547)*TAU/19,S=sin(a),C=cos(a)
   const b=1-j/(layers-.5),noise=sin(13.52*i-.471*j+f*.753)
   const width=(.038+.016*b)*(.962+.209*noise)
   const len=(.126+.044*b+.018*noise)*(boss?1.053:1)
   p.grid(5,8,(x,v)=>{
    const q=2*x-1
    const spread=(.71+.42*sin(PI*v))*(1-smooth(.318,1,v))
    const sway=.039*sin(3.16*v-.773*noise)
    const z1=(.059+len*v)*(.67+.369*C*C)
    const dx=width*q*spread+sway*noise*.477
    const X=.182+.081*v+S*(z1+.026)+C*dx
    const Z=-.027+C*z1-S*dx
    const Y=.36+.013*noise-.057*b-.063*v*v+.084*sin(PI*.984*v+.201)+.04*S+.017*C+.026*(1-q*q)*spread
    const shine=.2+.79*sin(PI*(.122+.85*v))+.19*C-.52*q*q-.127*b
    p.v(f*X,Y,Z,x+i*.371,v,79,tone(0x756d8f,white,shine))
   },f>0)
  }
 }
 jewel(p,0,.342,.167,.027,.044,boss?ice:azure,pearl,.723)
 p.bone=2
 for(const f of sides){
  // A curl breaks up the straight side locks.
  for(let j=0;j<3;j++){
   strand(p,[[.016*f,.182,.071,.013],[.076*f,.153+.007*j,.076,.024],[.102*f,.091,.043-.02*j,.016],[(.116+.018*j)*f,.013+j*.021,.118-.042*j,.015],[.184*f,-.061+j*.043,.103-j*.046,.009],[.231*f,-.064+j*.052,.07-j*.051,0]],0x9baad4,white,7,[.4*f,.17,1])
  }
  p.tube([[.093*f,.061,.021,.004],[.097*f,.026,.05,.003],[.094*f,.007,.064,.006]],pearl,20,6)
  jewel(p,.094*f,.004,.071,.01,.016,boss?ice:azure,pearl)
 }
}
export function frostSleeve(p,f){
 p.rings(0,0,0,[[-.125,.086,.103,0,0,pearl],[-.113,.105,.108],[-.067,.108,.114],[-.006,.119,.101],[.057,.092,.113],[.081,0]],navy,72,13)
 for(let y of [-.107,-.059])p.rings(0,y,0,[[-.006,.109],[0,.116],[.007,.113]],pearl,20,13)
 for(let j=-1;j<=1;j++){
  const z=j*.066
  p.tube([[.046*f,-.059,z,.024],[.114*f,.059,z,.024],[.137*f,.132,z-.03,.009],[.174*f,.146,z-.036,.002]],steel,20,8)
 }
}


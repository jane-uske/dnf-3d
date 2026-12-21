// The five boxes have the same contact points on the floor and a common
// hinge axis. The lock, hasp, lid, letters and courier move independently.
import {T,HALF,PI,sin,cos,clamp,smooth,damp,rng,dist} from './math.js'
import {curio,catalog} from './silversmith.js'
import {Pen} from './mesh.js'
import {env} from './paint.js'
import {remaining} from './parcels.js'
import {courier} from './aviary.js'
const both=[-1,1],wax=0xce271f,oak=107,iron=108,seal=109,brass=110
const ebony=0x231b28,wheat=0xffdfa2,gold=0xffcc64,copper=0xdc8847,silver=0xc8d7f1
// Wood stain, metal, secondary highlight, stone, metal sampler.
const alloys=[
 [0xe2bc93,0xe7ebff,0xabafbd,0x5ec9c4,iron],
 [0xfff0ba,0xf4dfa4,0xffdf85,0xfe835a,brass],
 [0xf5d7bc,0xa5c6df,0xe2f8fa,0x237ce6,20],
 [0x747994,0x53c5ca,0xfbe79d,0x42eff6,20],
 [0x9a76fc,0xfff6c7,0xffdc79,0xa792ff,brass]
]
function stud(p,x,y,z,r,c){
 p.sphere(x,y,z,r*1.31,r*1.31,r*.551,ebony,iron,9,4)
 p.sphere(x,y,z+.007,r,r,r*.811,c,20,10,6)
}
// A layered stone with an opaque dark bezel and a single clear glint.
function cabochon(p,x,y,z,r,c){
 p.sphere(x,y,z,r*1.28,r*1.42,r*.794,ebony,iron,10,6)
 p.sphere(x,y,z+.021,r*1.16,r*1.31,r*.734,gold,brass,12,7)
 p.sphere(x,y,z+.037,r,r*1.17,r*.691,c,22,16,8)
 p.sphere(x-.17*r,y+.29*r,z+.038+.554*r,r*.64,r*.612,r*.129,c,21,10,6)
 p.sphere(x-.344*r,y+.503*r,z+.047+.664*r,r*.204,r*.17,r*.153,0xfffee1,21,8,5)
}
function crest(p,x,y,z,f,k,ink,scale=1){
 p.at(x,y,z,0,()=>{
  for(let j=0;j<5;j++){
   const h=.446-j*.111,b=.249+.061*j
   p.tube([[.023*f,0,0,.024],[.082*f,.057-.019*j,.027,.054,.023],[(b-.095)*f,h*.611,.011,.055,.018],[f*(b-.042),h*.841,.006,.033,.011],[b*f,h,.007,.001,.001]],j%2?ink:0xf4eabb,k===4?brass:20,8,1,1,[1,0,0])
  }
  p.tube([[.001,0,.045,.034],[.131*f,.118,.042,.027],[.129*f,.234,.042,.021],[.03*f,.211,.043,.016],[.033*f,.158,.035,.003]],gold,20,7)
 },scale)
}
function lower(p,k){
 const [wood,trim,edging,stone,m]=alloys[k],r=.479
 p.box(0,.174,0,1.872,.146,1.026,trim,m)
 p.box(0,.252,0,1.789,.127,.957,0x805842,oak)
 p.box(0,.304,0,1.691,.024,.87,0x493051,23)
 for(let f of both){
  p.box(0,.527,r*f,1.802,.529,.066,wood,oak,1,.393)
  p.box(f*.874,.527,0,.056,.528,.907,wood,oak,.728,.469)
  for(let h of [.239,.771]){
   p.box(0,h,.494*f,1.855,.088,.118,trim,m)
   p.box(0,h+.036,.563*f,1.844,.016,.013,edging,20)
   p.box(.91*f,h,0,.039,.091,1.038,trim,m)
   p.box(.939*f,h+.039,0,.016,.016,1.081,edging,20)
  }
  for(let i=0;i<2;i++){
   const X=f*(i?.821:.546),width=i?.157:.098
   // Only the outside irons cross the case. Recess the side plates.
   if(i)p.box(X,.489,0,width+.021,.511,1.064,ebony,iron)
   for(let side of both){
    if(!i)p.box(X,.489,.522*side,width+.021,.511,.036,ebony,iron)
    p.box(X,.507,.532*side,width,.501,.035,trim,m)
    for(let g of both)p.box(X+g*width*.437,.516,.556*side,.013,.447,.012,edging,20)
   }
   for(let h of [.337,.636,.784])stud(p,X,h,.558,i?.034:.026,edging)
   p.rings(X,0,.421,[[0,.088],[.058,.119],[.088,.091],[.129,.072],[.176,.117]],trim,m,10)
   p.cyl(X,.072,-.419,.093,.141,trim,m,8)
  }
  // Drop handles at each end. A bronze plate continues behind the grip.
  p.at(f*.943,.534,0,HALF*f,()=>{
   p.box(0,0,-.023,.482,.193,.064,trim,m)
   p.tube([[-.17,.016,0,.026],[-.184,-.071,.099,.029],[-.136,-.137,.143,.033],[.136,-.137,.143,.033],[.184,-.071,.099,.029],[.17,.016,0,.026]],edging,20,9)
   for(let j of both)stud(p,j*.176,.032,.024,.046,edging)
   if(k>=3)cabochon(p,0,.015,.024,.077,stone)
  })
  p.rod([f*.52,.805,-.491],[f*.764,.805,-.491],.069,edging,m,14)
  if(k>=1)p.tube([[.619*f,.267,.573,.016],[.715*f,.352,.569,.027],[.72*f,.531,.572,.016],[.619*f,.669,.572,.006]],edging,20,7)
  if(k>=2){
   p.tube([[.527*f,.752,.548,.023],[.496*f,.616,.532,.033],[.336*f,.469,.549,.036],[.21*f,.439,.539,.012]],edging,20,7)
   cabochon(p,.418*f,.353,.543,.048,stone)
  }
 }
 p.box(0,.579,.555,.389,.361,.071,trim,m)
 p.box(0,.579,.604,.307,.309,.024,ebony,iron)
 p.hoop(0,.582,.626,.146,.019,edging,20,20)
 for(let f of both)for(let j of both)stud(p,.163*f,.578+.151*j,.598,.016,gold)
 p.sphere(0,.618,.624,.051,.062,.018,0x0e0b1a,0)
 p.rings(0,.519,.624,[[-.037,.053,.021],[.062,.021,.018]],0x0e0b1a,0,9)
}


// Ribs have a boxed section with a thin polished return along each edge.
function lid(p,k){
 const [wood,trim,edging,stone,m]=alloys[k]
 const rise=.379+.032*k
 const band=(x,width,bottom,top,col,id)=>{
  for(let n of [0,1]){
   const off=n?top:bottom
   p.grid(4,36,(s,t)=>{
    p.v(x+(s-.5)*width,(rise+off)*sin(t*PI),(.499+off)*cos(t*PI),s,t,id,col)
   },!n)
   p.grid(2,36,(s,t)=>{
    const f=bottom+s*(top-bottom)
    p.v(x+(n-.5)*width,(rise+f)*sin(t*PI),(.499+f)*cos(t*PI),s,t,id,col)
   },!!n)
  }
 }
 // Local origin is the hinge, not the center of the empty space.
 p.at(0,0,.491,0,()=>{
  band(0,1.776,-.041,0,wood,oak)
  p.grid(5,28,(s,t)=>{
   p.v((s-.5)*1.641,.334*sin(t*PI),.448*cos(t*PI),s,t,23,0x58172e)
  },true)
  for(let f of both){
   p.box(0,0,.491*f,1.891,.07,.119,trim,m)
   p.box(0,.039,.536*f,1.879,.017,.03,edging,20)
   p.box(f*.855,0,0,.177,.058,.956,trim,m)
   // End boards are real semicircles so a raised lid shows both faces.
   p.grid(4,32,(s,t)=>{
    const z=.506*s*cos(PI*t),y=(rise+.012)*s*sin(PI*t)
    p.v(f*.887,y,z,.5+z*.942,.123+1.32*y,oak,wood)
   },f>0)
   band(.859*f,.171,-.014,.056,trim,m)
   band(.538*f,.102,-.004,.036,trim,m)
   for(let bx of [.801,.917,.492,.588]){
    const h=bx>.7?.061:.041
    band(f*bx,.015,h-.006,h,edging,20)
   }
   for(let n=0;n<11;n++){
    if(n===0||n===10)continue
    const a=n*PI/10
    for(let x of [.538,.856]){
     const off=x>.7?.057:.037
     p.matrix(x*f,(rise+off)*sin(a),(.499+off)*cos(a),-a,0,0,1,()=>stud(p,0,0,0,x>.7?.033:.024,edging))
    }
   }
   if(k>1){
    p.at(f*.954,.051,0,HALF*f,()=>{
     p.hoop(0,0,0,.302,.027,edging,20,21,PI)
     cabochon(p,0,.124,0,.121,stone)
    })
    crest(p,.071*f,.119,.532,f,k,edging,k>=3?1.217:.934)
   }
   if(k>=3){
    band(.223*f,.037,0,.02,edging,20)
    cabochon(p,.839*f,.154,.55,.073,stone)
    p.tube([[.492*f,.091,.46,.021],[.382*f,.215,.391,.041],[.2*f,.192,.386,.023],[.21*f,.11,.473,.007]],edging,20,7)
   }
   if(k===4)crest(p,.428*f,rise-.019,.082,f,k,edging,.936)
  }
  // Handle and centered plates.
  p.tube([[-.163,rise,.037,.034],[-.147,rise+.11,.029,.032],[-.086,rise+.129,.027,.047],[.086,rise+.129,.027,.047],[.147,rise+.11,.029,.032],[.163,rise,.037,.034]],trim,m,10)
  for(let f of both)p.sphere(.161*f,rise+.022,.034,.057,.026,.071,edging,20)
  p.box(0,.117,.483,.272,.213,.123,trim,m)
  p.rod([-.127,.041,.54],[.127,.041,.54],.038,edging,20,12)
  cabochon(p,0,.172,.542,k>=2?.116:.081,stone)
 })
}
function clasp(p,k){
 const [,trim,edging,,m]=alloys[k]
 p.box(0,-.099,0,.127,.21,.051,trim,m)
 p.hoop(0,-.193,.012,.073,.021,edging,20,19)
 for(let h of [-.047,-.096])stud(p,0,h,.039,.011,edging)
}
function pocket(p,k){
 const rand=rng(6145)
 for(let i=0;i<3+k*2;i++){
  const x=rand(-.51,.51),z=rand(-.192,.167),h=rand(.026,.107)
  p.at(x,.309+h,z,rand(-.74,.74),()=>{
   p.box(0,0,0,.323,.073,.239,i%2?0x4f3b45:0x193049,23)
   p.box(0,.039,0,.344,.023,.252,wheat,22)
   p.box(0,.064,0,.04,.033,.265,wax,23)
  })
 }
 for(let i=0;i<134;i++){
  let x=rand(-.662,.648),z=rand(-.327,.333)
  p.matrix(x,.513+rand(-.076,.044),z,rand(-.31,.29),rand(0,6),rand(-.466,.415),1,()=>{
   p.cyl(0,0,0,.074,.021,i%7===0?silver:gold,20,12)
  })
 }
 p.tube([[-.57,.562,.018,.071],[-.316,.608,-.177,.089],[-.019,.658,.078,.151],[.281,.618,.206,.062],[.457,.601,.16,.026]],0xc13b2d,23,14)
}


function envelope(p,c=0xfff0c2){
 p.box(0,0,0,.476,.342,.038,c,22)
 for(const f of both){
  p.rod([.229*f,.157,.034],[0,-.026,.052],.008,0xac6b3d,20,6)
  p.rod([.229*f,-.156,.027],[.041*f,-.014,.033],.006,0xa57a50,20,6)
 }
 p.face([.223,.153,.046],[-.223,.153,.046],[0,-.048,.057],null,c,22)
 p.sphere(0,-.023,.056,.057,.053,.026,0xbe2929,22)
 p.hoop(0,-.023,.078,.038,.006,0xeb6142,0,10)
 p.tube([[-.031,-.042,.06,.014],[-.038,-.083,.053,.023],[-.071,-.129,.043,.018]],wax,0,6)
}
function packages(p){
 for(let i=0;i<3;i++)p.at(i*.048,.111+i*.187,0,-.151+.189*i,()=>{
  const w=.634-i*.106
  p.box(0,0,0,w,.181,.397,0xfad685,22)
  p.box(0,.087,0,w+.019,.027,.413,0xffefc1,22)
  p.box(0,0,0,.049,.212,.429,0x972734,23)
  p.box(0,0,0,w+.026,.211,.04,0x902436,23)
  p.sphere(0,.024,.217,.053,.053,.019,wax,22)
  for(let s of both)p.box(.152*s,.022,.197,.089,.053,.014,0xb89b69,22)
 })
}
function pillarBox(p){
 const base=0x67a6ad,green=0x225368
 p.rings(0,0,0,[[0,.501],[.048,.548],[.117,.535],[.218,.457],[.296,.372],[.316,.271],[.4,.192],[.564,.196],[.677,.311],[.736,.375]],base,iron,24)
 for(let [h,r] of [[.103,.538],[.279,.407],[.359,.251],[.616,.282],[.695,.363]])p.cyl(0,h,0,r,.041,gold,brass,20)
 for(let j=0;j<16;j++){
  const a=j*PI/8
  p.tube([[.487*sin(a),.134,.487*cos(a),.023],[.413*sin(a),.239,.413*cos(a),.029],[.203*sin(a),.363,.203*cos(a),.011]],copper,20,6)
 }
 for(let h of [.694,.757,.818]){
  const w=h===.757?1.169:1.065
  p.box(0,h,0,w,.068,w*.776,h===.757?green:0xffefbe,h===.757?20:brass)
 }
 p.box(0,1.317,0,1.012,1.016,.759,0xffbea1,oak)
 p.box(0,1.204,.397,.896,.799,.077,0x90b2b1,iron)
 p.card(0,.866,.443,.721,.685,0,0xfff2db,seal)
 p.box(0,1.613,.394,.882,.157,.122,0x14101b)
 p.box(0,1.527,.418,.928,.049,.152,0xffdeac,brass)
 p.matrix(0,1.726,.473,.158,0,0,1,()=>p.box(0,0,0,.951,.071,.224,gold,20))
 p.box(0,1.755,0,1.152,.097,.962,0xf3dfbc,brass)
 for(let f of both){
  p.rings(f*.496,.782,.397,[[0,.076],[.172,.053],[.231,.04],[.744,.042],[.854,.067],[.949,.061]],wheat,brass,12)
  for(let y of [1.452,.929])p.cyl(f*.494,y,.394,.069,.041,gold,20,14)
  crest(p,.47*f,1.024,-.039,f,4,0xf4dbc9,.879)
  p.at(.514*f,1.098,0,HALF*f,()=>{
   p.box(0,.115,0,.437,.661,.068,green,20)
   p.matrix(0,.166,.051,0,0,PI/4,1,()=>p.box(0,0,0,.257,.257,.061,0xffc676,brass))
   cabochon(p,0,.163,.083,.074,0x66ebff)
   p.box(0,.433,.081,.398,.044,.221,gold,brass)
   for(let h of both)p.rod([.151*h,.401,.152],[.151*h,.294,.034],.027,gold,20)
  })
  for(let s of both){
   stud(p,.394*f,1.104+.208*s,.432,.027,wheat)
   p.rod([.531*f,1.752,.447*s],[.531*f,1.875,.447*s],.046,copper,20)
  }
 }
 // A vaulted copper roof which curves over the post slot.
 const roof=(x,t,r)=>[x,1.791+(.215+r)*sin(t*PI),(.479+r)*cos(PI*t)]
 p.grid(20,18,(s,t)=>p.v(...roof((s-.5)*1.189,t,0),s,t,108,0x69a4ca))
 for(let f of both){
  p.grid(12,2,(s,t)=>{
   const [x,y,z]=roof(.561*f,s,0)
   p.v(x,1.784+(y-1.784)*t,z,s,t,107,0xb98269)
  },f<0)
  p.box(0,1.81,f*.488,1.226,.061,.074,green,20)
  p.box(0,1.833,f*.52,1.244,.024,.019,wheat,brass)
 }
 for(let x of [-.575,-.331,0,.331,.575])p.tube(Array.from({length:23},(_,i)=>[...roof(x,i/22,.012),.027]),gold,brass,8)
 p.rod([-.513,2.015,0],[.513,2.015,0],.044,copper,20,14)
 p.box(.183,2.034,0,.335,.031,.158,0xb76e37,brass)
 for(let f of both)p.sphere(.514*f,2.015,0,.065,.066,.062,wheat,20)
 p.at(-.472,0,.086,.241,()=>packages(p))
}
function incoming(p){
 p.matrix(-.157,.048,.045,-.217,0,.096,1.18,()=>envelope(p,0xcacadc))
 p.matrix(.188,.049,.112,-.339,0,-.273,.903,()=>envelope(p))
 p.matrix(-.034,-.026,.195,-.561,.047,-.017,1.13,()=>envelope(p))
}
function flag(p){
 p.rod([0,0,0],[0,.737,0],.013,wheat,20)
 p.sphere(0,.753,0,.038,.075,.036,gold,20)
 p.grid(9,6,(s,t)=>{
  p.v(-.377*s,.417+.297*t+.098*s*(1-2*t),.049*sin(s*8),s,t,23,0xcf2020)
 })
 p.matrix(-.146,.563,.063,0,0,PI*.25,1,()=>p.box(0,0,0,.107,.109,.014,wheat,20))
}


function mesh(fn,mat,parent,k){
 const p=new Pen()
 fn(p,k)
 const m=new T.Mesh(p.toGeo(),mat)
 m.castShadow=m.receiveShadow=true
 parent.add(m)
 return m
}
function pivot(root,x,y,z,a=0,scale=1){
 const g=new T.Group()
 g.position.set(x,y,z)
 g.rotation.y=a
 g.scale.setScalar(scale)
 root.add(g)
 return g
}
export class Fittings{
 constructor(root,mat){
  this.mat=mat
  this.preview=new T.PerspectiveCamera(38,1,.075,80)
  this.base=pivot(root,-4.287,.014,-2.178,.186,.943)
  this.post=pivot(root,4.363,.024,-2.093,-.196,.941)
  this.boxes=[]
  this.tray=pivot(this.base,0,.76,.084)
  mesh(pillarBox,mat,this.post)
  this.notes=mesh(incoming,mat,this.post)
  this.notes.position.set(0,1.626,.448)
  this.flag=mesh(flag,mat,this.post)
  this.flag.position.set(-.493,1.81,-.067)
  this.bird=courier(this.post)
 }
 chest(k){
  const body=pivot(this.base,0,0,0),mat=this.mat
  mesh(lower,mat,body,k)
  const hinge=pivot(body,0,.811,-.491)
  mesh(lid,mat,hinge,k)
  const tab=mesh(clasp,mat,hinge,k)
  tab.position.set(0,.017,1.083)
  const things=mesh(pocket,mat,body,k)
  return {body,hinge,tab,things}
 }
 enter(){
  this.angle=0;this.flash=0;this.flight=1;this.open=false
  this.count=null;this.time=0;this.out=0
  this.tray.visible=false;this.lift=0;this.caption=null;this.shown=null
 }
 tick(app,dt){
  const {p,modal,a}=app
  const k=p.safeLv
  let q=this.boxes[k]??=this.chest(k)
  if(q!==this.at){
   if(this.at){
    this.at.body.visible=false
    if(this.count!==null)this.flash=1
   }
   q.body.visible=true;this.at=q
  }
  const opened=modal==='strongbox'
  if(opened!==this.open)this.open=opened
  this.time+=dt
  this.angle=damp(this.angle,this.open?1:0,dt,this.open?5.37:3.764)
  this.flash=clamp(this.flash-dt)
  const hinge=smooth(.149,.986,this.angle)
  q.hinge.rotation.x=-1.497*hinge-.052*sin(PI*3*this.angle)*sin(PI*hinge)
  q.tab.rotation.x=-1.413*smooth(0,.169,this.angle)+.48*hinge
  q.things.visible=p.safe.length>0&&this.angle>.14
  this.inspect(app,dt)
  this.base.scale.setScalar(.943+.036*sin(this.flash*PI*2)*this.flash)
  const left=remaining(p),empty=left===0
  if(this.count==null)this.out=+!empty
  else if(this.count>left)this.flight=0
  this.count=left
  this.out=damp(this.out,empty?0:1,dt,5.813)
  this.notes.position.y=1.579+this.out*.098
  this.notes.position.z=.168+this.out*.284
  this.notes.visible=this.out>.118
  this.flag.rotation.z=(1-this.out)*.919+.049*sin(this.time*2.762)
  if(!modal&&this.flight<1)this.flight=clamp(this.flight+dt*.401)
  this.bird(this.time,this.flight,left>0)
  this.close=dist(a,{x:-4.287,z:-2.178})<2.2
 }
 inspect(app,dt){
  const {p}=app
  const on=this.angle>.124&&p.safe.length>0
  const e=on&&(p.safe.find(q=>q.id===app.data?.id)||p.safe[0])
  const changed=this.shown!==e
  if(changed){
   this.shown=e
   this.lift=0
   if(e){
    const key=catalog(e,p.k,p.job)
    if(this.pieceKey!==key){
     const geometry=curio(e,p.k,p.job)
     if(!this.piece){
      this.piece=new T.Mesh(geometry,this.mat)
      this.tray.add(this.piece)
     }else{
      this.piece.geometry.dispose()
      this.piece.geometry=geometry
     }
     this.pieceKey=key
    }
   }
  }
  this.lift=damp(this.lift,e?1:0,dt,9.86)
  const step=this.lift*smooth(.456,.918,this.angle)
  this.tray.visible=step>.025
  if(!this.tray.visible)return
  this.tray.scale.setScalar(.616+.384*step)
  this.tray.rotation.set(-.105-.296*(1-step),-.237+sin(this.time*.882)*.239+.33*(1-step),.024*sin(this.time*1.31))
  this.tray.position.y=.546+step*(.764+.031*sin(this.time*2.731))
 }
 // Render the actual open box and its contents alongside the transaction.
 // Use a second projection so inspecting a lock can't turn the player's lens.
 show(app,hall,dt){
  const {view,modal,W,H,team}=app
  const mail=modal==='inbox'
  if(!mail&&modal!=='strongbox'){this.sheet=null;this.page=null;return false}
  const scrim=app.box.firstElementChild
  if(!scrim)return false
  if(this.sheet!==scrim||this.W!==W||this.H!==H){
   if(this.page!==modal){
    this.turn=mail?-.328:.449
    this.pitch=mail?.138:.313
    this.look=this.turn;this.rise=this.pitch;this.zoom=this.reach=1
   }
   this.sheet=scrim;this.page=modal;this.W=W;this.H=H
   scrim.querySelector('.inspect-shelf')?.remove()
   const margin=clamp((W-1110)*.199,22,85)
   const spare=W-scrim.querySelector('.frame').offsetWidth-margin
   scrim.classList.toggle('with-shelf',spare>262)
   this.spare=spare
   if(spare>262){
    scrim.style.paddingRight=margin+'px'
    const b=document.createElement('div')
    b.className='inspect-shelf'
    b.style.width=spare+'px'
    b.innerHTML='<div><b></b><small>拖动旋转　·　滚轮缩放</small></div>'
    this.caption=b.querySelector('b')
    this.caption.innerText=mail?'飞鸟邮箱':app.c.lodge.chestLabel
    scrim.appendChild(b)
    let grip
    b.onpointerdown=e=>{
     if(e.button!==0||grip)return
     b.setPointerCapture(e.pointerId)
     grip={id:e.pointerId,x:e.clientX,y:e.clientY,turn:this.look,pitch:this.rise}
    }
    b.onpointermove=e=>{
     if(e.pointerId!==grip?.id)return
     this.look=clamp(grip.turn-4.19*(e.clientX-grip.x)/(spare*app.scale),-1.17,1.16)
     this.rise=clamp(grip.pitch+2.61*(e.clientY-grip.y)/(H*app.scale),.015,.723)
    }
    b.onlostpointercapture=()=>{grip=null}
    b.onwheel=e=>{
     this.reach=clamp(this.reach+Math.sign(e.deltaY)*.079,.61,1.15)
     e.preventDefault()
    }
   }else scrim.style.paddingRight=''
  }
  if(this.spare<=262)return false
  if(!mail&&this.caption){
   const e=this.shown,caption=e?'珍藏　'+(e.plus?'+'+e.plus+' ':'')+e.name:app.c.lodge.chestLabel
   if(this.caption.textContent!==caption)this.caption.textContent=caption
  }
  const cam=this.preview,spare=this.spare
  cam.setViewOffset(W,H,(W-spare)*.5,-H*.024,W,H)
  this.turn=damp(this.turn,this.look,dt,16.457)
  this.pitch=damp(this.pitch,this.rise,dt,14.631)
  this.zoom=damp(this.zoom,this.reach,dt,16.341)
  const [x,y,z]=mail?[4.363,1.151,-2.093]:[-4.287,.868,-2.178]
  const D=this.zoom*Math.max((mail?2.37:2.707)*H/spare,mail?3.918:3.064)/(2*Math.tan(cam.fov*PI/360))
  cam.position.set(x+D*sin(this.turn)*cos(this.pitch),y+D*sin(this.pitch),z+D*cos(this.turn)*cos(this.pitch))
  cam.lookAt(x,y,z)
  hall.cut(cam)
  const cut=env.cutaway.value.w
  env.cutaway.value.w=0
  const hidden=[]
  for(const actor of [team.rig,team.friend,app.c.lodge.rig])if(actor){
   for(const m of [actor.node,actor.shade])if(m?.visible){
    hidden.push(m);m.visible=false
   }
  }
  view.renderer.render(view.scene,cam)
  for(const m of hidden)m.visible=true
  env.cutaway.value.w=cut
  return true
 }
 shine(d){
  const f=d.fire,t=this.time
  const open=this.angle
  if(open>.107||this.flash>.036){
   f.add(-4.287,.787,-2.178,.986,.483,0xffc14a,.46*open+this.flash*.721)
   for(let i=0;i<23;i++){
    const u=(i*.618+t*.863)%1
    const v=this.flash+.461*open
    f.add(-4.287+.557*sin(77*i),.789+u*v,-2.178+.291*cos(i*2.31),.029,.037,0xffdf8a,v*sin(PI*u),.76*i,i%3?2:4)
   }
  }else if(this.close){
   f.add(-4.162,.728,-1.623,.116,.136,0x81fff8,.342+.23*sin(t*4.264),t,4)
  }
 }
}


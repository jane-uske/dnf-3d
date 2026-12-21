// Small metalwork in the lockbox, cut to the silhouette of the inventory art.
// Measurements here are relative. fit() places a piece on the velvet lift.
import {T,TAU,HALF,PI,cos,sin,tint} from './math.js'
import {Pen} from './mesh.js'
import {weapon} from './rig.js'
import {keepsakes} from './book.js'

const brass=0xbb7132,gold=0xffb742,ivory=0xffe8ac,coal=0x25172c,silver=0xc3d4f5
const both=[-1,1]
const hue=[0x815134,0x27356e,0x512569,0x912836,0xf09b31]
const gem=[0xdd8628,0x458aff,0xbd58fa,0xff324c,0xffb537]
function shades(e){
 const {tier:k,relic:i}=e
 const stone=keepsakes[i]?.color||gem[k]
 let body=i===4?0x3a2f43:i===6?0xfff7e7:i===2?0x253176:hue[k]
 let stripe=k>=3?gold:k?silver:0x9b6040
 const rail=i===1?0xad89e5:i===4?0xce5636:i===7?brass:i===3?silver:i!=null?gold:stripe
 return {stone,body,rail,lite:tint(rail,1.45),low:tint(body,.531),id:i,k}
}
function jewels(p,x,y,z,s,c){
 p.at(x,y,z,0,()=>{
  p.hoop(0,0,0,1.04,.122,ivory,20,12)
  p.matrix(0,0,0,HALF,0,0,1,()=>{
   p.rings(0,0,0,[[-.277,.081],[-.084,.867],[.001,1],[.409,.638],[.51,.121],[.506,0]],c,22,8)
  })
  p.sphere(-.27,.271,.441,.149,.174,.062,tint(c,1.34),21,8,5)
  p.sphere(-.153,.373,.468,.093,.09,.034,0xfff4ef,21,7,4)
 },s)
}
function feather(p,x,y,z,f,cream=ivory,s=1){
 p.at(x,y,z,0,()=>{
  for(let j=0;j<5;j++){
   const y=j*.061,b=.187+j*.032,h=y+.107+j*.035
   p.tube([[0,y,0,.018],[.096*f,y+.017,.05,.051],[b*.763*f,y+.06,.058,.04],[b*f,h-.044,.036,.017],[(b+.017)*f,h,.019,.002]],cream,20,10)
   p.tube([[0,y-.028,.044,.012],[.114*f,y+.004,.093,.013],[.19*f,h-.051,.076,.001]],brass,20,8)
  }
 },s)
}
function boot(p,e){
 const {stone,body,rail,lite,low,id,k}=shades(e)
 const leather=k===0
 for(let f of both)p.at(.258*f,0,-.053*f,f*.149,()=>{
  p.rings(0,0,0,[[.021,0],[.02,.201,.366,0,.148],[.086,.199,.371,0,.148],[.119,.189,.339,0,.144],[.183,.191,.319,0,.117],[.241,.184,.259,0,.067],[.371,.159,.172],[.504,.172,.172],[.678,.203,.193],[.833,.211,.208],[.883,.22,.213],[.882,.191,.181],[.793,.163,.152],[.761,0]],body,leather?23:20,22)
  p.rings(0,0,.164,[[-.004,0],[-.003,.214,.368],[.043,.215,.373],[.057,.211,.372],[.063,.192,.361]],coal,23,22)
  p.cyl(0,.778,0,.183,.018,low,23,20)
  for(let h of [.069,.092,.821,.878]){
   let y=h>.6
   p.rings(0,h,y?0:.158,[[0,y?.226:.209,y?.219:.364],[.022,y?.233:.201,y?.225:.365]],h<.09||h>.86?lite:rail,20,24)
  }
  p.sphere(0,.121,.394,.174,.081,.127,tint(body,1.36),leather?23:20,18,9)
  p.tube(Array.from({length:21},(_,i)=>{
   const a=PI*(i/20-.5)
   return [.172*sin(a),.117+.092*cos(a),.426-.036*cos(a),.006]
  }),low,23,8)
  for(let j=-7;j<=7;j++){
   const a=j*.162,b=a+.075
   p.rod([.171*sin(a),.113+.083*cos(a),.447-.017*cos(a)],[.171*sin(b),.113+.083*cos(b),.447-.017*cos(b)],.004,lite,20,6)
  }
  for(let j=0;j<3;j++){
   let h=.161+j*.058,z=.348-j*.069,r=.184-.012*j
   const arc=Array.from({length:15},(_,i)=>{const a=PI*i/14;return [r*cos(a),h+.054*sin(a),z+.031*sin(a),.017]})
   p.tube(arc,j===1?lite:rail,20,9)
  }
  // Sew the leg onto separately cut toe and heel pieces.
  for(let s of both){
   p.tube([[s*.147,.053,.416,.006],[s*.165,.143,.339,.009],[s*.124,.221,.258,.007],[s*.096,.294,.198,.011],[s*.12,.403,.123,.014],[s*.157,.776,.139,.012],[s*.181,.85,.115,.008]],low,23,8)
   p.tube([[s*.173,.069,.139,.023],[s*.164,.152,.084,.032],[s*.146,.346,.051,.023],[s*.181,.496,.038,.014],[s*.196,.773,-.017,.032],[s*.211,.827,-.064,.018]],tint(low,1.42),23,9)
   for(let j=0;j<10;j++){
    let y=.412+.036*j
    p.rod([s*(.128+j*.003),y,.137],[s*(.131+j*.003),y+.024,.137],.0056,tint(lite,.783),20,6)
   }
   for(let h of [.186,.259,.386,.533,.676,.817]){
    const A=.106+h*.093
    p.sphere(s*A,h,.117,.016,.017,.015,rail,20,9,6)
   }
  }
  for(let [h,r] of [[.371,.176],[.667,.213]]){
   p.cyl(0,h,0,r,.076,low,23,20)
   for(let s of both)p.cyl(0,h+.04*s,0,r+.008,.013,rail,20,20)
   p.box(.047,h,r,.144,.107,.032,rail,20)
   for(let f of both){
    p.sphere(f*r,h,.031,.025,.026,.024,lite,20,9,5)
    p.box(.047,h+.046*f,r+.018,.141,.008,.014,ivory,20)
   }
   p.box(.047,h,r+.019,.091,.049,.021,low,23)
   p.rod([-.019,h,r+.033],[.062,h,r+.033],.009,ivory,20,8)
  }
  if(k===0){
   for(let j=0;j<7;j++){
    const y=.414+j*.052
    p.rod([-.109,y,.142],[.101,y+.051,.168],.008,0xbd8a55,23,8)
    p.rod([.109,y,.143],[-.099,y+.051,.169],.008,0x704130,23,8)
   }
  }
  if(id===2){
   for(let s of both){
    const x=.192*s
    p.tube([[x,.783,.067,.016],[x,.679,-.019,.048],[x,.582,-.086,.033],[x,.568,.083,.044],[x,.307,.023,.003]],gold,20,9)
    p.tube([[x+.036*s,.739,.013,.019],[x+.031*s,.61,-.083,.013],[x+.025*s,.574,.077,.021],[x,.346,.063,.001]],stone,21,7)
   }
  }else if(id===6||k===4){
   feather(p,.131*f,.387,.046,f,id===6?0xfff1ee:0xf5b837,.94)
  }
  if(id!=null||k>1)jewels(p,0,.549,.188,.05,stone)
  // Folded newspaper protrudes from the lining of the first parcel.
  if(e.name==='报纸垫底的短靴'){
   p.matrix(-.015,.833,.008,-.126,.146*f,-f*.177,1,()=>{
    p.box(0,0,0,.266,.157,.079,0xe3ce94,23)
    for(let j=0;j<4;j++)p.box(-.037,.022+j*.014,.041,.141-j*.012,.004,.004,0x705652)
    p.box(.073,.048,.042,.058,.049,.005,0xa99768)
   })
  }
 })
}
function coat(p,e){
 const {k,stone,body,rail,lite,low,id}=shades(e)
 p.rings(0,0,0,[[0,.457,.218],[.089,.447,.243],[.303,.317,.193],[.454,.336,.204],[.673,.446,.28],[.777,.479,.251],[.838,.479,.228],[.915,.304,.189],[.956,.212,.18],[.976,.183,.147],[.927,.156,.119],[.814,0]],body,k===0?23:20,28)
 for(let h of [.019,.306,.451,.594]){
  let r=h<.025?.458:h>.52?.421:.348
  p.rings(0,h,0,[[0,r*1.019,r*.66],[.031,r,r*.64]],h===.306?lite:rail,20,28)
 }
 p.cyl(0,.967,0,.204,.055,low,23,24,.223)
 p.cyl(0,.991,0,.225,.021,rail,20,24)
 p.cyl(0,1.003,0,.186,.011,coal,23,24)
 for(let f of both){
  p.at(f*.453,0,0,0,()=>{
   const line=[[.428,.189,.184,.153*f],[.587,.17,.157,.132*f],[.685,.147,.161,.104*f],[.739,.218,.197,.069*f],[.833,.199,.201,.035*f],[.926,.118,.141,0],[.947,0]]
   p.rings(0,0,0,line,body,k?20:23,20)
   for(let [y,x,r] of [[.421,.155,.201],[.691,.092,.201],[.741,.074,.223],[.826,.033,.216]]){
    p.cyl(x*f,y,0,r,.028,rail,20,20)
   }
   for(let j of [-1,0,1])p.sphere((.067+.127*j)*f,.741,.182-.063*j*j,.028,.027,.032,lite,20,8,5)
   if(k>2||id===4){
    for(let j=0;j<3;j++){
     p.tube([[.126*f,.676+j*.061,.104,.071],[.248*f,.679+j*.082,.098,.049],[.36*f,.682+j*.129,.132,.001]],j===2?lite:rail,20,10)
    }
   }
  })
  for(let j=0;j<2;j++){
   p.tube([[0,.436-j*.068,.241,.021],[f*(.133+j*.039),.587-j*.044,.293,.029],[.364*f,.786-j*.06,.198,.043],[.282*f,.936,.127,.021]],j?rail:lite,20,11)
   p.tube([[0,.302,.207,.018],[.104*f,.226,.218,.024],[.191*f,.061,.224,.026],[.362*f,.01,.17,.012]],rail,20,9)
  }
  p.rod([.069*f,.671,.293],[.226*f,.899,.189],.013,rail,20,8)
  if(id===4)p.tube([[0,.343,.231,.017],[f*.087,.483,.255,.026],[f*.196,.635,.27,.023],[f*.293,.854,.181,.01]],stone,21,8)
  if(k===4)feather(p,f*.122,.548,.252,f,ivory,.821)
 }
 jewels(p,0,.624,.29,.113,stone)
 jewels(p,0,.267,.233,.061,stone)
}

function clock(p,x,y,z,r,id,c){
 p.at(x,y,z,0,()=>{
  for(let [h,R,C] of [[-.071,1,brass],[.001,.936,gold],[.051,.847,id===8?0x237071:id===7?0xae5b37:ivory]]){
   p.rod([0,0,h-.047],[0,0,h],R,C,20,36)
  }
  for(let j=0;j<12;j++){
   const a=TAU*j/12
   if(id===7){
    if(j%3)continue
    p.matrix(0,0,.051,0,0,a,1,()=>p.rod([.247,0,0],[.483,0,.032],.065,brass,20,7))
    continue
   }
   const v=j%3?.704:.562
   p.rod([.804*cos(a),.804*sin(a),.078],[v*cos(a),v*sin(a),.078],.038,id===8?gold:coal,20,7)
  }
  p.hoop(0,0,.015,.899,.052,gold,20,36)
  if(id===7){
   for(let s of both)for(let f of both)
    p.matrix(0,0,.131,0,0,f*PI/4,1,()=>p.rod([.611*s,.105,0],[-.613*s,.105,0],.054,ivory,20,8))
  }else if(id===8){
   p.hoop(0,0,.116,.556,.046,gold,20,24)
   for(let j=0;j<8;j++)p.matrix(0,0,.124,0,0,j*PI/4,1,()=>{
    p.tube([[0,0,.044,.116],[0,.331,0,.089],[0,j%2?.615:.846,0,.001]],j%2?gold:ivory,20,8)
   })
   jewels(p,0,0,.181,.226,c)
  }else{
   p.rod([-.126,-.083,.101],[.533,.269,.105],.051,coal,20,9,.022)
   p.rod([-.138,.097,.103],[-.417,.562,.107],.071,coal,20,9,.026)
   p.sphere(0,0,.14,.101,.101,.04,brass,20,9,6)
  }
 },r)
}
function ring(p,e){
 const {k,rail,stone,id}=shades(e)
 p.matrix(0,0,0,.429,.287,.12,1,()=>{
  p.hoop(0,0,0,.77,.131,rail,20,36)
  for(let f of both){
   p.hoop(0,0,f*.116,.797,.044,rail,20,36)
   for(let j=0;j<5;j++){
    const a=1.156+j*.129
    p.sphere(f*.871*cos(a),.881*sin(a),.128,.058,.059,.068,j%2?stone:gold,20,10,7)
   }
   if(k===4||id===0)feather(p,.273*f,.713,.068,f,id===0?0x7cd849:gold,1.128)
   p.tube([[f*.726,.35,.127,.021],[f*.62,.571,.211,.071],[f*.26,.764,.326,.017]],rail,20,10)
  }
  p.matrix(0,.871,.248,-.294,0,0,1,()=>{
   if(id===5)clock(p,0,0,0,.49,id,stone)
   else jewels(p,0,0,0,.325,stone)
  })
 })
}
function pendant(p,e){
 const {rail,stone,k,id}=shades(e)
 for(let f of both){
  for(let j=0;j<17;j++){
   const u=j/16
   p.matrix(f*u*(.92-.531*u),.419+.562*u,-u*u*.762,-.285,j%2?.931:-.347,-f*.531,1,()=>{
    p.hoop(0,0,0,.067,.014,rail,20,12)
   })
  }
  if(k===4&&id==null)feather(p,.141*f,.16,.05,f,gold,.982)
 }
 p.hoop(0,.391,0,.082,.021,rail,20,14)
 if(id===7||id===8){
  clock(p,0,-.067,0,.427,id,stone)
  if(id===7)for(let f of both){
   p.tube([[0,.343,0,.036],[.163,.396,.029,.061],[.38,.417+f*.1,.042,.079],[.558,.31+f*.1,.073,.061],[.743,.182+f*.272,.074,.008]],f===1?0xcc3b32:0x872444,23,11)
  }
 }else if(id===3){
  p.rings(0,0,0,[[-.296,.01],[-.224,.304],[.123,.304],[.154,.392],[.308,.164],[.384,.049],[.387,0]],silver,20,12)
  p.sphere(0,-.033,0,.329,.281,.329,0x4fbfff,21,15,11)
  for(let j=0;j<8;j++)p.at(0,0,0,j*PI/4,()=>{
   p.rod([0,-.291,.324],[0,.161,.343],.019,silver,20,8)
   p.rod([0,-.266,.321],[0,-.419,.319],.031,stone,22,8,0)
  })
 }else{
  for(let f of both){
   let count=id===1?4:2
   for(let j=0;j<count;j++){
    let x=.173+.076*j,l=.289-j*.068
    p.tube([[f*.057,.271,.11,.036],[f*x,l+.071,.038,.049],[f*x*1.156,l-.073,.092,.038],[f*(x+.047),l-.283-j*.04,.041,.002]],rail,20,9)
   }
  }
  p.rings(0,0,0,[[-.419,.002],[-.036,.197],[.123,.196],[.189,.132],[.236,.026],[.241,0]],stone,22,7)
  p.sphere(.017,.013,.186,.071,.141,.034,stone,21,8,6)
  jewels(p,0,.24,.164,.06,ivory)
 }
}
function paired(g,k){
 // Guns and gloves are normally attached to two different hand bones.
 const {position:q,paint:c}=g.attributes
 for(let i=0;i<q.count;i++){
  const bone=c.getW(i),f=bone===21||bone===5||bone===6?-1:1
  if(k===1){
   if(bone===5||bone===8)q.setY(i,q.getY(i)+.271)
   const a=-f*1.267
   const x=q.getX(i),z=q.getZ(i)
   q.setX(i,f*.134+x*cos(a)+z*sin(a))
   q.setZ(i,-x*sin(a)+z*cos(a))
  }else{
   const x=q.getX(i),y=q.getY(i),z=q.getZ(i)
   q.setXYZ(i,z*f-.097*f,y+f*.156,-x*f)
  }
 }
 g.computeVertexNormals()
}
export function curio(item,k,job){
 const {slot,tier}=item,p=new Pen()
 if(slot)[null,coat,boot,ring,pendant][slot](p,item)
 else{
  weapon(p,k,tier,job)
  if(k===1&&tier)for(let f of both){
   p.bone=f<0?6:9
   p.rings(0,0,0,[[-.151,0],[-.146,.034,.054],[-.123,.054,.074],[-.089,.069,.079],[-.02,.068,.076],[.063,.061,.054],[.142,.063,.066],[.142,0]],0x552f2c,23,20)
  }
 }
 const g=p.toGeo()
 if(!slot){
  if(k===1||k===2)paired(g,k)
  else g.rotateY(HALF).rotateZ(.135)
 }
 g.center()
 const size=g.boundingBox.getSize(new T.Vector3())
 const ratio=Math.min((slot===0?1.375:.938)/size.x,.819/size.y,.67/size.z)
 g.scale(ratio,ratio,ratio)
 g.computeBoundingSphere()
 return g
}
export function catalog(item,k,job){
 return [item.slot,item.tier,item.relic,item.name==='报纸垫底的短靴',item.slot?0:k,item.slot?0:job].join('|')
}

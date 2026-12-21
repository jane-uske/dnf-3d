import {TAU,PI,cos,sin,abs,max,tint} from './math.js'

const red=70,plate=71,ink=72,hide=73,brass=74,linen=75,teal=76,velvet=77,leather=78
const gilded=0xffe8af,ivory=0xfff4e7,gold=0xe9b05b

// Wound scarf, turned-under lip and two articulated tails. The folio has
// painted folds. The changing sections catch the sunlight when turning.
export function scarf(p){
 const rows=[
  [.342,.085,.111,.57],[.353,.125,.139,.73],[.373,.167,.146,.97],
  [.39,.159,.151,.91],[.398,.152,.141,.71],[.405,.153,.147,1.04],
  [.415,.16,.15,.985],[.438,.148,.132,.91],[.445,.134,.118,.731],
  [.451,.135,.119,.87],[.459,.131,.117,1.09],[.473,.114,.109,.95],
  [.478,.099,.099,.81],[.471,.079,.079,.565],[.438,.054,.049,.414]
 ]
 p.grid(42,rows.length-1,(s,t,i,j)=>{
  const a=TAU*(s-.5),b=cos(a),f=sin(a)
  const [y,rx,rz,shade]=rows[j],lift=sin(a*3+t*3.12+.33)*.011+f*.007
  const fold=1+.029*cos(a*4+t*5)
  const fall=max(0,b)*(.038*(1-t)+.007)
  p.v(rx*f*fold,y-fall+lift,b*rz*fold-.011*t,s,t,red,tint(0xfff2ee,shade))
 })
}
export function shoulder(p){
 // Hammered steel plate with a second underlapping lamella and an old nick in the rim.
 const bend=([x,y,z],a)=>[x,y-.024*max(0,sin(a))+.006*sin(4*a-.1),z]
 p.rings(0,0,0,[[-.127,.094,.089,0,0,0x9389a6],[-.119,.109,.096],[-.055,.093,.096]],0xb3a4bd,plate,36,1,1,PI,bend)
 p.rings(0,0,0,[[-.126,.101,.097],[-.119,.112,.101],[-.114,.112,.101]],0xdeb88b,brass,36,1,1,PI,bend)
 p.rings(0,0,0,[[-.099,.113,.111],[-.083,.118,.116],[-.054,.116,.116],[-.011,.111,.112],[.017,.102,.105],[.049,.089,.093],[.077,.064,.067],[.089,.046,.049],[.1,.022,.026],[.103,0,0]],0xd6d4e6,plate,42,1,1,PI,bend)
 p.rings(0,0,0,[[-.106,.113,.112],[-.1,.124,.122],[-.084,.124,.122],[-.079,.119,.119],[-.077,.117,.116]],gilded,brass,42,1,1,PI,bend)
 for(let j=0;j<14;j++){
  const a=TAU*j/14
  const [x,y,z]=bend([.123*sin(a),-.092,.121*cos(a)],a)
  p.sphere(x,y,z,.0057,.006,.0059,gold,20,8,5)
 }
 p.tube([[-.042,-.086,.108,.009],[-.04,-.018,.106,.011],[-.037,.046,.087,.012],[-.033,.092,.049,.011],[-.03,.107,-.003,.012],[-.033,.095,-.049,.01],[-.039,.039,-.098,.013],[-.039,-.031,-.104,.012],[-.04,-.088,-.113,.009]],gilded,brass,10)
}


export function gorget(p,k){
 p.bone=1
 if(k===1){
  // Wrapped neck ribbon and an old stamped ring.
  p.wind=-1
  p.rings(0,0,0,[[.409,.087,.081],[.42,.085,.079],[.429,.08,.076],[.439,.071,.064],[.449,.056,.053],[.449,.044,.041]],0xf4dfdc,red,32,1,1,PI)
  p.wind=0
  p.rings(0,0,0,[[.414,.089,.081],[.418,.088,.081]],gilded,brass,32,1,1,PI)
  p.rings(0,0,0,[[.445,.063,.058],[.448,.059,.055]],gold,20,32)
  p.hoop(0,.412,.088,.015,.0028,gold,20,20)
  p.sphere(0,.412,.09,.011,.012,.004,0x38ada5,20)
 }
 if(k===2){
  p.wind=-4
  p.rings(0,0,0,[[.393,.089,.081],[.412,.083,.068],[.422,.079,.066],[.446,.057,.053]],0xe2c1d2,red,32,1,1,PI,([x,y,z],a)=>[x,y-.043*max(0,cos(a))+.005*sin(a*4),z])
  p.sphere(0,.37,.082,.019,.026,.014,0x9a2032,hide,16,10)
 }
 p.wind=0
}


// The bindings are raised geometry. Knuckle caps and the wrapped wrist share
// the hand's transform while the inset straps stay on the forearm.
export function bracers(p,k,f){
 const arm=f<0?4:7
 p.bone=arm+1
 if(k===0){
  p.rings(0,0,0,[[-.283,.051,.05],[-.261,.058,.058],[-.176,.055,.054],[-.149,.051,.049]],ivory,leather,22,1,1,PI)
  for(let y of [-.269,-.214,-.169]){
   const s=y===-.269?.061:.057
   p.rings(0,y,0,[[-.008,s-.003],[-.006,s],[.004,s],[.007,s-.003]],0xc5beca,plate,20,1,1,PI)
   p.sphere(.425*f*s,y,s*.917,.008,.007,.005,gold,20,9,6)
  }
  p.bone=arm+2
  p.rings(0,0,0,[[-.082,.046,.058],[-.068,.055,.063],[-.036,.054,.058],[.009,.045,.044]],0xcdc0ce,ink,24,1,1,PI)
  for(let n=0;n<4;n++){
   p.sphere(f*.041,-.071,.037-.024*n,.013,.014,.011,ivory,plate,10,7)
  }
 }
 if(k===1){
  for(let j=0;j<6;j++){
   let r=.069-j*.0023,y=-.031-j*.024
   p.rings(0,y,0,[[-.038,r-.001],[-.021,r+.003],[.01,r+.003],[.014,r-.003]],tint(ivory,j%2?.91:1),linen,22,1,1,PI,([x,y,z],a)=>[x,y+.008*sin(a+j*1.62),z])
  }
  p.rings(0,0,0,[[-.27,.057],[-.238,.073],[-.188,.072],[-.159,.061]],ivory,hide,24,1,1,PI)
  for(let y of [-.239,-.187])p.rings(0,y,0,[[-.006,.074],[.006,.075]],gilded,brass,24,1,1,PI)
  p.bone=arm+2
  p.rings(0,0,0,[[-.135,.032,.043],[-.117,.058,.075],[-.082,.066,.079],[-.024,.062,.066],[.017,.044,.044]],ivory,hide,26,1,1,PI)
  for(let n=0;n<4;n++){
   p.sphere(f*(.052-.005*abs(n-1.5)),-.086,.043-.028*n,.022,.036,.018,0xfff6dc,brass,11,8)
  }
 }
 if(k===2){
  p.rings(0,0,0,[[-.254,.052],[-.21,.057],[-.156,.053],[-.126,.06]],0xe9ccaf,hide,20,1,1,PI)
  p.rings(0,0,0,[[-.225,.061],[-.212,.062]],gilded,brass,20)
  p.bone=arm+2
  p.rings(0,0,0,[[-.049,.04,.042],[-.041,.045,.047],[-.024,.041,.046],[.016,.039,.042]],0xc9a99c,leather,20,1,1,PI)
 }
 if(k===3){
  p.rings(0,0,0,[[-.185,.077],[-.176,.091],[-.158,.099],[-.123,.106]],0xffe9f6,velvet,26,1,1,PI)
  p.rings(0,0,0,[[-.181,.089],[-.171,.095]],gilded,brass,26)
 }
}
export function lapels(p,k){
 if(k===2)for(let f of [-1,1]){
  const fold=[[.082*f,.31,.107,.004,.018],[.095*f,.356,.103,.015,.031],[.119*f,.407,.085,.019,.036],[.146*f,.457,-.026,.024,.044],[.089*f,.482,-.095,.025,.038],[0,.485,-.101,.023,.035]]
  p.tube(fold,ivory,teal,15,1,1,[f,0,0])
  p.tube([[.082*f,.315,.126,.002],[.103*f,.357,.135,.0045],[.139*f,.415,.117,.0045],[.171*f,.466,-.018,.005],[.099*f,.517,-.094,.005],[0,.518,-.101,.005]],gold,20,10)
 }
}


export function epaulet(p,k,f){
 p.bone=f<0?4:7
 if(k===2){
  p.wind=-1
  p.rings(0,0,0,[[-.071,.088,.095],[-.049,.095,.098],[-.033,.095,.096],[.004,.088,.092],[.034,.077,.082],[.056,.061,.065],[.073,.031,.035],[.078,0,0]],ivory,teal,26,1,1,PI)
  p.rings(0,0,0,[[-.072,.091,.096],[-.063,.093,.099]],gilded,brass,28)
  for(let j=-1;j<=1;j++)p.tube([[f*.071,.039,.039*j,.002],[f*.091,.014,.031*j,.005],[f*.097,-.02,.019*j,.003],[f*.091,-.046,0,0]],gold,20,8)
  p.sphere(.093*f,-.039,0,.005,.011,.011,gold,20)
  p.wind=0
 }
 if(k===3){
  p.wind=-2
  p.rings(0,0,0,[[-.078,.071,.074],[-.062,.082,.081],[-.023,.077,.078],[.023,.065,.069],[.051,.044,.048],[.068,0,0]],0xffe9ff,velvet,26,1,1,PI)
  p.rings(0,0,0,[[-.078,.074,.078],[-.07,.082,.08]],gilded,brass,28)
  p.wind=0
 }
}
export function capelet(p){
 // High on the shoulders and low in the front, framing the fastener.
 p.bone=1;p.wind=-2
 const rows=[
  [.249,.221,.163,0.094],[.253,.228,.169,.095],[.266,.222,.175,.092],
  [.305,.218,.164,.064],[.341,.21,.159,.036],[.376,.192,.145,.018],
  [.403,.164,.138,-.009],[.42,.135,.113,-.019],
  [.436,.105,.103,-.026],[.452,.097,.093,-.035],
  [.475,.096,.092,-.055],[.475,.081,.078,-.055],[.42,.071,.071,-.031]
 ]
 const fold=([x,y,z],a,j)=>{
  const f=max(0,cos(a)),ripples=sin(6*a+.273*j),t=j/(rows.length-1)
  const r=1+.022*ripples
  return [x*r,y+f*rows[j][3]+(1-t)*.005*ripples,z*r]
 }
 p.rings(0,0,0,rows.map(r=>r.slice(0,3)),tint(0xffeeff,1.12),velvet,36,1,1,PI,fold)
 for(let i of [1,9]){
  const band=rows.slice(i,i+2).map(([y,x,z])=>[y,x+.002,z+.002])
  p.rings(0,0,0,band,gilded,brass,36,1,1,PI,(point,a,j)=>fold(point,a,j+i))
 }
 p.wind=0
 p.sphere(0,.374,.169,.026,.036,.016,gold,20,18,12)
 p.sphere(0,.374,.18,.021,.03,.015,0x48bdff,20,20,12)
 p.sphere(-.006,.389,.194,.006,.009,.004,0xf2fff7,21)
}


// Two panels anchored under the rider's belt. Inked folds continue over
// the turn of the hip. Fine piping follows the actual torn silhouette.
export function ridingCoat(p,marksman){
 const last=32,rows=12
 p.wind=-1
 for(let f of [-1,1]){
  p.bone=f<0?19:20
  const len=marksman?.653:f<0?.404:.364
  const point=(s,v)=>{
   const ang=s*(marksman?1.969:1.901)+(f===1?-.068:.008)
   const flutter=sin(ang*8.06+.54-.17*f-1.911*v)+.441*sin(ang*13.1+1.85+v*3)
   const trail=marksman?.088*s+.011*sin(PI*s*2.15):.039*sin(13*s+.587*f)+.051*sin(23*s-.047*f)-.058*(1-s)+.011*sin(43*s*f)
   const hem=v**5*trail
   const radius=.157+.019*sin(v*PI)+v*(marksman?.142:.121)+v*.014*flutter
   const x=(sin(ang)*radius-.092)*f
   const y=-v*len-hem-.0125*cos(ang*3+f)
   const z=.067-cos(ang)*(.125+.079*v)-v*(marksman?.174:.14)+.012*flutter
   return [x,y,z,flutter]
  }
  p.grid(last,rows,(s,t,i,j)=>{
   const v=1-t,[x,y,z,flare]=point(s,v)
   const u=s*(f===1?.743:.811)+(f===1?.042:.005)
   const l=1.141+.12*flare+.07*cos(s*9.131+v)-.214*(1-v)**3
   let ink=tint(0xfff4e9,l)
   if(j===0)ink=tint(ink,.621)
   p.v(x,y,z,marksman?s:u,t,marksman?118:116,ink)
  },f>0)
  const shade=[],corners=[]
  for(let i=0;i<=last;i++){
   const [x,y,z]=point(i/last,1)
   shade.push([x,y,z,marksman?.0065:.0032])
  }
  for(let i=0;i<=rows;i++){
   const [x,y,z]=point(1,i/rows)
   corners.push([x,y,z,marksman?.0051:.0034])
  }
  p.tube(shade,marksman?0xfbe4a4:0x191935,marksman?brass:ink,6)
  p.tube(corners,marksman?0xe6b455:0x907758,marksman?brass:hide,6)
  if(marksman)for(let j=0;j<4;j++){
   let [x,y,z]=point(.811,.114+j*.069)
   p.sphere(x+f*.003,y,z,.006,.009,.009,0xf0b24a,20,8,5)
  }
 }
 p.bone=0;p.wind=0
 // Three brass flares for the gunslinger, a single whetstone case for the sword.
 p.at(.149,.117,-.086,-.814,()=>{
  const width=marksman?.141:.095
  p.box(0,-.052,.015,width,.123,.061,0xb48461,hide)
  p.box(0,-.033,.041,width*.83,.088,.085,0xbeaa87,leather)
  for(let f of [-1,1]){
   p.tube([[f*width*.321,-.029,.061,.014,.007],[f*width*.321,.023,.043,.014,.005],[f*width*.321,.017,.003,.014,.006],[f*width*.321,-.066,-.012,.014,.005]],0xddad79,hide,8,1,1,[1,0,0])
   p.box(f*width*.321,-.006,-.018,.026,.012,.019,0xc77f3e,20)
  }
  for(let i=0;i<(marksman?3:1);i++){
   const x=(i-1)*(marksman?.037:0)
   const a=marksman?.019:.033
   p.cyl(x,-.047,-.033,a,.119,0xcb9675,hide,10,a*.915)
   p.cyl(x,-.033,-.033,a+.002,.015,gold,20,10)
   p.cyl(x,.022,-.033,a*.84,.034,marksman?0xe6b259:0x7b5b42,marksman?20:78,9)
   p.cyl(x,.045,-.033,a,.016,0xf1bf78,20,10)
  }
 })
}

export function cinch(p){
 p.bone=0;p.wind=-2
 const rows=[[.036,.141,.108],[.049,.153,.116],[.066,.159,.117],[.085,.154,.114],[.099,.149,.108],[.111,.164,.114],[.137,.157,.112],[.152,.148,.108],[.156,.14,.103],[.147,.133,.091]]
 p.grid(44,rows.length-1,(s,t,i,j)=>{
  const a=(s-.25)*TAU,u=s<.5?s*2:(1-s)*2
  const [h,x,z]=rows[j]
  const y=h+.015*cos(2*a+1.925*t)+.011*sin(a+.52*t)
  const sheet=1+.016*sin(5*a+t*1.66)
  p.v(x*sin(a)*sheet,y,z*cos(a)*sheet-.002,u,t,117,tint(0xfff5d9,(j===3||j===5?.822:1.117)+.102*cos(a-1.37)))
 })
 p.bone=20
 p.at(.024,.013,-.028,.489,()=>{
  p.sphere(0,0,0,.048,.041,.037,0xffe4b7,117,16,9)
  for(let f of [-1,1]){
   p.grid(8,11,(u,t)=>{
    const y0=t*(f>0?.266:.174)
    const w=.044*(1.022-.256*t+.27*sin(PI*t))
    const v=(u-.5)*2
    const y=-y0-t**6*(.047*u+.015*sin(7*u+1))
    const x=f*(.037+.061*t+.021*sin(t*PI*2))+v*w
    const z=-.021-.015*sin(PI*2*u+3*t)-.078*t
    p.v(x,y,z,.456+u*.523,1-t,117,tint(0xffe9c6,.904+.147*sin(5*u)))
   })
  }
  p.sphere(.007,.004,-.032,.027,.031,.01,0xb67d36,20)
  p.sphere(.007,.004,-.041,.018,.021,.007,0x21a4a3,20)
 })
 p.wind=0
}

export function almanac(p){
 // Belt, two hanging rings, page block, edges, spine and bookmarks.
 p.bone=0;p.wind=0
 p.rings(0,0,0,[[.025,.168,.137],[.054,.163,.126],[.088,.15,.112]],0x964930,leather,30,1,1,0,([x,y,z],a)=>[x,y+.013*cos(a+.5),z])
 for(let f of [-1,1]){
  p.hoop(.101+f*.053,.052,-.139,.019,.0044,0xffb955,20,12)
  p.tube([[.101+f*.051,.109,-.066,.012],[.101+f*.051,.06,-.135,.013],[.101+f*.044,.038,-.148,.012]],0xc99779,leather,7)
 }
 p.bone=20
 for(const f of [-1,1]){
  const q=.014+.054*f
  p.tube([[q,-.011,-.017,.012],[q,-.044,-.075,.011],[q,-.081,-.131+f*.023,.012],[q,-.101,-.142+f*.023,.009]],0x8e624d,hide,8)
  p.hoop(q,-.07,-.127+f*.022,.014,.0038,0xfbd370,20,14)
 }
 p.matrix(.026,-.163,-.142,-.282,PI-.391,.178,1,()=>{
  const obsidian=0x381430
  for(let f of [-1,1])p.box(0,0,.028*f,.178,.192,.012,obsidian,77)
  p.box(0,0,0,.166,.181,.046,0xead7a6,75)
  p.card(0,-.096,.035,.178,.192,0,0xfff4fb,119)
  p.box(-.089,0,0,.013,.196,.061,0xa9624c,78)
  for(let s of [-1,1]){
   p.box(-.089,.068*s,0,.014,.008,.064,gold,20)
   p.sphere(.082*s,.09,.034,.008,.01,.006,0xffd377,20,7,5)
   p.sphere(.082*s,-.09,.034,.008,.01,.006,0xffd377,20,7,5)
   p.tube([[.009*s,-.086,0,.009,.003],[.008*s,-.126,.011,.009,.003],[.011*s,-.148,.019,.008,.003],[.021*s,-.178,.027,0,0]],s<0?0xffa545:0xc2394c,23,7,1,1,[1,0,0])
  }
  p.sphere(.006,.003,.034,.014,.032,.007,0xc495ff,20,7,4)
 })
}


export function travelBelt(p,k){
 p.bone=0;p.wind=0
 const mage=k===3,R=mage?.152:.158,D=mage?.117:.119
 if(!mage){
  const rows=[[-.042,R-.003,D],[-.036,R+.011,D+.01],[-.03,R+.012,D+.011],[.021,R+.009,D+.008],[.029,R+.008,D+.007],[.036,R-.009,D-.007]]
  p.rings(0,.118,0,rows,0xe4b092,hide,40,3,1,PI,([x,y,z],a)=>[x,y+.004*cos(a*3.16)-x*.042,z])
  for(let h of [.087,.143]){
   p.rings(0,h,0,[[0,R+.013,D+.012],[.006,R+.013,D+.012]],0x945833,leather,40,1,1,PI,([x,y,z],a)=>[x,y+.004*cos(a*3.16)-x*.042,z])
  }
  for(let j=0;j<15;j++){
   let a=TAU*(j+.5)/15,x=sin(a)*(R+.013),z=cos(a)*(D+.011)
   p.sphere(x,.115-.042*x,z,.004,.004,.004,0xb98c58,20,6,4)
  }
 }
 p.box(.022,.118,D+.016,.066,.057,.016,gold,20)
 p.box(.022,.118,D+.026,.05,.041,.006,0x452323,23)
 p.box(.009,.117,D+.03,.037,.006,.005,gilded,20)
 p.at(-.124,.071,-.104,.849,()=>{
  if(mage){
   // Rolled paper in an open tube, held at the opposite hip from the book.
   p.matrix(-.037,-.038,-.017,-.276,.223,.433,1,()=>{
    p.cyl(0,0,0,.034,.146,0x963b5d,77,17)
    p.cyl(0,.092,0,.026,.076,0xffdc9b,75,16)
    p.cyl(0,.129,0,.013,.004,0x5d3424,23)
    for(const f of [-1,1])p.cyl(0,f*.061,0,.037,.009,0xffc869,20,19)
    p.cyl(0,.031,0,.037,.016,0xae622e,hide)
    p.sphere(-.036,.031,0,.006,.013,.013,gold,20,10,7)
   })
   p.tube([[.016,.033,.004,.021],[-.02,.042,.014,.024],[-.043,.006,.024,.021]],0xc37768,leather,9)
  }else{
   for(let f of [-1,1]){
    p.tube([[.012,.062,f*.038,.012],[-.024,.074,.038*f,.012],[-.033,.015,f*.034,.011]],0xbd8a62,leather,8)
   }
   p.rings(-.026,-.019,0,[[-.061,0],[-.058,.024,.055],[-.049,.032,.066],[.021,.035,.068],[.036,.03,.059],[.041,0]],0xba916d,hide,18)
   p.rings(-.026,.018,0,[[-.031,.029,.056],[-.017,.039,.072],[.024,.039,.068],[.035,.027,.053],[.038,0]],0xe4a265,hide,18)
   p.box(-.063,.002,0,.011,.058,.03,0xa15e39,leather)
   p.sphere(-.071,.003,0,.01,.016,.016,gold,20,12,7)
   p.sphere(-.079,.003,0,.004,.008,.008,k===2?0x8be3d8:0xb82917,20,7,6)
  }
 })
}


// Three generations of guards. Shared scale, individually built slit,
// cheek lames, crest and horn profiles. All trim moves with the face shell.
import {PI,TAU,sin,cos,smooth,tint,tone,mix,abs,min,max} from './math.js'
import {gold,brass,iron,cream} from './rig.js'
import {jewel} from './coven.js'
const sides=[-1,1],shadow=0x100917,silver=0xafbdd5,lilac=0xb69bd0,slate=0x2d293f
const palette={
 6:[0x5c5362,0x997054,0xdbc09e,0x924032,0xfa841d],
 10:[0x4e396c,0x8d5982,0xfdbf76,0x761e65,0xff963c],
 16:[0x42204f,0x995f97,0xe6c8fc,0x85165c,0xc242fb]
}
function bridle(p,id,f){
 const [metal,accent,edge]=palette[id]
 const elder=id===16
 const short=id===10
 const path=elder?
  [[.113,.14,.001,.071],[.172,.141,.005,.072],[.229,.16,.021,.054],[.271,.219,.021,.047],[.283,.267,.015,.038],[.261,.326,.007,.029],[.226,.372,-.031,.009],[.211,.405,-.063,0]]:
 short?[[.113,.143,.003,.056],[.141,.171,.023,.048],[.195,.204,.038,.035],[.231,.266,.029,.024],[.226,.313,.009,0]]:
  [[.088,.141,.002,.053],[.139,.128,-.011,.068],[.202,.125,-.036,.062],[.241,.14,-.049,.051],[.278,.172,-.051,.046],[.295,.22,-.045,.043],[.287,.273,-.026,.029],[.26,.322,.004,.013],[.239,.349,.013,0]]
 const points=path.map(([x,y,z,r],i)=>[x*f,y,z,r,r*.922,i%2===0?metal:accent])
 p.tube(points,metal,20,12)
 for(let i=0;i<points.length-2;i++){
  const a=points[i],b=points[i+1]
  const s=(u,l,c)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)*l,mix(a[3],b[3],u)*l*.926,c]
  const lining=short?gold:i===0||i===4?edge:accent
  p.tube([s(.08,1.01,shadow),s(.12,1.096,lining),s(.241,1.096,lining),s(.274,1.026,metal),s(.633,.973,shadow)],accent,20,10)
 }
 if(!short){
  // A chisel-edged blade ends the older style of horn.
  const j=elder?.262:.279,y=elder?.266:.203
  p.tube([[j*f,y+.088,-.013,.005],[f*(j+.029),y+.027,.014,.036],[f*(j+.067),y-.023,.026,.044],[f*(j+.037),y-.037,.044,.036],[f*(j+.047),y-.085,.084,0]],metal,71,7)
  p.tube([[(j+.054)*f,y+.042,.007,.009],[(j+.076)*f,y+.008,.009,.007],[(j+.081)*f,y-.027,.026,.002]],edge,20,7)
 }
 p.sphere(.128*f,.13,.011,.037,.038,.052,metal,20,11,6)
}
export function visor(p,k){
 const id=k.id,[metal,accent,edge,,glow]=palette[id]
 const elder=id===16,plume=id===10
 p.bone=2
 p.rings(0,0,-.021,[[-.091,.079,.086,0,-.041],[-.002,.116,.114],[.031,.12,.141],[.135,.129,.154],[.197,.112,.122],[.269,.064,.079],[.287,0]],shadow,0,22)
 // The back is forged from overlapping curved bands.
 for(let j=0;j<4;j++){
  const y=.113-.053*j,r=.141-.006*j
  p.grid(18,4,(u,v)=>{
   const a=(u-.5)*PI*1.27
   p.v(r*sin(a)*(1-v*.108),y+.08*v-.049*cos(a),-.047-r*cos(a)*(.842-.057*v),u,v,71,tint(metal,v<.075?1.673:1.038))
  },true)
 }
 p.rings(0,0,-.011,[[.149,.14,.152],[.171,.142,.154],[.207,.126,.141],[.247,.104,.105],[.272,.048,.078],[.277,.006,.021]],metal,71,20,1,1,0,([x,y,z],a,j)=>[x,y-(j<2?.04*max(0,cos(a))**5:0),z])
 for(let f of sides){
  bridle(p,id,f)
  // Slit is lower at the bridge. The eye sits behind three individual
  // plates with a warm reflected edge just under the slit.
  p.tube([[f*.007,.095,.149,.007],[f*.04,.094,.145,.013],[f*.086,.105,.116,.013],[f*.116,.127,.068,.017],[f*.12,.126,.027,0]],shadow,0,9)
  p.tube([[f*.012,.077,.166,0],[f*.029,.087,.161,.007],[f*.051,.097,.157,.013],[f*.081,.113,.141,.008],[f*.113,.133,.103,0]],glow,21,8)
  p.tube([[f*.022,.081,.165,.001],[f*.048,.096,.17,.006],[f*.086,.119,.145,0]],0xffefcd,21,6)
  const rows=[
   [-.078,.047,.065,.071],[-.023,.095,.093,.058],[.036,.116,.119,.041],[.047,.115,.131,.026]
  ]
  p.grid(16,3,(u,v,i,j)=>{
   const a=PI*.503*u
   const [h,x,d,z]=rows[j]
   const notch=smooth(.7,1,u)
   p.v(f*x*sin(a),h+.044*u+(j===3?.001:.009*notch),z+d*cos(a),u,v,71,tint(metal,.86+.32*sin(18.851*u)))
  },f<0)
  p.tube([[0,.05,.163,.006],[f*.055,.066,.151,.009],[f*.099,.079,.111,.008],[f*.126,.096,.048,.014],[f*.135,.118,-.012,.001]],accent,20,8)
  p.tube([[f*.02,.064,.166,.002],[f*.059,.079,.151,.004],[f*.113,.097,.085,.001]],tint(glow,.866),21,6)
  for(let j=0;j<(elder?1:3);j++){
   const a=.18+.29*j,x=.123*sin(a)*f,z=.132*cos(a)+.029
   const y=.058+.021*a
   p.tube([[x,y,z,.005],[x*.989,y-.029,z+.002,.008],[x*.701,y-.089,z-.008,.007],[x*.452,y-.116,z-.021,.002]],shadow,0,6)
   p.tube([[x+.009*f,y,z,.003],[x*.982+.011*f,y-.037,z-.004,.003],[x*.73+.007*f,y-.089,z-.009,.002],[x*.452,y-.117,z-.019,.001]],edge,20,5)
  }
  p.tube([[f*.001,.122,.157,.012],[f*.041,.141,.152,.021],[f*.099,.168,.116,.029],[f*.149,.163,.04,.024],[f*.166,.189,-.052,0]],metal,71,9)
  p.tube([[0,.107,.166,.009],[f*.051,.129,.155,.007],[f*.107,.15,.115,.008],[f*.139,.134,.057,.003]],edge,20,7)
  p.tube([[.012*f,.144,.148,.008],[.076*f,.173,.139,.018],[.114*f,.196,.084,.022],[.128*f,.248,.02,.009],[.096*f,.291,-.04,0]],metal,20,8)
  p.tube([[.026*f,.139,.15,.003],[.084*f,.179,.139,.004],[.122*f,.232,.027,.002]],accent,20,7)
  p.sphere(.123*f,.072,.076,.009,.014,.011,edge,20,6,5)
  p.tube([[f*.121,.099,.048,.026],[f*.123,.035,.041,.031],[f*.139,-.039,.015,.021],[f*.116,-.079,.067,0]],metal,71,7)
 }
 p.tube([[0,-.087,.131,0],[0,-.073,.148,.01],[0,.043,.169,.012],[0,.114,.171,.015],[0,.164,.146,.029],[0,.278,.071,.015],[0,.319,.026,0]],metal,20,9)
 p.tube([[0,-.081,.144,.001],[0,.046,.177,.002],[0,.116,.187,.004],[0,.163,.169,.005],[0,.271,.091,.002],[0,.337,.022,0]],edge,20,6)
 if(plume){
  jewel(p,0,.171,.176,.021,.034,0xb75250)
  for(let f of sides)for(let j=0;j<3;j++){
   const l=j*.031
   p.tube([[.099*f,.141,.056,.015],[.141*f,.194+l,.023,.023],[.171*f,.308-l,.008-.056*j,.022],[.18*f,.362-.021*j,-.116*j,0]],j===1?gold:accent,20,7)
  }
 }else if(elder)jewel(p,0,.154,.183,.019,.031,glow,lilac)
 else{
  for(let j=0;j<7;j++){
   const x=.052+.006*j,y=.225-j*.012,z=.12+.013*sin(j*.931)
   p.tube([[x,y,z,.001],[x-.008,y-.009,z-.004,.004],[x-.004,y-.018,z-.005,0]],brass,20,5)
  }
 }
}


// Sculpted with curved spines and an asymmetric vane. The clipped wing
// has silvered broken pins. The scale bearer has gilded primary tips.
function feather(p,f,a,b,c,w,i,sun=false,large=false){
 const root=sun?(large?0xb99563:0xa77d41):(large?0x180e31:0x28163f)
 const tip=sun?(i%3===1?0xffedce:0xfdf9f4):(i%3===1?0xd396be:0x8d69bb)
 const torn=!sun&&large&&(i+2*f)%5===2
 p.grid(6,10,(u,v,l,j)=>{
  let s=u*2-1
  const shed=s>0?.957:.82
  const hook=(j===7+i%3||j===5&&i%2===0)&&l===(i%2?0:6)
  const width=(torn?1-.574*smooth(.556,1,v):1-v**6)*(.342+.685*sin(.897*PI*v))
  const r=w*width*s*shed*(hook?(sun?.77:.389):1)
  const t=v-(torn&&j===10?.081*(l%2)+.094*(l===5):0)
  const x0=mix(a[0],b[0],t),x1=mix(b[0],c[0],t)
  const y0=mix(a[1],b[1],t),y1=mix(b[1],c[1],t)
  const dx=x1-x0,dy=y1-y0,inv=1/(Math.hypot(dx,dy)||1)
  const x=mix(x0,x1,t)+r*dy*inv
  const y=mix(y0,y1,t)-r*dx*inv
  const z=mix(mix(a[2],b[2],t),mix(b[2],c[2],t),t)+w*width*(.209*(1-abs(s))+.181*s-.126*s*s)
  const pigment=sun&&large&&j>=9?tone(0xeca54f,cream,smooth(-.89,.91,s)):tone(root,tip,min(1,smooth(.069,.914,t)+.193))
  p.v(f*x,y,z,u,v,80,tint(pigment,(.93+.075*cos(i*5))*(1+.177*s-.161*s*s)))
 },f<0)
 if(large){
  const st=t=>{
   const v=.008*(1-t)
   return [mix(mix(a[0],b[0],t),mix(b[0],c[0],t),t)*f,mix(mix(a[1],b[1],t),mix(b[1],c[1],t),t),mix(mix(a[2],b[2],t),mix(b[2],c[2],t),t)+w*(.342+.685*sin(.897*PI*t))*(1-t**6)*.197,v]
  }
  p.tube([0,.21,.42,.613,.788,.963].map(st),sun?0xefca81:0xac78ab,80,5)
 }
}
export function pinion(p,f,sun){
 // Alula on the hooked leading edge, long primaries swept behind the
 // scapulars. Opposite injuries keep the two sides visibly distinct.
 const base=sun?0xd78639:0x392033,metal=sun?gold:brass,shine=sun?cream:lilac
 const mx=sun?1:.91,ht=sun?1:.82
 const stem=(x,y,z,r)=>[f*x*mx,y*ht,z,r]
 p.tube([stem(-.103,-.11,.056,.039),stem(.013,-.021,.011,.075),stem(.203,.161,-.095,.094),stem(.34,.339,-.207,.069),stem(.489,.478,-.263,.067),stem(.582,.498,-.319,.046),stem(.723,.446,-.317,0)],base,20,10)
 p.tube([stem(.089,.061,.018,.017),stem(.21,.247,-.081,.034),stem(.377,.437,-.126,.029),stem(.581,.532,-.248,.019),stem(.797,.433,-.302,0)],metal,20,8)
 for(let j=0;j<3;j++){
  const m=j*.052
  p.tube([stem(.151+m,.129,-.063,.019),stem(.244+m,.161+m,-.066,.023),stem(.332+m,.238+m,-.135,.009),stem(.372+m,.297+m,-.189,0)],shine,20,6)
 }
 for(let m=0;m<3;m++){
  const count=sun?15-m:12-m
  for(let i=count-1;i>=0;i--){
   const t=i/(count-1),j=i+m*7
   const off=.018*cos(j+1.58*f),d=.039*m-.014*i
   const h=sun?.91+.026*sin(i*5):.426+.038*cos(4.32*i)
   const len=sun?1:[1,.813,.742,.863,1,.815,.741,1,.552,.731,1,.993][f===1?i:11-i]
   const bend=(1-.271*m)*len
   const ax=.467-.403*t,ay=.363-.329*t
   const tx=sun?.739+.651*sin(PI*.926*t+.24):.503+.501*sin(PI*.938*t+.434)
   const ty=sun?h-1.755*t:h-.503*Math.sqrt(t)-.599*t
   const x=mix(ax,tx,bend)+off,y=mix(ay,ty,bend)+off
   const lift=(sun?.263:.371)*bend*sin(t*PI)
   const a=[ax,ay,-.208+d+.042*t]
   const b=[mix(ax,x,.691)+lift*.33,mix(ay,y,.371)+lift,.047-.251*bend+d]
   const c=[x,y,d-(sun?.387:.496)*bend-.193*t]
   feather(p,f,a,b,c,(sun?.147:.109)*(1-.173*m),j,sun,m===0)
  }
 }
 for(let j=0;j<6;j++){
  const x=.069+.069*j,y=.093+.071*j,z=-.014-.04*j
  feather(p,f,[x*.61,y*.67,z+.02],[x+.023,y+.171,z-.009],[x+.162,y+.067,z-.106],.063,j,sun)
 }
 for(let j=0;j<8;j++){
  const t=j/7,x=.391*t,y=.317*t,z=-.076-.159*t
  for(const s of sides){
   feather(p,f,[x,y,z+.021],[x+.131,y+.035,z+.065*s],[x+.23+.026*sin(2*j),y-.116,z+.018+.105*s],.073,j,sun)
  }
 }
 jewel(p,.247*f,.213,-.052,.032,.053,sun?0xc8771b:0xb543ad,metal)
}
export function remnant(p,pos){
 for(const f of sides){
  p.bone=f<0?26:27
  pos[p.bone].set(f*.161,.334,-.191)
  pinion(p,f,false)
 }
}
export function beat(r,t,walk,wind,strike,hurt){
 const rising=max(0,wind-strike),wave=sin(t*3.68)
 for(const f of sides){
  const joint=f<0?26:27
  r[joint].set(-.029+.054*wave-.217*rising+.136*strike,f*(.676+.153*wave+.234*walk-.693*rising+.587*strike+.311*hurt),f*(.04+.047*wave+.422*rising-.152*strike-.184*hurt))
 }
}


export function pauldron(p,k,f){
 const id=k.id,wing=id===10
 const [metal,accent,edge]=palette[id]
 const studs=wing?gold:brass
 // Plate is raised at the top of the arm. A rolled lip cuts back on
 // itself at the three ridges. The centre point hangs over the layer below.
 for(let j=0;j<3;j++){
  const r=.118+j*.018,z=.108+j*.017,y=-.153+j*.062
  const plate=j===2?metal:tint(metal,.683+j*.172)
  const angle=a=>.026*smooth(.279,1,.5+.511*cos(5*a))+.037*sin(f*a)+.006*cos(3*a)
  const rows=[
   [-.018,r*.821,z*.817,0,0,shadow],[-.022,r*1.03,z*1.03,0,0,accent],[-.014,r*1.08,z*1.08,0,0,edge],
   [.001,r*1.061,z*1.061,0,0,accent],[.017,r*1.029,z*1.029,0,0,plate],[.064,r*.909,z*.931,0,0,plate],
   [.106,r*.672,z*.658,0,0,tint(metal,1.25)],[.128,r*.31,z*.343,0,0,plate],[.134,.001,.001,0,0,plate]]
  const dx=(.039+j*.007)*f
  p.rings(dx,y,0,rows,metal,20,30,1,1,0,([x,y,z],a,i)=>[x,y+angle(a)*(1-smooth(.025,.965,i/8)),z])
  const n=j===2?11:7
  for(let i=0;i<n;i++){
   const a=(i+.5)*TAU/n
   if(sin(a)<-.437)continue
   p.sphere(dx+r*sin(a)*f,y+angle(f*a)+.026,z*cos(a),.008,.009,.009,studs,20,6,4)
  }
  for(let l of [-1,0,1,2,3]){
   const a=(l+.5)*TAU/5,d=sin(a)*f,e=cos(a),h=angle(a*f)
   if(d*f<-.743)continue
   p.tube([[dx+r*d*1.31,y-.059+h*.24,z*e*1.31,0],
           [dx+r*d*1.049,y+.004+h,z*e*1.05,.013],
           [dx+r*d*.976,y+.06+h*.78,z*e*.933,.011],
           [dx+r*d*.626,y+.109+h*.238,z*e*.641,.006],
           [dx+r*d*.177,y+.133,z*e*.247,.001]],accent,20,6)
   p.tube([[dx+r*d*1.33,y-.059+h*.24,z*e*1.33,0],[dx+r*d*1.108,y+.01+h,z*e*1.104,.006],[dx+r*d*.977,y+.071+h*.776,z*e*.967,.004],[dx+r*d*.613,y+.112+h*.248,z*e*.64,.002]],edge,20,5)
  }
 }
 if(wing){
  for(let j=2;j>=0;j--){
   const y=.033+j*.023,z=-.044+j*.067
   p.tube([[-.077*f,.053,z-.043,.011],[.031*f,y+.067,z*.322,.042],[.122*f,y+.049,z*.549,.039],[.214*f,y+.021,z*.931,.026],[(.276-j*.042)*f,y-.032,z*1.42,0]],metal,71,8)
   p.tube([[-.057*f,.056,z-.044,.001],[.032*f,y+.098,z*.322,.006],[.127*f,y+.079,z*.549,.008],[.211*f,y+.032,z*.931,.004],[(.276-j*.042)*f,y-.032,z*1.42,0]],gold,20,6)
  }
  jewel(p,.061*f,.031,.152,.021,.028,0xa93774)
 }else{
  for(let j of [-1,0,1]){
   const x=(j?.113:.143)*f,z=.078*j
   p.tube([[x*.699,.019,z*.617,.023],[x*.933,.072,z*.871,.041],[x*1.25,.121,z*1.24,.026],[x*1.337,.193-.037*abs(j),z*1.412,0]],iron,71,8)
   p.tube([[x*.892,.046,z*.774,.043],[x,.077,z*.953,.047],[x*1.062,.094,z*1.054,.041]],brass,20,9)
   p.tube([[x*1.114,.082,z+.033,.006],[x*1.321,.133,z*1.27+.021,.005],[x*1.337,.193-.037*abs(j),z*1.412,0]],edge,20,5)
  }
 }
}


export function gorget(p,k){
 const sun=k.id===17
 const [metal,accent,edge,cloth]=sun?[0xe8dbc9,0xb26930,0xffe7a3,0x952a39]:palette[k.id]
 p.bone=1
 const trim=sun?gold:accent
 const plate=(depth,i)=>{
  const x=.183-.018*i,y=.217-.049*i,d=.142-.012*i
  const lower=[[-.066,.736,.761,shadow],[-.064,.914,.942,accent],[-.057,.956,.973,edge],[-.047,.945,.972,trim],[-.038,.939,.971,metal],[.011,1,1,metal],[.056,1,1,metal],[.072,.92,.88,metal]]
  p.rings(0,y,.023,lower.map(([h,a,b,c])=>[h,x*a,d*b,0,0,c]),metal,20,28,1,1,0,([x,y,z],a,j)=>[x,y+(.032*smooth(-.16,.86,abs(sin(a)))-.041*max(0,cos(a))**6)*(.961-.397*smooth(0,6,j)),z+depth])
 }
 for(let j=2;j>=0;j--)plate(.003,j)
 if(sun){
  p.rings(0,.27,.004,[[-.058,.191,.162,0,0,accent],[-.032,.204,.178,0,0,edge],[-.021,.212,.167],[.023,.191,.153],[.063,.164,.145],[.079,.164,.143,0,0,gold],[.09,.178,.147,0,0,cream],[.104,.184,.153,0,0,accent],[.119,.153,.131]],metal,20,24,1,1,0,([x,y,z],a)=>[x,y-.063*max(0,cos(a))**5,z])
  for(let j=0;j<3;j++){
   for(let f of sides)feather(p,f,[.019,.195+j*.017,.189],[.115,.191+.047*j,.179],[.247,.229+.068*j,.09],.039,j,true)
  }
 }else{
  // Overlapping cloth winds about the lower face. The shadows in the
  // folds stay dark in the light of a forge.
  const ink=tint(cloth,.336),peaks=tone(cloth,0xf39898,.286)
  p.rings(0,.315,.005,[[-.107,.116,.134],[-.029,.171,.16],[.044,.176,.163],[.097,.141,.14]],cloth,23,23)
  for(let j=0;j<4;j++){
   const r=.159+.016*sin(j),z=r*.936
   const ribbon=[[-.053,.92,ink],[-.03,.996,tint(cloth,.845)],[-.012,1.037,peaks],[-.001,1.042,cloth],[.006,1.026,cloth],[.009,1.031,peaks],[.023,.966,cloth],[.051,.92,ink]]
   const pitch=.042*cos(j*2+.73)
   p.rings(0,.338+.031*(j-1),.013,ribbon.map(([h,a,c])=>[h,a*r,a*z,0,0,c]),cloth,23,32,1.41,2,0,([x,y,z],a,i)=>{
    const crease=.004*cos(11*a+j*.621+.53*i)+.005*cos(6*a-.3*i)
    const v=.071-.012*j
    return [x,y-v*max(cos(a+.342*j-.435),0)**3+pitch*sin(a)+crease,z+crease]
   })
  }
  for(let f of sides){
   p.tube([[.151*f,.301,.052,.013],[.134*f,.219,.111,.024],[.081*f,.144,.154,.024],[.01*f,.122,.163,.011]],slate,71,8)
   p.tube([[.167*f,.307,.058,.006],[.155*f,.222,.117,.007],[.091*f,.149,.164,.006],[.01*f,.126,.176,.003]],edge,20,6)
   p.tube([[.101*f,.278,.132,.023],[.091*f,.207,.158,.021],[.043*f,.138,.171,0]],metal,20,7)
  }
  if(!k.boss){
   p.tube([[0,.089,.166,0],[0,.152,.165,.014],[0,.189,.178,.021],[0,.238,.206,.007]],trim,20,8)
   jewel(p,0,.185,.195,.027,.04,k.id===6?0xe15716:0x952c7a,edge)
  }
 }
}


export function sword(p,k){
 const wing=k.id===10
 const [metal,accent,edge]=palette[k.id],hilt=wing?gold:brass,blade=wing?0xb7bccf:0x978575
 p.rod([0,0,-.23],[0,0,.184],.028,shadow,23,10)
 for(let j=0;j<10;j++){
  const z=-.196+j*.032
  p.rod([0,0,z],[0,0,z+.018],.033,j===0||j===9?edge:accent,20,9)
 }
 p.tube([[0,0,-.321,0],[0,0,-.259,.048],[0,0,-.221,.041],[0,0,-.184,.027]],metal,20,9)
 p.rod([0,0,-.259],[0,0,-.232],.051,hilt,20,9)
 const len=wing?1.232:1.122
 for(let f of sides){
  p.tube([[0,0,.149,.055],[0,.096*f,.149,.038],[0,.162*f,.163,.028],[0,.211*f,.229,.031],[0,.249*f,.322,0]],hilt,20,9)
  p.tube([[.001,.161*f,.143,.021],[.001,.186*f,.143,.031],[0,.211*f,.105,0]],metal,20,6)
  p.grid(12,19,(u,v,i,j)=>{
   const x=(u-.5)*2,t=abs(x)
   const w=.764+.207*sin(.946*v*PI)+.302*max(0,sin(PI*min(1,v*4.29)))+.152*cos(7*v)
   const g=max(0,1-(max(0,v-.747)/.255)**(wing?1.3:1.981))
   const broad=wing?1:.914
   const ridge=(.017+.017*(1-t)+.009*cos(PI*t*2))*min(1,(1-t)*5)
   const col=t>.958?silver:t>.762?blade:t>.629?accent:t>.33?metal:t>.159?shadow:iron
   p.v(f*ridge*g,x*.099*w*broad*g,.153+v*len,u,v,20,tint(col,1+.124*cos(2.54*i+j*1.67)+.158*sin(j*.751)))
  },f<0)
  p.tube([[.046*f,0,.214,.008],[.046*f,0,.376,.009],[.044*f,0,.697,.005],[.041*f,0,.921,.004],[.026*f,0,.143+len*.872,0]],k.col,21,5)
  p.tube([[.037*f,.017,.246,.007],[.051*f,.051,.132,.017],[.027*f,.128,.167,.01],[0,.196,.297,0]],edge,20,6)
  p.tube([[.037*f,-.017,.246,.007],[.051*f,-.051,.132,.017],[.027*f,-.128,.167,.01],[0,-.196,.297,0]],edge,20,6)
  p.matrix(.053*f,0,.193,0,.5*PI*f,0,1,()=>jewel(p,0,0,0,.049,.052,wing?0xfe671e:0xb4401a,hilt))
 }
}


// Heel cup and articulated sabatons. The toe tapers along +Z, with
// three interleaved lames running back over the instep.
export function sabaton(p,k){
 const sun=k.id===17
 const [body,accent,edge]=sun?[0xe9ddd1,gold,cream]:palette[k.id]
 const rim=sun?gold:k.id===16?silver:brass
 const sole=sun?0x684037:0x2d2031
 const pointed=([x,y,z])=>[x*(1-.357*smooth(.053,.157,z)),y,z+.033*smooth(.093,.176,z)]
 p.rings(0,0,.033,[[-.141,0,0],[-.141,.092,.146],[-.136,.106,.157],[-.119,.108,.158],[-.108,.104,.157,0,0,rim]],sole,23,20,1,1,0,pointed)
 p.rings(0,0,.027,[[-.11,.104,.161,0,0,accent],[-.078,.099,.143],[-.046,.089,.102,0,-.02],[-.019,.077,.08,0,-.03],[.041,.073,.072,0,-.023]],body,20,20,1,1,0,pointed)
 p.rings(0,.001,-.008,[[-.033,.084,.093],[-.018,.089,.086,0,0,rim],[.001,.083,.087],[.029,.091,.084],[.044,.096,.091,0,0,edge],[.053,.086,.083,0,0,accent],[.064,.067,.071]],accent,20,12,1,1,0,([x,y,z],a)=>[x,y-.016*cos(a*4),z])
 for(let j=0;j<3;j++){
  const z=.231-.061*j,y=-.118+.008*j,w=.082+.009*j
  p.grid(14,5,(u,v,i,h)=>{
   const a=(u-.5)*PI,b=cos(a)
   const width=w*(.774+.25*v+.082*j)
   const height=(.031+.024*j+.023*v)*(h===0?.819:1)
   const col=h===0?accent:h===1?edge:h===2?rim:tint(body,.781+.39*v)
   p.v(sin(a)*width,y+b*height,z-.051*abs(sin(a))-.084*v,u,v,20,col)
  })
 }
 p.tube([[0,-.114,.232,0],[0,-.079,.216,.006],[0,-.032,.161,.007],[0,.017,.097,.01],[0,.059,.073,0]],rim,20,6)
 for(let f of sides)p.tube([[.097*f,-.094,.014,.003],[.083*f,-.053,.054,.007],[.052*f,-.015,.109,.008],[0,-.013,.151,0]],edge,20,6)
}


export function knightCape(p,k){
 p.bone=23
 const sun=k.id===17,old=k.id===6
 const base=sun?0xb51c2a:old?0x721d1c:k.id===10?0x4a1f65:0x491746
 const trim=k.id===16?0xb274a5:old?0xa67547:gold
 const cast=sun?0xffdd91:old?0xe9bf78:k.id===10?0xe0a96d:lilac
 const black=tint(base,.31)
 const mantle=(a,t,under=0)=>{
  const f=(a-.5)*2
  const d=cos(a*26.43-.631+.69*t)+.545*sin(39.85*a+.047*t)
  const x=f*(.205+t*(sun?.296:.271)+.009*sin(t*7+a*13))
  const tail=old?.066*sin(a*81.7):.022*sin(a*59)
  const y=.013-t*(1.135+.073*abs(f))-.056*abs(f)-(tail+.046*sin(a*36)+.033*sin(a*16))*t**7
  const z=-.051-t*.311+d*(.023+t*.016)-.012*cos(15.726*t)+under
  return [x,y,z,d]
 }
 p.grid(54,28,(a,b,i,j)=>{
  const t=1-b,[x,y,z,d]=mantle(a,t)
  const edge=min(i,54-i)
  const c=edge===2||j===2?trim:edge===1||j===1?black:edge===0||j===0?tint(trim,.661):base
  p.v(x,y,z,a,b,23,tint(c,.937+.223*d-.132*abs(a-.5)-.149*sin(t*6.831)))
 })
 const seam=(fn,n,c,r)=>{
  const ps=[]
  for(let i=0;i<=n;i++){
   const [u,v,w=1]=fn(i/n)
   const [x,y,z]=mantle(u,v,-.008)
   ps.push([x,y,z,r*max(0,w)])
  }
  p.tube(ps,c,20,5)
 }
 // Keep the heraldry on the actual folds, including the rows at the hem.
 for(let f of sides){
  seam(t=>[.5+f*(.407-.037*sin(t*PI)),.068+.759*t,sin(PI*t)**.6],18,trim,.005)
  seam(t=>[.5+.414*f*t,.809+.034*cos(15*t+.6),.5+.54*sin(t*PI)],23,cast,.004)
  if(!sun){
   // Broken hour dial, echoed by the orbiting clock.
   seam(t=>[.5+f*.224*sin(t*PI),.386+.137*cos(t*PI),1.2-.563*abs(t-.5)],21,trim,.009)
   seam(t=>[.5+f*.181*sin(t*PI),.386+.113*cos(t*PI),.972],18,cast,.004)
   seam(t=>[.5+f*.159*sin(t*PI),.525-.288*t,sin(t*PI)**2],14,trim,.012)
   for(let i=0;i<5;i++){
    const a=(i+.5)*PI/5
    seam(t=>[.5+f*(.211+.095*t)*sin(a),.386+(.129+.054*t)*cos(a),1-t],4,cast,.014)
   }
  }else for(let i=0;i<4;i++){
   const v=.339+.053*i
   seam(t=>[.5+f*(.018+(.336-i*.043)*t),v-.127*t+.036*sin(t*PI),sin(PI*t)**.7],10,cast,.023)
   seam(t=>[.5+f*.091*sin(t*PI),.536-.289*t,sin(t*PI)**2],13,trim,.008)
  }
 }
 seam(t=>[.5,.159+.498*t,sin(PI*t)**2],17,cast,.011)
 seam(t=>[.347+.306*t,.386,sin(PI*t)],13,cast,.007)
}

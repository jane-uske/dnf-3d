import {cos,sin,PI,TAU,abs,max,clamp,angle,diff,tint,rng,V} from './math.js'
import {skin,skeleton,Rig,plant,lock,groundShade,placeRig,silhouette,gold,brass,iron,cream,leather,coal} from './rig.js'
import {Pen} from './mesh.js'
const heads=[
 // eye x, torso x, crown, forehead, eye, mouth, chin, face width, hair, skin, cloth, shoulders
 [270,264,5,52,82,117,148,41,0x776470,0xe6a069,0x37416c,1.214],
 [769,765,20,68,110,137,164,35,0x813628,0xffb67f,0xfdbd4a,.932],
 [1271,1267,3,52,92,121,146,37,0xdd9d59,0xffbf83,0x98222a,.996],
 [265,261,8,44,78,104,137,43,0x35364a,0xd68e60,0x344980,1.297],
 [767,765,22,68,101,132,154,36,0x22233a,0xffbe8e,0x226871,.963],
 [1264,1262,5,55,85,112,155,40,0x2d2029,0xd88b5a,0xa94432,1.133]
]
const atlas=(p,rows,opts={})=>skin(p,rows,{w:1536,h:1024,n:11,...opts})
const defs=new Map()
const millet=0xffcf70,wine=0xa12e29,coalBlack=0x1b1421,pewter=0xbfc1cf
function face(p,i){
 const [x,,top,fore,eye,lip,chin,w,hair,flesh]=heads[i]
 p.bone=1;p.cyl(0,.463,.003,.056,.148,i===3?iron:flesh,i===3?20:0)
 p.bone=2
 if(i===3){
  atlas(p,[
   [.007,.072,.097,.008,130,x,36],[.061,.092,.114,.011,107,x,45],
   [.122,.093,.114,.01,76,x,43],[.138,.093,.107,0,63,x,47],[.197,.081,.083,-.011,28,x,39],[.23,.017,.033,-.008,11,x,16]
  ],{n:17})
  p.rings(0,0,0,[[.135,.099,.122,0,.004],[.149,.098,.12,0,.003],[.182,.083,.1],[.216,.053,.061],[.229,0]],iron,20,17)
  p.tube([[0,.14,.124,.011],[0,.213,.057,.012],[0,.247,-.006,.009],[0,.211,-.083,.007],[0,.134,-.116,.009]],pewter,20)
  p.box(0,.113,.132,.106,.014,.009,0xffb633,21)
  for(let d of [-1,1]){
   p.sphere(.091*d,.118,-.011,.017,.023,.023,gold,20)
   p.tube([[.082*d,.115,-.023,.024],[.101*d,.066,-.043,.039],[.126*d,.045,-.076,.002]],iron,20)
  }
  return
 }
 const ww=i===0?1.142:i===5?1.07:1
 atlas(p,[
  [.013,.015*ww,.034,.046,chin-1,x,w*.34],[.034,.047*ww,.063,.023,lip+5,x,w*.786],
  [.069,.067*ww,.081,.013,lip-9,x,w],[.09,.073*ww,.083,.007,eye+9,x,w],
  [.118,.079*ww,.087,.004,eye-6,x,w],[.16,.081*ww,.086,0,fore,x,w],
  [.19,.076*ww,.074,-.009,(top+fore)*.5,x,w*.911],[.213,.052,.051,-.01,top+9,x,w*.67],[.224,0,0,0,top+5,x,0]
 ],{shape:.802,n:18,warp:([a,y,b],s,c,j)=>[a,y,b+max(0,c)*max(0,1-abs(s)*4.1)*(j===3?.013:j===2?.005:.001)]})
 p.sphere(0,.147,-.041,.092*ww,.096,.071,hair,23,17,11)
 for(let d of [-1,1]){
  p.sphere(d*.077*ww,.091,.002,.015,.022,.013,flesh)
  if(i===1||i===5)p.hoop(d*.084,.064,.002,.014,.003,gold,20,10)
 }
 const random=rng(200+i)
 for(let j=0;j<19;j++){
  const a=TAU*j/19,f=sin(a),c=cos(a)
  if(c>.621)continue
  const l=i===1?.074:i===4?.047:i===5?.011:-.021
  const bend=random(.009,.032),q=f*.087*ww,r=c*.091-.012
  lock(p,[[q*.586,.216,r*.59,.037],[q,.136,r,.041],[q+f*bend,.085-l*.67,r*1.193,.029],
    [q+f*bend*1.66,random(.041,.08)-l,r*1.35-.029,.003]],hair,tint(hair,1.53),6,[f,.19,c])
 }
 for(let j=-4;j<=4;j++){
  let a=j*.017*ww,y=(i===4?.124:.146)+random(-.018,.019)
  if(i===5)continue
  lock(p,[[a*.41,.206,.028,.025],[a,.181,.077-.0016*j*j,.024],[a+random(-.017,.009),y,.096-.0016*j*j,.001]],hair,tint(hair,1.392),8)
 }
 if(i===0){
  for(let d of [-1,1])for(let j=0;j<5;j++){
   const h=.002*j
   lock(p,[[0,.073+h,.091,.006],[d*(.013+h),.073+h,.103,.008],[d*(.039+h),.065+h,.093,.007],[d*(.062+h),.052+h*1.71,.079,.001]],0x815e54,j%2?0xc2aa9f:0xe6d5b9)
  }
  for(let j=-5;j<6;j++){
   let x=.014*j
   lock(p,[[.46*x,.184,.042,.027],[x,.224,.046,.026],[x+.023,.245-.0011*j*j,.033,.017],[x+.033,.224,.017,.001]],hair,0xd4c3bb)
  }
  p.rings(0,0,0,[[.15,.11,.108],[.171,.112,.106],[.191,.108,.097]],0x3d486f,23)
  for(let j=-1;j<=1;j++)lock(p,[[-.083,.168,-.052,.014],[-.125,.124,-.087,.028],[-.168+j*.022,.021+j*.036,-.142,.002]],0x393866,0x716490)
 }else if(i===1){
  p.rings(0,0,-.023,[[.14,.109,.078],[.195,.118,.113],[.226,.079,.071],[.238,0]],0xe69331,22)
  for(let d of [-1,1])lock(p,[[0,.208,.05,.023],[.063*d,.239,.055,.046],[.113*d,.281,.053,.006]],0xd27721,0xffda5f)
  p.sphere(0,.217,.065,.027,.023,.021,millet,22)
 }else if(i===2){
  p.matrix(0,.207,-.005,.12,.013,-.129,1,()=>{
   p.rings(0,0,0,[[-.057,.093,.103],[-.041,.114,.122],[-.008,.132,.12],[.032,.079,.081],[.047,0]],wine,23,19)
   p.sphere(0,-.037,.087,.082,.012,.07,0x6e2e2b,23)
   p.sphere(-.081,-.021,.092,.012,.013,.013,gold,20)
  })
 }else if(i===4){
  for(let d of [-1,1]){
   p.hoop(d*.038,.106,.095,.031,.0028,coalBlack,0,18)
   p.hoop(d*.038,.106,.098,.031,.0017,gold,20,18)
   p.rod([d*.067,.107,.091],[d*.091,.116,0],.0026,gold,20)
  }
  p.box(0,.109,.106,.018,.003,.004,brass,20)
 }else{
  lock(p,[[0,.041,.082,.027],[0,.023,.083,.022],[0,-.006,.084,.001]],hair,0x634545)
  const red=0xab2b51
  p.sphere(0,.19,-.005,.142,.093,.126,red,23,17)
  for(let j=-1;j<2;j++){
   p.matrix(0,.178+.021*j,.007,0,0,.208*(j%2||-1),1,()=>{
    p.rings(0,0,0,[[-.026,.134,.119],[.006,.144,.126],[.024,.137,.106]],j?0xb03e5c:0x842543,23)
   })
  }
  p.sphere(0,.209,.131,.023,.025,.01,gold,20)
  p.sphere(0,.21,.141,.012,.014,.008,0x73e4c7,21)
 }
}

function jacket(p,i){
 const [,x,,,,,chin,,,,cloth,W]=heads[i]
 const guard=i===3,woman=i===1||i===4
 p.bone=1
 const w=woman?.843:i===0?1.096:1
 const belt=[403,379,411,372,362,369][i],lo=chin+14
 const tex=t=>lo+(belt-lo)*t
 atlas(p,[
  [-.134,.13*W,.093,.014,belt+27,x,67*W],[-.006,.122*W*w,.101*w,.003,belt-9,x,61*W],
  [.108,.117*W*w,.084*w,.008,tex(.708),x,54*W],[.175,.129*W*w,.096*w,.012,tex(.564),x,63*W],
  [.234,.146*W,.098,.012,tex(.442),x,67*W],[.29,.158*W,.113,0,tex(.364),x,74*W],[.353,.169*W,.094,0,tex(.158),x,89*W],
  [.396,.137*W,.077,.001,tex(.057),x,61*W],[.432,.066,.057,0,lo,x,38]
 ],{n:15})
 p.bone=0
 atlas(p,[[-.046,.143*W,.091,0,belt+97,x,66*W],[.011,.153*W,.104,0,belt+67,x,72*W],[.088,.152*W,.108,0,belt+25,x,69*W],[.165,.137*W*w,.099,.008,belt-1,x,66*W]])
 const strap=i===5?0x984e80:i===1?0x793a25:leather
 p.rings(0,.122,0,[[-.029,.147*W,.106],[-.019,.154*W,.113],[.022,.154*W,.116],[.033,.143*W,.102]],strap,23)
 p.box(.01,.126,.119,.068,.054,.023,gold,20)
 p.box(.01,.126,.129,.044,.032,.018,strap,23)
 if(guard||i===1){
  const L=guard?.246:.219,R=guard?.277:.278
  function row(y,r,z,v,m=1){return [y,r,r*.8,z,v,x,r*398*m]}
  atlas(p,[row(-L,R,.01,guard?539:568),row(-L+.046,R*.976,.008,541),row(-L*.3,R*.827,0,478),row(.077,.169*W,0,belt+21),row(.113,.146*W,0,belt+7)],{n:19,
   warp:([a,y,b],s,c,j)=>{
    const angle=Math.atan2(s,c)
    return [a,y+(j<3?.015*sin(angle*6):0),b*(1+.061*sin(13*angle))]
  }})
 }
 if(guard){
  p.bone=25
  p.grid(5,9,(s,t)=>{
   const x0=(s-.5)*2
   p.v(x0*.091,.015-.593*(1-t)+.069*abs(x0),.081+.041*(1-t)-x0*x0*.023,(x+x0*42)/1536,1-(714-t*321-39*abs(x0))/1024,30,0xffffff)
  })
 }
 if(i===4){
  for(let d of [-1,1]){
   p.bone=d<0?19:20
   p.grid(7,10,(s,t)=>{
    let f=d*(s-.31)
    p.v(d*.056+f*(.101+.093*(1-t)),-.468*(1-t),-.04-.093*(1-t)+.16*s,.5+(s*.036+.041)*d,1-(701-305*t-75*s)/1024,30,0xffffff)
   })
  }
 }
 p.bone=1
 if(guard||i===4){
  p.rings(0,.401,-.012,[[-.043,.133,.099],[.024,.091,.083],[.079,.086,.086]],guard?iron:cloth,guard?20:23)
  p.cyl(0,.473,-.012,.09,.008,gold,20,14)
 }
 if(i===2||i===4){
  let c=i===2?cream:wine
  for(let d of [-1,1]){
   lock(p,[[d*.007,.406,.073,.013],[d*.036,.368,.094,.032],[d*.051,.298,.121,.003]],c,tint(c,1.316))
  }
  p.sphere(0,.388,.107,.019,.019,.013,gold,20)
 }
 if(i===1||i===4){
  p.hoop(-.071,.324,.104,.016,.003,gold,20,11)
  p.sphere(-.071,.325,.108,.009,.011,.008,i===1?0x55d4bd:0xfa7457,21)
 }
}
function limb(p,i,d,pos){
 const [,x,,,,,,,,s,,W]=heads[i],guard=i===3
 const arm=d<0?4:7,leg=d<0?10:13,A=(i===5?1.1:i===1?1.245:W)
 pos[arm].x=.165*d*W;pos[leg].x=.094*d*(.774+.226*W)
 const at=(bone,rows,n=9)=>{
  p.bone=bone
  atlas(p,rows.map(([y,r,tx,ty,f,deep=1,z=0])=>[y,r,r*deep,z,ty,x+d*tx,f]),{n})
 }
 const shoulder=i===0?145:i===1?102:i===2?109:i===3?126:i===4?94:110
 const elbow=[180,146,149,163,138,151][i],wrist=[201,165,190,191,164,189][i]
 const cuff=[393,439,483,457,473,396][i],stop=cuff<452?332:353
 at(arm,[[.071,.027*A,shoulder,195,20],[.03,.06*A,shoulder+4,222,32],[-.042,.067*A,shoulder+12,255,33],[-.164,.057*A,(shoulder+elbow)/2,291,32],[-.234,.052*A,elbow-4,stop-31,29],[-.309,.045*A,elbow,stop+2,25]])
 let puff=i===1||i===4
 at(arm+1,[[.024,.047*A,elbow,stop,25],[-.043,(puff?.068:.056)*A,elbow+.1,stop+26,27],[-.101,(puff?.062:.051)*A,elbow+7,(stop+cuff)*.5,24],[-.181,.044*A,wrist-9,cuff-31,22],[-.246,.039*A,wrist-2,cuff-13,19],[-.286,.036*A,wrist,cuff,16]])
 if(guard){
  p.bone=arm
  p.rings(0,0,0,[[-.057,.111,.115],[-.024,.119,.118],[.047,.097,.097],[.086,.047,.048],[.099,0]],iron,20,13)
  p.cyl(0,-.053,0,.116,.019,gold,20,14,.121)
  p.cyl(0,-.175,0,.081,.058,d===1?wine:0x1f2742,22,12,.084)
 }else if(i===2||i===4){
  p.rings(0,0,0,[[-.264,.052,.051],[-.204,.05,.051]],i===2?wine:cream,22)
  p.cyl(0,-.218,0,.053,.009,gold,20,12,.055)
 }
 p.bone=arm+2
 const closed=i===3||i===4||i!==0&&(i===2?d>0:d<0),palm=guard?leather:s
 p.sphere(0,-.034,.002,.029*W,.046,.041,palm,guard?23:0,12,7)
 for(let j=0;j<4;j++){
  let z=.034-j*.019,h=.062+.003*cos(j),m=.105-.012*abs(j-1.33)
  const c=tint(palm,1-.064*j)
  if(closed){
   p.tube([[d*.014,-.049,z,.013],[d*.017,-h-.008,z,.013],[0,-.086,z,.012],[-d*.026,-.079,z,.01],[-d*.036,-.061,z,.005]],c,0,7)
  }else{
   let h0=m+.039
   p.tube([[d*.01,-.051,z,.012],[d*.022,-.078,z,.012],[d*.023,-m,z,.011],[d*.012,-h0+.013,z*1.187,.01],[d*.006,-h0,z*1.257,.004]],c,0,7)
  }
 }
 p.tube([[-d*.013,-.026,.014,.016],[-d*.031,-.049,.033,.017],[-d*.041,-.071,.035,.013],[-d*.043,-.08,.024,.005]],palm,0,8)
 const turn=i===0?92:i===2?84:i===3?97:87
 const material=guard?0x8c8aa7:i===0||i===5?0xc57e3d:i===2?0x49313d:0x774935
 let wide=guard?1.17:i===5?1.289:i===0?1.144:1
 const z=guard?91:58
 at(leg,[[.044,.077*wide,z,461,37],[-.069,.092*wide,z,513,48],[-.169,.093*wide,z+6,572,43],[-.274,.082*wide,turn-3,617,42],[-.385,.076*wide,turn,671,36],[-.437,.069*wide,turn,703,33]],11)
 const ankle=[121,102,108,123,105,112][i]
 at(leg+1,[[.036,.076*wide,turn,691,36],[-.027,.077*wide,turn,723,41],[-.115,(i===5?.097:.076)*wide,turn+9,776,41],[-.197,(i===5?.093:.068)*wide,turn+16,823,35],[-.23,.057*wide,ankle-5,852,29],[-.324,.05*wide,ankle,902,27],[-.444,.051*wide,ankle,947,24]])
 if(guard){
  p.sphere(0,-.031,.037,.091,.083,.063,iron,20,11,8)
  p.cyl(0,-.086,0,.094,.013,gold,20,12)
 }
 p.cyl(0,i===5?-.246:i===4?-.07:-.143,0,.078*wide,.037,material,guard?20:23,12,.083*wide)
 p.bone=leg+2
 p.rings(0,0,.039,[[-.116,.075,.139],[-.078,.077,.143],[-.054,.076,.128],[-.027,.071,.119,0,-.012],[.073,.054,.066,0,-.037]],material,guard?20:23,12)
 p.cyl(0,-.107,.043,.079,.022,coal)
 p.sphere(.004*d,-.076,.127,.066,.041,.068,guard?pewter:material,guard?20:23,11,6)
 if(i===5)lock(p,[[0,-.069,.138,.041],[d*.012,-.053,.199,.022],[d*.018,.021,.211,.002]],material,gold)
}

function cargo(p,i,pos){
 const brown=0x773c25
 if(i===0){
  // Carrying a turned wooden cask lashed to a harness.
  p.bone=23
  pos[23].set(0,.231,-.139)
  p.rings(0,0,-.168,[[-.249,.127,.113],[-.231,.174,.162],[-.066,.201,.19],[.121,.194,.182],[.259,.166,.15]],0xe6bc76,1,17,2,.78)
  p.cyl(0,.258,-.168,.165,.021,0xa8714e,1,17)
  for(let y of [-.186,.033,.184]){
   p.cyl(0,y,-.168,abs(y)>.169?.191:.207,.044,0x6d6172,20,17)
  }
  for(let d of [-1,1])p.tube([[d*.176,-.189,-.086,.019],[d*.179,.111,.058,.023],[d*.153,.202,.021,.023],[d*.144,.172,-.122,.017]],brown,23,7)
 }else if(i===1){
  p.bone=21
  p.hoop(-.047,-.121,.003,.146,.01,brass,1,16,PI)
  p.rings(-.047,-.165,0,[[-.16,.121,.095],[-.063,.167,.143],[.024,.185,.152]],0xe8b077,1,15,2,.5)
  for(let j=0;j<5;j++)p.cyl(-.047,-.298+j*.039,0,.147+.01*j,.009,0xbc7349,1,15)
  const random=rng(303)
  for(let j=0;j<20;j++){
   const a=2.41*j,r=.031+.123*random(0,1),x=-.047+r*cos(a),z=r*sin(a),y=random(-.163,-.094)
   p.rod([-.041,-.172,0],[x,y,z],.011,0x50994a,22,5)
   p.sphere(x,y-.021,z,.043,.024,.04,0x46874c,23,6,4)
   p.sphere(x,y,z,.031,.024,.035,[0xdd4443,0xd87cd5,0xfff7d0,0xff981e][j%4],22,7,4)
   p.sphere(x,y+.018,z,.012,.013,.013,gold,21,5,3)
  }
 }else if(i===2){
  p.bone=23;pos[23].set(-.16,.051,-.074)
  p.box(0,0,0,.222,.212,.164,leather,23)
  p.box(0,.04,-.085,.229,.133,.025,brown,23)
  p.box(0,-.013,-.102,.042,.093,.012,brass,20)
  p.box(0,-.011,-.109,.023,.041,.008,gold,20)
  p.matrix(.016,.119,.002,.04,.06,-.23,1,()=>{
   p.box(0,0,0,.144,.064,.012,cream,22)
   p.sphere(0,.015,-.008,.013,.013,.004,wine,22)
  })
  p.bone=1
  p.tube([[-.12,.074,-.105,.022],[.017,.216,-.134,.026],[.133,.393,-.063,.026],[.133,.414,.063,.024]],brown,23,7)
  p.bone=22
  p.matrix(0,0,.034,.092,-.135,.084,1,()=>{
   p.box(0,0,0,.157,.109,.023,0xffe0a7,22)
   p.face([-.076,.053,.013],[.076,.053,.013],[0,-.013,.013],null,cream,22)
   p.sphere(0,-.008,.016,.012,.012,.005,wine)
  })
 }else if(i===3){
  p.bone=21
  p.cyl(-.019,.12,0,.017,1.781,0x663d31,1,9,.024,.19,2.4)
  for(let y of [-.768,.823,.937])p.cyl(-.019,y,0,.031,.042,gold,20,11)
  p.cyl(-.019,1.107,0,.067,.311,pewter,20,6,.002)
  p.tube([[-.018,.91,0,.012],[.139,.828,0,.008],[.177,.887,0,.021],[.121,.829,0,.024],[-.016,.839,0,.018]],gold,20,7)
  p.bone=22
  p.cyl(.016,-.138,.029,.074,.171,0xffc75e,21,9)
  for(let h of [-.235,-.055]){
   p.cyl(.016,h,.029,.088,.029,iron,20,9,.078)
   p.cyl(.016,h+.01,.029,.091,.008,gold,20,9,.079)
  }
  for(let j=0;j<4;j++)p.cyl(.016+.072*cos(j*PI*.5),-.142,.029+.072*sin(j*PI*.5),.006,.197,brass,20,6)
  p.hoop(.016,-.021,.029,.042,.007,brass,20,9)
 }else if(i===4){
  p.bone=21
  p.box(.045,.023,.037,.209,.266,.051,0xa98a5c,22)
  for(let f of [-1,1])p.box(.045,.023,.037+f*.032,.22,.275,.012,0x22546b,23)
  p.box(-.061,.023,.037,.021,.279,.081,leather,23)
  p.hoop(.05,.032,.078,.054,.0036,gold,20,12)
  p.sphere(.05,.032,.077,.023,.021,.005,millet,20)
  p.bone=22
  p.cyl(0,.017,0,.024,.182,cream,22)
  p.cyl(0,.028,0,.027,.023,wine,22)
 }else{
  p.bone=23;pos[23].set(0,.211,-.153)
  p.box(0,0,-.108,.432,.449,.235,0xad703a,1,.63,.76)
  p.box(0,.171,-.107,.447,.085,.252,0x693339,23)
  p.box(0,.082,-.236,.192,.116,.041,brown,23)
  for(let d of [-1,1]){
   p.box(.157*d,0,-.227,.038,.441,.018,0x4d241e,23)
   p.box(.157*d,.069,-.243,.047,.052,.02,brass,20)
   p.rod([.218*d,-.152,-.138],[.231*d,.357,-.134],.067,d>0?wine:0x0c766d,23,11)
   p.rod([.231*d,.335,-.134],[.231*d,.351,-.134],.069,gold,20)
  }
  p.rod([-.233,.289,-.091],[.193,.289,-.091],.092,0xffc16f,22,15)
  p.rod([.195,.289,-.091],[.199,.289,-.091],.063,brass,22,12)
  p.bone=21
  p.rod([-.019,-.877,0],[0,.314,0],.024,0x94512b,1)
  p.hoop(0,.356,.011,.056,.016,gold,20,13)
  p.sphere(0,.356,.011,.031,.039,.031,0x7feac4,21,9,6)
 }
}
export function passer(i){
 if(defs.has(i))return defs.get(i)
 const key=i<3?'errands':'guild',p=new Pen(),pos=skeleton()
 pos[2].y-=i===0?.027:.017
 p.mask=silhouette(key)
 face(p,i)
 jacket(p,i)
 for(let d of [-1,1])limb(p,i,d,pos)
 cargo(p,i,pos)
 const def={skin:key,geo:p.toGeo(),pos,scale:[1.009,.914,.939,1.046,.946,.961][i]}
 defs.set(i,def);return def
}
export function errandsPose(rig,n,t,who,talk=false){
 rig.reset()
 const i=n.look,r=rig.rot,p=rig.pos,g=talk?1:n.gesture,q=n.stride
 const W=talk?0:n.walk,s=sin(q)*W,w=cos(q)*W,j=sin(t*2.9)
 const haste=clamp((n.pace-1.52)*1.5)
 const lean=i===0||i===5?.167:i===3?.016:.033
 p[0].y=.95+.004*j+W*(-.032+.042*s*s)-.027*haste*W
 p[0].x=.024*w+.004*j
 r[0].y=-w*.12+.024*sin(t)
 r[1].set(lean+.081*W+.123*haste*W+.014*j,.248*w+.028*sin(t*.88),-.034*s)
 const delta=clamp(diff(n.yaw,angle(n,who)),-.7,.7)
 r[2].set(-lean*.83-.144*haste*W+.036*cos(t*.84)+(talk?.113*sin(t*4.762):0),-.173*w+.219*sin(t*.81)*(1-n.gaze)+delta*n.gaze,.044*sin(t*1.24))
 if(i===4&&!n.gaze&&!W)r[2].x-=.216+.091*sin(t)
 for(let d of [-1,1]){
  const lift=max(0,d*s),stride=.32+.119*haste
  plant(rig,d,d*(.129-.016*W),.119+lift*(.118+haste*.134),-d*w*stride+d*.052*(1-W),d*(.136+.11*(1-W)),.358*lift+.043*d*w)
  const m=d===-1?4:7
  r[m].set(.118+d*w*(.48+.132*haste),.044*d,d*(.183+.054*abs(w)))
  r[m+1].x=-.327-.066*s-.111*W
 }
 if(i===1||i===3||i===4||i===5){
  r[4].set(.126+.124*w,i===4?-.442:-.06,i===1?-.263:i===4?-.197:-.226)
  r[5].set(i===1?-.827:i===3?-1.366:-1.411,0,.023)
  r[21].set(-(r[4].x+r[5].x+r[1].x)-.114*s,i===4?-.256:.05,-r[4].z+.021*s)
 }
 if(i===3){
  r[7].x=.176-.214*w;r[8].x=-.42-.163*g
  r[22].set(-r[7].x-r[8].x+.247*s,0,-.176)
  r[25].x=-.211-.472*abs(w)
 }else if(i===2||i===4){
  r[7].x-=.474*g
  r[8].x-=.774*g+.576*W
  r[22].x=-r[7].x-r[8].x+.032*s
  r[19].x=.13+.132*s;r[20].x=.13-.132*s
  r[23].x=.142*s;r[23].z=.051*w
 }else{
  r[7].x-=.629*g
  r[7].z+=.294*g
  r[8].x-=.988*g
  r[8].z+=.061*g
  r[9].z+=.222*sin(t*5.11)*g
  r[23].x=-.038+.042*w;r[23].z=.021*j-.03*w
 }
 rig.update()
}
export class Residents{
 constructor(scene){this.scene=scene;this.rigs=[]}
 hide(){
  for(let r of this.rigs)if(r)r.node.visible=r.shade.visible=false
 }
 paint(c,t,camera,talk){
  if(!c?.rounds||c.match||c.run){this.hide();return}
  const p=camera.position,v=camera.matrixWorldInverse.elements
  for(let n of c.rounds.list){
   let r=this.rigs[n.id]
   let show=n.visible
   if(show){
    const h=c.w.field(n.x,n.z)
    const x=n.x-c.a.x,y=h-c.a.y,z=n.z-c.a.z
    const ahead=v[2]*x+v[6]*y+v[10]*z
    if(p.distanceTo(V(n.x,h+1,n.z))<1.44||n!==talk&&ahead>.09&&abs(v[0]*x+v[4]*y+v[8]*z)<.65+.19*ahead)show=false
   }
   if(!show){
    if(r)r.node.visible=r.shade.visible=false
    continue
   }
   if(!r){
    this.rigs[n.id]=r=new Rig(passer(n.look))
    this.scene.add(r.node);groundShade(r,this.scene)
    if(n.id===6)r.main.uniforms.dye.value.set(1.218,.899,.832)
   }
   const speaking=talk===n
   r.node.visible=true;r.ink.visible=abs(n.x-c.a.x)+abs(n.z-c.a.z)<23
   placeRig(r,n.x,c.w.field(n.x,n.z),n.z,speaking?angle(n,c.a):n.yaw,c.w.field)
   errandsPose(r,n,t+n.id*1.673,c.a,speaking)
  }
 }
}

let cabman
// A seated postilion, sharing the older dock workers' face and boots. The hat,
// scarf, coat and steering pose stay legible against the gold carriage windows.
export function driverDef(){
 if(cabman)return cabman
 const p=new Pen(),pos=skeleton()
 const key='errands'
 pos[2].y-=.027
 p.mask=silhouette(key)
 face(p,0);jacket(p,0)
 for(let d of [-1,1])limb(p,0,d,pos)
 p.bone=2
 p.matrix(0,.155,0,.067,.083,-.052,1,()=>{
  p.rings(0,0,0,[[-.011,0],[-.01,.189,.209],[.003,.196,.218],[.007,.127,.141],[.012,.116,.128],[.107,.125,.136],[.13,.108,.117],[.132,0]],0x242133,23,25)
  p.cyl(0,.034,0,.136,.042,0x962429,23,24)
  p.cyl(0,.056,0,.137,.006,gold,20,24)
  p.sphere(0,.031,.14,.024,.023,.012,millet,20)
  for(let d of [-1,1])for(let j=0;j<4;j++){
   p.tube([[.019*d,.032+j*.003,.129,.011],[.042*d,.019+j*.008,.128,.005],[.065*d,.021+j*.012,.121,.002]],gold,20,6)
  }
 })
 p.bone=1
 p.rings(0,0,0,[[.327,.141,.107],[.367,.162,.131],[.401,.133,.12],[.435,.112,.114],[.46,.072,.076]],0xc23827,23,21)
 p.bone=0
 p.box(0,.124,.168,.104,.075,.024,brass,20)
 p.box(0,.126,.181,.069,.042,.008,leather,23)
 return cabman={skin:key,geo:p.toGeo(),pos,scale:.995}
}


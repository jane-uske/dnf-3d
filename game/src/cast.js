import {mantle,hem,letter} from './bellrose.js'
import {cos,sin,mix,smooth} from './math.js'
import {dispatchBag,ranger,hood,chaussure,breeches,cuff,blouse,sleeve,fingers,mallet} from './seamstress.js'
import {contactHand,presentation,shiftWeight,answer} from './gestures.js'
import {lance,setStaff,watch} from './sentinel.js'
import {maneStyle} from './tresses.js'
import {folio,portrait,lookAt,colors} from './residents.js'
import {Pen} from './mesh.js'
import {IM} from './paint.js'
import {skin,stand,silhouette,skeleton,brass,gold,iron,leather} from './rig.js'
import {seaPose} from './ship-tools.js'
import {seaCoat,seaSleeves,seaAttire} from './outfitters.js'
const store=new Map()
function wrap(p,rows,opts={}){
 if(p.reverse){
  const c=center[p.look],back=seam[p.look]
  rows=rows.map(row=>{
   const [, , , ,y,x,r]=row
   const bx=back-(x-c)
   return [...row,y,bx,r]
  })
 }
 skin(p,rows,{w:1536,h:1024,n:10,...opts})
}
const center=[253,753,1276,263,769,1275,255,756,1276,262,752,1266,257,769,1271,268,767,1282,281,778,1282,263,769,1278]
const seam=[242,748,1253,255,766,1267,255,769,1271,256,766,1266,255,765,1260,264,765,1270,266,761,1245,262,755,1268]
const shirt=[0x304065,0x763b25,0x455531,0x751729,0x364769,0x405030,0x822030,0x392e59,0x3f3441,0x651947,0x272748,0x355482,0x843325,0x522445,0x874328,0x292039,0x4c512c,0x18404b,0x50283e,0x34304e,0x333677,0xeeb077,0x361638,0x583837]
const baseChin=[141,142,137,165,128,151,150,114,142,162,162,163,160,162,171,132,133,157,154,157,162,121,151,143]
export function people(look=0,sparring=false,workshop=false){
 const index=workshop&&look===12?200+look:sparring?100+look:look
 if(store.has(index))return store.get(index)
 const k=look<6?look:[0,3,1,2,4,5,1,3,2,4,4,5,4,5,2,5,2,5][look-6]
 const key=['folk','folk2','civic1','civic2','upland1','upland2','mariners1','mariners2'][Math.floor(look/3)],c=center[look],p=new Pen(),pos=skeleton()
 p.mask=silhouette(key)
 p.look=look
 if(IM[key+'rear'])p.reverse=silhouette(key+'rear')
 const bulky=k===1||look===4,robe=look>=18?look===20||look===22:k<4||look>=10
 const chin=baseChin[look],base=shirt[look],[,,s]=colors[look]
 const weight=[1,1.46,1,1.13,1.24,1,1,1.28,1.4,1.02,1.04,1.066,1.48,1.035,1.22,1.086,1.073,1.02,1.061,1.024,1.297,1.526,1.046,1.147][look]
 portrait(p,look)
 maneStyle(p,look,pos)
 if(look>=18)seaAttire(p,look,weight)
 else if(look>5)attire(p,look,base)
 p.bone=1
 if(look===13){
  // The hanging bronze bell stands clear of a plain cloth tabard.
  p.rings(0,.126,.101,[[-.09,.08,.017],[.032,.081,.042],[.184,.089,.054],[.211,.043,.062]],0x493336,23,18)
 }
 let torso=[
 [-.021,.1,.076,0,381,49],[.037,.109,.087,0,342,52],[.094,.115,.085,.007,306,55],
 [.146,.133,.104,.017,264,62],[.192,.147,.116,.018,235,67],[.244,.147,.098,.008,204,74],[.286,.141,.082,0,188,65],[.321,.071,.066,0,161,43]
 ]
 if(look===0){blouse(p,look);mantle(p);letter(p)}
 else if(look===21){
  const bands=[389,337,307,292,278,254,205,154]
  wrap(p,torso.map(([y,w,d,z,t,f],j)=>[y*1.307,w*weight,d*weight,z,bands[j],c-13,f*weight]))
 }else wrap(p,torso.map(([y,w,d,z,t,f])=>[y*1.307,w*weight,d*weight,z,t+(chin-140)*.69,c,f*weight]))
 p.bone=0
 wrap(p,[[-.058,.117*weight,.081,0,467,c,65*weight],[.054,.154*weight,.106*weight,0,412,c,69*weight],[.133,.141*weight,.11*weight,0,367,c,64*weight],[.183,.113*weight,.091*weight,0,344,c,54*weight]])
 p.rings(0,.134,0,[[-.014,.144*weight,.116*weight],[.004,.144*weight,.116*weight]],0x644035,23)
 if(look<18){
 p.box(.016,.135,.118*weight,.064,.049,.018,gold,20)
 p.box(.016,.135,.131*weight,.038,.026,.011,leather)
 }
 if(look===18||look===23)seaCoat(p,look,weight)
 else if(look===0)hem(p)
 else if(robe||k===4){
  const length=[.697,.526,.816,.713,.382,0,.777,.76,.717,.91,.428,.398,.56,.91,.894,.761,.197,.581,0,0,.903,0,.932][look]
  const size=[.316,.284,.367,.316,.23,.2,.324,.356,.331,.367,.263,.28,.364,.407,.442,.357,.219,.31,0,0,.458,0,.461][look]
  let y=[792,724,873,802,658,0,870,867,829,974,656,638,735,968,940,815,515,695,0,0,928,0,916][look]
  wrap(p,[
   [-length,size,.814*size,0,y,c,size*506],[-length+.054,size*.988,size*.81,0,y-38,c,size*504],
   [-length*.601,size*.799,size*.709,0,mix(y,412,.42),c,size*392],
   [-.094,.184*weight,.131*weight,0,503,c,86*weight],[.037,.164*weight,.123*weight,0,446,c,75*weight],[.119,.142*weight,.111*weight,0,383,c,68*weight]
  ],{n:22,warp:([x,y,z],sx,sz,i)=>{
    let a=Math.atan2(sx,sz),rad=1+sin(12*a)*.039
    return [x*rad,y+(i<2?.023*sin(5*a):0),z*rad]
  }})
 }
 if([0,2,5,6,9,11,16].includes(look))dispatchBag(p,look)
 if(look===5)ranger(p)
 for(let f of [-1,1]){
  const arm=f<0?4:7,b=f<0?10:13
  pos[arm].x=.167*f*weight
  p.bone=arm
  const A=look>=18?[1.036,1.007,1.254,1.477,1,1.095][look-18]:look===14?1.28:k===1?1.4:bulky?1.21:look===7?1.17:1
  let pts= [
  [-.338,.048,336,128,18],[-.282,.061,312,122,21],[-.226,.08,284,114,27],[-.14,.092,241,105,27],[-.064,.072,207,92,24],[0,.068,191,89,21],[.042,.036,187,86,19]]
  wrap(p,pts.map(([y,r,py,xx,fr],i)=>[y,r*A,r*A,0,py+(look===1?-26:look===4?-41:(chin-140)*.66),c+f*(xx*weight*(look===20?1.034:look===19||look===22?1.09:1)),fr*A]))
  sleeve(p,look,f)
  p.bone=arm+1
  wrap(p,[[look===17?-.254:-.278,.028,474,164,11],[-.246,.037,448,157,12],[-.187,.052,416,151,16],[-.135,.061,387,144,17],[-.082,.07,361,142,24],[-.017,.063,334,133,19],[.03,.037,314,126,15]].map(([y,r,py,xx,fr])=>[y,r*A,r*A,0,py,c+f*xx*(1+(weight-1)*.68)*(look===19||look===22?1.082:1),fr*A]))
  if(look>=18)seaSleeves(p,look,f,A,s)
  else cuff(p,look,f)
  if(!contactHand(p,look,f,s))fingers(p,k,look,f,A,s,sparring)
  if(k===1||look===3||look===4||look===10||look===13){
   p.bone=arm
   if(k!==1)watch(p,look,f)
   if(f<0){
    p.bone=21
    if(k===1){
     if(look===12&&!workshop){
      p.rod([0,0,-.13],[0,0,.378],.038,oakBrown,1,9)
      p.tube([[-.43,-.057,.33,0],[-.32,0,.35,.045],[-.09,.023,.375,.072],[.12,.022,.37,.069],[.315,.0,.365,.04],[.438,-.033,.34,0]],iron,20,7)
      p.cyl(0,.022,.37,.08,.121,gold,20)
     }else mallet(p,look)
    }else lance(p,look)
   }
  }
  p.bone=b
  if(look===16||look===17||look===18){
   const xx=c+f*(look===16?72:83)
   wrap(p,[[-.492,.068,.079,0,801,xx,29],[-.417,.068,.077,.014,769,xx,33],[-.383,.095,.088,.008,733,xx,36],[-.271,.096,.095,-.006,676,xx,35],[-.155,.101,.099,0,591,xx,39],[.003,.108,.106,0,510,xx,44]])
  }else breeches(p,b,f,look,look===20?.894:weight,base)
  p.bone=b+1
  let xx=c+f*(look>=18?[92,85,92,101,86,93][look-18]:k===1?98:k===4?91:73)
  wrap(p,[[-.482,.039,953,17],[-.394,.049,923,18],[-.308,.056,888,22],[-.22,.069,861,22],[-.133,.081,825,26],[-.042,.077,774,31],[.042,.066,738,26]].map(([y,r,py,fr])=>[y,r*A,r*A,0,py,xx,fr*A]))
  chaussure(p,b,f,look,A)
 }
 if(sparring){
  p.bone=21
  p.rod([0,0,-.21],[0,0,.217],.026,leather,23,11)
  for(let i=0;i<6;i++)p.rod([0,0,-.178+i*.053],[0,0,-.151+i*.053],.029,0x97692d,23,11)
  p.rod([0,.149,.181],[0,-.149,.181],.035,0x7f492c,23,12)
  p.box(0,0,.18,.103,.116,.089,brass,20)
  p.sphere(0,0,-.231,.041,.038,.052,0xbd8b47,23)
  // Two layers of seasoned ash, the bevel and the old tally marks.
  p.rod([0,0,.195],[0,0,1.41],.066,0xbb7a39,23,9,.048)
  p.rod([0,0,1.398],[0,0,1.458],.049,0xdda355,23,9,.022)
  for(const s of [-1,1]){
   p.rod([.053*s,.024,.217],[.038*s,.013,1.411],.008,0xf2cf80,23,5,.004)
   p.rod([.049*s,-.028,.217],[.037*s,-.021,1.411],.011,0x7c4324,23,5,.007)
   for(let j=0;j<15;j++)p.rod([.064*s,-.014,.243+j*.018],[.064*s,.011,.251+j*.018],.0034,0x542914,23,4)
   p.tube([[.023*s,0,-.22,.025],[.084*s,.047,-.251,.021],[.113*s,.027,-.316,.018],[.079*s,-.016,-.357,.002]],0xf0441d,22)
  }
 }
 const def={skin:key,resident:folio(look),k:sparring?0:undefined,geo:p.toGeo(),pos,scale:[.898,1.044,.919,.962,1.011,.924,.932,1.042,1.012,.97,.977,.912,.984,1.004,.914,1.051,1.016,.946,1.021,1.031,.937,1.117,.947,.992][look],person:k,look}
 store.set(index,def)
 return def
}
const oakBrown=0x824e32
export function personPose(rig,t,talk=false,speaking=talk,line=null){
 const k=rig.def.person,i=rig.def.look,r=rig.rot
 stand(rig,t,0)
 r[1].set(.012+sin(t*2.3)*.014,.052*sin(t),.022)
 r[2].set(.029*cos(t*2.26)+(talk?.12*sin(t*4.5):0),.072+.17*sin(t*.93),.013*sin(t*1.1))
 r[4].set(.079,0,-.158)
 r[7].set(-.074,0,.163)
 r[5].x=-.278;r[8].x=-.227
 if(k===1){
  r[5].x=-.96+.16*sin(t*2);r[21].x=.51
  r[8].z=-.263
 }else if(k===4||k===3){
  r[5].x=-1.239;r[21].set(-.42,.01,.13)
  r[4].z=-.285
 }else if(k===0||k===2){
  r[5].set(-1.077,.53,.496);r[8].set(-1.03,-.45,-.41)
  r[7].z=.106;r[4].z=-.11
 }else{r[7].z=.52;r[8].set(-.75,-.21,-1.08)}
 if(i===0){
  const gift=talk?.6+.4*cos(t*2.14):smooth(.43,1,sin(t*.81))
  r[7].set(-.148-.28*gift,.13,.158)
  r[8].set(-1.12-.049*gift,-.44+.233*gift,-.309+.228*gift)
  r[9].x+=.131+.206*gift
  r[4].z=-.142
  r[2].z+=.11*sin(.77*t)
 }
 if(i===6){
  r[4].set(-.19,.25,-.16);r[5].set(-1.431,.643,.28);r[21].x=1.67
  r[2].x+=!talk?.26*(1+sin(t*1.11)):0
  r[8].set(-1.472,-.482,-.282)
 }else if(i===7){
  r[4].set(-.283,.019,-.218);r[5].set(-2.05,.691,.416)
  r[7].set(-.106,.005,.204);r[8].set(-1.831,-.713,-.598)
 }else if(i===14){
  r[4].set(-.1,.143,-.346);r[5].set(-1.39,.16,.19)
  r[21].set(1.467,-.191,-.006);r[8].set(-.817,-.122,-.54)
 }else if(i===15||i===16){
  r[4].set(.107,0,-.216);r[5].set(-.337,.033,-.034)
  r[7].set(.059,0,.325);r[8].set(-.728,-.229,-.839)
  if(i===15){r[4].x=.418;r[5].set(-.096,.323,.694);r[2].x=.094}
  if(i===16&&!talk){
   let wave=smooth(.485,.798,sin(t*.845))
   r[7].z+=wave*1.074
   r[8].set(-.728-.262*wave,-.229,-.839+wave*(2.049+.22*sin(t*9)))
  }
 }else if(i===17){
  r[4].set(-.288,.056,-.199);r[5].set(-1.632,.156,.147)
  r[7].set(-.022,-.022,.224);r[8].set(-1.148+.186*sin(t*11),-.439,-.419)
  r[2].x+=.039*sin(4.77*t)+.109
  r[1].z=.042*sin(t*2.39)
 }else if((i===1||i===8)&&!talk){
  const strike=smooth(.02,1,cos(t*3.367))
  r[4].x-=strike*.198;r[5].x-=strike*.641
  r[1].x=.044+.069*(1-strike);r[2].x=.137-.047*strike
 }else if(i===10||i===4){
  r[2].y+=talk?0:.336*sin(t*.891)
  r[5].x+=.012*sin(t*2.199);r[21].x-=.012*sin(t*2.199)
 }
 if(i>=18)seaPose(rig,i,t,talk)
 shiftWeight(rig,i,t,talk)
 if(talk)answer(rig,i,line,t)
 presentation(rig,i,t,talk)
 if(rig.def.resident)lookAt(rig,t,talk,speaking,line)
 rig.update()
 if(i===3||i===4||i===10||i===13)setStaff(rig,i)
}


// 3D clothing is laid over each figure's separately unwrapped garment.
function attire(p,i,col){
 p.bone=2
 const amber=0xffce78,red=0x9e2a28,schwarz=0x291a1c
 const sides=[-1,1]
 if(i===6){
  p.rings(0,.143,0,[[.016,.098,.103],[.04,.111,.112],[.079,.143,.132],[.115,.122,.101],[.126,.017,.014]],col,22,24,1,1,0,([x,y,z])=>[x,y+z*.087,z])
  p.cyl(0,.174,0,.11,.024,schwarz,23)
  p.cyl(0,.184,0,.112,.006,gold,20)
  p.sphere(0,.158,.091,.103,.009,.062,schwarz,23)
  p.box(0,.222,.134,.051,.032,.006,amber,20)
  for(let f of sides){
   p.beam([0,.224,.139],[.024*f,.237,.139],.003,.003,0x602414,20)
   p.tube([[.026*f,.216,.117,.01],[.05*f,.22,.118,.008],[.07*f,.239,.112,0]],amber,20)
   p.hoop(f*.036,.104,.103,.028,.00235,0x392318,20,20)
   p.rod([.067*f,.11,.102],[.087*f,.108,.042],.003,0x5f3622,20)
  }
  p.rod([-.007,.107,.103],[.007,.107,.103],.0037,brass,20)
  p.bone=1
  for(let f of sides)for(let j=0;j<3;j++)p.sphere(.042*f,.039+j*.063,.108+j*.011,.008,.009,.007,amber,20,7,5)
  p.bone=21
  p.matrix(0,0,0,0,0,0,1,()=>{
   p.box(0,0,.01,.214,.128,.031,0xe8c18a,22)
   for(let f of sides)p.beam([f*.106,.066,.027],[0,-.012,.027],.005,.002,0x8f5737,0)
   p.sphere(0,-.012,.027,.018,.019,.005,red,20)
  })
 }else if(i===7){
  p.bone=1
  for(let j=0;j<19;j++){
   let a=-1.79+j*3.58/18
   p.sphere(.149*sin(a),.405-.222*cos(a),.074+.125*cos(a),.031,.032,.031,0x35212a,20,10,7)
  }
  p.bone=7
  p.rings(0,0,0,[[-.139,.154,.152],[-.101,.127,.145],[-.03,.13,.136],[.045,.093,.108],[.074,.009,.008]],0x403860,20,14)
  p.cyl(0,-.138,0,.156,.017,gold,20,14)
  p.hoop(.031,-.057,.134,.044,.008,gold,20,16)
  p.bone=5
  p.cyl(0,-.143,0,.078,.17,brass,20,13,.093)
  for(let j=0;j<3;j++)p.cyl(0,-.22+.083*j,0,.081+.009*j,.016,amber,20,13)
 }else if(i===8){
  p.cyl(0,.175,0,.112,.038,leather,23)
  for(let f of sides){
   p.matrix(f*.047,.185,.099,-.198,.269*f,0,1,()=>{
    p.rod([0,0,-.022],[0,0,.016],.039,brass,20,22,.036)
    p.hoop(0,0,.014,.033,.004,amber,20,24)
    p.sphere(0,0,.015,.029,.029,.009,0x282645,20,19,9)
    p.sphere(.013,.014,.024,.0045,.003,.002,0xc2dbfd,21,10,6)
    p.tube([[-.014,.021,.021,.001],[-.003,.012,.022,.003],[.009,-.003,.024,.002],[.018,-.011,.023,0]],0x786e98,20,6)
   })
  }
 }else if(i===9){
  for(let j=0;j<4;j++)p.matrix(0,.179+j*.023,0,.037*j,0,.198*(j%2?1:-1),1,()=>p.sphere(0,0,0,.145-j*.006,.052,.122-j*.006,j%2?0x54153e:0x862356,22,18,7))
  p.hoop(0,.202,.125,.036,.009,gold,20)
  p.sphere(0,.203,.124,.028,.033,.021,0x168261,20)
  for(let f of sides){
   p.bone=f<0?5:8
   for(let j=0;j<4;j++)p.cyl(0,-.208+j*.026,0,.059+.004*j,.017,gold,20,13)
   p.bone=2
  }
  p.bone=0
  for(let j=0;j<=8;j++){
   let t=j*.246-1.04
   p.sphere(.167*sin(t),.068+.06*sin(t),.137*cos(t),.018,.024,.006,gold,20,8,6)
  }
 }else if(i===10){
  p.sphere(0,.237,-.053,.066,.044,.055,0x372467,22)
  p.bone=1
  p.rings(0,.406,.005,[[-.058,.107,.11],[-.024,.148,.117],[.039,.128,.086],[.056,.064,.061]],col,22,18)
  p.tube([[.062,.433,-.055,.052],[.152,.296,-.129,.049],[.183,.123,-.166,.056],[.189,-.169,-.179,.068],[.226,-.386,-.213,.05]],0x43427a,22,9)
 }else if(i===11||i===13){
  hood(p,i===11,col)
  p.bone=1
  for(let f of sides){
   p.sphere(.104*f,.349,.13,.034,.032,.019,brass,20)
   p.sphere(.104*f,.349,.144,.014,.016,.014,amber,20)
   p.tube([[.106*f,.349,.13,.009],[.06*f,.312,.158,.007],[0,i===11?.296:.218,.182,.009]],gold,20,6)
  }
  if(i===11){
   for(let b of [5,8]){p.bone=b;p.cyl(0,-.23,0,.079,.041,0xe2b892,22,13,.087)}
  }else{
   p.rings(0,.177,.193,[[-.073,.081],[-.058,.078],[-.04,.062],[.024,.042],[.043,.018],[.047,0]],brass,20,18)
   for(let j of [0,1])p.cyl(0,.113+j*.044,.193,.081-j*.022,.011,gold,20)
   p.sphere(0,.1,.193,.018,.018,.016,amber,20)
  }
 }else if(i===12){
  p.rings(0,.164,-.012,[[-.012,.122,.13],[-.008,.129,.132],[.023,.127,.126],[.061,.114,.112],[.088,.089,.095],[.103,.062,.063],[.115,0,0]],red,20,34)
  p.cyl(0,.159,-.006,.14,.013,schwarz,20,29)
  p.cyl(0,.166,-.006,.141,.006,brass,20,29)
  for(let j=0;j<18;j++){
   const a=6.2832*j/18
   p.sphere(.127*sin(a),.187,.128*cos(a)-.011,.0047,.005,.005,brass,20,8,4)
  }
  p.matrix(0,.218,.124,0,0,0,1,()=>{
   p.hoop(0,0,0,.036,.008,brass,20,22)
   p.sphere(0,0,0,.033,.034,.022,0xffdb71,21)
   for(let j=-1;j<=1;j++){
    p.rod([.035,j*.016,.021],[-.035,j*.016,.021],.0021,leather,20,6)
    p.rod([j*.016,-.034,.021],[j*.016,.034,.021],.0021,leather,20,6)
   }
   p.rod([0,0,-.038],[0,0,-.012],.043,brass,20,17)
  })
 }else if(i===14){
  p.sphere(0,.193,-.069,.157,.096,.142,0xffdfae,75,29,15)
  for(let f of sides){
   p.tube([[0,.206,.077,.011],[.069*f,.192,.046,.022],[.11*f,.146,-.031,.032],[.105*f,.024,-.115,.025],[.181*f,-.082,-.23,0]],0xeec597,22,9)
   p.bone=f<0?4:7
   p.sphere(f*.008,-.094,0,.128,.146,.129,0x656325,22,14,9)
   p.cyl(0,-.218,0,.097,.03,0x473821,23)
   p.bone=2
  }
  p.bone=21
  p.cyl(0,.036,0,.134,.015,leather,23)
  p.sphere(0,.083,0,.095,.057,.072,0xc6742d,22)
  for(let j=-1;j<=1;j++)p.rod([j*.036-.009,.126,.031],[j*.036+.009,.127,-.019],.009,amber,22)
 }else if(i===15){
  for(let f of sides){
   p.bone=1
   p.tube([[.143*f,.331,.056,.035],[.115*f,.45,-.012,.039],[.103*f,.529,-.06,.013]],col,22,9)
   p.bone=2
  }
  p.bone=1
  for(let j=-2;j<=2;j++)p.tube([[.015*j,.458,.067,.019],[.014*j,.394,.091,.019],[.024*j,.308,.152,.026]],0xecd2b3,22,7)
 }else if(i===16){
  p.bone=1
  p.rings(0,.416,-.017,[[-.086,.094,.145],[-.029,.169,.144],[.004,.173,.128],[.045,.146,.125],[.056,.108,.08]],0xda8419,22,21,1,1,0,([x,y,z],a)=>[x,y+.035*sin(a*2)-z*.24,z])
  p.tube([[.077,.42,-.093,.054],[.161,.292,-.133,.068],[.201,.128,-.126,.052],[.25,-.017,-.158,.048],[.302,-.111,-.191,0]],0xe19725,22,8)
 }else if(i===17){
  p.rings(0,.17,-.023,[[-.018,.116,.118],[-.009,.143,.133],[.023,.178,.167,-.017],[.068,.172,.151,-.037],[.099,.099,.082,-.038],[.109,0,0,-.039]],0xc85022,23,33,1,1,0,([x,y,z],a)=>[x,y+.128*x+.007*sin(a*4),z])
  p.hoop(.09,.181,.101,.026,.008,gold,20,17)
  p.sphere(.09,.181,.101,.024,.024,.008,brass,20)
  p.tube([[.093,.158,.077,.005],[.14,.231,.056,.022],[.21,.264,.028,.021],[.302,.264,.018,0]],amber,22,8)
  for(let j=1;j<7;j++)p.rod([.083+j*.025,.164+j*.014,.067-j*.007],[.157+j*.023,.198+j*.015,.05-j*.006],.011,gold,22,6,.001)
  for(let f of sides)p.sphere(.088*f,.031,.038,.008,.026,.009,gold,20)
  p.bone=1
  p.matrix(.029,.145,.179,0,-.131,.86,1,()=>{
   p.sphere(.0,-.108,.012,.138,.16,.061,leather,1,20,10)
   p.sphere(0,-.108,.049,.133,.152,.034,0xf0a34a,1,20,9)
   p.sphere(0,-.071,.081,.045,.044,.01,0x29191d,23)
   p.hoop(0,-.07,.085,.051,.005,brass,20,19)
   p.box(0,.202,.045,.048,.445,.051,leather,1)
   p.box(0,.433,.045,.072,.086,.052,brass,20)
   p.box(0,-.179,.089,.081,.024,.019,0x4e2419,23)
   for(let f of sides)for(let j=0;j<3;j++){
    let x=f*(.004+j*.006)
    p.rod([x,-.184,.099],[x,.457,.083],.00135,amber,20,4)
    p.sphere(f*.045,.409+j*.028,.046,.013,.008,.011,gold,20)
   }
  })
 }
}

// The tide keeper wears a parade coat with split tails and a signal officer's
// aiguillettes. Her left hand keeps time with the small armillary dial.
import {PI,HALF,TAU,abs,sin,cos,clamp,smooth,mix,tint,max} from './math.js'
import {skin,plant} from './rig.js'
import {strand,contour,neck} from './visage.js'
import {hands} from './hands.js'
import {aimWorld,carry} from './grip.js'
const gold=0xf6b94d,sun=0xffe79a,bronze=0x9d4924,deep=0x162140,hem=0x314773,jet=0x221927,swan=0xfffbdd,cyan=0x27ede1,green=0x13738a
const skinTone=0xc87b54,hair=0x0c222f,shine=0x2d7985
function gem(p,x,y,z,r,side=0){
 p.matrix(x,y,z,0,side,0,r,()=>{
  for(let i=0;i<2;i++){
   const v=i?.73:1,D=i?.27:0
   p.rings(0,0,D,[[-1.32*v,.001],[0,.881*v,.422*v],[1.28*v,.001]],i?green:gold,20,4)
  }
  p.face([0,-.754,.415],[.46,.03,.42],[0,.794,.406],[-.14,.106,.667],cyan,21)
  p.face([-.48,.019,.395],[0,.276,.64],[0,.771,.409],null,0xc2ffff,21)
 })
}
function shell(p,x,y,z,r){
 p.matrix(x,y,z,0,0,0,r,()=>{
  for(let i=-5;i<=5;i++){
   const a=i*.206,u=sin(a),v=cos(a),d=1-abs(i)*.024,t=i%2?0xd28436:gold
   p.tube([[0,0,0,.058],[u*.47,v*.47,0,.054,.089],[u*d,v*d,.094,.104,.123],[u*(d+.057),v*(d+.057),.12,.069,.076],[u*(d+.07),v*(d+.07),.119,.003]],t,20,8)
   p.rod([u*.32,v*.32,.048],[u*d,v*d,.198],.011,sun,0,5,.018)
  }
 })
}
function head(p){
 p.bone=2
 // Register the new painting to cheek, brow, jaw and nose cross sections.
 const levels=[612,610,603,581,548,514,481,450,423,407,387,362,329,299,270,250,224,193,162,121,78,57,39,22,8]
 for(const f of [1,-1]){
  p.grid(f>0?36:14,contour.length-1,(s,t,i,j)=>{
   const [y,rx,rz,z,,w,nose]=contour[j],a=(s-.5)*PI,b=sin(a),c=cos(a),jaw=1-.084*clamp((.08-y)*24)
   const x=rx*b*jaw*f
   if(f===-1)return p.v(x,y,z-rz*c,0,0,0,tint(y>.121?hair:skinTone,.62))
   const ridge=max(0,1-abs(b)*4)
   const u=(314+w*1.154*(.564*b+.436*(s*2-1)))/1254
   p.v(x,y,z+rz*c**.746+ridge*ridge*nose,u,1-levels[j]/1254,82,tint(0xfff9ed,(.716+.329*c**.4)*(1-.23*clamp((y-.116)*18))))
  })
 }
 p.sphere(0,.15,-.029,.099,.117,.105,hair,0,20,16)
 for(let f of [-1,1]){
  p.sphere(f*.079,.102,.003,.014,.038,.02,skinTone,0,12)
  p.hoop(f*.087,.069,.013,.017,.0034,gold,20,13)
  p.matrix(f*.087,.049,.013,0,.54*f,PI,.022,()=>shell(p,0,0,0,1))
  p.sphere(f*.087,.051,.016,.005,.005,.005,cyan,21,7,6)
  for(let j=0;j<6;j++){
   let h=.195-.014*j,d=.007*j,q=cos(j)
   strand(p,[[.016*f,.219-j*.005,.033,.018],[.061*f,h+.044,.04-d,.026],[.083*f,h+.023,-.017-d,.031],[.082*f,h-.019,-.089-d,.028],[f*(.054+q*.023),h-.086,-.165-d,.017],[.054*f+.04*q,h-.121,-.176-d,0]],hair,shine,7,[f*.78,.521,.38])
  }
  for(let j=0;j<3;j++)strand(p,[[.026*f,.206,.066,.012],[.067*f,.168,.061,.016],[f*(.091+j*.005),.117,.032-j*.024,.011],[f*(.069+j*.022),.083,.056-j*.031,.005],[f*(.053+j*.038),.042-j*.012,.06-j*.028,0]],hair,shine)
  strand(p,[[.003*f,.197,.077,.01],[.034*f,.172,.085,.007],[.057*f,.141,.073,.003],[.043*f,.124,.082,0]],hair,shine,6)
  p.tube([[0,.168,.094,.007],[.068*f,.183,.072,.009],[f*.096,.171,.019,.008],[.103*f,.15,-.038,.005]],gold,20)
  gem(p,.093*f,.16,.039,.012,.847*f)
 }
 for(let i=-4;i<=4;i++){
  const x=i*.016
  strand(p,[[x*.34,.193,.051,.016],[x,.247-abs(i)*.005,.045,.027],[x+.025,.257-abs(i)*.008,-.019,.031],[x+.012,.212,-.127,.043],[x*.26,.123,-.17,.024],[x*.19,.071,-.207,.001]],hair,shine,8,[0,1,0])
 }
 shell(p,0,.169,.087,.086)
 gem(p,0,.19,.103,.023)
 p.sphere(0,.117,-.148,.067,.077,.065,hair,0,12,10)
}
function braid(p,pos,joints){
 for(let j=0;j<7;j++){
  const b=23+j
  joints[b]=j?b-1:2
  pos[b].set(0,j?-.104:.118,j?0:-.16)
  p.bone=b
  const f=j%2?1:-1,d=1-j*.074
  p.matrix(0,0,0,0,0,0,[d,1,d],()=>{
   p.tube([[0,.024,0,.039],[0,-.034,0,.052],[0,-.114,0,.032]],hair,0,9)
   for(let k of [-1,1])strand(p,[[f*.008,.026,0,.026],[.025*k,-.031,.024*k*f,.031],[.012*f,-.071,.045*k*f,.028],[-.032*k,-.099,.016*f,.019],[-.041*k,-.133,.012*f,0]],hair,shine,7,[k*.38,0,k*f])
   if(j===0||j===3||j===6){
    p.rings(0,-.088,0,[[-.021,.041],[-.014,.053],[.008,.056],[.02,.055],[.025,.035]],gold,20,15)
    p.cyl(0,-.085,0,.056,.006,sun,0,15)
   }
   if(j===6)for(let k=-2;k<=2;k++)strand(p,[[0,-.101,0,.012],[k*.022,-.166,.012,.022],[k*.02,-.213,-.015,.016],[k*.036,-.269+.023*k,-.041,0]],hair,shine)
  })
 }
}

function uniform(p,pos,joints){
 p.bone=1
 const rows=[
  [-.186,.179,.148,-.024,621,617,302],[-.122,.186,.137,-.018,587,555,274],[-.086,.147,.116,-.008,538,496,256],
  [-.034,.134,.103,-.004,467,427,246],[.026,.121,.101,0,426,398,234],[.112,.126,.11,.006,362,354,223],
  [.167,.146,.122,.013,319,307,215],[.227,.163,.136,.022,261,255,212],[.269,.168,.134,.023,217,216,208],
  [.316,.169,.112,.018,169,183,213],[.362,.175,.088,.003,138,141,219],[.392,.169,.081,-.002,117,118,236],
  [.403,.129,.074,-.003,101,100,188],[.418,.045,.057,.004,85,84,113]
 ]
 const opt={w:1254,h:1254,n:23}
 skin(p,rows.map(([y,x,d,z,t,v,w])=>[y,x,d,z,t,312,w,v,940,w]),opt)
 neck(p,1,skinTone)
 skin(p,[[.369,.091,.081,0,178,314,113,168,939,131],[.429,.089,.092,-.002,106,314,126,84,939,145],[.484,.117,.109,-.012,12,314,196,8,939,185]],{...opt,warp:([x,y,z],a,b,j)=>[x,y-(j===2?.085:.045)*clamp(b)**2.46,z]})
 for(let j=0;j<3;j++){
  const pts=[]
  for(let i=0;i<=36;i++){
   const a=i/36*TAU
   pts.push([sin(a)*(.117-j*.005),.484-.085*clamp(cos(a))**2.46-.009*j,cos(a)*(.109-.003*j)-.012,.0039])
  }
  p.tube(pts,j===1?deep:gold,20,6)
 }
 shell(p,0,.351,.108,.038)
 for(let f of [-1,1]){
  for(let i=0;i<3;i++){
   const y=.308-i*.065
   p.sphere(f*.093,y,.114,.013,.013,.012,gold,20,9,7)
   p.tube([[f*.094,y,.111,.006],[f*.046,y-.012,.149,.004],[0,y-.031,.153-.014*i,.005]],i%2?gold:sun,20,7)
  }
  p.tube([[f*.176,.386,.023,.008],[f*.199,.349,.088,.007],[f*.174,.282,.123,.009],[f*.121,.256,.123,.006],[f*.089,.274,.129,.007]],gold,20,9)
 }
 p.tube([[0,-.061,.09,.016,.057],[0,-.145,.131,.013,.071],[0,-.232,.146,.011,.066],[-.024,-.311,.137,.009,.048],[-.047,-.367,.12,0,0]],0x98362e,23,13,1,1,[0,0,1])
 for(let f of [-1,1])p.tube([[.049*f,-.069,.104,.004],[.07*f,-.145,.132,.006],[.066*f,-.232,.147,.005],[-.024+f*.047,-.311,.139,.005],[-.047,-.362,.124,.002]],gold,20,7)
 p.tube([[0,-.154,.146,.006],[0,-.189,.159,.013],[-.003,-.26,.154,.006],[-.039,-.343,.133,.001]],sun,20,7)
 gem(p,0,-.052,.105,.04)
 p.rings(0,-.052,-.002,[[-.047,.156,.123],[-.033,.158,.119],[.022,.144,.115],[.037,.145,.112]],0x543236,23,30)
 for(let y of [-.088,-.024])p.rings(0,y,-.002,[[-.005,.152-y*.087,.118],[-.002,.155-y*.093,.12],[.003,.151-y*.087,.117]],gold,20,34)
 // The back cloth opens into two overlapping trains with contrasting linings.
 for(let f of [-1,1]){
  const b=f<0?16:19
  p.bone=b;joints[b]=1
  pos[b].set(0,-.055,-.034)
  function skirt(s,t,lift=0){
   const a=(s*(.74+.137*t)-.041+.035*t)*PI,r=.169+t*.176+.017*sin(s*23)*t+lift
   return [r*sin(a)*f+.119*f*t*t,-.025-(.86-.531*s**2.6+.071*cos(7*s))*t*t, -cos(a)*r*.676-.292*t*t-.016]
  }
  for(let side of [-1,1])p.grid(23,17,(s,t)=>{
   const [x,y,z]=skirt(s,t,side*.001)
   const shade=1+.126*sin(s*23)
   if(side>0)p.v(x,y,z,(916+s*284)/1254,1-(462*t+141)/1254,30,tint(0xfff9ec,shade))
   else p.v(x,y,z,.516+.47*s,.489-.475*t,66,tint(0xffd9b3,.938*shade))
  },side*f<0)
  for(let j of [0,1,2,3]){
   const edge=[]
   for(let k=0;k<=24;k++){
    const u=k/24
    edge.push([...skirt(j===0?0:j===1?1:u,j<2?u:j===2?1:.976,.001),j===3?.004:.009])
   }
   p.tube(edge,j===2?gold:sun,20,6)
  }
 }
}
function cloth(p,id,rows,theta=0,lo=.016,hi=.984){
 const u0=id%2*.5+.007,v0=id>1?.495:.994
 p.grid(22,rows.length-1,(s,t,i,j)=>{
  const [y,rx,rz,x=0,z=0,dye=1]=rows[j],a=theta+(s-.5)*TAU
  const norm=(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0])
  const v=lo+(hi-lo)*norm
  p.v(sin(a)*rx+x,y,cos(a)*rz+z,u0+.486*s,v0-.483*(1-v),66,tint(0xfff6e9,dye*(.891+.133*cos(a))))
 })
}
function sleeve(p,f){
 const a=f<0?4:7
 p.bone=a
 cloth(p,0,[[-.329,.046,.052],[-.291,.057,.058],[-.264,.052,.05],[-.199,.066,.069],[-.11,.076,.075],[-.061,.091,.091],[.018,.078,.08],[.041,.061,.06],[.064,0,0]],f*.615,.241)
 p.rings(.021*f,0,0,[[.02,.071,.061],[.03,.12,.11],[.047,.124,.113],[.056,.121,.112],[.08,.086,.076],[.088,.036,.028],[.091,0]],gold,20,20)
 p.sphere(f*.021,.079,0,.081,.015,.073,deep,20,12)
 for(let j=0;j<9;j++){
  const a=j*TAU/9,c=cos(a),s=sin(a)
  p.rod([f*.021+c*.018,.094,s*.016],[f*.021+c*.101,.068,s*.093],.01,j%2?gold:sun,20,5,.004)
  p.sphere(f*.021+c*.086,.079,s*.073,.007,.009,.007,swan,0,6,5)
 }
 p.sphere(f*.021,.091,0,.031,.011,.031,cyan,21,12)
 for(let j=0;j<17;j++){
  const a=j*PI/16,x=.021+.115*sin(a),z=.109*cos(a),h=.078+.032*sin(a)
  p.tube([[f*x,.04,z,.006],[f*(x+.007),.013,z,.009],[f*(x+.01),-.029,z*.986,.009],[f*(x+.021),-h,z*.931,.013],[f*(x+.027),-h-.006,z*.93,.004]],j%2?gold:0xc77733,20,6)
 }
 p.bone=a+1
 cloth(p,0,[[-.293,.05,.051],[-.249,.057,.057],[-.153,.069,.071],[-.104,.074,.072],[-.066,.064,.069],[-.031,.063,.061],[.022,.052,.051],[.049,.026,.021]],f*.692,.01,.69)
 for(let [y,r] of [[-.199,.068],[-.22,.065],[-.26,.058]])p.rings(0,y,0,[[-.007,r-.003],[0,r],[.008,r]],gold,20,16)
 gem(p,.063*f,-.163,0,.023,f*HALF)
 hands(p,0,f,false)
}

function boot(p,f){
 const b=f<0?10:13
 p.bone=b
 cloth(p,1,[[-.473,.044,.054],[-.431,.064,.069],[-.314,.074,.082],[-.289,.074,.079],[-.271,.081,.089],[-.258,.076,.084],[-.213,.089,.099],[-.184,.089,.098],[-.173,.084,.093],[-.137,.092,.106],[-.098,.089,.104],[-.073,.092,.11],[0,.089,.096],[.047,.068,.057]],f*.763)
 p.tube([[f*.084,-.109,-.019,.009],[f*.082,-.211,-.032,.007],[f*.073,-.364,-.011,.009]],gold,20,8)
 p.rings(0,-.365,0,[[-.095,.058,.064],[-.02,.084,.089],[.021,.086,.093],[.053,.083,.087]],deep,23,18)
 p.cyl(0,-.319,0,.088,.017,gold,20,19,.091)
 p.bone=b+1
 cloth(p,2,[[-.496,.053,.061],[-.416,.046,.058],[-.361,.042,.068],[-.238,.065,.072,0,-.021],[-.143,.073,.077,0,-.014],[-.106,.074,.082,0,-.016],[-.044,.067,.084],[.023,.071,.078],[.04,.042,.045]])
 p.tube([[0,-.347,.061,.009],[0,-.186,.063,.012],[0,-.095,.073,.021],[0,-.047,.067,.044],[0,.036,.037,.067],[0,.123,.071,0]],hem,20,9,1,1,[1,0,0])
 gem(p,0,0,.112,.027)
 for(let y of [-.361,-.403])p.rings(0,y,0,[[-.009,.051,.066],[0,.053,.071],[.009,.053,.067]],gold,20,15)
 p.bone=b+2
 p.rings(0,0,.033,[[-.092,.06,.131],[-.071,.064,.157],[-.048,.067,.165],[-.027,.063,.154],[.004,.059,.094,0,-.007],[.041,.045,.054,0,-.031],[.07,.043,.045,0,-.03]],deep,23,17)
 p.rings(0,-.09,.039,[[-.019,.057,.134],[0,.066,.149],[.009,.063,.158]],jet,23,15)
 p.rings(0,-.104,-.038,[[-.024,.044,.047],[.025,.049,.061]],bronze,20,12)
 p.rings(0,-.096,.124,[[-.032,.059,.068],[-.004,.068,.082]],bronze,20,16)
 p.rings(0,-.056,.162,[[-.029,.062,.041],[-.011,.061,.047],[.021,.051,.041],[.03,.039,.027,0,-.01],[.052,0,0,0,-.063]],gold,20,15)
 for(let i=0;i<3;i++)p.tube([[-.057,i*.016-.038,.071-i*.021,.006],[0,i*.02-.002,.102-i*.031,.006],[.057,i*.016-.038,.071-i*.021,.006]],i===0?gold:bronze,20,7)
}
function weapon(p,pos,joints){
 p.bone=21
 p.rod([0,0,-.737],[0,0,.983],.025,hem,20,12,.028)
 for(let z of [-.675,-.53,-.191,.194,.23,.63,.84,.915]){
  p.rod([0,0,z],[0,0,z+.034],.037,gold,20,15,.042)
  p.rod([0,0,z-.013],[0,0,z-.004],.033,sun,0,12)
 }
 p.tube([[0,0,-.868,0],[0,0,-.732,.049],[0,0,-.703,.026]],gold,20,11)
 // The spear has three concave points, with a floating bead in the guard.
 p.matrix(0,0,.948,HALF,0,0,1,()=>{
  p.hoop(0,.116,0,.124,.021,gold,20,28)
  p.hoop(0,.116,0,.094,.006,cyan,21,22)
  gem(p,0,.113,0,.066)
  gem(p,0,.113,-.008,.066,PI)
  for(const f of [-1,1]){
   p.tube([[f*.017,-.124,0,.017,.021],[f*.032,.014,0,.029,.042],[f*.168,.122,0,.019,.037],[.21*f,.136,0,.012,.061],[f*.197,.224,0,.019,.032],[f*.176,.282,0,.01,.031],[.218*f,.478,0,0,0]],gold,20,10,1,1,[0,0,1])
   p.tube([[.239*f,.105,0,.021,.018],[.231*f,.204,0,.033,.024],[.212*f,.303,0,.025,.018],[f*.219,.466,0,0]],swan,20,8)
   p.rod([.182*f,.217,0],[.208*f,.432,0],.009,cyan,21,6,.004)
  }
  p.rings(0,0,0,[[.2,.024,.018],[.285,.057,.038],[.365,.079,.025],[.436,.044,.021],[.685,.001,.001]],swan,20,6)
  p.rings(0,0,0,[[.215,.046,.042],[.281,.078,.04],[.294,.041,.037],[.538,.001,.016]],gold,20,6)
  for(let f of [-1,1])gem(p,0,.29,.035*f,.039,f>0?0:PI)
 })
 joints[30]=0
 pos[30].set(.595,.38,0)
 p.bone=30
 for(let i=0;i<3;i++)p.matrix(0,0,0,i*1.413,i*.89,0,1,()=>{
  p.hoop(0,0,0,.16-i*.021,.008,gold,20,26)
  p.sphere(.16-i*.021,0,0,.021,.021,.021,i?cyan:sun,21,10,7)
 })
 p.sphere(0,0,0,.077,.077,.077,green,20,17)
 for(let i=0;i<8;i++)p.matrix(0,0,0,0,i*PI/4,0,1,()=>p.tube([[0,.068,.024,.011],[0,0,.081,.012],[0,-.071,.03,.004]],cyan,21,7))
}
export function admiral(p,pos,joints){
 head(p)
 uniform(p,pos,joints)
 braid(p,pos,joints)
 for(let f of [-1,1]){sleeve(p,f);boot(p,f)}
 weapon(p,pos,joints)
}

export function command(rig,a,t){
 const {rot:r,pos:p}=rig
 const {stride=0,walk:pace=0,act:m,hurt=0,breakTime=0,death=0}=a
 const kind=m?.marks[0]?.kind
 const fallen=smooth(0,.68,death)
 const charge=kind==='skewer',wave=kind==='surge'||kind==='equinox'
 const stop=m?1-smooth(m.wind+.186,m.duration,m.t):0
 const load=m?smooth(0,m.wind*.778,m.t)*stop:0
 const hit=m?smooth(m.wind-(wave?.212:.147),m.wind+(wave?-.006:.094),m.t)*stop:0
 const pull=load-hit
 const idle=1-(wave?hit:0),walk=pace*(1-load)
 const step=sin(stride)*walk,breathe=sin(3.34*t)*idle,drift=sin(2.318*t)*idle
 const kneel=clamp(breakTime*4)*(1-fallen)
 const flinch=clamp(hurt*4)+clamp((a.air||0)*1.64)*.66
 const blink=clamp(1-abs(t%4.86-2.467)*11)
 const face=rig.main.uniforms
 face.expression.value.set(max(blink,clamp(flinch+kneel*.73)),fallen)
 face.mouthing.value=clamp(1.7*hit+.284*load+.09*flinch)
 p[0].y=.938+.011*breathe-.041*abs(step)-.079*(wave?hit:pull)-.279*kneel-.421*fallen
 r[0].y=-.363-.132*step-(charge?.446:.542)*pull+(charge?.43:.871)*hit
 r[1].set(.061+.054*walk+.026*breathe+(charge?.237:-.196)*pull+.333*hit-.376*flinch+.469*kneel+.337*fallen,.071-.113*pull+.186*hit,-.045*drift+.106*flinch)
 r[2].set(.079-.55*r[1].x+.064*breathe+.289*kneel,-r[0].y*.687,.036*drift)
 for(let f of [-1,1]){
  const forward=-step*f
  const lift=max(0,cos(stride)*f)*walk
  plant(rig,f,.203*f+.042*step+.033*f*pull,.126+.112*lift,.123*f+.258*forward+.146*hit*f+.12*f*kneel+.184*f*fallen,f*.416-.121,.267*lift)
 }
 let pitch=-1.148+.081*breathe-.084*walk,yaw=-.646+.047*drift,roll=-.172
 r[4].set(.052+.367*step,.083,-.343+.054*breathe)
 r[5].set(-.627-.081*step-.086*drift,.032,-.136)
 r[7].set(-.161-.319*step,.105,.613+.036*drift)
 r[8].set(-.638-.164*step+.091*breathe,.121,.194)
 r[9].x=-.38
 if(wave){
  r[4].x-=2.531*pull+.437*hit;r[4].z-=.186*load
  r[5].x-=.162*pull-.304*hit
  pitch+=-.334*pull+1.795*hit;yaw+=.766*load;roll+=.41*pull
  r[7].z+=1.024*pull+.719*hit;r[7].x+=.639*hit
  r[8].x+=.3*pull
 }else if(charge){
  r[4].x+=.832*pull-1.471*hit;r[4].z+=.066*hit
  r[5].x-=.594*pull-.553*hit
  pitch+=1.284*pull+1.213*hit;yaw+=1.116*pull+.661*hit
  r[7].x-=1.218*pull-1.63*hit;r[7].z+=.423*load
 }else{
  r[4].x-=.641*pull+1.351*hit;r[4].z-=.913*pull-.268*hit
  r[5].x+=.311*pull+.128*hit
  r[7].z+=.322*pull+.836*hit;r[7].x-=1.389*pull-.337*hit
  pitch+=.629*pull+1.214*hit;yaw+=-1.035*pull+1.672*hit;roll+=1.386*load
 }
 const tired=clamp(kneel+fallen)
 r[4].x+=.469*flinch+.159*tired;r[4].z-=.343*flinch
 r[5].x+=.384*tired
 r[7].x+=.436*tired;r[7].z+=.583*flinch-.396*tired
 pitch=mix(pitch,.386,tired)
 aimWorld(rig,pitch,yaw,roll)
 carry(rig,0,a)
 // Braid roots are pulled back by the turn. Each join follows a little later.
 for(let j=0;j<7;j++){
  const b=j+23
  r[b].x=(j===0?.473+.22*walk:.029)-.086*cos(3*t-j*.56)+.083*load
  r[b].z=(j===0?.754:-.049)+.036*sin(2.91*t-j*.37)-.142*step/(j+1)+.196*(pull-hit)
 }
 for(let f of [-1,1]){
  const b=f<0?16:19
  r[b].x=.133+.071*sin(3*t+f)+.217*walk+.083*pull+.821*tired
  r[b].z=f*(.068+.098*walk+.156*load+.033*drift)+.096*step
  r[b].y=-f*.035+.106*sin(2.73*t)+.476*hit
 }
 r[30].set(t*1.456+load*4,t*2.243+hit*4,t*.863)
 p[30].set(.618-.153*step+.267*load,.531+.071*breathe+.44*pull+.294*hit-.177*tired,.253+.18*drift)
}


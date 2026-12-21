import {hermit,shuffle,osprey,glide} from './tideguard.js'
import {admiral,command} from './admiral.js'
import {forestFoe,grovePose} from './wood-foes.js'
import {parents} from './rig.js'
import {visor,remnant,beat,pauldron,gorget,sword,sabaton,knightCape} from './wardens.js'
import {stole,frostSleeve} from './boreal.js'
import {foeHands} from './hands.js'
import {hood,mantle,vestments,chant} from './coven.js'
import {carry,desired} from './grip.js'
import {raider,packHunter,talons,toes,tail,fetchStone} from './raiders.js'
import {faceId,wildHead,reaction} from './wild.js'
import {PI,HALF,abs,cos,sin,mix,min,clamp,tint,smooth} from './math.js'
import {weaver,skitter,joints} from './weaver.js'
import {aggression,enemyStance} from './aggression.js'
import {regalia,court} from './regalia.js'
import {Pen} from './mesh.js'
import {skin,silhouette,skeleton,brass,gold,iron,cream,coal} from './rig.js'
import {enemies} from './roster.js'
export {enemies}
const cache=new Map()
function skull(p,k,pos){
 if(faceId(k.id)>=0)return wildHead(p,pos,k)
 if(k.form==='knight')return visor(p,k)
 hood(p,pos,k)
}
function axe(p,k){
 const fire=k.col
 p.rod([0,0,-.267],[0,0,.967],.037,0xa4866d,1,10,.049)
 for(let z of [-.236,-.06,.261,.61,.895])p.rod([0,0,z],[0,0,z+.029],.053,0x523440,20)
 p.box(0,0,.841,.166,.236,.26,iron,20)
 for(let f of [-1,1]){
   if(!k.boss&&f===1)continue
   p.grid(9,6,(u,v)=>{
    let h=v**1.31
    p.v(sin(u*PI)*.081*(1-v),f*(.091+h*.319-.124*abs(.5-u)),.843+(u-.5)*(.213+v*.427),u,v,20,v>.87?cream:v>.72?0x9ba8b8:iron)
   })
   p.tube([[0,.049*f,.844,.059],[0,.168*f,.918,.028],[0,.279*f,1.093,.008]],k.boss?gold:0x715244,20,7)
 }
 p.rod([-.091,0,.841],[.091,0,.841],.063,k.boss?fire:gold,k.boss?21:20)
}
export function monster(id=0,code){
 if(code){
  if(!cache.has(code))cache.set(code,forestFoe(code,skeleton(),parents))
  return cache.get(code)
 }
 if(cache.has(id))return cache.get(id)
 const k=enemies[id],F=k.form,p=new Pen(),pos=skeleton(),col=k.col
 if(id>=18){
  const local=parents.slice()
  if(id===18)admiral(p,pos,local)
  else if(id===19)hermit(p,pos,local)
  else osprey(p,pos,local)
  const def={skin:'tempestCloth',admiral:id===18,pos,joints:local,geo:p.toGeo(),scale:k.scale,enemy:k,ink:.0031}
  cache.set(id,def)
  return def
 }
 const g=F==='gob',o=F==='ox',n=F==='knight',w=F==='wolf',f=F==='frost',s=F==='spider',c=f||F==='warlock'
 const key=s?'widow':(id===13||id===15||id===17)?'monarchs':(g||o||n||s)?'tribe':'cabal'
 if(s)weaver(p,pos,k)
 else{
  p.mask=silhouette(key)
  let X=id===13?244:id===15?771:id===17?1305:g?234:o?766:n?1315:w?770:f?269:1283
  let Y=id===15?437:g?689:o?479:n?399:w?397:f?371:369
  let U=id===15?192:g?504:o?284:n?206:w?192:187
  const W=g?.192:o?.342:n?.198:w?.246:.171
  let H=g?.645:o?.878:w?.951:.972
  pos[0].y=H
  pos[1].set(0,g?.105:.156,0)
  pos[2].set(0,g?.337:o?.433:.454,g?.105:o?.115:w?.102:.025)
  p.bone=2;skull(p,k,pos)
  const B=id===17?0xccae77:id===13?0x344372:o?0x6c3926:n?0x412444:g?0x7d812a:w?0x63525b:f?0x465390:0x54192a
  for(let part=0;part<2;part++){
   p.bone=part
   let rows=part?[[.095,.683,.511,.853],[.211,.673,.489,.708],[.31,.834,.544,.513],[.398,1,.632,.347],[.505,.94,.55,.128],[.545,.719,.519,.067],[.583,.471,.429,.015]]:[[-.087,.551,.45,1.26],[.041,.815,.514,1.07],[.116,.802,.536,.925],[.177,.681,.505,.802]]
   skin(p,rows.map(([h,r,d,t])=>[h*(g?.76:1)-(part?pos[1].y:0),W*r,W*d,part?.017:0,mix(U,Y,t),X,(o?141:g?81:n?81:w?98:77)*r]),{w:1536,h:1024,n:14})
  }
  p.bone=0
  p.rings(0,.076,0,[[0,W*.846,W*.573],[.024,W*.856,W*.574]],brass,23,16)
  p.box(.016,.102,W*.578,W*.36,.073,.035,gold,20)
  p.box(.016,.102,W*.578+.023,W*.236,.039,.015,coal,23)
  if(c||g){
   const R=c?.414:.199,L=c?.898:.19
   skin(p,[[-L,R,R*.843,0,c?975:771,X,c?167:89],[-L*.832,R*.915,R*.761,0,c?867:746,X,c?143:81],[-L*.417,R*.694,R*.591,0,c?631:725,X,c?114:72],[.023,.174,.123,0,Y+51,X,76],[.071,.156,.116,0,Y+6,X,63]],{w:1536,h:1024,n:21,warp:([x,y,z],a,b,j)=>[x,y+(j>1?0:.038*sin(17*a)+.04*cos(14*b)),z]})
  }
  if(n||c||w){
   p.bone=23
   const cloth=id===17?0x9f1e26:id===13?0x313c95:f?0x4c70ad:n?0x63237a:w?0x672531:0xb53424
   if(n)knightCape(p,k)
   else if(w)for(let sign of [-1,1])p.grid(9,9,(a,b)=>{
    const v=1-b
    const x=.023+a*.196+v*(.159+a*.189)
    const end=.812+.146*cos(a*15+.71)+.264*a
    const y=-v*end-.053
    const z=-.049-.216*v-.031*sin(a*19-.33*v)
    const c=b<.091||a>.934?brass:tint(cloth,.87+.25*cos(19*a-v))
    p.v(x*sign,y,z,a,b,23,c)
   },sign<0)
   else p.grid(19,8,(a,b)=>{
    const s=1-b,dx=(a-.5)*2
    p.v(dx*(.223+s*.282),-s*1.172-s**5*(.205*sin(a*36)+.12*abs(dx)),-.041-.312*s+.049*cos(a*23),a,b,23,tint(cloth,.7+.39*sin(a*23)))
   })
  }
  for(let f of [-1,1]){
   let a=f<0?4:7,b=f<0?10:13
   const rad=g?.072:o?.118:w?.086:.067
   let reach=g?.262:o?.367:.303
   pos[a].set(f*(W+.027),g?.269:.326,0)
   pos[a+1].y=-reach;pos[a+2].y=-reach*.931
   p.bone=a
   const size=o?1.51:g?.948:1
   const ar=id===13?133:id===15?194:g?112:o?197:n?132:w?153:135
   const scale=g?.719:o?1.163:1
   const x=X+f*ar
   let rows=[[.14,.66],[.008,1.13],[-.22,1.26],[-.46,1.046],[-.673,1.082],[-.936,.798],[-1.117,.663]].reverse().map(([y,R])=>[y*reach,R*rad,R*rad,0,U-y*134*scale,x-f*y*39*size,27*R*size])
   skin(p,rows,{w:1536,h:1024,n:9})
   if(k.form==='frost')frostSleeve(p,f)
   else if(id===5||id===9)mantle(p,k,f)
   else if(n&&!k.boss)pauldron(p,k,f)
   else if(!n&&(o&&id!==15||c||f===1&&!w&&!o)){
    const material=id===13?0x233479:id===17?0xf1d495:n?0x535069:o?0x755449:g?0x9d855f:k.form==='frost'?0xc8defa:0x813b31
    p.matrix(0,g?-.049:0,0,0,0,0,g?.827:1,()=>{
    p.rings(0,.02,0,[[-.109,.137,.127],[-.075,.146,.136],[.037,.109,.112],[.107,.057,.064],[.12,0,0]].map(([y,a,b])=>[y*size,a*size,b*size]),material,20,12)
    p.cyl(0,-.071*size,0,.151*size,.022,gold,20,12)
    for(let i=0;i<7;i++){
     let a=i*.84
     p.sphere(.139*sin(a)*size,-.032*size,.136*cos(a)*size,.011*size,.011*size,.012*size,gold,20,7,5)
    }
    p.tube([[.003,-.071*size,.134*size,.016],[0,.03*size,.112*size,.021],[0,.115*size,0,.014],[0,.034*size,-.112*size,.019],[0,-.078*size,-.134*size,.015]],gold,20,7)
    if(o||n&&id!==17)for(let i=0;i<3;i++){
     const a=-.91+i*.817
     p.tube([[.086*f*cos(a)*size,.036*size,.096*sin(a)*size,.037*size],[.141*f*cos(a)*size,.13*size,.158*sin(a)*size,.017],[.18*f*cos(a)*size,.169*size,.19*sin(a)*size,.001]],k.id===15?col:0x988b81,k.id===15?21:20,8)
    }
    if(!g)p.tube([[.051*f,.04,0,.047],[.177*f,.213,0,0]],k.boss?col:cream,k.boss?21:20,7)
    })
   }
   p.bone=a+1
   const u=X+f*(ar+(id===13?48:43*size))
   const ty=g?624:o?408:n?345:w?371:323
   skin(p,[[-1.085,.64],[-.937,.74],[-.74,.92],[-.522,1.12],[-.317,1.28],[-.037,1],[.166,.615]].map(([t,i])=>[t*reach*.931,i*rad,i*rad,0,ty-t*(g?94:o?145:149),u-f*t*17,24*size*i]),{w:1536,h:1024,n:9})
   if(n||o||w){
    for(let h of [-.64,-.315]){
     p.cyl(0,h*reach,0,rad*1.258,.044,0x7b5443,20,10)
     p.tube([[f*rad,h*reach,0,.042],[f*rad*1.92,h*reach,0,0]],cream,20,6)
    }
   }
   p.bone=a+2
   if(n||c)foeHands(p,id,f)
   else p.sphere(0,-.039,0,1.11*rad,1.265*rad,rad,B,22,9,6)
   if(o){
    const c1=id===15?iron:B
    p.tube([[0,-.065,0,.057*size],[f*.023,-.116*size,.009,.063*size],[0,-.14*size,.024,.061*size],[f*-.027,-.132*size,.034,.04*size]],c1,id===15?20:23,8)
    p.tube([[f*-.053,-.038,.053,.033*size],[f*-.042,-.087*size,.071,.031*size],[f*-.027,-.109*size,.051,.026*size]],c1,23,8)
    for(let j=0;j<4;j++){
     let z=rad*(j-1.5)*.398
     p.tube([[f*.036*size,-.066*size,z,.025*size],[f*.048*size,-.113*size,z,.023*size],[f*.018*size,-.135*size,z,.021*size],[-f*.037*size,-.108*size,z,.018*size]],c1,id===15?20:23,8)
    }
   }else if(!n&&!c)talons(p,f,w,id===1)
   const L=(H-.138)*.5,thigh=(g?.084:o?.146:w?.101:.09)
   pos[b].x=f*thigh
   pos[b+1].y=-L;pos[b+2].y=-L
   p.bone=b
   if(g||o||n||w){
    const X2=X+f*(o?128:g?77:w?86:83)
    const py=g?794:o?539:n?465:507,jy=g?863:o?747:n?693:707
    skin(p,[[-1.19,.522],[-.947,.822],[-.664,.886],[-.286,1.091],[0,1.057],[.27,.58]].map(([t,u])=>[L*t,thigh*u,thigh*u,0,mix(py,jy,-t),X2,(o?49:g?22:31)*u]),{w:1536,h:1024,n:9})
    p.bone=b+1
    skin(p,[[-1.16,.533],[-.991,.611],[-.71,.737],[-.42,.872],[-.16,.736],[0,.729],[.16,.518]].map(([t,u])=>[L*t,thigh*u,thigh*u,0,mix(jy,956,-t),X+f*(g?93:o?147:w?99:111),(o?47:g?24:32)*u]),{w:1536,h:1024,n:9})
   }
   p.bone=b+2
   if(n){sabaton(p,k);continue}
   p.rings(0,0,.044,[[-.14,.16*size*.71,.167*size],[-.105,.124*size,.171*size],[-.044,.101*size,.148*size],[.042,.067*size,.094*size,0,-.036]],B,23,11)
   if(g||w)toes(p,w)
   else {
     p.cyl(0,.024,0,.082*size,.043,brass,20,11)
     p.cyl(0,-.006,.022,.094*size,.021,coal,20,11)
     p.rings(0,0,.045,[[-.14,.119*size,.18*size],[-.107,.124*size,.173*size]],0x332336,23,14)
     p.tube([[0,-.127,.218*size,.013],[0,-.061,.186*size,.019],[0,.029,.066,.012]],0x361c21,20,7)
    }
  }
  p.bone=21
  if(g)raider(p,id)
  if(w)packHunter(p,pos)
  if(o&&!k.boss)axe(p,k)
  if(n&&!k.boss)sword(p,k)
  if(n)gorget(p,k)
  if(id===10)remnant(p,pos)
  if(c)vestments(p,pos,k)
  if(f)stole(p,k.boss)
 }
 if(k.boss)regalia(p,pos,k)
 const def={skin:key,wild:faceId(id)>=0,royal:faceId(id)>=6,pos,joints:s?joints:null,geo:p.toGeo(),scale:k.scale,enemy:k,ink:k.boss?.0032:.005}
 cache.set(id,def)
 return def
}
export function beastPose(rig,actor,t){
 if(rig.def.wood)return grovePose(rig,actor,t)
 const k=rig.def.enemy
 const {form,id,far}=k,g=form==='gob',o=form==='ox',n=form==='knight',wolf=form==='wolf',s=form==='spider'
 let {stride=0,walk=0,hurt=0,air=0,death=0,act=null}=actor
 rig.reset()
 if(id>=18){
  if(id===18)command(rig,actor,t)
  else if(id===19)shuffle(rig,actor,t)
  else glide(rig,actor,t)
  rig.update();return
 }
 const r=rig.rot,p=rig.pos,j=sin(t*3+id),q=sin(stride),step=walk*abs(q)
 let wind=act?smooth(0,act.wind*.83,act.t):0
 let strike=act?smooth(act.wind-.128,act.wind+.113,act.t):0
 const swing=act?1-smooth(act.wind+.144,act.duration,act.t):0
 wind*=swing;strike*=swing
 const flinch=clamp(hurt*4)+clamp(air*1.6)*.79
 if(s){
  skitter(rig,actor,t,wind,strike,flinch)
 }else{
  let bend=g?.138:far?.036:wolf?.151:.098
  p[0].y+=.01*j+.033*step-bend-wind*.097+strike*.066
  r[0].y=-.27+.13*q*walk-.471*wind+1.24*strike
  r[1].set((wolf?.556:g?.343:o?.211:.097)+.04*j+.133*walk-.42*wind+.86*strike-flinch*.423, .02+.064*j-.327*wind+.741*strike, .062*flinch)
  r[2].set(-r[1].x*.61-.086*flinch,-r[0].y*.62,.081*j)
  for(let f of [-1,1]){
   const a=f<0?4:7
   r[a].set(.158-.58*q*f*walk+.13*j,f*.073,f*(o?.362:.278))
   r[a+1].x=-.331-.164*j-.271*walk
   if(f===1){r[a].x-=.512*wind+.735*strike;r[a].z+=.742*wind}
   else{
    r[a].x-=1.86*wind-.486*strike
    r[a].z-=.351*wind+.214*strike
    r[a+1].x-=.657*wind-.843*strike
   }
   r[a].x+=.639*flinch;r[a].z+=f*.393*flinch
  }
  if(wolf){r[4].x+=.289;r[7].x+=.222}
  r[21].set(.453-wind*.326+strike*.341,-.369+.352*strike,-.19)
  if(id===1)r[21].x=-.177
  if(far){r[5].x-=.804;r[21].x=-.485+.92*strike+wind*1.131;r[21].y=-.233}
  if(o||n)r[21].x-=.149
  r[23].x=.174+.19*walk+.073*sin(t*3.4)
 }
 if(k.boss)court(r,p,actor,id,t,wind,strike,j)
 if(act)aggression(rig,actor,t)
 else if(!s)enemyStance(rig,actor)
 if(wolf)tail(r,actor,t)
 if(id===10)beat(r,t,walk,wind,strike,flinch)
 if(act&&id===1)fetchStone(r,act)
 if(actor.tipped||actor.rolled||actor.fold){
  r[0].x+=actor.tipped||0;r[0].z+=actor.rolled||0
  if(!s){
   const tuck=actor.fold||0
   r[1].x+=tuck*.76
   r[2].x+=tuck*.141
   for(let j of [10,13]){r[j].x-=tuck*1.187;r[j+1].x+=tuck*1.46}
  }
 }else if(air>.02)r[0].x-=.61*min(air*2,1)
 if(death>0){
  r[0].x-=smooth(0,.49,death)*HALF
  p[0].y=mix(p[0].y,.187,smooth(0,.51,death))
 }
 if(form==='warlock')chant(rig,actor,t,wind,strike)
 reaction(rig,actor,t)
 if(!s&&!wolf&&id!==1&&!actor.death&&actor.air<.84){desired(rig);carry(rig,0,actor)}
 rig.update()
}




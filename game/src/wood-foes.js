import {sin,cos,max,clamp,abs,mix,PI,smooth,HALF} from './math.js'
import {Fur,sides} from './wood-anatomy.js'
import {forestOx} from './wood-ox.js'
import {forestGoblin,forestCat} from './wood-clan.js'
import {forestMage,forestDead} from './wood-spells.js'
import {forms} from './green-road.js'
const sculpt={gob:forestGoblin,cat:forestCat,ox:forestOx,witch:forestMage,dead:forestDead}
export function forestFoe(code,pos,parents){
 const k=forms[code],joints=parents.slice(),p=new Fur(k,pos,joints)
 sculpt[k.form](p)
 return {pos,joints,geo:p.toGeo(),scale:k.scale,enemy:k,wood:true,ink:k.form==='ox'?.00445:k.boss?.004:.0041}
}
function bullGesture(p,r,u,t,k,w,s,drive,recoil,step){
 const n=u.act?.name,rush=n==='charge'||n==='stampede'||n==='rush'
 const axe=k.boss||k.artCode==='whiteBull'
 const swing=n==='sweep'||n==='circle',turn=swing?.796:.195
 const hoof=sin(u.stride||0)*u.walk,breath=sin(2.77*t),lean=drive*(rush?.574:.25)
 p[0].y+=.012*breath+step*.038-.105*w+.077*s
 r[0].y=-.138+hoof*.067-w*turn+s*turn*1.65
 r[1].set(.31+breath*.018+.093*u.walk-.33*w+lean+.49*s-recoil*.57,-.085+hoof*.13-w*turn+s*turn*2.11,-.045*w+.142*s)
 r[2].set(-.24+.02*breath+.28*w-.38*s+.27*recoil,.199+cos(t*1.41)*.124,.049*breath)
 r[3].x=.035+.083*breath+drive*.435+recoil*.24
 for(const f of sides){
  const a=f<0?4:7
  let raise=f<0?w:w*.42
  r[a].set(.206-(axe&&f<0?.238:0)-f*hoof*.35-.025*breath-raise*(swing?1.26:2.716)+s*(f===1?1.324:1.776)+rush*drive*.579+recoil*.749,
    -.14*f+drive*f*.361,f*(.276+.023*breath+.374*raise+(swing?.546*drive:0)+.39*recoil))
  r[a+1].set(-.408-.072*breath-.34*raise-.1*s,.148*f,f*-.091)
  r[a+2].x=.142+(w-s)*.232
 }
 if(axe){
  r[21].set(.33+.063*breath+1.152*w-.871*s-.067*drive,1.205-.137*hoof-.936*drive+(swing?.37*s:.079*s),-.668+.557*drive)
  if(rush)r[21].x-=drive*.851
 }
 r[24].x=-.25-.2*step-.28*drive
 r[28].x=.15*sin(t*4.1)+.347*drive
}
function strayGesture(p,r,u,t,k,w,s,drive,recoil,step){
 const haste=u.walk,phase=u.stride||0,cycle=sin(phase)*haste,bob=sin(t*4.866),strike=u.act?.name==='venom'
 p[0].y-=.171+step*.081+.156*w-.243*s+.043*bob
 r[0].y=-.179+.089*cycle-.45*w+s*.814
 r[1].set(.764-.087*bob+.23*haste+.18*w-.663*s-.822*recoil,.183-.186*w+.423*s,-.066*cycle)
 r[2].set(-r[1].x*.91+.228-.052*bob,-.26*drive+cos(t*2.21)*.088,.061*bob)
 r[3].x=.084+.33*drive+recoil*.198
 for(const f of sides){
  const a=f<0?4:7
  r[a].set(.045-.64*f*cycle+.354*f*w-1.30*s-.247*drive+recoil*.498,
   f*(.142+.57*w-.715*s),f*(.302+.491*w-.454*s+.071*bob+.457*recoil))
  r[a+1].x=-1.13-.227*bob-.55*w+.773*s+.387*f*cycle
  r[a+2].x=.817+.338*drive
 }
 if(strike){r[1].x-=drive*.323;r[2].x-=drive*.256}
 for(let i=16;i<=18;i++){
  r[i].set(.277+.46*cos(t*5.104+i*.81)+.518*haste,(i===16?.67:-.43)+.415*sin(t*2.726+i*.88),.15*cos(t*2+i))
 }
 for(let j of [28,29,30])r[j].x=.168*sin(t*4.6+j)-.313*s
}
function shadeGesture(p,r,u,t,k,w,s,drive,recoil,step){
 const witch=k.form==='witch',dead=k.form==='dead',king=k.artCode==='kain',spell=k.far||king
 const bob=sin(t*(dead?2.397:witch?2.79:4.358)),cycle=sin(u.stride||0)*u.walk
 p[0].y+=.029*bob+step*.019-w*.092+s*.051-(dead?.061:witch?-.064:.039)
 r[0].y=(witch?.375:-.369)+.154*cycle-.562*w+.997*s
 r[1].set((witch?-.058:dead?.387:.339)+.029*bob+w*(dead?.254:-.297)+s*(dead?-.11:.458)-.57*recoil+.105*u.walk,.078+.116*cycle-.312*w+.497*s,-.063*bob)
 r[2].set(-r[1].x*.618+.062*w-.067*bob, -r[0].y*.661+.095*bob,-.047+.017*bob-(dead?.13:0))
 r[3].x=.062+.071*bob+drive*.15+.215*recoil
 for(const f of sides){
  const a=f<0?4:7,L=f>0
  let up=spell&&L||!spell&&!L||dead
  const lift=up?w:w*.472,reach=up?s:s*.204
  r[a].set((witch?L?-.598:.054:dead?L?-.421:-.985:.147)-.44*f*cycle-.079*bob-lift*(dead?.314:2.31)+reach*(dead?-.36:1.172)+recoil*.471,
    f*.083+f*lift*.308-.409*reach,f*((witch?.23:dead?.167:.327)+.062*bob+lift*.449-reach*.184+.246*recoil))
  r[a+1].set((witch?L?-1.49:-.253:dead?-.113:L?-.951:-.476)-.076*bob-lift*.43+reach*.435,f*.168, -.159*f)
  r[a+2].x=dead?.648:.123+lift*.305
  if(king&&!L){r[a].x-=.27+.372*w;r[a+1].x-=.046}
 }
 if(king){r[21].set(-.156+.143*bob,-.41+.307*drive,.179-.301*w)}
 if(k.artCode==='captain'){r[4].x=-.381-.589*drive;r[5].x=-.854;r[21].x=.729}
 if(witch){
  for(let j of [16,17,18,19,20,24,25,26,27,28,29,30])r[j].x=.123+.081*sin(3.58*t+j)+.261*u.walk+.297*drive-(j===16?r[1].x:0)
  r[16].x+=.237;r[16].z=.26*cos(2.153*t)
  r[24].x=-.078-.17*u.walk-.238*drive
  r[24].z=.073*sin(4.631*t)
  r[23].y=t*2.46
 }else{
  r[19].x=.221*u.walk+.105*bob+.136*w
  r[20].x=r[19].x+.182*cycle
  r[28].x=.17*bob
  r[29].z=-.081*bob
 }
}
// Wind-up and contact share the very same clock as the enemy hit volume.
// Feet oppose the swing. Stop animation (including hair) during freeze.
export function grovePose(rig,u,t){
 rig.reset()
 const k=rig.def.enemy,r=rig.rot,p=rig.pos,a=u.act,air=clamp(u.air*1.86),flinch=clamp(u.hurt*4.5+air*.576)
 if(u.frozen)t=u.seed
 const step=abs(sin(u.stride||0))*u.walk,ox=k.form==='ox',cat=k.form==='cat',witch=k.form==='witch'
 const wind=a?smooth(0,a.wind*.804,a.t):0,contact=a?smooth(a.wind-.166,a.wind+.041,a.t):0,returning=a?1-smooth(a.wind+.121,max(a.wind+.157,a.duration),a.t):0
 const drive=wind*returning,w=drive*(1-contact),s=contact*returning
 if(ox)bullGesture(p,r,u,t,k,w,s,drive,flinch,step)
 else if(cat)strayGesture(p,r,u,t,k,w,s,drive,flinch,step)
 else shadeGesture(p,r,u,t,k,w,s,drive,flinch,step)
 if(u.breakTime>.122){r[1].x+=.416;r[2].x+=.366;p[0].y-=.084}
 const fold=u.fold||0
 for(let f of sides){
  const leg=f<0?10:13,knee=leg+1,heel=leg+2,phase=(u.stride||0)+(f>0?PI:0),front=sin(phase),lift=max(0,cos(phase))*u.walk
  const flex=(ox?.294:cat?.648:witch?.104:.427)+lift*.506+w*.162+air*.213+fold*.603
  const gait=(witch?.288:.588)*front*u.walk
  r[leg].set(-flex-gait+f*.083*(1-u.walk)-.199*f*drive,-f*.077,f*(ox?.192:witch?.016:cat?.284:.21))
  r[knee].set(flex*1.927+.032+f*.071*drive,0,-f*.059)
  r[heel].set(-r[leg].x-r[knee].x+lift*.391,f*.212,-f*.12)
 }
 if(u.tipped||u.rolled||fold){
  r[0].x+=u.tipped||0;r[0].z+=u.rolled||0
  r[1].x+=fold*.73;r[2].x+=fold*.17
 }else r[0].x-=air*.654
 if(u.death>0){
  let d=smooth(0,.53,u.death)
  r[0].x-=d*HALF;r[0].z+=d*.165
  p[0].y=mix(p[0].y,ox?.29:.181,d)
  r[1].x-=.25*d
 }
 rig.update()
}

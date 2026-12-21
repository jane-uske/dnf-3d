import {studio,bounce} from './studio.mjs'
import {sheet} from './edit.mjs'
import {smooth} from './common.mjs'
const short=process.argv.includes('short'),ed=sheet(short),s=studio(ed)
const {track:T,wind,ring,swell,rumble,boom,strike,drum,sub,sound,R}=s
// Concert D, 150 BPM. Long introduction and coda are felt in half time.
// The two short opening questions quote the game's title melody ('折到第七道的信纸').
const D=[38,45,50,54,57,62,66,69],A=[33,40,52,57,61,64,69,73],
 G=[31,38,50,55,59,62,67,71],Bm=[35,42,50,54,59,62,66,71],
 Em=[40,47,52,55,59,64,67,71],Fsm=[30,37,49,54,57,61,66,69],As=[33,40,52,57,62,64,69,74]
function rolled(at,chord,sel,gain,delay=1.5,ins='piano',len=112,pan=0){
 for(let [i,k] of sel.entries())T(ins,at+i*delay,chord[k],len,gain*(i===0?1:.79),pan+(i-sel.length/2)*.09)
}
function lyric(at,key,len,gain,air=.25){
 T('piano',at,key,len+35,gain,-.06,{wet:.68})
 T('harp',at+.7,key,len+28,gain*.29,.29,{wet:.57})
 T('celesta',at+1,key+12,len+35,gain*air,.1,{wet:.75})
 T('piano',at+24,key,len+22,gain*.159,-.58)
 T('harp',at+48,key,len+13,gain*.098,.61)
}
function cloud(t,chord,len,g){
 T('viola',t-1,chord[2],len+10,g,-.23,{a:19,rr:23,swell:.29})
 for(let k of [3,4,5])T('pad',t+R()*4,chord[k],len+8,g*(k===4?.72:.94),k===4?.48:-.51,{a:18,rr:22,swell:.32})
}
function crash(t,g=1){
 T('brass',t-.3,0,147,g*.36,-.55,{pitch:-2.33,wet:.57})
 T('brass',t+.6,0,113,g*.22,.46,{pitch:1.15,wet:.81})
}
function big(t,g=1){
 drum(t,g*1.06,58,26)
 T('timpani',t,1,72,g*.64,.34,{pitch:-3,wet:.52})
 T('tambor',t+.5,0,45,g*.41,-.27,{pitch:-2.6,wet:.4})
}
function fanfare(t,g=1,ch=Bm){
 for(let [i,h] of [0,1,2,3].entries()){
  T('horn',t-.3,ch[h],43+i*3,g*(.42-i*.051),.37-i*.19,{a:1.12,rr:17,wet:.82})
  T('cello',t,ch[h],28,g*.47,-.18+i*.14,{pitch:-.037})
 }
 T('pad',t,ch[5],79,.173*g,.42)
 sub(t,ch[0],46,g*.19)
}
function call(){
 fanfare(0,.93)
 boom(0,.8);ring(2,.41,989,61);strike(5,.48);big(2,.61)
 rumble(1,126,.088,46.25);wind(29,.36,18,19,1,140)
 big(37,.92);T('cello',36,42,35,.56,-.24)
 T('spic',36,66,34,.32,-.36)
 T('spic',48,71,25,.26,.45)
 T('horn',35.25,42,38,.295,.36,{a:1.2,rr:17})
 strike(54,.64,-1);drum(55,.47)
 T('spic',60,74,27,.25,.06)
 T('cello',72,47,31,.41,.28);T('timpani',72,1,39,.38,.32,{pitch:-7})
 swell(96,44,.29)
 strike(90,.45);fanfare(96,.89,G);big(96,.93);crash(96,.55)
 drum(119,.85);T('timpani',119,2,49,.53,.42)
 wind(133,.33,19,12,-1);strike(139,.71);boom(140,.82,48,60)
 T('march',139,1,34,.55,.08,{pitch:-4})
 T('spic',138,71,18,.23,-.13)
 T('spic',149,76,21,.21,.22)
 T('timpani',157,2,34,.37,-.4)
 wind(168,.42,12,14,1,510);strike(171,.69,-1);ring(171,.42,1318.51,97,.23)
 // A suspended high shimmer over the cut from combat to the first summer memory.
 T('harp',123,78,69,.185,-.17,{rev:true,rr:1.9,wet:.9})
}
function paper(t,g=1){
 let n1=0,n2=0
 sound(t,34,g*.126,.01,(x,y)=>{
  let u=R()-.5
  n1+=(u-n1)*.44;n2+=(n1-n2)*.16
  return (u-n2*.89)*(.31+.66*Math.sin(y*164)**8)*(.82*Math.exp(-391*(x-.27)**2)+Math.exp(-130*(x-.46)**2)+.6*Math.exp(-300*(x-.65)**2))
 },{fly:.32,wet:.18})
}
function memory(){
 // The sound of the village carries through the illustrations.
 T('harp',192,62,113,.24,-.4);rolled(192,D,[0,1,3,4,5],.241,1.71)
 cloud(198,D,179,.089)
 let t=192
 for(let [i,key] of [78,81,83,81].entries())lyric(t+48*i,key,59,[.392,.36,.414,.31][i],i%2===0?.19:.1)
 T('lute',t+72,69,81,.132,.43)
 T('piano',t+96,57,109,.208,-.38)
 T('piano',t+122,64,88,.148,-.13)
 T('fiddle',t+89,71,93,.109,.21,{a:18,rr:24,swell:.56})
 T('harp',t+144,66,78,.174,.18);T('harp',t+168,73,78,.158,-.21)
 wind(t+9,.085,28,49,.8,94)
 t=384
 rolled(t,A,[0,1,3,5],.219,2.3)
 cloud(t,A,182,.129)
 for(let [i,key] of [76,78,76].entries())lyric(t+48*i,key,i!==2?63:103,.314,i===1?.17:.1)
 T('flute',t+3,76,46,.104,.18,{wet:.75})
 T('flute',t+47,78,50,.146,.2,{wet:.75})
 T('flute',t+93,76,88,.134,.21,{wet:.75,rr:25})
 T('piano',t+90,49,99,.191,-.37)
 T('harp',t+91,57,106,.198,-.3)
 T('harp',t+118,64,81,.208,.22)
 T('harp',t+143,69,72,.169,.31)
 T('harp',t+166,73,72,.127,.39)
 rumble(448,255,.048,55)
 paper(555,1.14)
 t=576
 ring(t,.36,740,148);boom(t,.254,56,53)
 rolled(t,Bm,[0,1,2,4,5],.221,1.5)
 cloud(t,G,96,.119)
 for(let [i,key] of [[0,74],[48,76],[96,78],[120,83],[144,81]])lyric(t+i,key,i<90?48:27,.297,i===0?.21:.115)
 T('viola',577,47,110,.218,.16,{a:11,rr:22})
 T('viola',671,45,90,.203,.16,{a:12,rr:22})
 cloud(t+96,As,81,.19)
 T('piano',672,45,67,.22,-.32)
 for(let i=0;i<12;i++){
  const n=[45,52,57,62,57,52,45,52,57,62,64,69][i]
  T('cello',612+12*i,n,19,.065+.011*i,-.24)
 }
 for(let i=0;i<8;i++)T('timpani',667+i*12,i%2,31,.063+.026*i,.29,{pitch:-2+i*.4})
 for(let i=0;i<6;i++)T('march',727+i*6,i%2,18,.031+i*.038,.18,{pitch:-4.7})
 for(let i=0;i<6;i++)T('harp',738+i*4,[57,62,64,69,74,76][i],48,.124,.4-i*.16)
 swell(764,86,.53)
}


// Each cell is an eighth-note, sustained tails are left open.
const action=[
 [D, '3.5.6.5.'],[A, '2.3.2..7'],[G, '6.5.3.23'],[A, '2..._.35'],
 [Bm,'6..56.a.'],[G, 'b.a.6..5'],[D, '3.5.a..7'],[A,'5..._235'],
 [Bm,'6..567a.'],[G,'b.a.65a.'],[Em,'4.3.2.34'],[A, '5..4567.'],
 [D,'a...35a.'],[G,'b.a.6.5.'],[D,'3..235.7'],
 [Bm,'6..56.7.'],[G,'a..76.5.'],[Em,'4.3.2.34'],[A,'5...7...']
]
const scale={'1':62,'2':64,'3':66,'4':67,'5':69,'6':71,'7':73,'a':74,'b':76,'c':78}
function run(at,j,form,g=1,halt=false){
 const [ch,letters]=action[j],thick=form==='heavy',bright=form==='sky',quiet=form==='lift',hit=form==='hit',end=halt?76:96
 const tr=g*(thick?1:bright?.85:1.01)
 const c=ch[0]===31?43:ch[0]===33?45:ch[0]
 const v=tr*(quiet?.81:1)
 if(hit||bright||[0,4,8,15,18].includes(j))crash(at,j===0?.91:thick?.822:.72)
 if(hit||[0,4,8,15].includes(j))boom(at,.447)
 cloud(at,ch,halt?76:96,(bright?.196:.142)*g)
 sub(at,ch[0],end,.208*tr)
 T('viola',at,ch[0],end,.221*g,.42,{a:5,rr:16,wet:.42})
 // Alternating string bows over the galloping low drums.
 let riff=[0,1,2,0,1,2,3,1],acc=[1,.43,.66,.89,.93,.47,.83,.5]
 for(let i=0;i<8;i++){
  const start=at+12*i
  if(i*12>=end)break
  let a=tr*acc[i]*(bright?.71:1)
  const k=riff[i],q=ch[k]
  T('cello',start,q,22,.631*a,.36,{pitch:.018*(i%2*2-1),wet:.337})
  if(i%2===0||thick)T('cello',start+.32,q+12,21,.287*a,-.31,{pitch:-.069,wet:.51})
  T('spic',start,ch[[3,4,5,4,3,4,6,5][i]],18,.312*a,-.464,{wet:.31})
  if(k<2||i===4)T('bass',start,ch[k],41,.712*a,.03,{wet:.267})
  if(!quiet||i%2===0)T('shake',start,0,17,.092*(i%2?1:.76)*tr,-.53,{pitch:(i%2?1:-2)})
  if(i===0||i===4||i===6&&thick){
   T('lute',start+.13,ch[3],37,.21*a,-.38)
   T('lute',start+.68,ch[4],36,.2*a,-.41)
  }
  if(thick&&i%2===1)T('spic',start+6,ch[4],15,.109,.52)
 }
 const beats=bright?[0,4]:quiet?[0,3,4]:thick?[0,1.5,3,4,6.5]:[0,3,4,5.5]
 for(let k of beats){
  if(k*12>end-2)continue
  if(k===0)big(at,.97*v)
  else {
   let energy=(k===4?.846:k===3?.729:.48)*v
   drum(at+k*12,energy,58+(k%2)*3)
   T('tambor',at+k*12,k%2>.4?0:1,40,.543*energy,(k%2>.4?-.37:.33),{pitch:-3})
   T('timpani',at+k*12,Math.round(k)%3,38,.412*energy,.32,{pitch:-2.26})
  }
 }
 if(!quiet||j===2)for(let k of bright?[4]:[2,6]){
  if(k*12>=end)continue
  let q=at+12*k+.2,u=v*(thick?1:.895)
  T('march',q,1,27,.511*u,.07,{pitch:-3.2,wet:.61})
  T('march',q-.77,0,25,.277*u,-.32,{pitch:1.1,wet:.65})
  T('goblet',q+.11,0,26,.293*u,.31,{pitch:-1.93,wet:.47})
  T('tambor',q+.28,0,37,.29*u,.37,{pitch:1.2})
  if(thick||j===7)T('march',q+6.1,0,14,.159*u,.41,{pitch:-1.1})
 }
 if([3,7,11,18].includes(j)||halt){
  for(let i=0;i<6;i++){
   let k=at+end-27+i*4.5
   T('march',k,i%2,24,(.108+.053*i)*g, .21-i*.08,{pitch:-1.4-.37*i})
  }
 }
 // A desk of violins carries the melody over doubled brass; flute answers in the high register.
 for(let i=0;i<8;i++){
  let k=letters[i],pitch=scale[k];if(!pitch||12*i>=end)continue
  let a=1;while(letters[i+a]==='.')a++
  const beat=at+12*i,d=Math.min(12*a,end-12*i),u=(i===0?1:i%2?.795:.904)*g
  T('fiddle',beat,pitch,d+6,.34*u,-.252,{wet:.57,rr:6.9})
  T('pad',beat-.3,pitch,d+6,.245*u,.43,{wet:.51,rr:6})
  T('horn',beat,pitch-12,d+5,(bright?.36:quiet?.241:.362)*u,.043,{wet:.44,rr:6})
  T('piano',beat+.54,pitch+(j===0||bright?12:0),d+26,.132*u,.21)
  if((bright||quiet||j===6||j===16)&&a>=2){
   T('flute',beat,pitch+12,d+5,.161*u,.12,{wet:.67,rr:6})
   T('harp',beat+.32,pitch+12,d+17,.135*u,.27)
  }
  if(pitch>70&&thick)T('spic',beat+.14,pitch,18,.21*u,-.36)
 }
 if(j===3||j===11||halt)swell(at+end-1,49,.323)
}
function coda(at,brief=false){
 const t=at
 if(!brief){
  ring(t,.362,1108.73,99)
  rolled(t,G,[0,1,2,4,5],.241,2.4)
  cloud(t,G,94,.143)
  cloud(t+96,As,88,.132)
  for(let [i,k] of [78,81,83,81].entries()){
   lyric(t+48*i,k,52,.332,.185)
   T('flute',t+48*i,k,47,.138,.16,{wet:.79})
  }
  T('piano',t+91,45,91,.256,-.22)
  T('harp',t+98,57,90,.19,.27)
  T('harp',t+118,62,56,.206,.17)
  T('harp',t+135,64,40,.163,.19)
  T('timpani',t+140,2,52,.13,.37)
  for(let i=0;i<8;i++)T('timpani',t+146+i*5,i%2,51,.07+i*.03,.28)
  swell(t+192,65,.442)
 }else{
  cloud(t,As,90,.14);rolled(t,As,[0,1,3,4,5],.247,2.3)
  lyric(t,76,54,.285,.16);lyric(t+48,81,46,.313,.19)
  swell(t+96,51,.493)
 }
 const start=t+(brief?96:192)
 crash(start,.917);boom(start,.831,48,115);big(start,1);ring(start,.24,880,155)
 fanfare(start,1.107,D);cloud(start,D,134,.193)
 const q=brief?.693:1
 for(let [i,k] of [74,76,78,83,81,78,74].entries()){
  const a=start+[0,48,96,120,144,192,240][i]*q,d=(i===2||i===3?24:48)*q
  lyric(a,k,d+24,.328,i===6?.261:.18)
  if(i<6)T('fiddle',a,k,d+11,.155,-.32,{wet:.74})
  if(i<5)T('horn',a,k-12,d+9,.213,.25,{wet:.64})
 }
 T('timpani',start+48*q,1,59,.38,.18)
 rolled(start+96*q,G,[0,1,3,4,5],.235,1.7)
 cloud(start+98*q,G,86*q,.158)
 T('timpani',start+96*q,0,75,.447,-.11,{pitch:-4.13})
 rolled(start+190*q,D,[0,1,2,3,4,5],.276,1.78)
 cloud(start+184*q,D,103*q,.149)
 for(let i=0;i<6;i++)T('harp',start+191*q+i*9*q,D[2+i],68,.237,-.34+i*.13)
 ring(start+240*q,.204,1174.66,91,-.19)
}


function edge(t,g,tone,decay=30){
 for(let [h,a,m] of [[1,1,6],[1.017,.72,7],[1.46,.71,4.6],[2.172,.48,5],[2.893,.46,8],[3.541,.35,9],[4.951,.21,17],[5.112,.19,11]]){
  const phase=2*Math.PI*h*tone
  sound(t,decay,g*a*.103,(R()-.5)*.72,(x,y)=>Math.sin(phase*y*(1+.009*Math.exp(-95*y)))*Math.exp(-x*m),{wet:.89})
 }
}
function slam(t,g=1,gun=false){
 let lo=0,mid=0
 sound(t,23,.61*g,(R()-.5)*.45,(x,y)=>{
   const n=2*R()-1;lo+=.076*(n-lo);mid+=.38*(n-mid)
   return (lo*2.11+mid*.57+n*(gun?.41:.218))*Math.exp(-x*(gun?9:13))+.51*Math.sin(590*y+14*(1-Math.exp(-y*39)))*Math.exp(-8*x)
 },{wet:gun?.833:.43})
}
if(!short){edge(5,.82,1146);edge(53,.71,897,43);edge(171,1.04,1480,51)}
else edge(43,.81,1124)
for(const c of ed.cuts)if(c.hero!=null){
 const [first,...rest]=c.hits.map(v=>v+c.t)
 switch(c.hero){
  case 0:edge(first,.77,848);edge(rest[0],.73,1464,44);break
  case 1:slam(first,1.03);slam(rest[0],.71);drum(first,.73,69,15);break
  case 2:slam(first,.92,true);slam(rest[0],.87,true);edge(rest[0],.41,1544);break
  case 3:
   for(let i=0;i<6;i++)T('celesta',first-13+3*i,[76,78,81,83,86,90][i],38,.115,.66-i*.21,{wet:1.04,fx:true})
   break
  case 4:edge(first,.89,552,43);edge(rest.at(-1),1.04,733,46);slam(rest.at(-1),.75);break
 }
}
if(short){
 boom(0,.884);fanfare(0,1.1,Bm);crash(0,.67);big(0,1.02);drum(24,.858)
 wind(41,.37,17,6,1,440);strike(43,.734);strike(75,.65,-1);big(61,.88)
 ring(75,.364,1318.51,72)
 for(let [i,k] of [0,3,4,5,6,7,8,9,17].entries())run((i+1)*96,k,i<2?'lift':i<6?'hit':'heavy',i<2?.79:1,i===8)
 coda(960,true)
}else{
 call();memory()
 for(let i=0;i<19;i++)run(768+i*96,i,i<4?'lift':i<12?'hit':i<15?'sky':'heavy',i<2?.863:1,i===18)
 coda(2592)
 // A town clock, a door and a letter. Use the same harmonic as the bell at the end.
 ring(415,.213,554.36,120,.46);ring(507,.159,554.36,91,.44)
 wind(778,.287,23,58,-.75,64)
 wind(860,.124,23,37,.9,91)
 wind(1061,.243,16,18,-.86,236)
 rumble(1060,108,.121,55)
 wind(1140,.5,45,21,1,98)
 wind(1914,.317,27,23,-1,312);wind(2018,.221,19,24,-1,372)
 ring(2086,.188,1318.5,122);wind(2207,.314,21,23,.92,594)
 swell(2399,38,.22);swell(2581,47,.391)
 wind(2591,.176,28,33,-1,223)
}
for(let c of ed.cuts){
 const t=c.t
 if(c.hero!=null){
  const shift=[.795,1.058,1.3,1.51,.76][c.hero]
  wind(t+3,.507,9,19,1,425*shift)
  T('tambor',t+2,0,38,.355,.28,{pitch:-5,fx:true})
  drum(t+2,.537,50)
  if(!short)wind(t+76,.187,10,9,-1,371)
  if(c.hero===3)ring(t+7,.262,1318.51,127,-.31)
  if(c.hero===4)ring(t+44,.251,493.88,112,.23)
 }
 if(c.hits&&t>=192){
  for(let [j,p] of c.hits.entries()){
   const g=c.hero!=null?.433:.491
   if(j===0||j===c.hits.length-1){
    strike(t+p,g,(j%2===0?1:-1))
    if(c.hero!==2)boom(t+p,g*.871,58,26)
   }else drum(t+p,.444)
  }
 }
 if(c.name==='brand'){wind(t+1,.441,23,44,.8,250);strike(t+5,.376);wind(t+87,.162,22,25,1,510)}
}
s.foley()
bounce(s,short?'vertical':'mix',{scene:1.228,room:1.102,hit:.845,song:.83,target:-14.25,automation:short?t=>1-.121*smooth((t-932)/27):t=>1-.103*smooth((t-130)/51)+.246*smooth((t-178)/79)-.141*smooth((t-690)/81)+.146*smooth((t-2567)/35)-.195*smooth((t-2749)/40)})


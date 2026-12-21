import {HERO} from './edit.mjs'
import {lerp,sat,smooth,random} from './common.mjs'
import {apply,ling,radial,star,poly,lettering,trail,shade,dust,leaves,wheel,fill,ornament,line,easing,flare,rgba} from './paint.mjs'
import {brush} from './cards.mjs'
const {sin,cos,min,max,PI,abs}=Math
const key=(u,...v)=>{let i=min(v.length-2,Math.floor(u*(v.length-1)));return lerp(v[i],v[i+1],smooth(u*(v.length-1)-i))}
export function phoneFight(g,A,d,f,frame,cam){
 const hit=cam.kick,hero=d.hero,id={frost:2,fire:1,boss:0}[d.cam]
 const u=f/d.n,wf=smooth(u)
 const isHero=hero!=null,boss=id!=null
 if(!isHero&&!boss)return false
 let [img,name,tint,deep,light]=isHero?HERO[hero]:
  [['','斩枝者','#e26423','#2c0b17','#ffc16f'],['','铁斧','#ff410c','#390712','#ffb953'],['','执灯人','#689de9','#120e2c','#9ddcff']][id]
 let top=hero===2?767:709,bot=hero===2?1536:1567,lean=73,ye=538
 let x=960,w=924
 if(isHero){
  switch(hero){
   case 0:x=key(u,976,934,925,975);ye=key(u,540,515,522);w=key(u,902,947,931);break
   case 1:x=key(u,918,975,985);ye=key(u,535,555,563);w=key(u,874,948,957);break
   case 2:x=key(u,956,935,887,852,912);ye=key(u,548,559,501,450);w=key(u,883,974,1154);break
   case 3:x=key(u,951,964,976,964);ye=key(u,537,490,540);w=key(u,906,989,975);break
   case 4:x=key(u,934,912,898,950);ye=key(u,515,545,548);w=key(u,991,1014,982);break
  }
 }else{
  top=713;bot=1511;lean=49
  if(id===2){x=key(u,935,992,1019,941);ye=568;w=813-36*wf}
  if(id===1){x=key(u,916,1008,974);ye=565;w=801-27*wf}
  if(id===0){x=key(u,918,899,981,963);ye=533;w=key(u,869,831,797)}
 }
 w*=1-.043*hit
 const mid=(top+bot-lean)/2
 fill(g,deep,0,0,1080,1920)
 apply(g,()=>{
  g.translate(540,mid)
  g.rotate(cam.a)
  const s=1080/w
  g.drawImage(frame,-x*s,-ye*s,1920*s,1080*s)
 })
 fill(g,ling(g,0,top-lean,0,bot,rgba(deep,.81),[.113,rgba(deep,0)],[.82,rgba(deep,0)],rgba(deep,.918)),0,top-lean,1080,bot-top+lean)
 if(hit>.04)flare(g,539,1112,532,456,light,hit*.22)
 // Illustrated close-up above a wider action panel. No characters are cut out for the vertical crop.
 apply(g,()=>{
  g.beginPath();g.moveTo(0,0);g.lineTo(1080,0);g.lineTo(1080,top-lean);g.lineTo(0,top);g.closePath();g.clip()
  fill(g,ling(g,0,0,822,391,deep,tint,deep),0,0,1080,top)
  if(isHero){
   wheel(g,A,519,361,1282,f*2.7,.621)
   flare(g,387,93,535,677,light,.33)
   const size=928+54*u
   const ax=[-141,-118,-151,-158,-139][hero],ay=[-11,-42,-26,-80,22][hero]
   const off=(1-easing((f+2)/11))
   g.drawImage(A[img],ax-12*u-233*off,ay-u*49,size,size*1.5)
   fill(g,ling(g,288,0,1080,37,rgba(deep,0),rgba(deep,.14),rgba(deep,.86)),228,0,888,top)
   dust(g,A,1080,711,f*1.8,49,.87,1)
   apply(g,()=>{
    g.translate(756+338*off,410-17*u)
    brush(g,0,0,570,166,-.123,ling(g,-271,0,281,0,rgba(deep,.62),'#0c0616ef',rgba(deep,.94)))
    line(g,light,-201,114,280,48,2.3)
    star(g,-211,116,15,light)
    lettering(g,name,0,36,123,{col:'cream',style:.84,f:f+6,edge:.073,spacing:.004,angle:-.11,lag:1.035})
   })
  }else{
   const q=A.royal,h=q.height/2-14
   const size=1187+145*wf+60*hit
   g.drawImage(q,(id===1?q.width/2:0)+7,(id===2?q.height/2:0)+7,h,h,540-size*.5,-97-94*wf,size,size)
   fill(g,ling(g,0,0,0,top,rgba(deep,.27),[.53,rgba(deep,.017)],rgba(deep,.72)),0,0,1080,top)
   dust(g,A,1080,690,f*2+131,74,.78,id===2?2:1)
  }
 })
 apply(g,()=>{
  g.beginPath();g.moveTo(0,bot);g.lineTo(1080,bot-lean);g.lineTo(1080,1920);g.lineTo(0,1920);g.closePath();g.clip()
  fill(g,ling(g,0,bot-lean,0,1920,deep,'#09081a','#080819'),0,bot-lean,1080,610)
  wheel(g,A,540,1840,1353,d.t+f,.253)
  flare(g,535,1580,666,344,tint,.332)
  dust(g,A,1080,1920,f+88,130,.88)
  const size=528+u*17,base=bot-lean/2
  g.drawImage(A.logo,540-size*.5,base+28,size,size*.5)
  for(let k of [-1,1]){let x=540+305*k;line(g,ling(g,x,0,x+k*202,0,light,rgba(light,0)),x,base+157,x+k*202,base+157,2);star(g,x,base+157,12,light,1.55)}
 })
 for(let y of [top,bot]){
  line(g,deep,0,y,1080,y-lean,13)
  line(g,light,0,y,1080,y-lean,4)
  line(g,light,0,y-8,1080,y-8-lean,1.4)
  let x=298+331*u
  trail(g,x,y-lean*x/1080,703,-lean/1080,light,.52)
 }
 if(f<=13)trail(g,33+94*f,top-9*f,1007,-.13,light,.98*(1-f/13))
 return true
}


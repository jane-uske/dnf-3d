import {portraitIn,portrait,story,brand} from './cards.mjs'
import {sat,smooth,lerp,random} from './common.mjs'
import {apply,ling,radial,star,poly,lettering,trail,shade,dust,leaves,wheel,fill,ornament,line,easing,flare,rgba} from './paint.mjs'
import {createCanvas} from '@napi-rs/canvas'
import {phoneFight} from './phone.mjs'
const {sin,cos,abs,min,max,PI,exp}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const key=(u,...k)=>{
 let j=Math.min(k.length-2,Math.floor(sat(u)*(k.length-1))),t=sat(u)*(k.length-1)-j
 return k[j]+(k[j+1]-k[j])*smooth(t)
}
function angle(d,f,phone){
 let u=f/d.n,p=smooth(u),mat=phone?0:80
 let x=960,y=521,w=1920,fly=0,a=0,kick=0
 const jab=(t)=>t<0?0:exp(-t/8.4)
 for(let t of d.hits||[]){
  let n=f-t,l=jab(n)
  if(l>0){
   kick+=l;x+=l*8.6*sin(n*1.09);y+=l*6.6*cos(n*1.44);a+=.004*l*sin(n*.61)
  }
 }
 const sway=exp(-f/6)
 if(d.hero!=null){
  const shown=portraitIn(d.hero===2?f+12*smooth((f-31)/19):f,phone)
  let z=key(u,1276,1479,1275)
  const aim=[
   [982,952,916,886,942],
   [885,962,1049,1049,988],
   [928,991,963,911,937],
   [978,1030,979,948,1027],
   [931,864,918,971,924]
  ][d.hero]
  let pos=key(u,...aim)
  if(phone){
   x=pos;y=533-shown*74
   if(d.hero===2)x=key(u,933,963,930,887,896)
   if(d.hero===0)x+=15
   w=phone?(535-kick*24):z
  }else{
   let off=shown*(d.hero===3?196:200)
   w=z+(d.hero===3?42:0)-kick*61
   x+=pos-960-off
   y+=key(u,18,-27,12)
   if(d.hero===2){x=key(u,752,732,695,680,917);y=key(u,566,567,548,484,451);w=key(u,1261,1284,1392,1562,1560)-kick*27}
   if(d.hero===1){x+=key(u,22,37,21);y+=1}
   if(d.hero===0){x+=key(u,0,17,14);y+=23}
   if(d.hero===4){x-=49*shown;y+=4}
   y=max(139+w*.24,y)
  }
 }else{
  switch(d.cam){
   case 'open':{
    x+=key(u,-4,5,-37,-270,-212)
    y+=key(u,-33,-17,-3,11,-14)
    w=key(u,1261,1383,1413,1416,1264)-kick*41
    a+=.037*(u-.48);break
   }
   case 'lift':{
    x+=key(u,48,93,78,59,39)
    y+=key(u,-3,-6,-56,-136,-76)
    w=key(u,1203,1363,1294,1251,1093)-kick*64
    if(phone){x=key(u,981,1013,1067,1073,1035);y=key(u,531,498,465,428,478)}
    break
   }
   case 'night':w=1863-195*p;y=544;break
   case 'window':w=1475-147*p;x+=-53*p;y=505;break
   case 'lane':w=1676+244*p;y=540;mat=80*(1-smooth((u-.52)/.42));break
   case 'play':w=1920;mat=0;y=540;break
   case 'portal':w=1740-228*p-425*smooth((u-.775)/.225);x=887;y=500;mat=80*smooth(u/.27);break
   case 'drop':w=1373-203*p-kick*54;y=512;x+=32;break
   case 'shoot':w=1418-160*p-kick*67;y=495;x+=-119+104*p;break
   case 'magic':w=1251+153*p-kick*57;y=458;x+=32;break
   case 'town':w=1841-126*p;y=493;break
   case 'dock':w=1801-147*p;y=529;break
   case 'water':w=1248+77*p;x=970;y=489;break
   case 'vista':w=1660+214*p;y=483;mat=80-48*sin(PI*u);break
   case 'snow':w=1724+83*p;y=526;break
   case 'frost':w=1449-148*p-44*kick;y=532;x+=key(u,-31,33,10);break
   case 'arachne':w=1307-62*kick-167*p;y=528;x+=key(u,6,-65,7);break
   case 'bolt':w=1411-232*p-41*kick;y=530;x+=key(u,15,-55,-84);break
   case 'fire':w=1298+141*p-61*kick;y=520;x+=key(u,4,30,9);break
   case 'air':w=1269-101*p-47*kick;y=482;x+=key(u,6,5,-19);break
   case 'boss':w=1397-274*p-81*kick;y=526;x+=key(u,-87,-63,-44,6,21);break
   case 'last':w=1920-245*p;y=540;break
  }
  if(phone){
   w=531-32*kick-30*p
   if(d.cam==='lane'){w=586;x=key(u,941,959,937)}
   if(d.cam==='portal'){w=575-120*u;x=887}
   if(d.cam==='vista'){w=603-37*(1-p);x=960;y=538}
   if(d.cam==='frost')x+=key(u,51,64,-46)
   if(d.cam==='boss')x+=key(u,-68,-17,55)
  }
 }
 if(!phone&&d.cam!=='play'&&d.cam!=='lane')w*=1-.036*sway
 if(!phone&&['frost','shoot','fire','arachne','air','bolt','boss','drop','open','lift','window'].includes(d.cam)){
  let right=d.cam==='window'?1648:1624
  x=min(x,right-w/2-6)
  const sy=({lift:106,window:115,fire:264,frost:273,shoot:242,drop:124,air:130})[d.cam]||182
  const ceil=sy>200?877:862
  w=min(w,(ceil-sy-6)*1920/(1080-2*mat));x=min(x,right-w/2-8)
  let halfH=w*(540-mat)/1920
  y=clamp(y,sy+halfH,ceil-halfH)
 }
 if(!phone&&d.cam==='water'){y=clamp(y,127+w*.24,929-w*.24)}
 return {w,x,y,m:phone?0:mat,a,kick}
}
export function canvasAt(phone,res=1){
 const W=phone?1080:1920,H=phone?1920:1080
 const can=createCanvas(Math.round(W*res),Math.round(H*res))
 const g=can.getContext('2d')
 return {W,H,can,g,res,phone}
}
function light(g,A,W,H,d,f,cam,phone){
 const u=f/d.n
 if(d.cam==='play')return
 if(d.at!=null){
  if(d.cam!=='lane')shade(g,W,H,d.hero!=null?.79:d.cam==='vista'?.49:.69,.493)
  if(d.cam!=='night'){
   const cls=['magic','frost','bolt','arachne'].includes(d.cam)
   fill(g,ling(g,0,0,0,H,cls?'#85b1ff0e':'#ffd9860e','#ffffff00','#05062231'),0,0,W,H)
  }
  if(cam.kick>.066){
   let color=['frost','bolt','magic'].includes(d.cam)?'#65caff':'#ffc15a'
   flare(g,W*.514,H*.49,W*.43,W*.24,color,cam.kick*.22)
  }
  if(d.cam==='water'||d.cam==='vista'||d.cam==='lane'||d.cam==='town'||d.cam==='dock'){
   flare(g,W*(.34-u*.27),H*.11,W*.351,W*.298,'#ffd493',.29)
  }
 }
}
function wipe(g,A,W,H,d,f,t,phone){
 const name=d.name,end=d.n-f
 function fade(p,col='#080712'){
  apply(g,()=>fill(g,col,0,0,W,H),p)
 }
 let hold=0,warm=0
 if(!phone){
  if(d.cam==='lift'){hold=smooth((f-80)/15);warm=sin(sat((f-72)/19)*PI)*.38}
  if(d.story===1){hold=1-easing((f+1)/18);warm+=smooth(1-end/18)*.49}
  if(d.story===2){warm+=.52*smooth(1-f/22);hold+=smooth((f-(d.n-19))/21)}
  if(d.story===3){hold=1-easing(f/26);warm=smooth(1-end/14)}
  if(d.cam==='window'){warm=smooth(1-f/19)}
  if(d.cam==='portal')warm=smooth(1-end/10)
  if(d.hero===0)warm=smooth(1-f/8)
  if(d.cam==='town')warm=.77*smooth(1-f/14)
  if(d.cam==='boss'){hold=smooth((f-(d.n-10))/11)}
  if(d.story===4){hold=1-easing(f/11);warm=smooth(1-end/14)*.89}
  if(name==='brand'){warm=smooth(1-f/17)*.94}
 }else{
  if(d.cam==='lift'||d.cam==='portal'||d.cam==='boss'||d.cam==='vista')warm=.87*smooth(1-end/8)
  if(d.cam==='lane'||d.hero===0||d.cam==='vista'||name==='brand')warm=.87*smooth(1-f/12)
 }
 if(warm>.001){
  const x=name==='stamp'||d.cam==='window'?W*.29:W*.46
  fade(warm**2*.919,'#fff6da')
  flare(g,x,H*.433,W*.94,W*.891,'#ffe4a1',min(1,warm*1.32))
 }
 if(hold>.001)fade(hold)
 if(name==='brand')fade(smooth(1-end/27),'#05050d')
}
export function draw(target,A,d,f,frame,poster=false){
 const {W,H,g,can,res,phone}=target
 g.save();g.scale(res,res);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
 const t=d.t+f,cam=angle(d,f,phone)
 const {m:mat}=cam
 fill(g,'#04040b',0,0,W,H)
 const framed=phone&&phoneFight(g,A,d,f,frame,cam)
 if(d.at!=null&&!framed){
  const factor=W/cam.w,lim=cam.w*.5,limy=H/(factor*2)
  const bleed=!phone&&d.hero!=null?cam.w*.179*sat((portraitIn(d.hero===2?f+12*smooth((f-31)/19):f)-.42)/.58):0
  const x=clamp(cam.x,lim-bleed,1920-lim),y=clamp(cam.y,limy-mat/factor,1080-limy+mat/factor)
  apply(g,()=>{
   g.translate(W/2,H/2);g.rotate(cam.a)
   g.drawImage(frame,-x*factor,-y*factor,1920*factor,1080*factor)
  })
  light(g,A,W,H,d,f,cam,phone)
 }
 if(d.name==='brand')brand(g,A,d,f,phone,poster)
 if(d.story)story(g,A,d,f,phone)
 if(d.hero!=null&&!phone)portrait(g,A,d,f,phone)
 if(phone&&d.cam==='lift'){
  fill(g,ling(g,0,1280,0,1663,'#07091a00','#060819'),0,1280,1080,682)
  fill(g,'#060819',0,1782,1080,200)
  fill(g,ling(g,0,0,0,214,'#060819','#07091a00'),0,0,1080,214)
  g.drawImage(A.logo,278,1578,524,262)
  dust(g,A,1080,1920,t,37,.74)
 }
 if(!poster)wipe(g,A,W,H,d,f,t,phone)
 // The frame opens for the UI and the last illustration.
 if(mat>.01&&d.name!=='brand'){
  const b=Math.round(mat*res)/res
  fill(g,'#04040a',0,0,W,b);fill(g,'#04040a',0,H-b,W,b)
 }
 g.restore()
 return can
}


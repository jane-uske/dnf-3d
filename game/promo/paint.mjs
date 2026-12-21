import {GlobalFonts,createCanvas,loadImage,Path2D} from '@napi-rs/canvas'
import fs from 'node:fs'
import {temp,gen,sat,smooth,lerp,random} from './common.mjs'
import {HERO} from './edit.mjs'
const {PI,sin,cos,pow,exp,abs,round,floor,sqrt}=Math
export const TAU=PI*2
for(let [n,f] of [['Ma','fonts/MaShanZheng.ttf'],['Pen','fonts/ZhiMangXing.ttf'],['Ink','C:/Windows/Fonts/Source Han Serif SC Heavy (TrueType).ttf'],['Song','C:/Windows/Fonts/simkai.ttf']]){
 if(!GlobalFonts.registerFromPath(f,n))throw Error('Missing font '+f)
}
export const rgba=(hex,alpha)=>{
 const h=parseInt(hex.slice(1),16)
 return 'rgba('+(h>>16)+','+((h>>8)&255)+','+(h&255)+','+sat(alpha)+')'
}
export function apply(g,fn,opacity=1){
 if(opacity<=0)return
 g.save()
 g.globalAlpha*=sat(opacity)
 fn(g)
 g.restore()
}
export const easing=x=>1-(1-sat(x))**3
export function ling(g,x,y,x2,y2,...stops){
 const a=g.createLinearGradient(x,y,x2,y2)
 for(let [i,v] of stops.entries())Array.isArray(v)?a.addColorStop(...v):a.addColorStop(i/(stops.length-1),v)
 return a
}
export function radial(g,x,y,r,...stops){
 const a=g.createRadialGradient(x,y,0,x,y,r)
 for(let [i,v] of stops.entries())Array.isArray(v)?a.addColorStop(...v):a.addColorStop(i/(stops.length-1),v)
 return a
}
export function fill(g,col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
export function line(g,col,a,b,c,d,w=1){g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
export function poly(g,col,a){
 g.beginPath();g.moveTo(a[0],a[1])
 for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
 g.closePath();g.fillStyle=col;g.fill()
}
export function star(g,x,y,r,col='#ffe4aa',w=.72){
 poly(g,col,[x-r*w,y,x-r*.13,y-r*.16,x,y-r,x+r*.13,y-r*.16,x+r*w,y,x+r*.13,y+r*.16,x,y+r,x-r*.13,y+r*.16])
}
export function flare(g,x,y,w,h,col='#ffbd72',a=.53){
 apply(g,()=>{
  g.globalCompositeOperation='screen'
  g.translate(x,y);g.scale(w/128,h/128)
  fill(g,radial(g,0,0,128,col,[.24,rgba(col,.495)],[.64,rgba(col,.124)],rgba(col,0)),-128,-128,256,256)
 },a)
}
export function trail(g,x,y,w,angle,tint,p=1){
 if(p<=0)return
 apply(g,()=>{
  g.translate(x,y);g.rotate(angle)
  let col=ling(g,-w,0,w,0,rgba(tint,0),rgba(tint,.61),'#ffffdb',rgba(tint,.7),rgba(tint,0))
  poly(g,col,[-w,0,w*.45,-3.6,w,0,-w*.34,2.8])
  line(g,col,-w*.84,-12,w*.43,-5,1.8)
  line(g,col,-w*.48,7,w*.94,4,1)
  flare(g,0,0,w*.87,64,tint,.48)
  flare(g,0,0,w*.83,11,tint,1)
  star(g,0,0,29,'#ffefae')
 },p)
}
export function ornament(g,x,y,w,col='#ffe1a6'){
 const c0=rgba(col,0)
 for(let k of [-1,1]){
  const grad=ling(g,x,y,x+w*.5*k,y,col,rgba(col,.93),c0)
  line(g,grad,x+14*k,y,x+w*.5*k,y,1.8)
  line(g,grad,x+25*k,y+4,x+w*.41*k,y+4,.8)
  poly(g,col,[x+9*k,y,x+34*k,y-2.3,x+57*k,y,x+34*k,y+2.3])
  for(let m of [.25,.35])star(g,x+w*m*k,y,3.4,col,1.7)
 }
 star(g,x,y,13.8,col,1.08)
}
export function shade(g,W,H,amount=.77,y=.49){
 apply(g,()=>{
  g.translate(W/2,H*y)
  g.scale(W/1000,H/1000)
  fill(g,radial(g,0,0,704,'#06091b00',[.41,'#090d2000'],[.68,'#07091f3d'],[.89,'#0607199f'],'#030413e6'),-500,-1000*y,1000,1001)
 },amount)
}
export function foil(g,y0,y1,type){
 if(type==='gold')return ling(g,0,y0,0,y1,'#ffefb9',[.26,'#fffceb'],[.55,'#ffdc81'],[.82,'#ffb949'],'#ffe3a3')
 if(type==='cream')return ling(g,0,y0,0,y1,'#fffff8',[.56,'#fff6de'],[.79,'#f2ce8b'],'#ffeabe')
 return type||'#fff0c7'
}
// Reveal on a staggered character clock, with precise punctuation advances.
export function lettering(g,text,x,y,size,opt={}){
 let {font='Ma',col='cream',spacing=.065,align='center',a=1,f=200,lag=2.31,rise=17,angle=0,edge=.041,weight='',shadow=true,scale=1,style=0}=opt
 if(a<=0)return
 apply(g,()=>{
  g.font=weight+' '+size+'px '+font
  g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round'
  const letters=Array.from(text)
  let adv=letters.map(c=>(/^[，。！？：、]$/.test(c)?.68:/^[ ]$/.test(c)?.37:Math.max(.31,g.measureText(c).width/size))*size+size*spacing)
  const whole=adv.reduce((a,b)=>a+b,0)-size*spacing
  let cursor=align==='left'?0:align==='right'?-whole:-whole*.5
  g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
  const ink=foil(g,-size*.89,size*.16,col)
  for(let [i,c] of letters.entries()){
   let t=easing((f-lag*i)/13)
   const punct=/^[，。！？：、]$/.test(c),mid=cursor+adv[i]*.5-size*spacing/2
   if(t>0&&c!==' '){
    apply(g,()=>{
     let v=style?sin(i*12.37+5.52)*.032:0
     let cx=mid+(punct?size*.073:0)
     g.translate(cx,size*v+rise*(1-t))
     if(style){g.rotate(cos(i*3.85)*.035);let u=1+style*.037*sin(i*3.96+.96);g.scale(u,u)}
     if(shadow){
      g.shadowColor='#070310e0';g.shadowOffsetY=size*.054;g.shadowBlur=size*.124
     }
     if(edge>0){
      g.lineWidth=size*edge;g.strokeStyle='#241020cf';g.strokeText(c,0,0)
      g.shadowColor='#00000000';g.shadowBlur=0
      g.lineWidth=size*.013;g.strokeStyle=ink;g.strokeText(c,0,0)
     }
     g.fillStyle=ink;g.fillText(c,0,0)
    },t)
   }
   cursor+=adv[i]
  }
 },a)
}
const build=(w,h,fn)=>{const cv=createCanvas(w,h);fn(cv.getContext('2d'),w,h);return cv}
function circle(g,r,w=2,col='#ffda80'){
 g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()
}
function clock(){
 return build(1280,1280,(g)=>{
  g.translate(640,640)
  for(let [r,w] of [[619,2],[611,4],[590,1],[553,2],[546,5],[514,1],[507,1],[400,1],[393,3],[361,1],[210,1.5],[136,2.3]])circle(g,r,w)
  for(let k=0;k<180;k++){
   g.rotate(TAU/180)
   let major=!(k%15),minor=!(k%3)
   line(g,'#ffdb8d',0,555,0,major?602:minor?588:572,major?5:minor?2.8:1.34)
   if(!major)continue
   star(g,0,525,33,'#ffd892',.47)
   apply(g,()=>{
    g.rotate(-.072)
    for(let a of [-1,1]){
     g.beginPath();g.moveTo(0,465);g.quadraticCurveTo(-53*a,417,0,388);g.quadraticCurveTo(44*a,429,0,465);g.strokeStyle='#ffd78a';g.lineWidth=1.8;g.stroke()
    }
   })
   g.beginPath();g.moveTo(0,507);g.lineTo(358,358);g.lineTo(507,0);g.strokeStyle='#ffda80';g.lineWidth=2;g.stroke()
   g.beginPath();g.moveTo(0,396);g.lineTo(-139,177);g.lineTo(-342,194);g.stroke()
   g.beginPath();g.moveTo(0,340);g.lineTo(25,121);g.lineTo(0,82);g.lineTo(-25,121);g.closePath();g.stroke()
  }
 })
}
function grain(){
 const R=random(65)
 return build(768,512,(g,w,h)=>{
  const d=g.getImageData(0,0,w,h)
  for(let i=0;i<d.data.length;i+=4){
   const v=R()>.48?255:0
   d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=R()*49
  }
  g.putImageData(d,0,0)
  for(let i=0;i<84;i++)line(g,'#ffecad30',R()*w,R()*h,R()*w,R()*h,R()*.73)
 })
}
function maple(){
 const a='M 59 60 L 58 98 L 54 76 L 38 87 L 40 79 L 14 83 L 25 73 L 0 62 L 21 58 L 11 45 L 31 50 L 22 24 L 45 42 L 43 25 L 52 30 L 65 0 L 69 29 L 78 18 L 73 43 L 94 28 L 89 49 L 106 47 L 97 59 L 119 66 L 96 73 L 105 89 L 78 82 L 80 89 L 62 76 L 62 117 L 57 119 Z'
 return build(120,120,g=>{
  g.fillStyle=ling(g,0,0,60,109,'#ffec8b','#f97924','#a52b21');g.fill(new Path2D(a))
  for(let [x,y] of [[4,62],[26,26],[65,5],[96,26],[114,65]])line(g,'#ffe786a6',59,69,x,y,1.9)
 })
}
export async function stock(){
 let art={}
 for(let name of ['splash','logo','daybreak','scrapbook3','scrapbook4','scrapbook5','royal','medallion',...HERO.map(h=>h[0])]){
  art[name]=await loadImage(gen+name+'.png')
 }
 art.wheel=clock();art.leaf=maple();art.grain=grain()
 art.motes=Array.from({length:256},(_,i)=>{
  const r=random(i*1345+311),u=r()
  return {x:r(),y:r(),v:r(),z:r()**2,r:r(),a:r()*TAU,u}
 })
 return art
}
export function dust(g,A,W,H,t,n=76,alpha=1,style=0){
 apply(g,()=>{
  g.globalCompositeOperation='screen'
  for(let i=0;i<n;i++){
   const {x,y,v,z,a,r}=A.motes[i]
   const speed=.53+2.1*z
   const X=((x*W+t*speed*(style===1?3:.36)+49*sin(a+t*.017)+W+80)%(W+160))-80
   const Y=((y*H-t*speed*(style===1?.89:.624)+43*cos(a*.9+t*.013)+(H+180)*10)%(H+180))-90
   const p=.62+sin(a+t*v*.11)*.36,size=(.617+z*2.71)*(style===1?1.33:1)
   g.globalAlpha=alpha*p
   let c=style===2?'#ccf6ff':r<.71?'#ffbf4e':'#fff4bd'
   if(style===1)line(g,c,X,Y,X+size*(r*9+2),Y-size*(r*2.5+1),size*.83)
   else if(i%11===0)star(g,X,Y,size*2.46,c)
   else {g.beginPath();g.arc(X,Y,size,0,TAU);g.fillStyle=c;g.fill()}
   if(z>.61)flare(g,X,Y,size*4.72,size*4.72,c,.62)
  }
 },alpha)
}
export function leaves(g,A,t,W,H,density=8,a=1){
 apply(g,()=>{
  for(let i=0;i<density;i++){
   const r=A.motes[73+i]
   let xx=((r.x*W+(1.41+r.z*2.6)*t+W+120)%(W+220))-109
   let yy=((r.y*H+t*(1.17+r.z*1.63)+sin(r.a+t*.02)*44+H+105)%(H+210))-104
   let z=22+r.z*83
   apply(g,()=>{
    g.translate(xx,yy);g.rotate(r.a+t*(.009+r.v*.012))
    g.scale(1,.214+.77*abs(sin(r.a+t*.027)))
    g.drawImage(A.leaf,-z*.5,-z*.5,z,z)
   },.54+r.v*.46)
  }
 },a)
}
export function wheel(g,A,x,y,d,t,col=.2){
 apply(g,()=>{
  g.translate(x,y);g.rotate(.21+t*.00175)
  g.drawImage(A.wheel,-d*.5,-d*.5,d,d)
 },col)
}


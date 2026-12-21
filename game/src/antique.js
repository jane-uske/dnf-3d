// The small-scale details on the post road are shared by the ground
// objects and the hand-held view. X points right and +Z is the front.
import {T,V,PI,TAU,sin,cos,rng,tint,mix} from './math.js'

export const hide=111,bronze=112,birch=113,silver=114,letters=121
export const cream=0xffe6a7,iron=0x535464,brass=0xc07e42,honey=0xf0b76c
export const ink=0x301b25,coal=0x211421,ox=0xa3302a,seal=0xb91e16,indigo=0x35355f
export const steel=0xdfedff,ivory=0xfff6ce,gold=0xffdb76,white=0xffffff
export const both=[-1,1]

export function stud(p,x,y,z,r,col=brass,id=20){
 p.sphere(x,y,z,r,r,r*.413,col,id,9,4)
}
// The line is on the material itself. A second row of vertices makes a
// sloping cut next to it, so the edge catches the light when turned.
export function nick(p,x1,y1,x2,y2,z,width=.0035,c=0x351d1a,hl=0xffdd92){
 const L=Math.hypot(y2-y1,x2-x1)||1,dx=(y2-y1)*width/L,dy=(x1-x2)*width/L
 const point=(u,k,h)=>[mix(x1,x2,u)+dx*k,mix(y1,y2,u)+dy*k,z+h]
 p.face(point(0,0,0),point(.56,-1,.0007),point(1,0,0),point(.56,.417,.001),c)
 p.face(point(0,0,0),point(.56,.417,.001),point(1,0,0),point(.56,1.04,0),hl)
}
// Tapered relief based on a carved outline. All the contours here are
// star shaped. A raised ridge is modelled between the two faces.
export function carving(p,pts,depth,c,id=20,edge=cream,ridge=.83){
 let x=0,y=0,x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
 for(let [a,b] of pts){
  x+=a;y+=b
  x0=Math.min(a,x0);x1=Math.max(a,x1);y0=Math.min(b,y0);y1=Math.max(b,y1)
 }
 x/=pts.length;y/=pts.length
 const levels=[[-depth*.75,0,tint(c,.47)],[-depth*.61,.89,tint(c,.65)],[-depth*.17,1,tint(c,.78)],[depth*.41,1,edge],[depth*.73,ridge,c],[depth,0,c]]
 const orientation=pts.reduce((A,[a,b],i)=>A+a*pts[(i+1)%pts.length][1]-b*pts[(i+1)%pts.length][0],0)
 p.grid(pts.length,levels.length-1,(u,v,i,j)=>{
  const [z,s,col]=levels[j],[a,b]=pts[i%pts.length]
  const l=mix(x,a,s),h=mix(y,b,s)
  p.v(l,h,z,(l-x0)/(x1-x0),(h-y0)/(y1-y0),id,col)
 },orientation<0)
}
// Use both surfaces of a bent rectangle and join the selvedges. A fold
// depends on both coordinates and can be cut away along an irregular end.
export function fabric(p,n,m,shape,colour,id,hem=.008,uScale=1,vScale=1){
 const make=(u,v,side)=>shape(u,v,side*hem)
 const put=(u,v,side,edge)=>{
  const point=make(u,v,side),col=typeof colour==='function'?colour(u,v):colour
  p.v(...point,.017+u*uScale*.966,.017+v*vScale*.966,id,side===1&&!edge?col:tint(col,.686))
 }
 for(let side of both)p.grid(n,m,(u,v)=>put(u,v,side),side<0)
 for(let a of [0,1]){
  p.grid(n,1,(u,v)=>put(u,a,v*2-1,true),!a)
  p.grid(m,1,(v,u)=>put(a,v,u*2-1,true),!a)
 }
}
export function stitch(p,sample,n,r=.004,col=0xffdaa0){
 for(let j=0;j<n;j++){
  const a=sample((j+.084)/n),b=sample((j+.641)/n)
  p.rod(a,b,r,col,0,4)
 }
}
export function brim(p,x,y,z,w,h,r,d,c=brass,id=20){
 const path=[]
 for(let i=0;i<4;i++){
  const sx=i===0||i===3?1:-1,sy=i<2?1:-1
  for(let j=0;j<=4;j++){
   const a=(i+j/4)*PI/2
   path.push([x+(w*.5-r)*sx+r*cos(a),y+(h*.5-r)*sy+r*sin(a),z,d])
  }
 }
 path.push(path[0])
 p.tube(path,c,id,7,1,3.6)
}
export function buckler(p,x,y,z,size=1,light=steel,worn=false){
 p.at(x,y,z,0,()=>{
  for(let f of both)for(let j=0;j<5;j++){
   const repair=worn&&f===1&&j===3
   const start=.048+j*.006,end=repair?.142:.373-.052*j
   const cx=.018-.021*j
   const a=j*.265-.016
   const land=(q,t)=>[f*(mix(start,end,q)+.013*sin(PI*q)),cx+(.195-.064*j)*q+.041*sin(q*PI)+t]
   const points=[land(0,0),land(.316,.055),land(.714,.03),land(1,.033),land(.945,-.006),land(.648,-.054),land(.283,-.058)]
   p.matrix(0,0,-j*.008,0,0,-a*f*.113,1,()=>carving(p,points,.022,repair?ivory:light,repair?bronze:silver,white))
   if(repair){
    const wrap=arc(0,6.7*PI,(38),t=>[.104+.0049*t,cx+.015*cos(t),-.018+.055*sin(t),.0071])
    p.tube(wrap,0xf5ae63,20,6)
    p.rod([.092,cx,-.017],[.212,cx+.009,-.015],.022,0xc88039,20,8,.007)
   }
   p.tube([[f*start,cx,.019-j*.008,.011],[f*(.412*end+.59*start),cx+.099-.025*j,.022-j*.008,.006],[...land(.854,.008),.017-j*.008,0]],0x788ba9,20,5)
  }
  stud(p,0,.012,.024,.098,iron,silver)
  p.hoop(0,.013,.061,.091,.019,white,silver,24)
  for(let i=0;i<6;i++){
   let a=TAU*i/6
   stud(p,.093*sin(a),.013+.093*cos(a),.081,.012,cream)
  }
  p.hoop(0,.019,.074,.057,.013,light,20,18,PI*1.74,-1.4)
  stud(p,0,.022,.077,.031,0x78e5ff,20)
 },size)
}
const print=[
 ['榆铃村','二十三年','六月十五'],['榆铃村','三十年','六月十五'],
 ['岑　渡资一文　赊','六月十五　·　末班船'],['北岗','三长　一短'],['退　信','查无此人'],
 ['铁卢　可萝　桑塔','记得回来'],['你　·　岑','记得回来'],['只要不响','就不会散场，对吧？'],
 ['你'],['岑'],['月草小径','往西河渡'],['榆铃邮车','十七号'],
 ['叁　拾　柒'],['叁　拾　陆'],['西河渡'],['莫奇　希恩　洛笺','记得回来']
]
let hand,signer,notch
export function personalize(name,finished=false){
 if(signer===name&&notch===finished)return
 signer=name;notch=finished
 print[13][0]=finished?'叁　拾　柒':'叁　拾　陆'
 print[6][0]=name+'　·　岑'
 if(hand)handwriting(true)
}
export function handwriting(refresh=false){
 if(hand&&!refresh)return hand
 const c=hand?.image||document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 c.width=2048;c.height=1024
 for(let i=0;i<print.length;i++){
  const words=print[i]
  ctx.save()
  ctx.translate(i%4*512+256,Math.floor(i/4)*256+128)
  const red=[0,1,4].includes(i)
  ctx.strokeStyle=ctx.fillStyle=red?'#972115':'#421d17'
  ctx.textAlign='center';ctx.textBaseline='middle'
  if(red){
   ctx.lineWidth=6
   for(let r of [112,103]){ctx.beginPath();ctx.ellipse(0,0,r*1.786,r,0,0,TAU);ctx.stroke()}
  }
  for(let j=0;j<words.length;j++){
   let word=words[j]
   let size=words.length===1?161:j===0?82:54
   if(red)size=words.length===2?67:j===0?53:43
   if(i===5||i===6||i===15)size=j===0?63:82
   ctx.font='700 '+size+'px KaiTi,STKaiti,FangSong,serif'
   const h=(red?173:211)/words.length
   ctx.fillText(word,0,h*(j-(words.length-1)*.5)+5,red?296:484)
  }
  ctx.restore()
 }
 if(!hand)hand=new T.CanvasTexture(c)
 hand.anisotropy=4;hand.needsUpdate=true
 return hand
}
export function words(p,i,x,y,z,w,h,angle=0,col=white,bend=0){
 p.matrix(x,y,z,0,0,angle,1,()=>{
  p.grid(bend?9:1,1,(u,v)=>{
   const q=(u-.5)*w,k=bend*q
   p.v(bend?sin(k)/bend:q,(v-.5)*h,bend?(cos(k)-1)/bend:0,(i%4+.012+.976*u)/4,(3-Math.floor(i/4)+.012+.976*v)/4,letters,col)
  })
 })
}
export function wax(p,x,y,z,r=.063){
 p.at(x,y,z,0,()=>{
  p.matrix(0,0,0,PI/2,0,0,1,()=>{
   p.rings(0,0,0,[[0,0],[0,1.14],[.14,1.12],[.31,.873],[.305,.82],[.233,.77],[.238,0]],seal,20,23,1,1,0,([x,y,z],a)=>{
    const drift=1+(.117*sin(3*a)+.084*sin(7*a)+.04*cos(11*a))*(1-y*2.42)
    return [x*drift,y,z*drift]
   })
  })
  p.hoop(0,0,.315,.831,.06,0xe54422,20,23)
  buckler(p,0,-.048,.292,1.79,0xff9d74)
 },r)
}
export function envelope(p,x,y,z,a,b,d,s=1,index=0,left=false){
 const paper=0xffefc6,edge=0xcc9763
 const r=rng(index*482+31)
 p.matrix(x,y,z,a,b,d,s,()=>{
  p.box(0,0,0,.66,.428,.017,paper,3)
  for(let f of both){
   p.face([f*.332,.214,.009],[f*.33,-.216,.009],[.01*f,-.071,.012],null,edge,3)
   p.face([f*.331,.198,.012],[f*.327,-.206,.012],[.024*f,-.072,.013],null,0xf2d695,3)
  }
  p.face([-.33,-.214,.013],[.33,-.214,.013],[0,.011,.014],null,0xffe8bd,3)
  p.face([-.33,.215,.014],[.33,.215,.014],[0,-.095,.018],null,edge,3)
  p.face([-.332,.216,.02],[.334,.216,.02],[0,-.06,.024],null,ivory,3)
  words(p,index,left?-.17:.17,.121,.026,.276,.148,r(-.232,.158))
  for(let i=0;i<3;i++){
   const line=[],y=-.134+i*.033
   for(let j=0;j<26;j++)line.push([-.311+j*.009,y+r(-.006,.006),.018,j%6?.003:.001])
   p.tube(line,0x816452,0,3)
  }
  wax(p,0,-.023,.032,.054)
 })
}
export function torusY(p,x,y,z,r,t,col,id=20,n=36){
 p.matrix(x,y,z,PI/2,0,0,1,()=>p.hoop(0,0,0,r,t,col,id,n))
}
export function arc(a,b,n,curve){
 const out=[]
 for(let i=0;i<=n;i++)out.push(curve(mix(a,b,i/n),i/n))
 return out
}
export function string(p,points,w=.009,c=honey,id=23){
 const path=new T.CatmullRomCurve3(points.map(v=>V(...v)))
 p.tube(arc(0,1,(points.length-1)*4,t=>[...path.getPoint(t).toArray(),w]),c,id,6,.29,3.2)
}


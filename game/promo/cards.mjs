import {HERO} from './edit.mjs'
import {sat,smooth,lerp,random} from './common.mjs'
import {apply,ling,radial,star,poly,lettering,trail,shade,dust,leaves,wheel,fill,ornament,line,easing,flare,rgba} from './paint.mjs'
const {sin,cos,max,min,abs,exp,PI}=Math
// A rough, tapered stripe. Each mark holds its shape as it slides through the film.
export function brush(g,x,y,w,h,theta,col,seed=54){
 apply(g,()=>{
  const r=random(seed)
  g.translate(x,y);g.rotate(theta)
  let xy=[]
  for(let j=0;j<54;j++)xy.push((-w/2)+w*j/53,-h*(.46+.098*r()-.13*(j/53-.44)**2))
  for(let j=53;j>=0;j--)xy.push((-w/2)+w*j/53,h*(.4+.118*r()-.17*(j/53-.36)**2))
  poly(g,col,xy)
  for(let i=0;i<50;i++){
   let side=i%2===0?-1:1,X=(r()-.52)*w*.92,Y=(.33+.271*r())*h
   poly(g,col,[X,Y*side,(r()-.5)*w,Y*side-1-4*r(),X+(.5-r())*w*.43,side*(Y+3*r())])
  }
 })
}
export function portraitIn(f,phone=false){return easing((f+1)/11)*(1-smooth((f-(phone?53:76))/(phone?11:13)))}
export function portrait(g,A,d,f,phone=false){
 const show=phone?1:portraitIn(d.hero===2?f+12*smooth((f-31)/19):f,phone)
 if(show<.002)return
 const [img,name,tint,deep,light]=HERO[d.hero],p=f/84
 const W=phone?1080:1920,H=phone?1920:1080
 const curve=(phone?974:842)*(show-1),sep=phone?627:598
 let x=(phone?139:0)+curve,y=phone?-20:0
 apply(g,()=>{
  if(phone){
   g.translate(0,(show-1)*457)
   // The portrait occupies the upper third in the phone cut; combat continues below.
   fill(g,ling(g,0,10,0,786,deep,rgba(deep,.9),rgba(deep,.03)),0,0,W,786)
   g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,505)
   g.lineTo(0,734);g.closePath();g.clip()
   fill(g,ling(g,0,0,W,272,deep,tint,deep),0,0,W,734)
   wheel(g,A,353,323,1094,f*2,.47)
   dust(g,A,W,700,f,44,.63,1)
   let ww=799+f*.86
   g.drawImage(A[img],-108+curve*.72,-38-.69*f,ww,ww*1.5)
  }else{
   g.translate(x,y)
   // Ink, brass and one broad stroke, over a moving gameplay plate.
   const pos=sep+23*sin(p*.91)
   const r=random(344)
   const offset=k=>pos+(-k+520)*.269
   g.beginPath();g.moveTo(-320,0)
   for(let k=-12;k<=1100;k+=14)g.lineTo(offset(k)+r()*29+sin(k*.015)*6,k)
   g.lineTo(-320,1110);g.closePath()
   g.fillStyle=ling(g,0,0,pos,1020,'#171730',deep,deep,'#080a1c')
   g.fill()
   apply(g,()=>{
    g.clip()
    fill(g,radial(g,314,283,559,tint,rgba(tint,.29),rgba(tint,0)),-5,0,860,940)
    wheel(g,A,346,382,1131,f*2,.53)
    apply(g,()=>{g.globalCompositeOperation='overlay';g.drawImage(A.grain,0,0,806,1080)},.94)
   })
   for(let j=0;j<51;j++){
    let a=r()*1300-129,b=93+r()*736,k=offset(a)+r()*71-29,m=k-b*.27
    poly(g,j%2?rgba(deep,.92):rgba(tint,.84),[k,a,m+3,b+a,k+2+r()*12,a+r()*86])
   }
   for(let j=0;j<15;j++){
    let a=r()*1130-114,b=r()*441+34,k=offset(a)+r()*111-36,m=k-b*.27
    line(g,j%3?rgba(light,.72):'#fff5dcbb',k,a,m,a+b,.7+r()*3.3)
   }
   line(g,'#ffecb8',offset(0)+19,0,offset(1080)+19,1080,2.8)
   line(g,light,offset(0)+39,0,offset(1080)+39,1080,.9)
   const ww=745+47*p
   flare(g,504,302,355,351,tint,.36)
   apply(g,()=>{
    g.translate(-103-16*p+44*(1-show),[56,36,63,43,77][d.hero]-24*p)
    g.drawImage(A[img],0,0,ww,1.5*ww)
   })
   fill(g,ling(g,0,487,0,1030,'#09072000','#0906193b','#090619c5'),0,490,485,602)
   dust(g,A,662,1080,f,49,.81,1)
   let cx=309-p*11
   apply(g,()=>{
    g.translate(cx,798+6*p);g.rotate(-.088)
    brush(g,0,-27,523,144,0,ling(g,-260,0,290,0,rgba(deep,.78),'#0b0916ef',rgba(deep,.96)))
    poly(g,light,[-284,42,207,45,318,40,163,50,-203,50])
    line(g,rgba(light,.73),-314,50,321,49,1)
    lettering(g,name,0,13,110,{font:'Ma',col:'cream',edge:.066,spacing:.049,style:1,f:f+5,lag:1.11})
    star(g,254,-25,15,light)
   })
   if(f<24)trail(g,-182+48*f,804-f*2,537,-.091,light,Math.sin(PI*f/24)**1.4*.96)
  }
 },Math.min(1,show*1.72))
 if(phone){
  apply(g,()=>{
   g.translate(0,(show-1)*457)
   line(g,light,0,734,1080,505,4)
   line(g,light,0,745,1080,516,1.4)
   trail(g,465+f*3,635-.65*f,645,-.209,light,.84)
   g.translate(774-curve*.46,395)
   brush(g,0,0,546,139,-.106,rgba(deep,.89))
   lettering(g,name,0,33,118,{col:'cream',style:.84,f:f+5,edge:.06,spacing:.01,angle:-.093,lag:1.56})
   star(g,5,118,17,light)
  },Math.min(1,show*1.61))
 }
}
function plate(g,A,d,f,mail){
 const u=f/d.n,sc=mail?1+u*.091:1.09-u*.091
 const width=(mail?1673:1513)*sc,h=width*499/754
 const left=(mail?18:-96)-.33*(width-1573),top=(mail?-(h-1009):47+27*u)
 fill(g,mail?'#080b21':'#121022',0,0,1920,1080)
 g.drawImage(A[mail?'scrapbook3':'scrapbook4'],8,7,752,496,left,top,width,h)
 if(mail){
  const x=left+width*.207,y=top+h*.673
  flare(g,x,y,366,351,'#ff962a',.72+.08*sin(f*.33))
  flare(g,x,y,159,140,'#ffefba',.42+.16*sin(f*.1))
  const sx=left+width*.401,sy=top+h*.85
  star(g,sx,sy,6.7,'#ffecb4')
  flare(g,sx,sy,78,51,'#ffb969',.43)
 }else{
  flare(g,46,148,670,579,'#ffe2a1',.58)
 }
 const c=mail?'#06091b':'#121022'
 fill(g,ling(g,mail?588:654,0,mail?1588:1673,218,rgba(c,0),[.28,rgba(c,.38)],[.59,rgba(c,.897)],[.89,c],c),498,0,1512,1080)
 fill(g,ling(g,0,0,0,989,'#0c10233b','#090b1f00','#08051388'),0,0,1920,1080)
 wheel(g,A,1903,511,1297,f+(mail?0:93),.155)
 flare(g,1821,248,659,770,mail?'#6c53ed':'#f2782f',.156)
 shade(g,1920,1080,.54)
 apply(g,()=>{g.globalCompositeOperation='overlay';g.drawImage(A.grain,0,0,1920,1080)},.288)
 dust(g,A,1920,1080,f+64,82,.87)
 if(!mail)leaves(g,A,f,1920,1080,6,.71)
}
export function story(g,A,d,f,phone=false){
 if(!d.story)return
 let u=f/d.n,end=smooth((d.n-f)/14)
 if([1,3].includes(d.story)){
  let mail=d.story===3
  plate(g,A,d,f,mail)
  const cx=1385+19*u
  apply(g,()=>{
   const y=mail?492:492
   const text=mail?'七年后':'比比谁先转职？'
   lettering(g,text,cx-24-17*(1-u),y,mail?132:104,{font:'Pen',style:.78,f:f-3,lag:3.7,angle:-.064,spacing:.051})
   const w=easing((f-14)/43)
   apply(g,()=>{ornament(g,cx-26,y+51,649*w,'#ffda7b')},w)
   const t=f-(mail?51:62)
   lettering(g,mail?'我等来一封信。':'输的请吃面！',cx+22,y+218,mail?97:116,{font:'Ma',col:'gold',angle:-.037,style:.96,f:t,lag:4.57,edge:.032,spacing:.057,rise:28})
   if(t>0&&t<61)trail(g,cx-336+t*12.6,y+52,190,0,'#ffc14a',sin(PI*t/61)*.64)
  },end)
 }
 if(d.story===2||d.story===4){
  const promise=d.story===2
  const t=f-11,x=960
  fill(g,ling(g,0,578,0,1008,'#07061100','#09081964','#050416d9'),0,578,1920,488)
  dust(g,A,1920,1080,f+332,64,.49)
  if(!promise)leaves(g,A,f+139,1920,1080,7,.71)
  apply(g,()=>{
   const v=easing((f-13)/56)
   let text=promise?'他说，天黑前就回来。':'那碗面，还算数吧？'
   lettering(g,text,x,848,96,{font:'Pen',style:.85,f:t,lag:3.27,angle:-.022,spacing:.093,edge:.031,rise:24})
   apply(g,()=>ornament(g,x,906,v*705,'#ffd376'),v)
  },end)
 }
 if(d.story===5||d.story===6||d.story===7){
  const text=d.story===5?'回到 1 级':d.story===6?'这次你选谁？':'18 级转职'
  const y=1396,xx=540
  fill(g,ling(g,0,1029,0,1920,'#04061300','#040713b5','#060416d6'),0,1029,1080,891)
  apply(g,()=>{
   lettering(g,text,xx,y,d.story===7?139:144,{font:'Ma',style:.71,angle:-.058,f:f+7,lag:2.7,edge:.058,col:d.story===5?'cream':'gold'})
   ornament(g,xx,y+107,847,'#ffe6ab')
  },end)
 }
}


// The end card and the two poster compositions share one identity.
export function brand(g,A,d,f,phone=false,poster=false){
 const W=phone?1080:1920,H=phone?1920:1080
 const v=f/d.n,p=easing((f+1)/23)
 const b=1.077-v*.058+.066*(1-p),a=A.splash
 if(!phone){
  let w=b*W,h=b*H
  g.drawImage(a,W-w+41*v,(H-h)*.265,w,h)
  fill(g,ling(g,0,0,W*.84,0,'#0e102484','#080c22a1','#08102a00'),0,0,1920,1080)
  fill(g,ling(g,0,0,0,H,'#0709191a','#08061900','#040518ad'),0,0,W,H)
  wheel(g,A,555,453,1252,f,.19)
  flare(g,1509,267,419,376,'#ffb17b',.106)
  flare(g,1180,260,627,556,'#ffb450',.27)
 }else{
  const w=2033*b,h=w*a.height/a.width
  fill(g,'#081527',0,0,W,H)
  g.drawImage(a,W-w+47+v*54,0,w,h)
  fill(g,ling(g,0,290,0,h,'#140d1700','#0d15321f',[.83,'#061327cc'],'#081527'),0,290,W,h-290)
  wheel(g,A,527,1163,1320,f,.295)
  flare(g,568,1077,815,722,'#6952dc',.263)
  flare(g,45,318,480,560,'#ffdb75',.342)
 }
 shade(g,W,H,phone?.61:.52)
 dust(g,A,W,H,f,98,.92)
 leaves(g,A,f+22,W,H,10,.72)
 const cx=phone?540:585,cy=phone?1056:431
 const w=(phone?998:1048)*(.986+.035*v+.68*(1-p))
 apply(g,()=>{
  flare(g,cx,cy,w*.59,w*.32,'#ffce67',.376)
  g.translate(cx,cy);g.rotate(-.034*(1-p))
  // A layered drop shadow instead of blurring the lettering.
  g.drawImage(A.logo,-w*.5,-w*.25,w,w*.5)
 },easing(f/13))
 const y=cy+(phone?279:285),t=f-25
 apply(g,()=>{
  const w=phone?750:719
  brush(g,cx,y,w,99,-.006,ling(g,cx-w/2,0,cx+w/2,0,'#2d0a09','#8b2016','#1e0a0f'))
  // Thin reflective trim with a single pivot.
  for(let k of [-1,1]){
   let x=cx+k*(w/2-17)
   star(g,x,y,15,'#ffdd7b',1.79)
   line(g,ling(g,x,y,cx,y,'#ffe3a0','#f4ab46','#ffda9000'),x-k*21,y,cx-(-1)*k*231,y,2.7)
   star(g,x-k*95,y,5.9,'#fff2b8',1.56)
  }
  lettering(g,'没寄出的信',cx,y+22,phone?73:68,{font:'Ink',spacing:.341,col:'cream',edge:.023})
 },easing(t/22))
 if(!poster&&f>44&&f<120){
  const k=(f-44)/76
  trail(g,cx-w*.49+k*w,cy+111-219*k,w*.357,-.093,'#ffd164',sin(PI*k)**2*.85)
 }
 const v2=f-89
 if(poster===2)return
 if(poster){
  lettering(g,'先 导 预 告',cx,y+139,58,{font:'Ink',col:'gold',spacing:.085,edge:.089})
 }else{
  let yy=phone?1544:874
  apply(g,()=>{
   lettering(g,phone?'打开网页，去赴约':'打开网页，赴七年之约',cx,yy,phone?81:68,{font:'Ma',spacing:.08,style:.54,col:'cream',edge:.087,angle:-.023,f:v2,lag:2.94})
   ornament(g,cx,yy+49,511*easing(v2/38),'#ffda7a')
  },easing(v2/18))
 }
}


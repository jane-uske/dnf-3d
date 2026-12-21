import {clamp,min,max,smooth,TAU,cos,sin} from './math.js'
import {inkFrame,getFrame} from './folio.js'
import {forms} from './green-road.js'
const glow=['#ff9a4e','#ec68e6','#73ddff','#88ebff','#ff5e37','#b983ff','#ffdc77','#6effe7']
// The vignette is attached to the margin. The centre stays clear while
// players line up the first blow or read the second phase attack.
// Eye line, in each 353 px portrait crop.
const eye=[145,165,145,138,197,162,94,132]
const border=[[0,16],[102,10],[62,6],[336,0],[299,12],[364,8],[304,33],[330,27],[290,83],[336,68],[262,110],[294,110],[187,129],[0,138]]
const ribbon=[[0,107],[345,92],[326,101],[400,100],[343,121],[379,120],[298,149],[354,146],[296,161],[0,168]]
function path(g,points){
 g.beginPath()
 for(const p of points)g.lineTo(...p)
 g.closePath()
}
function wash(g,stops,x,y,X,Y){
 const fill=g.createLinearGradient(x,y,X,Y)
 for(let s of stops)fill.addColorStop(...s)
 return fill
}
function ink(g,words,x,y,font,fill,black='#190817',limit=354){
 g.font=font;g.lineJoin='round';g.textAlign='left';g.strokeStyle=black;g.lineWidth=4.9
 g.strokeText(words,x,y,limit)
 g.fillStyle=fill;g.fillText(words,x,y,limit)
}
export function challenge(h,d,atlas){
 const wood=h.c.run?.gate.art,id='mob'+wood
 const g=h.cx,tag=wood?'#'+forms[wood].col.toString(16).padStart(6,'0'):glow[d.id],u=d.t/d.life
 const slide=1-smooth(0,.086,u),out=smooth(.844,1,u)
 const tall=h.H>1390,atTop=h.H>1211
 const maxW=atTop?.38:.295
 const y=atTop?max(h.b.party?303:221,h.H*.15)+(tall?19:0):h.b.party?h.b.party.local?211:168:122
 const full=h.app.settings.portrait
 const scale=min(1.18,h.W*maxW/391,h.app.settings.touch?max(.668,(h.H-y-327)/207):2)
 const boss=h.c.run?.boss
 let alpha=1
 if(boss){
  const pos=h.project(boss.x,boss.y+boss.air+boss.data.scale*(d.id===1?1.04:1.85),boss.z)
  if(pos){
   const x=smooth(scale*338,scale*462,pos[0]),top=smooth(y-90,y+11,pos[1]),low=1-smooth(y+scale*202,y+scale*285,pos[1])
   alpha=1-.86*(1-x)*low*top
  }
 }
 g.save()
 g.globalAlpha=alpha*clamp(1-slide-out)
 g.translate(-416*(slide+out)*scale,y)
 g.scale(scale,scale)
 const grid=d.id===7?2:3,i=d.id===7?0:d.id
 const dx=atlas.width/grid,dy=atlas.height/grid
 if(full){
  const w=2.7
  g.fillStyle='#220f17'
  path(g,border);g.fill()
  g.strokeStyle='#0b0812';g.lineWidth=8;g.stroke()
  g.lineWidth=w;g.strokeStyle=tag;g.stroke()
  g.save();g.clip()
  g.fillStyle='#200e12';g.fillRect(-1,0,371,141)
  const custom=!h.c.run?.gran&&h.app.desk?.images.get('chief'+d.id)
  const mob=getFrame(id)
  if(wood&&mob&&!custom){
   const cat=wood==='kuro'||wood==='toxin',k=(cat?178:wood==='brute'||wood==='sauta'?228:216)/mob.h*(1.01+u*.093)
   g.fillStyle=wash(g,[[0,'#0b060a'],[.448,tag],[.96,'#160d1a']],0,0,338,103)
   g.fillRect(-1,0,370,149)
   for(let j=0;j<24;j++){
    const y=(j*91.29)%151
    g.fillStyle=j%3?'#11091b2c':'#fff6de43'
    g.beginPath();g.moveTo(0,y);g.lineTo(167+(j*64)%235,y-21);g.lineTo(0,y+1+j%7);g.fill()
   }
   inkFrame(g,id,0,154-mob.w*k*.51-9*u,(cat?-29:-4)-7*u,mob.w*k,mob.h*k)
  }else if(custom){
   const k=max(386/custom.width,161/custom.height),w=k*custom.width,h=k*custom.height
   g.drawImage(custom,182-.5*w-14*u,61-h*.35-4*d.phase-6*u,w,h)
  }else g.drawImage(atlas,(i%grid)*dx+4,Math.floor(i/grid)*dy+4,dx-8,dy-8,-8-14*u,60-eye[d.id]-4*d.phase-6*u,353,353)
  g.fillStyle=wash(g,[[0,'#140e25bb'],[.21,'#0d0b1900'],[.6,'#13091400'],[.91,'#160e1ce0'],[1,'#100c12']],0,0,350,0)
  g.fillRect(-1,0,372,141)
  g.fillStyle=wash(g,[[0,'#0d0e1874'],[.28,'#0d081100'],[.58,'#13090c00'],[1,'#1b0d1bfa']],0,0,0,126)
  g.fillRect(-1,0,372,141)
  const flash=470*smooth(0,.226,u)
  if(flash<470){
   g.globalCompositeOperation='lighter'
   g.fillStyle=wash(g,[[0,tag+'00'],[.65,tag+'47'],[1,'#fffde1e5']],flash-202,0,flash,30)
   g.beginPath();g.moveTo(flash,0);g.lineTo(flash-58,136);g.lineTo(-1,136);g.lineTo(-1,0);g.fill()
  }
  g.restore()
  g.save()
  g.fillStyle=tag;g.globalCompositeOperation='lighter'
  for(let i=0;i<12;i++){
   const a=i*2.3,r=3.6+3.84*cos(a),p=(u*2+i*.127)%1,x=238.53+34*sin(a)+p*132,y=76+42*cos(a)-40*p
   g.globalAlpha=alpha*(1-slide)*(1-out)*sin(p*TAU*.5)
   g.beginPath();g.moveTo(x-r,y+r);g.lineTo(x,y-1);g.lineTo(x+1,y+1);g.lineTo(x-r,y+r);g.fill()
  }
  g.restore()
 }else g.translate(0,-84)
 path(g,ribbon)
 g.fillStyle=wash(g,[[0,'#100913'],[.57,'#260f1cef'],[1,'#12080f30']],0,110,390,110);g.fill()
 g.strokeStyle='#160a17';g.lineWidth=3;g.stroke()
 g.save();g.rotate(-.043)
 const warm=wash(g,[[0,'#ffffdb'],[.38,'#ffeb9a'],[.52,tag],[1,'#ff502a']],0,116,0,153)
 ink(g,d.phase?'怒':'BOSS',16,148,d.phase?'bold 46px KaiTi,serif':'italic 40px Impact,sans-serif',warm,'#350c10')
 const x=d.phase?72:117
 ink(g,d.phase?'第二阶段':d.name,x,148,'bold 33px KaiTi,serif','#fff3ce','#1c0916',327-x)
 g.restore()
 g.fillStyle=wash(g,[[0,tag],[1,tag+'00']],0,0,374,0)
 path(g,[[0,164],[384,151],[0,167]]);g.fill()
 g.fillStyle=wash(g,[[0,'#100a15e6'],[.79,'#140b17c4'],[1,'#13091000']],0,0,397,0)
 g.fillRect(0,165,397,42)
 ink(g,d.sub,17,193,'bold 18px "Microsoft YaHei",sans-serif','#fff3c9','#150b15',357)
 g.restore()
}


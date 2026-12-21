import {dungeonCompass} from './dungeon-compass.js'
import {PI,TAU,max,abs,cos,sin,clamp,smooth,rng,noise,hash,tone,dist,hypot} from './math.js'
import {district,jettyZ} from './quay.js'
import {pending} from './places.js'
import {shore,gates,stones,npcs,trails,bridges,river,homeD,townD,shadow,snow,ash} from './valley.js'
import {notes,coffers} from './places.js'
const edge=176,extent=352
let base
export function mapBase(){
 if(base)return base
 const canvas=document.createElement('canvas'),size=canvas.width=canvas.height=896
 let g=canvas.getContext('2d')
 let im=g.createImageData(size,size),d=im.data
 const r=rng(691388)
 let s=size/extent
 for(let j=0;j<size;j++){
  const z=j/s-edge
  for(let i=0;i<size;i++){
   let x=i/s-edge,n=noise(x*.11,z*.11),e=noise(x*.032,z*.032),h=hash(i,j)
   let land=tone(0x768655,0xc4bd77,clamp(n*.38+e*.91))
   let k=snow(x,z),a=ash(x,z),b=shadow(x,z)
   if(k>.02)land=tone(land,0xbac7c3,k)
   if(a>.02)land=tone(land,0xc2704b,a)
   if(b>.02)land=tone(land,0x765770,b*.92)
   let limit=smooth(146,176,max(abs(x),abs(z))+8*e)
   if(limit>.01)land=tone(land,0x8e774e,limit)
   if(abs(z+18)<65&&x<shore(z)+1.171)land=tone(land,0x4a9eae,smooth(2.2,-1,x-shore(z)))
   let l=.86+.172*n+.097*h+.168*(noise((x+.92)*.21,z*.21)-noise(x*.21,(z+1.41)*.21))
   let at=(i+j*size)*4
   for(let u=0;u<3;u++)d[at+u]=255*land[u]*l
   d[at+3]=255
  }
 }
 g.putImageData(im,0,0)
 g.setTransform(s,0,0,s,edge*s,edge*s)
 for(let j=0;j<1454;j++){
  let x=r(-169,169),z=r(-167,167)
  if(abs(z+21)<62&&x<shore(z)+3.7)continue
  if(homeD(x,z)<14||townD(x,z)<23||district(x,z,2.2))continue
  if(max(abs(x),abs(z))>142||z< -47&&r()<.22){
   let w=r(3.6,9.3),h=w*r(.92,1.62)
   g.fillStyle='#352d2c62';g.beginPath();g.moveTo(x-w,z);g.lineTo(x,z-h);g.lineTo(x+w,z);g.lineTo(x+w*.35,z-.29*h);g.lineTo(x,z-.164*h);g.fill()
   g.fillStyle='#e8d9ac75';g.beginPath();g.moveTo(x-w,z);g.lineTo(x,z-h);g.lineTo(x+.133*w,z-h*.63);g.lineTo(x-w*.35,z-h*.47);g.fill()
  }else if(z>44||x< -42&&z>-26){
   let h=r(1.97,4.22)
   g.fillStyle='#364b3c86';g.beginPath();g.moveTo(x-h*.636,z);g.lineTo(x,z-h*1.97);g.lineTo(x+h*.691,z);g.closePath();g.fill()
   g.strokeStyle='#463c2b91';g.lineWidth=.411;g.beginPath();g.moveTo(x,z-1.441);g.lineTo(x,z+1.041);g.stroke()
  }
 }
 const line=(coords,col,w)=>{
  g.beginPath();g.moveTo(...coords[0])
  for(let v of coords.slice(1))g.lineTo(...v)
  g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.stroke()
 }
 const roads=[...trails,[[-82,18],[-107,26],[-148,26]]]
 for(let route of roads)line(route,'#745036a2',2.74)
 for(let route of roads)line(route,'#dfc187',1.78)
 g.fillStyle='#c9b487'
 g.fillRect(-155,14,40,24)
 g.strokeStyle='#79542c';g.lineWidth=.711
 g.strokeRect(-155,14,40,24)
 for(let z of jettyZ){
  const points=[[-154.4,z],[z===26?-166.5:-162.6,z]]
  line(points,'#58321d',3.772);line(points,'#d3945c',2.611)
 }
 line([[-148,15],[-148,37]],'#ffe0a7',2.3)
 line([[-115,26],[-154,26]],'#ffe0a7',3.6)
 for(let x of [-119.77,-127.2,-135]){
  for(let z of [18,34]){
   g.fillStyle='#695545';g.fillRect(x-3.6,z-2.87,7.2,5.76)
   g.fillStyle='#295d78';g.fillRect(x-3.2,z-2.42,6.4,4.84)
   g.fillStyle='#8ac2bc';g.fillRect(x-3.2,z-2.42,6.4,1.87)
  }
 }
 const water=Array.from({length:179},(_,i)=>[2*i-178,river(2*i-178)])
 let dock=[[-56.21,river(-56.21)-6.76],[-56.21,river(-56.21)+.982]]
 line(water,'#59482cd2',11.08);line(water,'#54889b',9.26);line(water,'#80b6bc',6.57)
 line(dock,'#55391e',4.56);line(dock,'#e7b47e',3.061)
 for(let x of bridges){
  let v=[[x,river(x)-6],[x,river(x)+6]]
  line(v,'#492916',6.181);line(v,'#d89e59',4.931)
 }
 for(let [x,z,size] of [[0,122,11],[40,16,18]]){
  g.beginPath();g.arc(x,z,size,0,TAU);g.fillStyle='#d5b37d';g.fill();g.strokeStyle='#6d5234';g.lineWidth=1.11;g.stroke()
  for(let j=0;j<22;j++){
   let a=r(0,TAU),u=r(0,size-3),X=x+sin(a)*u,Y=z+cos(a)*u
   g.fillStyle='#a46840';g.fillRect(X-1.75,Y-1.56,3.5,3.16)
   g.fillStyle='#6c382e';g.fillRect(X-1.75,Y-1.56,3.5,1.23)
  }
 }
 base=canvas
 return canvas
}
export function glyph(g,x,z,s,fill,stroke='#342529',shape=0){
 g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=1.46
 g.beginPath()
 if(!shape)g.arc(x,z,s,0,TAU)
 else if(shape===2){
  g.moveTo(x,z-s);g.lineTo(x+.718*s,z+s*.914);g.lineTo(x,z+s*.526);g.lineTo(x-.718*s,z+s*.914);g.closePath()
 }else if(shape===3)g.rect(x-s,z-s,s*2,s*2)
 else{g.moveTo(x,z-s);g.lineTo(x+s,z);g.lineTo(x,z+s);g.lineTo(x-s,z);g.closePath()}
 g.fill();g.stroke()
}
export function you(g,x,z,yaw){
 g.save();g.translate(x,z);g.rotate(-yaw)
 glyph(g,0,0,10.4,'#69f5ff','#151926',2)
 g.restore()
}
export function inset(g,c,lens){
 if(c.run)return dungeonCompass(g,c,lens)
 const a=c.a,p=c.p,q=lens.yaw,mid=81.5,scale=2.094
 g.clearRect(0,0,163,163)
 g.save();g.beginPath();g.arc(mid,mid,75.223,0,TAU);g.clip()
 g.translate(mid,mid);g.rotate(q)
 let X=o=>(o.x-a.x)*scale,Y=o=>(o.z-a.z)*scale
 {
  // Extend the painted border beyond the compass clip when standing at the map rim.
  g.fillStyle='#776348';g.fillRect(-126,-126,252,252)
  if(a.x< -133&&a.z<75&&a.z> -119){
   g.fillStyle='#49889b';g.fillRect((-232-a.x)*scale,(-83-a.z)*scale,59*scale,123*scale)
   g.strokeStyle='#9ececd';g.lineWidth=1.22
   for(let j=0;j<29;j++){
    let x=-181-j%4*4,z=j*4.28-82
    g.beginPath();g.arc((x-a.x)*scale,(z-a.z)*scale,2.67,.34,2.804);g.stroke()
   }
   glyph(g,(-206.5-a.x)*scale,(21-a.z)*scale,6.793,'#cda76f','#ffd679',1)
  }
  g.drawImage(mapBase(),-(edge+a.x)*scale,-(edge+a.z)*scale,extent*scale,extent*scale)
  g.fillStyle='#23111c47';g.fillRect(-127,-127,254,254)
  if(c.pin&&!c.battle&&(c.pin.tag!=='hunt'||dist(a,c.pin)>6)){
   g.save();g.strokeStyle='#ffdf76';g.lineWidth=1.85;g.setLineDash([3,4])
   g.beginPath();g.moveTo(0,0)
   for(let o of c.route){g.lineTo(X(o),Y(o));if(dist(a,o)>42)break}
   g.stroke();g.restore()
  }
  for(let o of npcs)if(pending(p,o)&&dist(o,a)<39)glyph(g,X(o),Y(o),3.08,'#8af26c')
  for(let o of gates)if(dist(o,a)<40)glyph(g,X(o),Y(o),6.18,'#eb5982','#300e11',1)
  for(let o of stones)if(dist(o,a)<40)glyph(g,X(o),Y(o),4.79,p.known.includes(o.i)?'#81e4ff':'#a0a7ac','#171120',1)
  for(let o of notes)if(!p.post.includes(o.i)&&dist(o,a)<27)glyph(g,X(o),Y(o),2.76,'#f7e8c6','#601f24',3)
  for(let o of coffers)if(!p.looted.includes(o.i)&&dist(o,a)<14)glyph(g,X(o),Y(o),2.493,'#fcc264','#3b1e12',3)
 }
 for(let u of c.b.units)if(!u.death&&dist(u,a)<33)glyph(g,X(u),Y(u),u.data.boss?4.93:2.291,u.elite?'#ff9b31':'#ff4c43','#531016')
 let pin=c.pin
 if(pin){
  let x=X(pin),z=Y(pin),d=hypot(x,z)
  if(d>65){x*=65/d;z*=65/d}
  glyph(g,x,z,6.083,'#ffdf3a','#501e02',1)
 }
 g.restore()
 you(g,mid,mid,PI+a.yaw-q)
}

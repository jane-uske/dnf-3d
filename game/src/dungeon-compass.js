// Show the whole floor without rotating its layout. A pale cone follows the
// camera and the small bright arrow always follows the player.
import {PI,TAU,sin,clamp,min,max} from './math.js'
import {inkFrame} from './folio.js'
const gems={B:'#cb2b17',t:'#bd7524',h:'#147567',e:'#753b62','@':'#447d87',d:'#823915'}
const signs={t:'?',h:'+',e:'!',d:'!',w:'Ⅱ'}
function skull(g,n){
 g.save()
 g.scale(n/10,n/10)
 g.fillStyle='#ffe4af'
 g.beginPath();g.ellipse(0,-1,7.4,6.4,0,0,TAU);g.fill()
 g.fillRect(-4,3,8,4.2)
 g.fillStyle='#74150c'
 for(const i of [-1,1]){
  g.beginPath();g.ellipse(3.2*i,-.65,2.4,1.74,-i*.46,0,TAU);g.fill()
  g.fillRect(1.4*i-.5,4,1,3.3)
 }
 g.restore()
}
export function dungeonCompass(g,c,lens){
 const r=c.run,{rooms,paths}=r.graph
 const t=r.time,bright=.5+.5*sin(7.22*t)
 let left=99,right=-99,top=99,bottom=-99
 for(const q of rooms){
  const [x,z]=q.grid
  left=min(x,left);right=max(x,right);top=min(z,top);bottom=max(z,bottom)
 }
 const cell=min(35,120/max(1,right-left),104/max(1,bottom-top))
 const size=min(cell*.368,12.2),factor=cell/31
 const x0=81.5-(right+left)*.5*cell+cell*r.graph.spawn.grid[0]
 const y0=71-(top+bottom)*.5*cell+cell*r.graph.spawn.grid[1]
 const X=o=>x0+o.x*factor,Z=o=>y0+o.z*factor
 g.clearRect(0,0,163,163);g.save()
 const next=r.active?null:r.target
 // The corridor to the main route brightens only once the gate is open.
 for(const {a,b} of paths){
  const pick=(a===r.current&&b===next)||(b===r.current&&a===next)
  g.strokeStyle=pick?'#f4cc71':a.done&&b.done?'#75a3a2':'#826449';g.lineWidth=pick?5.5:4.3
  g.beginPath();g.moveTo(X(a),Z(a));g.lineTo(X(b),Z(b));g.stroke()
 }
 for(const room of rooms){
  const here=room===r.current,boss=room.kind==='B',loot=room.kind==='t'&&!room.collected||room.kind==='h'&&!room.healed
  const n=boss?max(7.34,size):size
  g.save();g.translate(X(room),Z(room))
  g.fillStyle='#0f080a';g.fillRect(-n-1.6,-n-1.6,2*n+3.2,2*n+3.2)
  g.fillStyle=here?'#436e87':room.done&&!loot?'#435153':gems[room.kind]||'#513c37'
  g.fillRect(-n,-n,n+n,n+n)
  g.lineWidth=here||room===next?2.21:1.23
  g.strokeStyle=here?'#ffed8c':room===next?'#9ef9fa':boss?'#ffb748':room.done?'#75a8a9':'#c69d65'
  g.strokeRect(-n,-n,2*n,2*n)
  if(boss&&!here){if(r.gran==null||!inkFrame(g,'tinyBoss',0,-n,-n,n*2,n*2))skull(g,n)}
  else if(!here&&(!room.done||loot)&&signs[room.kind]){
   g.fillStyle='#fff4b1';g.font='bold '+(n*1.514)+'px Georgia,serif';g.textAlign='center'
   g.fillText(signs[room.kind],0,.517*n)
  }else if(!here&&room.done){
   g.strokeStyle='#aecfb6';g.lineWidth=1.67;g.beginPath();g.moveTo(-n*.49,0);g.lineTo(-n*.1,n*.337);g.lineTo(.54*n,-.42*n);g.stroke()
  }
  g.restore()
 }
 const x=clamp(X(c.a),9,154),y=clamp(Z(c.a),9,135)
 for(const u of c.b.units)if(!u.death&&u.hp>0&&!u.retired){
  g.beginPath();g.arc(X(u),Z(u),u.data.boss?4.8:u.elite?3.68:2.73,0,TAU)
  g.fillStyle=u.elite?'#ffd136':'#f33';g.fill()
  g.strokeStyle='#510c10';g.lineWidth=1;g.stroke()
 }
 g.translate(x,y)
 g.save();g.rotate(-lens.yaw)
 const glow=g.createRadialGradient(0,0,0,0,0,22)
 glow.addColorStop(0,'#b1ffffba');glow.addColorStop(1,'#7dffff00')
 g.fillStyle=glow;g.beginPath();g.moveTo(0,0);g.arc(0,0,22,-2.305,-.836);g.closePath();g.fill()
 g.restore()
 g.rotate(PI-c.a.yaw)
 g.beginPath();g.moveTo(0,-8.8);g.lineTo(-6,6.34);g.lineTo(0,4.33);g.lineTo(6,6.34);g.closePath()
 g.strokeStyle='#13111a';g.lineWidth=2.68;g.stroke()
 g.fillStyle=bright>.57?'#fffad8':'#61ffff';g.fill()
 g.restore()
}

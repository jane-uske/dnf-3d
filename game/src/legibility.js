import {min,max,abs,dist,clamp,smooth,round,V} from './math.js'

const remembered=new WeakMap()
function health(g,e,x,y,w,small){
 const u=e.u,f=clamp(u.hp/u.maxHp)
 const tall=small?2:5
 const l=round(x-w*.5)
 let old=remembered.get(u)
 if(!old||f>old.hp){old={hp:f,prior:f};remembered.set(u,old)}
 if(u.lastHit>=.507)old.prior=old.hp
 if(old.hp>f){old.prior=max(f,mixTrail(old,u.lastHit));old.hp=f}
 g.fillStyle='#0d0712';g.fillRect(l-2,y-(small?1:2),w+4,tall+(small?2:4))
 g.fillStyle='#591e24';g.fillRect(l,y,w,tall)
 if(f<old.prior&&u.lastHit<.507){
  g.fillStyle='#ffc771';g.fillRect(l,y,w*mixTrail(old,u.lastHit),tall)
 }
 g.fillStyle=u.frozen?'#67ddff':u.elite?'#ff731c':'#d72a1c';g.fillRect(l,y,w*f,tall)
 g.fillStyle=u.frozen?'#c8ffff':'#ffae72';g.fillRect(l,y,w*f,1)
 y+=tall+2
 if(u.elite||u.armor){
  g.fillStyle='#1a1024';g.fillRect(l-1,y-1,w+2,small?3:5)
  g.fillStyle='#fdcf52';g.fillRect(l,y,w*u.poise/u.maxPoise,small?1:3)
  y+=small?2:4
 }
 return y+1
}
function mixTrail(q,t){
 return q.prior+(q.hp-q.prior)*smooth(.126,.507,t)
}
function grouped(h){
 const {b,c}=h,a=b.a
 const crowd=[]
 for(let u of b.units){
  if(u.death||u.sparring||u.retired)continue
  const d=dist(a,u)
  if(d>17.5||!c.run&&d>2.83&&!u.aggro&&!c.w.sight(a,u))continue
  const low=['spider','hermit','wolf'].includes(u.data.form)
  const v=h.project(u.x,u.y+u.air+u.data.scale*(low?1.31:2.09)*(u.elite?1.1:1),u.z)
  if(!v)continue
  let [x,y]=v
  const lock=b.lock===u,target=b.target===u
  if(y<59||y>h.H-86||x<38||x>h.W-38||x>h.W-166&&y<222||x<215&&y<114)continue
  if(u.data.boss){
   if(lock)h.word('▼',x,y-11,'#ffeb67','bold 15px Arial',2)
   continue
  }
  const priority=lock?0:u.elite?1:target?2:3
  crowd.push({u,d,x,y,lock,priority,target})
 }
 crowd.sort((a,b)=>a.priority-b.priority||a.u.id-b.u.id)
 const groups=[]
 for(const e of crowd){
  const group=groups.find(g=>abs(g.x-e.x)<111&&abs(g.y-e.y)<59&&dist(e.u,g.root)<4.84)
  if(group)group.members.push(e)
  else groups.push({x:e.x,y:e.y,root:e.u,members:[e]})
 }
 return groups
}
// Project the neck bone after animation and the camera move. The protected
// area turns with the head and moves during a dash, throw, jump or knockdown.
const head=V()
export function headReserve(h,rig){
 if(!rig?.node.visible)return
 const camera=h.app.view.camera
 head.set(0,.123,.006).applyMatrix4(rig.mats[2]).applyMatrix4(rig.node.matrixWorld)
 const v=h.project(head.x,head.y,head.z)
 if(!v)return
 const z=-head.applyMatrix4(camera.matrixWorldInverse).z
 const k=rig.def.k
 const scale=h.H*.5*camera.projectionMatrix.elements[5]*rig.node.scale.y/max(.68,z)
 const lift=4+scale*[.196,.199,.238,.309,.176][k]
 const width=5+scale*[.156,.143,.255,.294,.155][k]
 return {x:v[0],w:width,y:v[1]-lift,b:v[1]+4+scale*.182,head:true}
}
export function enemyBands(h){
 const {b,p,c,cx:g}=h
 const groups=grouped(h)
 if(!groups.length)return
 for(const rig of [h.app.team.rig,b.party?.alive&&h.app.team.friend]){
  const space=rig&&headReserve(h,rig)
  if(space)h.nameTags.push(space)
 }
 for(let {members,x,y} of groups){
  const e=members[0],{lock,u,d}=e,n=members.length
  const active=(c.battle||b.combo>0)&&!c.match?.practice
  const title=lock||e.target||n>1||u.elite||!active||d>7.81
  const same=n<2||members.every(f=>f.u.data.id===u.data.id&&f.u.lv===u.lv)
  const label=(u.elite?'◆ ':'')+'Lv.'+u.lv+' '+u.data.name+(n<2?'':same?' ×'+n:' +'+(n-1))
  const lead=title?17:0,top=lead+(lock?14:0),extra=n<2?0:n<6?(n-1)*5:Math.ceil((n-1)/2)*5
  const w=u.elite||n>1?91:65
  const baseY=max(48+top,y-extra-(u.elite?4:0))
  const width=title?max(w*.5+2,label.length*5.31):w*.5+4
  const bottom=(u.elite||u.armor?14:10)+extra
  let line
  for(let offset of [0,22,41,60,82,109]){
   const candidate=baseY-offset
   if(candidate-top<35||candidate-top<78&&c.run?.boss&&!c.run.boss.death)continue
   if(h.roomForTag(x,candidate+bottom,width,bottom+top,false)){line=candidate;break}
  }
  if(line==null&&(lock||e.target)){
   for(const i of [-1,1,-2,2]){
    const candidate=clamp(x+i*(width+14),width+4,h.W-width-4)
    if(baseY-top<78&&c.run?.boss&&!c.run.boss.death)continue
    if(h.roomForTag(candidate,baseY+bottom,width,bottom+top,false)){line=baseY;x=candidate;break}
   }
  }
  if(line==null)continue
  if(lock)h.word('▼',x,line-top+9,'#ffeb67','bold 15px Arial',2)
  if(title)h.word(label,x,line-5,u.elite?'#ffdf77':u.lv>p.lv+2?'#ff856b':'#f8ddb7','bold 13px "Microsoft YaHei",sans-serif',3)
  let row=health(g,e,x,line,w,false)
  if(n>1){
   const split=n>=6
   for(let j=1;j<n;j++){
    const item=members[j]
    const at=split?x+((j%2)?-24:24):x
    const next=health(g,item,at,row,split?42:w,true)
    if(!split||j%2===0)row=next
   }
  }
 }
}


// A sequence of short hits on the same body may share a number when the
// screen is busy. Keep the damage origin separate in two-player combat.
export function addNumber(queue,data,unit,kind){
 const value=unit&&typeof data.msg==='number'&&kind!=='hurt'
 data.count=1
 if(value){
  data.member=unit
  if(queue.length>=10){
   for(let j=queue.length-1;j>=0;j--){
    const q=queue[j]
    if(q.member!==unit||q.t>.294||q.count>=6||typeof q.msg!=='number'||(q.kind==='ally')!==(kind==='ally'))continue
    q.msg+=data.msg;q.count++;q.t=min(.128,q.t*.655);q.pulse=.107
    q.z=q.z*.67+data.z*.33;q.y=q.y*.67+data.y*.33;q.x=q.x*.67+data.x*.33
    if(kind==='crit'||kind==='heavy'&&q.kind==='hit'){q.kind=kind;q.col=data.col}
    return
   }
  }
 }
 if(queue.length>57){
  // Let older status text fade first if several packs are hit at once.
  const status=queue.findIndex(q=>!q.member&&q.t>.193)
  queue.splice(max(0,status),1)
 }
 queue.push(data)
}
function intersects(items,x,y,w,h,pad){
 for(let n of items){
  if(abs(n.x-x)<n.w+w+pad&&n.b>y-h+1-pad&&n.y<y-1+pad)return true
 }
 return false
}
const lanes=[[0,0],[1,0],[-1,0],[0,-1],[1,-1],[0,1],[-1,-1],[1,1],[-1,1],[2,0],[2,-1],[2,1],[-2,0],[-2,-1],[0,-2],[1,-2],[2,-2],[3,0],[3,-1],[3,1],[3,-2],[-1,-2],[-2,-2],[-2,1],[-3,0],[-3,-1],[-3,1],[0,2],[2,2],[-1,2],[1,2],[-2,2],[4,0],[-4,0],[4,1],[-4,-1],[4,-1],[-4,1]]
export function comboAnchor(h){
 const small=h.app.settings.touch
 const shift=small&&h.H<825
 return [h.W-(shift?303:small?151:143),h.H*.47+(shift?5:32),small?.876:1]
}
export function protect(h){
 const places=h.nameTags.slice()
 for(let who of [h.b.a,h.b.party?.a]){
  if(!who)continue
  let v=h.project(who.x,who.y+who.air+1.635,who.z)
  if(v)places.push({x:v[0],y:v[1]-23,b:v[1]+31,w:24})
 }
 if(h.marks&&!h.marks.hidden)places.push({x:h.W-102,y:h.H-231,b:h.H-123,w:114})
 if(h.adversary&&!h.adversary.hidden)places.push({x:183,y:0,b:82,w:190})
 if(h.c.run?.boss)places.push({x:h.W*.5,y:0,b:78,w:259})
 if(h.c.match?.practice)places.push({x:h.W*.5,y:0,b:86,w:247})
 places.push({x:96,y:0,b:75,w:103},{x:h.W-91,y:0,b:286,w:103})
 if(h.b.combo>=2||h.popTimer){
  const [x,y,s]=comboAnchor(h)
  places.push({x:x-11,y:y-92*s,b:y+68*s,w:119*s})
 }
 if(h.app.settings.touch)places.push({x:h.W-132,y:h.H-331,b:h.H,w:132},{x:h.W-284,y:h.H-234,b:h.H-123,w:49},{x:130,y:h.H-302,b:h.H,w:130})
 return places
}
export function floatWord(h,places,q,x,y,K){
 const h0=K*.863+3,w=String(q.msg).length*K*(typeof q.msg==='string'&&!/^\+\d+/.test(q.msg)?.505:.264)+K*.129+3
 const align=(x,y)=>[clamp(x,w+4,h.W-w-4),clamp(y,h0+19,h.H-94)]
 let [cx,cy]=align(x+(q.ax||0),y+(q.ay||0))
 if(q.ax==null){
  const dir=q.dx<0?-1:1
  const stepX=clamp(w*1.88+4,33,72),stepY=clamp(h0+3,24,42)
  for(let [u,v] of lanes){
   const [tx,ty]=align(x+u*stepX*dir,y+v*stepY)
   if(intersects(places,tx,ty,w,h0,2))continue
   cx=tx;cy=ty;break
  }
  q.ax=cx-x;q.ay=cy-y;q.vx=0;q.vy=0
 }else{
  const dt=clamp(h.labelTime*60,0,2.52)
  let aimX=0,aimY=0,best=Infinity
  // Keep following the target. When crowded, find the nearest free edge
  // instead of switching abruptly to the next number column.
  if(intersects(places,cx,cy,w,h0,-1)){
   for(let i=0;i<4;i++){
    let tx=cx,ty=cy
    for(let j=0;j<5;j++){
     const item=places.find(e=>abs(e.x-tx)<e.w+w+1&&e.b>ty-h0&&e.y<ty)
     if(!item)break
     if(i===0)ty=item.y-4
     if(i===1)tx=item.x+w+item.w+4
     if(i===2)tx=item.x-w-item.w-4
     if(i===3)ty=item.b+h0+4
    }
    if(ty<h0+19||ty>h.H-94||tx<w+4||tx>h.W-w-4)continue
    const dx=tx-cx,dy=ty-cy
    const cost=(dx-q.vx*1.84)**2+(dy-q.vy*1.84)**2+((tx-x)**2+(ty-y)**2)*.021
    if(cost>=best||intersects(places,tx,ty,w,h0,-1))continue
    aimX=dx;aimY=dy;best=cost
   }
  }
  const f=1-.377**dt,s=min(.567,8.1/max(1,abs(aimX),abs(aimY)))
  q.vx+=(aimX*s-q.vx)*f
  q.vy+=(aimY*s-q.vy)*f
  q.ax+=q.vx*dt;q.ay+=q.vy*dt
  ;[cx,cy]=align(x+q.ax,y+q.ay)
 }
 if(q.t<q.life*.884)places.push({x:cx,w,y:cy-h0,b:cy+2})
 return [cx,cy]
}


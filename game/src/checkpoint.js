// Only save data, never live references to the renderer, scene graph, attacks or entities.
// Re-entry resets transient attacks and grants a short grace interval on both sides.
import {forms,greenRoad,granWins} from './green-road.js'
import {enemies} from './roster.js'
import {gates} from './valley.js'
import {chart,members} from './routes.js'
import {clamp,min,max} from './math.js'
const runStats=['fights','revives','damage','hurt','kills','hits','tech','peak','collected','time','turns']
const creatureStats=['x','z','yaw','hp','poise','breakTime','turn','phase','cd','frozen','phaseHold']
const playerStats=['x','z','yaw','healthCd','manaCd','dashCd']
const roomStats=['done','healed','collected']
const rewards=['first','story','record','grade','score','chosen','cards','prize']
const take=(o,keys)=>Object.fromEntries(keys.map(k=>[k,o[k]]))
const award=(q)=>take(q,rewards)
// Notes and barriers have a visible lifetime and feed into the next
// attack. Restore them without replaying a pending damage pulse.
function harmony(a){
 if(!a||!(a.notes||a.ward))return undefined
 return {notes:a.notes||0,noteTime:a.noteTime||0,ward:a.ward||0,wardTime:a.wardTime||0,wardMax:a.ward?a.wardMax:0}
}
function tune(a,h){
 if(!a||!h)return
 a.notes=h.notes;a.noteTime=h.noteTime
 a.ward=h.ward;a.wardTime=h.wardTime;a.wardMax=h.wardMax
}
export function snapshot(r){
 const {a,b}=r.c
 const rooms=r.graph.rooms.map(room=>roomStats.reduce((n,k,i)=>n|(room[k]?1<<i:0),0))
 const opened=[]
 r.w.boxes.forEach((box,i)=>{if(box.open)opened.push(i)})
 return {
  v:1,id:r.id,gran:r.gran,heirloom:r.heirloom,hard:r.hard,level:r.level,...take(r,runStats),uses:[...r.uses],rooms,opened,
  harmony:harmony(a),partnerHarmony:harmony(b.party?.a),
  hero:{...take(a,playerStats),gripCd:a.gripCd||0,cd:[...a.cd]},room:r.current.i,index:r.index||0,
  active:r.active,wait:r.wait,trapTime:r.trapTime,ending:max(r.ending,0),
  units:b.units.filter(u=>!u.death).map(u=>({kind:u.data.id,artCode:r.gran==null?undefined:u.data.artCode,elite:!!u.elite,charging:!!u.chargeNext,...take(u,creatureStats)})),
  result:r.over?award(r):null
 }
}
export function reinstate(r,s){
 const {a,b}=r.c,rooms=r.graph.rooms
 Object.assign(r,take(s,runStats))
 r.heirloom=Number.isSafeInteger(s.heirloom)?s.heirloom:undefined
 r.level=s.level;r.uses=new Set(s.uses)
 for(let room of rooms){
  roomStats.forEach((k,i)=>{room[k]=!!(s.rooms[room.i]&(1<<i))})
  if(room.kind==='h'&&room.done)room.spring={x:room.x,z:room.z,y:1.77,type:'spring',name:'泉水祭坛'}
 }
 for(let v of r.w.chests)if(v.room.collected)v.m.visible=false
 for(let i of s.opened){
  const box=r.w.boxes[i]
  if(box){box.open=true;box.model.visible=false}
 }
 let q=r.current=rooms[s.room]
 r.active=s.active;r.index=s.index;r.wait=max(.37,s.wait);r.trapTime=max(1.37,s.trapTime)
 r.ending=s.ending
 r.groups=members(r.id,q,r.hard,r.gran)
 r.w.locked=r.active?q:null
 b.warp(s.hero.x,s.hero.z,s.hero.yaw)
 Object.assign(a,take(s.hero,playerStats))
 a.cd=[...s.hero.cd];a.inv=1.4;a.gripCd=s.hero.gripCd||0
 tune(a,s.harmony);tune(b.party?.a,s.partnerHarmony)
 r.w.push(a)
 for(let data of s.units){
  const u=r.creature(data.kind,data.elite,data.x,data.z,data.yaw,max(.96,data.cd),data.artCode)
  Object.assign(u,take(data,creatureStats))
  u.cd=max(.96,u.cd);u.hp=clamp(u.hp,1,u.maxHp);u.poise=min(u.maxPoise,u.poise)
  r.w.push(u,u.radius)
  if(u.data.boss){
   r.boss=u;r.subPhase=u.phase>0;u.chargeNext=!!data.charging;u.armor=u.phaseHold>0
  }
 }
 if(s.result){
  r.over=true;Object.assign(r,award(s.result))
 }
}
function assert(b){
 if(!b)throw new Error('地下城记录不完整')
}
export function verifyJourney(s,p,number,item){
 assert(s&&s.v===1)
 number(s.id,0,gates.length-1,true);number(s.hard,0,s.gran==null?2:3,true);number(s.level,1,18,true)
 assert(s.id<6||p.job)
 if(s.gran!=null){assert(s.id===0);number(s.gran,0,7,true)}
 const graph=chart(s.id,s.gran),rooms=graph.rooms
 number(s.room,0,rooms.length-1,true);number(s.index,0,8,true)
 let q=rooms[s.room]
 for(let [i,k] of runStats.entries())number(s[k],0,1e10,i!==6&&k!=='time')
 assert(Array.isArray(s.uses)&&s.uses.length<=8)
 for(let m of s.uses)number(m,-2,5,true)
 assert(Array.isArray(s.rooms)&&s.rooms.length===rooms.length&&s.rooms[graph.spawn.i]===1)
 for(let [i,v] of s.rooms.entries()){
  number(v,0,7,true)
  if(v&2)assert(rooms[i].kind==='h'&&(v&1))
  if(v&4)assert(rooms[i].kind==='t'&&(v&1))
 }
 assert(Array.isArray(s.opened)&&s.opened.length<=1000)
 for(let k of s.opened)number(k,0,999,true)
 assert(typeof s.active==='boolean')
 number(s.wait,-1,10);number(s.trapTime,-1,30);number(s.ending,0,3)
 if(s.active)assert(!s.rooms[s.room]&&s.index<=members(s.id,q,s.hard,s.gran).length&&q.kind!=='@'&&q.kind!=='h')
 else assert(!!(s.rooms[s.room]&1))
 for(const [data,k] of [[s.harmony,p.k],[s.partnerHarmony,p.partner?.k]]){
  if(data==null)continue
  assert(k!=null&&typeof data==='object')
  number(data.notes,0,k===4?3:0,true);number(data.noteTime,0,14)
  number(data.wardMax,0,10000,true);number(data.ward,0,data.wardMax,true);number(data.wardTime,0,6)
  assert(!!data.ward===!!data.wardTime&&!!data.notes===!!data.noteTime)
 }
 const h=s.hero
 assert(h&&Array.isArray(h.cd)&&h.cd.length===6)
 number(h.x,-300,300);number(h.z,-300,300);number(h.yaw,-1e9,1e9)
 for(let k of [h.healthCd,h.manaCd,h.dashCd,h.gripCd??0,...h.cd])number(k,-1,60)
 assert(Array.isArray(s.units)&&s.units.length<=28&&(s.active||!s.units.length))
 for(let u of s.units){
  number(u.kind,0,enemies.length-1,true);number(u.x,-300,300);number(u.z,-300,300);number(u.hp,.001,1e8)
  number(u.phase,0,1,true);number(u.turn,0,1e8,true);number(u.yaw,-1e9,1e9)
  for(let k of ['poise','breakTime','cd','frozen','phaseHold'])number(u[k],-200,500)
  if(s.gran!=null){
   const m=forms[u.artCode]
   assert(m&&m.id===u.kind&&(!m.boss||u.artCode===greenRoad[s.gran].art))
  }else assert(u.artCode==null)
  assert(typeof u.elite==='boolean'&&(!enemies[u.kind].boss||q.kind==='B'&&u.kind===11+s.id))
 }
 if(s.ending)assert(s.active&&q.kind==='B'&&!s.units.length)
 if(s.result){
  const a=s.result
  assert(q.kind==='B'&&!s.active&&s.rooms[q.i]&&(s.gran==null?p.clears[s.id]:granWins(p,s.gran)))
  number(a.chosen,-1,3,true);number(a.score,1,1e6,true)
  assert(['D','C','B','A','S','SS','SSS'].includes(a.grade))
  for(let k of ['first','story','record'])assert(typeof a[k]==='boolean')
  for(let k of ['xp','gold','ore'])number(a.prize[k],0,1e6,true)
  assert(Array.isArray(a.cards)&&a.cards.length===4)
  a.cards.forEach((e,i)=>item(e,i===a.chosen))
 }else assert(!s.rooms[graph.boss.i])
}


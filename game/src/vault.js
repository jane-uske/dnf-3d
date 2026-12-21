import {validLog,greenPromotion} from './green-road.js'
import {checkBook} from './bestiary.js'
import {validDyes} from './textiles.js'
import {verifyJourney} from './checkpoint.js'
import {derive,unlock,keepsakes} from './book.js'
import {stones,gates} from './valley.js'
import {story,side,jobStage} from './story.js'
import {clamp,round} from './math.js'
import {validateParcels,attach} from './parcels.js'
import {validateSafe} from './safe.js'
export const slotCount=5
const slotIds=Array.from({length:slotCount},(_,i)=>i)
const label='guifeng.wake.02:'
const defaults={master:.7,music:.62,fx:.74,acoustic:true,alert:true,quality:2,follow:true,mouseLook:true,shake:.75,sense:1,showFPS:false,touch:false,side:false,echo:true,smallHit:false,assist:true,portrait:true,stageTalk:true,arcade:false,hand:true}
export const CLASSIC_SETTINGS={side:true,arcade:true,mouseLook:false,hand:true,portrait:true,echo:true}
export const FREE3D_SETTINGS={side:false,arcade:false,mouseLook:true,hand:true,portrait:true,echo:true}
const key=(i,extra='')=>label+'slot.'+i+extra
export function cleanName(s,limit=10){
 return String(s??'').replace(/[<>"&'\x00-\x1f\x7f]/g,'').trim().slice(0,limit)
}
function number(q,a,b,integer=false){
 if(!Number.isFinite(q)||q<a||q>b||integer&&!Number.isInteger(q))throw new Error('档案中的数字无效')
 return q
}
// A completed delivery touches two character records. The journal lets a
// browser closed after the first write recover the sender's enclosures.
const dispatchKey=label+'dispatch'
function reconcile(store){
 const raw=store.getItem(dispatchKey)
 if(!raw)return
 const t=JSON.parse(raw)
 if(![t.a,t.b].every(k=>slotIds.includes(k))||t.a===t.b)throw Error('邮件暂存损坏')
 if(store.getItem(key(t.a))===t.sent&&store.getItem(key(t.b))===t.before){
  check(JSON.parse(t.origin))
  store.setItem(key(t.a),t.origin)
 }
 store.removeItem(dispatchKey)
}
function check(p){
 if(p.schema!==2||!cleanName(p.name))throw new Error('这个文件不是归风战记的角色档案')
 p.name=cleanName(p.name)
 if(p.chapter!==undefined&&p.chapter!==2)throw Error('冒险章节版本不匹配')
 if(p.firstShower!==undefined)number(p.firstShower,0,1)
 if(p.lampCD!=null)number(p.lampCD,0,45)
 if(p.notched!=null&&(typeof p.notched!=='boolean'||p.notched&&!(p.after?.duels>0)))throw new Error('木剑刻痕记录有误')
 if(p.oldPromise!=null&&typeof p.oldPromise!=='boolean')throw new Error('纪念品记录有误')
 if(p.yard!=null){
  number(p.yard.marks,0,63,true);number(p.yard.peak,0,1e9,true)
  if(p.yard.flight!=null&&typeof p.yard.flight!=='boolean')throw new Error('练功坪记录损坏')
 }
 if(p.after!=null){
  if(p.main!==story.length)throw new Error('赴约记录与主线进度不符')
  for(const k of ['races','wins','bouts','duels','medals'])number(p.after[k],0,1e9,true)
  for(const k of ['fast','swift'])number(p.after[k],0,3600)
  if(p.after.wins>p.after.races||p.after.duels>p.after.bouts||p.after.medals>3)throw new Error('赴约记录无效')
 }
 if(p.sea!=null){
  const m=p.sea
  number(m.laps,0,1e8,true);number(m.manual,0,m.laps,true)
  number(m.sail,0,2,true);number(m.record,0,1e8)
  if(!Array.isArray(m.found)||m.found.length>5||new Set(m.found).size!==m.found.length)throw new Error('瓶中信记录无效')
  for(let i of m.found)number(i,0,4,true)
 }
 number(p.k,0,4,true);number(p.lv,1,18,true);number(p.job,0,2,true)
 number(p.main,0,story.length,true);number(p.x,-168,168);number(p.z,-168,168)
 if(p.streetYaw!=null)number(p.streetYaw,-1e9,1e9)
 number(p.yaw,-1e9,1e9);number(p.clock,0,24);number(p.home,0,stones.length-1,true)
 for(let k of ['gold','ore','hp','mp','exp','focus','kills','played','peak','deaths','sp','serial','revive'])number(p[k],0,1e11)
 for(let [arr,limit,len] of [[p.skill,5,8],[p.cons,1e7,5],[p.looted,22],[p.visited,11],[p.post,11],[p.known,stones.length-1]]){
  if(!Array.isArray(arr)||len&&arr.length!==len)throw new Error('档案不完整')
  arr.forEach(s=>number(s,0,limit,true))
 }
 if(!Array.isArray(p.equip)||p.equip.length!==5||!p.equip[0]||!Array.isArray(p.bag)||p.bag.length>10000)throw new Error('装备清单损坏')
 validLog(p,number)
 if((!!p.job!==(p.main>jobStage)&&!(p.job&&greenPromotion(p)))||p.job&&p.lv!==18)throw new Error('转职进度损坏')
 for(let i=0;i<6;i++){
  if(!!p.skill[i]!==!!(i===5?p.job:p.lv>=unlock[i]))throw new Error('技能进度不匹配')
 }
 for(let list of [p.known,p.post,p.looted,p.visited]){
  if(new Set(list).size!==list.length)throw new Error('探索记录重复')
 }
 if(!p.known.includes(0)||!p.known.includes(p.home))throw new Error('驿灯记录损坏')
 const ids=new Set()
 function verifyItem(item,repeat=false){
  if(!item||!cleanName(item.name)||!item.stats||Array.isArray(item.stats)||typeof item.stats!=='object')throw new Error('装备记录缺失')
  item.name=cleanName(item.name,32)
  number(item.id,1,p.serial,true);number(item.lv,1,18,true)
  number(item.slot,0,4,true);number(item.tier,0,4,true);number(item.plus,0,10,true)
  if(ids.has(item.id)!==repeat)throw new Error('装备编号不一致')
  ids.add(item.id)
  if(item.pin!=null)item.pin=!!item.pin
  if(item.relic!=null){
   number(item.relic,0,keepsakes.length-1,true)
   if(keepsakes[item.relic].slot!==item.slot||item.tier<2)throw new Error('遗物与装备部位不符')
  }
  for(let [k,v] of Object.entries(item.stats)){
   if(!['hp','mp','atk','def','haste','crit','speed'].includes(k))throw new Error('装备属性无效')
   number(v,0,5000,true)
  }
 }
 for(let [i,item] of p.equip.entries()){
  if(item===null)continue
  verifyItem(item)
  if(i!==item.slot||item.lv>p.lv)throw new Error('穿戴部位或等级无效')
 }
 for(let item of p.bag)verifyItem(item)
 validateSafe(p,verifyItem)
 validateParcels(p,verifyItem)
 if(p.lodge!=null){
  if(p.journey||!p.hp||typeof p.lodge!=='object')throw new Error('驿站位置错误')
  number(p.lodge.x,-8,8);number(p.lodge.z,-6,6)
  number(p.lodge.yaw,-1e9,1e9);number(p.lodge.look,-1e9,1e9)
 }
 for(let k of ['side','counts','clears','bests']){
  if(Object.prototype.toString.call(p[k])!=='[object Object]')throw new Error('档案记录缺失')
  for(let q in p[k]){
   if(!/^\d+$/.test(q))throw new Error('任务编号无效')
   number(+q,0,k==='side'?side.length-1:k==='counts'?story.length-1:gates.length-1,true)
   if(k==='side'){number(p[k][q].v,0,1000000);p[k][q].done=!!p[k][q].done}
   else if(k==='bests'){
    let a=p[k][q]
    if(!['D','C','B','A','S','SS','SSS'].includes(a.grade))throw new Error('地下城记录无效')
    number(a.time,0,10e6);number(a.score,0,10e8)
   }else number(p[k][q],0,1e7,true)
  }
 }
 checkBook(p)
 if(p.hard!==undefined)number(p.hard,0,1e6,true)
 if(p.tracked!=null)number(p.tracked,0,side.length-1,true)
 if(p.waiting!=null){
  if(!Array.isArray(p.waiting)||p.waiting.length>1024)throw new Error('战利品记录损坏')
  for(let o of p.waiting){
   number(o.x,-300,300);number(o.y,-100,300);number(o.z,-300,300)
   number(o.t,0,60);number(o.phase,0,7)
   if(o.item)verifyItem(o.item)
   if(o.ore!=null)number(o.ore,0,1e6,true)
   if(o.gold!=null)number(o.gold,0,1e6,true)
   if(o.pot!=null)number(o.pot,0,4,true)
  }
 }
 if(p.mail!=null){
  const m=p.mail
  if(!m||Array.isArray(m)||typeof m!=='object'||typeof m.body!=='string'||!m.body.trim()||m.body.length>96||m.body.split('\n').length>7||typeof m.to!=='string'||!m.to.trim()||m.to.length>12)throw new Error('寄信记录损坏')
  number(m.lv,1,p.lv,true)
 }
 if(p.partner!=null){
  const g=p.partner
  if(!g||Array.isArray(g)||typeof g!=='object'||!cleanName(g.name)||typeof g.local!=='boolean')throw new Error('同行记录不完整')
  g.name=cleanName(g.name)
  number(g.k,0,4,true);number(g.job,1,2,true)
  number(g.life,0,1);number(g.mana,0,1);number(g.drive,0,100);number(g.bottle,0,21);number(g.rest,0,18)
  if(!Array.isArray(g.cd)||g.cd.length!==6||!Array.isArray(g.weave)||g.weave.length!==3)throw new Error('同行记录损坏')
  g.cd.forEach(t=>number(t,0,30));number(g.gripCd??0,0,30)
  g.weave.forEach((v,i)=>number(v,0,i===2?5:7,true))
 }
 if(p.weave!=null&&!validDyes(p))throw new Error('衣装记录损坏')
 if(p.journey!=null)verifyJourney(p.journey,p,number,verifyItem)
 if(!Array.isArray(p.choices))p.choices=[]
 p.choices=p.choices.map(s=>Number.isInteger(s)?s:0)
 p.reunion=p.reunion===true
 p.cenRoad=p.main===jobStage&&p.cenRoad===1?1:p.main===story.length&&p.cenRoad===2?2:0
 p.savedAt=Number(p.savedAt)||0
 derive(p)
 return p
}
export function fresh(p){return check(JSON.parse(JSON.stringify(p)))}
export class Vault{
 constructor(store){
  this.memory=new Map();this.conflicts=new Set()
  try{
   this.store=store||localStorage;this.store.setItem(label+'check','1');this.store.removeItem(label+'check')
   reconcile(this.store)
  }catch{this.error=true}
  const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
  const classic=!!globalThis.localLibrary?.leaves&&!touch
  this.settings={...defaults,...(classic?CLASSIC_SETTINGS:{}),touch,quality:touch?1:defaults.quality}
  try{
   let x=JSON.parse(this.get(label+'options'))
   if(x&&typeof x==='object'){
    for(let key in defaults)if(typeof x[key]===typeof defaults[key])this.settings[key]=x[key]
    // v1 enabled the street camera without asking. Only v2 records an explicit choice.
    if(x.lensVersion!==2)this.settings.side=classic
   }
  }catch{/* Invalid options use the defaults. */}
  const s=this.settings
  for(let key of ['master','music','fx','shake'])s[key]=clamp(s[key])
  s.quality=round(clamp(s.quality,0,3));s.sense=clamp(s.sense,.2,2)
 }
 set(k,v){
  this.memory.set(k,v)
  if(!this.error)try{this.store.setItem(k,v);return true}catch{this.error=true}
  return false
 }
 get(k){
  if(this.memory.has(k))return this.memory.get(k)
  let raw
  try{raw=this.store.getItem(k)}catch{raw=null}
  this.memory.set(k,raw)
  return raw
 }
 // Use the exact serialized value as an optimistic version check. A tab with a
 // stale character can still play, export or save its branch to an empty slot.
 changed(slot){
  const k=key(slot)
  if(!this.memory.has(k)||this.error)return false
  try{return this.store.getItem(k)!==this.memory.get(k)}catch{this.error=true;return false}
 }
 temporary(slot){return this.error||this.conflicts.has(slot)}
 refresh(slot){
  this.memory.delete(key(slot));this.memory.delete(key(slot,'.backup'))
  this.conflicts.delete(slot)
 }
 get warning(){
  if(this.error)return '本地存档不可用，请导出档案'
  if(this.conflicts.size)return '有角色仅保存在本窗口，请导出档案'
  return ''
 }
 external(k,active){
  let update=false
  for(let i=0;i<slotCount;i++){
   if(k!==null&&k!==key(i)||this.conflicts.has(i))continue
   if(i===active){
    if(this.changed(i))this.conflicts.add(i)
   }else{this.refresh(i);update=true}
  }
  return update
 }
 free(){
  if(this.error)return -1
  for(let i=0;i<slotCount;i++){
   if(this.conflicts.has(i)||this.changed(i))continue
   if(['null',null].includes(this.get(key(i)))&&['null',null].includes(this.get(key(i,'.backup'))))return i
  }
  return -1
 }
 branch(slot){
  if(!this.conflicts.has(slot))return -1
  const copy=this.read(slot),target=this.free()
  if(!copy||target<0||!this.save(target,copy))return -1
  this.refresh(slot)
  return target
 }
 options(){this.set(label+'options',JSON.stringify({...this.settings,lensVersion:2}))}
 list(){return slotIds.map(i=>this.read(i))}
 read(slot){
  for(let suffix of ['','.backup']){
   let data=this.get(key(slot,suffix))
   if(!data)continue
   try{return check(JSON.parse(data))}catch{/* Read the previous save if present. */}
  }
  return null
 }
 save(slot,p){
  if(!p||!Number.isInteger(slot)||slot<0||slot>=slotCount)return false
  const k=key(slot),prev=this.get(k)
  p.savedAt=Date.now()
  if(this.changed(slot))this.conflicts.add(slot)
  if(this.conflicts.has(slot)){
   this.memory.set(k,JSON.stringify(p))
   return false
  }
  if(prev&&prev!=='null'){
   try{check(JSON.parse(prev));this.set(k+'.backup',prev)}catch{/* Do not overwrite the backup with a damaged record. */}
  }
  return this.set(k,JSON.stringify(p))
 }
 remove(i){
  if(this.temporary(i)||this.changed(i)){this.refresh(i);return false}
  this.set(key(i),'null');this.set(key(i,'.backup'),'null')
 }
 stamp(slot){return this.get(key(slot))}
 dispatch(a,b,p,expected,data){
  if(a===b||![a,b].every(i=>slotIds.includes(i)))return '先选择收件人'
  if([a,b].some(i=>this.temporary(i)||this.changed(i))||!expected||expected!==this.stamp(b))return '存档已变化，请关掉其他游戏窗口后重新选人'
  const origin=this.stamp(a),before=this.stamp(b)
  if(origin!==JSON.stringify(p))return '请先保存角色，再来寄信'
  let first,second
  try{
   first=check(JSON.parse(origin));second=check(JSON.parse(before))
   const error=attach(first,second,data)
   if(error)return error
   check(first);check(second)
  }catch{return '收发双方的存档都要完整，才能寄信'}
  // Leave all fields other than the enclosures byte-equivalent to the
  // active character. check() may have filled in defaults for old files.
  const sent=JSON.stringify({...p,gold:first.gold,bag:data.id?p.bag.filter(t=>t.id!==data.id):p.bag})
  const received=JSON.stringify(second),store=this.store
  const journal=JSON.stringify({a,b,origin,before,sent})
  let stage=false
  try{
   if(store.getItem(dispatchKey))return '另有一封信在途中，稍后再试'
   store.setItem(dispatchKey,journal)
   stage=true
   if(this.changed(a)||this.changed(b)||store.getItem(dispatchKey)!==journal)throw Error()
   store.setItem(key(a),sent)
   store.setItem(key(b),received)
  }catch{
   try{if(stage&&store.getItem(dispatchKey)===journal)reconcile(store)}catch{this.error=true}
   return '寄信未成功，检查浏览器的可用空间和其他窗口'
  }
  this.memory.set(key(a),sent)
  this.memory.set(key(b),received)
  p.gold=first.gold
  if(data.id)p.bag.splice(p.bag.findIndex(q=>q.id===data.id),1)
  try{
   store.removeItem(dispatchKey)
   for(const [i,current] of [[a,sent],[b,received]]){
    store.setItem(key(i,'.backup'),current);this.memory.set(key(i,'.backup'),current)
   }
  }catch{/* Both new records are committed. Retry backup on the next save. */}
 }
 export(p){
  const file=new Blob([JSON.stringify({format:'WINDWARD',file:p},null,1)],{type:'application/json'})
  const u=URL.createObjectURL(file),a=document.createElement('a')
  a.href=u;a.download='归风战记_'+cleanName(p.name)+'_Lv'+p.lv+'.json'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(u),2100)
 }
 async import(file){
  if(file.size>4100000)throw new Error('档案文件过大')
  let v=JSON.parse(await file.text())
  if(v?.format!=='WINDWARD')throw new Error('请选择归风战记导出的 JSON 档案')
  return check(v.file)
 }
}

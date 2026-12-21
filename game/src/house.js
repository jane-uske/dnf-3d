import {act,tile,gearIcon,frame,esc,atlas,cash,npcFace,icon,label,face,statistics,inscription,$} from './widgets.js'
import {adjective} from './campaign.js'
import {slotNames,jobName,power,gear} from './book.js'
import {lockers,capacity,transfer,expand,prices,depths} from './safe.js'
import {arrivals,pickup,remaining} from './parcels.js'
import {clamp} from './math.js'
import {npcBy} from './places.js'

const off=b=>b?'disabled':''
const row=(body,cls='spread')=>'<div class="'+cls+'">'+body+'</div>'
const muted=s=>'<span class="small dim">'+s+'</span>'
const mark=s=>'<span class="gold">'+s+'</span>'
const loot=(id,n=24)=>atlas('loot',id,n)
const one=(icon,t,actName,cls='')=>act(actName,icon+'<span>'+t+'</span>',cls)
const count=p=>remaining(p)?' <b>('+remaining(p)+')</b>':''
export function lodgePage(w){
 const {p,c}=w,inn=c.lodge
 const story=inn.waiting
 const trophies=Object.values(p.clears).filter(n=>n>0).length
 let phrase=story?(p.main===0?'门口有人留了你的信，快来看看。':'你从林场回来了？没受伤吧？'):
  trophies&&!p.innStyle&&c.day?'你上回带回来的小像，我摆在两边啦。走近了瞧瞧，它还会朝你转身呢。':
  p.job?'记得下次把岑也带来。你们坐惯的那张桌子，我一直给你们留着。':
  p.main===1&&p.chapter===2?'顺着地毯下楼，循着铁锤声走，赤头巾的那位就是铁卢。':
  p.main===1?'沿着地毯下楼，出门往北走。桑塔在村口，穿着旧斗篷的那位就是。':
  c.day?'想跑远路就把行囊清一清。放进左边的金库，再晚回来也找得着。':'这么晚了还要出去？我给你留盏灯。'
 let buttons=[
  one(icon(6,29),lockers[p.safeLv],'window:strongbox'),
  one(loot(14,29),'飞鸟邮箱'+count(p),'window:inbox',remaining(p)?'blue':''),
  one(loot(4,29),'旅人衣柜','atelier'),
  one(icon(13,29),'睡到'+(c.day?'夜里':'天亮')+'　20金','rest'),
  one(icon(7,29),'换到'+(['炉边小屋','栖铃树屋','晴空阁'][p.innStyle||0]),'room:decor'),
  one(icon(8,29),'拍照留念','photograph')
 ]
 return frame('榆铃旅馆　·　'+c.sector,
  row(npcFace(0,91)+row('<b>'+npcBy.lia.name+'</b><p>'+esc(phrase)+'</p>','inn-speech'),'flex inn-host')+
  row(buttons.join(''),'inn-list')+row(cash(p)+row((story?act('room:story',p.main===0?'收下那封信':'交出钟齿','hot'):'')+act('room:leave','出门去榆铃村',story?'blue':'hot'),'flex'),'spread inn-actions'),'inn-frame')
}
const pageSlots=40
function lockerStrip(p,d,bag){
 const tab=bag?'bag':'safe',list=p[tab],field=tab+'Page',max=bag?list.length:capacity(p)
 const n=Math.max(1,Math.ceil(max/pageSlots))
 const i=d[field]=clamp(d[field]||0,0,n-1)
 const item=list.slice(i*pageSlots,(i+1)*pageSlots)
 let empty=Math.max(0,Math.min(max-i*pageSlots,pageSlots)-item.length)
 if(bag)empty=pageSlots-item.length
 const title=bag?'随身背包':lockers[p.safeLv]
 const bar=row(row((bag?icon(0,29):icon(6,29))+'<b>'+title+'</b>'+muted('　'+list.length+(bag?' 件':' / '+max)),'flex')+
  row(tile('leaf:'+tab+':'+((i+n-1)%n),'◂','turn-sheet',off(n===1))+muted((i+1)+' / '+n)+tile('leaf:'+tab+':'+((i+1)%n),'▸','turn-sheet',off(n===1)),'flex page-turn'),'spread vault-head')
 const buttons=item.map(q=>tile('stow:'+q.id,gearIcon(q,p.k,42)+(power(q)>power(p.equip[q.slot])?'<u>▲</u>':''),'grid-item '+(q.id===d.id?'chosen':''),'data-piece="'+q.id+'" data-tip="gear:'+q.id+'" aria-label="'+esc(adjective(q))+'"')).join('')
 const spaces='<i class="empty-slot"></i>'.repeat(empty)+'<i class="empty-slot closed-cell"></i>'.repeat(pageSlots-empty-item.length)
 return '<div class="locker-side" data-drawer="'+tab+'">'+bar+row(buttons+spaces,'bag-grid')+'</div>'
}
function selection(p,d){
 const target=p.bag.find(t=>t.id===d.id)||p.safe.find(t=>t.id===d.id)||p.bag[(d.bagPage||0)*pageSlots]||p.safe[(d.safePage||0)*pageSlots]
 d.id=target?.id
 return target
}
export function strongboxPage(w){
 const {d,p,app}=w,lv=p.safeLv,t=selection(p,d),bag=p.bag.includes(t),next=prices[lv]
 const foot=next?row((d.more?mark('升至'+lockers[lv]+'　'+depths[lv+1]+' 格　花费 '+next+' 金 '):muted('下一阶　'+depths[lv+1]+' 格　'+next+' 金'))+
  act('raise',d.more?'确认扩充':'扩充金库',d.more?'mini hot':'mini blue')+(d.more?act('resize','取消','mini'):''),'flex'):mark('金库已满级')
 let hint=app.settings.touch?'轻点装备选择，拖到另一边或连点两次即可移动。':'拖动或双击装备移动　　方向键选择　　Enter 存取'
 let preview=t?row(gearIcon(t,p.k,52)+row(row(label(t)+muted('　Lv.'+t.lv+' '+slotNames[t.slot]+(t.pin?'　◆ 已锁定':'')),'flex')+
  row(statistics(t),'flex vault-bonus')+(t.relic!=null?inscription(t):''),'grow vault-stats')+
  act('move',bag?'◂　存入金库':'取回背包　▸','hot'),'flex vault-item'):
  row(icon(7,46)+'<div>金库里只保管装备。<p class="small dim">取下身上的装备，或从飞鸟邮箱收取包裹后再来。</p></div>'+act('panel:inbox','去收信'+count(p),'blue'),'flex vault-item')
 return frame('个人金库',row(muted(hint)+cash(p))+
  row(lockerStrip(p,d,false)+'<span class="lock-seam">◆</span>'+lockerStrip(p,d,true),'mid locker-wide')+
  preview+row(foot+row(act('window:bag','查看装备')+act('close','收好','blue'),'flex'),'spread inn-actions'),'locker-frame')
}
function moveItem(w,id){
 const {p,c,d,app}=w
 const inward=p.bag.some(e=>e.id===id)
 const src=inward?p.bag:p.safe
 const idx=src.findIndex(e=>e.id===id)
 const error=transfer(p,inward,id)
 if(error){app.notify(error);return}
 const slot=inward?'safePage':'bagPage'
 d[slot]=0
 d.id=(src[idx]||src[idx-1])?.id||id
 d.more=false;d.lastPick=null
 app.hideTip();c.sound('equip');c.save();app.redraw()
}
function select(w,id,ev){
 // Compare input timestamps, even if the first pick compiled a shader.
 // Reuse the selected button so the OS double click survives a slow frame.
 const d=w.d,now=ev?.timeStamp??performance.now()
 const twice=ev?.detail===2||now-d.lastPickAt<411
 if(d.lastPick===id&&d.id===id&&twice){moveItem(w,id);return}
 d.lastPick=id;d.lastPickAt=now
 if(d.id===id)return
 d.id=id;w.app.redraw()
}
function chooseGear(w,key){
 const {p,d}=w,item=selection(p,d)
 if(!item)return
 let side=p.bag.includes(item)?'bag':'safe'
 let at=p[side].indexOf(item)
 if(key==='Tab'){
  const other=side==='safe'?'bag':'safe'
  if(!p[other].length)return
  side=other;at=(d[side+'Page']||0)*pageSlots
 }else at+=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8})[key]
 at=clamp(at,0,p[side].length-1)
 d[side+'Page']=Math.floor(at/pageSlots)
 d.id=p[side][at]?.id
 w.app.audio.ui('select');w.app.redraw()
}
export function bindLocker(w){
 const a=w.app
 for(const btn of a.box.querySelectorAll('[data-piece]')){
  btn.onpointerdown=ev=>{
   if(ev.button||a.lockDrag)return
   let x=ev.clientX,y=ev.clientY,ghost,into
   const pid=ev.pointerId,src=btn.closest('[data-drawer]'),id=+btn.dataset.piece
   btn.setPointerCapture(pid)
   const stop=()=>{
    if(into)into.classList.remove('drop-here')
    if(ghost)ghost.remove()
    src.classList.remove('held')
    btn.onpointermove=btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=null
    a.lockDrag=null
   }
   a.lockDrag=stop
   btn.onpointercancel=btn.onlostpointercapture=stop
   btn.onpointermove=e=>{
    if(e.pointerId!==pid)return
    if(!ghost&&Math.hypot(e.clientX-x,e.clientY-y)<6)return
    if(!ghost){
     ghost=btn.firstElementChild.cloneNode(true)
     ghost.classList.add('floating-kit')
     document.body.append(ghost)
     src.classList.add('held')
    }
    ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
    into?.classList.remove('drop-here')
    const next=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drawer]')
    into=next!==src?next:null
    into?.classList.add('drop-here')
   }
   btn.onpointerup=e=>{
    if(e.pointerId!==pid)return
    stop()
    if(!ghost)return
    btn.onclick=e=>{e.stopPropagation();e.preventDefault();btn.onclick=null}
    if(a.modal==='strongbox'&&into)moveItem(w,id)
    else setTimeout(()=>{btn.onclick=null},0)
   }
  }
 }
}

function inboxLine(m,on){
 return tile('letter:'+m.key,loot(m.taken?10:14,33)+row('<b>'+esc(m.subject)+'</b><small>'+esc(m.from)+'</small>','grow')+
  '<em>'+(m.taken?'已收':m.gold||m.item||m.gift||m.ore||m.ticket?'附件':'新信')+'</em>','row-envelope '+(on?'active ':'')+(m.taken?'read-it':''),'aria-label="'+esc(m.subject+'　'+m.from)+'"')
}
const goldCount=m=>[m.gold?row(loot(15,29)+m.gold+' 金币','flex'):'',m.ore?row(loot(11,29)+'初辉矿石 ×'+m.ore,'flex'):''].join('')
function giftDescription(p,m){
 if(m.ticket)return row(loot(10,36)+mark(m.taken?'驿灯已点亮':'潮灯港驿票'),'flex')
 if(m.taken)return muted('已收下')
 const item=m.item||(m.gift?gear({serial:p.serial,k:p.k},...m.gift):null)
 if(item)return row(gearIcon(item,p.k,43)+row(label(item)+row(muted('Lv.'+item.lv+'　'+slotNames[item.slot]+'　评分 '+power(item)),'flex'),'grow')+goldCount(m),'flex gift-icons')
 return goldCount(m)||muted('这封信没有附件。')
}
export function inboxPage(w){
 const {p,d}=w,letters=arrivals(p)
 const m=letters.find(v=>v.key===d.letter)||letters[0]
 d.letter=m.key
 const rows=letters.map(v=>inboxLine(v,m===v)).join('')
 const page='<article class="mail-paper"><h2>'+esc(m.subject)+'</h2><section><p>'+esc(p.name)+'，</p><p>'+esc(m.body||'一点心意，收好。')+'</p><p>—— '+esc(m.from)+'</p></section></article>'
 const cap=row(row(mark('待收 '+remaining(p)+' 封')+muted('同伴来信 '+(p.parcels?.length||0)+' / 60'),'flex')+cash(p))
 const action=m.ticket?m.taken?act('ferryTicket','前往潮灯港','blue'):act('collect','收下驿票','hot'):m.taken?m.local?act('shred',d.shred?'确认移除':'移除来信',d.shred?'red':''):'':act('collect',m.gift||m.item||m.gold||m.ore?'收下附件':'收信','hot')
 return frame('飞鸟邮箱',cap+row('<div class="mail-rows" data-scroll="gifts">'+rows+'</div>'+row(page+row(giftDescription(p,m)+action,'spread post-take'),'grow'),'flex post-body')+
  row(act('window:mail',p.mail?p.job?'看自己的回信':'我的纪念信':'给自己写封信')+row(act('window:parcel','寄给本机角色','blue')+act('window:strongbox','打开金库')+act('close','关闭'),'flex'),'spread inn-actions'),'mailroom-frame')
}
function addressee(w,choose){
 const {app,d}=w
 d.postList??=app.vault.list().map((person,i)=>person&&i!==app.slot?{person,i,version:app.vault.stamp(i)}:null).filter(Boolean)
 return d.postList.find(o=>o.i===choose)||d.postList[0]
}
function fieldValues(d){
 const field=$('#parcel-body')
 if(!field)return
 d.body=field.value
 d.amount=$('#parcel-gold').value
}
export function parcelPage(w){
 const {p,d}=w,who=addressee(w,d.to)
 if(!who)return frame('本机寄信',row(loot(14,72)+row('<h2>先给同行的人留个位置</h2><p>同一浏览器的其他角色可以收到你的信、金币和备用装备。去角色选择里再建一位冒险家，就能写信给对方了。</p>','grow'),'flex inn-host')+row(act('close','回信箱','hot'),'mid'),'inn-frame')
 d.to=who.i
 const list=d.postList.map(q=>tile('recipient:'+q.i,face(q.person.k,43)+row('<b>'+esc(q.person.name)+'</b><p>'+muted('Lv.'+q.person.lv+' '+jobName(q.person))+'</p>','grow'),'recipient'+(q===who?' chosen':''))).join('')
 const stock=p.bag.filter(q=>!q.pin&&(q.slot||who.person.k===p.k))
 const n=Math.max(1,Math.ceil(stock.length/16))
 const i=d.page=clamp(d.page||0,0,n-1)
 const item=stock.find(q=>q.id===d.part)
 const contents=stock.slice(i*16,i*16+16).map(t=>tile('attach:'+t.id,gearIcon(t,p.k,42),'grid-item '+(t===item?'chosen':''),'data-tip="gear:'+t.id+'" aria-label="'+esc(adjective(t))+'"')).join('')
 const control=row(muted('可寄装备　'+stock.length+' 件')+row(tile('stockPage:'+((i+n-1)%n),'◂','turn-sheet',off(n===1))+muted((i+1)+' / '+n)+tile('stockPage:'+((i+1)%n),'▸','turn-sheet',off(n===1)),'flex'),'spread vault-head')
 const right=control+row(contents+'<i class="empty-slot"></i>'.repeat(16-Math.min(16,Math.max(0,stock.length-16*i))),'bag-grid')+
 row(item?gearIcon(item,p.k,42)+row(label(item)+row(muted('Lv.'+item.lv+'　'+slotNames[item.slot]),'flex'),'grow')+act('attach:0','取下','mini'):'选一件背包装备，随信送给对方。','flex parcel-part')
 const compose='<label for="parcel-body">给　<b>'+esc(who.person.name)+'</b></label><textarea id="parcel-body" maxlength="96" placeholder="下次一起下地下城吧。">'+esc(d.body||'')+'</textarea>'+
  row(loot(15,27)+'<label for="parcel-gold">附加金币</label> <input id="parcel-gold" type="number" step="1" min="0" max="99999" placeholder="0" value="'+esc(d.amount||'')+'">','flex')
 let confirm=d.confirm?'确认将信和附件送给「'+esc(who.person.name)+'」？':d.discard?'信还没寄出去，确定放弃？':'同一浏览器内传递。武器只能寄给同职业，锁定装备请先解锁。'
 return frame('寄给本机角色',row(mark('选择收件人')+cash(p))+row(list,'flex recipients')+
  row(row(compose,'parcel-write')+row(right,'locker-side'),'flex parcel-fields')+
  row(muted(confirm)+row((d.discard?act('keep','继续写','blue')+act('toss','放弃修改','red'):act('close',d.confirm?'取消寄信':'返回')+act('send',d.confirm?'确定寄出':'寄出信件','hot')),'flex'),'spread inn-actions'),'parcel-frame')
}
export function leavingParcel(w){
 const d=w.d
 fieldValues(d)
 if(d.confirm||d.discard){d.confirm=d.discard=false;w.app.redraw();return true}
 if(!d.abandon&&(d.part||+d.amount||d.body?.trim())){d.discard=true;w.app.redraw();return true}
 return false
}
function writeAction(w,op,s){
 const {d,p,app,c}=w
 fieldValues(d);d.discard=false
 if(op==='send'){
  if(!d.confirm){
   if(!d.part&&!+d.amount&&!d.body?.trim())return app.notify('请先写信或添加附件。')
   d.confirm=true;return app.redraw()
  }
  const to=addressee(w,d.to)
  c.save()
  const error=app.vault.dispatch(app.slot,d.to,p,to.version,{id:d.part,gold:+d.amount,body:d.body})
  d.confirm=false
  if(error){app.notify(error);return app.redraw()}
  d.abandon=true;c.sound('accept');w.back();app.notify('已经送到「'+to.person.name+'」的飞鸟邮箱。')
  return
 }
 d.confirm=false
 if(op==='recipient'){d.to=+s;d.part=null;d.page=0}
 if(op==='attach')d.part=d.part===+s?null:+s
 if(op==='stockPage')d.page=+s
 if(op==='toss'){d.abandon=true;w.back();return}
 app.redraw()
}

export function roomKey(w,code,key){
 const k=w.keyName
 if(k==='strongbox'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(key)){chooseGear(w,key);return true}
 if(k==='inbox'&&(key==='ArrowDown'||key==='ArrowUp')){
  let list=arrivals(w.p)
  const i=list.findIndex(m=>m.key===w.d.letter)
  w.click('letter',list[(i+(key==='ArrowUp'?list.length-1:1))%list.length].key)
  return true
 }
 if(k==='lodge'&&code==='map'){w.back();return true}
 if(code!=='ok'&&code!=='talk')return false
 if(k==='strongbox'){
  if(w.d.more)w.click('raise')
  else if(w.d.id)w.click('move')
  return true
 }
 if(k==='inbox'){w.click('collect');return true}
 if(k==='lodge'){w.click('room',w.c.lodge.waiting?'story':'leave');return true}
 return false
}
export function roomAction(w,op,s,t,ev){
 const {app,p,c,d,keyName:k}=w
 if(k==='parcel'){writeAction(w,op,s);return true}
 if(k==='lodge'&&op==='room'){
  if(s==='story')c.lodge.receive()
  if(s==='leave')c.lodge.depart()
  if(s==='decor'){
   p.innStyle=((p.innStyle||0)+1)%3
   c.lodge.swap();c.nearby=c.nearest();c.save();app.close();app.warpTimer=.411
   c.badge('榆铃旅馆',c.sector)
  }
  return true
 }
 if(k==='strongbox'){
  if(op==='stow')select(w,+s,ev)
  else if(op==='move'&&d.id)moveItem(w,d.id)
  else if(op==='leaf'){d[s+'Page']=+t;d.id=p[s][+t*pageSlots]?.id;app.redraw()}
  else if(op==='resize'){d.more=false;app.redraw()}
  else if(op==='raise'){
   if(!d.more)d.more=true
   else{
    d.more=false
    const error=expand(p)
    if(error)app.notify(error)
    else{
     c.sound('gold');c.lodge?.rename();c.save()
     app.notify('金库已扩充到 '+capacity(p)+' 格。')
    }
   }
   app.redraw()
  }
  else return false
  return true
 }
 if(k==='inbox'){
  if(op==='ferryTicket'&&d.letter==='harbor'&&p.receipts?.includes('harbor')&&!c.battle&&!c.run&&!c.match){
   app.close()
   c.travel(8)
   if(!p.side[14]){c.track=14;c.save()}
   app.notify('沿着商业街往东，找制图学徒余图。','#9be7cb')
   return true
  }
  if(op==='letter'){d.letter=s;d.shred=false}
  else if(op==='shred'){
   if(d.shred){
    p.parcels=p.parcels.filter(m=>!m.taken||'p'+m.id!==d.letter)
    d.shred=false;d.letter='';c.save()
   }else d.shred=true
  }
  else if(op==='collect'){
   let reward=pickup(p,d.letter)
   if(reward.error)app.notify(reward.error)
   else{
    c.sound(reward.item?'equip':'gold');c.save();app.hud.changed=true
    const loot=[reward.item?.name,reward.gold?reward.gold+' 金币':'',reward.ore?reward.ore+' 初辉矿石':''].filter(Boolean)
    app.notify(loot.length?'收到　'+loot.join('　'):'已收信。')
    if(reward.ticket)app.notify('潮灯港驿灯已点亮，随时可从地图传送。')
    else if(remaining(p))d.letter=arrivals(p)[0].key
   }
  }
  else return false
  app.redraw();return true
 }
 return false
}

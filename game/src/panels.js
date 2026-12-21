import {boardAction,boardKey,boardRead} from './notices.js'
import {finder,narrowed,matching} from './catalogue.js'
import {sendAlong} from './homecoming.js'
import {forestCards,cardInput,chosenCard,creatures} from './grove-cards.js'
import {fieldPage,fieldAction,currentCard} from './guidebook.js'
import {eligible,keepsakeScreen} from './notch.js'
import {itemWindow,bindGlass} from './inspect.js'
import {bindLesson} from './lesson.js'
import {pursuits} from './rush.js'
import {holds} from './throws.js'
import {CLASSIC_SETTINGS,FREE3D_SETTINGS} from './vault.js'
import {screenCue} from './commands.js'
import {PI,max,min,clamp,round,seconds,dist,style} from './math.js'
import {derive,raidRelic,classes,statLabels,slotNames,jobName,price,sale,skillName,unlock,keys,ranks,rarity,power,need,cdFor,potIcons} from './book.js'
import {wantsCut} from './speak.js'
import {inscription,motif,potionArt,act,tile,frame,corners,atlas,esc,icon,$,all,face,npcFace,bossFace,cash,label,statistics,meter,keycap,gearIcon,skillIcon,rewardText,skillsTip,potionTip,nameFor} from './widgets.js'
import {surplus,scrapYield,adjective,SHOP,shopNames} from './campaign.js'
import {gates,stones,camps,region,npcs} from './valley.js'
import {posts} from './postroad.js'
import {pending,relics,notes,coffers,npcBy,point,yardBoard,letterbox,broadsheets} from './places.js'
import {story,sceneFor,lineFor,speakerAt,endingDetail,chapters,jobStage,progress,side,greetings,goal,objective} from './story.js'
import {canRun} from './instance.js'
import {atlasGate,openDungeon,chooseDungeon} from './raid-book.js'
import {greenRoad,greenPromotion,blockedRoad} from './green-road.js'
import {inWoods,forestIndex,wardenPreview} from './forest-book.js'
import {assess,appraisal,raidLore,raidEnd,difficulties} from './routes.js'
import {mapBase,glyph,you} from './cartography.js'
import {enemies} from './roster.js'
import {artFor} from './arts.js'
import {manifest} from './nautical.js'
import {stationShop} from './ride.js'
import {pathFace} from './widgets.js'
import {modelCard} from './dressing.js'
import {train,lessonOrder,lessons,advice,practiceOf,mastered} from './practice.js'
import {visit,sprintClock,statsOf} from './appointment.js'
import {bolts,strands,cases,freshDyes,validDyes} from './textiles.js'
import {mailPanel,correspondence,leavingMail,delivery,letterAction,writingHint} from './postcard.js'
import {albumPage,openPage,leafAction} from './scrapbook.js'
import {enlist,choose} from './invites.js'
import {lodgePage,strongboxPage,inboxPage,parcelPage,roomAction,roomKey,bindLocker,leavingParcel} from './house.js'
import {songs,alternate} from './scores.js'
const tunes=Object.keys(songs)
const memories={
 title:'旅人循着风向，终于找回那条儿时的林道。',choose:'众人在酒馆坐了整夜，争论谁该冲在前面。',inn:'每个晚归的孩子，都认得这盏灯。',grove:'斧子落下第三声，林子里就再也听不见鸟叫了。',
 letter:'纸叠成七折，一折一年。把它展开，还是同一张纸。',
 village:'榆铃村的孩子们拿树枝当剑。每个夏天，都有人在这里迈出第一步。',
 forest:'从树下跑到桥头，总有人抢跑。你有没有回过头，看看跟在身后的那个人？',
 city:'摊贩们每天都在争头一声吆喝。总是刚出炉的面包先到。',
 night:'走夜路的时候，我把灯提得高些。比我晚出门的人，就能看得远一点。',
 keep:'我在炉火边捡到过一小片铜。敲一敲，竟然是钟楼上的声音。',
 dungeon:'没点灯的地方就大声唱。门后若是藏了怪物，先吓它一跳。',
 haven:'第一遍拉给刚靠岸的船听，第二遍拉给快出发的人听。第三遍嘛，留给你。',
 mooring:'船都睡着了。最后一盏灯等着另一边的灯先熄。',
 wake:'两支桨，六下水花。记住了节拍，哪怕起雾，也能跟着船歌划回来。',
 boss:'你说手心里都是汗？握紧了。等赢下这一场再擦。'
}
const page=(s,name)=>'<div class="scroll '+name+'" data-scroll="'+name+'">'+s+'</div>'
const tag=(s,c='gold')=>'<span class="'+c+'">'+s+'</span>'
const sp=k=>'<b class="cyan">SP　'+k+'</b>'
const amenities=[...posts,letterbox,yardBoard,...broadsheets]
const shortRole={coach:'免费搭乘',mail:'寄一封信',yard:'试招',board:'委托'}
const destinationHint=o=>o.type==='board'?'阅读告示，追踪委托人':o.type==='coach'?o.station+' · 免费乘车，途中可下车':o.type==='mail'?'写给十八级的自己':'免费试用技能与练习连招'
const tab=(i,t,o)=>act('tab:'+i,t,i===o?'on':'')
const npcName=n=>'<b class="gold">'+n.name+'</b>　'+tag(n.role,'dim')
const row=(k,...a)=>'<div class="'+k+'">'+a.join('')+'</div>'
const header=(k,l)=>row('spread info-head',k,l)
const actions=(...a)=>row('mid actions',...a)
const div=(s,c='')=>'<div class="'+c+'">'+s+'</div>'
const nav=(...a)=>row('flex tabs',...a)
const disabled=b=>b?'disabled':''
const topNav=['bag','skills','map','log','pause','party']
const select=(list,value)=>list.map((t,i)=>'<option value="'+i+'"'+(value===i?' selected':'')+'>'+t+'</option>').join('')
export class Windows{
 constructor(app){this.app=app}
 get c(){return this.app.c}
 get p(){return this.c?.p}
 get d(){return this.app.data}
 get keyName(){return this.app.modal}
 get current(){const t=this.d.id,p=this.p;return p.equip.concat(p.bag).find(v=>v?.id===t)}
 paint(){
  const app=this.app,k=app.modal
  app.lockDrag?.()
  let html=this[k](),box=app.box
  const steady=box.firstChild&&box.dataset.current===k
  box.classList.toggle('touch-ui',!!app.settings.touch)
  box.dataset.current=k;box.classList.toggle('steady',!!steady)
  let prev={}
  for(let el of all('[data-scroll]',box))prev[el.dataset.scroll]=el.scrollTop
  box.innerHTML='<div class="scrim '+k+'-scrim">'+html+'</div>'
  for(let el of all('[data-scroll]',box))if(prev[el.dataset.scroll])el.scrollTop=prev[el.dataset.scroll]
  app.stage.bind(box.querySelector('#fit'),app)
  bindLesson(app,box.querySelector('#lesson'))
  bindGlass(app,box.querySelector('#inspect'))
  if(k==='gate'||k==='log'&&this.d.tab===6)wardenPreview(box)
  if(k==='map'){
   this.mapCanvas()
   box.querySelector('.map-link.picked')?.scrollIntoView({block:'nearest'})
  }
  if(k==='mail')void delivery(app)
  if(k==='strongbox')bindLocker(this)
  if(k==='inbox')box.querySelector('.row-envelope.active')?.scrollIntoView({block:'nearest'})
  if(k==='log'&&!steady)box.querySelector('.quest-link.picked')?.scrollIntoView({block:'nearest'})
 }
 importFile(slot){
  const a=this.app,v=a.vault
  if(slot==null)slot=v.list().findIndex(p=>!p)
  if(slot<0||v.read(slot)){a.notify('所有角色位已满，请先导出备份并腾出角色位。');return}
  let input=document.createElement('input')
  input.type='file';input.accept='.json,application/json'
  input.onchange=async()=>{
   if(!input.files.length)return
   try{
    let p=await v.import(input.files[0])
    if(v.changed(slot)){v.refresh(slot);a.goto('slots');throw new Error('另一窗口更改了这个角色位，请重新选择。')}
     if(v.read(slot))throw new Error('这个角色位已经有存档。')
    v.save(slot,p);a.slot=slot;a.goto('slots');a.notify('已导入 '+p.name+' 的角色档案'+(v.temporary(slot)?'。仅保存在本窗口。':''))
   }catch(err){a.notify('导入失败　'+err.message)}
  }
  input.click()
 }
 options(){
  let s=this.app.settings
  const slider=(k,t,max=1)=>row('spread setting','<label for="opt-'+k+'">'+t+'</label><input id="opt-'+k+'" data-setting="'+k+'" type="range" min="'+(k==='sense'?.21:0)+'" max="'+max+'" step=".01" value="'+s[k]+'"><span>'+Math.round(s[k]*100)+'%</span>')
  const check=(k,t)=>'<label class="setting checkline"><input type="checkbox" data-setting="'+k+'" '+(s[k]?'checked':'')+'> '+t+'</label>'
  return frame('游戏设置',
   row('preset-row',act('preset:classic60','60版经典手感',s.side&&s.arcade?'hot mini':'mini'),act('preset:free3d','3D自由视角',!s.side&&!s.arcade?'hot mini':'mini'))+
   slider('master','总音量')+slider('music','背景音乐')+slider('fx','动作音效')+'<hr>'+
   slider('shake','震屏强度')+slider('sense','视角灵敏度',2)+
   row('spread setting','<label>画质</label><select data-setting="quality">'+select(['流畅 · 无实时阴影','普通','精细','高精度'],s.quality)+'</select>')+
   row('row option-grid',check('follow','跟随战斗目标'),check('side','横版怀旧模式'),check('smallHit','减弱伤害字'),check('showFPS','显示帧率'),check('assist','任务路标'),check('touch','屏幕按键'),check('portrait','秘技立绘'),check('hand','方向键搓招'),check('acoustic','乐器实录音色'),check('alert','脚下闪避预警'),check('echo','动作残影'),check('stageTalk','对话近景'))+
   check('mouseLook','鼠标直接转向　F3 锁定光标　F4 切换拖动')+
   check('arcade','街机键位　A S D F G H 技能　方向键移动')+
   div(this.c?.b.party?.local?'同屏双人期间，队长暂用 WASD 标准键位。':'街机模式用 Enter 交谈、/ 查看操作。','dim small')+
   '<hr>'+actions(act('close','确定','hot big')),'settings-frame')
 }
 change(el,input=false){
  if(this.keyName==='bag'&&(el.id==='equipment-search'||el.dataset.list)){
   const d=this.d,field=el.dataset.list||'find',value=field==='find'?el.value:+el.value
   if(d[field]===value)return
   d[field]=value;d.page=0;d.pot=d.confirm=null;d.sure=false
   d.id=this.stockList()[0]?.id||this.p.equip[0].id
   // Keep the live input and its composition session, including caret and selection.
   const a=this.app,fragment=document.createElement('template')
   fragment.innerHTML=this.bag()
   for(const part of ['.bag-head','.bag-actor','.bag-results','.gear-sample','.bag-bottom']){
    a.box.querySelector(part).replaceWith(fragment.content.querySelector(part))
   }
   a.stage.bind(a.box.querySelector('#fit'),a)
   return
  }
  if(el.id==='mail-body'){writingHint();return}
  if(el.id==='parcel-gold'||el.id==='parcel-body'){
   if(this.keyName==='parcel'&&this.d.confirm){
    this.d.confirm=false
    const send=this.app.box.querySelector('[data-do="send"]')
    if(send)send.textContent='寄出信件'
   }
   return
  }
  const a=this.app,k=el.dataset.setting
  if(k!==undefined&&(!input||el.type==='range')){
   a.settings[k]=el.type==='checkbox'?el.checked:+el.value
   if(el.type==='range')el.nextElementSibling.textContent=round(a.settings[k]*100)+'%'
   if(k==='quality'||k==='touch'||k==='arcade')a.hud.changed=true
   a.apply()
  }
 }
 remove(){
  let v=this.app.vault,i=this.d.slot,p=v.read(i)
  if(!p)return frame('角色位已更改',actions(act('close','返回')),'short-frame')
  if(v.temporary(i))return frame('放弃临时副本','<p>将放弃本窗口中 '+esc(p.name)+' 的进度。其他窗口写入的存档不会删除。</p>'+actions(act('export','先导出'),act('close','取消','hot'),act('erase','放弃副本','red')),'short-frame')
  return frame('删除角色','<p>将删除本机上 '+esc(p.name)+' 的角色档案及自动备份。这一步无法撤销。</p>'+actions(act('export','先导出'),act('close','取消','hot'),act('erase','确认删除','red')),'short-frame')
 }
 outside(){
  if(['talk','read','clear','job','promoted','dead','pause','receipt','carve'].includes(this.keyName))return
  this.back()
 }
 back(){
  let a=this.app
  if(a.modal==='read'&&a.data.inspect){this.click('examine');return}
  if(a.modal==='mail'&&leavingMail(a))return
  if(a.modal==='parcel'&&leavingParcel(this))return
  if(a.modal==='matchResult'){this.act('home','book');return}
  if(['clear','dead','promoted'].includes(a.modal))return
  a.audio.ui('page')
  if(a.data.returnTo)a.open(a.data.returnTo,a.data.backData||{})
  else a.close()
 }
 key(code,key){
  let k=this.keyName,a=this.app
  if(k==='gate'){
   const j=inWoods(this.d)?forestIndex(this.d,this.p):this.d.preview??this.d.o.i
   if(key==='ArrowRight'||key==='ArrowLeft')return chooseDungeon(this,(j+(key==='ArrowLeft'?-1:1)+gates.length)%gates.length)
   if(/^Digit[1234]$/.test(key))return this.click('hard',Number(key.at(-1))-1)
  }
  if(k==='clear'){
   let r=this.c.run
   if(r.chosen===-1){
    let v=this.d.cursor??0
    if(/^Digit[1234]$/.test(key))return this.click('prize',key.slice(-1)-1)
    if(key==='ArrowLeft'||key==='ArrowRight'||key==='KeyA'||key==='KeyD'){
     this.d.cursor=(v+(/Left|KeyA/.test(key)?3:1))%4
     this.app.audio.ui('select')
     const cards=all('.reward-card')
     cards.forEach((card,i)=>card.classList.toggle('pointed',i===this.d.cursor))
    }else if(['talk','ok'].includes(code))return this.click('prize',v)
    return
   }
   if(code==='pause')return this.click('leave')
  }
  if(code==='pause'){this.back();return}
  if(k==='notice'&&boardKey(this,code,key))return
  if(roomKey(this,code,key))return
  if((k==='talk'||k==='npc'&&this.d.o?.type==='npc')&&key==='KeyV')return this.click('take')
  if(k==='talk'&&this.d.q.options&&this.d.line===this.d.q.lines.length-1&&!this.d.extra&&['Digit1','Digit2'].includes(key)){this.click('reply',key==='Digit1'?0:1);return}
  if(k===code&&!['talk','read'].includes(k)){this.back();return}
  if(k==='map'&&!this.c.run){
   const tab=this.d.tab||0,dir=key==='ArrowDown'?1:key==='ArrowUp'?-1:0
   const list=[stones,gates,npcs,amenities][tab],selected=this.d.dest
   if(key==='ArrowLeft'||key==='ArrowRight'){
    const next=(tab+(key==='ArrowLeft'?3:1))%4
    this.d.dest=[stones,gates,npcs,amenities][next].find(o=>pending(this.p,o))
    return this.click('tab',next)
   }
   if(dir){
    const ids=list.map((o,i)=>pending(this.p,o)?i:-1).filter(i=>i>=0)
    const pick=ids.indexOf(list.indexOf(selected))
    return this.click('dest',tab,ids[pick<0?dir<0?ids.length-1:0:(pick+dir+ids.length)%ids.length])
   }
   if(code==='ok'||code==='talk'){
    if(code==='ok'&&selected?.type==='stone'&&this.p.known.includes(selected.i)&&!this.c.battle)return this.click('go',selected.i)
    return this.click('pos')
   }
  }
  if(k==='log'&&this.d.tab===6){
   const step=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6})[key],j=chosenCard(this.d)
   if(step)return this.click('wild',(j+step+creatures.length)%creatures.length)
   if(code==='ok'||code==='talk')return this.click('wildStudy',((this.d.study||0)+1)%(creatures[j].boss?3:2))
  }
  if(k==='log'&&this.d.tab===5){
   const step=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6})[key]
   if(step){this.click('record',(currentCard(this.p,this.d)+step+enemies.length)%enemies.length);return}
   if(code==='ok'||code==='talk'){
    const id=currentCard(this.p,this.d)
    this.click('study',((this.d.study||0)+1)%(enemies[id].boss?3:2));return
   }
  }
  if(k==='read'&&this.d.o?.type==='relic'){
   if(key==='KeyT')return this.click('examine')
   if(this.d.inspect&&/^Key[WASDQER]$/.test(key))return a.loupe?.turn(key)
   if(this.d.inspect&&/^Digit[123]$/.test(key))return this.click('lookAt',+key.slice(-1)-1)
  }
  if(k==='read'&&this.d.review&&['ArrowLeft','ArrowRight'].includes(key)){
   this.click('fold',key==='ArrowRight'?1:-1)
   return
  }
  if(k==='npc'&&this.d.o?.key==='skipper'&&this.d.offer==null&&(code==='talk'||code==='ok'))return this.click('window','voyage')
  if(k==='voyage'&&(code==='talk'||code==='ok'||key==='KeyQ')){a.voyage.begin(key==='KeyQ');return}
  if(k==='coach'&&(code==='talk'||code==='ok')){a.fleet.begin(a.data.o.i);return}
  if(k==='party'&&code==='ok'){this.click('enlist');return}
  if(k==='wardrobe'&&code==='ok'){this.click('wear');return}
  if(k==='bag'&&code==='auto'){this.click('best');return}
  if(topNav.includes(code)&&topNav.includes(k)){a.open(code);return}
  if(['ok','talk','jump',-1].includes(code)){
   if(k==='talk'){
    const q=this.d.q
    if(code==='ok'&&q.options&&this.d.line===q.lines.length-1&&!this.d.extra)this.click('reply','0')
    else this.click('next')
   }
   if(k==='npc'&&this.d.o?.type==='passer')return this.click('pos')
   if(k==='npc'&&this.d.offer!=null)this.click('side',this.d.offer)
   if(k==='read')this.click('read')
   if(k==='carve')return a.loupe.engraving.done?this.back():this.click('whittle')
   if(k==='matchResult'&&!this.c.match.isRace&&this.c.match.won&&!this.c.match.actual.notched)return this.click('carve')
   if(k==='ending'||k==='matchResult')this.back()
   if(k==='gate')this.click('enter')
   if(k==='clear'&&this.c.run.chosen>=0)this.click('leave')
   if(k==='promoted'){this.click('done')}
  }
 }
 click(op,s,t,e){
  const a=this.app,p=this.p,d=this.d,c=this.c,k=a.modal
  a.audio.ui('click')
  if(op==='capture'&&k==='pause'){a.close();a.command('capture');return}
  if(op==='close'){this.back();return}
  if(op==='erase'){a.vault.remove(d.slot);a.goto('slots');return}
  if(op==='export'){if(k!=='remove')c.save();a.vault.export(k==='remove'?a.vault.read(d.slot):p);a.notify('已生成角色档案。');return}
  this.act(op,s,t,e)
 }


 act(op,s,t,e){
  const a=this.app,p=this.p,c=this.c,d=this.d,k=a.modal,i=Number(s),o=d.o
  const child=(to,args={})=>a.open(to,{returnTo:k,backData:d,...args})
  if(k==='notice'&&boardAction(this,op,i))return
  if(roomAction(this,op,s,t,e))return
  if(op==='woodBook'&&k==='gate'&&inWoods(d)){
   const key=greenRoad[forestIndex(d,p)].art
   return child('log',{tab:6,forestCard:creatures.findIndex(n=>n.artCode===key)})
  }
  if(k==='log'&&d.tab===6&&cardInput(a,op,i))return
  if(k==='log'&&[5,6].includes(d.tab)&&fieldAction(a,op,i))return
  if((k==='read'||k==='log')&&leafAction(a,op,i))return
  if(op==='sail'&&k==='voyage'){a.voyage.begin(s==='auto');return}
  if(op==='sailcloth'&&k==='voyage'&&a.voyage.change(i))return
  if(op==='readBottle'&&k==='voyage'){d.bottle=i;a.redraw();return}
  if(op==='depart'&&k==='coach'){a.fleet.begin(o.i,s==='skip');return}
  if(k==='mail')return op==='mail'?letterAction(a,s):undefined
  if(k==='party')return choose(a,op,i)
  if(k==='skills'&&op==='slow'){
   d.slow=!d.slow
   const pace=$('.lesson-pace')
   if(pace)pace.textContent=d.slow?'慢放　×0.5':'演示　×1'
   return
  }
  if(k==='skills'&&op==='sample'){d.path=i;a.redraw();return}
  if(op==='tryFit'&&k==='forge'){
   d.fitting=!d.fitting
   return a.redraw()
  }
  if(op==='atelier'){
   child('wardrobe',{weave:p.weave?.slice()||freshDyes()})
   a.stage.yaw=-.418;a.stage.zoom=1
   return
  }
  if(k==='wardrobe'){
   if(op==='bolt'){
    d.weave[i]=+t
    if(i===2)a.stage.yaw=Math.PI+.152
    a.audio.ui('select')
    return a.redraw()
   }
   if(op==='face'){
    a.stage.yaw=i===0?-.38:Math.PI+.12
    a.stage.zoom=1;a.stage.acc=1;return
   }
   if(op==='unweave'){
    d.weave=freshDyes();a.stage.yaw=-.38
    return a.redraw()
   }
   if(op==='wear'){
    if(!validDyes({weave:d.weave,post:p.post,lv:p.lv,job:p.job,clears:p.clears})){
     a.notify('未取得这件背饰。可先试穿，或选择轻装。');return
    }
    p.weave=d.weave.slice()
    if(a.page==='play')c.save()
    this.back();a.notify('已换上新装');return
   }
  }
  if(op==='photograph'){a.photograph();return}
  if(op==='window')return child(s,k==='forge'&&s==='shop'?{o,tab:0,select:5}:{o})
  if(op==='panel')return a.open(s)
  if(op==='tab'){if(k==='log'){d.study=0;d.angle=-.256;d.closeView=false}d.tab=i;delete d.select;delete d.id;delete d.result;return a.redraw()}
  if(op==='hand'){
   a.settings.hand=!a.settings.hand;a.apply();a.redraw();return
  }
  if(op==='preset'){
   const classic=s==='classic60'
   Object.assign(a.settings,classic?CLASSIC_SETTINGS:FREE3D_SETTINGS)
   a.hud.changed=true;a.apply()
   a.notify(classic?'已切换为 60版经典手感（横版怀旧 + 街机键位）':'已切换为 3D自由视角（WASD + 鼠标转向）')
   a.redraw();return
  }
  if(op==='stroll'){
   if(c.run||c.match||c.quest||o?.key!=='cen')return
   if(s==='chat')return c.b.homeward?.talk(c)
   const invite=s==='invite'
   p.cenRoad=invite?2:0
   c.auto=null
   a.close();sendAlong(c)
   c.nearby=c.nearest();c.save()
   a.notify(invite?'岑加入了旅途。按 F8 留一张合影，进地下城时他会留在门口等你。':'岑先回风炉城了。老地方见。')
   return
  }
  if(op==='visit'){
   if(c.match||c.run||c.quest)return
   if(c.b.homeward){a.close();a.notify('岑正跟你一起旅行。停下时跟他交谈，能约他回喷泉。');return}
   c.track=null;c.auto=npcBy.cen;a.close()
   a.notify('已标记风炉城喷泉旁的岑。可从地图传送到风炉城。');return
  }
  if(op==='drill'){
   if(c.run||c.battle&&!c.match){a.notify('请在野外脱战后或城镇中进入练功坪。');return}
   c.lodge?.depart()
   a.close();if(c.match?.practice)c.match.start(i);else train(c,i)
   return
  }
  if(op==='carve'){
   if(!eligible(c.match?.actual||p)||!['appointment','matchResult','read'].includes(k))return
   return a.open('carve',{o:relics[9],returnTo:k,backData:d})
  }
  if(op==='whittle'&&k==='carve')return a.loupe.engraving.go()
  if(op==='compete'){
   if(c.match)c.match.leave()
   a.close();visit(c,s,Number(t)||0);return
  }
  if(op==='home'){
   c.match?.leave();a.close()
   if(s==='book')a.open('appointment',{o:npcBy.cen})
   return
  }
  if(op==='next'||op==='reply'){
   let q=d.q,n=d.line||0,last=n>=q.lines.length-1
   if(!last){d.line=n+1;return a.redraw()}
   if(q.options&&!d.extra){
    if(op==='next'){a.notify('选择想说的话');return}
    p.choices[p.main]=i
    if(i){d.extra=true;return a.redraw()}
   }
   if(q.aside){
    if(q.first)p.reunion=true
    a.close();c.save()
    return
   }
   if(p.main===jobStage&&!p.job)return a.open('job',{o})
   a.close()
   c.advance(q)
   if(!c.quest)a.open('ending')
   return
  }
  if(op==='take'){d.framing=!wantsCut(a);return a.redraw()}
  if(op==='skip'){d.line=d.q.lines.length-1;return a.redraw()}
  if(op==='previous'){if(d.extra)d.extra=false;else d.line=max(0,d.line-1);return a.redraw()}
  if(op==='read'){
   if(d.review){d.inspect=false;return this.back()}
   a.close();c.explore(o);return
  }
  if(op==='side'){
   let q=side[i],started=p.side[i]
   if(started&&!started.done&&progress(p,q)>=q.total){
    c.progressSide(q)
    d.thanks=q
   }else if(!started){
    c.progressSide(q)
    if(['circle','tiller','bottles','observatory'].includes(q.kind)){
     c.track=i;c.auto=null;c.save()
     a.notify('正在追踪「'+q.title+'」','#9be7cb')
    }else a.notify('已接取「'+q.title+'」　'+(a.settings.touch?'点任务栏可追踪':'按 P 可追踪目标'),'#9be7cb')
   }else{c.track=i;c.auto=null;a.notify('正在追踪「'+q.title+'」');return a.close()}
   return a.redraw()
  }
  if(op==='rest'){
   if(c.rest()){a.close();a.warpTimer=.59;a.notify('已恢复全部生命与魔力。')}
   return
  }
  if(op==='tune'){
   if(!tunes[i])return
   d.song=tunes[i];a.audio.play(d.song);return a.redraw()
  }
  if(op==='career'){d.job=i;d.sure=false;return a.redraw()}
  if(op==='promote'){
   if(!d.sure){d.sure=true;return a.redraw()}
   c.promote(d.job)
   if(p.job)a.open('promoted')
   return
  }
  if(op==='done'){a.close();return}
  if(k==='gate'&&op==='raidPin')return chooseDungeon(this,i)
  if(k==='gate'&&(op==='otherMap'||op==='forestMap')){
   d.other=op==='otherMap';d.preview=o.i;d.hard=0;return a.redraw()
  }
  if(k==='gate'&&op==='hard'){
   if(inWoods(d)){
    const why=blockedRoad(p,forestIndex(d,p),i)
    if(why)return a.notify(why)
   }else if(i>2||!canRun(p,d.preview??o.i,i))return
   d.hard=i;return a.redraw()
  }
  if(k==='clear'&&op==='nextGrove'&&c.run.gran!=null&&c.run.chosen>=0){
   const forest=(c.run.gran+1)%greenRoad.length
   a.close();c.run.leave();a.open('gate',{o:gates[0],forest,hard:0});return
  }
  if((k==='clear'||k==='gate')&&op==='forestJob'&&greenPromotion(p)&&!p.job){
   a.close();c.run?.leave();a.open('job',{o:gates[0]});return
  }
  if(k==='gate'&&op==='enter')return openDungeon(this)
  if(op==='prize'){c.run.pick(i);return a.redraw()}
  if(op==='leave'||op==='repeat'){a.close();c.run.leave(op==='repeat');return}
  if(op==='revive'){a.close();c.revive(!!i);return}
  if(op==='branch'){
   c.save()
   const target=a.vault.branch(a.slot)
   if(target<0){a.notify('没有可用的空角色位，请导出当前档案。');a.redraw();return}
   a.slot=c.slot=target;a.warned=null;a.redraw();a.notify('当前进度已另存到 0'+(target+1)+' 号位。')
   return
  }
  if(op==='save'){c.save();a.notify(a.vault.temporary(a.slot)?'请导出档案保存。':'角色档案已保存。');return}
  if(op==='title'){
   a.goto('title');return
  }
  if(this.items(op,i,t,e))return
  this.explore(op,i,t,e)
 }
 talk(){
  let d=this.d,q=d.q,p=this.p,j=d.line||0,n=speakerAt(q,d.o,j),raw=lineFor(p,q,j,d.extra)
  let hero=raw.startsWith('@'),s=esc(raw.replace(/^@/,'').replaceAll('$',()=>p.name))
  let last=j===q.lines.length-1,branch=last&&q.options&&!d.extra
  let reward=last?rewardText(q.prize)+(q.prize?.temper?'　免费锻造 +1':''):''
  let actions=branch?q.options.slice(0,2).map((s,i)=>act('reply:'+i,keycap(i+1)+' '+s,i?'blue':'hot')).join(''):act('next',last?(q.aside?'一起走吧':p.main===jobStage&&!p.job?'选择转职':'完成对话'):'下一句　▸','hot next')
  let name=hero?esc(p.name):n.name,role=hero?jobName(p):n.role
  return '<div class="dialogue">'+
   row('spread dialogue-cap','<b>'+chapters[q.chapter]+'</b>'+tag('◆　'+q.title,'pale'),this.app.settings.touch?row('flex',tag('点台词继续','hint'),act('close','离开')):tag((this.app.arcade?'Enter':'F')+' / 空格　继续　　Esc　离开','hint'))+
   '<div class="script frame '+(hero?'answer':'')+'">'+corners+
   (n.look===0&&!hero?'<div class="letter-guest host-guest'+(last||j===2?' guest-smile':'')+'" aria-hidden="true"></div>':n.look===1&&!hero?'<div class="letter-guest smith-guest" aria-hidden="true"></div>':div(hero?face(p.k,192):npcFace(n.look,192),'speaker'))+
   row('flex who','<h2>'+name+'</h2>',tag(role,'dim'),tile('take',(this.app.settings.touch?'':'V　')+(wantsCut(this.app)?'看全景':'看近景'),'prev shot-change'),tag((j+1)+' / '+q.lines.length,'end small dim'))+
   '<p class="line" '+(branch?'':'data-do="next"')+'>'+s+'</p>'+
   row('spread lines-end',row('flex',(j||d.extra)?tile('previous','◂ 上一句','prev'):'',!last?tile('skip','读到末句','prev'):'',reward?tag(reward,'gold small'):''),row('flex',actions))+
   '</div></div>'
 }
 npc(){
  const d=this.d,p=this.p,n=d.o,key=n.key,c=this.c
  if(n.type==='passer'){
   const i=n.look
   let portrait='<div class="gossip-face"><span style="background-image:var(--'+(i<3?'errands':'guild')+');background-position:'+(-[270,769,1271,265,767,1264][i]*.643+75)+'px 0"></span></div>'
   return frame(n.role+'　'+n.name,
    row('flex npc-heading',portrait,div('<h2>'+n.name+'</h2><p>'+d.text+'</p>','grow'))+
    div('<p>'+d.what+'</p>'+row('spread',row('flex',tag('打听到的消息','small gold'),tag('◆　'+d.dest.name,'cyan')),tag('约 '+d.near+' 米','small pale')),'pane offer')+
    row('spread npc-foot',tag('标记会在你抵达后消失。','dim small'),row('flex',act('close','告辞'),act('pos','请在地图上指给我看','hot'))),'npc-frame')
  }
  const greet=n.homeward?'不用赶时间。你想去的地方，我都陪你去。':d.thanks?d.thanks.done:greetings[key].replaceAll('$',()=>p.name)
  d.greeting=greet
  let buttons=''
  if(n.shop==='forge')buttons+=act('window:forge',icon(5)+' 装备强化','hot')+act('window:shop',icon(10)+' 武器防具')
  if(n.shop==='pot'||n.shop==='inn')buttons+=act('window:shop',icon(0)+' 购买补给','hot')
  if(n.shop==='inn')buttons+=act('rest',icon(13)+' 住到'+(c.day?'夜里':'天亮')+'　20 金')
  if(key==='old'||key==='capt')buttons+=act('window:gym',icon(1)+' 老榆练功坪','hot')
  if(key==='master')buttons+=act('window:skills',icon(1)+' 技能修习')
  if(key==='skipper')buttons+=act('window:voyage',icon(1)+' 掌舵出海','hot')
  if(key==='bard'||key==='fiddle')buttons+=act('window:concert',icon(1)+' 听一支曲子','hot')
  if(key==='cen'&&!c.quest){
   buttons+=n.homeward?act('stroll:chat','路上闲聊','hot')+act('stroll:part','在喷泉边见'):
    act('window:appointment',icon(1)+' 赴约','hot')+act('stroll:invite','一起走走','blue')+act('window:ending',icon(8)+' 重温回邮')
  }
  let qs=side.filter(q=>q.npc===key)
  d.offer=null
  let tasks=qs.map(q=>{
   let info=p.side[q.i],count=min(q.total,progress(p,q)),done=info?.done,under=p.lv<q.lv
   const btn=done?'已完成':under?q.lv+' 级开放':!info?'接受委托':count>=q.total?'交付委托':c.track===q.i?'追踪中':'追踪委托'
   if(!under&&!done&&(d.offer==null||info&&count>=q.total))d.offer=q.i
   return div(
    row('spread',row('flex',tag('委托','side-mark'),'<b>'+q.title+'</b>',tag(q.task+(info?'　'+count+'/'+q.total:''),'cyan small')),
     act('side:'+q.i,btn,info&&!done&&count===q.total?'hot':'',disabled(under||done)))+
    '<p>'+esc(done?q.done:q.body)+'</p>'+(!done?tag(rewardText(q.prize),'gold small'):'')
   ,'pane offer')
  }).join('')
  let extra=key==='master'?tag(p.job?'你已转职为'+jobName(p)+'，下一场战斗，试试 G。':(window.localLibrary?.leaves?'达到 18 级后，通关暗黑雷鸣废墟或完成无声钟楼的委托即可转职。':'达到 18 级，完成无声钟楼的委托后，可在此转职。'),'cyan small'):''
  const toggle=tile('take',(this.app.settings.touch?'':'V　')+(wantsCut(this.app)?'看全景':'看近景'),'prev shot-change')
  const head=row('spread npc-bar',row('flex','<h2>'+n.name+'</h2>',tag(n.role,'dim')),toggle)
  const words=head+'<p>'+esc(greet)+'</p>'+extra+(buttons?row('flex caller-actions',buttons):'')
  const left=row('flex npc-heading',npcFace(n.look,tasks?142:157),div(words,'grow'))
  const foot=row('spread npc-foot',cash(p),row('flex',act('window:bag','整理背包'),act('close','告辞')))
  return '<div class="frame service-window '+(tasks?'has-tasks':'')+'">'+corners+row('flex service-middle',left,tasks?div(tasks,'service-offers'):'')+foot+'</div>'
 }
 concert(){
  let key=this.d.song||this.app.audio.song||'city'
  key=alternate[key]||key
  const player=this.d.o?.key==='fiddle'?22:17
  return frame(player===22?'黎丝的琴谱':'伊奥的旧曲谱',
   row('flex npc-heading',npcFace(player,128),div('<h2>'+songs[key].name+'</h2><p>'+memories[key]+'</p>','grow'))+
   div(tunes.map((t,j)=>act('tune:'+j,tag(String(j+1).padStart(2,'0'),'small')+'　'+songs[t].name,t===key?'on':'')).join(''),'music-list')+
   row('spread',tag('离开后恢复各地的音乐。','dim small'),act('close','听够啦')),'npc-frame')
 }
 voyage(){return manifest(this.app)}
 coach(){return stationShop(this.app)}
 notice(){return boardRead(this)}
 lodge(){return lodgePage(this)}
 strongbox(){return strongboxPage(this)}
 inbox(){return inboxPage(this)}
 parcel(){return parcelPage(this)}
 mail(){return mailPanel(this.app)}
 read(){return this.d.inspect?itemWindow(this.d,this.app.settings.touch,this.p):openPage(this.d,this.p,this.app.settings.touch)}
 job(){
  const p=this.p,d=this.d,b=classes[p.k],j=d.job||1
  d.job=j
  let list=b.jobs.map(([name,desc,quote,skill,col],i)=>tile('career:'+(1+i),
    pathFace(p.k,i+1,280,'career-art')+
    row('flex',skillIcon({...p,job:i+1},5,46),'<h2 style="color:'+style(col)+'">'+name+'</h2>')+
    '<p>'+desc+'</p><hr>'+row('flex',keycap(this.app.settings.touch?6:keys[5]),'<b>'+skill+'</b>')+
    '<div class="career-lore">'+artFor(p,i+1)[1]+'</div>','career pane '+(i+1===j?'picked':''))).join('')
  return frame('转职　·　十八级的选择',row('mid',face(p.k,48),esc(p.name),'　Lv.18　'+b.name,tag('◆','gold'),tag(b.jobs[j-1][0],'cyan'))+
   row('mid careers',list,modelCard(tag(b.jobs[j-1][0],'gold')))+
   div(d.sure?tag('确认成为'+b.jobs[j-1][0]+'？完成转职后不可更改。','warn'):'获得转职秘技、专属传说武器和 3 个技能点。选择后不可更改。','center')+
   actions(act('close','再想想'),act('promote',d.sure?'确定转职':'选择'+b.jobs[j-1][0],'hot big')),'job-frame')
 }
 promoted(){
  let p=this.p,job=classes[p.k].jobs[p.job-1]
  return frame('新生　·　转职完成',div(pathFace(p.k,p.job,224,'rise-art')+'<h2>'+job[0]+'</h2><p>'+job[2]+'</p><hr>'+
   row('mid',gearIcon(p.equip[0],p.k),label(p.equip[0]))+
   row('mid',skillIcon(p,5),keycap(this.app.settings.touch?6:keys[5])+'　'+tag(job[3],'cyan'))+
   (greenPromotion(p)?'<p>暗黑雷鸣废墟的寒气散去了。<br>带上新武器，回格兰之森挑战更高难度吧。</p>':'<p>雾海角的无名客在等你。<br>把新武器带去，试一试海风里的那扇门。</p>'),'center promotion')+
   actions(p.mail?correspondence(p):'',act('done',greenPromotion(p)?'返回格兰之森':'踏上新邮路','hot big')),'short-frame',false)
 }
 carve(){return keepsakeScreen(this.app)}
 appointment(){
  const v=statsOf(this.p),k=this.d.tab??(v.races&&!v.duels?1:0)
  return frame('旧日同伴　·　再比一回',
   row('flex meet-name',npcFace(16,106),div('<h2>岑</h2><p>'+(k?(this.p.notched?'三十七比三十七。再来一场？<br>点到为止，不许喝药。':'咱俩的木剑上，谁先刻下第七十四道？<br>点到为止，不许喝药。'):'从大树下跑到西桥，谁先到谁赢。<br>这回我数到三。你可别抢跑啊。')+'</p>'))+
   nav(tab(0,'西桥赛跑',k),tab(1,'木剑切磋',k))+
   (k?div('<h3>第七十四道刻痕</h3><p>在风车旁的空地切磋。红色提示出现时'+(this.app.settings.touch?'点闪':'按 Shift 闪避')+'，或用重击破甲。不能使用补给。无论胜负，结束后恢复赛前状态。</p>'+
     row('spread small',tag('切磋 '+v.bouts+' 次　胜 '+v.duels+' 次','dim'),tag('最快　'+sprintClock(v.swift),'gold'))+
     actions(act('compete:duel:0','点到为止','hot'),act('compete:duel:1','全力一战','blue'),eligible(this.p)?act('carve',this.p.notched?'重温刻痕':'接过刻刀','hot'):''),'pane meet-road'):
   div('<h3>从树下到桥头</h3><p>穿过 10 道光环。'+(this.app.settings.touch?'向前推动摇杆，镜头会跟随路线转向。点闪冲刺，在蓝环前点跃跳起来':'按住 ↑ 向前跑，镜头会跟随路线转向。按 Shift 冲刺，在蓝环前按 C 跳起来')+'，可以踏风加速。</p>'+
     row('spread small',tag('完成 '+v.races+' 次　胜 '+v.wins+' 次','dim'),tag('最快　'+sprintClock(v.fast),'gold'))+
     actions(act('compete:race:0','旧日的路','hot'),act('compete:race:1','全力以赴','blue')),'pane meet-road'))+
   row('spread meet-bottom',atlas('keepsakes',7,36,4,2),tag(this.p.oldPromise?'旧约已成　·　缺口铜扣　已领取':'完成一次赛跑，赢得一次切磋，获得「缺口铜扣」。','gold small grow'),act('close','晚点再来')),'meet-frame')
 }
 gym(){
  const c=this.c,m=c.match?.practice?c.match:null,rec=practiceOf(m?m.actual:c.p),active=!!m
  const list=lessonOrder.map((i,index)=>{
   const s=lessons[i],ok=mastered(rec,i)
   const prompt=active&&m.id===i?'重新开始':ok?'再练一次':i===5?'自由试招':'开始练习'
   return row('spread gym-task'+(active&&m.id===i?' active':''),
    tag(i===5?'◇':'0'+(index+1),'gym-num'),
    div('<b>'+s+'</b>'+(ok?'　<small class="mint">◆ 已掌握</small>':'')+'<p>'+(this.app.settings.touch?screenCue(advice(i),keys):advice(i))+'</p>','grow'),
    act('drill:'+i,prompt,!ok&&i!==5?'hot':''))
  }).join('')
  return frame('老榆练功坪',row('spread gym-top',tag('临时开放全部基础招式，退出后恢复原状态。','dim'),tag('练习最高　'+rec.peak+' 连击','gold'))+
   list+actions(active?act('home','结束练习','blue'):'',act('close',active?'继续练习':'返回',active?'hot':'')),'gym-frame')
 }
 matchPause(){
  const m=this.c.match
  return frame('稍作休息','<p>可以从头再来，或回到风炉城喷泉。<br>中途离开不记录本次成绩。</p>'+
   actions(act('home','回风炉城'),act('compete:'+m.kind+':'+m.grade,'重新开始','blue'),act('close','继续','hot')),'short-frame')
 }
 matchResult(){
  const r=this.c.match,p=r.actual,v=statsOf(p)
  const gift=r.promise?row('flex gift',gearIcon(r.promise,p.k,43),div(label(r.promise)+'<p class="small">岑把那枚缺了口的铜扣，亲手扣在你的衣领上。</p>')):''
  if(!r.isRace){
   const log=r.duel
   const line=r.missed?'深呼吸，别急。等你休息好了我们再来。':r.won?(p.notched?'“我可没输。木剑上写着呢，三十七比三十七。”<br>岑把刀子藏到了背后。':'“这道归你。”岑把小刀递过来。<br>木剑上还留着一个空位。'):'岑向你伸出手。“上回是你把我拉起来的。这回轮到我了。”'
   return frame('木剑切磋　·　'+(r.grade?'全力一战':'点到为止'),
    row('flex meet-name',npcFace(16,111),div('<h2>'+(r.missed?'平局':r.won?'切磋获胜':'惜败')+'</h2><p>'+line+'</p>'))+
    div(row('spread',tag('交手　'+sprintClock(r.elapsed),'pale'),tag('最高　'+r.c.p.peak+' 连击','gold'))+
     row('spread small',tag('破甲 '+log.cut+' 次　　极限闪避 '+log.dodges+' 次','cyan'),tag((r.top?'新纪录　':'最快　')+sprintClock(v.swift),'dim'))+
     (r.award?tag('首次获胜　+'+r.award+' 金','gold small'):'')+gift,'pane meet-results')+
     actions(act('home','回风炉城'),act('compete:duel:'+r.grade,'再战一场','blue'),r.won&&!p.notched?act('carve','接过刻刀','hot'):act('home:book','和岑聊聊','hot')),'meet-frame',false)
  }
  const salute=r.missed?'岔路太多了，我们回去再跑一次吧。':r.won?'又比我先到。你刚才回头的那一下，和小时候一模一样。':'我就说吧，这七年我也没白练。慢慢来，这回不赶时间。'
  return frame('西桥赛跑　·　'+(r.grade?'全力以赴':'旧日的路'),
   row('flex meet-name',npcFace(16,118),div('<h2>'+(r.missed?'离开赛道':r.won?'率先到达':'抵达西桥')+'</h2><p>'+salute+'</p>'))+
   div(row('spread',tag(esc(p.name)),tag(sprintClock(r.elapsed),'gold'))+row('spread',tag('岑'),tag(sprintClock(r.rivalTime),'cyan'))+
    '<hr>'+row('spread small',tag('踏风 '+r.leaps+' 次　'+(r.award?'首次完成 ＋'+r.award+' 金':'') ,'pale'),tag((r.top?'新纪录　':'最快　')+sprintClock(v.fast),'gold'))+gift,'pane meet-results')+
   actions(act('home','回风炉城'),act('compete:race:'+r.grade,'再跑一趟','blue'),act('home:book','和岑聊聊','hot')),'meet-frame',false)
 }
 ending(){
  let p=this.p,str=p.choices[0]?'“我替你们留了门。”　洛笺把钥匙放在桌上。':'“这就去找他。”　你还记得自己说过的第一句话。'
  const playtime=Math.floor(p.played/60)+' 分 '+Math.floor(p.played%60)+' 秒'
  return '<div class="reunion-art"></div><div class="endpaper">'+
   div('✦　终 章　·　回 邮　✦','end-mark')+
   '<h2>明天见，'+esc(p.name)+'。</h2><p>'+str+'<br>'+endingDetail(p)+'<br>明早邮车发车的时候，你和岑都会在。</p>'+
   div('Lv.18　'+jobName(p)+'　　　最高 '+p.peak+' 连击','end-score')+
   div('行程 '+playtime+'　　　找到 '+p.post.length+' / 12 封旧信','end-score')+
   row('flex end-back',act('close',this.d.returnTo?'收好旧信':'回到树屋','hot big'),tag('岑在风炉城喷泉边等你。','small'))+'</div>'
 }


 gate(){return atlasGate(this)}
 clear(){
  const p=this.p,r=this.c.run,h=r.chosen,opened=h>=0,e=r.cards[h]
  const a=assess(r)
  const breakdown=a.score===r.score?'<div class="rate-split">'+appraisal.map(([key,max,hint],i)=>
    '<div data-tip="'+hint+'"><span>'+key+(i===3?' '+a.n+'/'+r.graph.rooms.length:'')+'</span><b>'+a.values[i]+'</b><i style="--fill:'+100*a.values[i]/max+'%"></i></div>').join('')+'</div>':''
  const heirloom=r.prize.heirloom?p.bag.find(e=>e.id===r.prize.heirloom&&e.relic===raidRelic(r.id)):null
  const extra=a.score===r.score&&a.boost?'　评级金币 +'+round(a.boost*100)+'%':''
  let backs=r.cards.map((o,i)=>tile('prize:'+i,(opened?
   gearIcon(o,p.k,51)+'<b style="color:'+rarity[o.tier]+'">'+esc(adjective(o))+'</b><small>Lv.'+o.lv+'　'+ranks[o.tier]+'</small>':
   motif('award',0,82,'letter-reward')+'<span class="flip-n">'+(i+1)+'</span>'),'reward-card '+(opened?'reveal '+(h===i?'selected':'missed'):(i===(this.d.cursor??0)?'pointed':'')),opened?'aria-disabled="true"':'aria-label="翻开第'+(i+1)+'张牌"')).join('')
  const link=r.gran==null?'':greenPromotion(p)&&!p.job?act('forestJob','前往转职','hot big'):act('nextGrove',r.gran===7?'返回格兰之森':'下一站 · '+greenRoad[r.gran+1].name,'hot big')
  let next=opened?actions(act('repeat','再次挑战'),act('leave','返回地面',link?'':'hot big'),link):div(this.app.settings.touch?'点选一张牌，领取战利品。':'按 1 — 4 或点击翻开一张牌，领取战利品。','center gold flip-info')
  return frame('地下城通关　·　'+r.gate.name+'　'+difficulties[r.hard],
   row('spread score-row',div('<i>RANK</i><strong style="--stamp:var(--letter'+r.grade+')">'+r.grade+'</strong>','grade'),div(
   header('<h2>'+motif('victoryLine',1,23,'small-trophy')+'通关评价</h2>',tag((r.hard?'难度 +'+r.hard*17+'　':'')+(r.revives?'复活 −'+r.revives*108+'　':'')+r.score+' 分　'+(r.record?'新纪录！':'')))+
   row('spread small',tag('用时 '+seconds(r.time),'pale'),tag('击杀 '+r.kills,'pale'),tag('最高 '+r.peak+' 连击','cyan'),tag('受击 '+r.hurt+' 次','pale'))+
   '<hr>'+tag(rewardText(r.prize)+(r.first?'　复苏羽毛 ×1':'')+extra,'gold small')+
    (heirloom?row('flex relic-gain',gearIcon(heirloom,p.k,28),tag('领主遗物','pale'),label(heirloom),tag('已放入背包','dim small')):''),'grow'))+breakdown+
   (r.story||r.first?div(r.gate.last||raidEnd[r.id].join(' '),'raid-text pane'):'')+
   row('mid cards '+(opened?'redeemed':'facedown'),backs)+
   (opened?row('mid card-pick',tag('获得','dim'),label(e),tag('　评分 '+power(e)+'　已放入背包','small')):'')+
   next,'clear-frame '+(opened?'paid':'ready'),false)
 }
 retreat(){
  return frame('离开地下城','<p>将回到「'+this.c.run.gate.name+'」的入口。已经拿到的战利品和经验会保留，本次房间进度会重置。</p>'+actions(act('close','继续战斗','hot'),act('leave','离开','red')),'short-frame')
 }
 dead(){
  const p=this.p,c=this.c
  return frame('暂时倒下了',div('<p>旧路还有灯，风还没有停。</p><hr>'+
   tag('使用复苏羽毛原地复活，恢复全部生命和魔力。','pale')+'<p>剩余复苏羽毛　'+tag('× '+p.revive)+'</p>'+
   '<p class="dim">也可以免费返回'+stones[p.home].name+'。'+(c.run?'将离开地下城。':'')+'</p>','center')+
   actions(act('revive:0','返回驿灯'),act('revive:1','原地复活','hot',disabled(!p.revive))),'short-frame',false)
 }
 party(){return enlist(this.app)}
 pause(){
  let p=this.p,r=this.c.run
  const v=this.app.vault,slot=this.app.slot,f=v.conflicts.has(slot),to=f?v.free():-1
  const help=f?'另一窗口已写入此角色位。请导出本窗口进度。'+(to>=0?'<br>'+act('branch','另存到 0'+(to+1)+' 号位','mini blue'):''):v.error?'进度仅在本窗口，请在离开前导出档案。':'自动保存到当前浏览器。换电脑前，请先导出。'
  return frame('冒险选单',
   row('mid pause-id',face(p.k,55),div('<b>'+esc(p.name)+'</b><p class="gold small">'+nameFor(p)+'</p>'),tag('行程　'+seconds(p.played),'dim small'),act('window:party',p.partner?'同行中 F2':'组队 F2','blue mini'))+
   div([['bag','装备背包'],['skills','技能修习'],['map','地图'],['log','冒险手记'],['options','系统设置'],['help','操作指引']].map(([k,t],i)=>act('window:'+k,icon([0,1,2,3,4,8][i],21)+t)).join('')+act('save','马上存档')+act('export','导出档案','blue'),'pause-grid')+
   row('mid pause-track',tag('♫','gold'),'<span data-playing>'+esc(this.app.desk?.listening||'内置配乐')+'</span>',act('archive','素材导入','mini'))+
   (this.app.settings.touch?'':row('mid',act('capture','F3　锁定鼠标并继续游戏 · 360° 转向','blue mini')))+
   '<p class="dim small center">'+help+(r?'<br>返回标题后可从当前房间继续。离开地下城会重置本次进度。':'')+'</p>'+
   actions(act('title','返回标题'),act('photograph','纪念照 F8'),r?act('window:retreat','离开地下城','red'):this.c.battle?'':act('window:gym','练功坪','blue'),act('close','继续游戏','hot')),'pause-frame')
 }
 help(){
  let p=this.p,classic=this.app.arcade
  let line=(s,t)=>row('spread command',s.split(' ').map(keycap).join(' '),tag(t,'pale'))
  let a=[classic?['↑ ↓ ← →','方向键移动，长按奔跑']:['W A S D','或方向键移动，长按奔跑'],['F3 Alt','360° 转向 / 释放光标，滚轮调距'],['F4 Home','切换右键拖动 / 镜头回正'],['Tab','锁定或解除锁定，鼠标中键也可'],['V F8','背后自由视角或横版怀旧 / 留影'],['F2','组队 / 同屏双人'],[classic?'Enter':'F','交谈、进地下城，空格翻页'],['B N','背包 / 技能'],['M P','地图 / 冒险手记'],['Y','按评分穿戴最佳装备'],[classic?'/ Esc':'H Esc','操作指引 / 菜单与返回']]
  let b=[['X J','或鼠标左键，按住连续攻击'],['C 空格','挑空后跟跳，按住 X 追击三次'],['Shift','闪避或双按方向，接 X '+pursuits[p.k].name],['Z K',skillName(p,0)+(this.app.input.mouse.auto&&!this.app.lens.side?' · 右键挑空':' · 浮空')],['E L','Lv.2　'+skillName(p,1)+' · 追击'],['Q U','Lv.3　'+skillName(p,2)+' · 聚怪'],['R I','Lv.6　'+skillName(p,3)+' · 破甲'],['T O','Lv.10　'+skillName(p,4)+' · 斗志'],[keys[5],'Lv.18　'+skillName(p,5)],['1 – 5','红药 / 蓝药 / 羽印 / 面包 / 烤肉']]
  if(classic)for(let i=0;i<5;i++)b[3+i][0]=keys[i]+' '+b[3+i][0].charAt(0)
  const touch=this.app.settings.touch
  if(touch){
   a=[['摇杆','左侧推动移动，持续推动奔跑'],['滑动','右侧转镜头，双指捏合拉远'],['锁','切换锁定目标或解除锁定'],['交互','交谈、调查、进地下城'],['台词','轻点文字继续对话'],['头像','查背包，推荐穿戴自动换装'],['技能书','升级技能，点亮被动'],['小地图','设置目的地，查看驿灯'],['任务栏','查任务、信件和收藏'],['齿轮','设置、组队、拍照、存档']]
   const labels=['攻','跃','闪','1','2','3','4','5','6','补给']
   b=b.map(([k,s],i)=>[labels[i],i===0?'长按连续攻击':i===1?'挑空后跟跳，按住攻追击三次':i===2?'闪避，接攻使出'+pursuits[p.k].name:s])
  }
  const grapple=holds[p.k]
  b.splice(3,0,[touch?'擒':classic?'Enter':'F',grapple.name+' · 近身投技'+(touch?'':'　← → Z')])
  const col=(heading,rows)=>div('<h3>'+heading+'</h3>'+rows.map(pair=>line(...pair)).join(''),'pane commands grow')
  return frame('冒险家指南',row('flex guides',col('探索与界面',a),col(jobName(p)+'　战斗',b))+
   (touch?'<p class="help-foot">照着技能图标左上角的数字，点 3 聚怪，接 1 挑空，最后点 2 追击。敌人身上亮起金光时有霸体，先打空架势条。<br>补给在技能栏左侧，点红药补血，点蓝药补魔，羽印可在脱战后回城。命中后趁图标发亮接技能，伤害提高 16%。</p>':'<p class="help-foot">从 '+keycap('Q')+' 聚怪开始，接 '+keycap('Z')+' 浮空，再用 '+keycap('E')+' 追击。敌人身上亮起金光时有霸体，先打空架势条。<br>命中后趁图标发亮接技能，伤害提高 16%，命中回 3 MP。↓ → Z 手动出招，冷却缩短 8%。</p>')+
   row('spread',tag('点亮驿灯，脱战后可免费传送。','cyan'),this.c.run||this.c.battle?'':act('window:gym','老榆练功坪','blue'),act('window:options','调整操作'),act('close','知道了','hot')),'guide-frame')
 }


 items(op,i,t,e){
  const a=this.app,p=this.p,c=this.c,d=this.d,sel=this.current
  if(op!=='clearBag')d.sure=false
  if(op!=='sell')d.confirm=null
  if(op!=='smith')delete d.result
  const firstOnPage=()=>{
   const n=a.modal==='forge'?28:40,items=this.stockList()
   d.page=clamp(d.page||0,0,max(0,Math.ceil(items.length/n)-1))
   d.id=items[d.page*n]?.id||p.equip[0].id
   d.pot=null
  }
  switch(op){
   case 'select':d.select=i;d.pot=null;delete d.result;break
   case 'item':d.id=i;d.pot=null;d.confirm=null;delete d.result;break
   case 'use':if(c.used(i))a.close();return true
   case 'pot':d.pot=i;break
   case 'mode':d.attr=!!i;break
   case 'resetSearch':
    d.tier=d.filter=d.sorting=d.page=0;d.find='';firstOnPage();break
   case 'filter':
    d.filter=i;d.page=0;firstOnPage();break
   case 'sheet':
    d.page=i;firstOnPage();break
   case 'reclaim':
    return a.open('recycle',{returnTo:'bag',backData:d,ids:new Set()})||true
   case 'salvage-tier':{
    let options=matching(p,d.backData||{}).filter(e=>surplus(p,e,2)&&e.tier===i)
    const remove=options.every(e=>d.ids.has(e.id))
    for(const o of options)if(remove)d.ids.delete(o.id);else d.ids.add(o.id)
    d.check=false;break
   }
   case 'scrap':if(d.ids.has(i))d.ids.delete(i);else d.ids.add(i);d.check=false;break
   case 'salvage':
    if(!d.check){d.check=true;break}
    { const v=c.salvage(d.ids)
     if(v)a.notify('已分解 '+v.count+' 件装备，获得 '+v.ore+' 份初辉矿石。')
     this.back();return true
    }
   case 'order':d.sorting=0;d.page=0;p.bag.sort((q,r)=>q.slot-r.slot||power(r)-power(q));firstOnPage();c.save();break
   case 'best':c.best();if(!p.equip.includes(sel))firstOnPage();break
   case 'pin':
    if(!sel)return true
    sel.pin=!sel.pin;c.save();if((d.filter===6||d.find)&&!sel.pin&&!this.stockList().includes(sel))firstOnPage();break
   case 'equip':if(c.equipItem(i))a.notify('已装备　'+adjective(sel),'#aff5d4');d.confirm=null;break
   case 'sell':
    if(!sel||sel.pin||sel.id!==i||p.equip.includes(sel))return true
    if((sel.tier>=2||sel.plus||sel.relic!=null)&&d.confirm!==i){d.confirm=i;break}
    if(c.sell(i)){a.notify('已出售　'+adjective(sel)+'　+'+sale(sel)+' 金币');firstOnPage()}
    d.confirm=null;break
   case 'clearBag':{
    const candidates=this.stockList().filter(o=>surplus(p,o))
    if(!candidates.length)break
    if(!d.sure||candidates.length!==d.sure.size||!candidates.every(o=>d.sure.has(o.id))){d.sure=new Set(candidates.map(o=>o.id));break}
    const gold=p.gold
    c.sortSell(d.sure);d.sure=false;firstOnPage()
    if(gold<p.gold)a.notify('整理完毕，获得 '+(p.gold-gold)+' 金币。')
    break
   }
   case 'learn':c.learn(i);break
   case 'reset':
    if(!d.reset){d.reset=true;break}
    c.resetSkills();d.reset=false;a.notify('已返还技能点');break
   case 'buy':
    if(c.buy(i,+t))a.notify('购买成功　'+shopNames[i]+' ×'+t)
    break
   case 'purchase':
    if(c.buyGear(i))a.notify(a.settings.touch?'已购买，点头像查看装备。':'已购买，按 B 查看装备。')
    break
   case 'smith':
    if(sel){
     if(a.stage.working&&a.stage.workshop.knock)return true
     if(d.fitting){d.fitting=false;a.redraw()}
     delete d.result
     const ok=c.smith(sel,(res,report)=>a.stage.workshop.start(a,res,report))
     if(ok!=null)return true
     d.result=null
    }
    break
   default:return false
  }
  a.redraw();return true
 }
 attributes(){
  const p=this.p,s=p.stat
  return div(row('flex',face(p.k,58),div('<h3>'+esc(p.name)+'</h3>'+tag(nameFor(p),'dim small')))+
   row('spread quick-vitals',tag('HP　'+Math.ceil(p.hp)+' / '+s.hp,'down'),tag('MP　'+Math.ceil(p.mp)+' / '+s.mp,'cyan'))+
   meter(p.lv===18?1:p.exp/need(p.lv),'linear-gradient(#d7d374,#f2ac2e)',p.lv===18?'MAX':'EXP　'+p.exp+' / '+need(p.lv))+
   div(['atk','def','crit','speed','haste'].map(k=>row('spread',tag(statLabels[k],'dim'),tag((k==='speed'?'+':'')+s[k]+(['crit','speed','haste'].includes(k)?'%':''),'pale'))).join(''),'actor-attrs')+
   '<hr>'+row('spread',tag('复苏羽毛','dim'),tag('× '+p.revive,'pale'))+row('spread',tag('已穿戴评分','dim'),tag(p.equip.reduce((n,e)=>n+power(e),0))),'stats-pane pane')
 }
 equipment(e,compare){
  let p=this.p
  return div(row('flex sample-title',gearIcon(e,p.k,51),div(label(e)+'<p class="small dim">'+ranks[e.tier]+'　'+(e.slot?slotNames[e.slot]:classes[p.k].weapon)+'　Lv.'+e.lv+'</p>'))+
   '<hr>'+statistics(e,compare)+
   row('spread appraisal',tag('装备评分　'+power(e)),compare?tag((power(e)>power(compare)?'+':'')+(power(e)-power(compare)),power(e)>power(compare)?'up':'down'):'')+
   (e.plus?tag('强化等级　+'+e.plus,'small cyan'):'')+
   (e.pin?tag(' ◆ 已锁定','small gold'):'')+inscription(e),'equip-detail'+(e.relic!=null?' has-inscription':''))
 }
 equipped(){
  const p=this.p
  return div(p.equip.map((e,i)=>tile(e?'item:'+e.id:'none',e?gearIcon(e,p.k,43):tag(slotNames[i],'dim small'),'worn '+(e?.id===this.d.id?'chosen':''),e?'data-tip="gear:'+e.id+'" aria-label="'+slotNames[i]+'"':'disabled')).join(''),'worn-row')
 }
 stockList(){
  return matching(this.p,this.d)
 }
 storage(small=false){
  const p=this.p,d=this.d
  const cols=small?7:8,size=small?39:42,slots=cols*(small?4:5)
  const matches=this.stockList(),total=max(1,Math.ceil(matches.length/slots))
  let idx=d.page=clamp(d.page||0,0,total-1)
  const group=matches.slice(idx*slots,(idx+1)*slots)
  let list=group.map(e=>{
   let up=power(e)>power(p.equip[e.slot])
   return tile('item:'+e.id,gearIcon(e,p.k,size)+(up?'<u>▲</u>':''),'grid-item '+(e.id===d.id&&d.pot==null?'chosen':''),'data-tip="gear:'+e.id+'" aria-label="'+esc(adjective(e))+'"')
  }).join('')
  const n=max(0,slots-group.length)
  let keys=['全部',...slotNames,'锁定','提升']
  let tabs=keys.map((v,i)=>tile('filter:'+i,v,'gear-kind '+(i===(d.filter||0)?'on':''))).join('')
  let prev=(idx-1+total)%total,after=(idx+1)%total
  const ctrls=row('spread filters',row('flex kinds',tabs),row('flex page-turn',
   tile('sheet:'+prev,'◂','turn-sheet',disabled(total<=1)),tag((idx+1)+'/'+total,'count'),tile('sheet:'+after,'▸','turn-sheet',disabled(total<=1))))
  if(!small&&!matches.length)return ctrls+div(narrowed(d)?'没有找到相符的装备。'+act('resetSearch','清除筛选','mini'):'行囊里还没有备用装备。','gear-shelf empty-search')
  return ctrls+page(div(list+'<i class="empty-slot"></i>'.repeat(n),'bag-grid'),'gear-shelf')
 }
 bag(){
  const d=this.d,p=this.p
  let e=this.current
  if(!e){const list=this.stockList();e=list.find(x=>power(x)>power(p.equip[x.slot]))||list[0]||p.equip[0];d.page=max(0,Math.floor(list.indexOf(e)/40))}
  d.id=e.id
  let worn=p.equip.includes(e),other=worn?null:p.equip[e.slot]
  let detail=d.pot!=null?div(potionArt(d.pot,potIcons[d.pot],61)+div(potionTip(p,d.pot),'pot-details')+act('use:'+d.pot,'使 用','hot',disabled(!p.cons[d.pot])),'chosen-pot center'):
   this.equipment(e,other)+
   div(row('mid',act('pin',e.pin?'解锁':'锁定','mini'),worn?tag('已穿戴','up'):act('equip:'+e.id,'装 备','hot',disabled(e.lv>p.lv)))+
    (!worn?row('mid',act('sell:'+e.id,(d.confirm===e.id?'确认出售':'出售')+'　'+sale(e)+' 金',d.confirm===e.id?'red':'mini',disabled(e.pin))):''),'gear-btns')
  let potBar=potIcons.map((id,i)=>tile('pot:'+i,potionArt(i,id,39)+tag('×'+p.cons[i],'small'),'pack-pot '+(d.pot===i?'chosen':''),'data-tip="pot:'+i+'"')).join('')
  const matches=this.stockList(),extra=matches.filter(e=>surplus(p,e)),filtered=narrowed(d)
  return frame('角色　·　装备背包',
   row('spread bag-head',row('flex bag-modes',act('mode:0','试穿',d.attr?'mini':'mini on'),act('mode:1','属性',d.attr?'mini on':'mini')+act('atelier','衣柜','mini blue'),tag('Lv.'+p.lv+' '+jobName(p),'small gold')),tag('随身行囊　'+p.bag.length+' 件'+(filtered?'　·　筛选后 '+matches.length+' 件':''),'pale'),cash(p))+
   row('flex pack',div((d.attr?this.attributes():modelCard(d.pot!=null||worn?'当前装束':'预览　'+esc(adjective(e))))+this.equipped(),'bag-actor'),div(finder(d)+div(this.storage()+row('spread potbar',potBar),'bag-results'),'grow satchel'),div(detail,'pane gear-sample'))+
   row('spread bag-bottom',row('flex',act('order','整理'),act('best',(this.app.settings.touch?'':keycap('Y'))+' 推荐穿戴','hot')),div(d.sure?'出售 '+extra.length+' 件，共 '+extra.reduce((s,v)=>s+sale(v),0)+' 金。':'仅出售'+(filtered?'筛选结果':'背包')+'中多余的普通、精良白板（'+extra.length+' 件）。','small dim'),act('reclaim','分解装备','blue'),act('clearBag',d.sure?'确认出售':'批量出售',d.sure?'red':'',disabled(!extra.length))),'bag-frame')
 }
 wardrobe(){
  const p=this.p,d=this.d
  d.weave??=p.weave?.slice()||freshDyes()
  const [main,hair,pack]=d.weave,selected=cases[pack],ready=selected[3](p)
  const swatches=(label,j,set,value)=>row('spread tailor-label','<b>'+label+'</b>',tag(set[value][0],'pale'))+
   div(set.map(([name,base,trim],i)=>{
    const fill=i?'linear-gradient(132deg, '+style(base)+' 49%, '+style(trim??base)+' 52%)':'var(--wood) center/113px'
    return tile('bolt:'+j+':'+i,'<i style="background:'+fill+'">'+(i===0?'原':i===value?'◆':'')+'</i>','weave-swatch '+(value===i?'sel':''),'aria-label="'+label+' '+name+'" title="'+name+'"')
   }).join(''),'weave-colors')
  const backs=cases.map(([title,,,isOpen],i)=>{
   const item=i===3?'<i class="weave-orbit">✦</i>':i?atlas('heraldry',[0,1,0,0,2,3][i],34,2):'<i class="no-gear">—</i>'
   return tile('bolt:2:'+i,item+'<span>'+title+'<small>'+(isOpen(p)?'可穿戴':'可试穿')+'</small></span>','wearable '+(i===pack?'sel':'')+(isOpen(p)?'':' shut'))
  }).join('')
  const feature=div(swatches('衣料',0,bolts,main)+swatches('发色',1,strands,hair)+row('spread tailor-label','<b>背饰</b>',tag('预览不消耗材料','dim small'))+
   div(backs,'pack-swatches')+div('<strong>'+selected[0]+'</strong><p>'+selected[1]+'</p>'+tag(ready?'已取得':'取得方式　'+selected[2],ready?'mint':'gold'),'weave-tip'),'dye-catalog')
  return frame('旅人衣柜',row('mid dressing',div(modelCard(classes[p.k].name)+row('mid',act('face:0','正面','mini'),act('face:1','背面','mini')),'dye-studio'),feature)+
   row('spread drawer-foot',act('unweave','恢复原色'),tag('只改变外观，属性保持不变。','dim small'),row('flex',act('close','取消'),act('wear','穿戴','hot',disabled(!ready)))),'dyes-frame')
 }
 recycle(){
  const p=this.p,d=this.d
  const pool=matching(p,d.backData||{}).filter(e=>surplus(p,e,2))
  const list=pool.filter(e=>d.ids.has(e.id))
  const ores=list.reduce((n,e)=>n+scrapYield(e),0)
  const types=[0,1,2].map(k=>{
   const all=pool.filter(e=>e.tier===k),marked=all.filter(e=>d.ids.has(e.id))
   return act('salvage-tier:'+k,(all.length===marked.length&&all.length?'取消':'全选')+ranks[k]+'　'+marked.length+'/'+all.length,'mini',disabled(!all.length))
  })
  const body=pool.length?pool.map(e=>{
   const chosen=d.ids.has(e.id)
   return tile('scrap:'+e.id,gearIcon(e,p.k,38)+div(label(e)+div('Lv.'+e.lv+'　评分 '+power(e)+'　→　矿石 ×'+scrapYield(e),'small dim'),'grow')+
    tag(chosen?'✓':'','slot-check'),'scrap-item flex '+(chosen?'recycle-on':''),'data-tip="gear:'+e.id+'"')
  }).join(''):div('没有符合条件的装备。','empty-recycle dim center')
  return frame('锻造工坊　·　装备分解',
   row('spread',row('flex recycle-types',...types),cash(p))+
   '<p class="small pale">'+(narrowed(d.backData||{})?'沿用背包筛选。':'')+'只列出评分不高于已穿戴装备的物品。已锁定、已强化、遗物、远古和传说装备不会被分解。</p>'+
   page(body,'recycle-grid')+
   row('spread recycle-foot',div('已选　'+list.length+' 件　　　可获得　'+tag('初辉矿石 ×'+ores,'gold')+div(d.check?'分解后不能恢复所选装备。请确认。':'点击物品可以逐件选取或取消。',d.check?'down small':'dim small')),
    actions(act('close','返回行囊'),act('salvage',d.check?'确认分解':'分解所选',d.check?'red':'hot',disabled(!list.length)))),'recycle-frame')
 }
 skills(){
  const p=this.p,d=this.d,k=p.k,n=d.select??0,s=p.skill[n],pass=n>=6
  const name=i=>i<6?skillName(p,i):i===6?'武器修习':'坚韧体魄'
  const list=p.skill.map((lv,i)=>tile('select:'+i,
   skillIcon(p,i,42)+div(row('spread',tag(name(i),'pale'),i>=6?tag('被动','small dim'):keycap(this.app.settings.touch?i+1:keys[i]))+
   (lv||i>=6?row('spread',tag('Lv.'+lv+' / 5','small dim'),div('<i class="filled"></i>'.repeat(lv)+'<i></i>'.repeat(5-lv),'skill-gems')):tag(i===5?'转职习得':'Lv.'+unlock[i]+' 习得','small dim')),'grow'),
   'flex skill-box '+(n===i?'chosen ':'')+(!lv&&i<6?'locked':''))).join('')
  const next=pass?n===6?'攻击 +'+(4.2*(s+1)).toFixed(1)+'%':'生命 +'+(6.4*(s+1)).toFixed(1)+'%':
   '伤害 '+(100+13.7*s).toFixed(1)+'%　冷却 '+cdFor({...p,skill:p.skill.map((v,i)=>i===n?v+1:v)},n).toFixed(1)+' 秒'
  const open=pass||s
  let detail=n===8?'':row('flex',skillIcon(p,n,64),div('<h3>'+name(n)+'</h3><p class="small dim">'+(open?'等级　'+s+' / 5':'尚未习得')+'</p>'))+
    '<hr>'+div(skillsTip(p,n,this.app.settings.touch),'skill-text')+ (pass||!s?'':tag('基础伤害倍率　'+(100+13.7*(s-1)).toFixed(1)+'%','pale small'))+
    div(open?(s>=5?'已精通':'下一级　'+next):n===5?'完成十八级转职后习得':'升级至 '+unlock[n]+' 级自动习得','grow-to')+
    row('mid',act('learn:'+n,s>=5?'已满级':s===0&&pass?'学习　1 SP':'升级　1 SP','hot',disabled(!open||s>=5||!p.sp)))
  const grab=holds[k],touch=this.app.settings.touch,gkey=touch?'擒':this.app.arcade?'Enter':'F'
  const innate=tile('select:8',keycap(gkey)+'　近身投技　<b>'+grab.name+'</b>','native'+(n===8?' chosen':''))
  if(!pass||n===8){
   const path=n===5&&!p.job
   const exhibit=path?{...p,job:d.path||1}:p
   if(path)derive(exhibit)
   const show=tile('slow','<canvas width="768" height="376" id="lesson"></canvas>'+tag(d.slow?'慢放　×0.5':'演示　×1','lesson-pace'),'lesson-window','aria-label="切换演示速度"')
   const capped=open&&s>=5
   detail=show
   if(n===8){
    detail+=div('<strong>'+keycap(gkey)+' '+grab.name+'</strong>　近身投技<p>'+grab.cue+'</p>'+
     div('不消耗魔力　冷却 '+grab.cd+' 秒','cyan')+
     (touch?'':'<div class="gesture-tip">指令　<b>← → Z</b>　冷却 −8%</div>')+
     '<p class="dim">可打断普通敌人的霸体。首领无法摔投，改为原地重击，削减架势。贴近人物或机关时优先交互。</p>','skill-text')
   }else{
    detail+=div(skillsTip(exhibit,n,touch),'skill-text')
    if(path){
     detail+=row('mid path-example',...[1,2].map(j=>act('sample:'+j,classes[k].jobs[j-1][0],j===exhibit.job?'blue':'')))
    }else{
     const boost=open&&!capped?'升级后　'+next:open?'已精通':'升级至 '+unlock[n]+' 级自动习得'
     detail+=div(boost,'grow-to')+row('mid',open?tag('倍率 '+(100+13.7*(s-1)).toFixed(1)+'%','pale small'):'',act('learn:'+n,capped?'已满级':'升级　1 SP','hot',disabled(!open||capped||!p.sp)))
    }
   }
  }
  return frame('技能修习',
    header(row('flex',face(k,42),tag(nameFor(p))),row('flex innate-link',innate,sp(p.sp)))+
    row('flex skill-book',div(list,'talents grow'),div(detail,'pane skill-card'))+
    row('spread skill-foot',act('hand',this.app.settings.hand?'搓招 · 开':'搓招 · 关',this.app.settings.hand?'blue':''),tag(this.app.settings.touch?'技能栏从左到右依次为 1 至 6。重置后主动技保留一级。':'方向键依次输入，左右可互换。重置后主动技保留一级。','dim small'),act('reset',d.reset?'确认重置':'重置技能点',d.reset?'red':'')),'skills-frame')
 }
 shop(){
  const d=this.d,p=this.p,c=this.c,n=d.o,isGear=d.tab==null?n.shop==='forge':d.tab===1
  let id=d.select??0
  const stock=isGear?c.stock():SHOP,e=stock[id]
  let list=stock.map((g,i)=>{
   const t=isGear?gearIcon(g,p.k,43):potionArt(i,[...potIcons,11,9][i],44)
   let name=isGear?label(g):tag(shopNames[i],'pale'),v=isGear?sale(g)*4:g.cost
   return tile('select:'+i,t+div(name+'<p class="small gold">'+v+' 金</p>','grow'),'store-tile flex pane '+(id===i?'chosen':''))
  }).join('')
  let detail
  if(isGear)detail=this.equipment(e,p.equip[e.slot])+actions(act('purchase:'+e.id,'购买　'+sale(e)*4+' 金','hot'))
  else{
   let held=id===5?p.ore:id===6?p.revive:p.cons[id]
   detail=div(atlas('loot',[...potIcons,11,9][id],57)+'<hr>'+(id<5?potionTip(p,id):'<strong>'+shopNames[id]+'</strong><p>'+(id===5?'铁匠用于强化装备的矿石。':'倒下后可原地复活一次。')+'</p>')+
    div('已持有　'+held,'dim')+actions(act('buy:'+id+':1','购买 1 份　'+SHOP[id].cost+' 金','hot'))+
    actions(act('buy:'+id+':5','购买 5 份　'+SHOP[id].cost*5+' 金')),'store-offer')
  }
  return frame('商店　·　'+n.name,
   header(nav(tab(0,'补给',isGear?1:0),tab(1,'装备',isGear?1:0)),cash(p))+
   row('flex stock',div(list,'stocklist grow'),div(detail,'pane store-detail'))+
   row('spread store-foot',tag('货架上的装备会随角色升级更换。','small dim'),act('window:bag','打开背包出售')),'shop-frame')
 }
 forge(){
  let p=this.p,d=this.d,e=this.current||p.equip[0],q=price(e),full=e.plus===10,next={...e,plus:min(10,e.plus+1)}
  d.id=e.id
  return frame('锻造铺　·　装备强化',
   header(tag('选择已穿戴或背包中的装备','pale'),cash(p))+
   row('flex forge',modelCard((d.fitting?'试穿　':(d.o?.name||'铁砧')+'　·　')+esc(adjective(e))).replace('◇　拖动旋转　◇',act('tryFit',d.fitting?'回到炉前':'试穿装备','mini')+'　拖动旋转'),div(this.equipped()+this.storage(true)+
     row('spread',act('window:shop','补充矿石'),tag('失败只消耗材料，装备不会降级。','dim small')),'forge-stock grow'),
    div(row('mid',gearIcon(e,p.k,49),tag('⟶'),gearIcon(next,p.k,49))+
    div(label(next),'center forge-name')+
    div(statistics(next,e),'smith-detail')+
    div(full?'已达到最高等级':row('spread',tag('强化成功率','dim'),tag(round(q.odds*100)+'%','up'))+
     row('spread',tag('所需材料','dim'),tag(q.gold+' 金　'+q.ore+' 矿石')),'smith-cost')+
     actions(act('smith',full?'已满级':'强化至 +'+(e.plus+1),'hot big',disabled(full)))+
     (d.result==null?'':div(d.result?'锻造成功！':'锻造失败','forge-result center '+(d.result?'gold':'warn'))),'pane anvil')),'forge-frame')
 }


 explore(op,i,t,e){
  let a=this.app,d=this.d,c=this.c,p=c.p,r=c.run
  if(op==='track'){
   c.track=i<0?null:i;c.auto=null;c.save()
   a.notify(i<0?'已追踪主线':'已追踪委托「'+side[i].title+'」')
   a.close();return
  }
  if(op==='unmark'){c.auto=null;a.redraw();return}
  if(op==='go'){
   if(c.run||c.battle||!p.known.includes(i))return
   a.close();c.travel(i);return
  }
  if(op==='post'){a.open('read',{o:notes[i],returnTo:'log',backData:d,review:true});return}
  if(op==='pos'){
   if(c.run||!d.dest)return
   c.auto=d.dest;a.close()
   a.notify('已标记「'+d.dest.name+'」　抵达后自动清除')
   return
  }
  if(op==='chart'){
   let rect=e.target.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*352-176,z=(e.clientY-rect.top)/rect.height*352-176
   if(r){
    let loc=r.graph.rooms.find(v=>Math.abs(v.grid[0]-r.graph.rows[0].length*.5+.5-x/d.scale)<.5&&Math.abs(v.grid[1]-r.graph.rows.length*.5+.5-z/d.scale)<.5)
    if(loc)d.room=loc
   }else{
    let list=[...stones,...gates,...amenities,...npcs.filter(o=>pending(p,o))]
    if(d.marks)list.push(...notes.filter(n=>!p.post.includes(n.i)),...coffers.filter(o=>!p.looted.includes(o.i)))
    if(c.pin)list.push(c.pin)
    const nearest=list.sort((a,b)=>dist(a,{x,z})-dist(b,{x,z}))[0]
    d.dest=dist(nearest,{x,z})<5.35?nearest:point(clamp(x,-166,166),clamp(z,-166,166),region(x,z))
    const index=[stones,gates,npcs,amenities].findIndex(list=>list.includes(d.dest))
    if(index>=0)d.tab=index
   }
  }else if(op==='dest')d.dest=[stones,gates,npcs,amenities][i][Number(t)]
  else if(op==='show')d.marks=!d.marks
  a.redraw()
 }
 map(){
  const {c,p,d}=this,r=c.run,canvas='<canvas id="chart" data-do="chart" width="1060" height="1060"></canvas>'
  if(r){
   let u=d.room||r.current
   let body=div(
    row('spread','<h2>'+r.gate.name+'</h2>',tag('Lv.'+r.level,'dim'))+
    div(difficulties[r.hard]+'　　　用时 '+seconds(r.time),'cyan')+
    '<hr>'+div('已探索　'+r.graph.rooms.filter(t=>t.done).length+' / '+r.graph.rooms.length,'pale')+
    div('击退魔物　'+r.kills+'　　　最高连击　'+r.peak,'small')+
    div('<h3>'+u.name+'</h3><p>'+u.label+'　'+(u===r.current?'当前位置':u.done?'已探索':'未探索')+'</p><p class="dim small">'+u.next.map(o=>o.name).join('　·　')+'</p>','pane room-notes')+
    '<p class="gold">'+c.trackText+'</p><p class="dim small">金框是你的房间。沿青绿箭头寻找首领，岔路可能有秘藏或泉水。消灭房里所有敌人后门才会打开。</p>'+
    row('spread','',act('window:retreat','离开地下城','red')),'atlas-panel dungeon-key')
   return frame('地下城地图',row('flex world-chart',canvas,body),'atlas-frame')
  }
  let n=d.dest||d.o||c.pin||stones[p.home]
  d.dest=n
  const list=d.tab||0,rs=[stones,gates,npcs,amenities][list]
  let places=rs.map((o,i)=>{
   if(!pending(p,o))return ''
   const type=list===0?p.known.includes(i)?'驿灯':'未点亮':list===1?'Lv.'+o.lv:list===3?shortRole[o.type]:o.role
   const td=tag(type,p.known.includes(i)&&!list?'cyan small':list===1?'warn small':'dim small')
   return tile('dest:'+list+':'+i,tag(o.name,'pale')+td+tag(round(dist(o,c.a))+' 米','small dim'),'quest-link map-link '+(o===n?'picked':''))
  }).join('')
  let lit=n.type==='stone'&&p.known.includes(n.i)
  let desc=n.type==='stone'?lit?c.battle?'脱战后可以传送':'已点亮 · 可免费传送':n.port?'靠近点亮，或 3 级回旅馆收信':'靠近驿灯即可点亮':n.type==='gate'?'Lv.'+n.lv+'　'+n.boss:n.type==='npc'?n.role:amenities.includes(n)?destinationHint(n):region(n.x,n.z)
  const side=div(
   nav(tab(0,'驿灯',list),tab(1,'地下城',list),tab(2,'人物',list),tab(3,'驿站',list))+
   page(places,'atlas-list atlas-'+list)+
   div(row('spread','<b>'+n.name+'</b>',tag(round(dist(c.a,n))+' 米','small dim'))+tag(desc,'cyan small')+
    row('spread',act('pos','标记位置','mini'),lit?act('go:'+n.i,'传送','hot mini',disabled(c.battle)):c.auto?act('unmark','清空标记','mini'):'')
   ,'pane mark-option')+
   div(tag('◆ 地下城','red-pin')+tag('◆ 任务','gold')+tag('◆ 驿灯','cyan')+tag('● 人物','up'),'legend')+
   row('spread',act('show',d.marks?'隐藏收集物':'显示收集物','mini'),tag(this.app.settings.touch?'点击地图查看地点':lit&&!c.battle?'↑↓ 选择　回车传送':'↑↓ 选择　回车标记','dim small')),'atlas-panel')
  return frame('旧邮路　·　世界地图',row('flex world-chart',canvas,side),'atlas-frame')
 }
 mapCanvas(){
  let g=$('#chart').getContext('2d'),{p,c,d}=this,r=c.run
  g.setTransform(2,0,0,2,0,0)
  let H=265,len=H/176
  const mark=(x,z,t,color='#ffefbc',w=14,stroke='#281520',h=2.9)=>{
   g.font='bold '+w+'px "Microsoft YaHei", sans-serif'
   g.textAlign='center';g.strokeStyle=stroke;g.fillStyle=color
   g.lineJoin='round';g.lineWidth=h
   g.strokeText(t,x,z);g.fillText(t,x,z)
  }
  if(r){
   let {rooms,rows,paths}=r.graph,step=min(88,472/rows.length)
   let X=u=>H+(u.grid[0]-(rows[0].length-1)/2)*step
   let Z=u=>H+(u.grid[1]-(rows.length-1)/2)*step
   d.scale=step/len
   for(let h of paths){
    g.beginPath();g.moveTo(X(h.a),Z(h.a));g.lineTo(X(h.b),Z(h.b));g.lineWidth=9;g.strokeStyle=h.a.done&&h.b.done?'#7e9c99':'#796855';g.stroke()
   }
   const selected=d.room||r.current
   for(let u of rooms){
    let x=X(u),z=Z(u),s=step*.359
    glyph(g,x,z,s,u===r.current?'#ae7139':u.done?'#346575':u.kind==='B'?'#9d2546':'#45394b',u===r.current?'#ffef99':u.done?'#91f5e4':'#b9a188',3)
    if(selected===u)g.strokeRect(x-s-3,z-s-3,2*s+6,2*s+6)
    mark(x,z+5,u.label,u.done?'#bcf5ff':'#ffe69b',14)
    if(u===r.current)you(g,x+(c.a.x-u.x)*step/31,z+(c.a.z-u.z)*step/31,PI+c.a.yaw)
   }
   return
  }
  g.drawImage(mapBase(),0,0,530,530)
  const X=o=>H+o.x*len,Z=o=>H+o.z*len
  for(let [x,z,t] of [[-104,-100,'霜眠岭'],[94,-121,'灼石原'],[-106,52,'风车坡'],[74,119,'向阳河滩'],[4,150,'榆铃林'],[-94,-39,'翳月密林'],[141,18,'东风崖'],[9,-65,'风蚀古道']]){
   mark(X({x}),Z({z}),t,'#503221',16,'#f2e1ac88',2.7)
  }
  for(let [x,z] of camps)glyph(g,H+x*len,H+z*len,2.6,'#b7382d','#582322')
  if(d.tab===3){
   for(let o of amenities)glyph(g,X(o),Z(o),4.461,'#ffbb63','#572a1c',3)
  }
  for(let o of npcs)if(pending(p,o))glyph(g,X(o),Z(o),3.1,'#76e066')
  for(let o of stones){
   let x=X(o),y=Z(o),lit=p.known.includes(o.i)
   glyph(g,x,y,6.6,lit?'#8ae8ff':'#a9a4a0','#251e2b',1)
   mark(x-(o.i===7?19:0),y+(o.i===7?-11:19),o.name,lit?'#d2fbff':'#ded4c8',13)
  }
  for(let o of gates){
   let x=X(o),y=Z(o)
   glyph(g,x,y,7.4,'#f74c7c','#53192e',1)
   mark(x+(o.i===1?12:0),y-12,o.name,'#ffc7cb',14)
  }
  if(d.marks){
   for(let o of notes)if(!p.post.includes(o.i))glyph(g,X(o),Z(o),3.62,'#f7f1d2','#692b1d',3)
   for(let o of coffers)if(!p.looted.includes(o.i))glyph(g,X(o),Z(o),3.48,'#e79d27','#703425',3)
  }
  let n=d.dest,t=c.pin
  if(t){
   g.save();g.strokeStyle='#fff08d';g.lineWidth=2.45;g.setLineDash([4,5]);g.beginPath()
   g.moveTo(X(c.a),Z(c.a))
   for(let o of c.route)g.lineTo(X(o),Z(o))
   g.stroke();g.restore()
  }
  if(t)glyph(g,X(t),Z(t),7,'#ffdf35','#8b4519',1)
  if(n){
   g.beginPath();g.arc(X(n),Z(n),12,0,2*PI);g.lineWidth=2.5;g.strokeStyle='#ffe585';g.stroke()
   g.lineWidth=1.2;g.strokeStyle='#8b3621';g.stroke()
  }
  you(g,X(c.a),Z(c.a),PI+c.a.yaw)
  glyph(g,27,43,13,'#692917','#f6df9d',2);mark(27,23,'北')
 }
 log(){
  const {d,c,p}=this,k=d.tab||0,j=d.select??(k===0?min(story.length-1,p.main):k===1?c.track??0:0)
  const tabs=nav(...['主线','委托','旧信 '+p.post.length+'/'+notes.length,'战绩','画册','图鉴',...(window.localLibrary?.leaves?['格兰之森']:[])].map((s,i)=>tab(i,s,k)))
  const item=(i,name,end)=>tile('select:'+i,tag(name,'pale')+end,'quest-link '+(i===j?'picked':''))
  let a='',b=''
  if(!k){
   const q=sceneFor(j,p),v=goal(q),done=j<p.main,r=rewardText(q.prize)
   a=story.slice(0,p.main+1).map((q,i)=>item(i,q.title,i<p.main?tag('已完成','small dim'):tag('进行中','gold small'))).join('')
   let description=q.kind==='talk'?q.lines.map((_,i)=>lineFor(p,q,i)).map((s,i)=>'<p>'+tag(s.startsWith('@')?esc(p.name):speakerAt(q,v,i).name,'cyan small')+'　'+esc(s.replace(/^@/,'').replaceAll('$',()=>p.name))+'</p>').join(''):
    q.kind==='clear'?raidLore[q.id]+(done?'<hr>'+raidEnd[q.id].join(' '):''):
    q.kind==='kill'?q.hint||'赶往'+region(v.x,v.z)+'，击退 '+q.total+' 只'+enemies[camps[q.camp][3]].name+'。':done?v.body:'前往'+region(v.x,v.z)+'调查「'+v.name+'」。'
   if(q.kind==='kill'&&this.app.settings.touch)description=screenCue(description)
   if(q.options&&done)description+='<p>'+esc(p.name)+'　'+q.options[p.choices[j]===1?1:0]+'</p>'+(p.choices[j]===1?'<p>'+q.options[2]+'</p>':'')
   if(!done&&q.kind==='talk')description='在'+region(v.x,v.z)+'找到'+v.role+v.name+'，'+(this.app.settings.touch?'点交互':'按 '+(this.app.arcade?'Enter':'F'))+' 与对方交谈。'
   b=tag(chapters[q.chapter])+'<h2>'+q.title+'</h2>'+
    (!done?div(objective(p),'cyan'):'')+
    page(description,'journal')+
    div(tag(done?'已完成':'任务奖励','dim small')+'　'+tag(r,'gold small'),'journal-prize')+
    (c.quest?actions(act('track:-1','追踪当前主线','hot')):actions(act('visit','标记岑的位置','hot'),act('window:ending','重温回邮')))
  }
  if(k===1){
   a=side.map((q,i)=>item(i,q.title,p.side[i]?.done?tag('完成','dim small'):p.side[i]?progress(p,q)>=q.total?tag('可交付','up small'):tag('已接受','cyan small'):tag('Lv.'+q.lv,'dim small'))).join('')
   let q=side[j],npc=npcBy[q.npc],done=p.side[j]?.done
   b=row('flex',npcFace(npc.look,65),div(npcName(npc)+'<h2>'+q.title+'</h2>'))+
    '<p>'+q.body+'</p><hr><p class="cyan">'+q.task+'　'+min(q.total,progress(p,q))+' / '+q.total+'</p>'+
    '<p class="small">'+(done?q.done:!p.side[j]?'前往'+region(npc.x,npc.z)+'找'+npc.name+'接取，需 '+q.lv+' 级。':progress(p,q)>=q.total?'找'+npc.name+'交付。':'达成目标后找'+npc.name+'交付。')+'</p>'+
    div(rewardText(q.prize),'gold journal-prize')+(done?tag('委托完成','up'):actions(act('track:'+q.i,p.side[j]?'追踪委托':'寻找委托人','hot')))
  }
  if(k===2){
   a=notes.map((o,i)=>item(i,p.post.includes(i)?o.name:'未寻回的信　'+String(i+1).padStart(2,'0'),tag(p.post.includes(i)?'收藏':'·',p.post.includes(i)?'cyan small':'dim'))).join('')
   const m=notes[j],found=p.post.includes(j)
   b=atlas('loot',14,49)+'<h2>'+(found?m.name:'那些没寄出的信')+'</h2>'+
    (found?'<p>'+m.body+'</p>'+div('—— '+m.sign,'small gold')+actions(act('post:'+j,'展开信纸','hot')):
    '<p>村口的信箱、废弃的渡口、雪松林里的灯旁，散落着许多旧信。</p><hr><p class="cyan">第 '+(j+1)+' 封的线索　'+region(m.x,m.z)+'</p><p class="dim">在地图中选择“显示收集物”，白色方块代表信件。旧邮袋用金色方块标记。</p>')
  }
  if(k===3){
   a=gates.map((o,i)=>item(i,'Lv.'+o.lv+'　'+o.name,tag(p.bests[i]?esc(p.bests[i].grade):'—'))).join('')
   const n=gates[j],best=p.bests[j]
   b=row('flex',bossFace(j,67),div('<h2>'+n.name+'</h2><p>'+n.boss+'</p>'))+'<p class="gold">通关 '+(p.clears[j]||0)+' 次　'+(best?'最高 '+best.score+' 分　'+esc(best.grade)+'　'+seconds(best.time):'尚未通关')+'</p><hr>'+
    '<p>讨伐 '+p.kills+' 只魔物　　最高 '+p.peak+' 连击<br>冒险时长 '+seconds(p.played)+'　　勇士级通关 '+(p.hard||0)+' 次<br>驿灯 '+p.known.length+' / '+stones.length+'　　旧邮袋 '+p.looted.length+' / '+coffers.length+
    '<br>委托完成 '+side.filter(s=>p.side[s.i]?.done).length+' / '+side.length+'</p>'
  }
  return frame('冒险手记',header(tabs,tag(p.main+' / '+story.length+'　主线已完成','dim small'))+
   (k===6?forestCards(d,p):k===5?fieldPage(d,c):k===4?albumPage(d,p):row('flex journal-cols',page(a,'quest-entries'),div(b,'pane entry-card grow')))+
   row('spread journal-bottom',tag(c.run?c.run.text:c.trackText,'pale small'),correspondence(p),act('panel:map',keycap('M')+' 打开地图')),'log-frame'+(k>=5?' field-frame':''))
 }
}


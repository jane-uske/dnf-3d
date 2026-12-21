import {V,PI,TAU,sin,cos,clamp,abs,max,min,floor,round,hypot,dist,diff,angle,smooth,rand,seconds} from './math.js'
import {inkNumber} from './folio.js'
import {cancelWindow} from './cancel.js'
import {keys,skillName,jobName,consumables,need,unlock,rankColor,cdFor,mpCost,potIcons} from './book.js'
import {keepSignsReadable} from './signwork.js'
import {enemyBands,addNumber,protect,floatWord,comboAnchor} from './legibility.js'
import {readout,paintLife,floatingMark,updateDisplay} from './marks.js'
import {challenge} from './challenge.js'
import {woodBadge} from './forest-book.js'
import {holds,quarry} from './throws.js'
import {screenCue} from './commands.js'
import {partnerKeys} from './duet.js'
import {IM} from './paint.js'
import {signatures} from './tactics.js'
import {remaining} from './parcels.js'
import {inset} from './cartography.js'
import {adjective} from './campaign.js'
import {region,gates,stones,npcs} from './valley.js'
import {side,progress,goal} from './story.js'
import {posts} from './postroad.js'
import {pending,notes,coffers,yardBoard,broadsheets,letterbox,oakDoor} from './places.js'
import {enemies} from './roster.js'
import {tile,playerMedal,motif,potionArt,bossFace,monsterFace,esc,icon,atlas,skillIcon,keycap,$,all,text} from './widgets.js'
export class Hud{
 constructor(app){
  this.app=app
  this.el=$('#overlay')
  this.cx=this.el.getContext('2d')
  this.numbers=[];this.events=[]
  this.clear()
 }
 size(){
  const scale=min(devicePixelRatio,1.621)
  this.W=this.app.W;this.H=this.app.H
  this.el.width=innerWidth*scale;this.el.height=innerHeight*scale
  this.cx.setTransform(this.el.width/this.W,0,0,this.el.height/this.H,0,0)
 }
 clear(){
  this.cx.clearRect(0,0,this.W||innerWidth,this.H||innerHeight)
  this.cards=[];this.print=null;this.lastFoe=null
  this.motion='';this.motionTime=0
  this.events.length=this.numbers.length=0
  this.challenge=null;this.title=null;this.changed=true;this.area=''
  this.age=this.riposte=this.room=this.saved=this.alert=this.level=this.red=this.crit=this.flash=0
 }

 get c(){return this.app.c}
 get p(){return this.app.p}
 get b(){return this.app.b}
 init(){
  let app=this.app
  this.changed=false;this.motionTime=0;this.feedbackTime=0;this.key='';this.last='';this.badges=''
  this.road=0;this.pin=null;this.popTimer=0
  app.ui.innerHTML='<div class="hud">'+
   floatingMark+'<div id="id-box"></div><div id="radar"><div id="radar-bg" data-do="press:map"><canvas width="326" height="326"></canvas></div><div class="compass">N</div>'+tile('press:map','榆铃村','region-name','id="sector-title" aria-label="打开地图"')+'<div class="sky-time" id="sky-time"></div></div>'+
   '<div id="mouse-control" hidden>'+tile('press:capture','点击锁定鼠标　F3','','aria-live="polite"')+tile('press:mouse','改用右键拖动','','hidden')+'</div>'+
   tile('press:log','<small id="track-label">主线</small><b id="track-name"></b><span id="track-text"></span><div id="track-note"></div>','tracker','aria-label="任务追踪"')+
   tile('press:log','','found-card','id="found-card" hidden')+
   '<div id="hud-foot"><div id="chat"></div><div id="menu-icons"></div><div id="actionbar"></div><div id="ruler"><div id="xp-bar"></div><em id="xp-note"></em></div></div>'+
   '<div id="prompt" data-do="press:talk"></div><div id="training" data-do="press:talk"></div><div id="boss-bar"></div><div id="buffs"></div><div id="action-feedback" hidden></div><div id="fps"></div><div id="touch"></div></div>'
  $('#hud-foot').closest('.hud').classList.toggle('heirloom',!!window.localLibrary?.leaves)
  $('#hud-foot').closest('.hud').classList.toggle('lodging',!!this.app.c.lodge)
  if(app.c.lodge){
   const unread=remaining(app.p)
   $('#sector-title').setAttribute('aria-label','旅馆服务')
   $('#radar').insertAdjacentHTML('beforeend','<div class="inn-shortcuts">'+
    tile('desk:strongbox',icon(6,32)+'<small>金库</small>','quick-room')+
    tile('desk:inbox',atlas('loot',14,32)+'<small>邮箱</small>'+(unread?'<em>'+unread+'</em>':''),'quick-room')+
    tile('desk:leave',icon(14,32)+'<small>出门</small>','quick-room')+'</div>')
  }
  this.mouseControl=$('#mouse-control')
  this.adversary=$('#adversary');this.marks=$('#reckon')
  this.stamp=$('#found-card')
  this.radar=$('#radar-bg canvas').getContext('2d')
  this.radar.setTransform(2,0,0,2,0,0)
  this.renderUI()
 }
 renderUI(){
  let c=this.c,p=this.p
  const title=playerMedal(p,56)+'<span><strong>'+esc(p.name)+'</strong><small>'+jobName(p)+'</small></span><b class="num">Lv. '+p.lv+'</b>'
  $('#id-box').innerHTML=tile('press:bag',title,'id-card')+'<div id="id-status"></div>'
  this.allies(c.b.party)
  let menu=[['bag','背包　B',0],['skills','技能　N',1],['map','世界地图　M',2],['log','任务、信件与图鉴　P',3],['pause','菜单　Esc',4]]
  $('#menu-icons').innerHTML='<div id="save-indicator"></div><span class="dial-cap">Lv. <b>'+p.lv+'</b></span>'+menu.map(([k,t,i])=>tile('press:'+k,(window.localLibrary?.leaves?'<span class="metal-key">'+[0,1,2].map(n=>motif('menuButtons',[0,3,2,1,4][i]*3+n,20)).join('')+'</span>':'')+icon(i,29)+(k==='skills'&&p.sp?'<em>'+p.sp+'</em>':''),'hud-menu','data-tip="'+t+'" aria-label="'+t+'"')).join('')
  const orb=(k,name)=>'<div class="orb '+k+'" data-tip="'+(k==='hp'?'生命值　按 1 喝红莓药剂':'魔力值　按 2 喝蓝露药剂')+'"><div class="glass"><div class="liquid" id="'+k+'-bar"></div></div><div class="orb-edge"></div><div class="orb-n"><b id="'+k+'-n"></b><i id="'+k+'-max">/ '+p.stat[k]+'</i></div><span>'+name+'</span></div>'
  let pots=potIcons.map((id,i)=>tile('press:'+['heal','mana','return','bread','meat'][i],
   potionArt(i,id,32)+'<i></i><small>'+(i+1)+'</small><b>'+p.cons[i]+'</b>','key-slot pot','data-tip="pot:'+i+'" aria-label="'+consumables[i]+'"')).join('')
  pots+=tile('press:pickup',icon(6,44)+'<small>\x60</small><b id="loose-count"></b>','key-slot loose','data-tip="拾取散落的战利品　\x60" aria-label="拾取战利品"')
  let skills=keys.map((key,i)=>{
   let l=p.skill[i]>0
   if(this.app.settings.touch)key=i+1
   return tile('press:'+i,skillIcon(p,i,44)+'<i></i><small>'+key+'</small><b>'+(l?'':'Lv.'+unlock[i])+'</b>','key-slot spell'+(l?'':' locked'),'data-tip="skill:'+i+'" aria-label="'+skillName(p,i)+'"')
  }).join('')
  $('#actionbar').innerHTML=orb('hp','HP')+'<div class="plate"><div class="fury"><div id="spirit"></div><b id="spirit-label"></b></div><div class="pot-row">'+pots+'</div><u></u><div class="spell-row">'+skills+'</div><button type="button" data-do="press:-2" id="hold-indicator" hidden><i></i><span></span></button><div id="dash-indicator"><i></i><span>闪避</span></div></div>'+orb('mp','MP')
  if(window.localLibrary?.leaves){
   $('#actionbar').insertAdjacentHTML('beforeend','<span class="bar-experience" id="bar-exp"></span><span class="bar-sp">'+p.sp+'</span>')
  }
  const ward='<div id="ward-hud" hidden data-tip="钟佑抵消伤害，六秒后消退"><b></b><i></i></div>'
  $('.orb.hp').insertAdjacentHTML('beforeend',ward)
  if(p.k===4){
   $('.plate').insertAdjacentHTML('beforeend','<div id="chord-hud" data-tip="命中三拍蓄满钟音，下次技能命中追加震荡，为附近同伴和自己恢复生命。"><b>钟音</b><i></i><i></i><i></i><small></small><em></em></div>')
  }
  this.slots=all('.spell');this.pots=all('.pot')
  this.badges=[p.k,p.lv,p.job,p.sp,p.stat.hp,p.stat.mp,p.skill.join(''),c.run?.id??-1,this.app.settings.touch].join('/')
  this.buildTouch()
  this.changed=false
 }
 buildTouch(){
  const q=$('#touch')
  const active=!!this.app.settings.touch
  q.closest('.hud').classList.toggle('touching',active)
  q.closest('.hud').classList.toggle('brass',!active)
  if(!active){q.innerHTML='';this.app.input.pad=[0,0];return}
  if(q.childElementCount)return
  q.innerHTML='<div class="pad"><u></u></div>'+[['hit','攻'],['press:jump','跃'],['press:dash','闪'],['press:talk','交互'],['press:lock','锁']].map(([k,v],i)=>tile(k,v,'tap t'+i)).join('')
  let pad=q.querySelector('.pad'),p=pad.firstElementChild
  let stick=null
  const move=e=>{
   if(e.pointerId!==stick)return
   let box=pad.getBoundingClientRect(),dx=(e.clientX-box.left-box.width/2)/(box.width*.36),dz=-(e.clientY-box.top-box.height/2)/(box.height*.36)
   let D=max(1,hypot(dx,dz))
   this.app.input.pad=[dx/D,dz/D]
   p.style.transform='translate('+(dx*49/D)+'px,'+(-dz*49/D)+'px)'
  }
  pad.onpointerdown=e=>{
   if(stick!==null||!this.app.playing)return
   stick=e.pointerId;pad.setPointerCapture(stick);move(e)
  }
  pad.onpointermove=move
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
   if(e.pointerId===stick){this.app.input.pad=[0,0];p.style.transform='';stick=null}
  }
 }
 level=0
 finishCard(){
  this.print=null
  this.stamp.hidden=true
 }
 updateCards(dt){
  const el=this.stamp
  if(!el)return
  if(!this.print){
   if(this.challenge||this.room>.312||this.c.run?.ending||this.app.down)return
   const q=this.print=this.cards.shift()
   const face=woodBadge(q.artCode,64)||monsterFace(q.id,64)
   const key=this.app.settings.touch?'点此看招式':keycap('P')+' 图鉴'
   el.innerHTML='<span class="new-print">'+face+'</span><span><b>'+esc(q.name)+'</b><small>'+key+'　'+q.n+' / '+(q.artCode?23:enemies.length)+'</small></span>'
   el.classList.toggle('royal',enemies[q.id].boss)
   el.hidden=false;q.t=0
  }
  const q=this.print
  q.t+=dt
  const end=q.n<=1?4.21:enemies[q.id].boss?3.03:2.71
  const enter=smooth(0,.247,q.t),leave=smooth(end-.301,end,q.t)
  const x=(enter-1)*149-24*leave
  el.style.transform='translateX('+x.toFixed(1)+'px)'
  el.style.opacity=min(1,enter*1.6,1-leave)
  if(q.t>end)this.finishCard()
 }
 update(dt){
  this.age+=dt
  if(this.print||this.cards.length)this.updateCards(dt)
  for(let k of ['room','saved','level','red','flash','areaTime','alert','popTimer','rtime','bumptime','burstTime','riposte','motionTime','feedbackTime'])if(this[k]>0)this[k]=max(0,this[k]-dt)
  if(this.challenge&&((this.challenge.t+=dt)>this.challenge.life||!this.c.run||this.c.run.ending))this.challenge=null
  if(this.title&&(this.title.t+=dt)>this.title.life)this.title=this.events.shift()||null
  for(let q of this.numbers){q.t+=dt;if(q.pulse)q.pulse=max(0,q.pulse-dt)}
  if(this.numbers.length)this.numbers=this.numbers.filter(q=>q.t<q.life)
 }
 entrance(d){
  this.challenge={...d,t:0,life:d.phase?2.23:2.68}
 }
 banner(d){
  let t={...d,t:0,life:d.text.startsWith('升至')?2.381:2.373}
  if(this.app.settings.touch&&d.level&&d.level<18)t.sub=({2:'技能 2 追击。点技能书加点，点头像换装备。',3:'技能 3 聚怪，接 1 上挑，2 追击。',6:'技能 4 破甲。打空黄色架势条，令敌人失衡。',10:'技能 5 消耗斗志。连续命中，攒满 60 就能用。'})[d.level]||'获得技能点，点技能书学招。'
  if(this.title&&t.text.startsWith('升至')){this.events.length=0;this.title=t}
  else if(this.title){if(this.events.length>=1)this.events.pop();this.events.push(t)}
  else this.title=t
 }
 region(s){this.area=s;this.areaTime=2.137}
 combat(key,q){
  const b=this.b,a=q.guest?q.a||b.party.a:b.a
  if(key==='notice'){
   this.feedbackTime=q.skill>=0?1.126:1.617
   this.feedback=q
  }
  if(!q.guest&&key==='jump'&&a.volley&&!b.match?.practice){
   this.motion=this.app.settings.touch?'追空　按住「攻」':'追空　按住 X'
   this.motionTime=.54
  }
  if(key==='start'&&q.m.flight&&!q.guest){
   this.motion=q.m.name+'　'+['一式','二式','落式'][q.m.idx]
   this.motionTime=q.m.idx===2?.82:.42
  }
  if(key==='start'&&q.m.rush&&!q.guest){
   this.motion='冲刺攻击　'+q.m.name
   this.motionTime=.973
  }
  if(key==='cancelHit'&&!q.guest){
   this.motion='强制衔接　'+skillName(b.p,q.m.i)+'　伤害 +16%'+(q.refund?'　MP +'+q.refund:'')
   this.motionTime=1.167;this.burstTime=.708
  }
  if(key==='manual'){
   this.motion=q.manual+' Z　'+(q.m.grab?holds[q.m.k].name:skillName(b.p,q.m.i))+'　冷却 −8%'
   this.motionTime=1.35
  }
  if(key==='asheFork'&&!q.guest){
   this.motion='银光落刃'
   this.motionTime=.72
  }
  if(key==='hit'){
   const {u,combo,crit,back,air,counter,n}=q
   this.bumptime=.237;this.peak=combo
   if(!n&&!u.data?.boss&&!q.guest)this.lastFoe=u
   this.raise(u,q.dmg,q.guest?'ally':crit?'crit':q.heavy?'heavy':'hit',n)
   if(n===0){
    this.rtime=.817
    const arcadeFX=!!window.localLibrary?.leaves
    this.rwords=arcadeFX?[counter?'COUNTER!':'',back?'BACK ATTACK!':'',air?'AERIAL!':'',crit?'CRITICAL!':''].filter(Boolean).slice(0,2):[counter?'破招！':'',back?'背击！':'',air?'浮空追击':'',crit?'暴击！':''].filter(Boolean).slice(0,2)
   }
  }
  if(key==='catch'){
   this.raise(q.u,q.braced?'压制':holds[q.m.k].name,q.guest?'ally':'break')
   this.rwords=q.braced?['破甲重击！']:['擒拿！'];this.rtime=.792
  }
  if(key==='fell')this.raise(a,'靠近救援','break')
  if(key==='returned')this.raise(a,'重新归队','heal')
  if(key==='hurt'){if(!q.guest)this.red=.406;this.raise(a,q.damage,'hurt');this.streak=0}
  if(key==='hymn'&&!q.guest){this.rwords=['回响！'];this.rtime=.735}
  if(key==='absorb')this.raise(a,'抵消 '+q.used,'mana')
  if(key==='mend')this.raise(a,'+'+q.value,'heal')
  if(key==='evade'){this.raise(a,'极限闪避','break');this.rwords=['闪避！'];this.rtime=1}
  if(key==='rupture'){this.riposte=1.617;this.raise(q.u,'蓄力中断！','break')}
  if(key==='shatter'){if(!this.riposte)this.raise(q.u,'破甲！','break');this.rwords=['破甲！'];this.rtime=1}
  if(key==='finish'){this.lastCombo=q.hits;this.lastDmg=q.damage;this.popTimer=1.231}
  if(key==='lock'&&q.u)this.app.notify('已锁定　'+q.u.data.name)
 }
 raise(u,msg,kind,n=0){
  let col=kind==='ally'?'#9ceaff':kind==='hurt'?'#ff6351':kind==='heal'?'#72ff81':kind==='mana'?'#72dcff':kind==='crit'?'#ff7630':kind==='heavy'?'#ffd44a':kind==='break'?'#8bfff5':'#fff2a7'
  let dir=kind==='ally'?1:kind==='hurt'?-1:n%2?1:-1
  addNumber(this.numbers,{x:u.x,y:u.y+u.air+(u.data?.scale||1)*1.36,z:u.z,dx:dir*rand(17,58),dy:rand(43,99),step:n%3*8,kind,col,t:0,life:kind==='break'?1.04:.753,msg},u,kind)
 }
 heal(q){
  if(window.localLibrary?.leaves)for(const key of ['hp','mp'])if(q[key]){
    const glass=$('.orb.'+key+' .glass');if(glass){glass.classList.remove('shine');void glass.offsetWidth;glass.classList.add('shine')}
   }
   if(q.hp)this.raise(this.b.a,'+'+round(q.hp),'heal')
  if(q.mp)this.raise(this.b.a,'+'+round(q.mp),'mana',1)
 }
 allies(ally){
  if(!ally)return
  const p=ally.p
  const slots=ally.local?'<div class="ally-moves">'+partnerKeys.map((k,i)=>'<span>'+skillIcon(p,i,27)+'<small>'+k+'</small><b></b></span>').join('')+'</div>':''
  const row=playerMedal(p,39)+'<div class="ally-caption"><p><b>'+(ally.local?'2P':'同行')+'　'+esc(p.name)+'</b><span id="ally-cond"></span></p><div class="ally-hp"><i></i></div><div class="ally-mp"><i></i></div><div class="ally-sp"><i></i></div></div>'
  $('#id-box').insertAdjacentHTML('beforeend',tile('press:party',row+slots,'ally-card','aria-label="同路人 F2"'))
  this.partnerSlots=all('.ally-moves>span')
 }
 allyBars(g){
  const p=g.p,s=g.spec
  if(!$('.ally-card'))return
  $('.ally-hp i').style.width=clamp(p.hp/p.stat.hp)*100+'%'
  $('.ally-mp i').style.width=clamp(p.mp/p.stat.mp)*100+'%'
  $('.ally-sp i').style.width=clamp(p.focus/100)*100+'%'
  $('.ally-hp').style.boxShadow=g.a.ward?'inset 0 0 0 2px #50ffcf,0 0 5px #29bbaa':''
  const backing=g.a.ward?'盾 '+g.a.ward+'　':''
  const charge=p.k===4?(g.a.notes===3?'回响':(g.a.notes||0)+' / 3')+'　':''
  text('#ally-cond',g.alive?backing+charge+(g.local?(s.bottle?'. '+Math.ceil(s.bottle)+'s':'. 治疗'):'F2'):'救援 '+Math.ceil(s.rest))
  this.partnerSlots.forEach((el,i)=>{
   const cd=g.a.cd[i],off=!p.skill[i]||!p.hp||cd>.08||p.mp<mpCost[i]||i===4&&p.focus<60
   el.classList.toggle('spent',off)
   el.classList.toggle('linked',g.queue.some(q=>q.id===i))
   let n=el.lastElementChild,msg=cd>.08?Math.ceil(cd):!p.skill[i]?unlock[i]:''
   if(n.textContent!==String(msg))n.textContent=msg
  })
 }
 hudBars(){
  const app=this.app,c=this.c,b=c.b,p=c.p,a=b.a,r=c.run
  if(b.party)b.party.tune()
  if(this.changed||this.badges!==[p.k,p.lv,p.job,p.sp,p.stat.hp,p.stat.mp,p.skill.join(''),r?.id??-1,app.settings.touch].join('/'))this.renderUI()
  if(b.party)this.allyBars(b.party)
  for(let k of ['hp','mp']){
   $('#'+k+'-bar').style.height=clamp(p[k]/p.stat[k])*100+'%'
   text('#'+k+'-n',Math.ceil(p[k]))
  }
  const shield=$('#ward-hud')
  shield.hidden=!a.ward
  if(a.ward){
   text('#ward-hud b','盾 '+Math.ceil(a.ward))
   shield.lastElementChild.style.width=(a.wardTime/6*100)+'%'
  }
  if(p.k===4){
   const box=$('#chord-hud'),n=a.notes||0
   if(box.dataset.count!==String(n)){
    box.dataset.count=n
    box.firstElementChild.textContent=n===3?'回响':'钟音'
    box.querySelectorAll('i').forEach((q,i)=>q.classList.toggle('rung',i<n))
   }
   box.lastElementChild.style.width=((a.noteTime||0)/13.72*100)+'%'
   text('#chord-hud small',n?Math.ceil(a.noteTime)+'s':'')
  }
  $('#spirit').style.width=p.focus+'%'
  text('#spirit-label','斗志　'+floor(p.focus)+' / 100')
  if(app.settings.touch){
   const button=$('#touch .t2')
   button?.classList.toggle('wait',a.dashCd>.05)
   $('#touch .t4')?.classList.toggle('on',!!b.lock)
  }
  $('#dash-indicator i').style.width=clamp(1-a.dashCd/1.314)*100+'%'
  $('#dash-indicator').classList.toggle('waiting',a.dashCd>0)
  const pct=p.lv===18?100:p.exp/need(p.lv)*100
  $('#xp-bar').style.width=pct+'%'
  if(window.localLibrary?.leaves)text('#bar-exp',p.lv===18?'MAX':pct.toFixed(1)+'%')
  text('#xp-note',p.lv===18?'Lv.18　MAX':'EXP　'+p.exp+' / '+need(p.lv)+'　'+pct.toFixed(1)+'%')
  this.slots.forEach((o,i)=>{
   if(!p.skill[i])return
   let cd=a.cd[i],f=cd/cdFor(p,i)
   o.querySelector('i:not(.atlas)').style.height=f*100+'%'
   let timer=cd>0?(cd>1?Math.ceil(cd):cd.toFixed(1)):''
   o.querySelector('b').textContent=timer
   o.classList.toggle('spent',p.mp<mpCost[i]||i===4&&p.focus<60)
   o.classList.toggle('linked',b.queue.some(q=>q.id===i))
   o.classList.toggle('charged',i===4&&p.focus>=60&&!cd)
  })
  text('#loose-count',c.drops.length||'')
  this.pots.forEach((o,i)=>{
   let cd=i===1?a.manaCd:i===2?0:a.healthCd
   o.querySelector('i:not(.atlas)').style.height=cd/6.2*100+'%'
   o.querySelector('b').textContent=p.cons[i]
   o.classList.toggle('spent',!p.cons[i])
  })
  let idStatus=b.charmTime?'◆ '+b.charm.title:a.charged?'电光　必暴 '+a.charged.toFixed(1)+'s':p.sp?'技能点 +'+p.sp+(app.settings.touch?'　点技能书':'　[ N ]'):a.armor?'霸体':a.slow?'减速':p.main<2&&!app.settings.touch?(app.lens.side?'V　回到身后':'V　横版怀旧'):''
  text('#id-status',idStatus)
  let tm=Math.floor(p.clock*60)
  let time=String(floor(tm/60)).padStart(2,'0')+':'+String(tm%60).padStart(2,'0')
  text('#sector-title',r?r.gate.name:c.match?region(a.x,a.z):c.sector||region(a.x,a.z))
  if(r&&window.localLibrary?.leaves){
   const el=$('#sky-time'),value=seconds(r.time)
   if(el.dataset.value!==value){
    el.dataset.value=value;el.title='用时 '+value
    el.innerHTML='<span class="grove-time">'+motif('timer',0,184,'timer-bg')+'<b>'+[...value].map(s=>/\d/.test(s)?motif('time',+s,13,'digit-time'):s).join('')+'</b></span>'
   }
  }else{
   $('#sky-time').removeAttribute('data-value')
   text('#sky-time',r?'用时 '+seconds(r.time):time+'　'+c.season)
  }
  text('#save-indicator',app.vault.temporary(app.slot)?'仅本窗口　请按 Esc 导出':this.saved?'◆　已保存':'')
  text('#fps',app.settings.showFPS?app.fps+' FPS':'')
  const tracked=c.track==null?null:side[c.track]
  let q=c.quest,col=c.lodge?'旅馆':c.match?.practice?'练习':c.match?'赴约':r?'地下城':c.auto?'标记':tracked?'委托':'主线'
  text('#track-label',col)
  text('#track-name',c.lodge?'榆铃旅馆':c.match?.practice?c.match.title:c.match?(c.match.isRace?'跑到桥头':'再比一回'):r?r.current.name:c.auto?'自由探索':tracked?.title||q?.title||'旧邮路')
  text('#track-text',app.settings.touch&&c.match?.practice?screenCue(c.trackText,keys):c.trackText)
  let pin=c.pin,D=pin?Math.round(dist(a,pin)):0
  text('#track-note',pin&&D>4?D+' 米　·　'+(r?pin.name:region(pin.x,pin.z)):'')
  $('#track-note').hidden=!pin||D<5
  const n=c.nearby
  const allowed=!n&&!c.match?.isRace&&(!c.match?.practice||c.match.id===5)
  const foe=allowed&&b.units.length&&quarry(b)
  const hold=$('#hold-indicator'),key=app.arcade?'Enter':'F',qHold=holds[p.k]
  const gripTime=a.gripCd>.05?Math.ceil(a.gripCd):0
  const close=!!foe&&!gripTime&&a.air<.217
  const available=close||gripTime>0
  hold.hidden=!allowed||!available
  if(allowed&&available){
   hold.classList.toggle('waiting',!!gripTime)
   hold.querySelector('i').style.width=clamp(1-a.gripCd/qHold.cd)*100+'%'
   text('#hold-indicator span',(gripTime?gripTime+'s':app.settings.touch?'擒':key)+' '+qHold.name)
  }
  if(app.settings.touch){
   const use=$('#touch .t3'),throwing=allowed&&(available||c.match?.practice&&c.match.id===5)
   if(use){
    use.dataset.do=throwing?'press:-2':'press:talk'
    use.classList.toggle('wait',throwing&&!!gripTime)
    use.classList.toggle('throwing',throwing)
    text('#touch .t3',throwing?gripTime?gripTime+'s':'擒':'交互')
   }
  }
  const cmd=n?n.action||(n.type==='inn'?'进入':n.type==='coach'?'乘车':n.type==='mail'?'投递':n.type==='passer'?'打听消息':['npc','relic','note','chest','gate','stone'].includes(n.type)?['交谈','调查','阅读','拾取','挑战','驿灯'][['npc','relic','note','chest','gate','stone'].indexOf(n.type)]:'使用'):''
  const prompt=n?(n.type==='mail'?motif('mail',p.mail?1:0,21,'prompt-mark'):['npc','gate'].includes(n.type)?motif('pointer',n.type==='npc'?0:1,12,'prompt-mark'):'')+keycap(app.settings.touch?'点':app.arcade?'Enter':'F')+'　'+cmd+'　<b>'+esc(n.name)+'</b>':''
  const promptEl=$('#prompt')
  promptEl.hidden=!n||!!app.modal
  if(this.last!==prompt){promptEl.innerHTML=prompt;this.last=prompt}
  const list=app.settings.touch&&this.challenge?[]:c.logs.filter(o=>b.time-o.t<7.19).slice(0,4).reverse()
  let str=list.map(x=>'<div style="color:'+x.col+'">'+esc(app.settings.touch&&x.text.startsWith('学会技能　')?x.text.replace(/\[([A-Z])\]/,(_,s)=>'['+(keys.indexOf(s)+1)+']'):x.text)+'</div>').join('')
  if(str!==this.str){this.str=str;$('#chat').innerHTML=str}
  let hint=''
  const mouse=app.input.mouse
  const direct=mouse.auto&&!app.lens.side
  const cameraHint=mouse.state==='locked'?'360°　Esc 释放':mouse.state==='denied'?'未锁定　F4 右键拖动':'点击左上角锁定鼠标'
  if(!r&&!tracked&&!c.auto){
   if(p.main<2)hint=(app.arcade?'方向键':'WASD')+' 移动　　'+(direct?cameraHint:'右键转向　　F4 鼠标随动')+'　　'+(app.arcade?'Enter':'F')+' 交谈'
   else if(p.main===2)hint=direct?'左键普攻　　命中闪光时按右键挑空　　Shift 闪避':'按住 X 普攻　　Z 上挑　　Shift 闪避　　C 跳跃'
   else if(p.main<=4)hint=(direct?'右键':'Z')+' 挑空 → E 追击　　1 补血　　Y 一键换装'
   else if(p.main===5)hint='Q 聚怪　　N 学技能　　M 查地图'
   if(app.settings.touch&&hint)hint=p.main<2?'左侧摇杆移动　　滑动画面转向　　点交互':p.main===2?'长按攻键连击　　点技能挑空　　闪避躲开攻击':p.main<=4?'技能 1 上挑 → 技能 2 追击　　点红药补血':'技能 3 聚怪　　点技能书学招　　点地图找路'
  }
  if(c.lodge)hint=app.settings.touch?'靠近后点交互　　沿地毯出门':(app.arcade?'Enter':'F')+' 交互　　M 旅馆　　'+(direct?cameraHint+'　　':'')+'沿地毯出门'
  if(c.match?.practice)hint=(app.arcade?'Enter':'F')+(c.match.pass?' 下一课':' 重置')+'　　Esc 选课或离开'
  if(c.match?.practice&&app.settings.touch)hint='点交互'+(c.match.pass?'进入下一课':'重置')+'　　点齿轮返回选课'
  let brief=this.feedbackTime>0&&!app.modal
  if(brief){
   const {text:status,skill}=this.feedback
   if(skill>=0&&a.cd[skill]<=.041){brief=false;this.feedbackTime=0}
   else text('#action-feedback',skill>=0?skillName(p,skill)+'　'+a.cd[skill].toFixed(1)+' 秒':status)
  }
  $('#action-feedback').hidden=!brief
  text('#buffs',this.motionTime?this.motion:'')
  const canCancel=cancelWindow(a.act)&&!app.modal
  if(canCancel||this.readyGlow){
   this.readyGlow=canCancel
   this.slots.forEach((el,i)=>el.classList.toggle('follow-glow',!!canCancel&&i<4&&p.skill[i]>0&&a.cd[i]===0&&p.mp>=mpCost[i]))
  }
  $('#buffs').hidden=!this.motionTime||!!app.modal
  const free=!!(c.match?.practice&&c.match.id===5)
  $('#training').dataset.do=free?'press:resetDrill':'press:talk'
  if(free)hint=app.settings.touch?'点这里重置木人与冷却　　点齿轮选课':'退格键 重置木人与冷却　　Esc 选课或离开'
  if(close&&!c.match&&p.main<=5)hint=(app.settings.touch?'点擒':key)+' '+qHold.name+'　　'+(foe.data.boss?'首领抵抗摔投，命中削减架势':'破霸体，落地后可追击')
  if(this.motionTime)hint=''
  text('#training',hint)
  $('#training').hidden=!hint||!!n||!!app.modal
  updateDisplay(this)
  let boss=r?.boss
  let bar=$('#boss-bar')
  bar.hidden=!boss||!!boss.death
  if(boss&&!boss.death){
   let ratio=clamp(boss.hp/boss.maxHp)
   if(bar.foe!==boss){
    bar.foe=boss;bar.dataset.id=boss.id
    bar.innerHTML='<div>'+(woodBadge(boss.data.artCode,43)||bossFace(r.id,43))+'</div><section><b>'+(window.localLibrary?.leaves?'<small class="boss-tag">领主</small>':'')+'Lv.'+boss.lv+'　'+boss.data.name+'</b><span></span>'+readout+'<div class="break-life"><i></i></div></section><aside><b></b><em></em><i></i></aside>'
   }
   let m=boss.act,wind=m&&!m.done,charging=boss.chargeNext
   const cue=bar.querySelector('aside')
   cue.hidden=!this.riposte&&!charging&&!wind
   if(!cue.hidden){
    cue.className=this.riposte?'ruptured':charging?'charging':''
    cue.querySelector('b').textContent=this.riposte?'蓄力中断　·　趁机追击':charging?(boss.data.signature||signatures[r.id])[0]:m.label||'进攻'
    cue.querySelector('em').textContent=charging&&!this.riposte?'重击破甲，或'+(boss.data.signature||signatures[r.id])[1]:''
    cue.querySelector('i').style.width=(this.riposte?this.riposte/1.617:wind?clamp(m.t/m.wind):0)*100+'%'
   }
   bar.querySelector('span').textContent=(boss.breakTime?'失衡':charging?'蓄力':boss.phase?'狂暴':'霸体')+'　'+(ratio*100).toFixed(1)+'%'
   paintLife(bar.querySelector('.boss-life'),boss,3+Math.floor(r.id*.8)+r.hard)
   bar.querySelector('.break-life i').style.width=clamp(boss.poise/(charging&&m?.cap||boss.maxPoise))*100+'%'
   bar.classList.toggle('breaking',!!charging)
  }
 }

 world(fx){
  let c=this.c,a=c.a,pin=c.pin,{f,dust:d}=fx
  if(c.b.party?.alive){
   const u=c.b.party.a
   f.ring(u.x,.042,u.z,.569,.527,0x44e7fa,.553,TAU,0,.439,true)
  }
  let t=this.age
  for(let o of c.drops){
   const y=o.y+.181+max(0,sin(clamp(o.t/.49)*PI))*.831
   let c=o.item?parseInt(rankColor(o.item.tier).slice(1),16):o.ore?0x5dddff:o.pot===0?0xff2e29:0xffbd28
   let k=o.item?.233:.133
   d.solid.add(o.x,y,o.z,k*.683,k*.731,c,1,t*1.756,2)
   d.fire.add(o.x,y,o.z,k*1.84,k*1.64,c,.816)
   d.fire.add(o.x,y+.043,o.z,k*.941,k*.842,0xffedcc,.842,t*.4,4)
   if(o.item){
    d.fire.add(o.x,y+.531,o.z,.163,.975,c,.731)
    f.ring(o.x,.061,o.z,.424,.383,c,.817,TAU,0,.66,true)
   }
  }
  if(!this.app.settings.assist||!pin||c.battle||pin.tag==='hunt'&&dist(a,pin)<6)return
  let dx=dist(a,pin),v=angle(a,c.waypoint||pin)
  if(dx<3.6)return
  if(dx>5.2){
   let phase=t%1
   for(let i=0;i<3;i++){
    let k=1.57+i*.483+phase*.42,theta=v
    let x=a.x+sin(theta)*k,z=a.z+cos(theta)*k
    let sz=.31,fade=(.62+.31*cos(t*5+1.716*i))*(1-.63*phase)
    for(let j of [-1,1]){
     const q={x:x+sz*(j*cos(v)-.64*sin(v)),z:z+sz*(-j*sin(v)-.64*cos(v))}
     f.strip(q,{x,z},.048,0xffcf35,fade,.081)
    }
   }
  }
 }
 project(x,y,z){
  const v=V(x,y,z).project(this.app.view.camera)
  if(v.z>1||v.z< -1||abs(v.x)>1.24||abs(v.y)>1.33)return null
  return [Math.round((v.x+1)*this.W*.5),Math.round((1-v.y)*this.H*.5)]
 }
 word(txt,x,y,col='#fff3c6',font='bold 14px "Microsoft YaHei",sans-serif',edge=3,ink='#120c14'){
  const g=this.cx
  g.font=font;g.lineJoin='round';g.lineWidth=edge;g.strokeStyle=ink;g.fillStyle=col;g.textAlign='center'
  if(edge>0)g.strokeText(txt,x,y)
  g.fillText(txt,x,y)
 }
 roomForTag(x,bottom,half,high,main=false){
  const t=bottom-high-2,b=bottom+2
  if(!main&&this.nameTags.some(a=>a.y<b&&a.b>t&&abs(a.x-x)<a.w+half+5))return false
  this.nameTags.push({x,y:t,b,w:half})
  return true
 }
 mark(c,q,scale=1){
  const a=c.a,main=goal(c.quest),p=c.p,g=this.cx,t=this.age
  let D=dist(q,a),target=q===(c.track!=null||c.auto||!main?c.pin:main)
  let col='#b6ffad',sub='',m='',h=2.03,label=q.name
  if(q.type==='npc'){
   if(D>(target?29:17))return
   let states=side.filter(o=>o.npc===q.key&&p.lv>=o.lv&&!p.side[o.i]?.done)
   let ready=states.some(o=>p.side[o.i]&&progress(p,o)>=o.total)
   let offered=states.some(o=>!p.side[o.i])
   if(target||ready||offered){m=target&&p.main===0?'!':target||ready?'?':'!';col=target?'#ffde52':'#88faff'}
   if(D<10.52)sub=q.role
  }else if(q.type==='inn'){
   if(D>11.47)return
   h=2.964;col='#ffdb87'
  }else if(q.type==='coach'){
   if(D>12.26)return
   h=3.657;col='#ffe2a6';sub='旧驿邮车'
  }else if(q.type==='mail'){
   if(D>7.341)return
   h=2.22;col='#ffdc93';sub=p.mail?p.job?'信件已送达':'转职时送达':'给自己写封信'
  }else if(q.type==='board'){
   if(D>(target?16.7:6.58))return
   h=2.285;col='#f4d07b'
  }else if(q.type==='yard'){
   if(D>13)return
   h=2.386;col='#ffeba3'
  }else if(q.type==='gate'){
   if(D>32)return
   h=5.986;sub='Lv.'+q.lv+'　地下城';col='#ffc568';if(target)m='!'
  }else if(q.type==='stone'){
   if(D>12.341)return
   label='驿灯 · '+q.name;h=2.51;col=c.p.known.includes(q.i)?'#8bd9ff':'#f5de9d'
  }else{
   if(D>(target?24:6.821))return
   const find=q.type==='relic'&&c.world.finds?.[q.i]
   h=find?max(1.33,(find.item.lift||0)+find.item.badge-.337):1.33
   col=target?'#ffe481':'#ffdf9c';if(target)m='!'
  }
  if(D>4.6&&!target&&q.type!=='gate'&&q.type!=='coach'&&!c.w.sight(a,q))return
  const v=this.project(q.x,c.w.field(q.x,q.z)+h,q.z)
  if(!v)return
  let [x,y]=v
  if(x>this.W-145&&y<197||y>this.H-95||x<204&&y<94||x<43||x>this.W-43||y<-20)return
  if(target&&D>4.6&&!c.battle)for(const r of this.nameTags){
   if(r.lettering&&abs(r.x-x)<r.w+max(label.length*8,22)&&y+13>r.y&&y-59<r.b)y=r.y-13
  }
  y=max(y,(sub?18:0)+(m?61:22))
  if(!this.roomForTag(x,y+9,max(label.length*8,sub.length*6.65,18),20+(sub?18:0)+(m?38:0),target))return
  g.save()
  g.globalAlpha=scale*(target?1:clamp((q.type==='gate'?32:17.3)-D,.17,1))
  let small=D>11
  if(sub){
   this.word(sub,x,y,small?'#eedfcc':'#ffdc91','13px "Microsoft YaHei"',3)
   y-=18
  }
  this.word(label,x,y,col,'bold '+(small?14:16)+'px "Microsoft YaHei"',3)
  if(m){
   const shine=g.createLinearGradient(0,y-58,0,y-18)
   shine.addColorStop(0,target?'#fff8bb':'#ecffff');shine.addColorStop(.6,target?'#ffdc31':'#6ddfff');shine.addColorStop(1,target?'#ff8624':'#20bfff')
   this.word(m,x,y-21+4*sin(4*t),shine,'bold 36px Impact,Arial',4,target?'#611d0c':'#14213c')
  }
  g.restore()
 }
 labels(){
  const c=this.c,b=this.b,a=b.a,p=c.p,g=this.cx
  this.nameTags=[]
  if(b.party)this.nameTags.push({x:117,y:99,b:b.party.local?200:158,w:115})
  if(c.lodge)c.lodge.drawTags(this)
  else if(c.match){if(!c.match.practice)c.match.labels(this);if(c.match.isRace)return}
  else if(!c.run){
   if(!c.battle)keepSignsReadable(this)
   const pin=c.pin
   const order=n=>n===pin?-2:n===c.nearby?-1:dist(a,n)
   for(let n of npcs.filter(n=>pending(c.p,n)&&dist(n,a)<30).sort((u,v)=>order(u)-order(v)))this.mark(c,n,c.battle?.59:1)
   if(b.homeward&&!c.battle)this.mark(c,b.homeward)
   if(c.nearby?.type==='passer'){
    const n=c.nearby
    const v=this.project(n.x,c.w.field(n.x,n.z)+2.113,n.z)
    if(v&&this.app.residents.rigs[n.id]?.node.visible&&this.roomForTag(v[0],v[1]+8,64,20))this.word(n.role+' · '+n.name,v[0],v[1],'#ffe8a4','bold 15px "Microsoft YaHei"',3)
   }
   this.mark(c,oakDoor)
   this.mark(c,letterbox)
   for(let q of posts)this.mark(c,q)
   this.mark(c,yardBoard)
   for(const board of broadsheets)this.mark(c,board)
   for(let n of gates)this.mark(c,n)
   for(let n of stones)this.mark(c,n)
   for(let n of notes)if(!p.post.includes(n.i))this.mark(c,n)
   for(let n of coffers)if(!p.looted.includes(n.i))this.mark(c,n)
   if(c.pin?.type==='relic')this.mark(c,c.pin)
  }else{
   for(let q of c.run.current.doors){
    if(c.run.active)continue
    let D=dist(a,q)
    if(D>25)continue
    let v=this.project(q.x,2.77,q.z)
    if(v&&v[1]>100)this.word(q.other.done?'已清理':q.other.label,...v,q.other.kind==='B'?'#ff8781':'#a9fbff')
   }
  }
  if(b.party&&!this.app.modal){
   const s=b.party,t=s.a,v=this.project(t.x,t.y+(s.alive?2.279+t.air:1.08),t.z)
   if(v&&v[1]>18&&this.roomForTag(v[0],v[1]+9,c.battle?12:s.p.name.length*7+12,21,!s.alive))this.word(s.alive?(s.local?'2P ':c.battle?'◆ ':'')+(!c.battle?s.p.name:''):'靠近救援 '+Math.ceil(s.spec.rest),v[0],v[1],s.alive?'#87f2ff':'#ffe597','bold 14px "Microsoft YaHei"',3)
  }
  if(!c.battle&&!this.app.modal&&!a.act){
   const v=this.project(a.x,a.y+2.164+a.air,a.z)
   if(v&&v[1]>18&&v[0]>p.name.length*8&&v[0]<this.W-p.name.length*8&&this.roomForTag(v[0],v[1]+10,p.name.length*8,20))this.word(p.name,v[0],v[1],'#fff8da','bold 15px "Microsoft YaHei"',3)
  }
  enemyBands(this)
  for(let o of c.drops){
   let v=this.project(o.x,o.y+.493,o.z)
   if(v&&o.item)this.word(adjective(o.item),...v,rankColor(o.item.tier),'bold 14px "Microsoft YaHei"',3)
  }
  if(!c.run&&c.pin&&this.app.settings.assist){
   let pin=c.pin,r=dist(a,pin),far=r>15||!this.project(pin.x,c.w.field(pin.x,pin.z)+2,pin.z)
   if(r>4&&far&&!c.battle){
    let t=diff(this.app.lens.yaw+PI,angle(a,c.waypoint||pin))
    let x=this.W/2-sin(t)*min(.27*this.W,389),y=this.H*.435-cos(t)*this.H*.281
    g.save();g.translate(x,y);g.rotate(-t)
    g.beginPath();g.moveTo(0,-14);g.lineTo(10,8);g.lineTo(0,3);g.lineTo(-10,8);g.closePath()
    g.fillStyle='#ffdc49';g.lineWidth=2;g.strokeStyle='#4d1b07'
    g.stroke();g.fill()
    g.restore()
    this.word(round(r)+' m',x,y+27,'#fff3b8','bold 14px Tahoma',3)
   }
  }
 }

 tally(){
  let g=this.cx,b=this.b,dim=this.app.settings.smallHit
  const places=this.numbers.length?protect(this):[]
  for(let q of this.numbers){
   let u=q.t/q.life,pt=this.project(q.x,q.y,q.z)
   if(!pt)continue
   let crit=q.kind==='crit',strong=crit||q.kind==='heavy',hero=['hurt','heal','mana'].includes(q.kind)
   let v=(1-(1-u)**2),x=pt[0]+q.dx*(.6+.908*v),y=pt[1]-q.dy*(1-(1-v)**2)+u*u*41-q.step
   g.save();g.globalAlpha=1-smooth(.527,1,u)
   let enlarge=1+.633*(1-smooth(0,.32,u))-.164*u
   let K=(q.kind==='break'?23:crit?37:strong?31:hero?24:23)*enlarge*(dim?.757:1)
   if(q.count>1)K*=1.049+(q.pulse||0)
   ;[x,y]=floatWord(this,places,q,x,y,K)
   g.translate(x,y);g.transform(1,0,-.156,1,0,0)
   let paint=g.createLinearGradient(0,-K,0,0)
   paint.addColorStop(0,'#fffeea')
   paint.addColorStop(.48,crit?'#ffdc42':q.col)
   paint.addColorStop(.53,q.col)
   paint.addColorStop(1,hero?q.col:strong?'#ff581c':'#ffba56')
   const face=q.kind==='break'?'bold '+K+'px "Microsoft YaHei"':K+'px Impact,"Arial Black",Arial,sans-serif'
   if(!inkNumber(g,q.kind==='hurt'?'hurt':'damage',q.msg,0,0,K*.977)){
    this.word(q.msg,2,3,'#311220',face,4,'#1b0b17')
    this.word(q.msg,0,0,paint,face,1.87,crit?'#8f1c07':'#683012')
   }
   if(q.count>1){
    const width=q.count*4.7
    g.fillStyle='#230c18';g.fillRect(-width/2-1,1,width+1,4)
    g.fillStyle=q.col
    for(let i=0;i<q.count;i++)g.fillRect(i*4.7-width/2,1.5,3.41,2.4)
   }
   g.restore()
  }
  if(b.combo>=2||this.popTimer){
   let end=b.combo<2,hits=end?this.lastCombo:b.combo
   if(!hits)return
   const big=hits>=12
   g.save()
   const [x,y,scale]=comboAnchor(this)
   g.translate(x,y)
   g.scale(scale,scale)
   g.globalAlpha=end?clamp(this.popTimer*2.31):1
   g.transform(1,-.037,-.143,1,0,0)
   const pulse=end?1:1+.217*((this.bumptime||0)/.237)**3
   let col=g.createLinearGradient(0,-65,0,0)
   col.addColorStop(0,'white');col.addColorStop(.45,big?'#fff8b2':'#b6fbff');col.addColorStop(.53,big?'#ffd626':'#39d6ff');col.addColorStop(1,big?'#fd5909':'#1b74ff')
   let ink=big?'#75240a':'#062880'
   const font=(63*pulse*(hits>999?.84:1))+'px Impact,"Arial Black",sans-serif'
   g.font=font
   const width=g.measureText(hits).width
   const anchor=clamp(width*.5-34,-12,11)
   if(!inkNumber(g,'total',hits,anchor-4,5,clamp(46*pulse,39,57)*(hits>=100?.796:1),1))this.word(hits,anchor-width*.5,.5,col,font,6,ink)
   this.word('Combo!',anchor+45,6,window.localLibrary?.leaves?'#ffca4f':col,'italic 26px Impact,"Arial Black",sans-serif',4,window.localLibrary?.leaves?'#57290c':ink)
   const score=hits>=60?'UNSTOPPABLE!':hits>=32?'AWESOME!':hits>=18?'GREAT!':hits>=8?'NICE!':''
   if(score)this.word(score,1,35,'#ffdc68','italic 23px Impact,Arial',3,'#621705')
   if(this.rtime>0)this.word(this.rwords.join(' '),-1,-68,'#ffe783','bold italic 18px "Microsoft YaHei"',4,'#5c1c08')
   if(this.burstTime>0&&!end){
    const k=this.burstTime/.708
    g.save()
    g.globalAlpha=clamp(k*2.78)
    this.word('CANCEL!',0,score?60:32,'#adfaff','italic '+(24+8*k**4)+'px Impact,Arial',4,'#083569')
    g.restore()
   }
   if(end)this.word(this.lastDmg+' 伤害',0,60,'#fff6c7','bold 17px "Microsoft YaHei"',3)
   g.restore()
  }
 }
 announcements(){
  const g=this.cx,c=this.c
  if(this.title){
   const {t,life,text,sub,col}=this.title
   let u=t/life
   g.save()
   g.globalAlpha=smooth(0,.071,u)*(1-smooth(.781,1,u))
   const x=this.W/2,y=c.run?.boss?c.run.boss.chargeNext||c.run.boss.act||this.riposte?182:145:94
   const w=min(this.W*.54,max(333,sub.length*17+117))
   const v=g.createLinearGradient(x-w/2,0,x+w/2,0)
   v.addColorStop(0,'#110b1e00');v.addColorStop(.307,'#100919ad');v.addColorStop(.72,'#130b1bbe');v.addColorStop(1,'#120c1c00')
   g.fillStyle=v;g.fillRect(x-w/2,y-39,w,74)
   const k=g.createLinearGradient(x-w/2,0,x+w/2,0)
   k.addColorStop(0,'#edc48000');k.addColorStop(.5,'#fff3a9');k.addColorStop(1,'#edc48000')
   g.fillStyle=k;g.fillRect(x-w/2,y+8,w,1.41)
   this.word(text,x,y,col||'#ffe6a8','bold 32px KaiTi,serif',3)
   this.word(sub,x,y+28,'#fff3cd','bold 15px "Microsoft YaHei"',3)
   g.restore()
  }else if(this.areaTime>0&&!c.run){
   g.save();g.globalAlpha=clamp(this.areaTime)
   this.word(this.area,this.W*.5,77,'#fff0b1','bold 27px KaiTi,serif',4)
   g.restore()
  }
  if(this.room>.01&&!this.title){
   g.save();g.globalAlpha=clamp(this.room*2)
   this.word('CLEAR !',this.W*.5,115,'#ffe584','italic 46px Impact,sans-serif',5,'#70271d')
   g.restore()
  }
 }
 cutIn(m){
  if(!m?.art||m.t>.756||!this.app.settings.portrait)return
  const p=this.p,g=this.cx,f=m.t/.756
  let v=smooth(0,.144,f),out=smooth(.661,1,f)
  const s=min(.965,this.W/1490)
  const x=-376*(1-v)-304*out
  const y=this.H*.267
  let ink='#'+m.color.toString(16).padStart(6,'0')
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.049)
  g.globalAlpha=(1-out)*(.37+.63*v)
  const shape=()=>{
   g.beginPath()
   g.moveTo(0,5);g.lineTo(383,-6);g.lineTo(315,14);g.lineTo(347,14)
   g.lineTo(281,54);g.lineTo(316,51);g.lineTo(248,111);g.lineTo(291,111)
   g.lineTo(179,141);g.lineTo(0,156);g.closePath()
  }
  g.lineWidth=7;g.strokeStyle='#251514';shape();g.stroke()
  g.strokeStyle=ink;g.lineWidth=3;g.stroke()
  g.save();g.clip()
  g.fillStyle='#180d16';g.fillRect(0,-30,396,219)
  const profile=IM['profession'+p.k],path=p.k===0&&IM['bladePath'+p.job]
  if(path){
   const w=p.job===1?318:354,h=w*path.height/path.width
   g.drawImage(path,(p.job===1?-31:-56)+f*26,-26-17*f,w,h)
  }else if(profile){
   const w=[494,405,386,327,409][p.k],h=w*profile.height/profile.width
   g.drawImage(profile,[-108,-80,-77,-34,-34][p.k]+f*31,[-43,-7,-16,-26,-13][p.k]-12*f,w,h)
  }else if(p.k===4)g.drawImage(IM.toll,(p.job-1)*768+1,513,766,510,-46+f*31,-47-12*f,392,261)
  else g.drawImage(IM.paths,(p.job-1)*543+1,362*p.k+1,541,360,-46+f*31,-47-12*f,392,261)
  const shade=g.createLinearGradient(0,26,322,26)
  shade.addColorStop(0,'#140a18a1');shade.addColorStop(.333,'#210a2400');shade.addColorStop(.78,'#130a1a00');shade.addColorStop(1,'#10091dfa')
  g.fillStyle=shade;g.fillRect(0,-11,399,195)
  g.restore()
  for(let i=0;i<12;i++){
   let v=(f*2.275+.28181*i)%1,y=i%2?-9-i*1.946:159+i*1.44
   g.fillStyle=i%4===0?'#fff':ink
   g.fillRect(339*v-100,y,12+179*(1-v),i%3===0?2.1:1)
  }
  g.translate(32*(1-f),0);g.transform(1,0,-.137,1,0,0)
  this.word(skillName(p,5),196,148,ink,'bold 46px KaiTi,"Microsoft YaHei",serif',7,'#200e13')
  this.word(skillName(p,5),193,145,'#fff7d8','bold 46px KaiTi,"Microsoft YaHei",serif',2,'#291627')
  g.restore()
 }
 paint(dt){
  const app=this.app,g=this.cx,w=this.W,h=this.H
  g.clearRect(0,0,w,h)
  if(!this.c||app.page!=='play')return
  if(app.warpTimer>0){g.fillStyle='rgba(246,225,182,'+app.warpTimer*1.47+')';g.fillRect(0,0,w,h)}
  if(this.red||this.p.hp<.25*this.p.stat.hp||this.level>0){
   let s=this.red?'210,28,8':this.level?'255,199,36':'177,16,0'
   let v=g.createRadialGradient(w/2,h/2,h*.38,w/2,h/2,w*.612)
   v.addColorStop(0,'rgba('+s+',0)');v.addColorStop(1,'rgba('+s+','+(this.red?this.red*1.537:this.level?.35*sin(this.level*1.65):.313+.14*sin(this.age*6))+')')
   g.fillStyle=v;g.fillRect(0,0,w,h)
  }
  this.labels()
  this.labelTime=dt
  this.tally()
  if(this.c.match?.practice)this.c.match.labels(this)
  if(!app.modal){
   const move=this.b.a.act
   const art=move?.art&&move.t<=.756&&app.settings.portrait
   if(this.challenge){if(!art)challenge(this,this.challenge,this.challenge.id===7?IM.typhoon:IM.bosses)}
   else this.announcements()
   if(art)this.cutIn(move)
  }
  this.hudBars()
  if(this.c.lodge)return
  inset(this.radar,this.c,app.lens)
  $('#radar').classList.toggle('raid-compass',!!this.c.run)
  if(this.c.run)return
  const hElt=$('.compass')
  hElt.style.transform='rotate('+app.lens.yaw+'rad) translateY(-73px) rotate('+(-app.lens.yaw)+'rad)'
 }
}


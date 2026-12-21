import {V,PI,clamp,sin,max,min,angle,round,choose,damp,mix,smooth} from './math.js'
import {creatures} from './grove-cards.js'
import {installRecovery,startupError} from './recovery.js'
import {prepareFirstView} from './preload.js'
import {loadMaps,createView,env} from './paint.js'
import {Scenery,land,forest,water} from './woods.js'
import {docks} from './waterfront.js'
import {bazaar} from './bazaar.js'
import {cityscape} from './terrace.js'
import {highwater} from './highwater.js'
import {frontier} from './frontier.js'
import {Loft} from './loft.js'
import {OakHall} from './oakhall.js'
import {village,town} from './town.js'
import {Sound} from './sound.js'
import {tuneIn} from './ensemble.js'
import {Effects} from './effects.js'
import {Turntable} from './dressing.js'
import {Rounds} from './rounds.js'
import {everyday,afterPose} from './workclothes.js'
import {Residents,passer} from './passers.js'
import {mapBase} from './cartography.js'
import {monster} from './beasts.js'
import {Hearth} from './hearth.js'
import {Album} from './album.js'
import {yard} from './yard.js'
import {stands} from './postroad.js'
import {Stagecoach} from './coach.js'
import {plan,enemyAction} from './tactics.js'
import {Voyage} from './voyage.js'
import {PostCoach} from './ride.js'
import {Horse} from './courser.js'
import {Leaves} from './autumn.js'
import {Aviary} from './aviary.js'
import {initSafe} from './safe.js'
import {identify} from './finds.js'
import {Company} from './company.js'
import {newHero,classes,configureKeys} from './book.js'
import {intonation} from './speak.js'
import {sightlines} from './framing.js'
import {Lens,Input} from './lens.js'
import {sites,drawMarkers} from './landmarks.js'
import {personPose} from './cast.js'
import {inRiver,snow,ash,shadow,homeD,townD} from './valley.js'
import {Campaign} from './campaign.js'
import {enter,resumeRun} from './instance.js'
import {illuminate} from './halls.js'
import {Vault,cleanName,slotCount} from './vault.js'
import {$,installUI,equipmentTip,potionTip,skillsTip} from './widgets.js'
import {slots,creator} from './entry.js'
import {login as title,setChannel,born} from './login.js'
import {illustration} from './paint.js'
import {MediaDesk} from './media-desk.js'
import {Hud} from './hud.js'
import {SelectionHall} from './selection.js'
import {Showcase} from './showcase.js'
import {Windows} from './panels.js'
import {GRAB,quarry} from './throws.js'
const fastTouch=/^press:(?:-2|jump|dash|lock|heal|mana|bread|meat|[0-5])$/
const gid=['heal','mana','return','bread','meat']
export class Client{
 constructor(){
  this.vault=new Vault()
  this.audio=new Sound()
  this.channel=0
  this.desk=new MediaDesk(this)
  this.settings=this.vault.settings
  this.page='';this.modal='';this.data={}
  this.ui=$('#interface');this.box=$('#modal')
  const pointAtSeat=e=>{
   if(this.page!=='slots'||!this.hearth||this.modal)return
   const seat=e.target.closest('[data-seat]')
   if(seat&&this.hearth.hover!==+seat.dataset.seat)this.hearth.select(+seat.dataset.seat,false)
   else if(!seat&&this.hearth.hover!==-1)this.hearth.select(-1,false)
  }
  this.ui.addEventListener('pointerover',pointAtSeat)
  this.ui.addEventListener('pointermove',pointAtSeat)
  let saves=this.vault.list()
  this.slot=Math.max(0,saves.findIndex(p=>p?.savedAt===Math.max(...saves.map(v=>v?.savedAt||0))))
  this.k=0;this.nick='';this.held=0;this.poseId=1;this.clock=0;this.fps=0;this.busy=false
  this.music='title';this.tm=0;this.warpTimer=0;this.down=0
  this.counter=0;this.stamp=0;this.rotation=0;this.twirl=0;this.fxTime=0;this.bgmDelay=0
  this.hud=new Hud(this);this.win=new Windows(this)
  this.toastTimer=0;this.c=null;this.stepNo=0
  installUI()
  this.desk.init()
  document.documentElement.style.setProperty('--coach-card','url("'+document.querySelector('.coach').src+'")')
  this.tip=document.createElement('div');this.tip.id='tooltip';this.tip.hidden=true
  this.box.parentNode.insertBefore(this.tip,this.box.nextSibling)
  this.toast=document.createElement('div');this.toast.id='notice'
  document.body.append(this.toast)
  this.size()
  window.addEventListener('resize',()=>this.size())
 }
 size(){
  let width=innerWidth,height=innerHeight
  this.scale=min(width/1050,height/680,clamp(min(width/1340,height/825)**.71,.882,1.494))
  this.W=width/this.scale;this.H=height/this.scale
  let s=document.documentElement.style
  s.setProperty('--sw',this.W+'px');s.setProperty('--sh',this.H+'px');s.setProperty('--ui',this.scale)
  this.hud?.size()
 }
 async init(){
  const loading=$('#loading'),status=$('#progress')
  const advance=(n,text)=>{
   if(text)status.textContent=text
   loading.style.setProperty('--done',n)
  }
  const ready=async(n,text)=>{
   advance(n,text)
   await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))
  }
  advance(.32,'邮车驶进榆铃林…')
  const covers=Promise.all(['ironfront','logo'].map(illustration))
  const tuning=tuneIn()
  let maps=0,geometry=0
  const report=text=>advance(.32+.275*maps+.226*geometry,text)
  const step=async (t,text)=>{
   geometry=t;report(text)
   await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))
  }
  const loadingMaps=loadMaps(r=>{maps=r;report()})
  this.view=createView($('#world'))
  this.lens=new Lens(this.view.camera)
  let world=this.world=new Scenery()
  this.view.resize(this.settings.quality)
  let upload
  const assemble=async()=>{
   await loadingMaps.blade
   this.team=new Company(this.view.scene)
   this.selection=new SelectionHall(this);this.selection.show(false)
   this.interior=[];this.interior[2]=new OakHall(this.view,2)
   this.fx=new Effects(this.view,this.lens,this.team)
   upload=prepareFirstView(this)
   await step(.115,'林间亮起第一盏灯…')
   forest(world)
   await step(.324)
   village(world);town(world)
   await step(.431,'穿过清浅河…')
   water(world);frontier(world);sites(world);yard(world);highwater(world);cityscape(world);docks(world);bazaar(world)
   await step(.66)
   stands(world);land(world)
   await step(.836,'即将抵达榆铃村…')
   world.finish()
   this.view.scene.add(world.root)
   await step(.914)
   mapBase()
   await step(1)
  }
  await Promise.all([assemble(),loadingMaps.finish])
  for(let pass=0;pass<6;pass++){
   upload(4)
   if(pass<3)passer(pass)
   else monster(pass-3)
   await ready(.84+pass*.021)
  }
  this.aviary=new Aviary(world,this.audio)
  this.leaves=new Leaves(world)
  this.fleet=new PostCoach(this)
  this.voyage=new Voyage(this)
  this.residents=new Residents(this.view.scene)
  this.stage=new Turntable(this.view)
  this.team.populate(world)
  this.view.renderer.compile(world.root,this.view.camera,this.view.scene)
  this.input=new Input(this.lens,$('#world'),(...args)=>this.command(...args),()=>this.playing,()=>this.audio.start(),()=>this.blur())
  this.input.party=()=>this.b?.party
  this.input.mouse.notify=t=>this.notify(t)
  this.input.mouse.onUnlock=()=>this.command('pause')
  this.input.mouse.allowed=()=>!this.album&&!this.fleet?.play&&!this.voyage?.play
  await Promise.all([tuning,covers])
  await ready(1,'欢迎回来')
  this.apply()
  this.bind()
  this.goto('title')
  installRecovery(this)
  loading.style.pointerEvents='none'
  loading.animate?.([{opacity:1},{opacity:1,offset:.24},{opacity:0}],{duration:400,fill:'forwards'})
  setTimeout(()=>loading.remove(),416)
  window.ready=true
  this.last=performance.now()
  this.run(this.last)
 }
 apply(){
  let s=this.settings
  this.controls()
  this.view.resize(s.quality);this.lens.amp=s.shake;this.lens.follow=s.follow;this.lens.sense=s.sense
  if(this.lens.side!==s.side&&this.page==='play'&&!this.c.match)this.reframe(s.side)
  else if(!this.c?.match)this.lens.side=s.side
  this.fx.alert=s.alert;this.fx.echo.quality=s.quality;this.fx.echo.enabled=s.echo
  this.audio.acoustic=s.acoustic
  this.audio.set(s.master,s.music,s.fx)
  this.vault.options()
 }
 get playing(){return !this.graphicsLost&&this.page==='play'&&!this.modal&&!this.busy&&!!this.c&&!this.down}
 get p(){return this.c?.p}
 get b(){return this.c?.b}
 get arcade(){return !!this.settings.arcade&&!this.b?.party?.local}
 controls(){
  this.input.mouse.auto=this.settings.mouseLook&&!this.settings.touch
  this.input.arcade=this.arcade
  this.input.hand=this.settings.hand&&!this.b?.party?.local
  configureKeys(this.arcade)
  this.hud.changed=true
 }
 get a(){return this.c?.a}
 restoreInput(keepLook=false){
  this.lockDrag?.()
  this.hitting=null;this.input.clear(keepLook);this.b?.cancel();this.input.mouse.resume()
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  this.hideTip()
 }
 bind(){
  this.view.renderer.domElement.addEventListener('wheel',e=>{
   if(this.page!=='create'||this.modal||this.trial)return
   this.inspect(this.portrait-clamp(e.deltaY*(e.deltaMode?.074:.00151),-.182,.182))
  },{passive:true})
  document.addEventListener('pointerdown',e=>{
   if(!this.audio.ctx||this.audio.ctx.state==='suspended')this.audio.start()
   if(this.page==='create'&&!this.modal&&e.target===$('#world')){this.rotId=e.pointerId;this.rotX=e.clientX}
   let button=e.target.closest('[data-do]')
   if(button?.disabled)return
   if(button)button.earlyPointer=null
   if(button?.dataset.do==='hit'&&this.playing){
    this.hitting=e.pointerId;this.input.held.add('Tap');this.command(-1)
   }else if(e.pointerType==='touch'&&this.playing&&button?.closest('.hud')&&fastTouch.test(button.dataset.do)){
    button.earlyPointer=e.pointerId
    this.click(button.dataset.do,e)
   }
  })
  const release=e=>{
   if(e.pointerId===this.rotId)this.rotId=null
   if(e.pointerId===this.hitting){this.input.held.delete('Tap');this.hitting=null}
  }
  document.addEventListener('pointerup',release)
  document.addEventListener('pointercancel',release)
  document.addEventListener('pointermove',e=>{
   if(e.pointerId===this.rotId&&this.page==='create'){this.rotation+=(e.clientX-this.rotX)*.013;this.rotX=e.clientX}
   if(e.pointerType==='touch')return
   let tt=e.target.closest('[data-tip]')?.dataset.tip
   if(tt&&!this.lockDrag)this.showTip(tt,e)
   else this.hideTip()
  })
  document.addEventListener('contextmenu',e=>{if(e.target.nodeName!=='INPUT')e.preventDefault()})
  document.addEventListener('click',e=>{
   if(this.busy)return
   let button=e.target.closest('[data-do]')
   if(button&&!button.disabled){
    const raw=button.dataset.do
    button.blur();this.hideTip()
    if(e.pointerType==='touch'&&button.closest('.hud')&&(button.earlyPointer===e.pointerId||fastTouch.test(raw)))return
    if(raw!=='hit')this.click(raw,e)
   }else if(e.target.classList.contains('scrim'))this.win.outside()
  })
  document.addEventListener('change',e=>{if(!this.album)this.win.change(e.target)})
  document.addEventListener('input',e=>{
   if(this.album){if(e.target.id==='write-note')this.album.note(e.target.value);return}
   if(e.target.id==='nick')this.nick=e.target.value
   else this.win.change(e.target,true)
  })
  window.addEventListener('storage',e=>{
   const active=this.page==='play'?this.slot:-1
   const was=this.vault.conflicts.has(active)
   const changed=this.vault.external(e.key,active)
   if(!was&&this.vault.conflicts.has(active)){
    this.c?.save()
    if(this.modal==='pause')this.redraw()
    this.notify('另一窗口已写入这个角色。请按 Esc 另存或导出当前进度。','#ffbb89')
   }else if(changed&&(this.page==='title'||this.page==='slots')&&(!this.modal||this.modal==='remove')){
    this.goto(this.page)
   }
  })
  window.addEventListener('pagehide',()=>{if(this.page==='play')this.c?.save()})
  document.addEventListener('visibilitychange',()=>{
   if(document.visibilityState==='hidden'){this.blur();this.audio.ctx?.suspend?.().catch(()=>{})}
   else if(!this.graphicsLost){this.last=performance.now();this.audio.ctx?.resume?.().catch(()=>{})}
  })
 }
 showTip(id,e){
  if(!this.p&&this.page!=='create')return
  if(id!==this.tipKey){
   let [tag,i]=id.split(':');i=Number(i)
   let p=this.page==='create'?newHero(this.k,' '):this.p
   let body=tag==='skill'?skillsTip(p,i):tag==='pot'?potionTip(p,i):tag==='gear'?equipmentTip(p,p.equip.concat(p.bag,p.safe||[]).find(t=>t?.id===i)):id
   if(!body)return this.hideTip()
   this.tipKey=id
   this.tip.innerHTML=body;this.tip.hidden=false;this.tip.style.display='block'
  }
  let tt=this.tip
  tt.style.left=clamp(e.clientX+17,6,innerWidth-tt.offsetWidth-10)+'px'
  tt.style.top=clamp(e.clientY+16,6,innerHeight-tt.offsetHeight-10)+'px'
 }
 hideTip(){if(this.tipKey){this.tipKey='';this.tip.hidden=true}}
 notify(t,c){
  this.toast.textContent=t;this.toast.style.color=c||'#ffe99d';this.toast.style.opacity=1;this.toastTimer=2.08
 }
 blur(){
  if(this.voyage?.play&&!this.voyage.paused)this.voyage.action('pause')
  if(this.fleet?.play&&!this.fleet.paused)this.fleet.action('pause')
  if(this.playing&&!this.down){
   this.restoreInput()
   if(!this.c.run?.ending){this.c.save();this.open(this.c.match?.practice?'gym':this.c.match?'matchPause':'pause')}
  }
 }
 inspect(t){
  this.portrait=clamp(t,0,1)
  const el=this.ui.querySelector('[data-do="portrait"]')
  if(el)el.textContent=this.portrait>.01?'看全身':'看近景'
 }
 endOffset(){
  const cam=this.view.camera
  if(cam.view?.enabled)cam.clearViewOffset()
 }
 examine(real,camera){
  this.magnify=damp(this.magnify,this.portrait,real,10.7)
  if(this.magnify<.001)return
  const h=this.team.rig.point(2,0,.083,.017),q=this.magnify
  // Move with the head on the turntable, offsetting for the panel on the right.
  const d=3.871*Math.pow(.173,q),m=(3.871-d)/3.2014
  const tx=mix(.024,h.x,m)+.025*m*d,ty=mix(.918,h.y-.011,m),tz=mix(this.a.z,h.z,m)
  camera.position.set(tx+.075*d,ty+.041*d,tz+d)
  camera.lookAt(tx,ty,tz);camera.updateMatrixWorld()
 }
 endTrial(){
  if(this.trial){this.trial.finish();this.trial=null}
 }
 tryAttack(id,job=0){
  if(this.page!=='create'||this.modal)return
  this.endTrial()
  this.hideTip()
  this.magnify=0;this.trial=new Showcase(this,id,job)
 }
 goto(page){
  this.audio.endLine()
  this.endTrial()
  this.restoreInput()
  if(this.page==='play'&&page!=='play'&&this.c){
   this.stow();this.c=null
  }
  if(this.page==='create'&&page!=='create')this.selection?.show(false)
  this.page=page;this.close();this.controls()
  this.endOffset()
  this.lens.resetZoom()
  this.fleet.clear();this.team.clear();this.residents.hide();this.fx.clear()
  this.toastTimer=0
  this.hud.clear()
  if(page==='title'||page==='slots'){
   this.c=null
   this.ui.innerHTML=page==='title'?title(this):slots(this)
   if(page==='slots'){
    this.hearth??=new Hearth(this)
    this.hearth.read(this.vault.list())
    this.hearth.draw()
   }
   this.audio.play(page==='slots'?'choose':'title')
  }
  if(page==='create'){
   this.k=0;this.magnify=this.portrait=0;this.nick=classes[0].nickname;this.rotation=window.localLibrary?.blade ? .41 : -.457;this.poseId=1
   this.c=new Campaign(newHero(0,this.nick),this.world)
   this.c.b.warp(0,121.957,0);this.c.a.inv=0
   this.selection??=new SelectionHall(this)
   this.selection.show(true)
   this.b.units=[];this.b.boxes=[];this.b.hazards=[]
   this.ui.innerHTML=creator(this)
   this.audio.play('choose')
  }
 }
 stow(){
  this.c.save()
  this.c.lodge?.depart(true)
  const run=this.c.run
  if(run){
   this.c.run=null
   this.signal('hall',{w:run.w,active:false})
   run.w.dispose()
  }
 }
 begin(p,slot=this.slot){
  initSafe(p)
  this.restoreInput()
  if(this.c?.run||this.c?.lodge)this.stow()
  this.c=null;this.slot=slot;this.goto('play')
  this.down=0;this.busy=false;this.clock=0
  this.c=new Campaign(p,this.world,(...args)=>this.signal(...args))
  this.c.slot=this.slot
  identify(this.world,p)
  this.c.rounds=new Rounds(this.c);this.controls()
  let run=p.journey?resumeRun(this.c,p.journey):null
  const street=this.lens.side,first=p.main===0&&p.played<3
  const previous=street&&Number.isFinite(p.streetYaw)?p.streetYaw:null
  if(!run)this.lens.snap(street&&first?.065:previous??this.a.yaw-PI,street?5.61:5.34,street&&first?.175:.214)
  else this.lens.snap(street?Math.PI*.5:this.a.yaw-PI,5.864,street?.222:.247)
  this.lens.step(this.b,0);this.hud.init()
  if(!run&&p.lodge&&p.hp)new Loft(this,p.lodge)
  if(!p.hp){
   this.a.death=1.42;this.open('dead')
  }else if(run?.over)this.open('clear')
  else if(run)this.c.badge('继续冒险',run.gate.name+'　·　'+run.current.name)
  this.c.save()
  this.c.notify('欢迎回来，'+p.name+'。','#ffe189')
  if(this.c.lodge)this.c.notify(this.settings.touch?'轻点旅馆名使用金库或邮箱。沿地毯往下走可出门。':this.input.mouse.auto&&!this.lens.side?'点击左上角「锁定鼠标」或按 F3，Esc 释放。':'按住右键转向，M 查看旅馆。沿地毯出门。','#a3cff6')
  else this.c.notify(this.settings.touch?'点右上角地图标记目的地，点齿轮可组队。':'按 '+(this.arcade?'/':'H')+' 查看操作，F3 锁定鼠标，M 打开地图。','#a3cff6')
  if(!this.c.lodge&&p.played<.5)this.c.badge('榆铃村','序章　树屋的来信')
  this.audio.ui('open')
  this.last=performance.now()
 }
 open(key,data={}){
  this.lens.finishTalk()
  this.restoreInput();this.modal=key;this.data=data;this.win.paint()
  if((key==='talk'||key==='npc')&&data.o){this.a.yaw=angle(this.a,data.o);this.lens.converse(this.b,data.o)}
  if(['talk','npc','lodge'].includes(key)&&data.o?.key==='lia')this.audio.line(this.p.main===0?'guestIntro':'guestHelp')
  if((key==='talk'||key==='npc')&&data.o?.key==='smith')this.audio.line(this.p.main===1?'smithWelcome':'smithShop')
 }
 close(){
  this.lens?.finishTalk()
  this.modal='';this.data={};this.box.innerHTML='';this.stage.bind(null,this);this.lesson?.bind(null,this);this.loupe?.bind(null,this)
  this.restoreInput()
 }
 redraw(){this.win.paint()}
 photograph(){
  if(!this.c||this.page!=='play'||this.c.run?.ending||this.album||this.down||this.busy)return
  this.close();this.lens.resetZoom();this.modal='camera'
  this.toastTimer=0
  this.draw(0,0)
  this.album=new Album(this)
 }
 command(code,key,dir,manual){
  if(this.desk.dialog){if(code==='pause')this.desk.close();return}
  if(this.curtain&&['ok','talk','jump','pause'].includes(code)){this.curtain();return}
  if(this.graphicsLost||this.busy||this.down)return
  if(this.voyage?.play)return this.voyage.key(code,key)
  if(this.fleet?.play)return this.fleet.key(code,key)
  if(this.album)return this.album.key(code)
  if(this.modal)return this.win.key(code,key)
  if(this.page!=='play'){
   if(this.page==='title'){
    const jump={ArrowLeft:3,ArrowUp:2,ArrowDown:2,ArrowRight:1}[key]
    if(jump){setChannel(this,(this.channel+jump)%4);return}
    if(code==='ok'){this.click('login');return}
   }
   if(this.page==='slots'){
    if(code==='photo'){void this.hearth.photograph();return}
    if(key==='ArrowLeft'||key==='ArrowRight'){
     this.restoreInput()
     this.hearth.select((this.slot+(key==='ArrowLeft'?slotCount-1:1))%slotCount)
     return
    }
   }
   if(this.page==='create'){
    if(['ArrowLeft','ArrowRight'].includes(key)){
     this.click('class:'+((this.k+(key==='ArrowLeft'?classes.length-1:1))%classes.length));return
    }
    if(this.trial&&code==='pause'){this.endTrial();return}
    if(typeof code==='number'){this.tryAttack(code,code===5?1:0);return}
   }
   if(code==='pause')this.goto('title')
   else if(code==='ok')this.click(this.page==='title'?'start':this.page==='create'?'arrival':'slot:'+(this.hearth?.hover>=0?this.hearth.hover:this.slot))
   return
  }
  let c=this.c,b=c.b
  if(code==='capture'){
   if(this.settings.touch){this.notify('请先在设置中关闭屏幕按键');return}
   if(!this.input.mouse.auto||this.lens.side)this.command('mouse')
   this.input.mouse.toggleLock()
   return
  }
  if(code==='mouse'){
   const m=this.input.mouse
   const turnOn=!m.auto||this.lens.side
   if(turnOn&&this.lens.side)this.rear()
   if(turnOn&&this.settings.touch){this.settings.touch=false;this.hud.changed=true}
   this.settings.mouseLook=turnOn;m.auto=turnOn
   this.vault.options()
   if(turnOn){this.hideTip();m.arm()}else m.leave()
   this.notify(turnOn?'鼠标转向　F3 开启 360°　右键挑空　按住 Alt 用光标':'自由光标　右键拖动转向　F4 恢复鼠标随动')
   return
  }
  if(code==='behind'){this.rear();this.notify('视角已回到角色身后');return}
  if(code==='photo'){this.photograph();return}
  if(c.lodge&&code==='map'){this.open('lodge');return}
  const freeDrill=c.match?.practice&&c.match.id===5
  if(code===GRAB&&manual&&(this.a.gripCd>.31||!quarry(b))){code=0;manual=null}
  if(code==='talk'||code==='ok'){
   if(freeDrill||!c.nearby&&!c.match?.isRace&&!c.match?.practice&&quarry(b))code=GRAB
  }
  if(c.match){
   if(c.match.done)return
   if(code==='pause')return this.open(c.match.practice?'gym':'matchPause')
   if(c.match.practice&&(['ok','talk'].includes(code)||code==='resetDrill'&&freeDrill)){
    let r=c.match
    if(r.pass&&r.pass<1.219)return
    this.restoreInput(true);r.start(r.pass?r.next:r.id)
    return
   }
   if(!c.match.running)return
   if(c.match.isRace&&!['dash','jump'].includes(code))return
   if(!['dash','jump','lock','side'].includes(code)&&typeof code!=='number')return
  }
  if(typeof code==='number'||['dash','jump'].includes(code)){b.press(code,dir,manual);return}
  if(['map','log','bag','skills','pause','help','party'].includes(code)){
   if(c.run?.ending)return
   this.audio.ui('page')
   if(code==='log'&&this.hud.print){
    const record=this.hud.print.id,forestCard=creatures.findIndex(n=>n.artCode===this.hud.print.artCode)
    this.hud.finishCard()
    this.open(code,forestCard>=0?{tab:6,forestCard,study:1}:{tab:5,record,study:1})
   }else this.open(code)
   return
  }
  if(gid.includes(code)){c.used(gid.indexOf(code));return}
  if(code==='side'){
   this.input.mouse.leave()
   this.settings.side=!this.lens.side
   this.reframe(this.settings.side)
   this.vault.options();this.notify(this.lens.side?'横版怀旧模式　按 V 回到角色身后':this.input.mouse.auto?'第三人称自由视角　F3 开启 360°　滚轮调整距离':'第三人称自由视角　按住右键旋转，滚轮调整距离')
  }else if(code==='lock')b.toggleLock()
  else if(code==='talk'||code==='ok')c.interact()
  else if(code==='auto')c.best()
  else if(code==='pickup'){
   if(c.drops.length)c.gather(true)
   else if(!c.battle)this.notify('附近没有掉落物。')
  }
 }
 rear(){
  if(this.settings.side||this.lens.side){
   this.settings.side=false;this.vault.options()
  }
  this.reframe(false)
 }
 reframe(side){
  this.input.mouse.reset()
  const {lens,c,b}=this
  lens.side=side
  if(side){
   if(c.lodge)lens.snap(.001,5.61,.178)
   else{lens.flank(b,c.waypoint);lens.pitch=.191}
  }else{
   lens.snap(b.a.yaw-PI,c.lodge?5.61:c.run?5.864:5.34,c.lodge?.197:.214)
   lens.pause=.891
  }
  if(!this.modal)lens.step(b,0)
  if(!side)this.input.mouse.resume();else this.input.mouse.leave()
 }
 click(raw,e){
  const [op,s,t]=raw.split(':'),i=Number(s)
  if(this.desk.dialog){this.desk.click(op,s);return}
  if(op==='playTheme'){
   this.audio.start()
   if(this.desk.builtin)this.desk.chooseAudio(false)
   if(this.audio.current!=='title')this.audio.play('title')
   this.desk.describe()
   return
  }
  if(op==='archive'||op==='connectMedia'){this.desk.open(op==='connectMedia');return}
  if(op==='climate'){setChannel(this,i);return}
  if(op==='login'){this.audio.ui('enterHall');this.goto('slots');return}
  if(this.voyage?.play){if(op==='tiller')this.voyage.action(s);return}
  if(this.fleet?.play){if(op==='wheels')this.fleet.action(s);return}
  if(this.album){if(op==='photo')this.album.action(s);return}
  if(this.modal){this.win.click(op,s,t,e);return}
  if(op==='desk'&&this.c?.lodge){
   this.audio.ui('open')
   if(s==='leave')this.c.lodge.depart()
   else this.open(s)
   return
  }
  if(op==='press'){this.command(isNaN(i)?s:i);return}
  this.audio.ui('click')
  if(op==='start'){
   let saved=this.vault.read(this.slot)
   if(saved)this.begin(saved)
   else this.goto('create')
  }
  if(op==='title'||op==='slots')this.goto(op)
  if(op==='tavernPose'){this.hearth.pose=(this.hearth.pose+1)%4;return}
  if(op==='groupPhoto'){void this.hearth.photograph();return}
  if(op==='slot'){
   this.slot=i
   let p=this.vault.read(i)
   if(p)this.begin(p)
   else{
    this.goto('create')
    if(i>0)this.click('class:'+i)
   }
  }
  if(op==='try'){this.tryAttack(i,+t||0);return}
  if(op==='class'){
   this.endTrial()
   if(classes.some(c=>c.nickname===this.nick))this.nick=classes[i].nickname
   this.k=i;this.rotation=i===2?-.437:i===0?(window.localLibrary?.blade ? .41 : -.457):-.318;this.poseId=1
   this.c.p.k=i;this.c.a.ready=1
   this.twirl=.29
   this.ui.innerHTML=creator(this)
   this.audio.ui('select')
  }
  if(op==='portrait'){this.endTrial();this.inspect(this.portrait>.01?0:.789)}
  if(op==='turn'){this.endTrial();this.rotation+=i*.476}
  if(op==='atelier'){
   this.endTrial()
   this.open('wardrobe',{weave:this.p.weave?.slice()||[0,0,0]})
   this.stage.yaw=-.413;this.stage.zoom=1
  }
  if(op==='pose'){
   this.endTrial();this.poseId=(this.poseId+1)%4
   this.c.a.poseId=this.poseId;this.c.a.poseBlend=1
   this.twirl=.081
  }
  if(op==='random'){
   let n=choose(['旧梦','空山','邮差','故人','半夏','长风','霜雪','落星','归客','天光','山月'])
   this.nick=n+choose(['如初','不晚','行','渡','听雨','归','未眠','知秋','成诗','一笑'])
   $('#nick').value=this.nick
  }
  if(op==='begin'||op==='arrival'){
   let name=cleanName($('#nick').value)
   if(!name){this.notify('先给这位冒险家取个名字吧。');$('#nick').focus();return}
   if(this.vault.changed(this.slot))this.vault.refresh(this.slot)
   if(this.vault.read(this.slot)){this.goto('slots');this.notify('这个角色位已有存档。');return}
   const file=newHero(this.k,name)
   born(this,file)
   if(!this.settings.side)file.yaw=-2.626
   if(op==='arrival')file.lodge={entrance:true}
   if(this.p.weave)file.weave=this.p.weave.slice()
   this.begin(file)
  }
  if(op==='options')this.open('options')
  if(op==='remove')this.open('remove',{slot:i})
  if(op==='import')this.win.importFile(s==null?undefined:i)
  if(op==='export')this.vault.export(this.vault.read(i))
 }

 signal(ev,d){
  const {c,fx,lens,hud}=this
  if(ev==='knock'&&!c.run&&!c.match&&!c.lodge){
   c.save();new Loft(this);this.audio.ui('open')
   return
  }
  if(ev==='save'){
   if(!c.match&&!c.run&&!c.lodge&&!d.p)c.p.streetYaw=lens.side?lens.yaw:null
   const ok=this.vault.save(this.slot,d.p||c.p)
   if(!ok&&this.warned!==this.slot){
    this.warned=this.slot
    this.notify(this.vault.warning+'。','#ffa283')
   }
   hud.saved=ok?1:0
  }
  if(ev==='combat'){
   const {key,q}=d
   const actor=q.guest?c.b.party:c.b
   fx.on(key,q,actor)
   if(!c.run)this.leaves.stir(key,q)
   this.audio.on(key,q,actor,lens,!c.lodge&&!c.run&&inRiver(c.a.x,c.a.z))
   hud.combat(key,q)
  }else if(ev==='sound')this.audio.ui(d.name,c.run?.gate.art)
  else if(ev==='panel')this.open(d.panel,d)
  else if(ev==='stage'&&d.prev?.prize?.temper)this.audio.line('smithTempered',.41)
  else if(ev==='notice')this.notify(d.text,d.col)
  else if(ev==='level'||ev==='promote'){
   fx.aura(c.a,0xffd043,1.17);hud.level=1.89
  }else if(ev==='found')hud.cards.push(d)
  else if(ev==='bossIntro'){
   hud.entrance(d)
   if(!d.phase){
    const u=c.run?.boss
    if(u){
     lens.recoil(.091,.281)
     fx.wave(V(u.x,u.y+.022,u.z),0xff6f2e,3.41,1.138,.598)
     fx.dust.cloud(u.x,u.y,u.z,18,1.49)
    }
   }
  }
  else if(ev==='title')hud.banner(d)
  else if(ev==='region'){if(c.p.played>2.21)hud.region(d.name)}
  else if(ev==='spawn'){
   const u=d.u
   fx.dust.cloud(u.x,u.y,u.z,11,1.29);fx.wave(V(u.x,u.y,u.z),u.data.col,1.32,.61)
  }else if(ev==='door'){
   this.audio.ui('seal')
  }else if(ev==='roomClear'){hud.room=1.014;this.audio.ui('unseal')}
  else if(ev==='chest'){
   let v=d.o
   fx.dust.burst(v.x,.741+c.w.field(v.x,v.z),v.z,0xffdb72)
  }else if(ev==='dead'){this.down=1.38;this.audio.ui('defeat')}
  else if(ev==='heal'){
   fx.aura(c.a,d.hp?0x82ff8d:0x4aa4ff,.685)
   if(d.hp||d.mp)hud.heal(d)
  }else if(ev==='meet'){
   this.controls()
   this.team.clear();fx.clear();hud.clear();hud.init()
   if(d.start){
    if(!d.restart)this.priorView={yaw:lens.yaw,zoom:lens.zoom,pitch:lens.pitch}
    lens.snap(c.a.yaw-PI+(d.practice?.272:0),d.race?6.295:d.practice?5.434:6.21,d.practice?.207:.239);lens.side=false
    document.querySelector('.hud')?.classList.add(d.race?'sprinting':'sparring')
    if(d.practice)document.querySelector('.hud')?.classList.add('practicing')
   }else{
    const {yaw,zoom,pitch}=this.priorView
    lens.snap(yaw,zoom,pitch);lens.side=this.settings.side
   }
   lens.step(c.b,0);this.warpTimer=.381
  }else if(ev==='hoop'){
   const {q,leap}=d
   fx.dust.sparks(q.x,c.w.field(q.x,q.z)+1,q.z,leap?0x7aefff:0xffda72,18,1.29)
  }else if(ev==='warp'){
   this.lens.snap(c.a.yaw-PI,5.76,.196)
   fx.clear();fx.aura(c.a,0x96bcff,.8)
   this.warpTimer=.463;hud.region(d.g.name)
  }else if(ev==='hall'){
   if(d.active){
    this.world.root.visible=false;this.view.scene.add(d.w.root)
    lens.snap(lens.side?PI*.5:c.a.yaw-PI,5.864,lens.side?.213:.242)
   }else{
    this.world.root.visible=true
    lens.snap(c.a.yaw-PI,5.41,.263)
    // Next expedition and profession menus can open in this same tick.
    // Reposition immediately, before the modal pauses world simulation.
    lens.step(c.b,0)
    hud.popTimer=0;hud.challenge=null;hud.numbers.length=0;hud.motionTime=0
   }
   this.warpTimer=.537
   this.team.clear();fx.clear();this.restoreInput(true)
   hud.changed=true
  }
 }
 bgm(dt){
  if(this.page!=='play'){this.audio.update(dt,this.page==='title'?'title':'choose');return}
  if(this.voyage?.play){this.audio.update(dt,'wake',this.c.rain,false,this.voyage.s.v>3.66,1,this.c.day);return}
  let {a,run}=this.c,regionName=this.c.sector
  const coast=!this.c.lodge&&!run&&!this.c.match&&regionName==='潮灯港'
  const key=this.c.lodge?this.c.day?'village':'night':this.c.match?(this.c.match.isRace||this.c.match.practice?'forest':'boss'):this.modal==='concert'?this.data.song||this.audio.song||'city':this.modal==='ending'?'title':run?run.boss?'boss':run.id===4||run.id===5?'keep':'dungeon':coast?(this.c.day?'haven':'mooring'):!this.c.day?'night':regionName==='榆铃村'?'village':regionName==='风炉城'?'city':a.z< -45?'keep':'forest'
  const place=this.desk.scene(key)
  if(this.audio.song!==place){
   this.bgmDelay+=dt
   if(this.bgmDelay>.55||run||this.c.lodge||['title','choose'].includes(this.audio.song)){this.audio.play(place);this.bgmDelay=0}
  }else this.bgmDelay=0
  this.audio.update(dt,this.audio.song,run?0:this.c.rain,!run&&!coast&&this.c.day&&!this.c.battle,!run&&inRiver(a.x,a.z),coast?smooth(-108,-159,a.x):run?.id===7?.584:0,this.c.day)
 }
 simulate(dt,ctl=this.input.read(dt)){
  let c=this.c
  if(c.b.party)c.b.party.view=this.lens.yaw
  let sim=c.update(dt,ctl)
  this.tm+=sim
  this.clock+=dt
  this.lens.step(c.b,dt,c.nearby?.type==='npc'||c.nearby?.type==='relic'?c.nearby:null)
  this.hud.update(dt)
  if(this.down){
   this.down-=dt
   if(this.down<=0){this.down=0;this.open('dead')}
  }
  return sim
 }
 draw(dt,real){
  const {c,view,lens,team,fx}=this,{camera}=view
  let b=this.trial?.b||c.b,a=b.a,run=c.run,w=c.w,t=this.tm
  let ice=run?+(run.id===3):snow(a.x,a.z),pyre=run?+(run.id===4):ash(a.x,a.z)
  let rain=c.lodge?0:run?run.id===2?.731:0:c.rain,preview=this.page==='create'
  if(run?.gran!=null){
   ice=run.gran===4?1:run.gran===7?.237:0
   pyre=run.gran===6?.923:0
   rain=run.gran===2?.623:run.gran===3?.248:0
  }
  if(this.trial)this.trial.camera(camera)
  else if(preview){
   a.yaw=this.rotation+.044*sin(t*.638)
   a.ready=.543+.277*sin(t*1.38);a.poseId=this.poseId;a.poseBlend=1
   this.twirl=max(this.twirl-dt,0)
   a.yaw+=this.twirl**2*5.163
   camera.position.set(.314,1.078,a.z+3.871)
   if(!this.k&&window.localLibrary?.blade&&camera.aspect>1.35){
    camera.position.z+=.183
    camera.lookAt(-.137,.83,a.z)
   }else camera.lookAt(.024,.918,a.z)
   camera.updateMatrixWorld()
  }
  if(this.stage.canvas)this.stage.paint(real)
  if(this.lesson?.canvas)this.lesson.paint(real)
  if(this.loupe?.canvas)this.loupe.paint(real)
  if(c.lodge)c.lodge.hall.light(a,t,c.p.clock,camera)
  else if(run)illuminate(view,w,a,t)
  else{
   view.light(a.x,a.y,a.z,t,c.p.clock,rain)
   const sea=smooth(-86,-122,a.x)*smooth(1,19,a.z)*smooth(60,34,a.z)
   if(sea>0){
    env.fogRange.value.y+=41*sea
    env.fogRange.value.x+=6.85*sea
    env.mist.value.lerp(V(.59,.877,.969),.36*sea*env.day.value)
   }
   let fog=shadow(a.x,a.z)*(1-sea)
   if(fog>.013){
    env.mist.value.lerp(V(.252,.233,.451),fog*.718)
    env.shadeTint.value.lerp(V(.423,.377,.679),fog*.64)
    env.fogRange.value.y*=1-.513*fog
   }
   if(pyre>.02){env.mist.value.lerp(V(.706,.28,.165),pyre*.763);env.sunTint.value.y*=1-.244*pyre;env.sunTint.value.z*=1-.274*pyre}
   if(ice>.02){env.mist.value.lerp(V(.653,.791,.98),ice*.664);env.shadeTint.value.z+=ice*.126}
   if(window.localLibrary?.leaves){
    const elven=smooth(28,12,homeD(a.x,a.z)),hendon=smooth(38,18,townD(a.x,a.z))
    if(elven>.01){
     env.sunTint.value.lerp(V(.97,.91,.76),elven*.24*env.day.value)
     env.shadeTint.value.lerp(V(.47,.58,.53),elven*.32*env.day.value)
     env.mist.value.lerp(V(.56,.66,.59),elven*.34*env.day.value)
     env.fogRange.value.y*=1-.18*elven
    }
    if(hendon>.01){
     env.sunTint.value.lerp(V(.96,.89,.78),hendon*.22*env.day.value)
     env.shadeTint.value.lerp(V(.52,.54,.64),hendon*.28*env.day.value)
     env.mist.value.lerp(V(.67,.67,.69),hendon*.3*env.day.value)
    }
   }
  }
  if(preview)this.selection.light(t)
  env.cutaway.value.set(a.x,a.y+.978+a.air,a.z,preview?0:.021+lens.cut)
  const partner=!preview&&b.party?.alive&&b.party.a
  if(partner)env.secondViewer.value.set(partner.x,partner.y+.978+partner.air,partner.z,.02+lens.cut*.93)
  else env.secondViewer.value.w=0
  if(!preview&&!['talk','npc','camera'].includes(this.modal))sightlines(b,env)
  w.update(a.x,a.z,t,[.69,.859,1,1.148][this.settings.quality])
  if(!run&&!c.lodge&&!preview){
   this.aviary.paint(a,t,dt,c.day,preview||!!c.match)
   this.leaves.paint(a,dt,this.settings.quality)
  }
  const talk=this.modal==='talk'||this.modal==='npc'?this.data.o:null
  if(talk&&lens.dialogAspect!==camera.aspect)lens.converse(b,talk)
  const speech=talk?intonation(lens,this,real):null
  if(talk&&c.lodge)c.lodge.hall.cut(camera)
  if(speech?.long){
   env.secondViewer.value.set(talk.x,w.field(talk.x,talk.z)+1.336,talk.z,.021)
  }
  team.paint(b,t,talk?real:dt,camera,!!run||!!c.lodge||preview,talk,speech)
  if(c.lodge)c.lodge.draw(camera,t,real,talk,speech)
  if(preview){
   if(!this.trial)this.examine(real,camera)
   if(camera.aspect<=.8){
    // Keep the turntable in the open part of a tall screen. A lens
    // shift avoids the top-down distortion of aiming at the ground.
    const offset=329,room=this.H-873,ratio=clamp(room/this.H,.313,.68)
    if(!camera.view?.enabled||camera.view.fullHeight!==this.H||camera.view.fullWidth!==this.W)camera.setViewOffset(this.W,this.H,0,offset,this.W,this.H)
    const needed=this.trial?max(.82/ratio,1.081/camera.aspect):(this.k===4?.693:.593)/ratio
    if(needed>1){
     const focus=this.trial?V(this.trial.focus,.96,this.trial.anchor):this.magnify>.068?team.rig.point(2,0,.08,0):V(.024,.918,a.z)
     camera.position.sub(focus).multiplyScalar(needed).add(focus)
     camera.updateMatrixWorld()
    }
   }else this.endOffset()
  }
  if(!c.lodge)this.residents.paint(c,t,camera,talk)
  this.fleet.parkAt(a,t,preview||!!run||!!c.match||!!c.lodge)
  fx.tick(b,dt,rain,ice,pyre,preview?-1:run||c.lodge?1:0,e=>{
   if(preview){this.selection.draw(e,t);return}
   if(this.modal==='camera'||this.modal==='talk'||this.modal==='npc')return
   if(c.lodge)c.lodge.lights(e,t)
   else if(run)run.draw(e)
   else if(c.match)c.match.draw(e)
   else drawMarkers(b,e,c.pin)
   this.hud.world(e)
  })
  if(!preview&&!c.lodge)w.mirror?.prepare(view,team,this.settings.quality)
  const hall=c.lodge?.hall
  if(!hall?.storage.show(this,hall,real))view.draw()
  if(!preview)this.hud.paint(real)
 }
 run(now){
  requestAnimationFrame(t=>this.run(t))
  this.counter++
  if(now-this.stamp>674){
   this.fps=round(this.counter*1000/(now-this.stamp))
   this.counter=0;this.stamp=now
  }
  let dt=clamp((now-this.last)*.001,0,.073);this.last=now
  if(this.toastTimer>0)this.toastTimer-=dt
  else this.toast.style.opacity=0
  if(this.graphicsLost||this.frozen||document.hidden)return
  this.bgm(dt)
  const mouse=this.input.mouse
  mouse.tick(dt)
  if(this.hud.mouseControl)mouse.showStatus(this.hud.mouseControl,this.playing&&!this.settings.touch&&!this.lens.side&&!mouse.alt&&mouse.allowed())
  if(this.view.software){
   if(!this.view.ready()){this.deferred=Math.min(.073,(this.deferred||0)+dt);this.counter--;return}
   dt=Math.min(.073,dt+(this.deferred||0));this.deferred=0
   if(this.desk.dialog)return
   // Menus with no moving actor can keep the last 3D frame. The DOM
   // (including new icons, narrative text and card flips) stays live.
   const idle=this.modal&&!['npc','talk','read','carve','camera','wardrobe','job','skills'].includes(this.modal)
   const scene=[this.page,this.modal,this.k,this.poseId,this.rotation,this.magnify,innerWidth,innerHeight].join('/')
   if(this.lastScene===scene){
    if(idle)return
    if(this.page==='create'&&!this.trial&&!this.twirl&&!this.rotId&&now-this.lastSceneTime<860)return
   }
   this.lastScene=scene;this.lastSceneTime=now
  }
  if(this.voyage?.play)return this.voyage.tick(dt)
  if(this.fleet?.play)return this.fleet.tick(dt)
  if(this.page==='slots'){this.hearth.draw(dt);return}
  if(!this.c)return
  if(this.page==='create'){
   if(this.trial&&!this.trial.step(dt))this.endTrial()
   this.tm+=dt;this.draw(dt,dt);return
  }
  if(this.page!=='play')return
  if(this.album){this.album.draw();return}
  let sim=0
  if(!this.modal&&!this.busy){
   let n=Math.ceil(dt*120)||1
   for(let k=0;k<n&&!this.modal;k++)sim+=this.simulate(dt/n)
  }else this.tm+=dt*.28
  if(this.warpTimer)this.warpTimer=max(0,this.warpTimer-dt)
  this.draw(sim,dt)
 }
}
const app=new Client()
app.init().then(()=>{
 if(__TEST__){
  window.app=app
  window.OakHall=OakHall
  window.Horse=Horse
  window.Stagecoach=Stagecoach
  window.everyday=everyday;window.afterPose=afterPose
  window.personPose=personPose
  window.intonation=intonation
  window.windUp=plan;window.advanceEnemy=enemyAction
  window.stats=()=>({fps:app.fps,page:app.page,modal:app.modal,lv:app.p?.lv,stage:app.p?.main,...app.view.renderer.info.render})
  window.enter=enter
 }
}).catch(e=>{console.error(e.stack);startupError(e)})


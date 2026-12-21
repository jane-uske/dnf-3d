import {V,PI,sin,cos,min,max,smooth,clamp,dist} from './math.js'
import {env} from './paint.js'
import {Horse} from './courser.js'
import {Stagecoach} from './coach.js'
import {posts,progress,duration,tarLength,roadTime} from './postroad.js'
import {region,inRiver,npcs} from './valley.js'
import {sendAlong} from './homecoming.js'
import {pending} from './places.js'
import {personPose} from './cast.js'
import {landscape,imprint} from './album.js'
import {act,frame,text} from './widgets.js'

const settings=[
 // start time, yaw from forward, travel over shot, aim along coach, radius, tilt, height
 [0,.926,-.421,.283,3.668,.116,1.926],
 [3.92,2.394,.463,.457,7.646,.257,1.43],
 [8.281,.453,.774,.522,7.819,.11,1.396],
 [12.106,-1.341,-.476,.436,8.162,.18,1.323],
 [16.188,-2.601,-.603,.394,7.387,.17,1.562],
 [19.46,.509,.693,.471,7.223,.115,1.522]
]
const shots=['随车','车头','车尾','远景']
const hide='riding'
const fare=(name,job,rear)=>rear?[
 '好久没坐回村的车了吧，'+name+'。',
 '我呀，年轻时也打过几天铁。',
 '过河这段，小心颠着。把包搁腿上。',
 '那会儿我师父总说，车上要留一个位置。',
 '若是故人归来，总不能叫他走回去。',
 job?'替我捎个话给岑，明早还是这个点。':'听见铃声了？到家啦。'
]:[
 '坐稳了，'+name+'。往风炉城去喽！',
 '你们俩小时候，没钱也敢来坐车。',
 '一个藏在邮袋里，一个扒着后面的踏板。',
 '这桥换了三回木板。上头的字，我都给留着。',
 '一人刻一半，说将来要一起进城转职。',
 job?'下次和岑一起来，老规矩，两人一张票。':'到了！记得去喷泉边看看。'
]
const returnFare=(p,rear,three)=>rear?[
 ['巴洛','雨篷底下那一排都空着，坐吧。'],
 ['岑','巴洛叔，你还记得我？'],
 ['巴洛','坐我的车从没给过钱的，就你俩。'],
 ['岑','这次有钱！您等我找找……'],
 ['巴洛','收过了。洛笺每年都替你们交。'],
 ['岑','……快到了吧？我想看看她。']
]:[
 ['巴洛',three?'今天可坐满喽，都上来吧！':'两位老客人，上车喽！'],
 ['岑','邮袋缩小了？从前能装下一个我呢。'],
 ['巴洛','早换过啦。旧的我没扔。'],
 ['岑','桥栏上那两笔，也没给刨掉？'],
 ['巴洛','手劲不小。刨了两遍都没刨掉。'],
 ['岑',p.job?'这趟坐完，明天还想来。':'到站啦！老地方，喷泉边等你！']
]
export function stationShop(app){
 const c=app.c,o=app.data.o,to=posts[1-o.i]
 return frame('旧驿邮车','<div class="coach-art"><h2>'+o.station+'　<span>◆</span>　'+to.station+'</h2></div>'+
  '<div class="cabman"><b>巴洛</b><span>赶车人</span></div>'+
  '<div class="speech">捎信还是捎人？反正我都得去一趟'+to.station+'。'+(c.b.homeward?'岑，别往邮袋里钻了。后座给你俩腾着呢。':c.b.party?'一前一后，刚好还有两个座。':'上我旁边坐，路上有个说话的伴。')+'</div>'+
  '<div class="transit-hint">免费搭乘　·　途经清浅河　·　约 23 秒<br>途中按 V 切换镜头，F8 留影，Esc 可提前下车。</div>'+
  '<div class="actions">'+act('close','先等等')+act('depart:skip','直接前往')+act('depart:ride','上车　F','hot')+'</div>','coach-panel')
}
const cue=(code,title)=>act('wheels:'+code,title,'mini')
function cabinHUD(from,to){
 return '<section class="ride-box"><header><b>'+from.station+'</b><div class="ticket"><i></i></div><b>'+to.station+'</b></header>'+
  '<div class="transit-text"><b>巴洛</b><span id="travel-word"></span></div><div class="trip-keys">'+
  cue('turn','换镜头　V')+cue('capture','留影　F8')+cue('pause','暂停')+cue('leave','下车　Esc')+cue('arrive','直达　F')+'</div></section>'
}
// Parked carriages are rendered only near either terminus. One pooled assembly
// and a single driver travel in both directions, without duplicating geometry.
export class PostCoach{
 constructor(app){
  this.app=app
  this.play=false;this.parked=false;this.park=-1
  this.spots=posts.map(q=>progress(q.i,0))
 }
 prepare(){
  if(this.team)return
  const scene=this.app.view.scene
  this.team=new Stagecoach(scene);this.horse=new Horse(scene)
  this.clear()
 }
 clear(){
  if(!this.team)return
  this.team.hide();this.horse.hide();this.parked=false;this.park=-1
 }
 parkAt(a,t,inside){
  if(this.play)return
  let i=inside?-1:posts.findIndex(q=>dist(q,a)<51)
  if(i<0){if(this.parked)this.clear();return}
  this.prepare()
  const q=this.spots[i],{car,horse}=q
  const eye=this.app.view.camera.position
  // Avoid covering the player when rotating behind a parked cabin.
  if(eye.distanceToSquared(V(car.x,car.y+1.678,car.z))<2.43||eye.distanceToSquared(V(horse.x,horse.y+1.337,horse.z))<1.33){
   this.clear();return
  }
  this.parked=true;this.park=i
  const field=this.app.world.field
  this.horse.paint(horse.x,horse.z,horse.yaw,t,0,0,field,smooth(.662,.991,sin(t*.419)))
  this.team.paint(car.x,car.z,car.yaw,t,0,0,field,this.horse)
 }
 begin(i,skip=false){
  const a=this.app,c=a.c,p=c.p
  if(c.run||c.battle||!p.hp||this.play||a.modal!=='coach')return
  this.prepare()
  c.gather(true);c.save()
  a.toastTimer=0;a.toast.style.opacity=0
  this.route=i
  this.play=true
  a.close()
  if(skip){this.stop(true);return}
  this.paused=false;this.lastTap=-.5;this.time=0;this.leg=0;this.mode=0
  this.turn=0;this.pan=0;this.dist=1;this.pointer=null;this.where=progress(i,0)
  const company=!!c.b.homeward
  this.lines=company?returnFare(p,!!i,c.b.party?.alive):fare(p.name,!!p.job,!!i)
  this.team.board(c.b.party?.alive?[p,a.b.party.p]:[p],company)
  this.active=a.modal='ride'
  a.ui.hidden=true
  document.body.classList.add(hide)
  a.box.innerHTML=cabinHUD(posts[i],posts[1-i])
  this.handlePointer(a.box.firstElementChild)
  a.lens.resetZoom();a.team.clear();a.team.rig.node.visible=a.team.rig.shade.visible=false
  a.residents.hide();a.fx.clear();a.team.coat.show(false);a.fx.f.finish();a.fx.g.finish()
  a.aviary.paint(c.a,a.tm,0,false,true)
  this.bell()
  this.render(0)
 }
 handlePointer(el){
  el.onpointerdown=e=>{
   if(e.target.closest('[data-do]'))return
   this.pointer=e.pointerId;el.setPointerCapture(e.pointerId)
   this.prev=[e.clientX,e.clientY]
  }
  el.onpointermove=e=>{
   if(e.pointerId!==this.pointer)return
   if(this.mode!==4){this.mode=4;this.turn=this.angle;this.pan=this.tilt;this.dist=this.radius}
   this.turn-=(e.clientX-this.prev[0])*.0059
   this.pan=clamp(this.pan+(e.clientY-this.prev[1])*.005,-.09,.894)
   this.prev=[e.clientX,e.clientY]
  }
  el.onpointerup=el.onpointercancel=()=>{this.pointer=null}
  el.onwheel=e=>{
   e.preventDefault()
   if(this.mode!==4){this.mode=4;this.turn=this.angle;this.pan=this.tilt;this.dist=this.radius}
   this.dist=clamp(this.dist+.48*Math.sign(e.deltaY),4.16,11.43)
  }
 }
 bell(){
  const sound=this.app.audio
  sound.sample('ding',.229,1.37)
  sound.sample('ding',.211,.943,.15)
 }
 key(cmd,key){
  if(cmd==='pause')this.action('leave')
  else if(cmd==='talk'||cmd==='ok')this.action('arrive')
  else if(cmd==='side'||key==='KeyC')this.action('turn')
  else if(cmd==='photo')this.action('capture')
  else if(key==='Space')this.action('pause')
 }
 action(op){
  if(op==='pause'){
   this.paused=!this.paused
   text('[data-do="wheels:pause"]',this.paused?'继续':'暂停')
  }else if(op==='turn'){
   this.mode=this.mode===4?0:(this.mode+1)%4
   this.turn=[0,.782,3.712,1.364][this.mode]
   this.pan=[0,.161,.187,.362][this.mode]
   this.dist=[0,5.857,6.619,9.141][this.mode]
   this.app.audio.ui('page')
   this.app.notify(shots[this.mode]+'　·　拖动画面可自由转向')
  }else if(op==='leave'||op==='arrive')this.stop(op==='arrive')
  else if(op==='capture')this.photo()
 }
 photo(){
  const a=this.app,{canvas,g}=landscape(a.view)
  imprint(g,canvas.width,canvas.height,{app:a,journey:region(this.where.car.x,this.where.car.z),mate:!!a.b.party?.alive,guest:this.team.homeward,
   message:this.team.homeward?'后来，车上空着的位置终于有人坐了。':a.b.party?.alive?'这次，车上有人陪我说话了。':'这一路的风，我还记得。'})
  canvas.toBlob(blob=>{
   if(!blob){a.notify('保存图片失败，请稍后再试。');return}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob)
   link.download='归风战记_旧驿邮车_'+Date.now()+'.png'
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
  },'image/png')
  a.audio.ui('equip')
 }

 stop(arrive){
  if(!this.play)return
  const a=this.app,c=a.c,p=c.p,id=1-this.route
  this.team.board();this.clear()
  this.play=false;this.paused=false;this.active=''
  a.ui.hidden=false;document.body.classList.remove(hide)
  a.close();a.team.clear()
  const w=a.world
  let spot=arrive?(id?{x:40.57,z:24.81,yaw:PI}:{x:.08,z:125.65,yaw:PI}):this.where.car
  let {x,z,yaw}=spot
  if(!arrive){
   let best=Infinity
   for(let [side,offset] of [[1.85,-.35],[-1.85,-.35],[1.435,1.05],[-1.435,1.05],[.05,-2.251],[0,0]]){
    const g={x:spot.x+cos(yaw)*side+sin(yaw)*offset,z:spot.z-sin(yaw)*side+cos(yaw)*offset}
    const test={...g}
    for(let n=0;n<5;n++)w.push(test,.414)
    const score=dist(g,test)+min(2.521,max(0,1.5-Math.abs(side)))*.39+(inRiver(test.x,test.z)?50:0)
    if(score<best){best=score;x=test.x;z=test.z}
   }
  }
  const point={x,z}
  for(let n=0;n<3;n++)w.push(point,.391)
  c.b.warp(point.x,point.z,yaw)
  c.b.grace=2.98;c.auto=null;c.campTime=0
  sendAlong(c,true)
  a.signal('warp',{g:{name:region(point.x,point.z)}})
  if(arrive){
   p.home=id;c.discover(id)
   this.bell()
  }else a.audio.sample('step',.194,1.084)
  a.lens.snap(yaw-PI,5.672,.219)
  a.lens.step(c.b,0)
  c.nearby=c.nearest()
  a.hud.changed=true
  c.save()
 }
 tick(dt){
  const a=this.app,p=a.c.p
  if(this.paused)dt=0
  this.time+=dt
  a.tm+=dt;p.played+=dt;p.clock=(p.clock+dt/23.8)%24
  if(this.time>=duration){this.stop(true);return}
  this.render(dt)
 }
 render(dt){
  const a=this.app,c=a.c,{camera}=a.view,w=a.world,t=a.tm
  const {meters,speed}=roadTime(this.time)
  const {horse,car,steer}=progress(this.route,meters,this.where)
  const beat=Math.floor(meters/1.295)
  if(beat!==this.lastTap){
   this.lastTap=beat
   if(speed>.221){
    a.leaves.gust(horse,1.324,1.54,horse.yaw)
    for(let side of [-1,1]){
     const x=car.x+side*.851*cos(car.yaw),z=car.z-side*.851*sin(car.yaw)
     a.leaves.gust({x,y:car.y,z},.913,1.26,car.yaw+side*1.261)
    }
    a.audio.sample('step',.264,beat%2?.976:1.187)
    a.audio.sample('step',.177,beat%2?1.235:.834,.065)
    if(beat%2)a.audio.sample('rattle',.075,.682,.084)
    if(beat%7===6)a.audio.sample('ding',.043,1.691,.1)
   }
  }
  let i=settings.length-1
  while(i&&this.time<settings[i][0])i--
  if(i!==this.leg||!this.time){
   this.leg=i
   const [who,phrase]=this.team.homeward?this.lines[i]:['巴洛',this.lines[i]]
   this.team.speaking=who==='岑'
   text('.transit-text b',who)
   text('#travel-word',phrase)
  }
  const ticket=a.box.querySelector('.ticket>i')
  ticket.style.transform='scaleX('+clamp(meters/tarLength)+')'
  const [start,from,pan,target,R,up,H]=settings[i],end=settings[i+1]?.[0]??duration
  const f=clamp((this.time-start)/(end-start))
  const auto=this.mode===0
  this.angle=auto?from+pan*f:this.turn
  this.tilt=auto?up+.021*sin(PI*f):this.pan
  this.radius=auto?R+.486*f:this.dist
  const aim=auto?target:(this.mode===2?.122:.411)
  const point=V().lerpVectors(car,horse,aim)
  point.y+=auto?H:(this.mode===2?1.723:1.442)
  if(auto&&this.team.homeward&&(i===1||i===3||i===5)){
   // Reverse along the road for an eye-level two-shot on the back bench.
   this.angle=PI+(i===1?-.506:.437)*(1-1.3*f)
   this.tilt=.057+.079*cos(f*PI)
   this.radius=(i===3?2.049:2.904)+.19*f+max(0,1.31-camera.aspect)*1.901
   point.set(car.x-1.39*sin(car.yaw),car.y+1.751,car.z-1.39*cos(car.yaw))
  }
  const yaw=car.yaw+this.angle
  const eye=camera.position
  eye.set(point.x+sin(yaw)*cos(this.tilt)*this.radius,point.y+sin(this.tilt)*this.radius,point.z+cos(yaw)*cos(this.tilt)*this.radius)
  eye.y=max(w.field(eye.x,eye.z)+.45,eye.y)
  camera.lookAt(point);camera.updateMatrixWorld()
  a.view.light(car.x,car.y,car.z,t,c.p.clock,c.rain)
  env.cutaway.value.set(car.x,car.y+1.56,car.z,1.02)
  env.secondViewer.value.set(horse.x,horse.y+1.24,horse.z,1.02)
  w.update(car.x,car.z,t,[.69,.859,1,1.148][a.settings.quality])
  a.leaves.paint(car,dt,a.settings.quality)
  this.horse.paint(horse.x,horse.z,horse.yaw,t,meters,speed,w.field,.029)
  this.team.paint(car.x,car.z,car.yaw,t,meters,speed,w.field,this.horse,steer)
  for(let [j,r] of a.team.npc.entries()){
   const n=npcs[j]
   r.node.visible=r.shade.visible=dist(n,car)<40&&dist(eye,n)>2.401&&pending(c.p,n)
   if(r.node.visible){
    r.node.rotation.y=n.yaw
    personPose(r,t+j)
   }
  }
  const d=a.fx.dust
  d.update(dt);d.ambient(w,car.x,car.y,car.z,t,c.rain);d.finish()
  a.view.draw()
 }
}

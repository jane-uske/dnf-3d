// One more line, exactly where the second row of scores stops. In the
// close-up the knife follows the cut, independent of aspect or zoom.
import {T,PI,TAU,sin,cos,min,max,smooth,clamp,mix,rng} from './math.js'
import {Pen} from './mesh.js'
import {bronze,silver,cream,white,birch,ink,brass,stud,carving,hide} from './antique.js'
import {act,frame,keycap,npcFace,esc} from './widgets.js'
import {identify} from './finds.js'
import {handle} from './handling.js'

export const eligible=p=>p?.after?.duels>0
export const swordNote=p=>p.notched?'上排三十七道，下排也三十七道。小小的木屑还留在缝里。':null
export const equal=[
 ['全貌','你把黄布条重新系紧。这一回，结打得很牢。'],
 ['七十四道','谁都没有多赢一场。翻过木剑来，背面的两个数也一样了。'],
 ['新刻痕','紧挨着旧痕的地方，木头露出一条浅浅的新茬。']
]
export function keepsakeScreen(a){
 const p=a.c.match?.actual||a.p,touch=a.settings.touch
 const again=p.notched
 const cue=touch?'向下拖动刻刀，或点下方按钮':'向下拖动刻刀，或按 '+keycap(a.arcade?'Enter':'F')
 return frame('旧日同伴　·　第七十四道刻痕',
  '<div class="cutting"><div class="knife-box"><canvas id="inspect" width="1152" height="728" aria-label="向下拖动刻刀，刻下最后一道"></canvas><div class="notch-cue">'+cue+'</div></div>'+
  '<div class="cut-text letter-paper"><div class="cut-name">'+npcFace(16,80)+'<div><small>从风车下到西桥</small><h2>岑</h2></div></div>'+
  '<p>“'+esc(p.name)+'，你赢了。该给自己刻一笔了。”</p><p>“岑，七年前跑最后一回，是你先到的桥头。”</p><p>“那次也算啊？”</p></div></div>'+
  '<div class="mid actions"><span class="tally">你　37　<span>·</span>　岑　36</span>'+
    act('close','收好木剑')+act('whittle',again?'再刻一次':'一起刻下','hot big')+'</div>',
  'study-frame cut-frame')
}

function knife(p){
 // The point is at the origin. The sharpened bevel and the spine have
 // separate profiles, so the blade can turn in the afternoon light.
 const top=[.0067,.079,-.0021],base=[.0067,.0132,-.0019],tip=[0,0,0]
 const mid=[-.0036,.074,.0027],elbow=[-.0036,.027,.0026]
 const edge=[-.0114,.079,0],toe=[-.0114,.028,0]
 p.face(tip,base,top,mid,0xc6d8f5,silver,.31,1.17)
 p.face(tip,elbow,mid,null,0xbac6e9,silver,.4,.88)
 p.face(tip,elbow,toe,null,white,silver)
 p.face(toe,elbow,mid,edge,white,silver,.653,1.556)
 p.face(tip,base,[.0067,.011,.0018],null,0xd5ccdc,silver)
 p.face(base,[.0067,.011,.0018],[.0067,.078,.0018],top,0x7b798c,silver)
 p.rod([.0025,.037,-.0002],[.0025,.073,-.0002],.00061,ink,20,5)
 p.rod([.0035,.036,.0002],[.0035,.076,.0002],.00045,cream,bronze,5)
 p.rings(-.002,0,0,[[.068,0],[.068,.014],[.071,.016],[.079,.015],[.084,.012],[.087,.017],[.139,.016],[.174,.019],[.179,.016],[.181,0]],0xac4c36,hide,17,.926,1.684)
 for(const [h,r] of [[.069,.016],[.076,.017],[.081,.016],[.09,.018],[.163,.018],[.176,.02]])p.cyl(-.002,h,0,r,.0045,white,bronze,18,r*.983)
 p.matrix(-.002,.11,.016,0,0,0,.012,()=>{
  carving(p,[[0,1.499],[-.811,0],[0,-1.482],[.865,0]],.224,brass,bronze,cream)
  stud(p,0,0,.228,.318,0x62c8bc,20)
 })
}
function curl(p){
 p.grid(47,3,(u,v)=>{
  const a=u*TAU*1.633,t=1-.473*u,r=.00473*t
  p.v(.0045*(v-.5)+u*.004,r*sin(a),.00476-r*cos(a)+u*.0037,u,v,birch,v===0?0xefaa5a:0xfff9d0)
 })
}
function chip(p,i){
 carving(p,[[-.57,.063],[.17,i%2?1.11:.366],[.56,-.44],[-.043,-.218]],.19,cream,birch,0xffda86)
}
export class Engraving{
 constructor(view){
  const group=this.group=new T.Group()
  const shape=(build,i)=>{
   const pen=new Pen()
   build(pen,i)
   const obj=new T.Mesh(pen.toGeo(),view.material)
   group.add(obj);return obj
  }
  this.knife=shape(knife)
  this.curl=shape(curl)
  const r=rng(53723)
  this.flakes=Array.from({length:22},(_,i)=>({
   obj:shape(chip,i),born:r(.03,.99),x:r(-.033,.031),z:r(.003,.022),size:r(.00061,.00291),spin:r(2,9.8)
  }))
 }

 begin(app,glass,canvas){
  this.a=app;this.view=glass
  glass.scene.add(this.group);this.group.visible=true;this.finger=null
  this.t=this.cursor=this.desire=0
  this.automatic=false;this.running=false;this.step=0;this.done=false
  this.since=0
  glass.cut.visible=false
  canvas.onpointerdown=e=>{
   if(this.finger||this.automatic||this.done)return
   canvas.setPointerCapture(e.pointerId)
   this.finger={n:e.pointerId,y:e.clientY,start:this.desire}
  }
  canvas.onpointermove=e=>{
   if(this.finger?.n!==e.pointerId||this.done)return
   const amount=(e.clientY-this.finger.y)/canvas.getBoundingClientRect().height
   if(amount>.006){
    this.running=true
    this.desire=clamp(max(this.desire,this.finger.start+amount*3.613))
   }
  }
  const up=e=>{
   if(this.finger?.n!==e.pointerId)return
   this.finger=null
   if(e.type==='pointerup'&&!this.done)this.go()
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up
  canvas.oncontextmenu=e=>e.preventDefault()
  this.frame(0)
 }
 go(){
  if(this.done||this.automatic)return
  this.automatic=true;this.running=true
 }
 finish(){
  this.done=true
  const a=this.a,p=a.c.match?.actual||a.p
  if(!p.notched){
   p.notched=true
   if(a.p!==p)a.p.notched=true
   identify(a.world,p)
   a.c.save()
  }
  const box=a.box
  box.querySelector('.notch-cue').textContent='第七十四道刻痕'
  box.querySelector('.tally').innerHTML='你　37　<span>·</span>　岑　37'
  const prompt=box.querySelector('[data-do="whittle"]')
  prompt.textContent='明天见';prompt.dataset.do='close'
  const lines=box.querySelectorAll('.cut-text p')
  const answer=['“这下打平了。”','岑把木屑从你手心吹走。两个人都没起身。','“明天还来吧。我在老地方等你。”']
  lines.forEach((e,i)=>{e.textContent=answer[i]})
  box.querySelector('.cut-frame').classList.add('settled')
  handle(a.audio,9,1)
  const t=a.audio.ctx?.currentTime
  if(t!=null)for(let [i,n] of [74,78,81,86].entries())a.audio.note('harp',n,.107,.522,t+.328+i*.196,i%2?.28:-.212,a.audio.closeup)
 }
 frame(dt){
  const view=this.view
  this.t+=dt
  if(this.done){
   this.since+=dt
   if(this.since>2.89)return
  }
  const ready=smooth(.08,.784,this.t)
  if(this.running&&ready>.802){
   if(this.automatic)this.desire=min(1,this.desire+dt*(.673+.612*this.desire))
   this.cursor=min(this.desire,this.cursor+dt*2.065)
   if(this.cursor>0&&this.cursor*5.76>=this.step&&!this.done){
    this.a.audio.sample('step',.097,.761+.046*this.step,.029,-.031)
    this.a.audio.sample('page',.084,2.136+.21*this.step)
    this.step++
   }
   if(this.cursor>=1&&!this.done)this.finish()
  }
  const f=this.cursor,k=smooth(0,.75,this.since),h=smooth(.682,2.451,this.since)
  const cut=view.cut,x=cut.position.x-.00612*f,y=cut.position.y-.04857*f,z=.0845
  cut.visible=f>.003;cut.scale.y=max(.001,f)
  this.knife.position.set(x+.117*k+.017*(1-ready),y+.087*k+.012*(1-ready),z+.11*k+.016*(1-ready))
  this.knife.rotation.set(.435-f*.177+k*.24,-.987+.041*f,-1.224+.045*cos(f*PI*4)-.076*k)
  this.knife.visible=k<.931
  this.curl.position.set(x-.0024-.009*k,y-.0016-.016*k,z+.0045*k)
  this.curl.scale.setScalar(smooth(.07,.931,f)*(1-h))
  this.curl.visible=f>.082&&h<.96
  this.curl.rotation.set(-.4,.334,-.21-1.117*f)
  for(let flake of this.flakes){
   const age=clamp((f-flake.born+this.since)*2.737)
   const o=flake.obj
   o.visible=age>0&&age<1
   if(o.visible){
    const land=sin(age*PI)
    o.position.set(cut.position.x-.0061*flake.born+flake.x*age,cut.position.y-.0485*flake.born-.049*age*age,z+flake.z*land+.003)
    o.rotation.set(age*flake.spin,age*flake.spin*1.31,age*2.736)
    o.scale.setScalar(flake.size*Math.sqrt(land))
   }
  }
  view.center.set(mix(-.637,-.596,ready)-.215*h,mix(-.028,-.046,ready)+.045*h,.087)
  view.goal.copy(view.center)
  view.yawTo=view.yaw=mix(.263,-.096,ready)+.11*sin(h*PI)
  view.tiltTo=view.tilt=mix(.311,.088,ready)+.018*sin(h*PI)
  view.spanTo=view.span=mix(.312,.164,ready)+.274*h
  view.changed=true
 }
}


import {V,TAU,PI,cos,sin,diff,min,round,clamp,angle,dist} from './math.js'
import {act,text,frame,tile,corners} from './widgets.js'
import {timeText,lane,slip,banks,letters,seaLog,caps} from './seamap.js'
const sails=['信鸟','海上日轮','绯红信风']
export function canvasUnlocked(log,i){
 return i===0||i===1&&log.laps>0||i===2&&log.found.length===letters.length
}
const notePage=(m,j)=>{
 const list=letters.map(q=>{
  const open=m.found.includes(q.i)
  return tile('readBottle:'+q.i,open?q.name:'未拾取','bottle-stamp'+(q.i===j?' lit':''),open?'':'disabled')
 }).join('')
 return '<div class="letter-row"><b>漂流信　'+m.found.length+'/5</b>'+list+'</div><p class="sea-notes">'+(letters[j]&&m.found.includes(j)?letters[j].words:'海上飘着蓝光的瓶子，驶近就能捞起。随时返港，信件会收进这本航海簿。')+'</p>'
}
export function manifest(a){
 const m=seaLog(a.p),d=a.data
 const cloth=sails.map((name,i)=>{
  const ok=canvasUnlocked(m,i)
  return act('sailcloth:'+i,ok?name:i===1?'环岛后解锁':'集齐信解锁','mini'+(i===m.sail?' hot':''),ok?'':'disabled')
 }).join('')
 const mode=a.settings.touch?'左手掌舵，右手扬帆。点「校向」对准下一座铃标。':'按住 W 扬帆，A D 转舵，S 倒船。按 F 校向，空格借风冲刺。'
 return frame('渡鸥的航海簿',
 '<div class="sail-art"><h2>小满号　<span>潮灯港环岛邮路</span></h2></div>'+
 '<div class="spread sail-stats"><span>出航 <b>'+m.laps+'</b> 趟　亲自掌舵 <b>'+m.manual+'</b> 趟</span><span>最快一圈　<b>'+(m.record?timeText(m.record):'尚未计时')+'</b></span></div>'+
 '<div class="spread sail-choice"><b>船帆</b><div class="flex">'+cloth+'</div></div>'+
 '<div class="pane sail-book">'+notePage(m,d.bottle??m.found.at(-1))+'</div>'+
 '<p class="transit-hint">'+mode+'<br>依次穿过 11 对金铃，首动计时。请船长领航也能完成委托。</p>'+
 '<div class="actions">'+act('close','再等等')+act('sail:auto','船长领航'+(a.settings.touch?'':'　Q'),'blue')+act('sail','自己掌舵'+(a.settings.touch?'':'　Enter'),'hot')+'</div>','sea-log')
}
const key=(k,name,cls='')=>act('tiller:'+k,name,'mini '+cls)
const pad=(id,label,cls)=>'<button type="button" data-helm="'+id+'" class="btn '+cls+'">'+label+'</button>'
const brass=(s,cls)=>'<section class="sea-brass '+cls+'">'+corners+s+'</section>'
function dashboard(touch){
 const guide=touch?'拖动画面转向　·　轻点海图展开':'W 扬帆　S 倒船　A D 转舵　拖动环视　滚轮缩放'
 const sails=touch?'<div class="helm-port">'+pad('left','左舵','')+pad('right','右舵','')+'</div><div class="helm-star">'+pad('brake','倒船','')+pad('go','扬帆','hot')+'</div>':''
 return '<div class="nautical'+(touch?' navigating':'')+'">'+
 brass('<div class="sail-stage"><b id="sail-to"></b><span id="sail-gates"></span></div><div class="sail-via"><i id="sail-heading">➤</i><b id="sail-dist"></b><span id="sail-time"></span></div><div id="sea-tally"></div>','orders')+
 '<button class="flat" data-do="tiller:map" aria-label="航海图" id="sail-atlas"><canvas width="624" height="624"></canvas><em>'+(touch?'海图':'海图　M')+'</em></button>'+
 '<div id="sail-help">'+key('capture',touch?'留影':'留影 F8')+key('pause',touch?'暂停':'暂停 Esc')+'</div>'+
 '<div class="sea-guidance"><svg viewBox="0 0 36 33"><path fill="#ffad29" stroke="#662405" stroke-width="2" d="M2 3L18 11L34 3L18 30Z"/><path fill="#fff7a4" d="M2 3L18 12V28Z"/><path fill="none" stroke="#fff8a7" stroke-width="1.5" d="M2 3L18 11L34 3"/></svg></div><div class="nautical-tip"></div><div class="helm-gear">'+
 '<p id="sea-hint">'+guide+'</p>'+
 brass('<section class="sail-wheel"><b id="sea-speed"></b><small>米 / 秒</small></section>'+
 '<div class="helm-main"><div class="sail-order"><b id="sea-pilot"></b><span id="sail-wind"></span><i id="sail-aero">➤</i></div><div class="sail-trim"><i></i></div>'+
 '<div class="sail-keys">'+key('help',touch?'领航':'领航 Q')+key('align',touch?'校向':'校向 F')+key('gust',touch?'借风':'借风 Space','hot')+'</div></div>','sail-basis')+
 '</div>'+sails+'<div id="pilot-curtain"></div></div>'
}
function medal(s){
 if(s.time<43)return '信风金章'
 if(s.time<51)return '浪尖银章'
 if(s.time<63)return '白帆铜章'
 return '圆满抵港'
}
export class SeaDial{
 constructor(voyage){
  this.v=voyage
  const b=voyage.app.box
  this.touch=voyage.app.settings.touch||voyage.app.input.touch
  b.innerHTML=dashboard(this.touch)
  this.atlas=b.querySelector('#sail-atlas')
  this.g=this.atlas.querySelector('canvas').getContext('2d')
  this.next=0;this.bigMap=false
  this.needle=b.querySelector('#sail-heading')
  this.wind=b.querySelector('#sail-aero')
  this.bar=b.querySelector('.sail-trim i')
  this.tip=b.querySelector('.nautical-tip')
  this.guide=b.querySelector('.sea-guidance');this.screen=V()
  this.panelEl=b.querySelector('#pilot-curtain')
  this.buttons=b.querySelectorAll('[data-helm]')
  this.help=b.querySelector('[data-do="tiller:help"]')
  this.gust=b.querySelector('[data-do="tiller:gust"]')
 }
 big(){
  this.bigMap=!this.bigMap
  this.atlas.classList.toggle('sail-expanded',this.bigMap)
  this.next=0
 }
 panel(mode){
  let out=''
  const {s,log,old,app}=this.v
  if(mode==='pause')out=frame('海上歇脚',
   '<p>可以随时靠岸，漂流信已保留。本趟航程会结束。</p>'+
   '<div class="pane sailing-info">海图上的金色铃标是下个目的地，浅蓝色星标是漂流信。借风会消耗风力，经过铃标可补满一格。遇到礁石时先倒船，再校向。</div>'+
   '<div class="actions">'+act('tiller:leave','现在返港'+(this.touch?'':'　R'))+act('tiller:pause','继续航行'+(this.touch?'':'　Esc'),'hot')+'</div>','pilot-panel',false)
  if(mode==='done'){
   const best=!s.assist&&(!old||s.time<old)
   const q=app.p.side?.[14]
   const tip=q&&!q.done?'制图学徒余图正在等你，去码头东边找她。':log.laps===1?'解锁「海上日轮」船帆，下次出航时可以换上。':'自己掌舵跑进 43 秒可拿信风金章。'
   out=frame('小满号　抵达潮灯港',
    '<div class="sail-art"><h2>'+(s.assist?'船长领航':medal(s))+'　'+timeText(s.time)+'</h2></div>'+
    '<div class="spread sail-stats"><b>'+(best?'个人新纪录':s.assist?'领航不计入最快记录':'一帆风顺')+'</b><span>响铃 11 次　'+round(s.haul)+' 米　漂流信 '+s.found.length+'/5</span></div>'+
    '<p>'+tip+'</p><div class="actions">'+act('tiller:again','再来一趟')+act('tiller:leave','回到船长身边'+(this.touch?'':'　Enter'),'hot')+'</div>','pilot-panel',false)
  }
  this.panelEl.innerHTML=out
 }
 refresh(){
  const v=this.v,s=v.s,n=s.next||lane.at(-1)
  const point=this.screen.set(n.x,(n.i===1?3.63:4.37)+.136*sin(3*s.t),n.z).project(v.app.view.camera)
  this.guide.hidden=s.done||point.z>1||point.z< -1||Math.abs(point.x)>=.98||point.y< -.98
  if(!this.guide.hidden){
   this.guide.style.transform='translate('+((1+point.x)*v.app.W*.5-18).toFixed(2)+'px,'+((1-min(.846,point.y))*v.app.H*.5-17).toFixed(2)+'px)'
   this.guide.style.opacity=clamp((dist(s,n)-n.r)*.428)
  }
  this.needle.style.transform='rotate('+(-diff(s.yaw,angle(s,n))-PI*.5)+'rad)'
  this.wind.style.transform='rotate('+(-diff(s.yaw,s.wind)-PI*.5)+'rad)'
  this.bar.style.transform='scaleX('+s.pressure+')'
  text('#sail-to',n.name)
  text('#sail-gates','铃标　'+s.stage+' / '+lane.length)
  text('#sail-dist',round(dist(s,n))+' 米')
  text('#sail-time',timeText(s.time))
  text('#sea-pilot',s.auto?'船长掌舵':s.aim>0?'正在校向':'小满号')
  text('#sail-wind',s.boost>0?'乘风破浪':(cos(s.wind-s.yaw)>.326?'顺风':cos(s.wind-s.yaw)<-.594?'逆风':'横风')+'　'+round(s.pressure*100)+'%')
  text('#sea-speed',s.v.toFixed(1))
  this.gust.classList.toggle('hot',s.pressure>=.39&&!s.boost)
  text('[data-do="tiller:help"]',(s.auto?'接舵':'领航')+(this.touch?'':' Q'))
  this.help.classList.toggle('blue',s.auto)
  if(this.count!==s.found.length){
   this.count=s.found.length
   this.v.app.box.querySelector('#sea-tally').innerHTML=letters.map(b=>'<i class="'+(s.found.includes(b.i)?'on':'')+'"></i>').join('')+' 漂流信　'+this.count+'/5'
  }
  const last=v.lastNote
  if(v.tip>0&&last){
   if(this.note!==last.i){this.note=last.i;this.tip.innerHTML='<b>捞到一封信　·　'+last.name+'</b><span>'+last.words+'</span>'}
   this.tip.style.opacity=clamp(v.tip*1.7)
  }else{
   this.note=null
   this.tip.style.opacity=0
  }
  for(let button of this.buttons){
   let pressed=false
   for(let cmd of v.buttons.values())if(button.dataset.helm===cmd)pressed=true
   button.classList.toggle('on',pressed)
  }
  if(s.t>=this.next||v.pointer!==null){this.next=s.t+.033;this.chart()}
 }
 chart(){
  const {s}=this.v,g=this.g,big=this.bigMap,view=big?0:this.v.yaw+this.v.pan-PI
  const x=big?-227.5:s.x,z=big?-14:s.z,R=big?1.358:1.771
  g.save();g.setTransform(624/200,0,0,624/200,312,312)
  let gradient=g.createRadialGradient(0,0,0,0,0,132)
  gradient.addColorStop(0,'#307994');gradient.addColorStop(.67,'#205374');gradient.addColorStop(1,'#1e2d4a')
  g.fillStyle=gradient;g.fillRect(-101,-101,202,202)
  const bearing=view
  g.rotate(bearing)
  g.translate(-x*R,-z*R)
  g.lineWidth=.366;g.strokeStyle='#86d5d851'
  for(let j=-10;j<=6;j++){
   g.beginPath();g.moveTo(-378*R,j*15*R);g.lineTo(-89*R,j*15*R);g.stroke()
   g.beginPath();g.moveTo((-198+j*15)*R,-114*R);g.lineTo((-198+j*15)*R,110*R);g.stroke()
  }
  g.fillStyle='#172a4166';g.fillRect(-445*R,-168*R,409*R,301*R)
  let [L,H,A,B]=caps
  g.strokeStyle='#fbdfa576';g.lineWidth=.627
  g.fillStyle=big?'#275979':'#315d78'
  g.fillRect(L*R,A*R,(H-L)*R,(B-A)*R)
  g.strokeRect(L*R,A*R,(H-L)*R,(B-A)*R)
  function dot(x,z,w,h,c,edge='#291b27',thick=.84){
   g.beginPath();g.ellipse(x,z,w,h,0,0,TAU)
   g.fillStyle=c;g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=thick;g.stroke()}
  }
  for(let [a,b,w,h] of banks){
   if(!big&&Math.hypot(a-x,b-z)>85)continue
   dot(a*R,b*R,w*R,h*R,'#827561','#83b5c2',.947)
   if(w>3)dot((a-.471)*R,(b-.719)*R,w*R*.818,h*R*.724,'#b29971','#ffe1a3',.422)
  }
  g.lineWidth=.769;g.strokeStyle='#e8cca5c4'
  g.setLineDash([2.3,1.29]);g.beginPath();g.moveTo(slip.x*R,slip.z*R)
  for(let q of lane)g.lineTo(q.x*R,q.z*R)
  g.stroke();g.setLineDash([])
  for(let m of letters)if(!s.found.includes(m.i)){
   g.save();g.translate(m.x*R,m.z*R);g.rotate(PI/4)
   g.fillStyle='#81ffff';g.strokeStyle='#132039';g.lineWidth=.718
   g.fillRect(-1.846,-1.846,3.692,3.692);g.strokeRect(-1.846,-1.846,3.692,3.692);g.restore()
  }
  for(let m of lane){
   const hot=m.i===s.stage,w=hot?3.38:2.16
   dot(m.x*R,m.z*R,w,w,hot?'#ffe660':m.i<s.stage?'#67b972':'#cfe8f1')
   if(hot)dot(m.x*R,m.z*R,w+1.874+.873*sin(s.t*4),w+1.874+.873*sin(s.t*4),'transparent','#ffe769',.968)
  }
  g.translate(s.x*R,s.z*R)
  g.rotate(-s.yaw)
  g.beginPath();g.moveTo(0,8.073);g.lineTo(-4.814,-5.714);g.lineTo(0,-3.41);g.lineTo(4.814,-5.714);g.closePath()
  g.fillStyle='#ffffdc';g.fill();g.lineWidth=1.274;g.strokeStyle='#211024';g.stroke()
  g.restore()
  g.save();g.scale(3.12,3.12)
  g.translate(100,100);g.textAlign='center'
  g.fillStyle='#ffecb7';g.font='bold 13px Georgia'
  g.strokeStyle='#180d0c';g.lineWidth=2.76
  const nx=87*sin(bearing),ny=-87*cos(bearing)+4
  g.strokeText('N',nx,ny);g.fillText('N',nx,ny)
  if(big){
   g.font='bold 7px Microsoft YaHei';g.fillStyle='#ffe8b0';g.lineWidth=1.606
   for(let [q,X,Z] of [['天仪岛',-207,21],['白塔',-277,8],['北风哨',-255,-69],['落日礁',-228,-16],['南岸',-197,56]]){
    const u=(X-x)*R,v=(Z-z)*R+2
    g.strokeText(q,u,v);g.fillText(q,u,v)
   }
  }
  g.restore()
 }
}


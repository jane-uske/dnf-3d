import {side,progress} from './story.js'
import {npcBy} from './places.js'
import {act,tile,frame,npcFace,rewardText,atlas} from './widgets.js'
import {dist} from './math.js'

const list=o=>o.writers.map(k=>side.find(q=>q.npc===k))
const state=(p,q)=>p.side[q.i]?.done?'已交付':p.side[q.i]?progress(p,q)>=q.total?'可交付':'进行中':p.lv<q.lv?q.lv+' 级起':'可接取'

export function boardRead(ui){
 const {app,d,p,c}=ui,b=d.o,touch=app.settings.touch,L=list(b)
 if(d.cursor==null){
  const i=L.findIndex(q=>q.i===c.track)
  const order=L.map(q=>({可交付:0,进行中:1,可接取:2,已交付:4}[state(p,q)]??3))
  d.cursor=i<0?order.indexOf(Math.min(...order)):i
 }
 const q=L[d.cursor],n=npcBy[q.npc],memo=p.side[q.i],done=memo?.done,locked=q.lv>p.lv
 const action=memo&&progress(p,q)<q.total?'追踪目标':done?'查看手记':locked?'暂未达等级':'去找'+n.name
 const papers=L.map((t,i)=>{
  const offer=p.side[t.i],folk=npcBy[t.npc],status=state(p,t)
  const availability=offer?.done?' delivered':p.lv<t.lv?' waiting':''
  return tile('poster:'+i,
   '<strong>'+t.title+'</strong>'+npcFace(folk.look,88)+
   '<span>'+folk.name+'　'+t.prize.gold+' 金</span>'+
   '<em>'+status+'</em><i class="pin-head"></i>'+
   (touch?'':'<small>'+(i+1)+'</small>'),'pinned-notice'+availability+(d.cursor===i?' selected':''),'aria-pressed="'+(i===d.cursor)+'"')
 }).join('')
 const goal=memo?q.task+'　'+Math.min(q.total,progress(p,q))+' / '+q.total:'找'+n.role+n.name+'接取　·　'+q.task
 return frame(b.name,
  '<div class="flyers">'+papers+'</div>'+
  '<div class="board-lower pane"><div class="byline"><strong>'+q.title+'</strong><span>Lv.'+q.lv+'　'+n.name+'　'+Math.round(dist(n,c.a))+' 米</span></div>'+
  '<p>'+ (done?q.done:q.body) +'</p><p class="cyan">'+goal+'</p>'+
  '<div class="bounty">'+atlas('loot',15,20)+' '+rewardText(q.prize)+'</div></div>'+
  '<div class="board-end"><span>'+(touch?'点选上方的告示':(app.arcade?'← → 挑选　Enter 确定':'← → 挑选　F 确定'))+'</span>'+
  act('allJobs','全部委托')+act('followPoster',action,'hot',locked?'disabled':'')+'</div>','notice-frame')
}
export function boardAction(ui,op,i){
 const {app,d,c,p}=ui
 if(op==='poster'){
  if(i>=0&&i<d.o.writers.length){d.cursor=i;app.audio.ui('select');app.redraw()}
  return true
 }
 if(op!=='followPoster'&&op!=='allJobs')return false
 const q=list(d.o)[d.cursor]
 if(op==='allJobs'||p.side[q.i]?.done){
  app.open('log',{tab:1,select:q.i,returnTo:'notice',backData:d});return true
 }
 if(q.lv>p.lv){app.notify('达到 '+q.lv+' 级后再来。');return true}
 c.track=q.i;c.auto=null;c.save()
 app.close();app.notify('正在追踪「'+q.title+'」　'+c.trackText)
 return true
}
export function boardKey(ui,code,key){
 const {d}=ui
 if(/^Digit[1-4]$/.test(key))return boardAction(ui,'poster',Number(key.slice(-1))-1)
 if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key))return boardAction(ui,'poster',(d.cursor+(/Left|KeyA/.test(key)?3:1))%4)
 if(code==='ok'||code==='talk'||key==='Enter')return boardAction(ui,'followPoster')
 return false
}

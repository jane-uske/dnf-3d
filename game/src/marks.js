import {woodBadge} from './forest-book.js'
import {round,clamp,max,dist} from './math.js'
import {assess,ranking} from './routes.js'
import {monsterFace,text} from './widgets.js'

// Credit defence and pace as rooms are secured. An untouched opening room
// must not award perfect defence and speed before the first encounter.
export function runningMark(r){
 const meter=assess(r)
 const [chain,timing,guard,,speed]=meter.values
 const sealed=r.over||r.ending>0
 const weight=sealed?1:clamp((meter.n-1+(r.active?.293:0))/max(1,r.graph.rooms.length-1))
 const score=sealed?meter.score:max(0,meter.score-round((guard+speed)*(1-weight)))
 const grade=sealed?meter.grade:score<118?'F':score<205?'E':ranking(score)
 return {grade,score,link:round(chain/2.6),tech:round(timing/2.1),taken:r.hurt}
}
const bars=[
 ['#421021','#210b10','#100711'],
 ['#ff894a','#f31f22','#b20419'],
 ['#ffdc76','#ff8625','#b84b0b'],
 ['#ea91ff','#ad37fa','#681cba'],
 ['#84eff9','#2696ff','#1f39ab'],
 ['#92ff9d','#20d9a7','#09777c']
]
function dye(n){
 const [a,b,c]=bars[n===0?0:(n-1)%5+1]
 return 'linear-gradient('+a+', '+b+' 36%, '+c+' 81%, '+b+')'
}
export function layers(hp,total,n){
 const active=clamp(hp/total)*n
 const left=Math.ceil(active)
 return {left,fill:left?active+1-left:0}
}
export function paintLife(el,u,n){
 const last=el.trail
 const {left,fill}=layers(u.hp,u.maxHp,n)
 if(last===u.hp&&el.remaining===left)return
 const layerChanged=el.remaining!==left
 const fillEl=el.querySelector('i')
 const plate=el.closest('section')
 const count=plate.querySelector('.count')
 if(layerChanged){
  el.style.background=dye(max(0,left-1))
  fillEl.style.background=dye(left)
  if(el.remaining!=null&&el.remaining>left){
   plate.classList.remove('peeled')
   void el.offsetWidth
   plate.classList.add('peeled')
   fillEl.style.transition='none'
   fillEl.style.width='100%'
   void fillEl.offsetWidth
   fillEl.style.transition=''
  }
  count.hidden=n<=1
  count.textContent='×'+left
 }
 el.trail=u.hp;el.remaining=left
 fillEl.style.width=fill*100+'%'
 const trace=el.querySelector('u')
 trace.style.width=fill*100+'%'
}
export const readout='<div class="boss-life"><u></u><i></i></div><em class="count" hidden></em>'
export const floatingMark='<div id="reckon" hidden><section><b id="grade"></b><i id="score"></i></section><div><p><b id="play-link"></b> 操作</p><p><b id="play-tech"></b> 技巧</p><p><b id="play-hurt"></b> 被击</p></div></div><div id="adversary" hidden></div>'
const group={cat:'兽类',dead:'不死族',witch:'魔法师',gob:'林盗',wolf:'兽类',ox:'巨兽',spider:'虫群',warlock:'咏者',frost:'冰灵',knight:'守卫',hermit:'甲壳',admiral:'观潮官',osprey:'翼族'}
export function updateDisplay(h){
 const c=h.c,b=c.b,run=c.run,show=h.app.settings.touch
 const mark=h.marks,info=h.adversary
 const tally=!!run&&!show&&!run.over&&!h.app.modal&&!h.app.down&&!h.challenge
 if(!tally)mark.hidden=true
 else{
  mark.hidden=false
  const r=runningMark(run)
  text('#play-link',r.link+'%');text('#play-tech',r.tech+'%');text('#play-hurt',r.taken)
  text('#score',r.score+' 分')
  if(mark.dataset.grade!==r.grade){
   mark.dataset.grade=r.grade
   const grade=mark.querySelector('#grade')
   grade.textContent=r.grade
   grade.animate([{transform:'scale(1.54) rotate(-6deg)',filter:'brightness(2)'},{transform:'none',filter:'brightness(1)'}],{duration:325,easing:'ease-out'})
  }
 }
 let target=b.lock||h.lastFoe||b.target
 const focus=c.match||show||run?.boss||!target||target.retired||target.death>.511||target.data.boss||target.data.id<0||!b.units.includes(target)||dist(b.a,target)>17.3||target!==b.lock&&(target.lastHit>1.827||!b.combat)
 info.hidden=!!focus
 if(focus){if(h.lastFoe&&(h.lastFoe.retired||h.lastFoe.death||!b.combat))h.lastFoe=null;return}
 if(info.foe!==target){
  const u=target
  info.foe=u
  info.innerHTML=(woodBadge(u.data.artCode,48)||monsterFace(u.data.id,48))+'<section><b><small>'+(u.elite?(window.localLibrary?.leaves?'绿名怪':'精英'):u.data.artCode&&u.data.form==='gob'?'哥布林':group[u.data.form]||'魔物')+'</small> Lv.'+u.lv+'　'+u.data.name+'</b>'+readout+'</section>'
 }
 paintLife(info.querySelector('.boss-life'),target,target.elite?2:1)
 info.style.opacity=1-clamp(target.death*1.986)
}


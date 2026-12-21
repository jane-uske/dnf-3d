import {gates} from './valley.js'
import {act,tile,frame,esc,bossFace,jewelIcon} from './widgets.js'
import {difficulties,difficultyText,raidLore,chart} from './routes.js'
import {canRun,enter} from './instance.js'
import {keepsakes,raidRelic,relicChance,slotNames} from './book.js'
import {seconds} from './math.js'
import {hasForest,groveGate,blockedRoad} from './green-road.js'
import {inWoods,forestIndex,woodBadge,forestPage} from './forest-book.js'

const pins=[[32,68],[17,51],[77,48],[23,22],[78,22],[51,21],[43,40],[66,76]]
const coords=i=>pins[i].join(',')
const paths=[[0,1],[0,7],[0,6],[1,3],[6,3],[6,2],[3,5],[2,4],[4,5],[2,7],[6,5]]
const inset=()=>'<svg class="paper-roads" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">'+paths.map(([i,j])=>'<path d="M'+coords(i)+' L'+coords(j)+'"/>').join('')+'</svg>'
const disabled=x=>x?'disabled':''
function access(win,i){
 const {c,p,d}=win
 if(!c.canEnter(i,false)){
  const n=gates[i].lv
  return p.lv<n-1?'达到 '+(n-1)+' 级后可进入':i>=6&&!p.job?'完成转职后开放':'需收齐前五枚钟齿'
 }
 if(i!==d.o.i&&!p.clears[i])return '首次挑战须到「'+gates[i].zone+'」的入口'
 return ''
}
export function atlasGate(win){
 if(inWoods(win.d))return forestPage(win)
 const {p,d}=win,home=d.o.i,i=d.preview??home,h=d.hard||0,b=p.bests[i]
 const gate=gates[i],reason=access(win,i),level=h?Math.max(p.lv,gate.lv):gate.lv
 const graph=chart(i),prize=raidRelic(i),jewel=keepsakes[prize],rate=Math.round(100*relicChance(p,prize,h))
 const progress=gates.filter((g,j)=>p.clears[j]).length
 const markers=gates.map((o,j)=>{
  const [x,y]=pins[j],first=d.o.i===j
  const text=first?'入口':p.clears[j]?'已通关':'未通关'
  const clr=j===i?' reading':''
  return tile('raidPin:'+j,'<i>'+bossFace(j,47)+'</i><strong>'+o.name+'</strong><span>Lv.'+o.lv+'</span>'+ (first?'<em>所在位置</em>':''),
   'dungeon-pin'+clr+(first?' origin':'')+(access(win,j)?' unopened':''),'style="left:'+x+'%;top:'+y+'%" aria-pressed="'+(i===j)+'" aria-label="'+o.name+' '+text+'"')
 }).join('')
 const book='<div class="paper-map">'+inset()+markers+'<div class="paper-note">通关 '+progress+' / '+gates.length+'　·　已通关的地下城可从任意入口重返</div></div>'
 const badge=b?'<span>最佳　<b>'+esc(b.grade)+'</b>　'+b.score+' 分</span><span>'+seconds(b.time)+'　通关 '+p.clears[i]+' 次</span>':'<span>首次通关　复苏羽毛 × 1</span>'
 const title='<div class="gate-record">'+bossFace(i,83)+'<div><span>Lv.'+level+'　'+gate.zone+'</span><h2>'+gate.name+'</h2><small>领主　'+gate.boss+'</small></div></div>'
 const difficulty=difficulties.slice(0,3).map((s,j)=>act('hard:'+j,s+(canRun(p,i,j)?'':' ◇'),h===j?'hot':'',disabled(!canRun(p,i,j)))).join('')
 let goal='最近路线 '+graph.spawn.depth+' 间　·　全图 '+(graph.rooms.length-1)+' 间'
 return frame('选择地下城','<div class="road-layout">'+
   book+'<aside class="chapter-info" data-raid="'+i+'">'+title+'<div class="raid-slate">'+goal+'</div><p>'+raidLore[i]+'</p>'+
   '<div class="book-relic">'+jewelIcon(prize,43)+'<div><b>'+jewel.name+'　·　'+slotNames[jewel.slot]+'</b><br>领主遗物　'+(rate===100?'首次必掉':'掉落率 '+rate+'%')+'</div></div>'+
   '<div class="trail-value">'+badge+'</div>'+
   '<div class="tier-mark"><i></i>选择难度<i></i></div>'+
   '<div class="trail-hard">'+difficulty+'</div><div class="trail-need '+(reason?'blocked':'')+'">'+
    (reason||(h?difficultyText[h]:p.clears[i]?'通关两次或转职后解锁勇士级。':'通关普通级后解锁冒险级。'))+'</div>'+
   '<div class="trail-enter">'+(home===0&&hasForest()?act('forestMap','格兰之森'):act(i===home?'close':'raidPin:'+home,i===home?'离开':'返回入口'))+act('enter','进入地下城','big hot',disabled(!!reason))+'</div></aside></div>','raid-sheet')
}
export function chooseDungeon(win,i){
 if(!gates[i])return
 if(inWoods(win.d))win.d.forest=i
 else win.d.preview=i
 win.d.hard=0
 win.app.audio.ui('chooseChannel');win.app.redraw()
}
export function openDungeon(win){
 const {app:a,c,d,p}=win,w=inWoods(d),i=w?0:d.preview??d.o.i,hard=d.hard||0
 const gran=w?forestIndex(d,p):undefined,reason=w?blockedRoad(p,gran,hard):access(win,i)
 if(reason||!w&&(!canRun(p,i,hard)||hard>2)){a.notify(reason||'还未解锁该难度');return}
 a.close()
 const el=document.createElement('div'),g=w?groveGate(gates[0],gran):gates[i]
 el.className='raid-intro'+(w?' wood-prologue':i?' raid-intro-region':'')
 const hint=gran?g.tip:i===0?'清空房间后铁闸会落下。蓝光指引去路，红光通向领主，金光通向宝箱。':'闪避可以穿过敌人。瞄准敌人的背后，趁它出招时反击。'
 el.innerHTML='<div class="raid-arrival">'+(w?woodBadge(g.art,146,true):i?bossFace(i,148):'')+'<div><em>Lv.'+(hard?Math.max(g.lv,p.lv):g.lv)+'　'+difficulties[hard]+'</em><h1>'+g.name+'</h1><p>'+hint+'</p></div></div>'
 a.box.append(el)
 a.busy=true
 let ready=false,timer
 const finish=()=>{
  if(!ready||a.curtain!==finish)return
  clearTimeout(timer)
  a.curtain=null;a.busy=false
  a.restoreInput(true);el.classList.add('walk-in')
  setTimeout(()=>el.remove(),297)
 }
 a.curtain=finish
 el.addEventListener('pointerdown',finish)
 const shown=performance.now()
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{
   if(c!==a.c||a.page!=='play')return
   enter(c,i,hard,gran)
  }finally{
   ready=true
   timer=setTimeout(finish,Math.max(80,(p.clears[i]?481:1268)-(performance.now()-shown)))
  }
 }))
}


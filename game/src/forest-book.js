import {act,tile,frame,esc} from './widgets.js'
import {difficulties,chart} from './routes.js'
import {greenRoad,hasForest,nextGrove,blockedRoad,granBest,granWins,greenPromotion} from './green-road.js'
import {getFrame,inkFrame} from './folio.js'
import {seconds} from './math.js'

export function inWoods(d){
 return hasForest()&&d.o.i===0&&!d.other
}
export function forestIndex(d,p){return d.forest??nextGrove(p)}
const tint=m=>'#'+m.color.toString(16).padStart(6,'0')
const dis=t=>t?'disabled':''
const desc=['第一次通关后开启冒险级。','精英增多，怪物等级跟随角色。','怪物的攻击更强，稀有掉落增加。','迎战最强阵容，争夺最高评价！']
// Crop within the sheet, never the source file. Boss faces use the upper
// portion. The full bodies are shown on the selection card.
export function woodBadge(code,size,full=false){
 const f=getFrame('mob'+code),page=window.localLibrary?.pages?.[f?.page]
 if(!f||!page)return ''
 const s=full?(size-3)/Math.max(f.h,f.w):size/f.h*1.41
 const left=(size-f.w*s)/2+(full?0:code==='toxin'?-size*.186:code==='kuro'?-size*.16:code==='brute'?-.11*size:0)
 const top=full?(size-f.h*s)/2:size*.035
 const style='width:'+size+'px;height:'+size+'px'
 return '<i class="wood-badge'+(full?' whole':'')+'" style="'+style+'"><i style="left:'+left+'px;top:'+top+'px;width:'+f.w*s+'px;height:'+f.h*s+'px;background:var(--'+f.page+') -'+(f.u*s)+'px -'+(f.v*s)+'px/'+(page.w*s)+'px '+(page.h*s)+'px no-repeat"></i></i>'
}
export function wardenPreview(box){
 const cv=box.querySelector('.wood-preview')
 if(!cv)return
 const ctx=cv.getContext('2d'),id='mob'+cv.dataset.face
 const frames=window.localLibrary.leaves[id].frames,f=frames[0]
 const y0=Math.min(...frames.map(a=>a.y)),y2=Math.max(...frames.map(a=>a.y+a.h)),x0=Math.min(...frames.map(a=>a.x)),x2=Math.max(...frames.map(a=>a.x+a.w))
 const s=Math.min((cv.height-10)/(y2-y0),(cv.width-12)/(x2-x0)),cx=cv.width*.5-(x0+x2)*.5*s,by=cv.height-4-y2*s
 const start=performance.now()
 let last=-1
 function play(tm){
  if(!cv.isConnected)return
  const t=(tm-start)*.001,cycle=1.05+frames.length*.084+.66,local=(t%cycle)-1.05
  const n=local<0?0:Math.min(frames.length-1,Math.floor(local/.084))
  const index=local>frames.length*.084+.21?0:n
  if(last!==index){
   const a=frames[index]||f
   ctx.clearRect(0,0,cv.width,cv.height)
   inkFrame(ctx,id,index,Math.round(cx+a.x*s),Math.round(by+a.y*s),Math.round(a.w*s),Math.round(a.h*s))
   last=index
  }
  requestAnimationFrame(play)
 }
 play(start)
}
export function forestPage(win){
 const {d,p}=win,i=forestIndex(d,p),m=greenRoad[i],h=d.hard||0,graph=chart(0,i),best=granBest(p,i),reason=blockedRoad(p,i,h),count=greenRoad.filter((_,j)=>granWins(p,j)).length
 const pins=greenRoad.map((gate,j)=>{
  const [x,y]=gate.loc,done=granWins(p,j)>0,locked=!!blockedRoad(p,j)
  return tile('raidPin:'+j,'<i class="wood-medal">'+woodBadge(gate.art,54,true)+'<i>'+(locked?'◆':done?'✓':gate.hidden?'秘':'!')+'</i></i><strong>'+gate.name+'</strong><span>Lv.'+gate.lv+'</span>',
   'wood-pin'+(j===i?' active':'')+(locked?' locked':'')+(done?' done':''),'style="left:'+x+'%;top:'+y+'%;--seal:'+tint(gate)+'" aria-pressed="'+(j===i)+'" aria-label="'+gate.name+' '+(locked?'未开放':done?'已通关':'可挑战')+'"')
 }).join('')
 const tabs=difficulties.map((label,j)=>{
  const block=blockedRoad(p,i,j)
  return act('hard:'+j,label,(j===h?'hot':''),block?'aria-disabled="true" data-tip="'+block+'"':'')
 }).join('')
 const progress=best?'<b>'+esc(best.grade)+'</b>　'+seconds(best.time)+'　'+best.score+' 分　通关 '+granWins(p,i)+' 次':'首通奖励　复苏羽毛 ×1'+(i?'　成长至 Lv.'+m.to:'')
 const advance=greenPromotion(p)&&!p.job?act('forestJob','前往转职','hot'):act('otherMap','其他地区')
 const level=h?Math.max(m.lv,p.lv):m.lv
 const canvas='<canvas class="wood-preview" aria-hidden="true" width="308" height="246" data-face="'+m.art+'"></canvas>'
 return frame('选择地下城　·　格兰之森','<div class="road-layout forest-nav" style="--seal:'+tint(m)+'"><section class="wood-sheet">'+pins+
  act('woodBook','魔物图鉴','wood-browse')+'<div class="wood-index">格兰之森　'+count+' / 8</div></section><aside class="wood-intro" data-raid="0" data-grove="'+i+'">'+
  '<div class="wood-banner">'+canvas+'<div><em>Lv.'+level+(m.hidden?'　隐藏地下城':'')+'</em><h2>'+m.name+'</h2><b>领主　'+m.boss+'</b></div></div>'+
  '<div class="wood-total">最短路线 '+graph.spawn.depth+' 间　·　全图 '+(graph.rooms.length-1)+' 间</div>'+
  '<p>'+m.tale+'</p><p class="wood-tip">'+m.tip+'</p><div class="wood-record">'+progress+'</div>'+
  '<div class="tier-mark"><i></i>选择难度<i></i></div><div class="wood-tiers">'+tabs+'</div>'+
  '<div class="trail-need '+(reason?'blocked':'')+'">'+(reason||desc[h])+'</div>'+
  '<div class="trail-enter">'+advance+act('enter','进入地下城','big hot',dis(!!reason))+'</div></aside></div>','raid-sheet wood-book')
}

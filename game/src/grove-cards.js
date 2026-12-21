import {act,tile} from './widgets.js'
import {woodBadge} from './forest-book.js'
import {forms,greenRoad} from './green-road.js'
export const creatures=Object.values(forms)
export const chosenCard=(d)=>creatures[d.forestCard]?d.forestCard:0
const attacks={
 slash:['挥刀','看清持刀的手。绕到另一侧，可以避开挥砍。'],
 stone:['投石','石头离手前，向左或向右跑开。'],
 bolt:['魔法弹','魔法弹沿直线飞行。先横移，再用三段斩突进。'],
 smash:['重砸','看见它把武器举过头顶，马上向斜前方闪避。'],
 charge:['冲撞','让开面前的直道，等它停下再追击。'],
 rush:['飞扑','它伏地时先别出手，在它扑起时横向闪开。'],
 venom:['喷毒','侧闪后别急着折返，地上的毒雾仍会伤人。'],
 bite:['撕咬','等它张开双臂时侧闪，转身从背后攻击。'],
 axe:['巨斧劈砍','看准落斧的时机，朝外侧闪开。'],
 volt:['落雷','雷圈出现后离开原地，趁收招上挑。'],
 ice:['冰柱','地面凝出冰霜时，跑出脚下的圆圈。'],
 pyre:['火焰爆发','两次火焰先外后内，留在两道火圈之间。']
}
export const firstHome=o=>greenRoad.find(m=>o.boss?m.art===o.artCode:m.list.includes(o.artCode))
export function forestCards(d,p){
 const cur=chosenCard(d),o=creatures[cur],key=o.artCode,home=firstHome(o),mode=d.study||0
 const get=n=>p.groveSeen?.[n.artCode]||0
 const list=creatures.map((n,i)=>tile('wild:'+i,woodBadge(n.artCode,48,true)+'<b>'+String(i+1).padStart(2,'0')+'</b>',
   'specimen '+(n.boss?'royal ':'')+(i===cur?'chosen ':'')+(get(n)?'slain':''),'title="'+n.name+'　讨伐 '+get(n)+' 次" aria-label="'+n.name+'" aria-pressed="'+(i===cur)+'"')).join('')
 const regions=greenRoad.filter(g=>o.boss?o.artCode===g.art:g.list.includes(key))
 const book='<div class="record-sheet"><div class="spread"><b>格兰之森　魔物图鉴</b><small>已讨伐　'+creatures.filter(get).length+' / '+creatures.length+'</small></div><div class="card-grid forest-cards">'+list+'</div>'+
 '<div class="record-note"><div class="inset-plate '+(o.boss?'royal':'')+'"><canvas class="wood-preview" data-face="'+key+'" width="220" height="210"></canvas></div><div><h3>'+o.name+'</h3><small>'+(o.boss?'领主':'普通魔物')+'　讨伐 '+get(o)+' 次</small><p class="paper-line">'+regions.slice(0,3).map(m=>m.name).join('、')+(regions.length>3?' 等':'')+'</p></div></div>'+
 '<div class="spread hunt-path"><span>Lv.'+home.lv+'　'+home.name+'</span>'+act('wild:'+((cur+1)%creatures.length),'下一张　▶','mini')+'</div></div>'
 const [label,advice]=mode===2?o.signature:attacks[o.chain?.[0]||o.style]
 const button=(i,text)=>act('wildStudy:'+i,text,'mini '+(i===mode?'on':''))
 const controls='<div class="card-mode">'+button(0,'姿态')+button(1,'招式')+(o.boss?button(2,'绝招'):'')+'<i></i>'+
  (mode?act('pace',d.slow?'慢放中':'慢放','mini '+(d.slow?'on':''))+act('repeat','重播','mini'):
   act('closer',d.closeView?'看全身':'看近景','mini')+act('rotate','转身','mini'))+'</div>'
 return '<div class="records grove-cards">'+book+'<div class="record-display"><div class="record-stage"><canvas width="768" height="376" id="lesson" data-monster="'+o.id+'" data-animal="'+key+'"></canvas>'+
 (mode?'<em id="card-progress"></em>':'')+'</div>'+controls+'<div class="card-tell"><div class="spread"><b>'+label+'</b><span id="card-clock">'+(mode?'观察起手':'拖动模型可转身')+'</span></div><p>'+advice+'</p></div></div></div></div>'
}
export function cardInput(app,op,i){
 const d=app.data
 if(op==='wild'&&creatures[i]){
  d.forestCard=i;d.study=0;d.angle=-.256;d.closeView=false
 }else if(op==='wildStudy'){
  d.study=i;d.closeView=false
 }else return false
 app.redraw()
 return true
}

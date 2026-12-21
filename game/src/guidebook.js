import {act,tile,atlas,monsterFace} from './widgets.js'
import {enemies} from './roster.js'
import {known,habitat,printed} from './bestiary.js'
import {signatures} from './tactics.js'
const reports=[
 ['棘木横扫','它挥棒之前，耳尖会往后收。别后退，迎着空出来的腋下绕到背后。','它把每一次胜仗刻在棒身。细看那些豁口，有一半是拿它劈柴留下的。'],
 ['投石','盯住举石的手。石头离手时横移，趁它伸手去摸腰后的布袋，一口气贴上去。','它挑石头比挑金币仔细。最圆的那一颗留着打水漂，见谁都舍不得扔。'],
 ['裂地斧','抬斧时有霸体。避开正面扇形，或是钻到怀里，用投技摔倒它。','旧斧柄上嵌了一圈牛角，握久了发亮。它像爱惜自己的角一样爱惜这把斧头。'],
 ['荆牙','前脚一抬就要咬人。横跨一步，等它扑空，趁它收腿时上挑。','晨露压弯蛛网的时候，它会把四周的松针一根一根拔下来。'],
 ['追月扑','起跑后有霸体。看准地上的长条往侧面闪，追到它停下的位置再出手。','它从不朝天上叫。只在河里的月亮被踩碎时，跟着水花一路狂奔。'],
 ['雷球','杖顶电光汇成圆环时横移。避开直线飞来的法球，立刻贴身连击。','守夜人说，远处那盏蓝灯刚亮，家里的铜盆就跟着嗡嗡响。'],
 ['锈刃重挥','剑锋扫过前方半圈。别在剑尖等，绕到披风一侧，或在近身时用投技。','锈蚀已经咬穿面甲，靴跟还擦得锃亮。谁把它留在了最后一次点名里？'],
 ['凝霜','寒气在脚下结成圆阵。看到冰圈就移出边缘，等冰锥碎开再折返。','她脚边没有一片完整的雪花。走过的地方，松枝都结着冰铃。'],
 ['灼地重击','斧头砸下后前方还会爆一次。先避斧刃，再从侧面绕开第二圈火。','铸钟人曾拿它的角比过炉膛。那时它还肯低头，慢慢让人量。'],
 ['暮色三连','抬手摇铃，三道咒光散开。远处站在两线之间，近处往侧后方闪。','走得近些，能听见它在小声对着空钟楼报时。每回都差了一分钟。'],
 ['断翼重斩','羽翼张开时它会横斩。等它锁定方向，再越过肩头绕到背面。','翅膀只剩下半截，守卫依旧记得展翼的礼节。'],
 ['伐木重斩','躲过斧刃后还有一次震地。从背后的皮带一侧切入，等他拔斧时追击。','那座工棚门背后有两道刻痕。杜铎蹲下来，一道一道地摸过去。'],
 ['毒牙撕咬','前腿压低后立刻咬向正前。侧闪到腹部旁，等扑咬落空再出手。','进洞前先想好最不愿忘记的声音。出来时若还记得，就别回头。'],
 ['雷柱','看清脚下的雷光，横移离开落雷点，等最后一道雷劈完再靠近。','引雷官的长枪朝着驿站。每次打雷，他都侧耳听一听马蹄声。'],
 ['冰牢','别在冰圈里停下。这一轮过后留意环形寒气，靠近中心找空地。','芙洛的灯没有油。里面是一封折得太厚，怎么也塞不进信封的信。'],
 ['蛮力冲撞','冲撞会穿过原来的站位。往侧面避，别沿着长条的方向跑。','他敲过上千次钟。提起最中意的一件作品，他指了指门上的铜环。'],
 ['双斩','第一剑闪过去，第二剑会扫得更宽。别立刻回头，等剑尖落低再接近。','岑用拇指蹭了蹭剑柄，低声说了一句，“还是你先出招。”'],
 ['飞扑','落地前离开地面的红圈。绕向两翼的后方，留心下一次起跳。','天秤称过万千封信。只有那张纸轻得像风，却让一边的秤盘触到了地。'],
 ['穿浪','压戟时沿红线的垂直方向侧闪。若她把戟举过头顶，留意戟尖落下的地方。','铜盘下有两行幼稚的字。“小满造船。姐姐看星。”'],
 ['碎锚钳','双钳张开时绕去背面。它有硬壳护身，击破霸体或是一把摔倒它。','断掉的桅杆上还有半面旗。铁鲸一眼就认得，那是他从前跟的船。'],
 ['逐帆俯冲','翼尖向上，一收爪子就要俯冲。红线一亮，侧闪后回头追击。','它从来不去抢渔船上的鱼。听到领航哨，倒会停下来等一等。']
]
const number=i=>String(i+1).padStart(2,'0')
const portrait=monsterFace
export const currentCard=(p,d)=>d.record??p.codex?.last??0
function cards(p,id){
 return '<div class="card-grid">'+enemies.map((e,i)=>{
  const have=known(p,i)
  const label=have?e.name:'未收集　'+number(i)
  return tile('record:'+i,(have?portrait(i,61):portraitBack(61))+'<b>'+number(i)+'</b>',
   'specimen '+(!have?'missing ':'')+(e.boss?'royal ':'')+(i===id?'chosen':''),'aria-label="'+label+'" title="'+label+'"')
 }).join('')+'</div>'
}
const portraitBack=w=>atlas('bestiary',11,w,4,3)
const frame=(body,i,have)=>'<div class="inset-plate '+(enemies[i].boss?'royal ':'')+(have?'':'missing')+'">'+body+'</div>'
export function fieldPage(d,c){
 const p=c.p,i=currentCard(p,d),f=enemies[i],have=known(p,i),place=habitat(i)
 const mode=d.study||0,special=mode===2&&f.boss
 const [name,counter,lore]=reports[i]
 const proof=p.codex.legacy&(1<<i),n=p.codex.wins[i]
 const tally=proof?n?'旧档收录　新讨伐 '+n:'旧档收录':n?'讨伐 '+n+' 次':f.boss?'未收录 · 首领':'未收录'
 const item=frame(have?portrait(i,114):portraitBack(114),i,have)
 const label=have?f.name:'未署名的卡片'
 const home=place.name.split(' · ')[0]
 const nav=act('hunt:'+i,(c.lodge?'出门追踪':'标记')+(f.boss||i>18?'入口':'营地'),'mini '+(c.run?'':'blue'),c.run?'disabled':'')
 const info='<div class="record-note">'+item+'<div><h3>'+label+'</h3><small>'+tally+'</small>'+
  '<p class="paper-line">'+(have?lore:'据说在'+home+'附近能找到它。第一次击败它时，这封信就会拆开。')+'</p></div></div>'
 const plate=(n,label)=>act('study:'+n,label,'mini '+(n===mode?'on':''))
 const control='<div class="card-mode">'+plate(0,'姿态')+plate(1,'招式')+(f.boss?plate(2,'绝招'):'')+
  '<i></i>'+(!mode?act('closer',d.closeView?'看全身':'看近景','mini')+act('rotate','转身','mini'):
    act('pace',d.slow?'慢放中':'慢放','mini '+(d.slow?'on':''))+act('repeat','重播','mini'))+'</div>'
 const tell='<div class="card-tell"><div class="spread"><b>'+(special?signatures[i-11][0]:name)+'</b><span id="card-clock">'+(mode?'观察起手':f.boss?'首领 · 可看绝招':'拖动模型可转身')+'</span></div><p>'+
 (special?signatures[i-11][1]+'。蓄力期间也可以打空黄色架势条，抢先打断。':counter)+'</p></div>'
 let show=have?'<div class="record-stage"><canvas width="768" height="376" id="lesson" data-monster="'+i+'"></canvas>'+(mode?'<em id="card-progress"></em>':'')+'</div>'+control+tell:
  '<div class="sealed-plate">'+portraitBack(176)+'<h2>尚未收录</h2><p>去 '+home+' 寻找第 '+number(i)+' 张卡片</p><small>首次讨伐后可查看立体肖像与招式</small></div>'
 return '<div class="records"><div class="record-sheet"><div class="spread"><b>邮路魔物图鉴</b><small>收藏　'+printed(p)+' / '+enemies.length+'</small></div>'+cards(p,i)+info+
  '<div class="spread hunt-path"><span>Lv.'+place.lv+'　'+home+'</span>'+nav+'</div></div><div class="record-display">'+show+'</div></div>'
}
export function fieldAction(app,op,i){
 const d=app.data,p=app.p
 const id=currentCard(p,d)
 if(op==='record'){
  d.record=i;d.study=0;d.closeView=false;d.angle=-.256
 }else if(op==='hunt'&&i===id&&!app.c.run){
  const dest=habitat(id)
  app.c.lodge?.depart(false,true)
  app.c.auto=dest;app.close();app.notify('已标记「'+dest.name+'」')
  return true
 }else if(d.tab!==6&&!known(p,id))return false
 else if(op==='study'){
  d.study=i;d.closeView=false
 }else if(op==='rotate'){
  d.angle=(d.angle??-.256)+Math.PI*.5
  return true
 }else if(op==='closer'){
  d.closeView=!d.closeView
  const el=app.box.querySelector('[data-do="closer"]')
  if(el)el.textContent=d.closeView?'看全身':'看近景'
  return true
 }else if(op==='pace'){
  d.slow=!d.slow
  const el=app.box.querySelector('[data-do="pace"]')
  if(el){el.textContent=d.slow?'慢放中':'慢放';el.classList.toggle('on',d.slow)}
  return true
 }else if(op!=='repeat')return false
 app.redraw()
 return true
}


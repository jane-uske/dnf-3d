import {classicKeys,originalKeys} from './commands.js'
import {clamp,max,min,round,floor,rng} from './math.js'

export const classes=[
 {name:'逐风剑士',short:'剑士',nickname:'行舟',weapon:'重剑',tint:0xf6bd58,hp:236,mp:90,atk:13,info:'手持重剑，斜步切入。上挑之后，用多段斩把敌人留在空中。',trait:'近战 · 浮空追击',lore:'你替邮驿跑过三年山路。那把卷刃的练习剑上，还刻着你和岑比赛挥剑的次数。',jobs:[
  ['流岚剑宗','普攻追加风刃，技能冷却缩短 18%。','风从刃上生，拔剑便成阵。','万刃归风',0x70deff],
  ['赤誓狂刃','攻击提高 22%，攻击命中吸取生命。','每一道旧伤，都替你记着誓言。','血月断空',0xff5545]]},
 {name:'炽拳武者',short:'拳师',nickname:'夏棠',weapon:'拳铠',tint:0xff7644,hp:278,mp:82,atk:12,info:'拳脚贴身压制。快速连打积攒斗志，趁敌人出招时强行破甲。',trait:'近战 · 破招连打',lore:'你的第一双拳套是岑替你缝的。针脚歪了，他说挨揍的时候，谁还顾得上看针脚。',jobs:[
  ['鸣凰拳师','每五次连击爆出气浪，技能冷却缩短 18%。','双拳一振，百鸟惊飞。','鸣凰百裂',0x41f5ef],
  ['擎山力士','生命提高 30%，重击破甲值翻倍。','山石有裂隙，钢甲也一样。','擎山裂地',0xff8e39]]},
 {name:'荒野枪客',short:'枪手',nickname:'北辰',weapon:'双铳',tint:0x64cdf0,hp:201,mp:108,atk:12,info:'双枪交错开火，移动中也能射击。先用爆弹收拢敌人，再扫射。',trait:'中远程 · 移动射击',lore:'黄昏前的最后一趟邮车，总要等岑来坐副驾。这回你把那个座位空了许多年。',jobs:[
  ['疾羽游侠','普攻穿透目标，暴击率提高 20%。','两颗子弹可以同时抵达。','穿云乱舞',0x86d9ff],
  ['重炮工匠','子弹命中时溅射，技能伤害提高 24%。','火药与精密齿轮也是一门艺术。','落日轰击',0xffab34]]},
 {name:'星灯术士',short:'术士',nickname:'暮雪',weapon:'月杖',tint:0xc991fc,hp:189,mp:156,atk:15,info:'以魔弹和星阵牵制敌人。魔力充足时用漩涡聚怪，再打出大范围爆发。',trait:'远程 · 元素控制',lore:'你会替每一封迷路的信点一盏星灯。那封寄往钟楼的信，在窗前亮了整整七年。',jobs:[
  ['雷霆织者','雷击会跳向附近目标，技能冷却缩短 18%。','从此你在云上织出雷雨。','天幕雷织',0x67d3ff],
  ['蚀月灵使','技能提高 24%，命中持续恢复魔力。','月光熄灭之处，仍有星灯。','寂夜降临',0xcf7aff]]},
 {name:'守钟行者',short:'行者',nickname:'沉岳',weapon:'钟锤',tint:0xffd88b,hp:272,mp:106,atk:14,info:'抡锤聚怪，重击破甲。三次命中积满钟鸣，下一次技能引发回响，为同伴恢复生命。',trait:'近战 · 重击支援',lore:'你和岑一同学武那年，你已经三十六。旁人笑你太晚，他却偷偷把新锤放在了你家门前。',jobs:[
  ['晨钟颂师','回响额外治疗，附近队友获得护盾。','愿每声钟响，都有人循声归来。','晨曦礼赞',0x71ffdb],
  ['熔岭重卫','回响化为熔火重击，破甲值提高 40%。','这一次，让铁和石头听我的话。','地脉轰鸣',0xff7831]]}
]
export const meleeClass=k=>k===0||k===1||k===4
export const skillNames=[
 ['破风上挑','折影三连','回风旋刃','裂地重斩','剑气纵横'],
 ['冲天肘','疾风回踢','缠龙擒','撼地拳','狮心连打'],
 ['挑空弹','交叉火力','引力弹','榴火轰炸','零点速射'],
 ['升星焰','星落阵','暗星漩涡','霜晶爆裂','四象共鸣'],
 ['鸣钟挑','三叠浪','回潮锁','崩岩坠','长鸣镇海']
]
export const skillDescs=[
 ['从下向上挑飞一片敌人，起手短暂霸体。','向目标突进，三次斩击可追击浮空目标。','卷起周身敌人，将其拉至面前并挑空。','跃起砸向地面，强力破甲并击倒。','消耗 60 斗志，在身前交错斩出九道剑气。'],
 ['近身冲肘将敌人击飞，起手短暂霸体。','转身横踢两次，第三击将敌人踢远。','以气劲将敌人拉近，强行摔下再弹起。','爆裂重拳震地，短暂霸体，强力破甲。','消耗 60 斗志，使出十二次快速连打。'],
 ['上扬射击，将敌人击至空中。','向前方扇面连射，能同时击中多个目标。','投射磁力弹，把周围敌人吸到爆点。','发射爆弹，落地炸飞一片敌人。','消耗 60 斗志，短时间内倾泻十发穿甲弹。'],
 ['在目标脚下引爆星火并挑飞。','在目标周围降下三轮星雨。','制造会牵引周围敌人的暗星。','冰晶炸开，冻结无霸体的敌人。','消耗 60 斗志，召来连续的元素爆发。'],
 ['沉肩向上掀锤，大范围挑飞敌人，起手有霸体。','踏步敲响三道音浪，追击浮空目标。','甩出旋转的钟链，把敌人收拢到身前。','腾身抡锤砸地，击穿霸体，震起石浪。','消耗 60 斗志，落下巨钟连震，保护范围内的同伴。']
]
export const unlock=[1,2,3,6,10,18]
export const cooldown=[2.24,4.13,7.82,10.27,13.4,16.32]
export const mpCost=[6,11,15,21,0,20]
export let keys=originalKeys
export function configureKeys(arcade){keys=arcade?classicKeys:originalKeys}
export const ranks=['普通','精良','稀有','远古','传说']
export const rarity=['#f2e6d5','#75c6ff','#d79aff','#ff84b7','#ffba43']
export const rankColor=tier=>globalThis.localLibrary?.leaves?(['#ffffff','#68d5ed','#b36bff','#ff6be6','#ffb400'][tier]||rarity[tier]):rarity[tier]
export const slotNames=['武器','上衣','靴子','戒指','项链']
export const consumables=['红莓药剂','蓝露药剂','归途羽印','蜂蜜面包','烟熏兽肉']
export const potIcons=[8,9,10,12,13]
export const slotsIcons=[0,4,5,6,7]
const roots=[['旧驿','青苔','雷沼','雪鸦','赤铜','守夜','无声','归风'],['山猫','巡林','风鸣','白霜','熔心','余烬','夜航','风誓'],['游隼','狼牙','雷兽','冰镜','狮心','孤星','风暴','不灭']]
const armorNames=['','皮甲','长靴','指环','吊坠']
const famous=[['松枝','九月潮','青岚','焚桥','旧日回声'],['铜扣','白狼','百裂','碎山','日出之前'],['灰隼','跃火','游星','晨昏','最后一班邮车'],['星木','薄雾','苍穹','晚祷','长明的灯'],['老铜','潮涌','紫荆','吼狮','故乡的钟声']]
// Relics retain normal stat rolls and forging. Their active effects are evaluated
// from equipped slots at the moment of a hit, never from the journal or bag.
export const keepsakes=[
 {name:'门前新芽',slot:3,title:'又一年',text:'攻击浮空中的敌人，伤害提高 18%。',color:0xacff62},
 {name:'沉月蛛坠',slot:4,title:'牵丝',text:'聚怪技 Q 的范围扩大 16%，牵引力提高 25%。',color:0xe685ff},
 {name:'雷鸣长靴',slot:2,title:'电光',text:'极限闪避后 4 秒内，下一个命中的招式必定暴击。',color:0x63bbff},
 {name:'雪夜灯盏',slot:4,title:'守夜',text:'受击存活且生命低于 35%，恢复 15% 生命。冷却 45 秒。',color:0x92edff},
 {name:'炉心重铠',slot:1,title:'碎铁',text:'重击削减的霸体值提高 25%。',color:0xff7044},
 {name:'停摆之刻',slot:3,title:'借时',text:'击破霸体后，所有招式的剩余冷却缩短 2 秒。',color:0xffbb52},
 {name:'断翼行靴',slot:2,title:'归雁',text:'每打出 20 连击，恢复 5% 魔力，获得 5 点斗志。',color:0xfff5b5},
 {name:'缺口铜扣',slot:4,title:'约定',text:'每次施展转职秘技，首次命中时获得 24 点斗志。',color:0xffb786},
 {name:'汐星盘',slot:4,title:'反潮',text:'破招或背击时，伤害额外提高 20%。两者同时触发只计算一次。',color:0x50eede}
]
// Relic 7 belongs to the reunion, independently of the dungeon index.
export const raidRelic=id=>id===7?8:id
export const wears=(p,id)=>p.equip[keepsakes[id].slot]?.relic===id
export function keepsake(p,id,lv,tier){
 const r=keepsakes[id]
 return {...gear(p,r.slot,lv,tier,r.name),relic:id}
}
export function relicChance(p,id,hard=0){
 if(p.equip.concat(p.bag,p.safe||[]).some(e=>e?.relic===id))return [.14,.31,.57,.84][hard]
 return 1
}
export const statLabels={atk:'攻击',def:'防御',hp:'生命',mp:'魔力',crit:'暴击',speed:'移速',haste:'冷却缩减'}
export const need=l=>round(88+33*l+2.2*l*l)
export const jobName=p=>p.job?classes[p.k].jobs[p.job-1][0]:classes[p.k].name
export function skillName(p,i){
 if(p.k===0&&p.job===1&&globalThis.localLibrary?.blade){
  if(i===1)return '五段斩'
  if(i===3)return '拔刀斩'
 }
 return i<5?skillNames[p.k][i]:p.job?classes[p.k].jobs[p.job-1][3]:'转职秘技'
}
export function cdFor(p,i){return cooldown[i]*(1-p.stat.haste/100)*(1-max(0,p.skill[i]-1)*.037)}
export function gear(p,slot,lv,tier,custom=''){
 const id=++p.serial,k=p.k
 let n=slot?roots[(tier+id)%3][clamp(floor(lv/2.61),0,7)]+armorNames[slot]:famous[k][tier]+classes[k].weapon
 if(!slot&&lv>=4&&!custom)n=roots[id%3][clamp(floor(lv/2.61),0,7)]+' · '+n
 let e={id,slot,lv:clamp(lv,1,18),tier,plus:0,name:custom||n,stats:{}}
 const b=e.stats,w=1+tier*.225
 if(slot===0)b.atk=round((4+lv*1.58)*w)
 if(slot===1){b.def=round((4+lv*1.41)*w);b.hp=round((15+lv*3.13)*w)}
 if(slot===2){b.def=round((2+lv*.67)*w);b.speed=round(2+tier+lv*.277)}
 if(slot===3){b.atk=round((1+lv*.467)*w);b.crit=round((2+lv*.28)*w)}
 if(slot===4){b.mp=round((10+lv*2.33)*w);b.haste=round(1+lv*.3+tier)}
 if(tier>0){const fn=rng(id*27+lv*61+slot)
  for(let i=0;i<(tier>2?2:1);i++){
   let a=fn.pick(['crit','hp','atk','mp','def'])
   b[a]=(b[a]||0)+round(fn(1,1.5)*(a==='hp'?10+lv*1.47:a==='mp'?8+lv:a==='crit'?1+tier:1+lv*.22))
  }
 }
 return e
}
export function bonus(e){
 if(!e)return {}
 let out={}
 for(let [key,v] of Object.entries(e.stats))out[key]=round(v*(1+e.plus*.095))+(key==='atk'||key==='def'?e.plus:0)
 return out
}
export function power(e){
 return (e?.relic!=null?5+round(e.lv*.39):0)+round(Object.entries(bonus(e)).reduce((s,[k,v])=>s+v*({atk:4,hp:.26,mp:.23,def:2.45,crit:3.1,speed:3,haste:3}[k]||1),0))
}
export const sale=e=>round(12+e.lv*4+e.tier*23+e.plus*21)
export function derive(p,heal=false){
 const base=classes[p.k],lv=p.lv-1
 let s={atk:base.atk+lv*2.31,def:lv*1.12,hp:base.hp+lv*24,mp:base.mp+lv*5,crit:7,speed:0,haste:0}
 for(let e of p.equip)for(let [a,v] of Object.entries(bonus(e)))s[a]+=v
 s.atk*=1+.042*p.skill[6];s.hp*=1+.064*p.skill[7]
 if(p.job===1){
  if(p.k===2)s.crit+=20
  else if(p.k!==4)s.haste+=18
 }else if(p.job===2){
  if(p.k===0)s.atk*=1.22
  if(p.k===1)s.hp*=1.3
 }
 s.haste=min(s.haste,42)
 for(let a in s)s[a]=round(s[a])
 p.stat=s
 p.hp=heal?s.hp:min(p.hp,s.hp)
 p.mp=heal?s.mp:min(p.mp,s.mp)
}
export function newHero(k,name){
 const p={schema:2,name,k,lv:1,exp:0,gold:110,ore:3,hp:0,mp:0,job:0,serial:0,
   skill:[1,0,0,0,0,0,0,0],sp:0,bag:[],safe:[],safeLv:0,receipts:[],parcels:[],postmark:0,innStyle:0,equip:[null,null,null,null,null],cons:[6,5,2,3,1],revive:3,
   x:1.03,z:120.91,yaw:1.311,home:0,known:[0],visited:[],main:0,counts:{},side:{},looted:[],post:[],clears:{},bests:{},choices:[],
   clock:9.36,played:0,kills:0,peak:0,deaths:0,comboXp:0,weather:0,focus:0,volume:0.64}
 p.equip[0]=gear(p,0,1,0,['缺口的练习剑','旧皮拳套','退役双铳','木枝法杖','旧船钟锤'][k])
 p.equip[1]=gear(p,1,1,0,'邮差短褂')
 derive(p,true)
 return p
}
export function xp(p,amount,notify=()=>{}){
 if(p.lv>=18)return 0
 p.exp+=floor(amount)
 let d=0
 while(p.lv<18&&p.exp>=need(p.lv)){
  p.exp-=need(p.lv);p.lv++;d++;p.sp+=p.lv%3===0?2:1
  if(p.lv===18)p.exp=0
  for(let i=0;i<5;i++)if(p.lv===unlock[i]){p.skill[i]=1;notify('学会技能　'+skillName(p,i)+'  ['+keys[i]+']','#83f4ff')}
  derive(p,true)
 }
 return d
}
export function equip(p,id){
 let i=p.bag.findIndex(e=>e.id===id)
 if(i<0)return false
 const e=p.bag[i]
 if(e.lv>p.lv)return false
 p.bag.splice(i,1)
 if(p.equip[e.slot])p.bag.push(p.equip[e.slot])
 p.equip[e.slot]=e;derive(p)
 return true
}
export function learn(p,i){
 if(!p.sp||p.skill[i]>=5||i<6&&p.skill[i]===0)return false
 p.sp--;p.skill[i]++
 derive(p)
 return true
}
export function price(e){
 const step=e.plus+1
 return {gold:24+step*19+e.lv*3+e.tier*6,ore:step<4?1:step<7?2:3,odds:[1,1,1,.92,.83,.73,.62,.53,.44,.38][e.plus]||0}
}
export function enhance(p,e){
 const t=price(e)
 if(!t.odds||p.gold<t.gold||p.ore<t.ore)return null
 p.gold-=t.gold;p.ore-=t.ore
 if(Math.random()>t.odds)return false
 e.plus++;derive(p);return true
}
export const icons={bag:'背包',skills:'技能',map:'地图',log:'任务',pause:'选项'}


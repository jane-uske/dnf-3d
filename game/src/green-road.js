// The eight forest expeditions share their southern gate with the first
// story dungeon. They have their own graph, rewards, records and save state.
// Deliberately keep the campaign indices stable for existing save files.
export const greenRoad=[
 {name:'幽暗密林',boss:'牛头巨兽',art:'brute',terrain:0,lv:3,to:4,loc:[46,71],
  rows:['.B.','.e.','ta.','.@.'],color:0x75d74d,
  rooms:'哥布林哨口|林间岔路|古木营地|巨斧营地',
  tale:'营火旁有几枚新鲜的牛蹄印。林纳斯让你沿着车辙追过去，把被哥布林抢走的东西带回来。',
  last:'藏在树洞里的孩子们抱着包裹跑了出来。通往密林深处的小路上，留下两排尖爪印。',
  tip:'斧刃落下前向侧面闪避，绕到身后反击。',voice:['谁敢靠近我的营地！','尝尝这把斧头！'],
  list:['grunt','grunt','stone','grunt','grunt','bull','stone'],minion:'grunt'},
 {name:'幽暗密林深处',boss:'库罗猫妖',art:'kuro',terrain:0,lv:5,to:6,loc:[16,75],
  rows:['.eB','.a.','tbh','.@.'],color:0xae70da,
  rooms:'树精小径|爪痕树洞|月下兽径|失散的篝火|夜行者的巢穴',
  tale:'密林深处寂静得出奇。赛丽亚捡到一只被咬断的红绳结，叮嘱你提防树上的眼睛。',
  last:'库罗猫妖放开了爪下的护符。北面的断墙上传来雷声，可是天上一朵云也没有。',
  tip:'猫妖伏低身体后会扑向你。侧闪躲过飞扑，再用上挑。',voice:['嘘……脚步声。','躲得过我的爪子吗？'],
  list:['cat','cat','stone','captain','frostGob','cat','emberGob'],minion:'cat'},
 {name:'雷鸣废墟',boss:'落雷凯诺',art:'kain',terrain:1,lv:7,to:8,loc:[51,38],
  rows:['.eB.','.dht','ba..','@...'],color:0x6bcfff,
  rooms:'枯木雷痕|废墟入口|断桥|倒塌的哨塔|祭坛遗址|雷鸣之门',
  tale:'白毛哥布林举起弯刀，落雷紧跟着脚印劈下。打散凯诺的队伍，带回他的毛皮。',
  last:'雷声终于停了。沿溪水往西是飘着紫雾的沼泽，往北则是四季不化的冰湖。',
  tip:'留意地上亮起的雷圈。凯诺举刀时保持移动。',voice:['现在，抬头看看天吧！','雷来！'],
  list:['captain','stone','cat','frostGob','bull','grunt','emberGob'],minion:'frostGob'},
 {name:'猛毒雷鸣废墟',boss:'毒猫王',art:'toxin',terrain:2,lv:9,to:10,loc:[14,44],
  rows:['.B..','he.t','.baw','..@.'],color:0xb784e2,
  rooms:'紫雾渡口|腐木小道|荧光菇丛|蛇莓坡|断根石阶|猛毒之巢',
  tale:'诺顿的药剂瓶里沉着几粒紫色粉末。要配出解药，还差毒猫王心脏里的一滴血。',
  last:'那瓶药重新变成了透明的。木桥下游的溪水结了冰，水面倒映着一个持杖的身影。',
  tip:'紫色毒沼会持续伤人。诱它扑空，沿干燥地带反击。',voice:['还闻得到花香吗？','这里的每一滴水都有毒。'],
  list:['venomCat','cat','stone','nightCat','captain','bull','frostGob'],minion:'venomCat'},
 {name:'冰霜幽暗密林',boss:'冰霜克拉赫',art:'klaha',terrain:3,lv:10,to:12,loc:[23,19],
  rows:['.B...','.e.ht','.daw.','..b..','..@..'],color:0x92edff,hidden:true,
  rooms:'冰晶湖畔|雪松林|白色长廊|碎冰渡口|霜雾祭坛|沉眠之湖',
  tale:'魔法阵的一角结满冰霜。克拉赫把这里封在寒冬里，连飞鸟掠过水面的影子都冻住了。',
  last:'克拉赫手里的冰晶开裂了。她只说了一句，“去把我姐姐带回来。”',
  tip:'连续冰锥会冻结目标。向克拉赫靠近，躲开外圈冰霜。',voice:['别往前走了。','和这片森林一起沉睡吧。'],
  list:['whiteCat','frostGob','frostGob','whiteBull','cat','captain','stone'],minion:'whiteCat'},
 {name:'格拉卡',boss:'牛头王萨乌塔',art:'sauta',terrain:4,lv:12,to:14,loc:[83,58],
  rows:['..B..','t.eh.','b.d..','awaa.','...@.'],color:0xe8a854,
  rooms:'枯黄草甸|角笛谷|猎人木栅|折断的王旗|蛮牛坡|部落祭场|牧人的贮藏室|萨乌塔的长廊',
  tale:'失去家园的牛头怪用斧头敲打地面。萨乌塔正守着被火烧黑的界碑。',
  last:'萨乌塔把巨斧倒插在土里。木栅另一边，火苗沿着树冠窜向更远的地方。',
  tip:'避开直线冲撞。它停步转身的瞬间最容易被破招。',voice:['格拉卡是我们的土地！','战士们，冲锋！'],
  list:['bull','emberGob','cat','bruiser','stone','captain','whiteBull'],minion:'bull'},
 {name:'烈焰格拉卡',boss:'烈焰彼诺修',art:'pinoche',terrain:4,lv:14,to:17,loc:[83,22],
  rows:['..B..','.hew.','..dbt','.ba..','.@...'],color:0xff6126,
  rooms:'火隙林道|焦土营地|灼热山坡|燃烧的断柱|火光废墟|陨火之庭|红树神坛|灼石小路',
  tale:'克拉赫的姐姐就在火焰中心。树梢上传来吟唱，彼诺修手中的火球越升越高。',
  last:'火熄灭时，姐妹俩的魔法印记同时消失了。顺着余烬往北，能听见墓园里传来挖掘声。',
  tip:'火焰陨石落下前会留下红圈。别停在刚才站立的地方。',voice:['让火焰照亮整座森林！','燃烧吧！'],
  list:['emberGob','emberGob','bruiser','captain','bull','cat','whiteCat'],minion:'emberGob'},
 {name:'暗黑雷鸣废墟',boss:'盗尸者骨狱息',art:'ghoul',terrain:5,lv:17,to:18,loc:[55,12],hidden:true,color:0x79abff,
  rows:['..B..','tew..','.hd.b','..eba','.tw..','..@..'],
  rooms:'残碑入口|夜色栈道|幽蓝墓穴|诅咒祭坛|废弃教堂|亡者回廊|埋骨地|寒雾深处|石棺|无名墓碑|冰封的门',
  tale:'消失的村民沿原路走了回来。他们踩过的每一块石头都结着薄霜，脚下却没有影子。',
  last:'残破的祭坛上落下第一缕阳光。赛丽亚顺着鸟鸣找到了你。“你回来啦。想好今后要走的路了吗？”',
  tip:'寒气会从骨狱息脚下向外扩散。避开冰雾，趁蓄力破甲。',voice:['把体温……留下。','没有人能离开这座墓园。'],
  list:['corpse','skeleton','corpse','nightCat','frostGob','whiteBull','hungry'],minion:'corpse'}
]
const ranks=['D','C','B','A','S','SS','SSS']
export const hasForest=()=>!!globalThis.localLibrary?.leaves
export const granWins=(p,i)=>i===0?(p.clears[0]||0):(p.groveLog?.[i]?.wins||0)
export const granBest=(p,i)=>i===0?p.bests[0]:p.groveLog?.[i]
export function validLog(p,number){
 if(p.groveSeen!=null){
  if(Object.prototype.toString.call(p.groveSeen)!=='[object Object]')throw Error('格兰之森的图鉴有误')
  for(const [code,n] of Object.entries(p.groveSeen)){
   if(!Object.hasOwn(forms,code))throw Error('未知的魔物')
   number(n,0,1e8,true)
  }
 }
 if(p.groveLog==null)return
 if(Object.prototype.toString.call(p.groveLog)!=='[object Object]')throw Error('格兰之森的记录有误')
 for(const [id,b] of Object.entries(p.groveLog)){
  if(!/^[1-7]$/.test(id)||!ranks.includes(b?.grade))throw Error('格兰之森的评价有误')
  number(b.wins,1,1e7,true);number(b.time,0,1e7,true);number(b.score,1,1e6,true)
 }
}
export const greenPromotion=p=>p.lv===18&&!!p.groveLog?.[7]?.wins
export function blockedRoad(p,index,hard=0){
 const g=greenRoad[index]
 if(!g)return '路线错误'
 if(index===0&&p.lv<2)return '跟随主线升至 2 级'
 if(index>0&&!granWins(p,index-1)&&!granWins(p,index))return '通关「'+greenRoad[index-1].name+'」后开放'
 if(hard===1&&!granWins(p,index))return '先通关普通级'
 if(hard===2&&!(granWins(p,index)>1||p.job&&granWins(p,index)))return '通关两次后开放'
 if(hard===3&&!(p.job&&granWins(p,index)>1))return '转职并通关两次后开放'
 return ''
}
export function nextGrove(p){
 let i=greenRoad.findIndex((g,i)=>!granWins(p,i))
 return i<0?7:i
}
export function recordGrove(q){
 const {p}=q.c,index=q.gran,info=greenRoad[index]
 q.first=!granWins(p,index)
 const previous=granBest(p,index)
 q.record=!previous||previous.score<q.score
 const best={time:Math.round(q.time),score:q.score,grade:q.grade}
 if(index===0){
  p.clears[0]=granWins(p,0)+1
  if(q.record)p.bests[0]=best
 }else{
  p.groveLog??={}
  p.groveLog[index]={...(q.record?best:previous),wins:granWins(p,index)+1}
 }
 if(q.first&&index>0)return {to:info.to,pots:[3,2,0,1,0]}
 return {}
}
export function groveGate(g,i){return {...g,...greenRoad[i],zone:'格兰之森'}}
export function groveRoom(r,i){
 const m=greenRoad[i],names=m.rooms.split('|')
 if(r.kind==='B')r.name=m.boss
 else if(r.kind==='@')r.name=m.name+'入口'
 else if(!['t','h'].includes(r.kind))r.name=names[(r.i-1)%names.length]
}
// The outer id remains stable for story checks. A separate, validated
// subtype controls the mesh, attacks, enemy vitals and portrait.
const animals={
 grunt:[0,'哥布林','gob',.825,1,2.82,.347,1.741,'slash',0x9ffa9a],
 stone:[1,'投掷哥布林','gob',.806,.86,2.32,.35,8.96,'stone',0xffdda7],
 captain:[0,'十夫长','gob',.911,1.34,2.928,.379,1.85,'slash',0xff9c33],
 emberGob:[1,'赤哥布林','gob',.848,1.08,2.347,.356,8.66,'bolt',0xff5319],
 frostGob:[1,'青哥布林','gob',.842,1.027,2.512,.361,9.084,'bolt',0x65ddff],
 bull:[2,'牛头兵','ox',1.163,1.993,2.174,.612,2.492,'smash',0xffab41],
 bruiser:[2,'牛头前锋','ox',1.285,2.186,2.742,.61,2.736,'charge',0xe2783b],
 whiteBull:[2,'牛头巨兵','ox',1.258,2.196,2.091,.627,2.714,'smash',0x85d5ff],
 cat:[4,'猫妖','cat',.822,1.145,3.623,.426,2.004,'rush',0xe59041],
 whiteCat:[4,'荧光猫妖','cat',.837,1.264,3.574,.446,2.117,'rush',0xf7ffc1],
 venomCat:[4,'毒猫妖','cat',.842,1.206,3.34,.417,1.997,'venom',0x98f221],
 nightCat:[4,'暗咒猫妖','cat',.877,1.431,3.539,.478,2.091,'rush',0x964dc8],
 corpse:[9,'丛林僵尸','dead',1.05,1.187,2.48,.409,2.22,'bite',0x566687],
 skeleton:[9,'饥饿僵尸','dead',1.1,1.743,2.69,.419,2.254,'bite',0x6998f3],
 hungry:[9,'赤色僵尸','dead',1.102,1.714,2.931,.419,2.454,'bite',0xf3625e]
}
const lords=[
 ['ox',1.618,8.81,2.807,.848,3.176,0,'axe sweep charge axe circle','quake','巨斧震地','斧刃落地时跳起，越过冲击波'],
 ['cat',1.309,9.19,3.657,.639,3.148,1,'rush bite leap slash bite','hunt','月下扑杀','向侧面闪避连续爪击'],
 ['gob',1.185,11.21,3.274,.527,8.96,2,'volt lightningBlade bolt cross storm','thunder','落雷三连击','躲到两条闪电之间'],
 ['cat',1.356,11.534,3.412,.705,3.412,1,'venom leap bite venom rush','plague','猛毒之雾','冲出中心毒池，避开毒液'],
 ['witch',1.228,12.364,3.026,.547,9.16,3,'ice iceSpears fan glacier rings','winter','冰封森林','靠近克拉赫，避开外圈冰霜'],
 ['ox',1.773,13.966,3.189,.914,3.65,4,'charge sweep axe rush axe','stampede','狂牛冲锋','侧向闪避，落斧时跃起'],
 ['witch',1.285,13.837,3.003,.567,9.514,4,'pyre meteor bolt eruption caldera','slag','陨星火雨','持续移动，躲避陨石'],
 ['dead',1.438,15.661,3.13,.69,3.319,3,'bite glacialAura leap slash glacialAura','grave','极寒墓园','越过扩散的冰环，离开寒气']
]
export const forms={}
for(const [k,[id,name,form,scale,hp,move,radius,range,style,col]] of Object.entries(animals)){
 forms[k]={artCode:k,id,name,form,scale,hp,move,radius,range,style,col,far:range>7,boss:false}
}
for(const [i,[form,scale,hp,move,radius,range,stage,chain,special,title,tip]] of lords.entries()){
 let g=greenRoad[i]
 forms[g.art]={artCode:g.art,id:11,name:g.boss,form,scale,hp,move,radius,range,stage,chain:chain.split(' '),special,signature:[title,tip],col:i?g.color:0xff9d32,far:range>7,boss:true}
}
export function groveWaves(index,room,hard,rng){
 const area=greenRoad[index],k=room.kind
 if(k==='@'||k==='h')return []
 if(k==='B')return [[{id:11,artCode:area.art}]]
 const start=(room.i*5+index*17)%area.list.length
 const group=(codes,elite=false)=>codes.map((artCode,i)=>({id:forms[artCode].id,artCode,elite:i===0&&(elite||hard>1)}))
 if(index===0){
  const pack=k==='t'?['grunt','stone','grunt']:k==='e'?['bull','grunt','grunt','stone','stone']:['grunt','grunt','stone','grunt','grunt']
  if(hard)pack.push(hard===3?'captain':'stone')
  const waves=[group(pack,k==='e')]
  if(k==='a'||hard===3)waves.push(group(['grunt','grunt','stone',...(hard>=2?['bull']:[])]))
  return waves
 }
 let count=k==='t'?3:k==='e'?5:4
 const deck=(n,shift)=>Array.from({length:n},(_,i)=>area.list[(i+start+shift)%area.list.length])
 const waves=[group(deck(count+(hard>0?1:0),0),k==='e')]
 if(k==='w'||k==='e'&&index>2||k==='a'&&hard>1)waves.push(group(deck(3+(hard>1?2:1),2+Math.floor(rng()*3)),hard===3))
 return waves
}

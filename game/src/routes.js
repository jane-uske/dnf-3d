import {dist,rng,clamp,max,round} from './math.js'
import {greenRoad,groveRoom,groveWaves} from './green-road.js'
import {gates} from './valley.js'
import './roster.js'
// The graph is defined explicitly. Two rooms one cell apart are linked by a physical corridor.
// @ entrance, a/b mob rooms, e elite, w double wave, t side cache, h fountain, B boss, d trap.
const charts=[
 ['.B.','.e.','ta.','.@.'],
 ['.B..','.eh.','..a.','twa.','.@..'],
 ['..eB','..d.','.wa.','.a.t','.@be'],
 ['.eB.','.w..','tdh.','..a.','.ew.','.a..','.@..'],
 ['..B..','..w..','.eeht','.a...','wd.aw','aabb.','@..te'],
 ['.B...','.eht.','.w...','tdae.','...w.','.haw.','.d...','.@et.'],
 ['..B..','.wew.','.d.d.','tehet','..w..','.e@e.'],
 ['..B..','.ded.','tw.hw','.b.et','.daw.','..@..']
]
const lists=[
 {a:[0,0,1,0,0],b:[0,1,2,0],e:[2,0,0,1,1],w:[0,0,1],t:[0,1,0]},
 {a:[3,3,0,3,1],b:[4,4,3,3],e:[4,3,4,3,1],w:[3,3,3,1,0],t:[3,3,3,3]},
 {a:[1,0,5,5,1],b:[6,0,6,1,1],e:[6,5,6,1,1],w:[1,6,1,5],d:[6,5,5,0],t:[1,5,1]},
 {a:[4,4,7,4,4],b:[7,4,7,7],e:[7,6,7,4,6],w:[4,4,7,3],d:[7,7,4,3,4],t:[7,4,4]},
 {a:[8,6,8,0,1],b:[6,5,6,8],e:[8,8,5,0,6],w:[6,8,5,1],d:[6,8,8,7],t:[8,5,6,6]},
 {a:[9,4,9,6,6],b:[6,9,4,5,6],e:[10,6,9,10,5],w:[9,6,8,9],d:[9,9,6,6,6],t:[10,9,9,10]},
 {a:[9,10,10,9,10],b:[4,6,9,8,10],e:[10,8,6,5,10],w:[10,10,9,10],d:[7,10,5,10,7],t:[10,6,9,10]},
 {a:[19,20,19,19],b:[20,19,20,19,5],e:[19,20,19,10,20],w:[20,19,19,5],d:[19,20,5,20],t:[20,19,20]}
]
export const raidLore=[
 '这些被砍倒的树长着一样的年轮。林场的斧子，从七年前的昨天一直响到现在。',
 '月光落在洞底，织成一张会说话的网。它熟悉每个人最想听见的声音。',
 '风崖最上方的哨楼。引雷官还在守着一封永远也不会送到的军令。',
 '雪光照进空礼堂。守灯人以为，留住最后一盏灯火就能留住所有离开的人。',
 '五座炉子日夜不停地铸同一口钟。赤红的钟水倒映着早已拆掉的家门。',
 '把五枚钟齿放进锁眼。七年里没有走过一步的分针，突然向前挪了一格。',
 '穿过雾海的尽头，看看那架古老的天秤，能否称得出一段时光。',
 '正午潮起，群星倒映在海面。观潮官把天仪拨回七年前，想让一艘沉没的船再靠一次岸。']
export const raidEnd=[
 ['斧子终于落地了。杜铎攥着斧柄，盯着被自己砍掉的木门。','“我明明在砍树……怎么每次睁开眼，又是这扇门？”','木屑里躺着一枚温热的钟齿。回去问问洛笺吧。'],
 ['最后一根蛛丝断开时，洞里传来一声轻轻的“等等我”。','你拿着第二枚钟齿往洞外走。那边已经没有声音了。'],
 ['长枪折断，风旗第一次垂下来。','引雷官从怀里掏出一张已经碎掉的命令。从纸片上，依稀能看清“回家”两个字。'],
 ['冻住的烛芯缓缓绽开，芙洛松开了手。','她拾起掉落的铃。远处有另一只铃，在薄薄的雪里急切地回答。'],
 ['铁脊把最后一炉铁水浇进泥里。熊熊的火慢慢小了。','“门环还留着呢。要回来的人，总会敲门的。”'],
 ['面甲掉了下来。你差点没认出那双眼睛。','“我知道你会来。就是……比说好的，晚了那么一小会儿。”','你把那封折了七年的信递给岑。','“这回换我等。”你说。','第一声钟响，惊起了整片森林的鸟。今天终于过去了。'],
 ['天秤的两端，一边是七年的光阴，一边是一张写满字的薄纸。','你只取走了纸。','海风吹来，你听见有个人在岸上喊你的名字。'],
 ['海水漫过铜盘。弥澜弯下腰，捡起一只手掌大的木船。','“小时候，我弟弟说，等我下了值，就带我出门看海。”','她把木船放进微温的潮水。船头摇摇晃晃，指向亮起灯的港口。','“我下值了。小满，这次换我带你回去。”']]
export const encounters=[
 ['木屑纷飞','松脂坡','斧柄工棚','伐木集市','断木场','林间暗道'],
 ['低语裂隙','镜月井','结网温床','饲育室','回声裂谷','萤石小径'],
 ['风哨坡','升降机','校场','雷暴瞭台','卫兵酒窖','引雷针'],
 ['弥撒长廊','冻泉','执事席','晚祷间','回廊','听雪室'],
 ['料仓','炼渣口','重锤工坊','内炉','赤铜栈桥','炼火索道'],
 ['旧门廊','停摆齿轮','回卷厅','长针座','报时室','塔心'],
 ['星砂岸','海风柱','薄暮庭','断剑阶','钟声倒影','落翼之间'],
 ['巡海台','航星廊','涌潮阶','银鹭滩','月轮台','缆绳井','雪浪礁','罗盘座','落帆台','星轨门','引水渠','鸣沙船坞','留影港','东弦台']
]
export function chart(id,gran){
 const rows=gran==null?charts[id]:greenRoad[gran].rows,rooms=[],paths=[]
 let x0=rows.at(-1).indexOf('@'),z0=rows.length-1
 for(let z=rows.length-1;z>=0;z--)for(let x=0;x<rows[z].length;x++){
  const kind=rows[z][x]
  if(kind==='.')continue
  let i=rooms.length,mid=kind==='B',r=mid?12.68:10.412
  const room={i,kind,x:(x-x0)*31,z:(z-z0)*31,r,grid:[x,z],next:[],doors:[],done:false,
   name:mid?gates[id].boss:kind==='@'?'入口营地':kind==='h'?'泉水祭坛':kind==='t'?'隐藏的仓库':encounters[id][id===7?i-1:(i+id)%6],
   label:kind==='B'?'首领':kind==='e'?'精英':kind==='d'?'机关':kind==='w'?'伏兵':kind==='t'?'秘藏':kind==='h'?'恢复':kind==='@'?'入口':'战斗'}
  if(gran!=null)groveRoom(room,gran)
  rooms.push(room)
 }
 for(let a of rooms){
  for(let b of rooms){
   if(a===b||dist(a,b)>31.1)continue
   let vx=(b.x-a.x)/31,vz=(b.z-a.z)/31
   a.next.push(b)
   a.doors.push({x:a.x+vx*(a.r-.031),z:a.z+vz*(a.r-.031),vx,vz,yaw:Math.atan2(vx,vz),other:b})
   if(a.i<b.i){
    paths.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,rx:vx?15.5:2.728,rz:vz?15.5:2.728,a,b,vx,vz})
   }
  }
 }
 const spawn=rooms.find(r=>r.kind==='@'),boss=rooms.find(r=>r.kind==='B')
 boss.depth=0
 let q=[boss]
 for(let a of q){
  for(let b of a.next)if(b.depth==null){b.depth=a.depth+1;q.push(b)}
 }
 return {id,rooms,paths,rows,spawn,boss,gran}
}
export function members(id,room,hard=0,gran){
 if(gran!=null)return groveWaves(gran,room,hard,rng(gran*143+room.i*783+37))
 let k=room.kind
 if(k==='@')return []
 if(k==='B')return [[{id:11+id}]]
 if(k==='h')return []
 let q=lists[id],f=rng(id*42+room.i*799+192)
 const batch=(key,extra=0)=>[...(q[key]||q.a),...Array.from({length:extra},()=>f.pick(q.a))].map((id,i)=>({id,elite:(i===0&&(key==='e'||hard===2))||hard>0&&f()<.093}))
 let groups=[batch(k,hard>0?1:0)]
 if(k==='w'||k==='e'&&id>1||k==='a'&&id===0)groups.push(batch(k==='w'?'a':'w',hard>1?1:0))
 return groups
}
export const difficulties=['普通级','冒险级','勇士级','王者级']
export const difficultyText=['踏上旧路，找回钟齿。','魔物更强，精英增多。额外奖励。','全力以赴。魔物等级跟随角色，稀有掉落更多。']
export function ranking(s){return s>=910?'SSS':s>=825?'SS':s>=710?'S':s>=567?'A':s>=428?'B':s>=301?'C':'D'}
export const appraisal=[
 ['连招',260,'连击越长、招式越丰富，得分越高。'],
 ['技巧',210,'背击、破招、浮空追击、闪避和破甲都能加分。'],
 ['防守',218,'按战斗房间数折算，挨打次数越少越好。'],
 ['探索',212,'清完所有房间能拿满分，包括岔路和泉水。'],
 ['速度',100,'清理的房间越多，给的时间也越多。']
]
export function assess(r){
 const n=r.graph.rooms.filter(v=>v.done).length
 const rate=n/r.graph.rooms.length,id=r.id,f=max(1,r.fights)
 const combo=clamp(r.peak/(31+6*id))
 const diversity=clamp(r.uses.size/[4,4,5,6,6,6,7,7][id])
 const technique=clamp(r.tech/max(26,r.hits*.482))
 const defense=clamp(1-r.hurt/(1+f*4.3))
 const time=clamp((31+19*f-r.time)/(9*f+4))
 const values=[170*combo+90*diversity,210*technique,218*defense,212*rate**1.74,100*time].map(round)
 const adjust=r.hard*17-r.revives*108
 const score=max(1,values.reduce((a,b)=>a+b)+adjust),grade=ranking(score)
 const boost=({SSS:.25,SS:.15,S:.08})[grade]||0
 return {n,values,adjust,score,grade,boost,perfect:rate===1}
}


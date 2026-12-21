import {gates,stones,npcs,camps,extraSites} from './valley.js'
export const point=(x,z,name,tag='')=>({x,z,name,tag})
export const notes=[
 [5,103,'第一年 · 出门','老规矩，谁先到城里，谁就站在喷泉边的第二块白砖上等。要是天黑了还没人来，就把另一半面包吃掉，回家。','岑'],
 [-25,86,'一张揉皱的清单','蜂蜜面包两块。短剑一把。晒干的红莓。回程路费。要紧的是回程路费。','青色墨水，下面画着一枚小小的铜钱。'],
 [-48,55,'渡口收条','六月十五，夜。渡客一名，带剑，去钟楼。押了一个刻着翅膀的铜扣。说回程的时候，一定会回来取。','夏洛'],
 [-98,9,'蛛丝里的半封信','我昨天在渡口等了很久。看你从船里下来，又看见你从另一条船上下来。山里的时间是不是坏了？','没有署名'],
 [32,8,'第二年 · 学徒','师父说我握得太紧。风从哪边来，我就死顶着哪边。他说，你倒是把指头松开试一试，风还能把剑偷走不成？','岑'],
 [76,32,'练习册的一角','胜负记在下面。你，三十七道。岑，三十六道。最后一道横线，落在两个名字中间。','被反复折过的纸条'],
 [114,-37,'第三年 · 返航','守哨的姑娘说，我每天问同样的问题。她也每天都答，渡船没来。幸好她还肯答我。','岑'],
 [-31,-62,'白霜邮签','这儿冷得厉害，蓝药水冻住之后，倒出来是一整根蓝冰棍。你一定会笑。','信封上印着第四年的邮戳。'],
 [-84,-93,'第五年 · 高处','今天我终于登上钟楼。把手搁在齿轮上时，听见树下有人数，三十五、三十六、三十七。','岑'],
 [105,-83,'第六年 · 打铁','背着一袋旧门环去找矿工，才知道当年从村里收走的铜，最后都熔进了那口大钟。','信纸上落满了红色的铁屑。'],
 [-19,-116,'练习到这里','昨天做了一个梦。两个人蹲在邮局的屋檐下，拿一枚硬币猜正反。铃响了，谁也没急着去开门。','第七年，岑的字迹。'],
 [-138,1,'一页没有日期的日记','后来才知道，那个夏天没有最后一天。我们约好再见，散了场。再以后，天热起来的时候，我偶尔还会听见那一声铃。','执笔人的名字被海雾洇开了。']
].map(([x,z,name,body,sign],i)=>({...point(x,z,name),body,sign,i,type:'note'}))
export const coffers=[
 [-12,115,1],[14,111,1],[46,108,3],[-68,91,4],[-9,43,4],[-88,31,5],[29,3,6],[47,32,6],[95,37,7],
 [118,-8,8],[-12,-30,9],[-71,-52,10],[-99,-76,11],[48,-41,11],[116,-64,13],[77,-110,14],
 [0,-87,14],[29,-122,16],[-26,-147,17],[-150,-41,18],[120,121,9],[-107,112,7],[-142,50,16]
].map(([x,z,lv],i)=>({...point(x,z,'旧邮袋'),lv,i,type:'chest'}))
export const relics=[
 [-21,78,'银扣邮袋','追回的信','几封旧信贴在一起，收件人都是同一个人。最上面的信盖着今天的邮戳，最下面那封却早了七年。'],
 [-45,42,'搁浅的渡船','河上的倒影','船底的旧刻痕一直延伸到船舷。最后一行写着，“岑，渡资一文，赊。”'],
 [19,32,'断掉的路灯','失了光的路灯','路灯上缠着带电的铜线。每跳一下火花，风炉城的时钟就倒退一格。'],
 [94,12,'断裂的风标','一枚哨子','风标的尖端指向哨堡。风中传来断断续续的哨音，三长一短，正是返航的信号。'],
 [-24,-30,'熄灭的火盆','白色信灰','火盆里没有炭，只有烧成一半的退信。封口的蜡上压着一根熟悉的头发。'],
 [-61,-70,'覆雪的铃铛','第二只铃','铜铃上冻着两只指印。你用体温化开了一小片冰。它终于响了一声。'],
 [55,-56,'断剑','锻工记号','剑脊上刻着一只手握锤子的图案，和村里铁匠铺的招牌一样。剑刃像被什么硬生生地咬断了。'],
 [75,-83,'铸钟模具','归乡的门环','模具内壁印着一圈名字。铁卢、可萝、桑塔……还有你和岑。每个人的名字下，都凿着同一句话。“记得回来。”'],
 [1,-93,'石阶上的灯','第七封退信','你拆开最薄的一封。上面只有短短一行。“我把钟停了。只要不响，就不会散场，对吧？”'],
 [-7,-136,'旧练习剑','那道横线','剑柄上刻着七十三道凹痕。旁边还空出一块，刚好够再刻一道。'],
 [-82,-1,'缠丝的木牌','风干的药草','你用力拉开粘在木牌上的蛛丝。绿色的香气扑面而来。'],
 [21,75,'碎掉的车轮','一枚车钉','你在车辙边找到最后一枚松脱的车钉。']
].map(([x,z,name,title,body],i)=>({...point(x,z,name),title,body,i,type:'relic'}))
export const npcBy=Object.fromEntries(npcs.map((o,i)=>{o.type='npc';o.i=i;return [o.key,o]}))
for(let [i,o] of gates.entries()){o.type='gate';o.i=i;o.yaw=[.817,.891,-1.098,.427,-.26,0,1.25,Math.PI/2][i]}
for(let [i,o] of stones.entries()){o.type='stone';o.i=i}
export const markers=[...notes,...coffers,...relics]
// Clearing seeds also determine downstream forest growth. Keep them stable
// across saves while refining prop placement against the finished masonry.
extraSites.push(...markers.map(({x,z})=>({x,z})))
for(const [o,x,z] of [
 [notes[0],3.5,102],[notes[4],34.25,11],[notes[9],102,-85],
 [coffers[1],16,114.5],[coffers[6],24,1],[coffers[15],72,-109],
 [relics[1],-42.18,51.237],[relics[2],16,33]
])Object.assign(o,{x,z})
export const broadsheets=[
 {x:5.614,z:114.124,yaw:-.693,name:'村口告示板',writers:['smith','herb','old','lia']},
 {x:35.659,z:8.396,yaw:.472,name:'风炉城告示板',writers:['capt','cityForge','goods','tavern']}
].map((b,i)=>({...b,i,type:'board',action:'阅读'}))
export const yardBoard={x:3.641,z:136.411,type:'yard',name:'老榆练功坪'}
export const letterbox={x:-4.137,z:119.82,name:'旧驿邮筒',type:'mail'}
import {posts} from './postroad.js'
export const oakDoor={x:-4.523,z:115.839,name:'榆铃旅馆',type:'inn'}
export const contacts=[letterbox,oakDoor,...posts,...npcs,...gates,...stones,...markers,yardBoard,...broadsheets]
export const campPoint=i=>point(camps[i][0],camps[i][1],'魔物营地')
export function pending(p,q){
 if(q.key==='cen'&&p.cenRoad)return false
 if(q.appears)return p.main>=q.appears
 if(q.type==='chest')return !p.looted.includes(q.i)
 if(q.type==='note')return !p.post.includes(q.i)
 return true
}

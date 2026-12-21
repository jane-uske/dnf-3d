// Self-contained player's companion. Each picture comes from a local in-game capture.
import fs from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {classes,skillNames,skillDescs,unlock,keepsakes,raidRelic} from './src/book.js'
import {gates} from './src/valley.js'
const dir=process.argv[2]||(fs.existsSync('../outputs/游戏实景')?'../outputs':'../../outputs')
const shots=join(dir,'游戏实景'),data=new Map(),files=fs.readdirSync(shots)
const images=[2,6,8,13,16,31,46,112,65,70,83,96,97,99,100,119,121,126,128,129,132,133,139,141,146,150,151,164,172,173,174,175,176,184]
const pack=b=>'data:image/webp;base64,'+b.toString('base64')
data.set(1,pack(await sharp('art/splash.webp').resize({width:1344,withoutEnlargement:true}).webp({quality:88}).toBuffer()))
for(const n of images){
 const file=files.find(s=>s.startsWith(String(n).padStart(2,'0')+'-'))
 if(!file)throw new Error('缺少相片 '+n)
 const image=await sharp(join(shots,file)).resize({width:1152,withoutEnlargement:true}).webp({quality:82}).toBuffer()
 data.set(n,pack(image))
}
const art=k=>pack(fs.readFileSync('art/tiny-'+k+'.webp'))
const key=k=>'<kbd>'+k+'</kbd>'
const control=(k,line)=>'<div class="key"><dt>'+k.split(' ').map(key).join(' ')+'</dt><dd>'+line+'</dd></div>'
const photo=(n,name)=>'<figure><button type="button" data-zoom aria-label="放大'+name+'"><img loading="lazy" src="'+data.get(n)+'" alt="'+name+'"></button><figcaption>'+name+'</figcaption></figure>'
const atlas=(name,i,col=4,row=col)=>'<i aria-hidden="true" class="icon" style="background-image:var(--'+name+');background-position:'+(i%col)*100/(col-1)+'% '+Math.floor(i/col)*100/(row-1)+'%;background-size:'+col+'00% '+row+'00%"></i>'
const portraits=i=>i===4?'<i class="icon" style="background-image:var(--toll);background-size:300% 200%;background-position:15% 0"></i>':atlas('portraits',i,2)
const skills=(i,k)=>i===4?atlas('bellart',k):k===4?atlas('moves',i):atlas('heroIcons',i*4+k)
const nav=['给回来的你','第一趟差事','按键与连招','职业与转职','地下城','城镇与航海','结伴与留影','保存与恢复']
const open=(i,name)=>'<section id="p'+i+'"><h2><span>第'+('一二三四五六七八'[i])+'页</span>'+name+'</h2>'
const charm=(k,t)=>'<div class="notice">'+atlas('loot',k)+'<div>'+t+'</div></div>'
const classBox=(q,i)=>`<details class="class" ${i===0?'open':''}>
 <summary>${portraits(i)} <b>${q.name}</b><small>${q.weapon}　${q.trait}</small></summary>
 <div class="fold"><p class="quoted">${q.lore}</p><p>${q.info}</p>
 <ul class="skills">${skillNames[i].map((s,k)=>'<li>'+skills(i,k)+'<div><b>'+key('ZEQRT'[k])+'　'+s+'</b><small>Lv. '+unlock[k]+'</small><p>'+skillDescs[i][k]+'</p></div></li>').join('')}</ul>
 <h4>十八级的选择</h4>
 <div class="pair">${q.jobs.map(j=>'<div><h3>'+j[0]+'</h3><p>'+j[1]+'</p><b>'+key('G')+'　'+j[3]+'</b></div>').join('')}</div></div></details>`
const advice=[
 '先绕到杜铎背面。斧刃落下后还会震地，等他拔斧、斧柄上抬时再贴身。',
 '毒后压低前腿就要扑咬。横闪到她腹部一侧，扑空后上挑接追击。',
 '雷柱落在你脚下。沿着外圈横移，最后一道雷劈完再回身打。',
 '先走出脚下的冰圈。看见环形寒气时，往中间留下的空地靠。',
 '冲撞锁住你刚才的位置。横穿长条预警，别顺着它往后跑。',
 '第二剑扫得比第一剑更远。闪过第一下也先忍一忍，等剑尖落下再回头。',
 '先离开飞扑的落点，绕向翅膀后方。短打一轮后，盯着下一次起跳。',
 '压戟时横着闪过红线。遇上双潮，盯住波头，分两次起跳。'
]
const stage=(q,i)=>{
 let relic=keepsakes[raidRelic(i)]
 return '<details><summary><span class="lv">Lv. '+q.lv+'</span><b>'+q.name+'</b><small>'+q.zone+'</small></summary><div class="fold boss"><div>'+(i===7?atlas('typhoon',0,2):atlas('bosses',i,3))+'<div><h3>'+q.boss+'</h3><p>'+advice[i]+'</p></div></div><div>'+(i===7?atlas('typhoon',3,2):atlas('keepsakes',i,4,2))+'<div><b>'+relic.name+'　·　'+relic.title+'</b><p>'+relic.text+'</p></div></div></div></details>'
}
const keys=[
 ['W A S D','或方向键移动。按住进入奔跑。'],
 ['F3 Esc','点左上角或按 F3。显示「已锁定」后可连续转向。Esc 释放。'],
 ['鼠标 Alt','移动转向，滚轮调距。按住 Alt 操作界面，松开回到窗口转向。'],
 ['Home F4','Home 回到角色背后。F4 在鼠标直控与右键拖动间切换，记住上次选择。'],
 ['Tab V','锁定或解锁目标 / 切换横版怀旧视角。'],
 ['F Enter','交谈、调查、进门。交谈中可用空格翻页。靠近敌人时 F 是投技。'],
 ['X C','按住鼠标左键或 X 连续普攻。C 或空格跳跃，在空中按住普攻击出追击。'],
 ['Shift','闪避。也能快速双按同一方向。'],
 ['闪避 → X','在地面冲刺时再按一下普攻，发动冲刺攻击。不消耗魔力。'], 
 ['Z E Q','浮空、追击、聚怪，分别在一、二、三级开放。鼠标直控下右键也能挑空。'],
 ['R T G','六级破甲，十级斗志技，十八级完成转职后解锁秘技。'],
 ['1 2 3 4 5','红莓药剂、蓝露药剂、归途羽印、蜂蜜面包、烟熏兽肉。'],
 ['B Y N','装备背包 / 推荐穿戴 / 技能修习。'],
 ['M P','地图 / 冒险手记。旅馆里按 M 打开旅馆服务。'],
 ['F2 F8','邀请同伴 / 拍照留念。'],
 ['H Esc','操作指引 / 菜单与返回。']
]
const content=`
 ${open(0,'给回来的你')}
 <p class="lede">有些约定，晚一点赴约也算数。</p>
 <p>那年离开村口时，你和岑赌过谁先转职，输的人请吃一碗面。七年过去，旅馆的柜台上多了一封寄给你的信。信封里有半枚铜扣。</p>
 ${photo(96,'榆铃旅馆　·　晴空阁')}
 <p>先双击同一文件夹里的 <strong>归风战记.html</strong>，用桌面版 Chrome 或 Edge 打开。页面已带上画面、动作、音乐与音效。断网也能从建号玩到转职。若浏览器拦截自动播放，点一次游戏画面即可。</p>
 ${charm(14,'初次进入时，镜头在角色身后。点击左上角「点击锁定鼠标」或按 <b>F3</b>，显示「已锁定」后可以连续转身，按 W 朝镜头前方走。按住 Alt 用光标点界面。<b>Home</b> 回到背后，<b>V</b> 切换怀旧横版，再按一次恢复。')}
 <div class="pair">${photo(2,'五位冒险家，先试试手里的兵器')}${photo(6,'邮路酒馆　·　五个本地角色位')}</div>
 <p>想先找回贴身挑空再追击的节奏，可以从逐风剑士开始。不必急着赶路，先去邮箱看看洛笺给你留了什么。</p>
 </section>
 ${open(1,'第一趟差事')}
 <ol class="steps">
 <li><h3>收好那双鞋</h3><p>按 M，进飞鸟邮箱，打开《你的那双鞋》，收下附件。按 B 查看短靴，选中后穿戴。喜欢按评分自动搭配就按 Y。</p></li>
 <li><h3>接下那封信</h3><p>回到房间，靠近洛笺按 F。看完对话，选一句想说的话。沿地毯走到身后的出口，或按 M 选「出门去榆铃村」。</p></li>
 <li><h3>去北边找桑塔</h3><p>跟任务标记走，在村口再按 F。先清掉五只棘耳，再追四只投石棘耳。跑偏了就用 P 查看主线，或按 M 查看路线。</p></li>
 <li><h3>拾回邮袋，去林场</h3><p>到标记处调查被撕开的信口。三级后按 N 查看聚怪技，在苔铃林场门口按 F，先选普通级。过关后记得翻牌，再回旅馆交差。</p></li>
 </ol>
 <div class="pair">${photo(99,'飞鸟邮箱　·　第一封家书')}${photo(31,'从第一次侧闪学会绕到背后')}</div>
 ${charm(8,'红色是落点，黄色是架势。不要把闪避和所有技能同时交掉。留一次闪避，躲开下一刀。')}
 </section>
 ${open(2,'按键与连招')}
 <p>这是默认键位。在城镇打开 H，能直接进入老榆练功坪，练闪避、浮空和连段。</p>
 <dl>${keys.map(q=>control(...q)).join('')}</dl>
 <div class="pair">${photo(173,'旅馆出发　·　角色背后')}${photo(174,'Esc 打开设置　·　鼠标直接转向')}</div>
 <p>左上角显示「已锁定」时可以连续转圈。若显示「未锁定」，可点旁边的「改用右键拖动」，或用独立浏览器打开游戏再试。按 Esc、按住 Alt、开菜单或切出窗口都会放开鼠标。回到游戏后点左上角或按 F3 再开启。进出旅馆、地下城时会保留已有的锁定。<b>F4</b> 切换为右键拖动时，用 Z 挑空。停在画面左右边缘可持续转向。</p>
 <h3>三级就能试的连段</h3>
 <div class="combo">${['X','F','Z','E','Q'].map(key).join('　→　')}</div>
 <p>普攻靠近，出现投技提示时按 F。看见敌人从地上弹起，按 Z 接高，再按 E 追过去。附近还有人，最后用 Q 把他们拖回身边。遇到首领，投技改为削减架势。</p>
 <div class="pair">${photo(139,'榆铃林　·　篝火后面就是苔铃林场')}${photo(141,'移动鼠标，转身看看林子深处')}</div>
 ${photo(112,'守钟行者在斧柄工棚聚怪　·　屏幕右侧显示连击数')}
 <h3>一级就能用的冲刺攻击</h3>
 ${photo(126,'踏风斜斩　·　同时命中三个敌人')}
 <p>朝敌人连按两次方向，立刻按一下 X。也可以按住方向，按 Shift，再按左键。一直按着普攻不会触发这招。闪避时提前出招会缩短无敌时间，想躲一刀就等它落下再反击。</p>
 <dl>${[['踏风斜斩','剑士借前冲斜切，把敌人挑到腰际。'],['飞膝','武者挑得最高，近距离接拳连打。'],['铲射','枪客先铲后射，第二段子弹可以穿过一列敌人。'],['卷星杖','术士扫过身边一圈，拉近散兵。'],['撼门槌','行者迎击带霸体，适合削减架势。']].map(z=>control(...z)).join('')}</dl>
 <div class="pair">${photo(128,'枪客　·　铲倒敌人')}${photo(129,'铲射第二段　·　收肘开枪')}</div>
 <p>在村里按 H，进入老榆练功坪，选第六课「冲刺追击」。按住 ↑，依次点按 Shift 和 X，命中后按 Z 挑空。按 F 可重新来过。使用街机键位时，挑空改按 A，重试改按 Enter。</p>
 <div class="pair">${photo(132,'对准木人　·　向前冲刺')}${photo(133,'看到火花　·　马上挑空')}</div>
 <h3>跟跳三连</h3>
 <p>在老榆练功坪选第七课「跟跳三连」。木人离地时，标题下会出现一条金线。线还亮着就按 C，起跳后按住 X 或左键。下面的三格代表三次命中。只打中一下就落地，可以按 F 重来。手机上依次点第一招、跃，再按住攻。</p>
 <div class="combo">${key('Z')}　→　${key('C')}　→　按住 ${key('X')} 或左键</div>
 <div class="pair">${photo(175,'掠雁三斩　·　跟上挑空的敌人')}${photo(176,'燕返连蹴　·　最后一脚压向地面')}</div>
 ${photo(184,'老榆练功坪　·　守钟行者打出第三击')}
 <p>对普通敌人按 Z，打出挑空的瞬间按 C，再按住 X。也能等 Q 聚怪的最后一下把敌人掀起来再跟跳。前两次空中命中都能接下一击，第三下把敌人砸向地面。想早点收招，可以松开 X 或接技能。跳得太晚，敌人落地，就接不上了。</p>
 <p>街机键位用 A 起手。触屏用技能 1、跃，再长按攻。同屏第二名玩家用 K、斜线键、J。</p>
 <details><summary>方向搓招与街机键位</summary><div class="fold">
 <p>技能面板开启「搓招」时，用方向键输入，再按 Z。连续快速输入，左右方向可以镜像。手动搓招可减短冷却。</p>
 <dl>${[['Z','浮空'],['↓ → Z','追击'],['↑ ↓ Z','聚怪'],['↓ ↑ Z','破甲'],['↑ → ↓ Z','斗志技'],['← ↓ → Z','转职秘技'],['← → Z','投技']].map(z=>control(...z)).join('')}</dl>
 <p>Esc 进入系统设置，勾选「街机键位」后用方向键移动，A S D F G H 依次放六招。Enter 交谈，斜线键查看帮助。换键和切换视角相互独立。</p></div></details>
 <details><summary>触屏操作</summary><div class="fold"><p>在系统设置打开触屏按键。左手拖摇杆，右手划动场景转镜头，双指缩放。点头像看背包，点小地图看路线。建议横屏使用。</p></div></details>
 </section>
 ${open(3,'职业与转职')}
 <p>展开任一职业查看技能。转职需要达到十八级，走完无声钟楼与后续交信，在风炉城找到赫墨，接到「十八级的选择」。</p>
 ${charm(10,'转职确认后会获得专属传说武器、秘技和 3 个技能点。<strong>这条分支无法撤销。</strong>想试两边，先按 Esc 保存并导出，在空角色位导入副本。')}
 ${classes.map(classBox).join('')}
 </section>
 ${open(4,'沿着钟声进地下城')}
 <p>按地图推荐等级排列。展开后会看到首领名字、应对要领和领主遗物。首次通关后开放冒险级，通关两次或通关后转职可打勇士级。</p>
 ${gates.slice(0,6).map(stage).join('')}
 <details><summary>转职后的两趟远行</summary><div class="fold">
 <p>跟着「风从海上来」去雾海角。还可以到潮灯港找铁鲸，接下「最后一次观潮」，从三条栈桥的中间一条走到尽头。</p>
 ${stage(gates[6],6)}${stage(gates[7],7)}${photo(83,'潮汐天仪　·　引航帆')}</div></details>
 <h3>把对手请回家</h3>
 <p>打完一座地下城，晴空阁两侧就多一尊会动的小像。走近按 F，能转动查看，重播起手和绝招。想研究普通魔物，在 P 的「图鉴」里也能慢放。</p>
 </section>
 ${open(5,'在路上，多停一会儿')}
 <h3>城里可以做些什么</h3>
 <p>在榆铃村和城里找钉着悬赏的木板。靠近按 F，用方向键翻看委托，按 Enter 追踪。顺着路标去找委托人，接下差事，办完再找本人领奖。</p>
 <div class="pair">${photo(119,'榆铃树下的路标　·　往右去铁匠铺')}${photo(121,'村里的悬赏　·　选一张告示，追踪委托人')}</div>
 <p>经过驿灯会点亮它，脱战后可在地图上免费传送。进城也能坐邮车，沿途的树影、风雨和钟声都跟着走。想看夜色，在旅馆花 20 金歇到晚上。</p>
 <div class="pair">${photo(13,'邮车　·　回村的那班车')}${photo(97,'晴空阁　·　灯火过桥')}</div>
 <p>铁卢和瓦斯能强化装备。先看清几率和材料再举锤。打到暂时舍不得换的装备，放回个人金库。拖动或双击物品即可存取，方向键配合 Enter 也能操作。扩充后最多放 120 件。</p>
 <div class="pair">${photo(46,'炉前试锤')}${photo(100,'金库里珍藏的第一双短靴')}</div>
 <h3>沿途手记</h3>
 <p>从榆铃村往东桥走，先看看十七号邮车落下了什么。靠近按 F 调查，按 T 把物品拿到眼前。另一条小路上，有只旧邮袋留在林子里。</p>
 <div class="pair">${photo(164,'东桥的车辙　·　绕到车后')}${photo(146,'林中邮袋　·　看一眼邮戳')}</div>
 <dl>${[['1 2 3','查看全貌或两处细节。留心不同部位发出的声音。'],['W A S D','转动物品。也可以按住鼠标左键拖动。'],['Q E R','Q 拉远，E 拉近，R 复位。鼠标滚轮和双指捏合也能缩放。'],['T F','T 回到插画。F 记下线索或收好物品。街机键位下用 Enter 确认。']].map(z=>control(...z)).join('')}</dl>
 <div class="pair">${photo(150,'远方的哨堡　·　向哪边走')}${photo(151,'风标下的铜哨　·　三长一短')}</div>
 <p>按 P 打开「画册」，在「手记」里找回看过的物品。← → 在已收集的条目间翻页。尚未去过的地方也能标在地图上。</p>
 <details><summary>旅程结束后，还和岑有个约定</summary><div class="fold"><p>赴约切磋，赢一次之后可以「接过刻刀」。向下拖动刀把，或按 F。中途收手也没关系，在切磋页或画册里的旧练习剑上都能继续。</p></div></details>
 <h3>搭上小满号</h3>
 <p>三级时回旅馆，收取余图寄来的驿票。到潮灯港后找余图和船长渡鸥。可以乘船看风景，也可以亲自掌舵。W 前进，A D 转舵，S 减速，空格借风，F 校正航向，M 看海图，Q 查看航行提示。</p>
 ${photo(70,'潮灯港　·　穿过市场，海在街的另一头')}
 <p>留意海面上蓝色的光。五只漂流瓶里，各有一封写给海的信。</p>
 </section>
 ${open(6,'给旁边的人留个位置')}
 <p>在地下城外脱战，按 F2 选同伴。可以请他自动协战，也能把键盘的一半让给身边的人。两人共用连击计数，靠近倒地的同伴能加快救援。队长处理对话与拾取，进度写在队长档案。</p>
 <dl>${[['1P','WASD 移动，X 普攻，Z E Q R T G 技能，左 Shift 闪避，C 跳跃。'],['2P','方向键移动，J 普攻，K L U I O 与分号键施放技能。右 Shift 闪避，斜线键跳跃，逗号投技，句号治疗。']].map(z=>control(...z)).join('')}</dl>
 <p>想给另一个角色留话，在飞鸟邮箱选收件人，再放进金币或装备。收件人与自己都在这台电脑上，不会发到外面。</p>
 <div class="pair">${photo(8,'换一身赶路的衣服')}${photo(65,'酒馆合影　·　难得人齐')}</div>
 <p>在想记住的地方按 F8。平时能转动视角、换姿势，点「存为 PNG」下载照片。坐上邮车或小满号时，按 F8 就能拍下沿途风景。照片保存在浏览器的下载位置。</p>
 ${photo(172,'在小满号上按 F8 留影')}
 </section>
 ${open(7,'下次，还从这里出发')}
 <h3>关网页之前</h3>
 <p>按 Esc，先选「马上存档」，再用「导出档案」下载角色 JSON。每个角色分别备份。文件名会带角色名和等级。退出前确认浏览器已把文件下载到磁盘。</p>
 <h3>带着角色搬家</h3>
 <p>在新位置打开游戏，进入角色选择，选择空位导入 JSON。核对名字、等级、装备和手记后继续。原文件和旧备份先保留。</p>
 ${charm(14,'自动存档依赖当前浏览器的本地存储。无痕窗口、切换浏览器或用户、更改网页路径、清理网站数据都可能让原来的存档不可见。看到仅保存在本窗口的提示时，先导出。')}
 <h3>画面或鼠标没有响应</h3>
 <p>用支持 WebGL 2 的浏览器打开完整的 HTML 文件。文件较大，第一次载入请给它几秒。画面卡顿时在设置里降低画质或震动。只有主动按 F3 或点击锁定按钮才会请求浏览器锁定鼠标。如果内置预览不支持，可将游戏文件直接用桌面浏览器打开。按 F4 或在系统设置取消「鼠标直接转向」，即可用右键拖动。如果当前浏览器占用了 F4，请通过 Esc 菜单切换。输入框里打字时，先按 Enter 或点击画面再操作。</p>
 ${photo(16,'写给下次再见的你')}
 </section>
`

const css=fs.readFileSync('handbook.css','utf8')
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>归风战记 · 旅人手册</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{${['heroIcons','bellart','portraits','toll','moves','bosses','typhoon','keepsakes','loot'].map(n=>'--'+n+':url('+art(n)+')').join(';')}}
${css}
</style></head>
<body>
<main>
<header><img src="${data.get(1)}" alt=""><div><h1>旅人手册</h1>
<p>归风战记　·　没寄出的信</p>
<a class="launch" href="归风战记.html" target="_blank" rel="noopener">进入游戏</a></div></header>
<div class="layout">
<aside><nav aria-label="手册目录"><h2>邮路索引</h2>${nav.map((n,i)=>'<a href="#p'+i+'"><small>0'+(i+1)+'</small>'+n+'</a>').join('')}</nav><a class="launch" href="归风战记.html" target="_blank" rel="noopener">进入游戏</a><p>桌面浏览器 · 离线单机</p><div class="link"><a href="实机短片-预览.mp4">实机短片</a><a href="连招小抄-预览.mp4">连招小抄</a></div></aside>
<article>${content}<footer>榆铃邮驿　·　路上慢些，回来的灯给你留着。</footer></article>
</div>
</main>
<dialog aria-label="实机画面"><button id="closer">关闭</button><img alt=""><p></p></dialog>
<script>
const nav=Array.from(document.querySelectorAll('nav a'))
const pages=Array.from(document.querySelectorAll('section'))
let active=-1
const track=()=>{
 const i=pages.reduce((v,s,j)=>s.getBoundingClientRect().top<innerHeight*.36?j:v,0)
 if(i===active)return
 active=i
 nav.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
 const bar=nav[i].parentElement
 if(innerWidth<858)bar.scrollLeft=nav[i].offsetLeft-bar.offsetLeft
}
addEventListener('scroll',track,{passive:true})
addEventListener('resize',track)
track()
const box=document.querySelector('dialog')
for(const button of document.querySelectorAll('[data-zoom]')){
 button.onclick=()=>{
  const photo=button.querySelector('img')
  box.querySelector('img').src=photo.src
  box.querySelector('img').alt=photo.alt
  box.querySelector('p').textContent=photo.alt
  box.showModal()
 }
}
box.onclick=()=>box.close()
let opened=[]
addEventListener('beforeprint',()=>{opened=Array.from(document.querySelectorAll('details:not([open])'));opened.forEach(d=>d.open=true)})
addEventListener('afterprint',()=>opened.forEach(d=>d.open=false))
</script></body></html>`
fs.writeFileSync(join(dir,'旅人手册.html'),html)
console.log('玩家手册',Buffer.byteLength(html),'字节')


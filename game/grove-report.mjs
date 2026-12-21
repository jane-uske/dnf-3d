import path from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {proof} from './pack-index.mjs'
import {greenRoad} from './src/green-road.js'

const root=process.env.GRAN_PROOF||'../proof/gran'
const take=process.env.TAKE||'roadLive2',dir=path.join(proof,take)
const read=(sub,base=root)=>fs.readFileSync(path.join(base,sub),'utf8')
const get=(f,base=root)=>JSON.parse(read(f+'.json',base))
const run=get('journey',dir),r=run.report,media=get('selected',proof)
const ticks=get('video',dir),clock=get('clock',dir),src=get('sources').report
const shots=get('chapter-list',dir),actual=get('media-verify',proof),exp=get('route04/run').records
const guide=get('web-final/report')
const demoDir=path.join(proof,process.env.STUDY||'training')
const demo=get('journey',demoDir)
const unique=(arr)=>[...new Set(arr)]
const total=clock.end-ticks[0],stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
const mark=id=>run.events.find(e=>e.id===id)
const second=id=>stamp(Math.max(0,mark(id).time-ticks[0]))
const bySong=k=>run.tracks[k]?.file
const evidence=(file,part)=>{assert(read(file).includes(part),file+' '+part)}
const original=process.env.RELEASE_FILE||'../../outputs/归风战记-幽林来信.html'
async function hash(f){
 const h=createHash('sha256')
 for await(const b of fs.createReadStream(f))h.update(b)
 return h.digest('hex')
}
const htmlDigest=await hash(original)
assert.equal(run.htmlSHA256,htmlDigest)
assert.equal(demo.htmlSHA256,htmlDigest)
assert.equal(demo.report.actions.filter(q=>q.success).length,12)
assert.equal(demo.report.imports.length,3)
assert(run.success&&demo.success)
assert(!run.errors.length&&!run.urls.length&&!demo.errors.length&&!demo.urls.length)
assert(r.job===1&&r.lv===18&&r.area===7&&r.seen===23)
assert(guide.times.length>40&&!guide.errors.length&&!guide.outbound.length)
assert(Math.abs(guide.main.duration-total)<.22)
assert.equal(get('route04/post').job,1)
assert.equal(get('route05/post').job,2)
evidence('graph.log','Verified 71 individually reachable')
evidence('saves.log','PASS 27')
evidence('cards04.log','PASS 23 cards 31')
evidence('offline.log','PASS offline')
evidence('base.log','PASS 1500 airborne')
evidence('story.log','31 32 41 42')
const leaders=run.events.filter(q=>q.id==='leader')
assert.equal(leaders.length,8)
const rows=greenRoad.map((g,i)=>{
 const suffix=i?'-'+i:'',l=leaders[i],map=mark('map'+suffix),end=mark('clear'+suffix)
 assert.equal(l.enemy,g.boss)
 const music=run.events.filter(q=>q.id==='music'&&q.time>=map.time-.6&&q.time<=end.time).map(q=>q.file)
 assert(music.includes(bySong(i<2?'path0':i===5||i===6?'path2':'path1')))
 assert(music.includes(bySong(i===5||i===6?'lord2':'lord0')))
 return '| '+second('map'+suffix)+' | '+g.name+' | '+l.level+' | '+second('boss'+suffix)+' | '+g.boss+' | '+g.rows.join('').replaceAll('.','').length+' | '+g.art+' |'
})
const counts=[-1,0,1,2,3,4].map((id,i)=>['普通攻击','上挑','三段斩','鬼斩','崩山击','幻影剑舞'][i]+' '+run.moveHistory.filter(m=>m.move===id).length)
const score=unique(Object.values(run.tracks).map(t=>t.file))
const heard=Object.keys(run.heard).length
const takeMarks=['title','choose','inn','village','firstroad','forest'].map((k,i)=>['登录','选人','赛丽亚的房间','艾尔文防线','出村','格兰之森'][i]+'用 '+bySong(k)).join('，')
const caption=media.effects.filter(e=>['guestHello','guestBye','bossAxe','catClaw','chiefThunder','venom','frostCast','tauCry','flameDrop','tombCall','victory'].includes(e.key)&&run.heard[e.key]).map(e=>e.title+' '+run.heard[e.key]+' 次').join('，')
const doc=`# 归风战记 · 格兰之森 1.3 核验记录

## 先看哪段

[打开回放与开玩页](格兰之森-回放与开玩.html) 可看 ${stamp(guide.short.duration)} 预告和 ${stamp(total)} 全程，也能跳到每次进图、领主出场、转职和练功坪的技能对照。要直接开打，可以在「从喜欢的那一战开始」选领主战前档，下载后到游戏登录页点「导入存档」。19 份测试档来自另一轮正常关卡流程，角色叫行舟。导入时需要一个空位。

## 实录经过

这次用正式的单文件网页，在断网的独立 Chromium 窗口里新建鬼剑士。录制脚本用鼠标与键盘操作，读取游戏状态决定按键，按浏览器时间戳保存画面和游戏混音。正式版关闭了开发用的跳关入口。全程按实际速度播放，保留等待、菜单和翻牌。预告从这段录像取材，练功坪另录。

- 浏览器截图流共 ${ticks.length} 帧，实际时长 ${total.toFixed(2)} 秒。按时间戳输出 1280 × 720、30 帧每秒的 H.264 视频，保留 AAC 双声道。编码帧率与游戏渲染帧率是两项指标。实录共 ${shots.length} 个内嵌章节。全片解码检查中，仅开头点击播放前有约 1.7 秒静音。
- 1 级出发，通关八张图后到 18 级转剑魂。击杀 ${r.kills}，不同魔物 ${r.seen} 种，最高 ${r.combo} 连击，倒地复活 ${r.defeats} 次，武器最终强化 +${r.plus}。这是熟悉路线的自动操作用时。首通奖励兼顾了直奔领主的玩法。
- 动作状态采样记录到${counts.join('、')}。采样可能错过很短的动作，数字只用于确认招式实际出现。转职秘技在 ${second('finisher')} 左右。
- ${second('stance')} 的转身和 ${second('soul')} 的转职后近景用右键自由环绕和滚轮完成。全程保持第三人称自由视角。V 可选怀旧视角。

| 选图 | 地下城 | 见领主时角色等级 | 领主出场 | 领主 | 含岔路的房间数 | 模型代号 |
|---|---|---:|---|---|---:|---|
${rows.join('\n')}

## 31 张图以外具体用了什么

此前用的是单帧图片。NPK 里同一记录可能有多张独立画面，也可能只是空帧或对前帧的引用。下列统计按封包、记录和解析出的源帧去重。单张立绘、连续帧和动作测量分开记账，可按[素材清单](格兰之森-素材接入清单.csv)逐项定位。另见工程 proof/gran/sources.json。

| 用途 | 数量 | 在画面里的位置 |
|---|---:|---|
| 单张图像引用 | ${src.loose} | 登录、选人、NPC、职业立绘、评分等 |
| 怪物图集 | 353 | 出场、选图、魔物图鉴。三维怪物另做几何和骨架 |
| 技能与命中 | 326 | 剑光、斩击、鬼影、冲击、落雷、火焰与冰霜等 |
| 地图构件 | 84 | 林冠、地表、树干、遗迹、荆棘、冰晶和墓园等 |
| 界面与数字 | 60 + 40 | 操作栏、物品、技能、伤害与连击 |
| 动作测量 | ${src.samples} | 从巨剑与身体图层采集 ${src.poses} 组握点、手臂和剑尖位置 |

${src.cells} 个图集单元合到 ${src.pages} 张纹理中。加上单图，消除不同用途和链接帧重复后共 ${src.images} 个图像源帧，像素内容不同的有 ${src.differentPixels} 个。另计动作测量，共涉及 ${src.files} 个图像包、${src.records} 条记录。数据表示这个版本内置的内容，单次通关只会触发其中一部分。


## 原声和领主提示

已装入 ${actual.total} 首能解码的原曲和 ${actual.sampled} 个音效与语音，跳过 ${media.skipped.length} 个不完整的音乐文件。实录中检测到 ${score.length} 首不同原曲有信号，${heard} 项封包音效启动过。检查包括曲名、来源文件字节数、解码时长、非零电平和音源启动计数。

${takeMarks}。幽暗密林两图使用 mirkwood.ogg，雷鸣、猛毒、冰霜和暗黑雷鸣使用 forest02.ogg，格拉卡两图使用 grakkarak_new.ogg。格拉卡两场领主战使用 grakkarak_new_boss.ogg，其余六场使用 mirkwood_boss.ogg。文件夹中缺少可明确匹配到每一张旧图的独立领主原曲，部分场景按听感选配。各领主另配吼声、技能和受击提示。

实录抽查包含${caption}。单条计数为声音缓冲区的启动次数。可在游戏的素材导入页试听和切回默认。

## 还原范围

- 鬼剑士为独立三维骨架。白发、眼罩、毛领、鬼手、锁链、护膝和厚刃来自立绘观察及局部取色、贴图，手臂和刀尖通过原动作测点校准。三段普攻有回斩和浮空，站姿、移动、挥剑、衣角与链条在自由视角中实时计算。剑魂蓝色眼罩、白手、光剑和多把佩剑，狂战士赤眼、鬼纹、腰链和重剑。对照页单独提供正背面和近景。
- 地图顺序、分岔和领主参考了[格兰之森地图资料](https://dnf.17173.com/ditu/maer%2C9.shtml)、[2008 年的地下城记录](https://games.sina.com.cn/o/z/dnf/2008-08-21/1042293043.shtml)与[2009 年 ACT2 任务名称](https://games.sina.com.cn/o/z/dnf/2009-01-06/1102312250.shtml)。游戏采用提供目录中的图像、原声和原项目的三维场景。目录混合了不同时期的素材，无法确认每帧都属于 60 级时期。
- 格兰之森内的地表、树木、石门、墓碑与立体战斗空间重新布置。选图底画用内置图像生成工具绘制，见工程 game/src/gran-atlas.png 和原提示词 game/src/gran-atlas.txt，关卡头像、文字、解锁和路线交互由游戏叠加。操作栏针对桌面鼠标键盘重排，触屏仍保留触控布局。
- 原项目中的城镇、任务和其他职业仍然保留。为适应 1—18 级与背后视角，房间布局、技能解锁、数值、聚怪范围、转职任务、奖励和领主攻击都有改编。录像中的新路线可独立转职，原委托进度另存。

## 验证和恢复

- 图结构检查逐间验证了 71 个房间与四档难度。浏览器战斗路线另跑一次，逐图通关等级为 ${exp.map(q=>q.lv).join('、')}。从最后领主战前档复测狂战士。图鉴 23 个模型、31 种招式逐个检查。
- 存档验证包含 27 组存取、导入和还原，覆盖旧档、领主战、结算及两种转职。另有 10 份故意损坏的记录都被拒绝。独立正式版窗口下载并导入剑魂、狂战士、雷鸣废墟战前档，两个转职各实测六个技能，随后进入落雷凯诺战。个人浏览器里的存档未被测试脚本访问。
- 回放页检查了 7 种窗口宽度、26 组原帧和模型、三个 MP4 播放、${guide.times.length} 次全程跳转及 16 处试招片段跳转。19 个存档均已逐个下载并核对内容。正式版离线启动、登录、建角、NPC、背包、地图、导出、导入和重载通过。完整实录监测到的页面错误和对外请求均为 0。
- 游戏入口沿用「归风战记-幽林来信.html」，可保留同一浏览器同一路径下的本地进度。更新前的网页副本放在项目内 work/proof/gran/baseline/outputs/归风战记-幽林来信.html。需要回去时请先在游戏内导出存档，可直接打开旧副本，新版新增的格兰之森进度不保证能回读到旧版。
- 正式网页 SHA-256 为 ${htmlDigest}。工程内的测试、截图检查、录制脚本与结果日志可复核。完整素材目录保留在原处。再次构建素材版请按 README 设置 SOURCE_FOLDER。
`
fs.writeFileSync(path.join(root,'格兰之森-核验记录.md'),doc)
console.log('Report',htmlDigest,stamp(total),src.images,score.length,heard)


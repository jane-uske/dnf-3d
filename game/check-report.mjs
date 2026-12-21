// Assemble local QA evidence without bundling user saves or development paths.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {overview,firstSteps} from './route-report.mjs'
import {classes} from './src/book.js'
import {story,side} from './src/story.js'
import {gates,stones} from './src/valley.js'
const tag=process.argv[2]||'revAN'
const web=fs.readFileSync(fs.existsSync('../'+tag+'.html')?'../'+tag+'.html':'dist/归风战记.html')
const hash=createHash('sha256').update(web).digest('hex').toUpperCase()
const names=fs.readdirSync('art').length
const folder='../testing/'
const seconds=v=>Math.floor(v/60)+' 分 '+String(v%60).padStart(2,'0')+' 秒'
const nums=[15,18,17,14,13,16,8,12,19,20]
const pass=n=>{
 const file=folder+'path'+n+'/complete.json'
 const p=JSON.parse(fs.readFileSync(file)).file
 const cl=classes[p.k]
 if(p.main!==story.length||p.lv!==18||!(p.job>0))throw Error(file)
 const log=fs.readFileSync(fs.existsSync('../path'+n+'.log')?'../path'+n+'.log':folder+'path'+n+'/outcome.txt','utf-8')
 const r=log.match(/PASS keyboard (\d+) wall seconds, (\d+) simulation seconds (\d+) kills (\d+) deaths (\d+) peak/)
 if(!r)throw Error('No PASS '+n)
 const [t,sim,kills,deaths,combo]=r.slice(1).map(Number)
 if(kills!==p.kills||deaths!==p.deaths||combo!==p.peak)throw Error('Evidence does not match '+n)
 return '| '+cl.name+' | '+cl.jobs[p.job-1][0]+' | path'+n+' | '+seconds(t)+' | '+seconds(sim)+' | '+kills+' | '+combo+' | '+deaths+' |'
}
const read=fs.readFileSync('../build-stats.json','utf-8')
const version=JSON.parse(read)[tag]
const browserTag=version.browserTag||tag
const logs=fs.readFileSync(fs.existsSync('../'+browserTag+'-read.log')?'../'+browserTag+'-read.log':'../reports/'+browserTag+'-read.log','utf-8')
const ok=(logs.match(/PASS offline restore/g)||[]).length
const profiles=version.routes||[]
const s=`# 《归风战记》运行与验证记录

## 交付文件

- 版本标识为 ${tag}。归风战记.html 为单文件离线版，共 ${web.length.toLocaleString('en-US')} 字节，内置 ${names} 项运行素材。
- SHA-256 为 \`${hash}\`。
- 游戏内容包括 ${classes.length} 种初始职业、${classes.reduce((n,o)=>n+o.jobs.length,0)} 条转职分支、${story.length} 个主线步骤、${side.length} 个支线委托、${gates.length} 座独立地下城和 ${stones.length} 处驿灯。
- ${version.note}

## 离线网页测试

浏览器实测使用离线文件 revAL。revAM 修正了指针经过角落时的转向和移出窗口时的连击状态。revAN 在此基础上修改跟跳时的输入顺序，加入第七课及其保存标记，调整练习菜单行高和提示。后两版使用内存事件测试，未再次打开桌面浏览器。新版训练菜单的实际显示尚未在浏览器复查。\n\n在 Windows 上从本地 file 页面启动 revAL，Playwright 使用断网浏览器上下文。两次都完成建号、交谈、装备、地图、角色导出、从 JSON 导入新角色位、刷新续玩和切换怀旧视角。未记录到 HTTP 或 HTTPS 请求，也未记录到浏览器报错。

| 浏览器 | 实测首次进入可操作状态 | 结果 |
|---|---:|---|
| Chrome ${version.chrome[0]} | ${version.chrome[1]} 毫秒 | 通过 |
| Edge ${version.edge[0]} | ${version.edge[1]} 毫秒 | 通过 |

启动时间包含本机浏览器启动、解析素材和初始化游戏，受硬件、浏览器设置和并发负载影响。另从下表中选取角色，导入浏览器测试版并刷新，打开手记和回顾后导出。已完成 ${ok} 次完整的浏览器恢复测试。十种转职的存档另用内存存储层逐个验证。原始摘要在 reports/${browserTag}-read.log。

## 键鼠全流程

以下是开发过程中各分支从建号到十八级和主线尾声的独立实跑记录。自动化在真实浏览器读取角色位置、敌人状态、界面和导航目标，再通过键鼠操作。没有用测试接口直接发装备、改等级、写剧情进度或加速时钟。各条路线使用不同开发批次，恢复检查所用版本见上表。对应档案及事件记录见 testing 下的同名目录。

| 初始职业 | 分支 | 记录 | 实际用时 | 档内计时 | 击败 | 最高连击 | 阵亡 |
|---|---|---|---:|---:|---:|---:|---:|
${nums.map(pass).join('\n')}

脚本知道目标位置，快速翻过对话、自动按推荐评分换装，侧重走通主线。档内计时会在部分界面暂停。实测时长和连击数描述的是这组自动化路线，不能预测每个人的时间和操作表现。另有一条探索测试路线，完成了旧版本的 14 个委托、23 处邮袋和 12 封旧信。港口、航海和海上首领随后单独验证。

### 海上与额外区域

- 从转职后的通关档继续，依次进入潮汐天仪普通、冒险和勇士级，三个键鼠测试各用 133、142、172 秒。测试角色进入战斗前已满级。另以守钟行者和横版怀旧模式的枪客通关这座地下城。
- 用航海脚本分别验证开船、手动转舵、自动航行、靠岸、漂流瓶与信件保存。收集 5 只漂流瓶是单独路线。
- 训练、支线、换装、邮寄、照片、同屏伙伴和首领招式回放使用各自的浏览器测试。画面检查含实际游玩截图、留影和定位取景，部分镜头用已保存角色直接进入待检地点。

${version.rush?firstSteps():''}${overview(profiles)}## 林地与角色取景

- revAH 在 Chrome 中用三组窗口尺寸检查五个职业，累计 4,275 个动作与镜头样本。根据头部骨骼估算的脸部范围，改动前有 1,054 次被名称或生命条压住，改动后这批样本为零。竖屏从背后切入怀旧横版时共 15 帧没有显示敌人血条，当时敌人头顶在画外或距离左边界少于 38 个界面像素。测试见 face-space.mjs，统计时只更新三维骨架和界面，跳过了部分帧的场景着色。
- 在村外和林地按相同弧度转镜头，orbit-cost.mjs 每处测 160 帧。在精细画质的苔石旁，主画面每帧提交的平均三角形由 1,518,165 减至 860,842。影子另行判断。三角形统计不能等同帧率提升。
- bounds-test.mjs 对 21 种敌人和同场角色检查 1,344 组姿势，每个顶点经骨骼矩阵变换后都在可见性测试使用的球体内。168 对 WebGL 画面关闭多重采样后共 47,846,400 个像素，前后完全相同。4 倍多重采样下有 7,934 个像素不同，重复绘制相同场景的对照组也有 7,621 个像素变化。日志为 ABgroveAH.log 和 noAA-AH.log。
- wheel-test.mjs 检查五辆车的轮缘与三角形地表的间距，调整后各轮最低处陷入路面 14 至 31 毫米。slope-test.mjs 用背后跟随、手动转圈和低机位，在码头与栈桥双向共采样 6,952 个镜头位置。
- 实机短片 2 分 17.8 秒，连招小抄 27.9 秒，均来自开发版浏览器画面。分镜使用测试存档、预设键位和机位，部分镜头隐藏界面，有慢放。乐曲和场景音效分别渲染后合成。主片为 1920 × 1080、60 帧，预览为 1280 × 720、30 帧。原片与预览都经 FFprobe 核对轨道，FFmpeg 完整解码。视频与后续游戏更新会有细节差异。

## 沿途物品、留影与首领冲锋

- 通过 27 条接近路线试走到 12 件物品，在地表和翻阅界面分别检查。模拟键盘确认、T 近看、3 查看细节、Esc 返回和收集，再检查画册。另在 9 种窗口里检查 24 页插画与 36 个物品视图的布局。桌面测试鼠标拖转和滚轮，触屏模拟双指缩放。触屏测试没有用实体手机。
- 用通关存档预设竞速结果，以键盘打完一场切磋并检查刻痕、领奖、收藏装备和读档。单独测了 8 种窗口、触摸刻到一半时退出、再进、确认、导出和导入。日志在 reports/duelAI.log 和 cutAI.log。
- 在实机检查马车、手动掌舵和自动渡海。针对留影底色，另在 13 张从浏览器下载的图片上检查不透明度、色彩变化和缩略图差异。13 张图片的每个像素透明度通道均为 255，缩略图散列互不相同，见 reports/printsB.log。
- 路线 path24 出现首领冲过身边时出画。调整跟随后，path25 在 1,514 个首领样本中首领头部、足下地面和角色躯干均未越界。另用参数化轨迹测量 19,008 组、2,663,496 次投影，再在浏览器里用 4 位首领的动作骨骼测量 3,564 组、228,987 次投影，记录的越界数为零。两项为固定条件下的专项计算，不能等同于同等数量的实时战斗。详情见 reports/rushAI2.json 和 castAI2.json。

## 鼠标直控和跟跳三连

- revAN 在内存中加载交付 HTML 自带的脚本，替换最后的渲染启动语句，直接调用打包好的镜头与输入模块。覆盖 9 种尺寸、900 轮焦点与输入状态切换，再在 5 种尺寸中测试四角、7 个起始位置、两种模式的 280 组往返。旧版 revAL 在部分起始位置会转向，新版各组均保持原朝向。离开与取消指针时中止左键，独立按住的 X 仍生效。详见 reports/bundle-window-AN.log 和 window-test-AN.log。没有写入桌面、读取用户指针位置或启动浏览器。
- revAL 的 control-test.mjs 在真实浏览器里按键、移动鼠标和点击，检查第三人称背后初始朝向、移动鼠标、Alt 临时操作界面、背包和地图的进出、旅馆出门、跟随镜头前进、左键攻击、F4 及 V。指针从画面中间跳到左上角再回到中间，前后两次测得的镜头角度一致。两档设置都分别经过保存和刷新。
- mouse-test.mjs 在 Chrome、Edge 直接打开 revAL 发行包，从标题、创建、进旅馆到开关背包、设置、留影和读档，均未观察到指针锁定请求。另在 window-test.mjs 内存环境中测了 9 种尺寸、900 轮输入与焦点切换，检查发行包不含指针锁定调用。详情见 reports/keysL.log、keysLE.log、turnL.log 和 windowL.log。这些检查只覆盖游戏行为，无法判定桌面指针跳动的唯一原因。
- air-offline.mjs 直接在断网的 revAL 发行包里新建五个角色。各自在老榆练功坪用 X 与左键分别跟跳并打到落式，十轮完成。记录见 reports/airKeysL.log，截图见游戏实景 180 至 184。
- 在加入鼠标直控前，对星灯术士再走了一遍全程。path26 从旅馆出发直至主线完成，10,946 个样本均为背后视角，其中首领 1,614 个，蓄力时 448 个。没有记录到首领头脚或玩家躯干越界。
- 空中追击在 30、60、90、120、144、240 Hz 六个模拟频率下组合五个职业、两种挑空起手、五种跟跳间隔和五种按攻击键间隔，1,500 组在测试靶上都接完三段。为检查武器挥空，在浏览器中另外抽取 2,430 个命中时刻的骨骼坐标，近战测量刀刃、足部或锤头，远程测量枪口和杖尖。这批姿势数据用于校对与调整动作，不能代表所有战斗位置和每一帧。见 air-scan.mjs、air-bones.mjs 及 reports/bonesC.json。

### 交付版全程逻辑与练功坪

- journey-engine.mjs 从榆铃村出发，加载场景碰撞、镜头、角色和地下城。模拟输入经过游戏的键鼠处理，自动读取导航和敌人位置，选择对话、配装、技能、翻牌和转职时调用相应游戏操作。每步按 1/120 秒推进，不渲染画面、播放声音或等待对话。与上面的浏览器实跑分别统计。
- 5 个职业、10 个转职分支分别从 1 级走完 47 步主线。10 条路均通过 7 座主线地下城。第 8 座是转职后的海上挑战，测试情况见上文。每条记录都检查升到 18 级、转职分支、各地下城通关标志及最终存档。记录见 reports/engineD.log。
- 调整前的同类模拟，1,034 次挑空后尝试中有 311 次成功跟跳。调整后 1,064 次尝试中成功跟跳 1,059 次，其中 756 次触发最后的砸地。记录见 reports/engineB.log 和 engineD.log。每次出招会改变后续战况，两批的尝试总数不同。这是自动输入的结果，不能预测玩家个人的成功率。
- sky-test.mjs 覆盖 720 组预先按过普攻或技能再跟跳的输入，480 组反向移动、隔墙、未打中、首领、错过时机等情况。另测闪避优先及 90 组第七课的重来、通过和存档。gym-logic.mjs 在默认、街机和触屏三组提示下，生成 150 次菜单并完成 105 节训练。触屏提示的逻辑检查不涉及实体触屏。见 reports/sky-test-AN.log 和 gym-logic-AN.log。

## 专项测试

- 冲刺攻击按五个职业分开测试。在独立模拟中用 30 至 240 Hz 复现墙面阻挡、锁定身后敌人、反向输入、命中和挥空等共 1,200 组，另有 240 组接挑空。rush-input.mjs 在浏览器验证方向键双击、鼠标、持续按住、同机第二人、怀旧视角和触屏按钮。触屏时由鼠标按住虚拟摇杆，模拟触摸点按技能。
- 早期版本的练功坪每个职业有六课，键盘和模拟触屏各通过 30 次。单独验证按晚、挥空、未及时追击、重置、完成和重新载入。练习临时开放的技能没有写入正式角色。详见 reports/drillAG.log 和 coachAG.log。
- 冲刺取景测试在固定三维场景投影主角和敌人，在四档步长、七个起始方向、四种按键间隔、不同镜头模式、五个职业下分别检查一名和三名敌人。5,600 组在命中瞬间都通过身体中心取景边界，不能保证所有武器与粒子始终在屏内。另测试 Tab 锁定、手动转向及关闭跟随等 465 组配置。枪客 528 个常规射击样本和 513 个近距离样本的枪口朝向与命中点夹角都在两度内。脚本为 rush-frame.mjs、lock-test.mjs 和 aim-test.mjs。

- 新建角色步行到村口告示板，核对 2 级委托的接取限制，用键盘及鼠标选择委托，追踪铁卢、重新载入、强化并领奖，再看告示、再刷新。角色从 110 金币／3 矿石变为武器 +1、160 金币／7 矿石。另用既有存档定位、读取四张风炉城告示并追踪酒馆老板。脚本为 notice-test.mjs。street-test.mjs 在六个桌面分辨率取景，另拍摄五处路牌的双面。
- 优化中用固定键位和相机分别读取五职业正背面、室内外和港口等合计 16 组 WebGL 画面。优化前后差异最大的一组，按 0 至 255 色阶计，RGB 通道绝对差的均值约 0.45。crossing-time.mjs 在 1440 × 810 的两次开发版测试中记录到，建号、旅馆、村口第一次提交画面的 JavaScript 耗时由约 1231、1163、1586 毫秒降至 32、39、94 毫秒。此数值不含下一帧的显卡等待，淡入期间仍测到最大约 185 毫秒的帧间隔。正式包启动另见上表。
- 双击存取连续 16 次核对同一件装备的编号和总数。进入旅馆、V 视角记忆、右键、滚轮、切换房间、睡眠、留影、金库升级、跨角色寄送、恢复和步行出门通过自动化。对应日志见 reports/ADsuiteB.log。
- 背后视角在新建角色、再度进入和从横版切回时分别测量镜头与角色朝向。重做过拉远遮挡、手动转动后取景、近距离投技构图和首领蓄力出画的问题。没有穷举每个点位的每一个镜头角度。
- 脚本化专项检查包括存档格式与兼容、图鉴、路线、职业投技、首领起手及预警、海战波形与骨骼、141 组珍藏几何。这里包含脱离实时游玩的逻辑与数值测试。
- 村庄和林场的动作测试用五个职业分别检查待机、跑步、跳跃、闪避、普通攻击和挑空等第一项技能，共 30 组、905 个模拟帧。测试还检查了术士腰带与书扣的距离。另在模拟的门口碰撞场景按 30、60、120 帧检查 6,480 种进门组合。对应脚本为 drape-test.mjs 和 threshold-test.mjs。测试中的进门点位通过了取景范围检查，实际键鼠路线见上方记录。
- 手册的离线检查覆盖 1366 × 768、978 × 760、753 × 1010、390 × 834、320 × 680。另用浏览器触摸模拟检查游戏部分交互。未在实体手机或 Safari 做完整通关。

## 适用范围

默认目标为支持 WebGL 2 和 Web Audio 的桌面浏览器，推荐横屏、硬件加速。首次载入较大。游戏为本地单机，F2 支持同机协战。存档在当前浏览器本地。换浏览器、清除数据或移动文件之前，先导出 JSON。编译调试包和重新构建步骤在工程 README 中。
`
fs.writeFileSync('../验证记录.md',s)
console.log(tag,ok,hash)


# 经典 60 版本 DNF（Act 1 · 格兰之森）视觉、UI、城镇与音频规范

本文档严格区分两类事实来源：
- **【仓库已实证】**：已存在于本仓库源码（`client-picks.mjs`、`gran-pack.mjs`、`blade-track.mjs`、`media-desk.js`、`grove-deck.js`、`gran.css`、`green-road.js`）中的真实资源引用与工程参数。
- **【60 版设计基线（待本机客户端核验）】**：早期 DNF 60 版本的经典设计特征，用于约束后续迭代方向；涉及任何新 `.NPK`/`.ogg` 条目时，**必须**在本机通过 `pack-index.mjs` 实测后才可接入代码。

---

## 一、色彩与光照规范

### 1. 整体美术基调
- 早期 DNF 60 版本为 **暗奇幻手绘水粉/街机清版风格**，不是高饱和度二次元赛璐璐，也不是暗黑写实 PBR。
- **环境层**：低中饱和度的苔藓、泥土、腐木、旧砂岩与灰青石板，为角色轮廓和技能特效让出亮度空间。
- **轮廓层**：保留 `game/src/paint.js` 的屏幕空间自适应墨线描边（`#ifdef INK`）与 32 骨骼 GPU 蒙皮，确保在横版与 3D 镜头下角色剪影锐利。
- **特效层**：技能刀光、血气、雷光、冰环和受击火花采用高亮度叠加混合（Additive Quads，`game/src/folio.js`），与 3D 角色共享深度测试。

### 2. 城镇与野外氛围（经典 60 轨）
| 区域 | 代码区域判定 | 目标色温与雾效方向 |
| --- | --- | --- |
| 赛丽亚的房间 | `c.lodge`（`oakhall.js`） | 温暖树屋木质调 + 原版梯形红金地毯透视投影（`roomSource`【仓库已实证】） |
| 艾尔文防线 | `homeD(x, z)` 近距 | 暖苔绿与林间琥珀日光，轻度收缩远景雾距，营造森林边境村落的怀旧封闭感 |
| 赫顿玛尔 | `townD(x, z)` 近距 | 旧砂岩暖灰日照 + 灰青石板阴影 + 柔和尘雾，凸显古都石砌广场质感 |
| 格兰之森 8 图 | `grove-deck.js`【仓库已实证】 | 严格沿用 `glades[0..7]` 分区光影、天空、雾距与 `n===2`（雷鸣废墟）/ `n===7`（暗黑雷鸣废墟）闪电闪烁逻辑 |

### 3. 装备品级颜色（经典 60 轨）
由 `game/src/book.js` 的 `rankColor(tier)` 门控（仅 `localLibrary?.leaves` 激活时生效）：
- `0` 普通（白装）：`#ffffff`
- `1` 高级（蓝装）：`#68d5ed`
- `2` 稀有（紫装）：`#b36bff`
- `3` 神器（粉装）：`#ff6be6`
- `4` 史诗（橙/黄装）：`#ffb400`

---

## 二、初代 UI 与战斗反馈规范

### 1. 底部主快捷栏【仓库已实证】
- 以 `game/src/gran.css` 中的 **640×88 原版像素注册坐标**（`--gu`）为准，不得随意改成现代极简悬浮透明条。
- 复用 `gran-pack.mjs` 已验证提取的界面贴图键：
  - `foundryPanel`（`interface` #103,0）— 初代金属快捷栏底框
  - `lifeGlass` / `manaGlass`（`interface` #103,1/2）— 红/蓝玻璃球
  - `experienceLine`（`interface` #103,27）— 经验刻度条
  - `skillFlux`（`interface` #103,3）— 技能能量刻度
  - `flashGlass`（`interface` #103,36）— 喝药玻璃高光
  - `menuButtons`（`interface` #103,42）— 金属菜单按钮三态
  - `timer` / `time`（`interface` #107）— 地下城计时底纹与数字
  - `damage` / `hurt`（`interface` #146,32）— 金色/红色伤害数字精灵
  - `total`（`interface` #172,86）— 连击数字精灵
  - `award`（`interface` #68,112）— 通关翻牌背面
  - `letterSSS..F`（`interface2_result_ver2.0_rank_letter`）— 结算评分印章

### 2. 经典街机战斗提示词
当 `window.localLibrary?.leaves` 激活时（`game/src/hud.js`、`game/src/marks.js`）：
- 破招：`COUNTER!`
- 背击：`BACK ATTACK!`
- 浮空追击：`AERIAL!`
- 暴击：`CRITICAL!`
- 强制中断：`CANCEL!`
- 银光落刃：`银光落刃`
- 精英怪标签：`绿名怪`
- 领主血条：保留多层血条 `×N`（`marks.js`），并前置 `领主` 标识

---

## 三、城镇、街道与 NPC 映射表

本表定义 `game/classic60-canon.mjs` 中的经典 60 版显示文案映射（**不改动** `npc.key` 与世界坐标，确保任务链与存档零破坏）：

| 内部 Key | 源码基线名（角色） | 经典 60 版映射名（职责） | 位置分区 |
| --- | --- | --- | --- |
| `lia` | 洛笺（邮驿看守） | 赛丽亚（神秘少女） | 赛丽亚的房间 / 艾尔文防线 |
| `smith` | 铁卢（锻造师） | 林纳斯（铁匠） | 艾尔文防线 |
| `herb` | 可萝（草药商） | 罗莉安（药剂师） | 艾尔文防线 |
| `old` | 桑塔（老巡林人） | 巴尔雷娜（防线守卫） | 艾尔文防线北口 |
| `master` | 赫墨（转职导师） | G.S.D（鬼剑士导师） | 赫顿玛尔 |
| `cityForge` | 瓦斯（武器匠） | 凯丽（装备强化师） | 赫顿玛尔 |
| `goods` | 芙兰（杂货商） | 诺顿（炼金术师） | 赫顿玛尔 |
| `tavern` | 柯尔（酒馆老板） | 索西雅（月光酒馆老板娘） | 赫顿玛尔 |
| `capt` | 方德（城卫队长） | 风振（格斗家导师） | 赫顿玛尔 |
| `post` | 艾珂（邮政官） | 莎兰（魔法师公会会长） | 赫顿玛尔 |

地标与系统名词映射（统一维护在 `game/classic60-canon.mjs`）：
- `榆铃村` → `艾尔文防线`
- `榆铃树屋` / `榆铃旅馆` → `赛丽亚的房间`
- `榆铃林` / `幽林边境` → `格兰之森`
- `苔铃林场` → `幽暗密林`
- `风炉城` → `赫顿玛尔`
- `月影渡口` → `西海岸` / `旧渡口` → `西海岸渡口`
- `邮路酒馆` → `月光酒馆`
- `老榆练功坪` → `修炼道场`
- `旧驿邮筒` → `阿拉德邮箱` / `飞鸟邮箱` → `邮箱`
- `复苏羽毛` → `复活币` / `初辉矿石` → `炉岩碳`
- `红莓药剂` → `初级HP药剂` / `蓝露药剂` → `初级MP药剂` / `归途羽印` → `回城卷轴`

---

## 四、格兰之森 8 张地下城【仓库已实证】

来自 `game/src/green-road.js`（索引 `0..7` 保持与存档 `p.clears[0]` / `p.groveLog[1..7]` 严格对应）：

1. `幽暗密林` — 领主：牛头巨兽（`brute`, Lv.3）
2. `幽暗密林深处` — 领主：库罗猫妖（`kuro`, Lv.5）
3. `雷鸣废墟` — 领主：落雷凯诺（`kain`, Lv.7）
4. `猛毒雷鸣废墟` — 领主：毒猫王（`toxin`, Lv.9）
5. `冰霜幽暗密林`（隐藏）— 领主：冰霜克拉赫（`klaha`, Lv.10）
6. `格拉卡` — 领主：牛头王萨乌塔（`sauta`, Lv.12）
7. `烈焰格拉卡` — 领主：烈焰彼诺修（`pinoche`, Lv.14）
8. `暗黑雷鸣废墟`（隐藏）— 领主：盗尸者骨狱息（`ghoul`, Lv.17）

已验证提取的 3D 怪物骨架（`game/src/wood-foes.js`）：`gob`（哥布林）、`cat`（猫妖）、`ox`（牛头怪）、`witch`（冰/火女巫）、`dead`（僵尸/盗尸者）。

---

## 五、BGM 与音效规范

### 1. BGM 路由别名（`game/src/media-desk.js`）
所有别名仅作为本机客户端 `Music/*.ogg` 的大小写无关文件名匹配顺序，优先保留原有已验证文件名：
- 登录：`intro`
- 选角：`characterselectstage`、`character_stage`、`character_select`
- 赛丽亚的房间：`gate_old`、`gate`、`seria_gate`、`seria_gate_old`、`gran_seria`
- 艾尔文防线：`forest_town`、`elven_guard_old`、`elven_guard`、`elvengard_old`、`elvengard`
- 商店：`sera_shop`
- 格兰之森林道：`forest01_old`、`forest01_new`、`forest01`、`forest02_old`、`forest02`
- 赫顿玛尔：`hendonmyre_old`、`hendonmyre`、`hendonmyre_new`、`hendon_cityhall`
- 西海岸：`westcoast_old`、`westcoast`
- 幽暗密林 / 深处 / 格拉卡：`mirkwood`、`mirkwood_old`、`forest02_old`、`forest02`、`grakkarak_new`、`grakkarak` 及对应 `*_boss`

### 2. 已验证战斗音效条目【仓库已实证】
见 `game/client-picks.mjs`：
- 鬼剑士技能音效（`char_swordman_effect`）：`upperFX`(#10)、`stepFX`(#12)、`shadeFX`(#6)、`darkFX`(#5)、`crushFX`(#14)、`danceFX`(#13)
- 鬼剑士配音（`char_swordman`）：`vo00`(#0)、`vo01`(#1)、`vo02`(#3)、`vo03`(#37)、`vo04`(#44)、`voSlide`(#35)、`voShade`(#7)、`voDance`(#45)
- 鬼剑士武器打击（`char_swordman_weapon`）：`blade`(#24)、`cut`(#34)、`shear`(#8)、`clang`(#11)、`swish`(#55)
- 赛丽亚 / 林纳斯对白（`npc`）：`guestHello..guestLater`(#2512..#2517)、`smithWelcome/smithTempered/smithShop`(#2353..#2355)
- 怪物与领主音效（`mon_act1`）：猫妖、凯诺、萨乌塔、克拉赫、彼诺修、骨狱息、僵尸、哥布林全套已编目条目

---

## 六、分阶段迭代路线图

- **Phase 1（本轮完成）**：反漂移宪法文档 + `classic60-canon.mjs` 零泄漏收口 + 经典 60 手感默认预设 + 鬼剑士/剑魂核心招式高精度升级 + 城镇色温对齐 + 自动化审计与剑魂仿真单测。
- **Phase 2（本机带客户端资产核验）**：执行 `SOURCE_FOLDER=... node build.mjs`，用 Playwright 截屏核对频道页、赛丽亚房间、艾尔文防线、赫顿玛尔、幽暗密林与剑魂五段斩/拔刀斩/银光落刃/极·鬼剑术视觉与音频。
- **Phase 3（格兰之森 Boss 机制与鬼剑士深挖）**：逐个精修 8 位领主前摇/红圈/台词节奏、补齐剑魂流心系/武器精通差异化（短剑/太刀/巨剑/钝器/光剑音效与挥砍速度），并实测扩展客户端 NPK 资源索引。
- **Phase 4（横向扩展）**：待鬼剑士与格兰之森达到可玩精品标准后，再推进天空之城（悬空城/城主宫殿）与狂战士/鬼泣/阿修罗及其他基础职业。

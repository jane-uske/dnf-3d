# AGENTS.md — 经典 60 版 DNF 3D 架构宪法与反漂移约束

本文档是本仓库在持续模式（Continuous Mode）及多轮无人值守迭代中的**最高工程约束**。任何代理或开发者在修改代码前，必须先完整阅读本文件以及：

- [docs/CLASSIC-60-SPEC.md](docs/CLASSIC-60-SPEC.md) — 早期 DNF（2008–2009，60 版本 Act 1）视听、UI、城镇、NPC、地下城与资产映射规范
- [docs/BLADE-MASTER-SPEC.md](docs/BLADE-MASTER-SPEC.md) — 单职业纵深聚焦：鬼剑士 → 剑魂（Slayer → Blade Master）高精度战斗与表现规范

---

## 一、项目定位与唯一北极星

- **目标形态**：基于 Three.js（`0.180.0`）打造高度还原 **2008–2009 早期 DNF 60 版本 Act 1「阿拉德大陆 · 格兰之森」** 初次进游体验的 3D 动作 RPG。
- **当前纵深策略（先单职业打透，再横向扩展）**：
  - 优先将 **鬼剑士 → 剑魂（`k=0, job=0/1`）** 做到帧级动作、打击感、音效、刀光与外观的高精度还原。
  - 优先打透核心动线：**登录/频道选择 → 赛丽亚的房间 → 艾尔文防线 → 赫顿玛尔 → 格兰之森 8 张地下城**。
  - 在单职业与 Act 1 闭环达到验收标准前，**不要**把精力分散到其他职业的深度定制、新原创支线或与经典 60 版无关的小游戏扩展。

---

## 二、五条硬性红线（Anti-Drift Red Lines）

1. **禁止向经典 60 版泄漏原创设定文案**
   - 严禁在经典 60 版构建（`SOURCE_FOLDER` / `window.localLibrary?.leaves` 激活）中暴露「归风战记 / 邮差 / 邮驿 / 邮袋 / 邮车 / 邮戳 / 榆铃村 / 榆铃旅馆 / 榆铃树屋 / 榆铃林 / 风炉城 / 苔铃林场 / 洛笺 / 铁卢 / 桑塔 / 可萝 / 艾珂 / 赫墨 / 瓦斯 / 芙兰 / 复苏羽毛 / 初辉矿石 / 逐风剑士 / 流岚剑宗 / 破风上挑 / 折影三连 / 回风旋刃 / 裂地重斩 / 剑气纵横 / 万刃归风」等原创词条。
   - **唯一真源**：所有 DNF 展示文案替换统一收口在 `game/classic60-canon.mjs`（由 `game/client-labels.mjs` 和 `game/build.mjs` 消费），**禁止**在 `src/*.js` 中随意硬编码破坏基线单测（如 `wake-restore.mjs`、`gym-logic.mjs`）的替换。
2. **严禁凭空捏造客户端资产索引**
   - 严禁在 `game/client-picks.mjs`、`game/gran-pack.mjs`、`game/blade-track.mjs` 中猜测或杜撰任何 `.NPK` 文件名、条目索引、帧号或 `.ogg` 文件名。
   - 新增任何客户端资源提取项，**必须**在挂载本机客户端后通过 `game/pack-index.mjs` 实测校验存在性与帧元数据，方可写入清单。
3. **严禁丧失早期 DNF 街机动作手感**
   - 不得把战斗改成“无顿帧、飘逸滑步的普通 3D 网游”。
   - 必须守住：动态卡肉顿帧（`chain.stop`）、`CANCEL!` 强制中断取消窗口、`COUNTER! / BACK ATTACK! / AERIAL! / CRITICAL!` 战斗反馈、受击硬直与浮空弹地、霸体与黄条破甲、以及 **银光落刃 / 上挑 / 空中连斩 / 五段斩 / 拔刀斩 / 鬼斩 / 裂波斩 / 连突刺 / 幻影剑舞 / 极·鬼剑术·暴风式** 的核心打击节拍。
   - 经典 60 版桌面端默认启用 **横版怀旧视角（`side: true`）+ 街机键位（`arcade: true`，方向键移动 + `A S D F G H` 技能 + 方向键搓招）**，同时保留 `3D自由视角` 一键预设切换。
4. **严禁高饱和度二次元/卡通滤镜漂移**
   - 保持早期 DNF 手绘水粉/街机暗奇幻质感：低中饱和度泥土苔藓/砂岩石板底色 + 高对比墨线描边（`#ifdef INK`）+ 明亮通透的技能光效/NPK 叠加闪光 + 640×88 暗铁黄铜初代快捷栏（`game/src/gran.css`）。
   - 艾尔文防线偏向林缘暖苔绿雾，赫顿玛尔偏向陈旧砂岩与灰青石板，格兰之森 8 图严格遵循 `game/src/grove-deck.js` 的分区光影表。
5. **严守双轨兼容、存档安全与仓库红线**
   - 严禁修改底层存档兼容标识：`guifeng.wake.02:`、`WINDWARD`、`schema: 2`、`npc.key`、`gates[i]`、`p.clears`、`p.groveLog`。
   - 严禁将 `game/art/`、`game/src/gran-atlas.png`、`.NPK`、`.ogg`、`dist/*.html`、`play.html`、`proof/`、`testing/`、`outputs/` 或 `node_modules/` 提交到 Git 仓库（参见 `SOURCE-BACKUP.md`）。

---

## 三、双轨架构约束说明

| 维度 | 源码基线轨（无 `localLibrary`） | 经典 60 版轨（带 `localLibrary` + `SOURCE_FOLDER`） |
| --- | --- | --- |
| 文案来源 | `game/src/*.js` 原始中文文案 | 构建期由 `game/classic60-canon.mjs` 通过 `client-labels.mjs` 与 `build.mjs` 统一替换 |
| 默认操控与视角 | 3D 自由视角（`side: false`, `arcade: false`, `mouseLook: true`） | 60 版经典手感（`side: true`, `arcade: true`, `mouseLook: false`, `hand: true`） |
| 战斗特性与特效 | 基础 5 职业通用框架 | 启用 `blade` 动作追踪（`edge-motion.js`）、`leaves` NPK 叠加特效（`folio.js`）、剑魂专属五段斩/拔刀斩/银光落刃/里·鬼剑术强化与经典装备品级色 |
| 回归测试 | `wake-restore.mjs`、`gym-logic.mjs` 等全量通过 | `classic60-audit.mjs` + `blade-master-test.mjs` + 本机带资产打包与 Playwright 校验 |

---

## 四、长任务无人值守闭环协议（Continuous Mode Loop）

每次无人值守迭代**必须**按以下顺序闭环，任何一步失败不得跳过或声称完成：

1. **读约束**：确认改动未违反本文件五条红线及 `docs/CLASSIC-60-SPEC.md`、`docs/BLADE-MASTER-SPEC.md`。
2. **最小聚焦改动**：只改动当前迭代目标涉及的模块；新增 DNF 专属运行逻辑必须以 `window.localLibrary?.leaves` 或 `globalThis.localLibrary?.blade` 门控；新增文案替换一律写入 `game/classic60-canon.mjs`（**长串优先于短子串**）。
3. **云端静态与仿真闭环**（在 `game/` 目录执行，无外部资产即可运行）：
   ```bash
   pnpm run lint
   pnpm run test:cloud
   ```
   其中 `test:cloud` 包含全部纯逻辑回归测试 + `classic60-audit.mjs`（零原创文案泄漏、保留标识完整、资产清单无重复、Git 无违规资产）+ `blade-master-test.mjs`（鬼剑士/剑魂核心招式、取消链、银光落刃、五段斩、拔刀斩、幻影剑舞、搓招与 Vault 默认预设校验）。
4. **本机实机资产闭环**（仅在用户本机具备 `game/art` 与 `SOURCE_FOLDER` 时执行）：
   ```bash
   SOURCE_FOLDER="<本机DNF客户端目录>" node build.mjs
   ```
   随后使用 Playwright 脚本（如 `grove-test.mjs`、`local-journey.mjs`、`draw-cost.mjs`）验证画面、帧率、Draw Call、音频触发与存档回环。
5. **汇报必须诚实**：明确区分「云端已实跑通过的项」与「因仓库不含资产而待本机执行的项」。未获用户明确确认前，不向远端 `git push`。

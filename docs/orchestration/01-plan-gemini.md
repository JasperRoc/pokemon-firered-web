# 01 · 技术方案 A（Gemini 独立方案）— 网页端《宝可梦：火红》现代成长版复刻

- **Run ID**: `run_958c119d39a1`
- **规划者**: Antigravity / Gemini（独立方案 A）
- **输入基线**: 严格基于 [`00-requirements.md`](./00-requirements.md)（Greenfield 空目录，无既有代码、无 git、无 CI）
- **方案定位**: 面向「**网页端可玩 + 现代宝可梦等级成长体系**」的工程化技术方案，聚焦本轮可验收的垂直切片交付，并为完整关都与合规内容包预留长期演进架构。

---

## 核心立场速览

| 决策维度 | 方案 A 明确结论 |
| --- | --- |
| **工程形态** | 严格拆分 **原创确定性引擎 + 标准化内容包（ContentPack）**，纯静态前端 Web 应用，零后端依赖。 |
| **本轮范围 (M1)** | **垂直切片（真新镇 → 深灰道馆通关）**：7 张连通地图、25~30 物种、~55 招式、**全量现代成长系统**、完整自动化测试与平衡模拟器。绝不承诺本轮交付完整关都。 |
| **视觉与交互** | **复古像素舞台（240×160 整数缩放 Canvas 2D）+ 现代高分 UI 叠层（React）**，支持键盘 / 触屏点选 / 手柄。 |
| **冲突 (a)：忠实 vs 现代战斗** | **物理/特殊分离默认开启**（支持 Classic 模式切回按属性判定）；**妖精属性默认关闭**（数据驱动属性表预留扩展位）。 |
| **冲突 (b)：防超级再平衡** | **四层防线**：Gen 7+ 2.5 次幂缩放公式 + 移除训练家 1.5× 加成 + **徽章等级软上限分段衰减** + **Monte Carlo 平衡模拟器门禁验证**（拒绝全图动态等级缩放）。 |
| **IP / 素材路线** | 推荐 **选项 1**：仓库内 100% 原创合法演示包（数值/结构 1:1 对齐火红）+ M2 提供浏览器端本地「用户自有 ROM 导入器」（永不入库/不上传）。**需用户拍板**。 |

---

## 1. 用户流程 (User flow)

本节描述玩家从首次打开网页到击败第一个道馆（深灰道馆·小刚）的完整体验闭环。

### 1.1 启动、内容包加载与开局设置

1. **打开网页（首屏 < 1.5s）**：加载静态页面与原创默认内容包（`builtin-demo-pack`），无需注册或下载大体积资源。标题页提供「继续游戏」「新游戏」「内容包管理」「系统设置」。
2. **新游戏规则选择**：玩家点击「新游戏」后，可在简洁卡片中选择成长规则预设（随时可在游戏内设置调整）：
   - **`Modern Balanced`（默认推荐）**：现代全队经验 + 捕捉经验 + 等级差缩放 + 徽章等级软上限 + 物特分离 + 无限 TM + 野外秘传工具。
   - **`Modern Relaxed`（现代爽玩）**：同上，但关闭等级软上限。
   - **`Classic Gen3`（经典原味）**：回退火红原版经验公式、单体参战得经验、捕捉无经验、一次性 TM、无物特分离。
   - **`Custom`（高级自定义）**：逐项开关（后排经验比例、软上限严格度、物特分离等）。
3. **存档体验**：
   - 提供 **3 个手动存档槽 + 1 个自动存档槽（Autosave）**，存储在浏览器 `IndexedDB`。
   - 自动存档触发点：进出宝可梦中心回复、重要剧情完成、道馆战前后、每 3 分钟空闲增量保存。
   - 设置页内置 **「导出存档 JSON / 导入存档」** 一键按钮，防止用户清理浏览器数据导致丢档，并方便跨设备迁移。

### 1.2 主线推进闭环（真新镇 → 深灰道馆）

1. **真新镇与初始伙伴**：
   - 玩家在卧室出生（支持按键引导气泡）→ 下楼触发出发剧情 → 前往草丛被博士拦下 → 研究所三选一初始伙伴（Lv.5，草/火/水）。
   - **劲敌首战**：触发首场教学级对战，胜利后弹出**现代成长结算面板**，直观展示基础经验、等级差缩放倍率、EV 增量与新学招式。
2. **1 号道路与常磐市**：
   - 野生遭遇演示**捕捉给经验**与**全队共享经验**：捉到第一只野生伙伴（如波波/小拉达）时，全队同步跳经验条。
   - 到达常磐市：在宝可梦中心免费回复（触发 Autosave）；商店包裹任务完成后解锁精灵球、伤药、解毒药及**经验糖果 XS**（商店限量/NPC 奖励）。
   - 可选前往 22 号道路入口草丛捕捉格斗系克制手（如猴怪 Lv.3~5），用于验证现代机制下的**低级新队员快速追级**体验。
3. **2 号道路与常磐森林**：
   - 穿越常磐森林，遭遇 3~5 名虫系训练家与野生虫/电系宝可梦。
   - 森林内放置 1 处演示用**可砍伐灌木**（提示需野外秘传工具）及 1 名赠送「特训薄荷 / 经验糖果 XS」的现代养成向导 NPC，让玩家在第一章即可体验薄荷、糖果与免费招式回忆。
   - 在缩放经验 + 徽章软上限（Lv.14）作用下，玩家 3~5 只主力队伍自然收敛到 Lv.11~14，新抓的 Lv.4 队员在 5~6 场战斗内追上梯队。
4. **深灰市与第一道馆（岩石道馆）**：
   - 进入深灰市宝可梦中心，玩家可打开**现代队伍详情面板**：查看精确六维能力值、IV 评级/数值、EV 进度条、性格修正（含薄荷覆盖标识），并可**免费随时回忆已解锁的升级招式**。
   - 挑战道馆：先战道馆训练家（Lv.10 岩石/地面 + Lv.11 地面），再挑战馆主（Lv.12 岩石/地面 + Lv.14 大型岩蛇王牌）。
   - **击败馆主结算**：
     - 授予第一枚徽章；
     - 弹出醒目提示：**「等级软上限提升：Lv.14 → Lv.21」**；
     - 奖励**可无限次使用的 TM39（岩石封锁）**与首把野外秘传工具（树枝剪，不占招式栏）；
     - 写入自动存档并展示「第一章（Vertical Slice）通关摘要」，玩家可继续在已开放区域自由捕捉、测试成长道具与切换 Classic/Modern 规则。

### 1.3 输入方式与系统设置

- **统一抽象为 9 个逻辑动作**（`UP/DOWN/LEFT/RIGHT`, `CONFIRM`, `CANCEL`, `MENU`, `SPEED_TOGGLE`, `RUN_HOLD`）：
  - **桌面键盘**：`WASD` / 方向键移动，`Z / J / Enter` 确认，`X / K / Esc` 取消/跑步，`Tab / M` 菜单，`Space` 对话/动画快进，支持设置页自定义键位。
  - **移动端 / 触屏**：竖屏下方提供防误触虚拟 D-Pad + `A / B` 键，横屏左右半透明叠层；**所有菜单、战斗选招、背包、队伍详情均支持直接手指点选**，避免在触屏上用方向键低效翻菜单。
  - **游戏手柄**：原生 Gamepad API 轮询，默认适配标准 XInput/Switch 键位。
- **系统设置**：战斗动画倍速（`1× / 2× / 4×` / 跳过演出）、文字速度、自动跑步开关、画面缩放模式（整数像素 / 铺满）、BGM/SFX 独立音量与静音、规则预设切换、存档导入导出。

---

## 2. 忠实度与范围决策

### 2.1 视觉与交互忠实度决策

- **明确结论：采用「240×160 GBA 像素舞台 + 现代高分 DOM UI 叠层」混合方案（Hybrid Retro-Modern）**。
- **理由**：
  - 大地图与战斗舞台坚持 240×160 逻辑分辨率（16×16 像素瓦片、4 方向格子移动、整数倍 `pixelated` 缩放），保留《火红》经典 GBA 美术节奏与轻量渲染优势；
  - 现代成长机制包含大量结构化信息（经验缩放分解、软上限状态、六维 IV/EV 数值、薄荷/糖果/招式回忆操作），强行塞入 GBA 原生 8px 像素弹窗不仅开发成本高，且在桌面高分屏与手机触屏上可读性差。使用 React 高分叠层处理系统 UI、HUD 和触屏交互，是网页端体验最优解。

### 2.2 正面回应硬冲突 (a)：「忠实 Gen3」vs「现代战斗规则」

| 争议机制 | 方案 A 明确决策 | 理由与实现成本 |
| --- | --- | --- |
| **物理 / 特殊分离（Gen4）** | **Modern 模式默认开启**；Classic 模式自动回退为 Gen3 按属性判定。 | Gen3 按属性分物/特导致大量经典宝可梦（如暴鲤龙、耿鬼、小拳石系）配招畸形，且违背现代玩家直觉。在伤害公式中用 `ruleset.physicalSpecialSplit` 分支读取 `move.category` 或 `GEN3_TYPE_CATEGORY[move.type]` 仅需 < 30 行代码，双模式兼容成本极低。 |
| **妖精属性与新相克表（Gen6）** | **默认关闭（沿用 17 属性表）**；在数据驱动的 `TypeChart` 中保留一键扩展位。 | 妖精属性与用户核心诉求「等级成长机制」无关，且在火红 151 生态中仅影响极少物种（皮皮/胖丁/魔墙人偶），默认改动会破坏老玩家关都属性记忆。保留配置化 `TypeChart` 即可兼顾未来扩展。 |
| **特性系统（Gen3 原生）** | **保留**，M1 实现切片内涉及的 ~15 个核心特性（茂盛/猛火/激流、坚硬脑袋、结实、静电、鳞粉、威吓、锐利目光等），其余随里程碑补齐。 | 特性是 Gen3 起战斗身份的核心，按需渐进实现可控制复杂度。 |
| **野生/训练家 AI** | 忠实 Gen3 分级 AI 思路（野生随机，普通训练家优先克制，馆主具备基础评分与伤药逻辑），不强行做竞技级读换 AI。 | 保证单机主线体验贴近火红原作手感。 |

### 2.3 本轮可验收交付范围（M1）与长尾里程碑切分

完整复刻关都（8 道馆 + 四天王 + 151 物种 + 七之岛 + 全部 354 招式与 77 特性）属于数百人日工作量，**本轮绝不承诺一次做完**。本轮交付定义为 **M1 完整垂直切片（架构与成长机制全量落地，内容覆盖第一章）**：

| 里程碑 | 范围界线 | 核心可验收产物 |
| --- | --- | --- |
| **M1（本轮交付）** | **第一章：真新镇 → 深灰道馆通关** | 7 张连通地图、25~30 物种完整数值与原创像素表现、~55 核心招式、~15 特性、**100% 完整的现代等级成长系统**（含 Classic/Modern 切换）、Canvas 渲染 + React UI、IndexedDB 存档与迁移、平衡模拟器、完整单元/金标准/集成/E2E 测试。 |
| **M2（中期扩充 I）** | **道馆 2~4（华蓝→枯叶→玉虹）+ BYO-ROM 导入器 Alpha** | 扩展至 ~75 物种、月见山/圣安奴号/岩山隧道脚本、冲浪/闪光/居合斩野外工具全实现、浏览器本地合规 ROM 解包器（若用户批准选项 1）。 |
| **M3（中期扩充 II）** | **道馆 5~8（浅红→金黄→红莲→常磐）** | 151 物种数据与核心招式/特性基本全覆盖、火箭队剧情线、野生原野区、全关都 8 徽章平衡模拟标定。 |
| **M4（主线通关）** | **冠军之路 + 四天王 + 冠军** | 完整主线通关、殿堂记录、高阶训练家 AI、全流程端到端回归测试。 |
| **M5（长尾与增强）** | **七之岛 Post-game & 体验增强** | 七之岛探索、对战设施刷王冠/薄荷循环、PWA 离线安装、可选双打模式与妖精属性包。 |

---

## 3. IP / 素材策略

### 3.1 工程边界：严格双层解耦

严格遵守 `00-requirements.md` §3 版权红线，仓库与交付产物执行 **Engine / ContentPack 硬隔离**：
- **入库部分（100% 原创/合法）**：游戏引擎、战斗与成长数学公式、数据 Schema、脚本解释器、**Clean-room 原创像素美术与 Chiptune 合成音频**、原创剧情对白与结构化地图定义。
- **永不入库/永不分发**：任天堂/Game Freak 的 ROM 镜像、提取的官方精灵图/Tileset/音频、官方对白剧本、宝可梦受版权保护的名称/Logo。

### 3.2 内容包机制与运行路径

1. **统一协议**：运行时所有地图、物种、精灵图、音效、脚本均通过 `IContentRepository` 从标准 `ContentPack` 读取。
2. **出厂默认包（`builtin-demo-pack`）**：仓库自带一套完全原创命名、原创像素画风、原创剧情文本的合法演示包（例如「赤炎纪行」主题，角色与生物原创命名），但**其底层地图拓扑、等级曲线、种族值分布、训练家编队与火红第一章保持 1:1 数值结构同构**，确保无 ROM 时即可开箱畅玩与跑通全部 CI 自动化测试。
3. **可选本地导入（BYO-ROM Importer，ScummVM / OpenRCT2 模式）**：若用户希望体验原版视觉与文本，可在浏览器端本地拖入自己合法拥有的 GBA FireRed（US v1.0/v1.1）ROM，前端 WebWorker 通过 SHA-256 校验与公开偏移表在**本机浏览器内即时解包并存入本地 IndexedDB**，零上传、零入库、不分发任何版权文件。

### 3.3 需要用户拍板的 IP 路线（Decision Gate #1）

| 选项 | 具体做法 | 优点 | 代价 / 风险 |
| --- | --- | --- | --- |
| **选项 1（方案 A 推荐）** | **M1 交付原创演示包 + ContentPack 协议；M2 交付浏览器本地 BYO-ROM 导入器** | 仓库 100% 合法可部署；M1 不被 GBA 二进制逆向（LZ77/4bpp/脚本反编译）阻塞，聚焦把引擎与现代成长做到极致；M2 满足怀旧视觉需求。 | M1 验收时看到的是原创像素形象与文本，而非任天堂原版皮卡丘/小刚素材。 |
| **选项 2** | **M1 同步交付原创占位包 + 本地 BYO-ROM 导入器** | 第一版即可用自有 ROM 看到火红原版精灵与地图。 | M1 工作量显著膨胀（需新增 GBA 解码管线，且无 ROM 的 CI 环境无法端到端覆盖 ROM 导入路径），极大拉高延期风险。 |
| **选项 3** | **纯原创致敬路线（不做 ROM 导入器，永久原创世界观 + 1:1 火红玩法与现代成长）** | 彻底零 IP 灰色地带、美术分辨率与动画不受 GBA 限制、可直接公网分享。 | 偏离用户「复刻《宝可梦：火红》」的视觉预期。 |

> **决策标记 [需用户拍板]**：请在选项 1 / 2 / 3 中明确拍板。未获批准前，本方案按 **选项 1** 规划后续架构与里程碑。

---

## 4. 架构

### 4.1 技术栈选型及理由

| 层次 | 选型 | 选型理由 |
| --- | --- | --- |
| **语言** | **TypeScript 5.x (`strict: true`)** | 内核、模拟器、前端、内容校验统一语言，消除跨语言序列化漂移；联合类型天然适配战斗事件与指令流。 |
| **仓库组织** | **pnpm workspaces** | 轻量 Monorepo，清晰隔离无 DOM 内核包与浏览器壳，天然适配主控与 Codex 在不同 worktree 并行开发。 |
| **前端框架** | **Vite 6 + React 19 + Tailwind CSS v4 + Zustand** | 纯静态构建（可托管任意 CDN/本地静态服务）；React 负责复杂现代成长面板与触屏交互；Zustand 以低频状态切片桥接内核，避免污染 60Hz 游戏主循环。 |
| **舞台渲染** | **原生 HTML5 Canvas 2D**（不引入 PixiJS/Three.js） | 逻辑画幅仅 240×160，每帧绘制对象 < 300。Canvas 2D 零额外包体、无 WebGL Context Lost 隐患、`imageSmoothingEnabled = false` 像素对齐精准，且在 Headless Playwright 中渲染完全确定性。 |
| **音频** | **Web Audio API** | 轻量 4 声道 Chiptune 合成器驱动原创占位音效/BGM，同时支持解码外部 ContentPack 的 OGG/MP3。 |
| **数据校验** | **Zod** | 同一套 Schema 同时承担静态类型推导与运行时校验（内容包加载、存档导入、规则配置）。 |
| **持久化** | **IndexedDB (`idb`) + `localStorage`** | IndexedDB 存多槽存档与较大体积的 ContentPack；`localStorage` 仅存轻量偏好设置（音量/键位/缩放）。 |
| **测试体系** | **Vitest + Playwright** | Vitest 执行毫秒级单元/金标准公式/平衡模拟；Playwright 验证真实桌面与移动端浏览器闭环及帧率性能。 |

### 4.2 Monorepo 模块划分（严格单向依赖）

```text
packages/
├── content-schema/   # [契约层] 纯 TS 类型 + Zod Schema（Species/Move/Map/Script/Save/Ruleset/Events）
├── core/             # [纯内核] 零 DOM/Browser 依赖，可在 Node 与浏览器 100% 确定性运行
│   ├── rng/          #   可序列化 PRNG (Xoshiro128**)
│   ├── growth/       #   现代成长与再平衡引擎（公式/曲线/EV/IV/薄荷/王冠/糖果/软上限）
│   ├── battle/       #   回合制战斗状态机 + 伤害/捕捉/特性/AI + 事件流输出
│   ├── world/        #   网格地图碰撞/传送/草丛遇怪/NPC视线触发
│   ├── script/       #   声明式剧情脚本解释器（可中断/可序列化 PC）
│   └── save/         #   存档序列化、CRC32 校验与版本迁移链
├── sim/              # [模拟器] 无头 Monte Carlo 玩家推进与道馆平衡验证 CLI
├── content-demo/     # [内容包] 原创合法第一章内容包（Tiled 地图/JSON 数据/原创像素图/构建校验脚本）
└── web/              # [表现层] Canvas 2D 渲染器 + 动画演出队列 + React UI 叠层 + 输入/音频/IndexedDB
```

依赖方向严格为：`web` → `core` → `content-schema`；`sim` → `core` + `content-demo` → `content-schema`。`core` 严禁引入任何 `window` / `document` / `Math.random()` / `Date.now()`。

### 4.3 确定性与可测试性（Logic-Presentation Separation）

- **纯事件驱动核心**：所有核心演进遵循 `(state, input, rng) => { nextState, events: GameEvent[] }`。
- **动画只是事件的异步播放器**：例如一次攻击回合，战斗引擎同步算出完整 `BattleEvent[]`（`MoveUsed` → `DamageApplied` → `Fainted` → `ExpAwarded` → `LevelUp` → `MoveLearned`），前端 `PresentationQueue` 按 `1×/2×/4×` 速度逐条播放血条、经验条动画。
- **工程收益**：
  1. 相同初始状态 + 相同 PRNG 种子 + 相同输入序列 = **比特级完全一致的结果**；
  2. `packages/sim` 可脱离浏览器以 **> 2,000 场/秒** 的速度批量跑平衡仿真；
  3. 切换动画倍速或跳过动画绝不引入逻辑时序 Bug。

### 4.4 渲染、脚本、存档与内容管线

- **渲染**：固定 60Hz 逻辑步长（`fixedDt = 16.6667ms`）+ 帧时间累积器（上限 clamp 100ms），彻底免疫 120Hz/144Hz 屏幕变速问题。绘制到 240×160 离屏缓冲后，按视口计算最大整数倍缩放至主 Canvas。图层顺序：`Ground → Decal → Y-Sorted Entities → Overhead → ScreenFade`。
- **声明式脚本系统**：杜绝 `eval` 和手写回调嵌套。所有 NPC 对话、领御三家、道馆开战、徽章解锁均用结构化 JSON 指令集（`dialogue`, `choice`, `ifFlag`, `setFlag`, `givePokemon`, `giveItem`, `startBattle`, `healParty`, `warp`, `moveEntity`, `unlockCap`）表达。解释器维护显式栈与指令指针 `pc`，可在等待对话确认或战斗返回时干净挂起。
- **存档与版本迁移**：
  - 每个存档携带 `schemaVersion: number`、`checksum`（SHA-256/CRC32）、`ruleset` 与 `rngState`。
  - 读档时按 `migrations[v]` 串行升级到 `CURRENT_SAVE_VERSION`；执行迁移前自动在 IndexedDB 写入 `backup_slot_{id}_v{old}` 快照。
  - 若主槽校验失败，自动提示并一键回退到最近一次校验通过的 Autosave。
- **内容管线**：开发者编辑 Tiled `.tmj` 地图、JSON 数据表与 PNG 散图 → 运行 `pnpm content:build` 执行 Zod Schema 校验 + 跨表引用完整性图检查（如校验每个草丛遭遇表的 `speciesId`、每个传送门目标坐标、每个脚本的 `trainerId` 是否存在）→ 输出打包后的 `manifest.json` + 图集。未来 M2 的本地 ROM 导入器产出**完全相同的中间格式**，运行时零差异消费。

---

## 5. 接口契约形状 (Interfaces)

以下 TypeScript 接口定义 `packages/content-schema` 的核心边界（方案阶段给出精确形状，Step 1 冻结为正式代码）。

### 5.1 核心实体与规则配置

```ts
export type StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';
export type StatBlock = Record<StatKey, number>;
export type GrowthRate = 'erratic' | 'fast' | 'medium_fast' | 'medium_slow' | 'slow' | 'fluctuating';
export type MoveCategory = 'physical' | 'special' | 'status';

export interface PokemonInstance {
  uid: string;
  speciesId: string;
  nickname?: string;
  level: number;
  exp: number;
  currentHp: number;
  status: 'none' | 'psn' | 'tox' | 'brn' | 'par' | 'slp' | 'frz';
  nature: NatureId;
  mintNature?: NatureId;                  // Gen8 薄荷：仅改能力修正，不改原性格
  ivs: StatBlock;                         // 0..31 原始个体值
  hyperTrained: Record<StatKey, boolean>; // Gen7/9 极限特训标记（生效时视作 31）
  evs: StatBlock;                         // 单项 0..252 (Classic 255)，总和 <= 510
  abilitySlot: 0 | 1 | 'hidden';
  moves: Array<{ moveId: string; pp: number; maxPp: number }>;
  relearnableMoveIds: string[];           // 支持 Gen9 免费招式回忆
  heldItemId?: string;
  friendship: number;                     // 0..255
  isOriginalTrainer: boolean;
  caughtBallId: string;
}

export interface GrowthRulesetConfig {
  presetId: 'modern_balanced' | 'modern_relaxed' | 'classic_gen3' | 'custom';
  expFormula: 'gen7_scaled' | 'gen3_flat';
  partyExpShare: boolean;                 // Modern: true, Classic: false
  benchExpRatio: number;                  // 默认 0.5 (未参战队员获得比例)
  benchEvShare: boolean;                  // 默认 true (Gen6+ 全队共享 EV)
  trainerExpMultiplier: number;           // Modern: 1.0 (Gen7+), Classic: 1.5
  captureGrantsExp: boolean;              // Modern: true, Classic: false
  captureExpMultiplier: number;           // 默认 1.0
  softCapMode: 'soft' | 'hard' | 'off';   // Modern Balanced: 'soft'
  badgeLevelCaps: number[];               // [14, 21, 24, 29, 43, 47, 50, 63, 100]
  maxEvPerStat: 252 | 255;                // Modern: 252, Classic: 255
  vitaminEvCap: 100 | 252;                // Modern: 252, Classic: 100
  reusableTms: boolean;                   // Modern: true, Classic: false
  freeMoveRelearner: boolean;             // Modern: true, Classic: false
  fieldToolsReplaceHm: boolean;           // Modern: true, Classic: false
  enableMint: boolean;
  enableHyperTraining: boolean;
  hyperTrainingMinLevel: number;          // 默认 50 (Gen9)
  physicalSpecialSplit: boolean;          // Modern: true, Classic: false
  enableFairyType: boolean;               // 默认 false (数据表预留)
}
```

### 5.2 成长系统契约 (`IGrowthService`)

```ts
export interface ExpContext {
  isTrainerBattle: boolean;
  isCapture: boolean;
  participantUids: ReadonlySet<string>;
  badgeCount: number;
}

export interface MemberExpBreakdown {
  uid: string;
  rawExp: number;
  levelScaleFactor: number;
  softCapFactor: number;
  finalExp: number;
  evDelta: Partial<StatBlock>;
  previousLevel: number;
  newLevel: number;
  learnedMoveIds: string[];
  pendingEvolutionSpeciesId?: string;
}

export interface IGrowthService {
  calculateStats(mon: PokemonInstance, species: SpeciesDef, ruleset: GrowthRulesetConfig): StatBlock;
  getEffectiveLevelCap(badgeCount: number, ruleset: GrowthRulesetConfig): number | null;
  distributeVictoryExp(
    party: readonly PokemonInstance[],
    defeated: { species: SpeciesDef; level: number },
    ctx: ExpContext,
    ruleset: GrowthRulesetConfig,
  ): { nextParty: PokemonInstance[]; breakdowns: MemberExpBreakdown[] };
  applyGrowthItem(
    mon: PokemonInstance,
    item: GrowthItemDef,
    species: SpeciesDef,
    badgeCount: number,
    ruleset: GrowthRulesetConfig,
  ): { nextMon: PokemonInstance; applied: boolean; reason?: string };
}
```

### 5.3 战斗引擎契约 (`IBattleEngine`)

```ts
export type TurnAction =
  | { type: 'move'; actorSide: 'player' | 'enemy'; moveIndex: number }
  | { type: 'switch'; actorSide: 'player' | 'enemy'; partyIndex: number }
  | { type: 'item'; actorSide: 'player' | 'enemy'; itemId: string; targetPartyIndex?: number }
  | { type: 'run'; actorSide: 'player' };

export type BattleEvent =
  | { type: 'turn_start'; turn: number }
  | { type: 'move_used'; side: 'player' | 'enemy'; moveId: string }
  | { type: 'damage'; targetSide: 'player' | 'enemy'; amount: number; effectiveness: number; crit: boolean }
  | { type: 'status_applied'; targetSide: 'player' | 'enemy'; status: PokemonInstance['status'] }
  | { type: 'capture_attempt'; ballId: string; shakes: 0 | 1 | 2 | 3; caught: boolean }
  | { type: 'fainted'; side: 'player' | 'enemy'; monUid: string }
  | { type: 'exp_distributed'; breakdowns: MemberExpBreakdown[] }
  | { type: 'battle_ended'; outcome: 'win' | 'lose' | 'caught' | 'escaped' };

export interface IBattleEngine {
  initBattle(config: BattleInitConfig): BattleState;
  stepTurn(
    state: BattleState,
    playerAction: TurnAction,
    deps: { content: IContentRepository; growth: IGrowthService; ruleset: GrowthRulesetConfig },
  ): { nextState: BattleState; events: BattleEvent[] };
}
```

### 5.4 存档与内容包契约 (`SaveGameV1` & `ContentPackManifest`)

```ts
export interface SaveGameV1 {
  schemaVersion: 1;
  savedAtIso: string;
  playTimeMs: number;
  contentPackId: string;
  ruleset: GrowthRulesetConfig;
  rulesetHistory: Array<{ changedAtPlayTimeMs: number; presetId: GrowthRulesetConfig['presetId'] }>;
  rngState: [number, number, number, number];
  world: { mapId: string; x: number; y: number; facing: 'up' | 'down' | 'left' | 'right'; flags: Record<string, boolean | number> };
  player: { name: string; money: number; badges: string[]; fieldTools: string[] };
  party: PokemonInstance[];
  pcBoxes: Array<Array<PokemonInstance | null>>;
  bag: Record<string, number>;
  checksum: string;
}

export interface ContentPackManifest {
  id: string;
  name: string;
  version: string;
  formatVersion: 1;
  sourceType: 'original' | 'user-imported';
  licenseNotice: string;
  entryMapId: string;
  files: {
    species: string;
    moves: string;
    abilities: string;
    items: string;
    typeChart: string;
    trainers: string;
    encounters: string;
    scripts: string;
    mapsIndex: string;
    assetsManifest: string;
  };
  sha256: string;
}
```

---

## 6. 等级成长现代化设计（核心章节）

本节是项目的核心差异化设计：既要完整引入 Gen 5~9 经过验证的现代成长体验，又要正面化解全队经验与捕捉经验在关都原版曲线中引发的**严重超级失衡**问题。

### 6.1 现代成长机制选型总览

| 机制 | 来源世代 | 方案 A 决策 | 说明 |
| --- | --- | --- | --- |
| **等级差缩放经验公式** | Gen 5/7/8/9 | **默认开启** | 核心自平衡机制：低级追级快、超级衰减快。 |
| **常驻全队经验共享** | Gen 6/8 | **默认开启（后排 50%）** | 消灭反复切换练级；可在自定义模式调整比例或关闭。 |
| **捕捉获得经验** | Gen 6+ | **默认开启（100% 基准）** | 鼓励收集图鉴而不拖慢队伍成长。 |
| **移除训练家 1.5× 经验加成** | Gen 7+ | **Modern 默认 $a=1.0$** | 吸收全队经验通胀的第一道自然阀门（Classic 保留 $1.5$）。 |
| **徽章等级软上限** | 现代平衡范式 | **默认开启（软衰减）** | 吸收全队经验通胀的核心防线，详见 6.3 节。 |
| **经验糖果 XS/S/M/L/XL** | Gen 8+ | **完整实现** | 精确面额 `100 / 800 / 3,000 / 10,000 / 30,000`，受软上限约束。 |
| **EV 精简与去限制** | Gen 6/8 | **完整实现** | 单项上限 `252`（总 `510`）；营养剂取消 100 上限可直拉 `252`；加减 EV 道具 + UI 精确可视化。 |
| **IV 可视化与极限特训** | Gen 7/9 | **完整实现** | 银色王冠（Lv.50 起）将单项有效 IV 视作 31，无损保留原始 IV。 |
| **性格薄荷 (Mint)** | Gen 8+ | **完整实现** | 修改实际能力修正倍率（`1.1 / 0.9`），保留原始性格文本。 |
| **TM 无限次 + 免费招式回忆** | Gen 5 / Gen 9 | **默认开启** | 降低配招试错成本，队伍界面直接回忆已解锁招式。 |
| **野外工具替代 HM** | Gen 7/8 | **默认开启** | 拿到徽章后获得树枝剪/冲浪板等关键道具，不占 4 招式栏；冲浪等保留为普通可重复 TM。 |
| **特性胶囊 / 亲密度经验** | Gen 6+ | **完整实现** | 特性胶囊切换第一/二特性；高亲密度（`>=220`）+20% 经验加成。 |

### 6.2 精确数学公式与取整规范

#### (1) 现代等级差缩放经验公式（`expFormula = 'gen7_scaled'`）

当击败或捕获等级为 $L$、基础经验值为 $b$（采用 Gen 5+ 标准化基础经验表）的对手时，队伍中每只未濒死的宝可梦（当前等级 $L_p$）独立计算其经验增量 $\Delta\text{EXP}$。按 Gen 7/8 规范，同次批结算时锁定进入结算前的 $L_p$。

1. **基础段（整数向下取整）**：
   $$B_{\text{base}} = \left\lfloor \frac{a \times b \times L}{5} \right\rfloor$$
   其中 Modern 默认 $a = 1.0$（野生与训练家一致）。

2. **参战分配段**：
   $$B_{\text{share}} = \begin{cases} B_{\text{base}} & \text{若该队员参战 } (s=1) \\ \left\lfloor B_{\text{base}} \times r_{\text{bench}} \right\rfloor & \text{若未参战且开启全队共享（默认 } r_{\text{bench}} = 0.5\text{）} \\ 0 & \text{若濒死或关闭全队共享} \end{cases}$$

3. **等级差缩放因子（2.5 次幂）**：
   $$S(L, L_p) = \left( \frac{2L + 10}{L + L_p + 10} \right)^{2.5}$$
   *数值直觉*：当 $L=10$ 时，若 $L_p=5$（欠级 5 级）则 $S = (30/25)^{2.5} \approx 1.577\times$；若 $L_p=10$（同级）则 $S = 1.000\times$；若 $L_p=15$（超级 5 级）则 $S = (30/35)^{2.5} \approx 0.680\times$。

4. **外围修正倍率**（逐项相乘，取常规就近整数/向下取整策略，内核统一以明确顺序执行以保障零漂移）：
   - $e_{\text{egg}} = 1.5$（持有幸运蛋，否则 $1.0$）
   - $t_{\text{trade}} = 1.5$（非初训家，否则 $1.0$）
   - $f_{\text{friend}} = 1.2$（`friendship >= 220`，否则 $1.0$）
   - $v_{\text{evo}} = 1.2$（达到进化等级但尚未进化，否则 $1.0$）
   - $c_{\text{cap}} = 1.0$（捕捉经验可调系数 `captureExpMultiplier`）
   - $C(L_p, L_{\text{cap}})$：**徽章等级软上限衰减因子**（见 6.3 节）

5. **最终公式**：
   $$\Delta\text{EXP}_{\text{modern}} = \max\left(1,\; \left\lfloor \left(\left\lfloor B_{\text{share}} \times S(L, L_p) \right\rfloor + 1\right) \times e_{\text{egg}} \times t_{\text{trade}} \times f_{\text{friend}} \times v_{\text{evo}} \times c_{\text{cap}} \times C(L_p, L_{\text{cap}}) \right\rfloor \right)$$

6. **Classic Gen3 对照公式（`expFormula = 'gen3_flat'`）**：
   $$\Delta\text{EXP}_{\text{classic}} = \max\left(1,\; \left\lfloor \left\lfloor \frac{a \times b \times L}{7 \times s_{\text{participants}}} \right\rfloor \times e_{\text{egg}} \times t_{\text{trade}} \right\rfloor \right)$$
   其中训练家 $a = 1.5$、野生 $a = 1.0$，$s_{\text{participants}}$ 为参战分摊人数；仅参战且未濒死者获得。

#### (2) 六大物种升级经验曲线（Total EXP at Level $n \in [1, 100]$，$n=1$ 强制为 $0$）

- **Fast**：$\lfloor 4n^3 / 5 \rfloor$
- **Medium Fast**：$n^3$
- **Medium Slow**（御三家使用）：$\max(0, \lfloor \frac{6}{5}n^3 - 15n^2 + 100n - 140 \rfloor)$
- **Slow**：$\lfloor 5n^3 / 4 \rfloor$
- **Erratic**：分段公式（$n<50: \lfloor n^3(100-n)/50 \rfloor$；$50 \le n < 68: \lfloor n^3(150-n)/100 \rfloor$；$68 \le n < 98: \lfloor n^3 \lfloor (1911-10n)/3 \rfloor / 500 \rfloor$；$n \ge 98: \lfloor n^3(160-n)/100 \rfloor$）
- **Fluctuating**：分段公式（$n<15: \lfloor n^3(\lfloor (n+1)/3 \rfloor + 24)/50 \rfloor$；$15 \le n < 36: \lfloor n^3(n+14)/50 \rfloor$；$n \ge 36: \lfloor n^3(\lfloor n/2 \rfloor + 32)/50 \rfloor$）

#### (3) 能力值、EV、IV 与性格公式

记有效个体值 $\text{IV}_{\text{eff}} = (\text{ruleset.enableHyperTraining} \land \text{mon.hyperTrained}[k]) ? 31 : \text{mon.ivs}[k]$；有效性格 $\text{Nat}_{\text{eff}} = (\text{ruleset.enableMint} \land \text{mon.mintNature}) ? \text{mon.mintNature} : \text{mon.nature}$。

$$\text{HP} = \left\lfloor \frac{(2 \times \text{Base}_{\text{hp}} + \text{IV}_{\text{eff}} + \lfloor \text{EV}_{\text{hp}}/4 \rfloor) \times L}{100} \right\rfloor + L + 10 \quad (\text{脱壳忍者恒为 } 1)$$

$$\text{Stat}_k = \left\lfloor \frac{\left( \left\lfloor \frac{(2 \times \text{Base}_k + \text{IV}_{\text{eff}} + \lfloor \text{EV}_k/4 \rfloor) \times L}{100} \right\rfloor + 5 \right) \times N_{\text{int}}(\text{Nat}_{\text{eff}}, k)}{100} \right\rfloor$$

其中 $N_{\text{int}} \in \{90, 100, 110\}$，采用纯整数乘除避免 JS 浮点数精度误差（例如 `floor(val * 1.1)` 在特定整数上的二进制误差）。EV 更新严格满足：$\text{EV}_k \in [0, \text{ruleset.maxEvPerStat}]$（Modern 为 `252`）且 $\sum_k \text{EV}_k \le 510$。

---

### 6.3 正面解决硬冲突 (b)：「全队经验 + 捕捉经验导致严重超级」的再平衡设计

#### 为什么单靠缩放公式不够？

以火红第一章为例：从真新镇到深灰道馆，玩家途经劲敌（Lv.5）、常磐森林 3~5 名捕虫少年（约 10 只 Lv.6~9 虫系）、道馆小兵（Lv.10/11）以及沿途 8~15 次野生遭遇/捕捉。
- 在 **Gen3 原版**下，经验在参战者之间分摊，玩家主力到小刚前约 Lv.12~14，副队 Lv.7~9。
- 若直接套用 **Gen8 全队经验（100% + 50%×5）+ 捕捉经验**，全队总产出经验膨胀至原版的 **2.5×~3.5×**。虽然 2.5 次幂缩放会在超级后压低单场经验，但面对大量 Lv.7~10 敌人时，主力在 Lv.14 仍能拿到 60%~75% 的正常经验，极易冲到 Lv.16~18，导致 Lv.12 小拳石与 Lv.14 大岩蛇彻底失去策略压力。

#### 方案 A 的四层组合再平衡策略

1. **第一层（去除冗余通胀）**：Modern 模式采用 Gen 7+ 标准，**取消训练家 1.5× 经验加成**（$a = 1.0$），直接削减三分之一的必经主线经验溢出。
2. **第二层（核心防线）：徽章锚定的等级软上限（Badge Soft Level Cap）**：
   - 将每个阶段的软上限 $L_{\text{cap}}(B)$ 精确锚定火红原版下一位道馆馆主/冠军的王牌等级：
     | 当前徽章数 $B$ | 下一挑战目标 | 软上限 $L_{\text{cap}}(B)$ |
     | --- | --- | --- |
     | 0 | 小刚（大岩蛇 Lv.14） | **14** |
     | 1 | 小霞（宝石海星 Lv.21） | **21** |
     | 2 | 马志士（雷丘 Lv.24） | **24** |
     | 3 | 莉佳（霸王花 Lv.29） | **29** |
     | 4 | 阿桔 / 娜姿（Lv.43） | **43** |
     | 5 | 夏伯（风速狗 Lv.47） | **47** |
     | 6~7 | 坂木（钻角犀兽 Lv.50） | **50** |
     | 8 | 联盟冠军（Lv.63） | **63** |
     | 殿堂后 | 自由探索 | **100（无限制）** |
   - **分段平滑衰减函数 $C(L_p, L_{\text{cap}})$**（当 `softCapMode === 'soft'`）：
     $$C(L_p, L_{\text{cap}}) = \begin{cases} 1.00 & L_p < L_{\text{cap}} \\ 0.25 & L_p = L_{\text{cap}} \\ 0.10 \times 0.5^{(L_p - L_{\text{cap}} - 1)} & L_p > L_{\text{cap}} \end{cases}$$
     - 若 `softCapMode === 'hard'`（硬核模式）：$L_p \ge L_{\text{cap}}$ 时 $C = 0$（经验固定给 1 且锁在当前级最后 1 点经验不升级）。
     - 若 `softCapMode === 'off'`（爽玩模式）：$C \equiv 1.0$。
   - **设计优势**：
     - 达到 Lv.14 的主力自动降速至 25%（超过 1 级仅 10%），**而队里 Lv.8~11 的后备队员仍吃满 $C=1.0$ + 缩放追赶倍率**，自然把整支队伍的等级拉齐到 `[11, 14]` 的健康黄金区间！
     - 相比一刀切锁死 0 经验的「硬上限」，软上限既阻止了无意推图超级，又保留了休闲玩家卡关时靠努力多刷 1 级破局的退路。
   - **糖果防绕过规则**：使用经验糖果时按逐级分段扣减，进入 $L_p \ge L_{\text{cap}}$ 区间后的溢余经验同样乘以 $C(L_p, L_{\text{cap}})$，并在使用确认弹窗中用橙色提示「已达当前徽章软上限（Lv.14），超额经验将衰减」，防止误浪费。
3. **第三层（拒绝全图动态等级缩放）**：**明确不采用「野生/道馆随玩家等级动态浮动」**。火红的魅力在于记忆点（小刚 Lv.14、小霞 Lv.21）以及变强后回头探索的成长反馈；用软上限收敛玩家，远比拉高敌人更尊重原作。
4. **第四层（用模拟验证，不凭感觉调参）**：
   - 在 `packages/sim` 实现无头流程模拟器，建模第一章全部节点（劲敌、1号路、常磐森林、2号路、22号路、深灰道馆），运行 **5 类典型玩家画像 × 3 御三家 × 1000 次 Monte Carlo 模拟**：
     1. `Speedrunner`（只打必经训练家 + 避野，2 只主力）
     2. `Casual-Explorer`（打 75% 训练家 + 抓 5 只 + 12 场野生，4 只轮换）
     3. `Completionist-Grinder`（全清训练家 + 抓 10 只 + 25 场野生，6 只满编）
     4. `Solo-Starter`（全程只练 1 只御三家，打 80% 训练家 + 10 场野生）
     5. `Late-Catch-Swap`（森林前新抓 Lv.4 猴怪/皮卡丘入队，验证现代追级效果）
   - 依据模拟结果校准 `benchExpRatio`（基准 `0.50`，可在 `[0.35, 0.50]` 微调）与 `captureExpMultiplier`（基准 `1.00`，可在 `[0.75, 1.00]` 微调），直到全部通过第 10 节定义的硬性定量指标。

### 6.4 配置化与 Classic / Modern 运行时切换

- 所有成长参数均收敛于 `GrowthRulesetConfig`（数据驱动，无硬编码魔数）。
- **允许游戏过程中随时切换 Classic / Modern 预设**，遵循**无损、不回溯**原则：
  - 切换后立即作用于后续战斗、经验结算、商店/道具判定与能力值实时重算；
  - 已获得的经验/等级不倒扣；
  - 若从 Modern 切回 Classic，原已生效的 `mintNature` 和 `hyperTrained` 仅在 `calculateStats` 中按 `ruleset.enableMint / enableHyperTraining` 暂停生效，**底层字段无损保留**，切回 Modern 后自动恢复；
  - 存档在 `rulesetHistory` 中记录切换日志，便于玩家或测试区分纯 Classic 与混合通关心路。

---

## 7. 实现步骤与双 Worktree 分工建议

> 前提：项目经用户批准后，首先完成 `git init` 与基础骨架搭建，再采用 **契约先行（Contract-First）+ 双 Worktree 并行开发** 模式。

### 7.1 分工边界（主控 Claude vs Codex Worker）

| 角色与 Worktree | 负责目录 | 核心职责 | 不碰什么 |
| --- | --- | --- | --- |
| **主控 Claude**（主分支 + `wt-frontend`） | `packages/content-schema`（主导冻结）、`packages/content-demo`、`packages/web`、`tests/e2e/` | 1. 仓库初始化与 Schema 契约冻结<br>2. 原创演示内容包（7 地图、物种/招式/脚本/原创像素素材）<br>3. Canvas 2D 渲染器、动画演出队列、React 现代 UI、输入/音频/IndexedDB<br>4. 合并 Codex 分支、全链路集成与 Playwright E2E 验收 | 不重写核心战斗/成长数学公式 |
| **Codex Worker**（独立 `wt-core`） | `packages/core`、`packages/sim` | 1. 确定性 PRNG 与纯函数成长引擎（Modern/Classic 全公式 + 软上限 + EV/IV/薄荷/王冠/糖果）<br>2. 回合制战斗状态机（物特分离切换、~55 招式与 ~15 特性管线、捕捉、AI）<br>3. 大地图状态机、声明式脚本解释器、存档序列化与迁移链<br>4. 金标准公式测试套件 + Monte Carlo 平衡模拟器 | 不写 React/DOM/Canvas 代码，不碰 `packages/web` |

**防接口漂移机制**：Step 1 在 `packages/content-schema` 中同时提交 **Zod Schema + 3 份 Golden Fixture JSON**（样例内容包切片、样例战斗事件流、样例存档），双方在合并前均以同一份契约与 Fixture 独立通过测试。

### 7.2 里程碑与每步可验收产物（M1 实施路径）

1. **Step 1 · 仓库引导与契约冻结（主控，先串行）**
   - `git init`、pnpm workspace、TS/ESLint/Vitest/Playwright 配置；
   - 冻结 `packages/content-schema` v1 与 Golden Fixtures，合并至 `main`，切出 `wt-core` 与 `wt-frontend`。
   - **可验收产物**：`pnpm typecheck` 与 `pnpm --filter @pkmn/content-schema test` 通过。
2. **Step 2A · 核心引擎与平衡模拟（Codex in `wt-core`，与 2B 并行）**
   - 实现 `packages/core`（RNG、Growth、Battle、World、Script、Save Migration）与 `packages/sim`。
   - **可验收产物**：`pnpm --filter @pkmn/core test`、`test:golden`（误差=0）全绿；基于 Fixture 跑通 `packages/sim` 吞吐量 `>= 2,000 battles/s`。
3. **Step 2B · 内容包与 Web 客户端（Claude in `wt-frontend`，与 2A 并行）**
   - 产出 `packages/content-demo`（7 地图、25~30 物种、~55 招式、剧情脚本、原创像素图集与校验器）；
   - 基于契约 Mock 先行完成 `packages/web`（240×160 Canvas 舞台、移动/碰撞表现、战斗与成长结算 UI、队伍 IV/EV 面板、设置/存档 UI、键盘/触屏/手柄输入、WebAudio）。
   - **可验收产物**：`pnpm content:validate` 零错；前端静态构建通过且在 Mock 内核下可演示主流程界面。
4. **Step 3 · 合并集成与平衡标定（主控，合入 `main`）**
   - 将 `wt-core` 与 `wt-frontend` 合并，替换前端 Mock 为真实 `packages/core`；
   - 使用真实 `packages/content-demo` 运行 `packages/sim verify --runs 1000`，根据模拟报告微调成长参数或遭遇密度直至全部平衡指标达标。
   - **可验收产物**：无头集成测试通过；平衡模拟报告全部断言通过。
5. **Step 4 · 端到端回归与性能封板（主控）**
   - 编写并跑通 Playwright 桌面 + 移动端 E2E（完整覆盖新游戏→捕捉→森林→击败小刚→软上限解锁→刷新读档）；
   - 运行性能与包体门禁检查。
   - **可验收产物**：第 10 节所有自动化命令全绿。

---

## 8. 取舍 (Trade-offs)

1. **放弃本轮交付完整关都（8 道馆 + 151 物种 + 七之岛）**
   - *原因*：完整内容量达数百人日，贪大求全只会导致做出半成品壳子。先用第一章垂直切片把引擎架构、全套现代成长公式、平衡模拟与自动化验收做到高水准，后续里程碑扩张只是填内容数据。
2. **放弃在 M1 同期开发 GBA ROM 解包器**
   - *原因*：GBA ROM 逆向解包（LZ77、4bpp Tile、调色板、脚本反编译、多版本偏移）技术耦合度高且无法在无 ROM 的 CI 中完整验证。先用标准 `ContentPack` + 原创演示包验证架构，M2 再落地纯本地导入器风险可控。
3. **放弃像素级 100% 复刻 GBA 低分菜单**
   - *原因*：现代成长系统（EV/IV、缩放详情、薄荷/糖果、软上限提示、触屏点选）信息密度远超 2004 年 GBA，强求低分像素菜单会严重损害网页与手机体验。
4. **放弃默认开启妖精属性**
   - *原因*：非用户核心诉求，且会改变关都经典属性心智模型；通过数据驱动 `TypeChart` 保留扩展位，而非强行默认开启。
5. **放弃全图动态等级缩放（Dynamic Level Scaling）**
   - *原因*：动态缩放会破坏 RPG 刷级变强的正向反馈和火红经典道馆锚点记忆。徽章软上限 + 2.5 次幂缩放公式在保持经典难度的同时保留了成长控制感。
6. **放弃 WebGL / 3D 与在线联机对战**
   - *原因*：Canvas 2D 在 240×160 下性能完全过剩且零兼容雷区；纯静态前端极大降低部署与运维门槛，联机对战属于独立产品级工程，不在本阶段范围内。
7. **放弃 Bug-for-Bug 复刻 Gen3 底层历史缺陷**
   - *原因*：本项目目标是现代化重制引擎而非 GBA 硬件模拟器，确定性与数学规范优先于复现 2004 年原版 ROM 的代码漏洞。

---

## 9. 风险（按严重度排序）

| 严重度 | 风险描述 | 影响 | 缓解措施 |
| --- | --- | --- | --- |
| **P0** | **IP / 版权合规越界**：仓库混入任天堂官方素材/文本，或用户对「复刻」的视觉预期与合规演示包存在落差。 | 法律下架风险或交付预期不符。 | 严格 Engine/ContentPack 隔离；CI 增加资源清单与合规检查；在拍板节点明确给出 3 个选项让用户提前确认。 |
| **P0** | **现代成长数值失衡**：全队经验 + 捕捉经验 + 糖果叠加仍导致玩家严重超级，或软上限过硬引发休闲玩家挫败。 | 破坏游戏核心可玩性（无脑秒杀或卡死体验）。 | 去除训练家 1.5× 加成 + 分段平滑软上限 + 糖果防绕过；强制接入 `packages/sim` 1000 次 Monte Carlo 门禁，而非人工主观拍脑袋；提供 `Modern Relaxed` 开关兜底。 |
| **P1** | **双 Worktree 并行开发接口漂移**：Claude 前端与 Codex 核心对事件结构、状态字段理解不一致，合并时大量返工。 | 集成阶段严重延期。 | Step 1 强制先冻结 `packages/content-schema` 与 Golden Fixtures；任何接口变更必须先更新 Schema 并跑通契约测试。 |
| **P1** | **宝可梦战斗边界复杂度失控**：招式二段效果、持续束缚（Bind）、属性免疫、特性钩子组合爆炸。 | 战斗卡死、伤害算错或测试覆盖不全。 | M1 严格控制范围在 ~55 核心招式与 ~15 特性；统一采用阶段化 Effect Pipeline，对未实现特效显式抛错（Fail-fast）而非静默忽略。 |
| **P1** | **浏览器存档丢失或迁移损坏**：用户清缓存导致 IndexedDB 被清，或后续升级破坏旧档。 | 玩家进度永久丢失。 | 多槽 + 自动存档双备份 + CRC32 校验 + 一键 JSON 导出/导入；强制为每个 `schemaVersion` 编写迁移回归测试。 |
| **P2** | **移动端浏览器与高刷屏兼容**：iOS Safari 音频自动播放限制、触屏误缩放、120Hz 屏移动加速 2 倍。 | 移动端无法正常游玩。 | 固定 60Hz 逻辑步长与渲染解耦；首次交互手势解锁 AudioContext；设置 `touch-action: none` 并支持战斗菜单直接点选。 |
| **P2** | **未来 M2 本地 ROM 导入器版本碎片化**：美版 v1.0/v1.1、日版及民间改版地址偏移不同。 | 解包失败或图块错乱。 | 仅支持经 SHA-256 校验的标准纯净版 ROM，通过独立 Offset Table 适配，对不支持的哈希直接给出友好错误提示。 |

---

## 10. 验收方式（全部可执行命令与通过标准）

本方案**不接受「手动试玩」作为验收标准**。M1 交付必须依次通过以下 7 项自动化命令门禁：

### 10.1 静态检查与内容包完整性

```bash
pnpm typecheck && pnpm lint && pnpm content:validate
```
- **通过标准**：TypeScript 零错误、ESLint 零 error；`content:validate` 验证 `packages/content-demo` 全部 JSON 通过 Zod Schema、所有跨表外键（`speciesId`/`moveId`/`mapId`/`warpTarget`/`trainerId`/`scriptId`）零悬空、所有地图出入口对称可达。

### 10.2 核心模块单元测试

```bash
pnpm --filter @pkmn/core test --coverage
```
- **通过标准**：所有用例 100% 通过；`packages/core` 语句覆盖率 `>= 85%`；覆盖 PRNG 确定性、战斗回合排序与异常状态、捕捉公式、脚本挂起恢复、以及存档 `v1 -> v2` 迁移与损坏自动回退。

### 10.3 公式金标准对照测试（Golden Verification）

```bash
pnpm --filter @pkmn/core test:golden
```
- **通过标准**：对照公开 Bulbapedia 基准表编写 >= 40 组精确测试向量，要求**误差严格为 0（Exact Integer Match）**：
  - Gen 7+ 缩放经验公式（覆盖 $L_p < L$、$L_p = L$、$L_p > L$、幸运蛋/亲密度/未进化加成、软上限分段衰减边界）与 Gen 3 经典公式对比；
  - 6 组升级经验曲线在 Lv.1 / 5 / 14 / 50 / 100 节点精确值；
  - HP 与非 HP 能力值计算（含 `0.9 / 1.0 / 1.1` 整数性格取整、EV 252 单项与 510 总上限、薄荷覆盖、王冠覆盖）；
  - 物特分离开启 vs 关闭的同招式伤害差异对照。

### 10.4 平衡模拟门禁（Monte Carlo Balance Verification）

```bash
pnpm --filter @pkmn/sim verify --runs 1000 --seed 20261202 --pack packages/content-demo
```
- **通过标准**（CLI 以非零退出码阻断不达标项，并输出 JSON 报告）：
  1. `Casual-Explorer` 到达深灰道馆前主力中位等级 $\in [12.5, 14.5]$，P95 $\le 15.5$；
  2. `Completionist-Grinder` 到达深灰道馆前主力 P95 $\le 16.0$（验证软上限有效抑制过度刷级）；
  3. `Late-Catch-Swap` 新抓 Lv.4 队员在道馆前中位等级 $\ge 10.5$（验证现代成长有效解决追级痛苦）；
  4. 基准策略挑战小刚胜率：火系单开（无抓格斗系）$\in [35\%, 65\%]$，水/草系开局 $\in [75\%, 95\%]$，平均战斗回合 $\in [4, 10]$；
  5. **确定性校验**：同 `--seed` 连续执行两次，报告哈希 100% 一致。

### 10.5 无头全链路集成测试

```bash
pnpm test:integration
```
- **通过标准**：在 Node 中加载真实 `packages/content-demo` 与 `packages/core`，按脚本输入流无头跑通「真新镇领御三家 → 1号路捕捉野生验证捕捉与全队经验 → 常磐森林训练家战 → 使用经验糖果/薄荷/免费回忆招式 → 击败小刚触发徽章与软上限 14→21 解锁 → 存档序列化与反序列化继续」，零异常且所有状态断言通过。

### 10.6 浏览器端到端测试（Playwright E2E — 桌面 + 移动视口）

```bash
pnpm test:e2e
```
- **通过标准**：在 Headless Chromium 下同时跑通 `desktop (1280×720)` 与 `mobile (390×844, hasTouch: true)` 两个项目：
  - 零 `console.error` 与未捕获 `pageerror`；
  - 键盘方向键/确认键与移动端虚拟按键+触屏点选均能完成移动、对话、战斗与捕捉；
  - 完整呈现现代成长结算面板、IV/EV 详情页数值变化（使用糖果/薄荷即时刷新）、Classic/Modern 模式切换；
  - 通关深灰道馆后验证徽章及软上限解锁提示；
  - `page.reload()` 后从 IndexedDB 自动恢复存档，玩家坐标、队伍等级、背包与徽章 100% 一致。

### 10.7 构建体积与运行时性能门禁

```bash
pnpm build && pnpm test:perf && pnpm --filter @pkmn/sim perf
```
- **通过标准**：
  - 生产产物首屏核心 JS gzip 体积 `< 250 KB`；
  - 本地静态预览首屏可交互时间（TTI）`< 1.5s`；
  - Playwright 性能采样：大地图连续行走 10 秒平均帧率 `>= 58 FPS`，P95 帧耗时 `< 20ms`，JS Heap 净增长 `< 10 MB`；
  - 核心无头战斗吞吐量 `>= 2,000 battles/sec`。

---

## 附录：不确定项与「需用户拍板」清单

以下事项在进入实现阶段前需由用户明确决定，本方案不擅自越权拍板：

1. **[P0 必选] IP / 内容包路线（见第 3.3 节）**：采用 **选项 1（M1 原创演示包 + M2 本地 BYO-ROM 导入器，推荐）**、选项 2（M1 同步做本地 ROM 导入器），还是选项 3（纯原创致敬，不做 ROM 导入器）？
2. **[P1 确认] 默认战斗规则边界（见第 2.2 节）**：是否同意 Modern 模式默认**开启物理/特殊分离**、默认**关闭妖精属性**？若希望一并开启妖精属性，可在 Step 1 直接启用配置开关。
3. **[P1 确认] 软上限严格度默认档位（见第 6.3 节）**：默认使用**分段平滑软上限（Soft Cap，到达道馆王牌级后经验降至 25%→10%）**，还是改为硬锁等级（Hard Cap）或默认关闭软上限？
4. **[P2 确认] 命名与视觉风格偏好（针对原创默认包）**：在原创演示包中，偏好「经典 GBA 像素风原创生物与地名」还是「极简几何/图标占位以便最快过渡到 M2 本地 ROM 导入」？
5. **[技术不确定性说明]**：
   - 在尚未对真实 `packages/content-demo` 遭遇概率和训练家队伍运行首次 Monte Carlo 模拟前，`benchExpRatio = 0.50` 与 `captureExpMultiplier = 1.00` 是基于理论估算的初始值，实际可能需要根据 Step 3 的模拟器报告在 `[0.35~0.50]` 与 `[0.75~1.00]` 区间做数据驱动微调；
   - 若用户拍板选择「选项 2（M1 即含本地 ROM 导入器）」，GBA FireRed 剧本字节码（XSE 脚本指令）反编译到本引擎声明式脚本 DSL 的自动转换复杂度较高，需单独评估是否仅提取美术/音频/地图而保留自写结构化脚本。

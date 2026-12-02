# 方案 B · Claude 独立方案

Run: `run_958c119d39a1` · 作者: 主控 Claude · 日期: 2026-12-02
输入依据: `00-requirements.md`。本方案在未看到方案 A 的情况下独立撰写。

> 公式数值已另派校验子代理对照公开文档（Bulbapedia / Smogon / pret 反汇编）核对；实现阶段以金标准测试表为准。

---

## 1. 用户流程

**入口** → 静态站点加载 → 标题画面（React 外壳）→ 存档位选择（3 槽 + 滚动自动存档）→ 设置（按键、缩放、音量、**规则集：Classic / Modern / Custom**）→ 新游戏。

**首次启动**：检查内容包。若本机没有授权素材包，使用内置**原创占位包**直接可玩，并一次性提示素材包机制。

**游戏内**：240×160 逻辑画布，整数倍缩放（×2/×3/×4）居中加黑边。
键盘默认 方向键/WASD 移动、`Z/J`=A、`X/K`=B、`Enter`=Start、`Shift`=Select，全部可改键。移动端屏幕虚拟十字键 + A/B。手柄走 Gamepad API。

**到第一个道馆的主线**：真新镇 → 对手 → 大木博士 → 选初始 → 1 号道路 → 常磐市 → （可选 22 号道路）→ 2 号道路 → 常磐森林 → 深灰市 → 小刚。

**成长系统在流程中的可见性**（关键设计点，否则「现代化」玩家感知不到）：
- 战斗结算时**全队**经验条动画，而非仅参战者。
- 队伍界面新增 **「成长」页**：EV 条形图、IV（解锁鉴定后可见）、性格 + 薄荷状态、以及**上一场战斗的经验来源拆解**（基础 / 等级差缩放 / 训练家加成 / 幸运蛋 / 软上限衰减）。
- 队伍界面常驻 **等级软上限指示**（当前徽章数对应的 cap）。

**存档**：地图切换时自动存档 + 菜单手动存档（剧情脚本运行中禁止存档）。IndexedDB。支持导出/导入 JSON 备份。读档时执行版本迁移。

**状态覆盖**：素材包加载进度 / 缺包降级 / 存档损坏（提示回退上一个自动存档）/ 浏览器不支持提示 / 规则集与存档不匹配时拒绝静默加载。

## 2. 忠实度与范围决策

**忠实度定位：「GBA 级表现忠实 + 现代规则」。**
保留 240×160、格子移动、GBA 风格菜单边框、60fps 的观感；但规则采用现代（物理/特殊分离、妖精属性、特性、现代经验）。
理由：用户明确要求成长机制现代化，半现代化的规则集在数值上自相矛盾。同时保留 `classic` 规则集预设供原教旨玩家切换 —— 成本极低，因为它只是配置对象。

**范围诚实评估**：完整关都 ≈ 20+ 地图、9 道馆、~400 训练家、151 只的图鉴/配招/进化、354 个招式、~100 处剧情脚本。这是**数月量级**，且绝大部分是内容录入而非工程。

**本轮可验收交付（M0–M2 垂直切片）**
- **M0 地基**：monorepo 骨架、headless core、确定性 RNG、内容 schema + 校验器、CI。
- **M1 规则**：战斗引擎（野生 + 训练家单打）、成长模块、公式金标准测试、平衡模拟器。
- **M2 切片**：真新镇 → 常磐森林 → 深灰道馆击败小刚，含存档读档、现代成长全链路接通且 UI 可见、E2E 跑通整条切片。

**长尾（M3+）**：关都其余道路/城市/道馆、四天王、151 只数据、HM 替代道具、宠物保育屋、交换桩、后期内容。
明确判据：**M0–M2 成功的定义是「加一条 3 号道路只需一个 Tiled 地图 + 一个 JSON，不需要改代码」。** 长尾转化为内容管线吞吐问题，而不是新工程问题。

## 3. IP / 素材策略

交给用户拍板的三个选项：

- **O1（推荐）引擎 + 原创占位包 + 可选本机 ROM 导入器**
  仓库零任意方素材。出厂附一个**原创 demo 包**（原创生物设计与名称、原创地区），开箱即玩。另提供 `tools/rom-import` CLI，由**用户本人**对**自己合法持有的**火红 ROM 运行，产物落在 gitignore 的本地目录，**永不提交、永不部署**。公开部署的站点只用 demo 包。
  先例：ScummVM / OpenRCT2 / Ship of Harkinian 均要求用户自备原版数据。
- **O2 仅引擎 + 机制，内容全部由用户自备** —— 风险最低，开箱趣味性最低。
- **O3 把完整素材复刻进仓库** —— **我不会做这个**。它等于复制受版权的精灵图、音乐、地图与对白，并使任何部署成为侵权分发。列出来是为了说明为什么否决。

补充事实：**机制与数值不受版权保护，宝可梦的名称与形象受保护**。所以 demo 包的原创生物按「与火红同等的数值/配招角色」设计 —— 平衡工作可以 1:1 迁移到用户自己的素材包。

**另需用户决定**：部署站点是公开可访问，还是仅本机/私有？这直接改变风险评估。

## 4. 架构

**技术栈**：TypeScript strict · pnpm workspaces monorepo · Vite · Vitest · Playwright。

**不使用游戏框架（不用 Phaser）**，理由：
1. 本作是固定格子、回合制、确定性模拟 —— 难点在规则而非渲染；
2. **headless、无 DOM 的核心**是本项目最有价值的性质（能在 Node 里测战斗/成长数学、在 CI 里跑十万场平衡模拟），框架耦合会和这个目标对抗；
3. Canvas2D + 240×160 后备缓冲 + 整数放大约 300 行，且能得到像素级精确的 GBA 观感；
4. 没有框架升级跑步机。
代价：相机/瓦片图/音频要自己写 —— 已承认，范围有界，且基本集中在 M0。

**React 只做外壳**：标题、存档位、设置、改键、开发者面板。游戏本体（含游戏内菜单，为了观感忠实）全部画在 canvas。边界清晰：React 不参与每帧状态，只读快照。

```
packages/core      纯 TS，零 DOM —— 规则引擎
packages/content   内容包 schema + 原创 demo 包
packages/web       Vite 应用：渲染、输入、音频、React 外壳
packages/tools     地图编译、内容校验、平衡模拟器、（可选）rom-import
```

**核心的承重设计决策**

1. **确定性 RNG + 命名流**。PCG32。流分离：`battle` / `encounter` / `shiny` / `ai` / `misc`。种子存进存档。
   收益：精确回放、可复现的 bug 报告、跨次稳定的平衡模拟。所有随机都走它，`Math.random` 由 lint 规则禁止。
2. **战斗引擎 = 产出事件日志的纯 reducer**：`step(state, action) -> { state, events[] }`。无渲染、无定时器、内部无 async。
   渲染层**只播放事件日志**，绝不计算规则。这是 Pokémon Showdown 架构的核心经验。
   收益：战斗数学可单测；回合中途可序列化（于是**战斗中也能存档**，原版做不到）；画面与规则 desync 在结构上不可能发生。
3. **效果管线（effect pipeline）**，数据驱动。招式/特性/道具在命名钩子上注册 handler（`onTryMove`、`onModifyAtk`、`onModifyDamage`、`onAfterHit`、`onResidual`、`onSwitchIn`…），按文档化的优先级求解。新增招式 = 数据 + 可选 handler，**不改引擎**。
4. **成长系统是可替换的规则集模块**。`RulesetConfig` 对象；`classic-frlg` 与 `modern` 两个预设；`exp.ts` / `stats.ts` / `evs.ts` / `levelCap.ts` 读配置，绝不硬编码。
   这是让需求 #2 成为**一次配置**而不是一个分叉的办法，也是做平衡 A/B 的前提。
5. **大地图**：16×16 瓦片；图层 = 图形 / 碰撞 / 行为（草丛、水面、台阶、传送点、脚本触发）。格子锁定移动 + 插值补间，输入在格子边界缓冲 —— 这是复刻 GBA 手感的关键细节。
6. **脚本系统**：协程式（generator function）处理过场与 NPC 对话，**脚本运行期间禁止存档** —— 与原版同样的约束，从而绕开「需要可序列化 VM」。脚本按 id 被内容包引用。
   （考虑过可序列化 mini-VM；否决：为唯一一个用例付的复杂度不值。）
7. **存档**：IndexedDB，3 槽 + 滚动自动存档，**带显式迁移链**的版本化 schema（`migrations/v1_v2.ts`…），JSON 导出/导入。存档记录规则集 id + 内容包 id + 版本，**绝不让存档在不同规则下被静默加载**。
8. **内容管线**：地图用 **Tiled**（.tmx）编辑 → `tools/map-compile` 编译成紧凑 JSON。所有内容由 **Zod** schema + **引用完整性检查器**校验（配招里的招式存在、每个传送点有目的地、训练家的物种存在、遭遇表概率求和正确）。CI 对非法内容直接失败。
   这就是「剩下 90% 是数据录入」和「剩下 90% 是 debug」之间的区别。
9. **音频**：WebAudio，由内容包提供。demo 包附原创/CC0 曲目。
10. **性能预算**：模拟 ≤4ms/帧，×4 缩放下渲染 ≤8ms；由 CI 的 headless 帧时测量套件把关。

## 5. 接口契约形状（方案阶段给形状，第四阶段冻结）

```ts
// core/rules
interface RulesetConfig {
  id: 'classic-frlg' | 'modern' | string
  exp: {
    formula: 'gen3' | 'gen5-scaled'
    trainerBonus: number                       // 1.5
    shareMode: 'participants' | 'whole-party'
    unparticipatedMultiplier: number           // modern: 1.0
    catchGrantsExp: boolean
    luckyEggMultiplier: number                 // 1.5
    affectionMultiplier: number                // 1.2
    levelCap: { mode: 'none'|'badge-soft'|'badge-hard'; table: number[]; nearCapFactor: number }
  }
  stats: { natureMode: 'nature' | 'mint-overridable'; hyperTraining: boolean }
  evs:   { perStatCap: number; totalCap: number; vitaminCap: number; feathers: boolean; berriesReduce: boolean; visibleInUI: boolean }
  battle:{ damageCategory: 'type-based' | 'per-move'; fairyType: boolean; critRate: 'gen3' | 'gen6' }
  moves: { tmReusable: boolean; freeMoveReminder: boolean; fieldMoveMode: 'hm' | 'items' }
}

// core/battle — 纯函数，零 DOM
type BattleAction =
  | { type:'move';   slot:number; target:TargetRef }
  | { type:'switch'; partyIndex:number }
  | { type:'item';   itemId:string; target:TargetRef }
  | { type:'run' }
function createBattle(init: BattleInit, rng: RngState, rules: RulesetConfig): BattleState
function step(s: BattleState, actions: BattleAction[]): { state: BattleState; events: BattleEvent[] }

// core/growth
function expForDefeat(victor: Mon, defeated: Mon, ctx: ExpContext, r: RulesetConfig): ExpBreakdown
function applyExp(mon: Mon, amount: number, r: RulesetConfig): { mon: Mon; levelUps: LevelUp[]; events: GrowthEvent[] }
function computeStats(mon: Mon, r: RulesetConfig): Stats

// content
interface ContentPack {
  id: string; version: string
  species: Species[]; moves: Move[]; items: Item[]
  maps: MapDef[]; encounters: EncounterTable[]; trainers: Trainer[]; scripts: ScriptDef[]
  assets: Record<string, AssetRef>
}
```

**边界规则**：`web` 依赖 `core` 和 `content`；**`core` 不依赖任何东西**。由 CI 里的 dependency-cruiser 强制。

## 6. 等级成长现代化设计（本方案重点）

### 采用项（modern 预设）

**A. 等级差缩放经验公式（Gen5/8 式）**
```
base  = (a * b * L) / 5 * (1 / s)
scale = ((2L + 10) / (L + Lp + 10)) ^ 2.5
EXP   = floor(base * scale) + 1
```
`a` = 野生 1 / 训练家 1.5；`b` = 被击败者基础经验值；`L` = 被击败者等级；`Lp` = **获得者**等级；`s` = 计入基础分摊的参战数。
其后按序乘：幸运蛋 ×1.5 → 亲密度 ×1.2 → 交换 ×1.5 → 软上限衰减（见 L）。

**B. 全队经验**：未参战队员按 Gen8 常驻学习装置行为获得**全额**（不是减半）。由 `unparticipatedMultiplier` 可调。

**C. 捕捉给经验**：按 `a = 1` 当作一次击败结算。

**D. 经验糖果 XS/S/M/L/XL**：定额 100 / 800 / 3000 / 10000 / 30000。

**E. 能力值公式**（Gen3+ 原样保留 —— 它本身已经是现代形式）
```
HP    = floor( (2*Base + IV + floor(EV/4)) * L / 100 ) + L + 10
其他  = floor( ( floor( (2*Base + IV + floor(EV/4)) * L / 100 ) + 5 ) * NatureMod )
NatureMod ∈ { 0.9, 1.0, 1.1 }
```

**F. EV 现代化**：单项有效上限 252、总和 510；**营养剂可直接拉满到 252**（Gen8 取消 100 上限）；羽毛 +1；减 EV 树果；**EV 在队伍 UI 可视**。
「只能靠隐形刷怪堆 EV」正是用户说的「古老」里很大一块。

**G. 极巨特训 / 瓶盖**：等级 ≥50 可把 IV 拉满为 31（取 Gen9 阈值，比 Gen7 的 100 级实用）。

**H. 薄荷 Mint**：覆盖性格的能力值修正，不改性格本身。

**I. TM 可重复使用 + 招式回忆师免费且不限次。**

**J. 取消 HM**：居合斩/冲浪/怪力/碎岩/飞天/闪光改为**关键道具或骑乘动作**，不再占招式栏。
（这是用户所说「等级成长机制古老」的广义范畴里，除经验之外**体感最强**的 Gen3 遗留。）

**K. 物理/特殊分离 + 妖精属性 + Gen6 相克表 + 特性/隐藏特性。**
与现代成长保持数值自洽所必需；这是对 Gen3 忠实度的**明确放弃**，已在第 2、8 节记账。

### L. 再平衡 —— 不能跳过的那一步

**问题**：全队经验 + 捕捉经验 + 可重复 TM 直接套进关都，玩家会严重超级，火红按 Gen3 曲线调过的道馆/训练家全部失去挑战性。等级差缩放只能部分抵消（它在**超级**时才减收益）。

**解法：按徽章数的等级软上限** —— 这是现代同人作普遍收敛到的方案：
```
capTable = [12, 21, 26, 33, 43, 46, 48, 52, 58, 65, 70, 80, 85, 100]   // 按徽章数 / 剧情旗标索引
if      (mon.level >= cap)      overCapFactor = 0.0   // 到上限硬停
else if (mon.level === cap - 1) overCapFactor = 0.5   // 临界减速
else                            overCapFactor = 1.0
```
**为什么这个组合是对的**：缩放公式让**欠级**的宝可梦加速追上，软上限让**超级**不可能发生 —— 两端同时收敛，玩家在每个道馆前都落在一个很窄的等级带里。于是每个道馆都有意义，且整个关都的内容都保持相关性。
配套：把训练家/道馆等级上调到贴着 cap 下沿，**让战斗按这个带来调**，而不是靠猜。

### 用模拟验证，而不是凭感觉 —— `tools/balance-sim`

- 按固定训练家序列模拟一条通关路径，刷怪强度可配：`minimum` / `typical` / `completionist`；两套预设都跑。
- 产出：每个道馆前的队伍等级、道馆战在 N=2000 个种子上的胜率、单位时间经验曲线。
- **通过判据**：`typical` 强度下，每个道馆前队伍等级在 cap ±2 以内，且道馆战胜率落在 **55%~85%**。平衡回归直接让 CI 失败。

这把「现代化会不会破坏平衡」从**意见**变成**测试**。

### M. classic / modern 可切换

新游戏时选择，存入存档，UI 显示。零额外工程 —— 它就是那个配置对象。用户同时得到「忠实」与「现代」，不需要维护分叉。

## 7. 实现步骤与分工

| 里程碑 | Claude（主控，前端 + 集成） | Codex worker（独立 child worktree，核心） | 可验收产物 |
| --- | --- | --- | --- |
| **M0** | monorepo、Vite、CI、lint、canvas 渲染骨架、输入、React 外壳 | `packages/core` 骨架 + PCG32 RNG + 内容 Zod schema + 校验器 | `pnpm test` 全绿；`pnpm dev` 显示整数缩放的 240×160 画布；校验器能拒绝一个故意写坏的内容包 |
| **M1** | 消费事件日志的战斗渲染、战斗 UI、队伍/成长 UI | 战斗 reducer + 效果管线 + 成长模块 + 公式金标准测试 + 平衡模拟器 | 金标准测试逐行命中公开参考值；2000 场 fuzz 无不变量违反；平衡报告产出 |
| **M2** | 瓦片渲染、相机、菜单、音频、集成、Playwright E2E | 大地图模拟（格子/碰撞/传送/遭遇/NPC 脚本）、存档与迁移 | E2E 跑通：新游戏 → 1 号道路野生战 → 常磐森林 → 击败小刚 → 存档 → 重载状态一致；现代成长在 UI 上可见生效 |

**纪律**：共享配置文件（tsconfig / package.json / CI）**唯一负责人是 Claude**。Codex 在自己的 Orca child worktree 工作；接口变更**先报主控**再落地。Codex 不碰 `packages/web`，Claude 不碰 `packages/core`。

## 8. 取舍（明确记账）

- **不用 Phaser/框架** → M0 工作量变大；换来可测试性、确定性、像素级控制。渲染层隔离，相对可逆。
- **Canvas2D 而非 WebGL** → 更简单；240×160 ×4 缩放远在 Canvas2D 预算内。仅当性能测试不过才上 WebGL。
- **放弃 Gen3 战斗忠实度**（按属性的物理/特殊、旧相克表、无特性）→ 需求 #2 所逼；`classic` 预设为原教旨玩家挽回大部分。
- **放弃「一轮做完整个关都」** → 这是最诚实的那个取舍；把投入换成内容管线，让长尾变成数据录入。
- **脚本不可序列化** → 过场中不能存档（与原版一致）。换来脚本编写大幅简化。
- **不做联机/交换/对战** → 范围外；`交换加成` 配置项保留，交换功能打桩。
- **不做超级进化 / Z 招式 / 极巨化 / 太晶化** → 不属于「成长机制」，纯范围控制。

## 9. 风险（按严重度）

1. **IP / 法律（最高）** → 引擎与内容分离、仓库零素材、导入器由用户本机运行、只部署原创 demo 包。**需用户决定。**
2. **范围崩塌** → 硬里程碑门禁；内容管线作为 M0/M2 的一等交付物；明确「本轮 = 垂直切片」。
3. **现代化破坏平衡** → 徽章软上限 + CI 里带数值判据的平衡模拟。
4. **战斗引擎复杂度蔓延**（宝可梦的招式交互没有尽头）→ 效果管线 + 金标准测试；**只实现 demo 包需要的招式**，每个都带测试。
5. **存档跨版本兼容** → 版本化 schema + 迁移链 + 一个「加载所有历史存档 fixture」的 CI 测试。
6. **内容录入吞吐成为瓶颈** → Tiled + 校验器 + 物种数据 CSV 导入器。
7. **移动端触控手感** → M2 做屏幕控件 + Playwright 移动视口测试。
8. **公式精度**（公开文档在取整与边界上有细节分歧）→ 多来源交叉的金标准表；取整单独测。

## 10. 验收方式（可执行命令 + 通过判据）

```bash
pnpm install
pnpm -w typecheck                                   # tsc --noEmit, strict, 全包
pnpm -w lint                                        # eslint（含禁 Math.random 规则 + dependency-cruiser 边界）
pnpm -w test                                        # vitest 单测 + 公式金标准表
pnpm -w test:content                                # Zod + 引用完整性，覆盖每个内容包
pnpm -w sim:battles -- --n 2000 --seed 1            # 不变量 fuzz：HP>=0、EXP<=上限、无 NaN、回合必终止
pnpm -w sim:balance -- --preset modern --play typical   # 道馆前等级 + 胜率报告
pnpm -w build                                       # vite 生产构建
pnpm -w test:e2e                                    # playwright：切片通关 + 存档重载 + 移动视口
pnpm -w test:perf                                   # 帧时套件，超预算即失败
```

**通过判据**
- typecheck / lint / test / build：零错误。
- 金标准公式测试：对每一行公开参考值**精确命中**。
- 战斗 fuzz：2000 个种子内 **0** 次不变量违反。
- 平衡：`typical` 下每个道馆前队伍等级在 cap ±2 内；道馆战胜率 55%~85%。
- E2E：切片可通关；存档→重载后序列化结果**逐字节一致**。
- 性能：×4 缩放下 p95 帧时 ≤ 12ms。

**证据留存**：真实命令输出归档到 `docs/evidence/`。失败按失败报告，不美化。

## 11. 需要用户决定的事项（将进入 decision gate）

1. **IP 策略**：O1 / O2 / O3 选哪个？部署站点公开还是私有？
2. **忠实度 vs 现代化**：接受「GBA 表现 + 现代规则（含物理/特殊分离、妖精属性、特性）」吗？还是要严格 Gen3 战斗 + 仅改经验？
3. **本轮范围**：接受「M0–M2 垂直切片（到小刚）」作为本轮验收范围吗？
4. **等级软上限**：接受 `badge-soft` 上限作为再平衡手段吗（这是对原版体验的可感知改动）？
5. **仓库与发布**：是否 `git init`？是否建 GitHub remote、是否允许建 PR、是否允许自动合并、部署到哪里、回滚方式。
   （当前：非 git 仓库、无 remote、无 CI、无部署资料 —— 这些都要新建。）

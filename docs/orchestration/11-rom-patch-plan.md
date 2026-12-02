# 11 · ROM 补丁实现方案（针对真实源码，锚点已核实）

Run: `run_958c119d39a1` · 主控 Claude · 日期: 2026-12-02
依据: `vendor/pokefirered`（pret/pokefirered，已 clone）
状态: **设计 + 精确锚点**。代码尚未编译（缺 baserom 与 ARM gcc），因此下面标出的每一处都**不是已验证可编译的成品**。

---

## 0. 源码事实（已实际读取，不是推测）

经验结算全部集中在 `src/battle_script_commands.c` 的 `Cmd_getexp()`（第 3113 行起），是一个状态机：

| 状态 | 作用 |
| --- | --- |
| 0 | 判定是否该给经验（排除连接对战/战斗塔/沙盒等） |
| 1 | **计算经验**（这段就是要改的主体） |
| 2 | 逐个队员写入经验并弹「获得经验」文本 |
| 3 | 更新能力值界面 |
| 4 | 升级 |

关键代码（原文）：

```c
// 第 3161 行附近
calculatedExp = gSpeciesInfo[gBattleMons[gBattlerFainted].species].expYield
              * gBattleMons[gBattlerFainted].level / 7;

// 第 3201-3230 行附近，逐个队员结算
if (gBattleStruct->sentInPokes & 1)
    gBattleMoveDamage = *exp;
else
    gBattleMoveDamage = 0;

if (holdEffect == HOLD_EFFECT_EXP_SHARE)
    gBattleMoveDamage += gExpShareExp;
if (holdEffect == HOLD_EFFECT_LUCKY_EGG)
    gBattleMoveDamage = (gBattleMoveDamage * 150) / 100;
if (gBattleTypeFlags & BATTLE_TYPE_TRAINER)
    gBattleMoveDamage = (gBattleMoveDamage * 150) / 100;   // ← 现代模式要删
if (IsTradedMon(...))
    gBattleMoveDamage = (gBattleMoveDamage * 150) / 100;
```

其它锚点：

| 目标 | 位置 | 现状 |
| --- | --- | --- |
| 徽章数 | `include/constants/flags.h:1364-1371` | `FLAG_BADGE01_GET` … `FLAG_BADGE08_GET` |
| 努力值增长 | `src/pokemon.c:5512 MonGainEVs()` | 受 `MAX_TOTAL_EVS` 约束 |
| 招式学习器消耗 | `src/party_menu.c` 多处 `RemoveBagItem(...)` | 用完即删 |
| 等级上限常量 | `include/constants/pokemon.h` | `MAX_LEVEL` |

---

## 1. 修改清单与难度

| # | 机制 | 改法 | 难度 | M1 |
| --- | --- | --- | --- | --- |
| A | 取消训练家 1.5× | 删掉上方那段 `BATTLE_TYPE_TRAINER` 分支 | 低 | ✅ |
| B | 全队经验（后排 50%） | 状态 2 里「未参战」不再给 0，改给 `*exp / 2` | 中 | ✅ |
| C | 现代经验公式（等级差缩放） | 见 §2 | **高** | ✅ |
| D | 徽章软上限 | 算经验前按徽章数取 cap，超限后乘 25% / 10% | 中 | ✅ |
| E | 努力值单项 252 | 改 `MonGainEVs` 的单项上限 | 低 | ✅ |
| F | 招式学习器可重复 | 删掉使用 TM 时的 `RemoveBagItem` | 低 | ✅ |
| G | 捕捉给经验 | 在捕捉成功流程里复用 `Cmd_getexp` 的经验计算 | 中 | 后续 |
| H | 薄荷 / 王冠 / 经验糖果 | 需要新道具 + 菜单 + 数据结构 | 很高 | 后续 |

**A–F 覆盖用户说的「等级成长机制」主体。**

---

## 2. 难点：2.5 次幂在 GBA 上怎么算

现代公式的核心是 `S = ((2L+10) / (L+Lp+10))^2.5`。

不能直接用 `powf`：GBA 无 FPU，且反汇编工程不保证链接 libm（**这一点我尚未验证**，需要编译时确认）。稳妥做法是**纯整数定点**：

```
R    = ((2L+10) << 12) / (L + Lp + 10)        // 比值，Q12
sqrt = Isqrt64((u64)R << 12)                   // 开方，Q12
S_Q12 = (u32)(((u64)R * R * sqrt) >> 24)       // 2.5 次幂，Q12
exp    = baseExp * L / 5 * S_Q12 / 4096 + 1
```

推导：`R²·√R = r^2.5 · 2^36`，除以 `2^30`（即 `4096^2.5`）得 `Q6`，再乘回 `2^6` 即 `>>24` 得 `Q12`。

`Isqrt64` 用标准逐位法（不需要浮点、不需要 libm）：

```c
static u32 Isqrt64(u64 n)
{
    u64 res = 0, bit = (u64)1 << 62;
    while (bit > n) bit >>= 2;
    while (bit)
    {
        if (n >= res + bit) { n -= res + bit; res = (res >> 1) + bit; }
        else res >>= 1;
        bit >>= 2;
    }
    return (u32)res;
}
```

**已知限制**：这是「文档数学式实现」，不是原机位宽复现（`09` §4 的 U1 仍未确认）。对玩家体验无影响，但**不能声称与原机零误差**。

---

## 3. 结构性难点（必须如实说明）

`Cmd_getexp` 是**状态机**，且 `calculatedExp` 只算一次、给所有队员共用。但现代公式里的 `Lp` 是**每个接收者各自的等级**——这意味着不能只在状态 1 里改一行，而必须把公式**下移到状态 2 的逐人循环**。

这带来的风险：
- 状态机的 `getexpState` 与 `gExpShareExp` 的复用关系较隐晦，改动可能影响刷屏文本与升级时序。
- 一次改错会表现为「经验条不动」或「升级卡住」，必须实机验证。

**因此 C 不是「改几行」，而是一次需要反复实机调试的改动。** 这也是为什么不能在没有 ROM 的情况下声称完成。

---

## 4. 验证方案

1. **构建链自检**：先编译**未修改**的 pokefirered，产物的 SHA-1 必须等于官方 `41cb23d8…`（v1.0）。不相等说明工具链/配置有问题，此时不要继续。
2. **公式对拍**：用 Codex 已完成的 TS 参考实现（101 组金标准向量）算出期望值，在模拟器里实测同一场战斗的经验值，逐项对齐。
3. **玩法验收**（M1）：
   - 后排队员不出战也涨经验；
   - 训练家战不再有额外 1.5×；
   - 0 徽章时等级卡在 14 附近，拿徽章后上限抬到 21；
   - 招式学习器可反复使用。

---

## 5. 当前阻塞（两项，均非我方代码问题）

| 阻塞 | 状态 |
| --- | --- |
| **baserom.gba** | 缺失。用户需提供自备的美版 v1.0/v1.1。**我不会代为下载。** |
| **arm-none-eabi-gcc** | 未安装。`brew install --cask gcc-arm-embedded` 因 Homebrew 自身 bootstrap 下载失败（网络 PROTOCOL_ERROR）未完成；ARM 官方 CDN 实测约 24 KB/s，500 MB 不现实。正在后台重试 brew。 |

**没有这两样，§2 的代码无法验证，我不会把它标成「已完成」。**

---

## 6. 用户反馈修正（同日）

用户指出：**训练家战应该比野生战多 1.5× 经验**。这与最初方案里「取消训练家加成」的决定相反，
按用户意见修正：两个底座（英文 pokefirered、中文 PretFRLG）均已恢复
`if (gBattleTypeFlags & BATTLE_TYPE_TRAINER) gBattleMoveDamage = gBattleMoveDamage * 150 / 100;`

同时确认现代成长在中文底座的落地情况：
| 项 | 状态 |
| --- | --- |
| 基础经验 `/5` | ✅ |
| 等级差缩放 `Modern_ScaleQ12` | ✅ |
| 徽章软上限 `Modern_ApplyExp` | ✅ |
| 训练家 1.5× | ✅ 已按用户要求恢复 |
| 后排 50% 经验 | ✅（中文底座自带 `XZONN_HACK`） |
| EV 单项上限 252 / 营养剂 252 | ✅ |
| 可重复使用招式学习器 | ✅ |
| 捕捉给经验 | ❌ 未实现 |

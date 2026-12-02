# patches/

对 `vendor/pokefirered`（英文）与 `Xzonn/PretFRLG`（中文）的修改，以 git diff 形式保存（`vendor/` 与编译产出的 `.gba` 均不入库）。

## 0001-modern-growth.patch

面向 [`pret/pokefirered`](https://github.com/pret/pokefirered) 的「等级成长机制现代化」补丁，改动点：

| 机制 | 文件 | 说明 |
| --- | --- | --- |
| 现代经验公式 | `src/battle_script_commands.c` | 基础段为 `expYield * level`；新增 `Modern_ScaleQ12()` 实现 `((2L+10)/(L+Lp+10))^2.5`，纯整数 Q12，不用 `powf` |
| 全队经验（后排 50%） | 同上 | 不再跳过未参战队员，其所得为基础值的 1/2 |
| 徽章等级软上限 | 同上 | `sModernLevelCaps[9] = {14,21,24,29,43,47,50,63,100}`；到达上限 ×25%，超出后 10% 起逐级折半（最低 1%） |
| 保留训练家 1.5× | 同上 | 按需求保留原作训练家战 1.5× 加成 |
| 捕获给经验 | `data/battle_scripts_2.s` | 在 `BattleScript_SuccessBallThrow` 中插入 `getexp BS_TARGET` |
| 努力值单项上限 | `include/constants/pokemon.h` | 255 → 252 |
| 营养剂上限 | 同上 | 100 → 252（Gen 8 行为） |
| 招式学习器可重复 | `src/party_menu.c` | 不再 `RemoveBagItem` |

### 验证状态

- **已编译**：`make MODERN=1` 成功，产出 16 MB ROM，无新增 error。
- **已启动**：在 Chrome + EmulatorJS/mGBA 中加载，正常进入标题画面。
- **已跑过开场**：穿过片头进入「操作说明」与大木博士开场画面，无崩溃、无报错。
- **数学已核对**：整数缩放算法 `L == Lp` 时**精确为 1.000×**；其余点与理论值误差 < 0.13%（Q12 取整）。
  上限衰减：Lv13 ×1.00 / Lv14 ×0.25 / Lv15 ×0.10 / Lv16 ×0.05 / Lv17 ×0.02 / Lv18+ ×0.01。
- **待实机验证**：完整战斗与捕获经验条结算需在真实对战流程中进一步确认。

### 应用方式

```bash
cd vendor/pokefirered          # 需先 git clone pret/pokefirered
git apply ../../patches/0001-modern-growth.patch
make MODERN=1 -j4              # 需要 arm-none-eabi-gcc
```

---

## 0002-modern-growth-chinese-base.patch

同一套现代成长改动，应用到**中文底座** [`Xzonn/PretFRLG`](https://github.com/Xzonn/PretFRLG) 的 `chinese` 分支
（基于卧看微尘的 GBA 中文显示代码 + 口袋群星SP 2012 汉化版，按官方简中译名更新）。

中文底座本身已带 `XZONN_HACK`（全员得经验，后排 50%），补丁在此基础上同步加入：
- 基础经验 `expYield * level` + 等级差缩放 `Modern_ScaleQ12()` + 徽章软上限 `Modern_ApplyExp()`（保留训练家 1.5×）
- 捕获成功经验 `getexp BS_TARGET`
- EV 252 / 营养剂 252 / 可重复使用招式学习器

### 验证状态

- 编译通过（`make MODERN=1`），产出 16 MB ROM
- 在 Chrome + EmulatorJS/mGBA 中加载，正常进入标题画面、中文「控制」操作说明与大木博士界面
- `charmap.txt` 含 6,763 个汉字映射；实机中文字体显示正常

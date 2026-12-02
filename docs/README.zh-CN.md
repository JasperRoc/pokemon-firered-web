<div align="center">
  <img src="images/icon.png" width="92" alt="Pokémon FireRed Web">
  <h1>Pokémon FireRed Web</h1>
  <p><strong>在浏览器里重温关都，用现代节奏升级成长。</strong></p>
  <p>离线 mGBA 网页启动器 · 现代经验与徽章软上限 · 英／中双底座补丁</p>
  <p>
    <img alt="运行核心" src="https://img.shields.io/badge/GBA-EmulatorJS%20%2B%20mGBA-c93b2b">
    <img alt="技术栈" src="https://img.shields.io/badge/React%20%7C%20TypeScript%20%7C%20C-526d82">
    <img alt="版权边界" src="https://img.shields.io/badge/patches%20only-no%20ROMs-16866b">
  </p>
  <p><a href="../README.md">English</a> · 简体中文</p>
</div>

![Pokémon FireRed Web 浏览器实机画面](images/player.zh-CN.png)

### 🔥 原版手感，现代成长

- **打开浏览器就能玩。** 将 `.gba` 文件拖入 React 启动器，由自托管的 EmulatorJS 与 mGBA WebAssembly 本地运行——绝不上传文件，断网可用。
- **分级 ROM 校验。** 启动前校验压缩包、16 MB 容量与 GBA 头部 GameCode（`BPRE`），给出明确提示与处理路径，不再只报一句「无法识别」。
- **现代经验缩放与全队共享。** 纯整数 Q12 定点实现 `((2L+10)/(L+Lp+10))^2.5` 等级差缩放（不依赖浮点运算），后排队员自动获得 50% 经验，捕获给予经验，并保留训练家 1.5× 加成。
- **关都徽章等级软上限。** 锚定下一位道馆主／冠军王牌等级（`14 → 21 → 24 → 29 → 43 → 47 → 50 → 63 → 100`）；到达上限降为 `25%`，超出后从 `10%` 逐级折半（最低 `1%`），既防过度超级，也不硬锁等级。
- **现代育成便利。** 招式学习器可重复使用，努力值单项上限改为 252，营养剂取消 100 上限可拉满至 252——提供英文与简体中文两套干净的源码补丁。

EmulatorJS 与 mGBA 驱动离线浏览器运行时，React 与 TypeScript 构建启动器与本地校验，C 源码补丁分别适配 [`pret/pokefirered`](https://github.com/pret/pokefirered) 与 [`Xzonn/PretFRLG`](https://github.com/Xzonn/PretFRLG)。

### 🚀 快速开始

**启动网页端**（Node.js ≥ 20）：

```bash
git clone https://github.com/JasperRoc/pokemon-firered-web.git
cd pokemon-firered-web
npm install
npm run dev
```

打开本地 Vite 地址，拖入你自己的 `.gba` ROM 即可开玩。ROM 与存档全程留在本地浏览器。

**构建补丁 ROM**（可选，需安装 `arm-none-eabi-gcc`）：

```bash
# 英文底座（pret/pokefirered）
git clone https://github.com/pret/pokefirered.git vendor/pokefirered
cd vendor/pokefirered
git apply ../../patches/0001-modern-growth.patch
make MODERN=1 -j4
```

如需简体中文版，克隆 [`Xzonn/PretFRLG`](https://github.com/Xzonn/PretFRLG)（`chinese` 分支），应用 `patches/0002-modern-growth-chinese-base.patch` 后执行 `make MODERN=1 -j4`。`MODERN=1` 模式无需 `baserom.gba`。

### ⚙️ 成长机制一览

| 机制 | 原版火红（Gen 3） | 现代成长补丁 |
| --- | --- | --- |
| 基础经验 | `expYield × L / 7` | `expYield × L`（配合缩放与软上限调速） |
| 等级差缩放 | 无 | `((2L+10)/(L+Lp+10))^2.5`（Q12 纯整数） |
| 全队经验 | 仅参战者获得 | 全员获得（未参战后排 50%） |
| 捕获经验 | 无 | 捕获成功时发放（`getexp BS_TARGET`） |
| 训练家加成 | 1.5× | 1.5×（保留） |
| 徽章软上限 | 无 | `14 / 21 / 24 / 29 / 43 / 47 / 50 / 63 / 100` |
| 超限衰减 | 无 | 满上限 `25%`；超出后 `10% → 5% → 2% → 1%` |
| EV 与营养剂上限 | 单项 255 / 营养剂 100 | 单项 252 / 营养剂 252 |
| 招式学习器（TM） | 一次性消耗 | 可重复使用 |

常用工程命令：`npm run dev`、`npm run build`、`npm test`、`npm run typecheck`、`npm run lint`。

### ✨ 界面与曲线

| 本地导入与分级校验 | 等级差缩放与徽章软上限 |
| --- | --- |
| ![本地导入与校验](images/import.png) | ![现代成长曲线与徽章上限](images/growth.zh-CN.png) |

[补丁说明](../patches/README.md) · [架构方案](orchestration/10-pivot-emulator-romhack.md) · [补丁设计](orchestration/11-rom-patch-plan.md)

### 📌 使用边界

本仓库不包含任何 ROM、精灵图、音频或受版权保护的游戏素材，`.gba`、`.sav` 与 `vendor/` 均通过 `.gitignore` 严格隔离。执行 `npm run dev` 或 `npm run build` 时，脚本会将 EmulatorJS 与 mGBA 核心准备到 `packages/web/public/emulatorjs/`（首次需拉取 4.2.3 版的 `emulator.min.js` 与 `emulator.min.css`），之后可完全离线运行。补丁保留 GBA 原生界面，不包含 Gen 4+ 战斗重构（物特分离、妖精属性、薄荷、王冠等）。

### ⚖️ 免责声明

本项目为独立的爱好者与工程实践项目，与 Nintendo、Game Freak、Creatures Inc. 及 The Pokémon Company 无隶属或合作关系。仓库仅分发原创启动器代码、测试、文档与源码级 `.patch` 补丁；请使用合法持有的 ROM 或自行基于上游反汇编源码本地编译。

### 📄 致谢与许可

基于 [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS)（GPL-3.0）与 [mGBA](https://github.com/mgba-emu/mgba)（MPL-2.0）运行；补丁适配 [pret/pokefirered](https://github.com/pret/pokefirered) 与 [Xzonn/PretFRLG](https://github.com/Xzonn/PretFRLG)。各上游组件遵循其各自开源许可证。

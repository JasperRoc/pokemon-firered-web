<div align="center">
  <img src="docs/images/icon.png" width="92" alt="Pokémon FireRed Web">
  <h1>Pokémon FireRed Web</h1>
  <p><strong>Classic Kanto, right in your browser. Growth built for today.</strong></p>
  <p>Offline mGBA launcher · Modern EXP &amp; badge caps · English &amp; Chinese patches</p>
  <p>
    <img alt="Runtime" src="https://img.shields.io/badge/GBA-EmulatorJS%20%2B%20mGBA-c93b2b">
    <img alt="Stack" src="https://img.shields.io/badge/React%20%7C%20TypeScript%20%7C%20C-526d82">
    <img alt="IP Boundary" src="https://img.shields.io/badge/patches%20only-no%20ROMs-16866b">
  </p>
  <p>English · <a href="docs/README.zh-CN.md">简体中文</a></p>
</div>

![Pokémon FireRed Web running in browser](docs/images/player.png)

### 🔥 Classic FireRed, modernized growth

- **Play locally in the browser.** Drop a `.gba` file into the React launcher backed by self-hosted EmulatorJS and mGBA WebAssembly — zero uploads, works offline.
- **Graded ROM validation.** Checks archives, 16 MB size, and the GBA header GameCode (`BPRE`) before boot, giving clear recovery paths instead of opaque errors.
- **Modern EXP scaling &amp; full-party share.** Pure-integer Q12 `((2L+10)/(L+Lp+10))^2.5` level-gap scaling in C (no FPU needed), 50% EXP for bench party members, capture EXP, and trainer 1.5× bonus preserved.
- **Kanto badge soft level caps.** Anchored to each upcoming Gym and Champion ace (`14 → 21 → 24 → 29 → 43 → 47 → 50 → 63 → 100`) with smooth decay (`25%` at cap, `10%` halving down to `1%` above cap).
- **Modern training quality of life.** Reusable TMs, per-stat EV cap of 252, and vitamins raised to 252 — maintained as clean source patches for both English and Simplified Chinese bases.

EmulatorJS and mGBA power the offline browser runtime. React and TypeScript power the launcher and local validation. C patches target [`pret/pokefirered`](https://github.com/pret/pokefirered) and [`Xzonn/PretFRLG`](https://github.com/Xzonn/PretFRLG).

### 🚀 Get started

**Web launcher** (Node.js ≥ 20):

```bash
git clone https://github.com/JasperRoc/pokemon-firered-web.git
cd pokemon-firered-web
npm install
npm run dev
```

Open the local Vite URL and drop your own `.gba` ROM onto the page. Both the ROM and saves stay strictly in your browser.

**Build a patched ROM** (optional, requires `arm-none-eabi-gcc`):

```bash
# English base (pret/pokefirered)
git clone https://github.com/pret/pokefirered.git vendor/pokefirered
cd vendor/pokefirered
git apply ../../patches/0001-modern-growth.patch
make MODERN=1 -j4
```

For Simplified Chinese, clone [`Xzonn/PretFRLG`](https://github.com/Xzonn/PretFRLG) (`chinese` branch) and apply `patches/0002-modern-growth-chinese-base.patch` before running `make MODERN=1 -j4`. `MODERN=1` builds do not require a `baserom.gba`.

### ⚙️ Modern growth at a glance

| Mechanic | Vanilla FireRed (Gen 3) | Modern Growth Patch |
| --- | --- | --- |
| Base EXP | `expYield × L / 7` | `expYield × L` (paced by scaling &amp; caps) |
| Level-gap scaling | None | `((2L+10)/(L+Lp+10))^2.5` (Q12 integer) |
| Party EXP | Participants only | All party members (50% to bench) |
| Capture EXP | None | Granted on catch (`getexp BS_TARGET`) |
| Trainer battle bonus | 1.5× | 1.5× (preserved) |
| Badge soft level caps | None | `14 / 21 / 24 / 29 / 43 / 47 / 50 / 63 / 100` |
| Soft-cap decay | None | `25%` at cap; `10% → 5% → 2% → 1%` above |
| EV &amp; vitamin caps | 255 EV / 100 vitamin | 252 EV / 252 vitamin |
| TMs | Consumed on use | Reusable |

Common workspace commands: `npm run dev`, `npm run build`, `npm test`, `npm run typecheck`, and `npm run lint`.

### ✨ See it in action

| Offline ROM import &amp; validation | Level-gap scaling &amp; badge soft caps |
| --- | --- |
| ![ROM import and validation](docs/images/import.png) | ![Modern growth curve and badge caps](docs/images/growth.png) |

[Patches guide](patches/README.md) · [Architecture](docs/orchestration/10-pivot-emulator-romhack.md) · [Patch design](docs/orchestration/11-rom-patch-plan.md)

### 📌 Know the boundaries

No ROMs, sprites, audio, or copyrighted game assets live in this repository — `.gba`, `.sav`, and `vendor/` are excluded via `.gitignore`. `npm run dev` / `npm run build` stages EmulatorJS and the mGBA core into `packages/web/public/emulatorjs/` once (fetching `emulator.min.js` and `emulator.min.css` for v4.2.3), after which play works completely offline. The ROM patches preserve the native GBA UI; Gen 4+ battle rewrites (physical/special split, Fairy type, Mints, Bottle Caps) are outside the current scope.

### ⚖️ Disclaimer

This project is an independent fan and engineering effort, not affiliated with or endorsed by Nintendo, Game Freak, Creatures Inc., or The Pokémon Company. Only original launcher code, tests, documentation, and source-level `.patch` files are distributed here. Supply your own lawfully obtained ROM or compile locally from upstream decompilation sources.

### 📄 Credits &amp; License

Built with [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) and [mGBA](https://github.com/mgba-emu/mgba) (MPL-2.0). Patches target [pret/pokefirered](https://github.com/pret/pokefirered) and [Xzonn/PretFRLG](https://github.com/Xzonn/PretFRLG). Upstream components remain under their respective licenses.

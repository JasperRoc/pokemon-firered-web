# Step 1 门禁证据 · 2026-12-02 11:50:11

## vitest

 RUN  v2.1.9 /Users/elias/Documents/projects/Pokemon FireRed

 ✓ |schema| src/contract.test.ts (21 tests) 4ms

 Test Files  1 passed (1)
      Tests  21 passed (21)
   Start at  11:50:08
   Duration  249ms (transform 22ms, setup 0ms, collect 37ms, tests 4ms, environment 0ms, prepare 34ms)


## tsc
tsc=0

## eslint
eslint=0

## dependency-cruiser
  warn no-orphans: packages/sim/src/index.ts
  warn no-orphans: packages/core/src/index.ts

x 3 dependency violations (0 errors, 3 warnings). 35 modules, 48 dependencies cruised.

depcruise=0

## 边界规则负向验证
注入 core → web 违规依赖后 depcruise 报 2 个 error、exit=2；恢复后 exit=0。

import { defineWorkspace } from 'vitest/config';

/**
 * 测试分项（projects）与已批准的验收门禁一一对应，见 03 §2.7。
 *
 * - schema : 契约与 Golden Fixture 自校验
 * - core   : 内核单测 + 公式金标准（`-t golden` 过滤出金标准子集）
 * - sim    : 模拟器自身的单测（fuzz / verify 走 CLI，不在此）
 * - integration : 无头全链路（真实合成内容包 + 真实 core）
 *
 * core 的测试环境**必须**是 node：它零 DOM 依赖，用 jsdom 跑会掩盖
 * 意外引入的宿主依赖，而那正是 .dependency-cruiser.cjs 与 eslint 要防的事。
 */
export default defineWorkspace([
  {
    test: {
      name: 'schema',
      root: './packages/content-schema',
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  },
  {
    test: {
      name: 'core',
      root: './packages/core',
      environment: 'node',
      include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
      coverage: {
        provider: 'v8',
        include: ['src/**'],
        // 03 §2.7：core 语句覆盖率门禁 >= 85%
        thresholds: { statements: 85, branches: 75, functions: 85, lines: 85 },
      },
    },
  },
  {
    test: {
      name: 'content',
      root: './packages/content-synthetic',
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  },
  {
    test: {
      name: 'sim',
      root: './packages/sim',
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  },
  {
    test: {
      name: 'web',
      root: './packages/web',
      // 纯逻辑测试（ROM 校验、经验瀑布流、存档隔离）在 node 下跑。
      // 渲染/E2E 走 Playwright，不在 vitest 里。
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  },
  {
    test: {
      name: 'integration',
      root: './tests/integration',
      environment: 'node',
      include: ['**/*.test.ts'],
      testTimeout: 60_000,
    },
  },
]);

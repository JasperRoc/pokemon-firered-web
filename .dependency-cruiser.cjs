/**
 * 模块边界强制（CI 门禁）
 *
 * 已批准方案 03 §2.2 规定的单向依赖：
 *   web → core → content-schema
 *   sim → core + content-synthetic → content-schema
 *   content-schema → （无内部依赖）
 *
 * 其中最关键的一条是 **core 零 DOM / 零宿主依赖** —— 它使战斗与成长数学
 * 可以在 Node 里跑十万场平衡模拟。规则写在文档里不算强制，所以这里由
 * CI 机器强制。参见 03 §2.2 比较表第 8 项。
 */
module.exports = {
  forbidden: [
    {
      name: 'schema-is-a-leaf',
      severity: 'error',
      comment: 'content-schema 是契约叶子包，不得依赖任何其他工作区包。',
      from: { path: '^packages/content-schema' },
      to: { path: '^packages/(?!content-schema)' },
    },
    {
      name: 'core-only-depends-on-schema',
      severity: 'error',
      comment: 'core 只允许依赖 content-schema。它不得知道渲染、内容包或模拟器的存在。',
      from: { path: '^packages/core' },
      to: { path: '^packages/(?!core|content-schema)' },
    },
    {
      name: 'core-is-host-agnostic',
      severity: 'error',
      comment:
        'core 必须零 DOM / 零宿主依赖，否则无法在 Node 中做无头平衡模拟，' +
        '确定性也无从保证。浏览器 API 只能出现在 web 包。',
      from: { path: '^packages/core' },
      to: { dependencyTypes: ['core'], path: '^(dom|jsdom|happy-dom)$' },
    },
    {
      name: 'web-must-not-be-depended-on',
      severity: 'error',
      comment: 'web 是表现层终点，任何包都不得反向依赖它。',
      from: { pathNot: '^packages/web' },
      to: { path: '^packages/web' },
    },
    {
      name: 'content-packs-are-data-only',
      severity: 'error',
      comment:
        '内容包只提供数据，不得依赖 core 或 web —— 这保证内容包可被替换' +
        '（合成测试包 ↔ ROM 提取包），也保证脚本以纯数据分发。',
      from: { path: '^packages/content-synthetic' },
      to: { path: '^packages/(core|web|sim)' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      comment: '禁止循环依赖。',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      severity: 'warn',
      from: { orphan: true, pathNot: '\\.d\\.ts$|(^|/)(eslint|vitest|playwright)\\.config\\.' },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)dist/(?!.*\.d\.ts$)' },
    tsConfig: { fileName: 'tsconfig.depcruise.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};

import tseslint from 'typescript-eslint';

/**
 * 确定性强制规则。
 *
 * 已批准方案 03 §2.3：core 禁用 window / document / Math.random / Date.now。
 * 比较表第 8 项的裁决是「A 的禁用清单 + B 的 CI 强制」—— 清单在下面，
 * 强制靠这个配置 + .dependency-cruiser.cjs。
 *
 * 为什么重要：所有随机都必须走 Xoshiro128** 的命名流（battle / encounter /
 * shiny / ai / misc），否则存档里的 rngState 无法复现战斗，平衡模拟也无法
 * 跨次稳定。一次漏掉的 Math.random() 就足以破坏整个确定性保证。
 */
const DETERMINISM_RULES = {
  'no-restricted-properties': [
    'error',
    {
      object: 'Math',
      property: 'random',
      message:
        'core 内禁止 Math.random()。请使用注入的 Rng 命名流（rng.battle / rng.encounter / …），' +
        '否则战斗无法从存档的 rngState 复现。',
    },
    {
      object: 'Date',
      property: 'now',
      message:
        'core 内禁止 Date.now()。时间必须由调用方作为输入传入，否则同一存档 + 同一输入' +
        '会产生不同结果，确定性测试与平衡模拟都会失效。',
    },
    {
      object: 'performance',
      property: 'now',
      message: 'core 内禁止 performance.now()。它是宿主 API，且会破坏确定性。',
    },
  ],
  'no-restricted-globals': [
    'error',
    { name: 'window', message: 'core 必须零宿主依赖。浏览器 API 只能出现在 packages/web。' },
    { name: 'document', message: 'core 必须零宿主依赖。浏览器 API 只能出现在 packages/web。' },
    { name: 'localStorage', message: 'core 必须零宿主依赖。持久化由 web 层负责。' },
    { name: 'indexedDB', message: 'core 必须零宿主依赖。持久化由 web 层负责。' },
    { name: 'fetch', message: 'core 必须零宿主依赖。IO 由调用方负责。' },
  ],
  'no-restricted-syntax': [
    'error',
    {
      selector: "NewExpression[callee.name='Date'][arguments.length=0]",
      message: 'core 内禁止 new Date()（取当前时间）。时间必须作为输入传入。',
    },
  ],
};

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', '**/playwright-report/**', '**/*.d.ts', 'tsconfig.depcruise.json', '**/public/emulatorjs/**'] },

  // 基线：全仓库
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-console': 'off',
    },
  },

  // core 与 content-schema：确定性 + 零宿主依赖
  {
    files: ['packages/core/**/*.ts', 'packages/content-schema/**/*.ts'],
    rules: DETERMINISM_RULES,
  },

  // sim 同样要确定性（平衡模拟必须同种子可复现）
  {
    files: ['packages/sim/src/**/*.ts'],
    rules: {
      'no-restricted-properties': DETERMINISM_RULES['no-restricted-properties'],
    },
  },

  // 测试文件放宽
  {
    files: ['**/*.test.ts', '**/*.spec.ts', '**/tests/**/*.ts', 'e2e/**/*.ts'],
    rules: {
      'no-restricted-properties': 'off',
      'no-restricted-globals': 'off',
      'no-restricted-syntax': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
);

/**
 * 契约层入口。
 *
 * 这是 core 与 web 唯一的共同依据。Step 1 冻结本包之后，两个 worktree
 * （wt-core / wt-web）各自依赖它，任何接口变更都必须先改这里并跑通契约测试
 * —— 这是比较表第 40 项的裁决：把「接口漂移」从合并时才痛，变成测试立刻红。
 */
export * from './ruleset.js';
export * from './entities.js';
export * from './events.js';
export * from './save.js';
export * from './content-pack.js';

/**
 * @pkmn/core —— 纯内核。
 *
 * 约束（由 CI 强制，非口头约定）：
 *  - 零 DOM / 零宿主依赖（.dependency-cruiser.cjs + eslint.config.js）
 *  - 禁止 Math.random / Date.now / new Date()，时间与随机一律注入
 *  - 只依赖 @pkmn/content-schema
 *
 * Step 1 只冻结契约；本包由 Codex 在独立 worktree 实现。
 */
export const CORE_NOT_IMPLEMENTED = true;

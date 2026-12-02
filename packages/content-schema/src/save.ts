import { z } from 'zod';
import { PokemonInstanceSchema } from './entities.js';
import { GrowthRulesetConfigSchema, RulesetPresetIdSchema } from './ruleset.js';

/**
 * 存档契约。
 *
 * 三条来自设计评审、**提升为 P0/契约级**的要求（见 08 §1 遗漏边界场景）：
 *  1. `contentPackId` —— 测试包与火红包的地图/物种/剧情 Flag ID 完全不兼容。
 *     跨内容包读档会崩溃或静默损档。S1/S9 只能展示当前包的存档。
 *  2. `inBattle` —— 因为战斗是纯 reducer，回合中途天然可序列化，
 *     所以「战斗中存档」（原版做不到）是白给的体验改进。
 *  3. `rulesetHistory` —— Classic/Modern 可在游戏中随时切换且无损不回溯，
 *     切换日志用于区分「纯经典通关」与「混用通关」。
 *
 * `schemaVersion` + `migrations` 链 + checksum 的组合要求来自设计评审 P1-3：
 * 迁移前自动快照，校验失败一键回退，永不静默丢档。
 */

export const CURRENT_SAVE_VERSION = 1;

export const WorldStateSchema = z.object({
  mapId: z.string().min(1),
  x: z.number().int(),
  y: z.number().int(),
  facing: z.enum(['up', 'down', 'left', 'right']),
  /** 剧情 Flag：布尔（是否发生）与数字（计数器）共用一张表。 */
  flags: z.record(z.union([z.boolean(), z.number()])),
});
export type WorldState = z.infer<typeof WorldStateSchema>;

export const RulesetChangeSchema = z.object({
  changedAtPlayTimeMs: z.number().int().min(0),
  presetId: RulesetPresetIdSchema,
});
export type RulesetChange = z.infer<typeof RulesetChangeSchema>;

export const SaveGameSchema = z.object({
  schemaVersion: z.number().int().min(1),

  /**
   * **P0：存档必须绑定内容包。** 禁止跨包误载。
   * 例如 'synthetic' 与 'firered-us-1.1' 的存档互不可见。
   */
  contentPackId: z.string().min(1),
  /** 内容包版本；包升级后若地图/Flag 语义变更，需要提示玩家。 */
  contentPackVersion: z.string(),

  savedAtIso: z.string(),
  playTimeMs: z.number().int().min(0),

  ruleset: GrowthRulesetConfigSchema,
  rulesetHistory: z.array(RulesetChangeSchema),

  /** Xoshiro128** 的 4 个 32 位字；命名流各自的状态见 rngStreams。 */
  rngState: z.tuple([z.number().int(), z.number().int(), z.number().int(), z.number().int()]),
  /** 命名流分离（比较表第 7 项）：新增一次闪光判定不得平移战斗随机数。 */
  rngStreams: z.record(z.tuple([z.number().int(), z.number().int(), z.number().int(), z.number().int()])),

  world: WorldStateSchema,

  player: z.object({
    name: z.string(),
    gender: z.enum(['male', 'female']),
    money: z.number().int().min(0),
    badges: z.array(z.string()),
    fieldTools: z.array(z.string()),
  }),

  party: z.array(PokemonInstanceSchema).max(6),
  /** PC 盒子；null 表示空位。M1 可只实现 1 箱。 */
  pcBoxes: z.array(z.array(PokemonInstanceSchema.nullable())),
  bag: z.record(z.number().int().min(0)),

  /**
   * 战斗中存档（设计稿 §9.2 的 `⚔` 标记）。
   * 引擎是纯 reducer，回合中途状态可直接序列化，渲染层不持有权威状态。
   * 内容是不透明 JSON —— 其结构由 core 的 BattleState 定义，契约层不做约束，
   * 避免 schema 与战斗实现互相锁定。
   */
  inBattle: z.unknown().optional(),

  /** 校验和（内容哈希）。校验失败走回退流程而非静默加载。 */
  checksum: z.string(),
});
export type SaveGame = z.infer<typeof SaveGameSchema>;

/**
 * 迁移：v(n) → v(n+1) 的纯函数。
 * 每个版本必须同时提供迁移与回归测试（逐版本 + 全量历史 fixture 累积加载）。
 */
export type SaveMigration = (previous: unknown) => unknown;

/** 存档槽位标识（UI 展示用）。 */
export const SaveSlotSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['manual', 'auto']),
  label: z.string(),
  /** 槽位卡片上显示的内容包来源，用于置灰跨包存档。 */
  contentPackId: z.string().min(1),
});
export type SaveSlot = z.infer<typeof SaveSlotSchema>;

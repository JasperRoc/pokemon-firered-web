import { z } from 'zod';
import { StatKeySchema } from './ruleset.js';

/** 六维数值块。 */
export const StatBlockSchema = z.object({
  hp: z.number().int(),
  atk: z.number().int(),
  def: z.number().int(),
  spa: z.number().int(),
  spd: z.number().int(),
  spe: z.number().int(),
});
export type StatBlock = z.infer<typeof StatBlockSchema>;

export const GrowthRateSchema = z.enum([
  'erratic',
  'fast',
  'medium_fast',
  'medium_slow',
  'slow',
  'fluctuating',
]);
export type GrowthRate = z.infer<typeof GrowthRateSchema>;

export const MoveCategorySchema = z.enum(['physical', 'special', 'status']);
export type MoveCategory = z.infer<typeof MoveCategorySchema>;

export const StatusConditionSchema = z.enum(['none', 'psn', 'tox', 'brn', 'par', 'slp', 'frz']);
export type StatusCondition = z.infer<typeof StatusConditionSchema>;

/**
 * 属性。妖精属性在数据层**始终存在**，由 `ruleset.battle.fairyType` 决定是否启用
 * （G3 已拍板默认关闭）。把它留在枚举里是为了让相克表保持数据驱动、
 * 一个开关即可扩展，而不是日后改类型定义。
 */
export const PokemonTypeSchema = z.enum([
  'normal', 'fighting', 'flying', 'poison', 'ground', 'rock',
  'bug', 'ghost', 'steel', 'fire', 'water', 'grass',
  'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy',
]);
export type PokemonType = z.infer<typeof PokemonTypeSchema>;

export const NatureIdSchema = z.enum([
  'hardy', 'lonely', 'brave', 'adamant', 'naughty',
  'bold', 'docile', 'relaxed', 'impish', 'lax',
  'timid', 'hasty', 'serious', 'jolly', 'naive',
  'modest', 'mild', 'quiet', 'bashful', 'rash',
  'calm', 'gentle', 'sassy', 'careful', 'quirky',
]);
export type NatureId = z.infer<typeof NatureIdSchema>;

/** 单只宝可梦实例（存档中持久化）。 */
export const PokemonInstanceSchema = z.object({
  uid: z.string().min(1),
  speciesId: z.string().min(1),
  nickname: z.string().optional(),
  level: z.number().int().min(1).max(100),
  exp: z.number().int().min(0),
  currentHp: z.number().int().min(0),
  status: StatusConditionSchema,

  nature: NatureIdSchema,
  /** 薄荷覆盖：仅改能力修正，**保留原性格**（设计稿 §7 要求显示「固执 → 胆小」）。 */
  mintNature: NatureIdSchema.optional(),

  ivs: StatBlockSchema,
  /** 极限特训标记：生效时该项 IV 视作 31，**原始 IV 无损保留**。 */
  hyperTrained: z.record(StatKeySchema, z.boolean()),
  evs: StatBlockSchema,

  abilitySlot: z.union([z.literal(0), z.literal(1)]),
  moves: z
    .array(
      z.object({
        moveId: z.string().min(1),
        pp: z.number().int().min(0),
        maxPp: z.number().int().min(0),
      }),
    )
    .max(4),
  /** 支持免费无限次招式回忆（设计稿 §7）。 */
  relearnableMoveIds: z.array(z.string()),

  heldItemId: z.string().optional(),
  friendship: z.number().int().min(0).max(255),
  isOriginalTrainer: z.boolean(),
  caughtBallId: z.string(),
});
export type PokemonInstance = z.infer<typeof PokemonInstanceSchema>;

/**
 * 物种定义。
 *
 * 注意 `abilityIds` 最多 2 项且**无隐藏特性** —— 隐藏特性是 Gen5+ 才引入的，
 * 火红 ROM 数据表里不存在。这是设计评审 P1-1.3 纠正的事实错误，也是
 * 「特性胶囊」被延期到 M2 的原因（大量物种只有 1 个普通特性）。
 */
export const SpeciesDefSchema = z.object({
  id: z.string().min(1),
  nationalDexNo: z.number().int().min(1),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  baseStats: StatBlockSchema,
  /** 现代等级差缩放公式中的 b。 */
  baseExpYield: z.number().int().min(0),
  growthRate: GrowthRateSchema,
  /** 击败该物种给予的努力值。 */
  evYield: StatBlockSchema,
  abilityIds: z.array(z.string()).min(1).max(2),
  catchRate: z.number().int().min(0).max(255),
  baseFriendship: z.number().int().min(0).max(255),
  levelUpMoves: z.array(z.object({ level: z.number().int().min(0), moveId: z.string() })),
  teachableMoveIds: z.array(z.string()),
  evolutions: z.array(
    z.object({
      toSpeciesId: z.string(),
      method: z.enum(['level', 'stone', 'trade', 'friendship']),
      param: z.union([z.number().int(), z.string()]).optional(),
    }),
  ),
});
export type SpeciesDef = z.infer<typeof SpeciesDefSchema>;

export const MoveDefSchema = z.object({
  id: z.string().min(1),
  type: PokemonTypeSchema,
  /**
   * 招式自身的分类。`ruleset.battle.damageCategory === 'by_type'`（classic）时
   * 引擎改用属性推导分类，忽略此字段 —— 这就是 G3「物特分离可切换」的实现点。
   */
  category: MoveCategorySchema,
  power: z.number().int().min(0),
  /** null = 必定命中。 */
  accuracy: z.number().int().min(0).max(100).nullable(),
  pp: z.number().int().min(1),
  priority: z.number().int(),
  target: z.enum(['opponent', 'self', 'all_opponents', 'field']),
  effectId: z.string().optional(),
  effectChance: z.number().int().min(0).max(100).optional(),
});
export type MoveDef = z.infer<typeof MoveDefSchema>;

export const ItemDefSchema = z.object({
  id: z.string().min(1),
  pocket: z.enum(['items', 'balls', 'tms', 'berries', 'key']),
  price: z.number().int().min(0),
  /** 成长类道具的语义（经验糖果 / 神奇糖果 / 营养剂 / 羽毛 / 薄荷 / 王冠 / 树果）。 */
  growthEffect: z
    .discriminatedUnion('kind', [
      z.object({ kind: z.literal('exp_candy'), amount: z.number().int().min(1) }),
      z.object({ kind: z.literal('rare_candy') }),
      z.object({ kind: z.literal('vitamin'), stat: StatKeySchema, amount: z.number().int() }),
      z.object({ kind: z.literal('feather'), stat: StatKeySchema, amount: z.number().int() }),
      z.object({ kind: z.literal('ev_berry'), stat: StatKeySchema, amount: z.number().int() }),
      z.object({ kind: z.literal('mint'), nature: NatureIdSchema }),
      z.object({ kind: z.literal('bottle_cap'), allStats: z.boolean() }),
    ])
    .optional(),
});
export type ItemDef = z.infer<typeof ItemDefSchema>;

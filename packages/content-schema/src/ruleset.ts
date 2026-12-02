import { z } from 'zod';

/**
 * 成长规则集 —— 需求 #2「把等级成长机制改成现代宝可梦那样」的全部落点。
 *
 * 设计要点（03 §2.4、比较表第 37 项）：现代化是**一次配置**，不是一个分叉。
 * 所有成长参数收敛在这一个对象里，classic / modern 可在游戏中随时切换。
 *
 * 数值依据：`docs/orchestration/07-formula-reference.md`（101 组 CONFIRMED 向量）
 * 与 `09-formula-reconciliation.md`（核验后的 9 项口径修订）。
 *
 * ⚠ 三条不可违背的契约约束，来自核验：
 *  1. 倍率用**整数分数**（num/den），按固定顺序**逐步取整**。但取整规则按来源区分：
 *       - 原作经验链：用 RD（最接近整数、恰好 .5 向下，
 *         `RD(x,n,d)=floor((2*x*n+d-1)/(2*d))`）。Gen3 链用 F（floor）。
 *         反例：129×4915/4096 = 154.79 → RD 155，floor 会得 154（向量 #73/#74）。
 *       - 项目自定倍率（徽章上限衰减 capture 折扣 糖果衰减）：用 floor。
 *     全倍率合并后一次取整会与原作差 1（向量 #75：416 vs 417）。
 *     ⚠ 不可用 Math.round 代替 RD —— 它的 .5 行为相反。
 *  2. 资格判定（濒死 / Lv.100 / hard 上限 / 蛋）必须在 max(1,…) **之前**
 *     返回 0，否则 hard cap 永远给 1 点经验，不可能硬停。
 *  3. 原作行为（golden:orig）与项目再平衡（golden:project）**分开测试**，
 *     不能拿项目公式的自算结果证明「与原作一致」。
 */

/** 整数分数。所有经验/伤害倍率都必须用它，禁止浮点。 */
export const FracSchema = z.object({
  num: z.number().int().min(0),
  den: z.number().int().min(1),
});
export type Frac = z.infer<typeof FracSchema>;

export const StatKeySchema = z.enum(['hp', 'atk', 'def', 'spa', 'spd', 'spe']);
export type StatKey = z.infer<typeof StatKeySchema>;

export const SoftCapModeSchema = z.enum(['soft', 'hard', 'off']);
export type SoftCapMode = z.infer<typeof SoftCapModeSchema>;

/**
 * 经验公式变体。核验纠正了一个重要误解：**「Gen5 起一直缩放」是错的**。
 *  - gen3        : floor(b·L/7)，按参战数平分
 *  - gen5_quantized : 有缩放，但用定点量化 q(z)=floor(sqrt(z)·4096+0.5)
 *  - gen6_flat   : 平坦 floor(b·L/7)，**没有指数项、没有 +1**
 *  - gen7_scaled : floor(b·L/5) → 缩放 ((2L+10)/(L+Lp+10))^2.5 → +1
 * modern 预设使用 gen7_scaled。
 */
export const ExpFormulaSchema = z.enum(['gen3', 'gen5_quantized', 'gen6_flat', 'gen7_scaled']);
export type ExpFormula = z.infer<typeof ExpFormulaSchema>;

export const RulesetPresetIdSchema = z.enum([
  'modern_balanced',
  'modern_relaxed',
  'classic_gen3',
  'custom',
]);
export type RulesetPresetId = z.infer<typeof RulesetPresetIdSchema>;

/**
 * 徽章等级软上限（**项目自定机制，非原作**）。
 *
 * 表值锚定火红原版下一个挑战目标的王牌等级：小刚 大岩蛇 14、小霞 宝石海星 21、
 * 马志士 雷丘 24、莉佳 霸王花 29、阿桔/娜姿 43、夏伯 风速狗 47、坂木 钻角犀兽 50、
 * 联盟冠军 63。
 *
 * 衰减 C：Lp<cap → 1.00；Lp==cap → 0.25；Lp>cap → 0.10 × 0.5^(Lp-cap-1)。
 *
 * ⚠ 与 `exp` 的倍率分开：这是**项目再平衡**，不进原作 golden。且它由**独立的
 * 资格判定步骤**施加，不能与外层 max(1,…) 混用（见文件头约束 2）。
 */
export const LevelCapConfigSchema = z.object({
  mode: SoftCapModeSchema,
  /** 按徽章数索引（0 徽章 → 下标 0）。末项为殿堂后上限。 */
  byBadgeCount: z.array(z.number().int().min(1).max(100)).min(1),
  /** 以分数表示的系数，避免浮点。 */
  atCapFactor: FracSchema,
  overCapFactor: FracSchema,
  /** 每超出 1 级再乘的折半系数。 */
  overCapHalvingRate: FracSchema,
  /**
   * 神奇糖果（直接升 1 级）是否受上限约束。
   * 设计评审 P1-1.1：经验糖果被堵住了，但神奇糖果直接设等级会**完全绕过**
   * 经验衰减 —— v1 漏掉的新漏洞。
   */
  rareCandyRespectsCap: z.boolean(),
});
export type LevelCapConfig = z.infer<typeof LevelCapConfigSchema>;

export const ExpConfigSchema = z.object({
  formula: ExpFormulaSchema,

  /**
   * 训练家战的 a。野生恒为 1。
   * 核验 CONFIRMED：Gen1–6 训练家 3/2；**Gen7 起普通主系列取消，a=1**。
   * 因此 modern 取 1/1 是**还原现代**，不是偏离。
   * （注意：只能称「同一笔训练家基础收益减约 1/3」，不能称全流程经验也减 1/3。）
   */
  trainerMultiplier: FracSchema,

  /** 未参战队员是否获得经验（Gen6+ 学习装置 / Gen8 常驻）。 */
  partyShare: z.boolean(),
  /**
   * 未参战队员获得的比例。核验 CONFIRMED：Gen6 与 Gen8 均为 **1/2**，
   * 参战者各 100%，**不再按参战人数平分**。
   * ⚠ 1/2 是现代**基线**，不是额外削减。只有降到 1/2 以下才算项目再平衡。
   */
  benchRatio: FracSchema,

  /** 捕捉是否给经验（Gen6+）。 */
  captureGrantsExp: z.boolean(),
  /** 项目再平衡旋钮（非原作）：捕捉经验的额外折扣。 */
  captureMultiplier: FracSchema,

  /** 幸运蛋。Gen3 为 3/2；Gen7+ 的定点表示为 6144/4096（数值相同）。 */
  luckyEggMultiplier: FracSchema,

  /**
   * 亲密度 / 情感经验加成。核验 CONFIRMED 且纠正了我们的错误：
   *  - Gen6–USUM：独立 affection ≥ 50（2 心）；Gen6 f=6/5，Gen7 f=4915/4096
   *  - LGPE 起合并；SwSh / BDSP / SV 用 friendship ≥ 220，f=4915/4096
   *  - **Gen9 朱紫未移除该加成**（我们此前写「已移除」是错的）
   */
  friendshipBonus: z.object({
    enabled: z.boolean(),
    /** 现代（SwSh/SV）为 220；Gen6/7 的 affection 门槛为 50。 */
    threshold: z.number().int().min(0).max(255),
    multiplier: FracSchema,
    /** 读哪个字段：现代合并后为 friendship；旧世代为独立 affection。 */
    source: z.enum(['friendship', 'affection']),
  }),

  /** 非原训练家。同语言 3/2；异语言 Gen5 起 6963/4096。按**游戏语言**判定。 */
  tradeMultiplier: z.object({
    sameLanguage: FracSchema,
    differentLanguage: FracSchema,
  }),

  /**
   * 「已达等级进化条件但未进化」的加成。
   * 核验 CONFIRMED：**该机制真实存在**，Gen6+ v=4915/4096。
   *
   * 我们此前断言「不存在」是错的。M1 默认 `enabled: false` 是**明确的取舍**，
   * 不是「无此机制」—— 因为复合进化条件（时间/地点/性别/持有物/招式）的
   * 完整判定仍属 U2 UNCONFIRMED，M2 补。
   */
  unevolvedBonus: z.object({
    enabled: z.boolean(),
    multiplier: FracSchema,
  }),

  /** 经验糖果面额（固定经验，**不走战斗倍率链**；项目软上限另算）。 */
  candyValues: z.object({
    xs: z.number().int().min(0),
    s: z.number().int().min(0),
    m: z.number().int().min(0),
    l: z.number().int().min(0),
    xl: z.number().int().min(0),
  }),

  /**
   * Lv.1 的经验门槛。核验 CONFIRMED 的**真实冲突**：
   * pret Gen3 表为 1，现代公开表为 0。
   * classic=1 / modern=0，二者**不得混测**。
   */
  levelOneExpThreshold: z.number().int().min(0).max(1),
});
export type ExpConfig = z.infer<typeof ExpConfigSchema>;

export const EvConfigSchema = z.object({
  /**
   * 单项上限。核验 CONFIRMED：Gen3–5 **硬上限 255、有效 252**；
   * **Gen6+ 硬上限改为 252**。两者对 floor(EV/4) 的贡献相同。
   */
  perStatCap: z.number().int().min(0).max(255),
  totalCap: z.number().int().min(0),
  /** Gen3–7 营养剂止于 100；Gen8 起取消。 */
  vitaminCap: z.number().int().min(0).max(255),
  feathers: z.boolean(),
  berriesReduce: z.boolean(),
  /** 后排共享**完整 EV**（不乘 0.5），核验 CONFIRMED。 */
  benchShare: z.boolean(),
  /** 努力值/个体值是否在 UI 默认可见（设计稿 §7，Q2）。 */
  visibleInUI: z.boolean(),
});
export type EvConfig = z.infer<typeof EvConfigSchema>;

export const StatsConfigSchema = z.object({
  mintEnabled: z.boolean(),
  hyperTrainingEnabled: z.boolean(),
  /** 核验 CONFIRMED：Gen7/8 为 100，**Gen9 降到 50**。50 = Gen9 行为。 */
  hyperTrainingMinLevel: z.number().int().min(1).max(100),
});
export type StatsConfig = z.infer<typeof StatsConfigSchema>;

/**
 * 战斗规则。
 *
 * 核验提醒：物特分离、会心倍率、会心概率表、天气倍率是**四个独立差异**，
 * 「物特分离」一个开关**不足以**表达全部世代差异，所以这里分开声明。
 */
export const BattleConfigSchema = z.object({
  /** 'per_move' = Gen4+ 按招式分类；'by_type' = Gen3 按属性判定。G3 已拍板 modern 用 per_move。 */
  damageCategory: z.enum(['per_move', 'by_type']),
  /** 伤害主链。Gen3 与现代的修正顺序不同，不能只靠分类开关切换。 */
  damagePipeline: z.enum(['gen3', 'modern']),
  /** G3 已拍板：妖精属性默认关闭；相克表数据驱动，保留扩展位。 */
  fairyType: z.boolean(),
  /** Gen3–5 会心 ×2、Gen6+ ×3/2。 */
  critMultiplier: FracSchema,
  /**
   * 会心概率表（分母，按 stage 0..，末项封顶）。
   * Gen3={16,8,4,3,2}；Gen7+={24,8,2,1,1}。
   * 分母可取 1（= 必定会心），所以下限是 1 而非 2。
   */
  critDenominatorTable: z.array(z.number().int().min(1)),
  /** 招式克制提示（设计稿 §5.4，Q4）。classic 下默认关。 */
  showEffectivenessHint: z.boolean(),
});
export type BattleConfig = z.infer<typeof BattleConfigSchema>;

export const MovesConfigSchema = z.object({
  tmReusable: z.boolean(),
  freeMoveRelearner: z.boolean(),
  /** 取消 HM：野外招式改为关键道具/骑乘，不占招式栏。 */
  fieldToolsReplaceHm: z.boolean(),
});
export type MovesConfig = z.infer<typeof MovesConfigSchema>;

export const GrowthRulesetConfigSchema = z.object({
  presetId: RulesetPresetIdSchema,
  levelCap: LevelCapConfigSchema,
  exp: ExpConfigSchema,
  ev: EvConfigSchema,
  stats: StatsConfigSchema,
  battle: BattleConfigSchema,
  moves: MovesConfigSchema,
});
export type GrowthRulesetConfig = z.infer<typeof GrowthRulesetConfigSchema>;

/** 火红原版王牌等级锚定表，见 LevelCapConfigSchema 注释。 */
export const FRLG_BADGE_LEVEL_CAPS: readonly number[] = [
  14, 21, 24, 29, 43, 47, 50, 63, 100,
] as const;

/** 常用的整数分数常量，避免各处手写。 */
export const FRAC = {
  ONE: { num: 1, den: 1 },
  HALF: { num: 1, den: 2 },
  THREE_HALVES: { num: 3, den: 2 },
  /** 4915/4096 ≈ 1.19995，现代 v / f 的定点表示。 */
  MODERN_1_2: { num: 4915, den: 4096 },
  /** 6963/4096 ≈ 1.69995，异语言交换。 */
  MODERN_1_7: { num: 6963, den: 4096 },
  /** 6144/4096 = 1.5，Gen7+ 幸运蛋。 */
  MODERN_1_5: { num: 6144, den: 4096 },
  /** 项目软上限系数。 */
  CAP_AT: { num: 25, den: 100 },
  CAP_OVER: { num: 10, den: 100 },
  CAP_HALVE: { num: 1, den: 2 },
} as const satisfies Record<string, Frac>;

/** 现代均衡预设（默认）。这是需求 #2 的默认答案。 */
export function buildModernBalancedRuleset(): GrowthRulesetConfig {
  return {
    presetId: 'modern_balanced',
    levelCap: {
      mode: 'soft',
      byBadgeCount: [...FRLG_BADGE_LEVEL_CAPS],
      atCapFactor: FRAC.CAP_AT,
      overCapFactor: FRAC.CAP_OVER,
      overCapHalvingRate: FRAC.CAP_HALVE,
      rareCandyRespectsCap: true,
    },
    exp: {
      formula: 'gen7_scaled',
      trainerMultiplier: FRAC.ONE, // Gen7+ 取消训练家加成 —— 还原现代
      partyShare: true,
      benchRatio: FRAC.HALF, // 现代基线，不是额外削减
      captureGrantsExp: true,
      captureMultiplier: FRAC.ONE,
      luckyEggMultiplier: FRAC.MODERN_1_5,
      friendshipBonus: {
        enabled: true,
        threshold: 220, // SwSh / SV 的 friendship 门槛
        multiplier: FRAC.MODERN_1_2,
        source: 'friendship',
      },
      tradeMultiplier: { sameLanguage: FRAC.THREE_HALVES, differentLanguage: FRAC.MODERN_1_7 },
      // 机制真实存在（核验已确认），但复合进化条件仍属 U2，M1 刻意不启用。
      unevolvedBonus: { enabled: false, multiplier: FRAC.MODERN_1_2 },
      candyValues: { xs: 100, s: 800, m: 3000, l: 10000, xl: 30000 },
      levelOneExpThreshold: 0,
    },
    ev: {
      perStatCap: 252,
      totalCap: 510,
      vitaminCap: 252, // Gen8 起取消 100 上限
      feathers: true,
      berriesReduce: true,
      benchShare: true,
      visibleInUI: true,
    },
    stats: { mintEnabled: true, hyperTrainingEnabled: true, hyperTrainingMinLevel: 50 },
    battle: {
      damageCategory: 'per_move',
      damagePipeline: 'modern',
      fairyType: false, // G3 拍板关闭；数据驱动可开
      critMultiplier: FRAC.THREE_HALVES,
      critDenominatorTable: [24, 8, 2, 1, 1],
      showEffectivenessHint: true,
    },
    moves: { tmReusable: true, freeMoveRelearner: true, fieldToolsReplaceHm: true },
  };
}

/** 经典原版预设：还原 2004 年火红。 */
export function buildClassicRuleset(): GrowthRulesetConfig {
  return {
    presetId: 'classic_gen3',
    levelCap: {
      mode: 'off',
      byBadgeCount: [100],
      atCapFactor: FRAC.ONE,
      overCapFactor: FRAC.ONE,
      overCapHalvingRate: FRAC.ONE,
      rareCandyRespectsCap: false,
    },
    exp: {
      formula: 'gen3',
      trainerMultiplier: FRAC.THREE_HALVES,
      partyShare: false,
      benchRatio: { num: 0, den: 1 },
      captureGrantsExp: false,
      captureMultiplier: FRAC.ONE,
      luckyEggMultiplier: FRAC.THREE_HALVES,
      friendshipBonus: {
        enabled: false,
        threshold: 255,
        multiplier: FRAC.ONE,
        source: 'friendship',
      },
      tradeMultiplier: { sameLanguage: FRAC.THREE_HALVES, differentLanguage: FRAC.THREE_HALVES },
      unevolvedBonus: { enabled: false, multiplier: FRAC.ONE },
      candyValues: { xs: 0, s: 0, m: 0, l: 0, xl: 0 },
      levelOneExpThreshold: 1, // pret Gen3 原始表
    },
    ev: {
      perStatCap: 255,
      totalCap: 510,
      vitaminCap: 100,
      feathers: false,
      berriesReduce: false, // FRLG 无减 EV 树果用途（Emerald 才加）
      benchShare: false,
      visibleInUI: false,
    },
    stats: { mintEnabled: false, hyperTrainingEnabled: false, hyperTrainingMinLevel: 100 },
    battle: {
      damageCategory: 'by_type',
      damagePipeline: 'gen3',
      fairyType: false,
      critMultiplier: { num: 2, den: 1 },
      critDenominatorTable: [16, 8, 4, 3, 2],
      showEffectivenessHint: false,
    },
    moves: { tmReusable: false, freeMoveRelearner: false, fieldToolsReplaceHm: false },
  };
}

/** 现代休闲预设：现代成长但不设等级上限。 */
export function buildModernRelaxedRuleset(): GrowthRulesetConfig {
  const base = buildModernBalancedRuleset();
  return {
    ...base,
    presetId: 'modern_relaxed',
    levelCap: { ...base.levelCap, mode: 'off', byBadgeCount: [100] },
  };
}

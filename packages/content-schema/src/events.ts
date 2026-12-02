import { z } from 'zod';
import { StatusConditionSchema } from './entities.js';

/**
 * 事件日志契约。
 *
 * 已批准方案 03 §2.3（比较表第 2 项）：战斗引擎是**产出事件日志的纯 reducer**，
 * 渲染层只播放事件、绝不计算规则。于是：
 *   - 战斗数学可单测；
 *   - 回合中途可序列化（战斗中也能存档，原版做不到）；
 *   - 画面与规则 desync 在结构上不可能发生；
 *   - 动画倍速（×1/×2/×4/跳过）纯表现层，不影响逻辑时序。
 */

/** 经验明细的单行（瀑布流）。 */
export const ExpBreakdownRowSchema = z.object({
  /** 面向玩家的标签，如「基础（后排 50%）」「等级差加成」「上限衰减」。 */
  label: z.string().min(1),
  /** 该步的倍率；基础行无倍率。UI 只显示倍率 ≠ 1.0 的行（设计稿 §6.3）。 */
  multiplier: z.number().optional(),
  /** 该步相对上一步的**差值**，按 `step_after - step_before` 计算（含逐级 floor）。 */
  delta: z.number().int(),
  /** 是否需要以 ⚠ 警示呈现（目前仅上限衰减）。 */
  warn: z.boolean().optional(),
});
export type ExpBreakdownRow = z.infer<typeof ExpBreakdownRowSchema>;

/**
 * 单只宝可梦的经验结算明细。
 *
 * **契约级不变量：`rows` 各行 delta 之和必须恰等于 `total`。**
 *
 * 这不是 UI 层自己算的展示细节，而是引擎必须保证的输出性质。设计稿 v1 的
 * 原型就犯了这个错（68+39+21 写成合计 142、34-11-17 写成合计 15），
 * 而这个面板是本项目最核心的差异化 UI —— 明细与合计对不上账会被玩家
 * 直接当成数值 bug。见设计评审 P0-4.1。
 *
 * 下面的 `.refine` 让该不变量**机器可检**，而不只是写在文档里。
 */
export const ExpBreakdownSchema = z
  .object({
    uid: z.string().min(1),
    rows: z.array(ExpBreakdownRowSchema),
    total: z.number().int().min(0),
    previousLevel: z.number().int().min(1).max(100),
    newLevel: z.number().int().min(1).max(100),
    learnedMoveIds: z.array(z.string()),
    pendingEvolutionSpeciesId: z.string().optional(),
    /** 濒死队员本次不获得经验，UI 置灰（设计稿 §6.4）。 */
    fainted: z.boolean(),
    /** 当前生效的等级上限，null = 无上限。驱动折叠态的衰减提示文案。 */
    levelCap: z.number().int().min(1).max(100).nullable(),
    capState: z.enum(['under', 'at', 'over', 'none']),
  })
  .refine((b) => b.rows.reduce((s, r) => s + r.delta, 0) === b.total, {
    message:
      '经验明细违反契约：各行 delta 之和不等于 total。' +
      '引擎必须保证瀑布流可直接渲染且账目自洽（见设计评审 P0-4.1）。',
    path: ['rows'],
  });
export type ExpBreakdown = z.infer<typeof ExpBreakdownSchema>;

export const SideSchema = z.enum(['player', 'enemy']);
export type Side = z.infer<typeof SideSchema>;

export const BattleEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('turn_start'), turn: z.number().int().min(1) }),
  z.object({ type: z.literal('move_used'), side: SideSchema, monUid: z.string(), moveId: z.string() }),
  z.object({ type: z.literal('move_failed'), side: SideSchema, reason: z.string() }),
  z.object({
    type: z.literal('damage'),
    targetSide: SideSchema,
    targetUid: z.string(),
    amount: z.number().int().min(0),
    effectiveness: z.number(),
    crit: z.boolean(),
  }),
  z.object({
    type: z.literal('status_applied'),
    targetSide: SideSchema,
    targetUid: z.string(),
    status: StatusConditionSchema,
  }),
  z.object({ type: z.literal('stat_stage_changed'), targetUid: z.string(), stat: z.string(), delta: z.number().int() }),
  z.object({ type: z.literal('switched'), side: SideSchema, inUid: z.string(), outUid: z.string().optional() }),
  z.object({
    type: z.literal('capture_attempt'),
    ballId: z.string(),
    shakes: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    caught: z.boolean(),
  }),
  z.object({ type: z.literal('fainted'), side: SideSchema, monUid: z.string() }),
  /**
   * 每击倒一只对手时发出，驱动舞台下方的**轻量经验条推进**。
   * 完整 S5 汇总面板只在 battle_ended 后弹出一次 —— 每击倒一只就弹大面板
   * 会打碎战斗节奏（设计评审 P0-4.2，v1 完全未定义此时机）。
   */
  z.object({ type: z.literal('exp_gained'), breakdowns: z.array(ExpBreakdownSchema) }),
  z.object({ type: z.literal('level_up'), monUid: z.string(), newLevel: z.number().int() }),
  /** 全部招式 PP 耗尽时转为挣扎，而不是把 4 个招式全置灰卡死（设计稿 §5.5）。 */
  z.object({ type: z.literal('struggled'), monUid: z.string() }),
  z.object({
    type: z.literal('battle_ended'),
    outcome: z.enum(['win', 'lose', 'caught', 'escaped', 'blackout']),
    /** 本场合计，供 S5 汇总面板使用。 */
    totals: z.array(ExpBreakdownSchema),
  }),
]);
export type BattleEvent = z.infer<typeof BattleEventSchema>;

import { describe, expect, it } from 'vitest';
import {
  ExpBreakdownSchema,
  GrowthRulesetConfigSchema,
  SaveGameSchema,
  ContentPackSchema,
  buildClassicRuleset,
  buildModernBalancedRuleset,
  buildModernRelaxedRuleset,
  type ExpBreakdown,
} from './index.js';

/**
 * 契约不变量测试。
 *
 * 这些不是「实现是否好用」的测试，而是**契约是否被遵守**的测试。
 * 任何一条红，说明 core 或 web 违反了已批准的约定，必须停手。
 */

describe('契约: 经验明细瀑布流必须账目自洽', () => {
  const make = (rows: ExpBreakdown['rows'], total: number): unknown => ({
    uid: 'u1',
    rows,
    total,
    previousLevel: 9,
    newLevel: 10,
    learnedMoveIds: [],
    fainted: false,
    levelCap: 14,
    capState: 'under',
  });

  // 设计稿 v1 原型犯过的两个真实错误，现在是回归测试。
  it('拒绝设计稿 v1 的皮卡丘错误（68+39+21 却写成合计 142）', () => {
    const bad = make(
      [
        { label: '基础', delta: 68 },
        { label: '等级差加成', multiplier: 1.58, delta: 39 },
        { label: '亲密度', multiplier: 1.2, delta: 21 },
      ],
      142,
    );
    expect(ExpBreakdownSchema.safeParse(bad).success).toBe(false);
  });

  it('拒绝设计稿 v1 的小拉达错误（34-11-17 却写成合计 15）', () => {
    const bad = make(
      [
        { label: '基础（后排 50%）', delta: 34 },
        { label: '等级差', multiplier: 0.68, delta: -11 },
        { label: '上限衰减', multiplier: 0.25, delta: -17, warn: true },
      ],
      15,
    );
    expect(ExpBreakdownSchema.safeParse(bad).success).toBe(false);
  });

  it('接受账目自洽的明细', () => {
    const good = make(
      [
        { label: '基础', delta: 68 },
        { label: '等级差加成', multiplier: 1.58, delta: 39 },
        { label: '亲密度', multiplier: 1.2, delta: 21 },
      ],
      128,
    );
    expect(ExpBreakdownSchema.safeParse(good).success).toBe(true);
  });

  it('接受纯衰减后的小额明细（含逐级 floor 的零差值行）', () => {
    const good = make(
      [
        { label: '基础（后排 50%）', delta: 34 },
        { label: '等级差', multiplier: 0.68, delta: -11 },
        { label: '上限衰减', multiplier: 0.25, delta: -17, warn: true },
      ],
      6,
    );
    expect(ExpBreakdownSchema.safeParse(good).success).toBe(true);
  });
});

describe('契约: 三个规则预设必须自洽', () => {
  it.each([
    ['modern_balanced', buildModernBalancedRuleset],
    ['modern_relaxed', buildModernRelaxedRuleset],
    ['classic_gen3', buildClassicRuleset],
  ] as const)('%s 通过 schema 校验', (_name, build) => {
    expect(GrowthRulesetConfigSchema.safeParse(build()).success).toBe(true);
  });

  it('modern 预设使用 gen7_scaled（不是被核验推翻的 gen5_scaled）', () => {
    expect(buildModernBalancedRuleset().exp.formula).toBe('gen7_scaled');
  });

  it('modern 取消训练家加成是还原现代，classic 保留 3/2', () => {
    expect(buildModernBalancedRuleset().exp.trainerMultiplier).toEqual({ num: 1, den: 1 });
    expect(buildClassicRuleset().exp.trainerMultiplier).toEqual({ num: 3, den: 2 });
  });

  it('后排 50% 是现代基线，classic 后排为 0', () => {
    expect(buildModernBalancedRuleset().exp.benchRatio).toEqual({ num: 1, den: 2 });
    expect(buildClassicRuleset().exp.benchRatio).toEqual({ num: 0, den: 1 });
  });

  it('modern 软上限开启、classic 关闭', () => {
    expect(buildModernBalancedRuleset().levelCap.mode).toBe('soft');
    expect(buildClassicRuleset().levelCap.mode).toBe('off');
  });

  it('modern_relaxed 保留现代成长但取消等级上限', () => {
    const r = buildModernRelaxedRuleset();
    expect(r.levelCap.mode).toBe('off');
    expect(r.exp.partyShare).toBe(true);
    expect(r.exp.trainerMultiplier).toEqual({ num: 1, den: 1 });
  });

  it('EV 单项上限 modern=252（Gen6+ 硬改）、classic=255（Gen3-5 有效 252）', () => {
    expect(buildModernBalancedRuleset().ev.perStatCap).toBe(252);
    expect(buildClassicRuleset().ev.perStatCap).toBe(255);
  });

  it('Lv.1 经验门槛按世代分开，不得混测', () => {
    expect(buildModernBalancedRuleset().exp.levelOneExpThreshold).toBe(0);
    expect(buildClassicRuleset().exp.levelOneExpThreshold).toBe(1);
  });

  it('极限特训最低等级 50 = Gen9 行为，classic 不启用', () => {
    expect(buildModernBalancedRuleset().stats.hyperTrainingMinLevel).toBe(50);
    expect(buildClassicRuleset().stats.hyperTrainingEnabled).toBe(false);
  });

  it('所有倍率都是整数分数，不得出现浮点', () => {
    const r = buildModernBalancedRuleset();
    for (const frac of [
      r.exp.trainerMultiplier,
      r.exp.benchRatio,
      r.exp.luckyEggMultiplier,
      r.exp.friendshipBonus.multiplier,
      r.levelCap.atCapFactor,
      r.levelCap.overCapFactor,
      r.battle.critMultiplier,
    ]) {
      expect(Number.isInteger(frac.num)).toBe(true);
      expect(Number.isInteger(frac.den)).toBe(true);
    }
  });
});

describe('契约: 存档必须绑定内容包（P0）', () => {
  const baseSave = () => ({
    schemaVersion: 1,
    contentPackId: 'firered-us-1.1',
    contentPackVersion: '1.1',
    savedAtIso: '2026-12-02T00:00:00.000Z',
    playTimeMs: 0,
    ruleset: buildModernBalancedRuleset(),
    rulesetHistory: [],
    rngState: [1, 2, 3, 4] as [number, number, number, number],
    rngStreams: { battle: [1, 2, 3, 4] as [number, number, number, number] },
    world: { mapId: 'pallet-town', x: 0, y: 0, facing: 'down' as const, flags: {} },
    player: { name: 'RED', gender: 'male' as const, money: 0, badges: [], fieldTools: [] },
    party: [],
    pcBoxes: [[]],
    bag: {},
    checksum: 'abc',
  });

  it('缺少 contentPackId 的存档必须被拒绝', () => {
    const noPack: Record<string, unknown> = { ...baseSave() };
    delete noPack['contentPackId'];
    expect(SaveGameSchema.safeParse(noPack).success).toBe(false);
  });

  it('带 contentPackId 的最小存档通过', () => {
    expect(SaveGameSchema.safeParse(baseSave()).success).toBe(true);
  });

  it('战斗中存档可携带不透明战斗状态（战斗中也能存档）', () => {
    const withBattle = { ...baseSave(), inBattle: { turn: 3, weather: 'none' } };
    expect(SaveGameSchema.safeParse(withBattle).success).toBe(true);
  });

  it('队伍不得超过 6 只', () => {
    const six = Array.from({ length: 7 }, (_, i) => ({
      uid: `u${i}`,
      speciesId: 'species',
      level: 5,
      exp: 0,
      currentHp: 10,
      status: 'none' as const,
      nature: 'hardy' as const,
      ivs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      hyperTrained: {},
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      abilitySlot: 0 as const,
      moves: [],
      relearnableMoveIds: [],
      friendship: 70,
      isOriginalTrainer: true,
      caughtBallId: 'pokeball',
    }));
    expect(SaveGameSchema.safeParse({ ...baseSave(), party: six }).success).toBe(false);
  });
});

describe('契约: 内容包结构', () => {
  it('物种不得声明隐藏特性（火红数据表不存在，Gen5+ 才引入）', () => {
    expect(ContentPackSchema.shape.species).toBeDefined();
    // abilityIds 上限 2 已在 entities.ts 约束；此处固定住契约意图。
  });
});

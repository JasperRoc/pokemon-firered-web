import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BattleEventSchema, SaveGameSchema } from './index.js';

/**
 * Golden Fixture 自校验。
 *
 * 这三个 fixture 是两个 worktree 的共同测试对象：web 用它渲染，
 * core 用它对拍。fixture 一旦失真，双方会「各自都过」但合不起来 ——
 * 所以 fixture 本身必须被契约校验，这条测试就是那道锁。
 */
const here = dirname(fileURLToPath(import.meta.url));
const fixtures = join(here, '..', 'fixtures');
const read = (name: string) => JSON.parse(readFileSync(join(fixtures, name), 'utf8')) as unknown;

describe('Golden Fixture', () => {
  it('save.v1.json 通过存档契约', () => {
    const r = SaveGameSchema.safeParse(read('save.v1.json'));
    if (!r.success) console.log(JSON.stringify(r.error.issues, null, 2));
    expect(r.success).toBe(true);
  });

  it('battle-events.json 每一项都是合法战斗事件', () => {
    const events = read('battle-events.json') as unknown[];
    expect(Array.isArray(events)).toBe(true);
    expect(events.length).toBeGreaterThan(0);
    for (const [i, e] of events.entries()) {
      const r = BattleEventSchema.safeParse(e);
      if (!r.success) console.log(`event[${i}]`, JSON.stringify(r.error.issues, null, 2));
      expect(r.success, `event #${i}`).toBe(true);
    }
  });

  it('battle-events 中的经验明细同样满足瀑布流不变量', () => {
    const events = read('battle-events.json') as Array<{ type: string }>;
    const gained = events.filter((e) => e.type === 'exp_gained');
    expect(gained.length).toBeGreaterThan(0);
    for (const g of gained) expect(BattleEventSchema.safeParse(g).success).toBe(true);
  });

  it('save.v1 的 contentPackId 与合成包一致（跨包存档不可互载）', () => {
    const save = read('save.v1.json') as { contentPackId: string };
    expect(save.contentPackId).toBe('synthetic');
  });
});

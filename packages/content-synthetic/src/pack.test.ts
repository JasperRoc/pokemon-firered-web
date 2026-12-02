import { describe, expect, it } from 'vitest';
import { ContentPackSchema } from '@pkmn/content-schema';
import { SYNTHETIC_PACK } from './pack.js';

/**
 * 合成包必须通过契约，且**引用完整** —— 后者是 content:validate 的职责，
 * 但这里放一条最小守卫，确保合成包本身不会因为改名而悄悄断链。
 */
describe('合成测试包', () => {
  it('通过内容包契约', () => {
    const r = ContentPackSchema.safeParse(SYNTHETIC_PACK);
    if (!r.success) console.log(JSON.stringify(r.error.issues.slice(0, 5), null, 2));
    expect(r.success).toBe(true);
  });

  it('所有引用完整：招式 / 物种 / 地图 / 训练家 / 道具', () => {
    const speciesIds = new Set(SYNTHETIC_PACK.species.map((s) => s.id));
    const moveIds = new Set(SYNTHETIC_PACK.moves.map((m) => m.id));
    const mapIds = new Set(SYNTHETIC_PACK.maps.map((m) => m.id));
    const scriptIds = new Set(SYNTHETIC_PACK.scripts.map((s) => s.id));
    const itemIds = new Set(SYNTHETIC_PACK.items.map((i) => i.id));

    for (const s of SYNTHETIC_PACK.species) {
      for (const m of s.levelUpMoves) expect(moveIds, `${s.id} 的 ${m.moveId}`).toContain(m.moveId);
      for (const e of s.evolutions) expect(speciesIds, `${s.id} 进化到`).toContain(e.toSpeciesId);
    }
    for (const t of SYNTHETIC_PACK.trainers) {
      for (const p of t.party) expect(speciesIds, `${t.id} 队伍`).toContain(p.speciesId);
    }
    for (const e of SYNTHETIC_PACK.encounters) {
      expect(mapIds, `${e.id} 所在地图`).toContain(e.mapId);
      for (const slot of e.slots) expect(speciesIds, `${e.id} 遭遇`).toContain(slot.speciesId);
    }
    for (const map of SYNTHETIC_PACK.maps) {
      for (const c of map.connections) expect(mapIds, `${map.id} 连接`).toContain(c.targetMapId);
      for (const o of map.objects) if (o.scriptId) expect(scriptIds, `${map.id} 物件脚本`).toContain(o.scriptId);
    }
    expect(mapIds).toContain(SYNTHETIC_PACK.entryMapId);
    for (const script of SYNTHETIC_PACK.scripts) {
      for (const ins of script.body) {
        if (ins.op === 'giveItem') expect(itemIds, `${script.id} 给道具`).toContain(ins.itemId);
        if (ins.op === 'givePokemon') expect(speciesIds, `${script.id} 给宝可梦`).toContain(ins.speciesId);
        if (ins.op === 'startBattle') expect(SYNTHETIC_PACK.trainers.map((t) => t.id)).toContain(ins.trainerId);
      }
    }
  });

  it('名称映射覆盖全部物种与招式（UI 不允许出现裸 ID）', () => {
    for (const s of SYNTHETIC_PACK.species) expect(SYNTHETIC_PACK.nameMap.species[s.id], s.id).toBeTruthy();
    for (const m of SYNTHETIC_PACK.moves) expect(SYNTHETIC_PACK.nameMap.moves[m.id], m.id).toBeTruthy();
  });
});

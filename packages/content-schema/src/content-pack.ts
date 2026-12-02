import { z } from 'zod';
import { ItemDefSchema, MoveDefSchema, PokemonTypeSchema, SpeciesDefSchema } from './entities.js';

/**
 * 内容包契约 —— 引擎与素材的边界。
 *
 * 已批准范围（04 §2）：用户选择使用火红原版素材（纯个人自用、不分发），
 * 素材由**用户自备 ROM** 经本地导入器提取，产物落在 gitignore 目录，
 * 永不入库、永不部署。仓库只保留一个合成测试包以保证 CI 无 ROM 也能全绿。
 *
 * 于是运行时存在两种来源完全不同的内容包，但**消费格式完全相同**：
 *   1. synthetic        —— 仓库内原创极小包，用于单测/集成/E2E
 *   2. firered-us-1.x   —— 用户本地导入器从 ROM 提取，永不入库
 * 导入器必须产出与合成包**相同的中间格式**（比较表第 15 项），
 * 这样「从原创包迁移到 ROM 包」不是架构变更，而是换一份数据。
 */

/**
 * 名词本地化表（设计稿 §0.1）。
 *
 * 这是评审给出的低成本高收益方案：把**可枚举名词**译成中文，让 React UI
 * 全中文，只有 NPC 剧情对白保持 ROM 原版英文。避免「对 RATTATA 使用 经验糖果」
 * 这种强烈割裂感。
 *
 * 关键约束：该表**属于内容包层**，不硬编码在 web。它是我们自己编写的翻译
 * 数据，**不从 ROM 提取**，因此没有逆向风险；M1 约 30 物种 / 55 招式。
 */
export const LocalizedNameTableSchema = z.object({
  locale: z.literal('zh-Hans'),
  species: z.record(z.string()),
  moves: z.record(z.string()),
  abilities: z.record(z.string()),
  items: z.record(z.string()),
  types: z.record(z.string()),
  maps: z.record(z.string()),
  trainers: z.record(z.string()).optional(),
});
export type LocalizedNameTable = z.infer<typeof LocalizedNameTableSchema>;

/** 属性相克倍率表，数据驱动（G3：妖精属性默认关闭但保留扩展位）。 */
export const TypeChartSchema = z.object({
  /** 攻击方属性 → 防御方属性 → 倍率。缺省为 1。 */
  byAttackingType: z.record(PokemonTypeSchema, z.record(PokemonTypeSchema, z.number())),
});
export type TypeChart = z.infer<typeof TypeChartSchema>;

export const EncounterSlotSchema = z.object({
  speciesId: z.string().min(1),
  minLevel: z.number().int().min(1).max(100),
  maxLevel: z.number().int().min(1).max(100),
  weight: z.number().int().min(1),
});

/** 遭遇表。导入器从 ROM 的野生遭遇数据直接转换。 */
export const EncounterTableSchema = z.object({
  id: z.string().min(1),
  mapId: z.string().min(1),
  /** 草丛 / 水面 / 洞窟 等。 */
  kind: z.string().min(1),
  slots: z.array(EncounterSlotSchema).min(1),
  /** 每步触发概率的分母（如 187.5 ≈ 1/187.5）。 */
  rateDenominator: z.number().min(1),
});
export type EncounterTable = z.infer<typeof EncounterTableSchema>;

export const TrainerDefSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  /** 胜后奖金基数、AI 等级等由引擎解释。 */
  classId: z.string(),
  aiFlags: z.array(z.string()),
  party: z
    .array(
      z.object({
        speciesId: z.string().min(1),
        level: z.number().int().min(1).max(100),
        moveIds: z.array(z.string()).max(4).optional(),
      }),
    )
    .min(1),
  /** 是否可重复挑战（道馆馆主战后不可）。 */
  rematchable: z.boolean(),
});
export type TrainerDef = z.infer<typeof TrainerDefSchema>;

/**
 * 地图。M1 用 Tiled 编辑 `.tmj`，`content:build` 编译成此结构。
 * 导入器把 ROM 的地图头/连接/传送点/事件转换成**同一结构**。
 */
export const MapDefSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  width: z.number().int().min(1),
  height: z.number().int().min(1),
  /** 16×16 瓦片。 */
  tileSize: z.literal(16),
  layers: z.array(
    z.object({
      kind: z.enum(['visual', 'collision', 'behavior']),
      /** 压缩后的瓦片索引（RLE 或扁平数组），由 web 层解码。 */
      data: z.union([z.array(z.number().int()), z.string()]),
    }),
  ),
  connections: z.array(
    z.object({
      direction: z.enum(['north', 'south', 'east', 'west']),
      targetMapId: z.string().min(1),
      /** 目标地图上的对接偏移。 */
      offset: z.number().int(),
    }),
  ),
  warps: z.array(
    z.object({
      x: z.number().int(),
      y: z.number().int(),
      targetMapId: z.string().min(1),
      targetX: z.number().int(),
      targetY: z.number().int(),
    }),
  ),
  /** 物件（NPC、道具球、路牌）。脚本以 id 引用。 */
  objects: z.array(
    z.object({
      id: z.string().min(1),
      kind: z.enum(['npc', 'item', 'sign', 'trigger']),
      x: z.number().int(),
      y: z.number().int(),
      facing: z.enum(['up', 'down', 'left', 'right']),
      scriptId: z.string().optional(),
      spriteId: z.string().optional(),
    }),
  ),
  encounterTableIds: z.array(z.string()),
  musicId: z.string().optional(),
});
export type MapDef = z.infer<typeof MapDefSchema>;

/**
 * 脚本指令集（声明式，可序列化，无 eval）。
 *
 * 比较表第 11 项裁决采纳了方案 A 的做法：JSON 指令集 + 显式栈 + 可序列化 pc。
 * 理由：generator 协程是代码，无法随内容包分发，与「内容包纯数据」原则冲突。
 *
 * 04 §3.3 的另一项改进：ROM 的 XSE 字节码**不做反编译翻译**，而是实现成
 * 第二个脚本后端，与本 JSON 后端共用同一套挂起/存档机制：
 *   ScriptBackend = JsonScriptBackend | XseScriptBackend
 * 零翻译损失、可逐指令增量支持、遇到未实现指令 fail-fast。
 */
export const ScriptInstructionSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('dialogue'), text: z.string() }),
  z.object({
    op: z.literal('choice'),
    prompt: z.string(),
    options: z.array(z.object({ label: z.string(), then: z.string().min(1) })),
  }),
  z.object({ op: z.literal('ifFlag'), flag: z.string(), then: z.string() }),
  z.object({ op: z.literal('ifNotFlag'), flag: z.string(), then: z.string() }),
  z.object({ op: z.literal('setFlag'), flag: z.string(), value: z.union([z.boolean(), z.number()]) }),
  z.object({ op: z.literal('givePokemon'), speciesId: z.string(), level: z.number().int().min(1).max(100) }),
  z.object({ op: z.literal('giveItem'), itemId: z.string(), quantity: z.number().int().min(1) }),
  z.object({ op: z.literal('startBattle'), trainerId: z.string() }),
  z.object({ op: z.literal('healParty') }),
  z.object({ op: z.literal('warp'), mapId: z.string(), x: z.number().int(), y: z.number().int() }),
  z.object({ op: z.literal('unlockLevelCap') }),
  z.object({ op: z.literal('end') }),
]);
export type ScriptInstruction = z.infer<typeof ScriptInstructionSchema>;

export const ScriptDefSchema = z.object({
  id: z.string().min(1),
  body: z.array(ScriptInstructionSchema),
});
export type ScriptDef = z.infer<typeof ScriptDefSchema>;

export const ContentPackSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  version: z.string(),
  formatVersion: z.literal(1),
  /** 'synthetic' 进仓库；'user-imported' 只在用户本机，永不入库。 */
  sourceType: z.enum(['synthetic', 'user-imported']),
  licenseNotice: z.string(),
  entryMapId: z.string().min(1),

  species: z.array(SpeciesDefSchema),
  moves: z.array(MoveDefSchema),
  items: z.array(ItemDefSchema),
  maps: z.array(MapDefSchema),
  encounters: z.array(EncounterTableSchema),
  trainers: z.array(TrainerDefSchema),
  scripts: z.array(ScriptDefSchema),
  typeChart: TypeChartSchema,
  nameMap: LocalizedNameTableSchema,
});
export type ContentPack = z.infer<typeof ContentPackSchema>;

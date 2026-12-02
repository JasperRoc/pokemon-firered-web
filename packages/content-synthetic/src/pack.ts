import type { ContentPack, TypeChart } from '@pkmn/content-schema';

/**
 * 合成测试包 —— 完全原创的内容，仅供单测 / 集成 / E2E。
 *
 * **它不是可玩内容。** 只有 5 只原创生物、8 个招式、2 张图。它存在的唯一理由
 * 是把「CI 没有 ROM 也必须全绿」变成现实（04 §2）。
 *
 * 关键设计：其**结构与 ROM 导入器产出的内容包完全相同**，所以「换成真实火红
 * 素材」是换一份数据，不是改架构（比较表第 15 项）。数值上也刻意对齐火红第一章
 * 的形状（御三家三选一、1 号道路级野生、一个岩石道馆馆主），使平衡工作可迁移。
 *
 * 名字全部原创，避免任何版权风险。
 */

const typeChart: TypeChart = {
  byAttackingType: {
    normal: { rock: 0.5, ghost: 0, steel: 0.5 },
    fire: { grass: 2, ice: 2, bug: 2, steel: 2, fire: 0.5, water: 0.5, rock: 0.5, dragon: 0.5 },
    water: { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
    grass: {
      water: 2, ground: 2, rock: 2,
      fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5,
    },
    electric: { water: 2, flying: 2, electric: 0.5, grass: 0.5, dragon: 0.5, ground: 0 },
    rock: { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
    // 以下用于合成包的对手：尽量保持简单
    fighting: { normal: 2, rock: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, ghost: 0 },
    ground: { fire: 2, electric: 2, poison: 2, rock: 2, grass: 0.5, bug: 0.5, flying: 0 },
    ice: { grass: 2, ground: 2, flying: 2, dragon: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
    bug: { grass: 2, psychic: 2, dark: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5 },
    poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
    flying: { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
    ghost: { psychic: 2, ghost: 2, normal: 0, dark: 0.5 },
    dragon: { dragon: 2, steel: 0.5 },
    dark: { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
    steel: { ice: 2, rock: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
    fairy: { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 },
  },
};

export const SYNTHETIC_PACK: ContentPack = {
  id: 'synthetic',
  name: '合成测试包',
  version: '0.1.0',
  formatVersion: 1,
  sourceType: 'synthetic',
  licenseNotice: '全部内容原创，仅用于测试。不是可玩内容。',
  entryMapId: 'test-town',

  species: [
    {
      id: 'emberling',
      nationalDexNo: 1,
      types: ['fire'],
      baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 },
      baseExpYield: 62,
      growthRate: 'medium_slow',
      evYield: { hp: 0, atk: 0, def: 0, spa: 1, spd: 0, spe: 0 },
      abilityIds: ['blaze'],
      catchRate: 45,
      baseFriendship: 70,
      levelUpMoves: [
        { level: 1, moveId: 'tackle' },
        { level: 1, moveId: 'growl' },
        { level: 7, moveId: 'ember' },
        { level: 13, moveId: 'quick-attack' },
      ],
      teachableMoveIds: ['ember', 'tackle', 'quick-attack'],
      evolutions: [{ toSpeciesId: 'embermaw', method: 'level', param: 16 }],
    },
    {
      id: 'embermaw',
      nationalDexNo: 2,
      types: ['fire'],
      baseStats: { hp: 58, atk: 64, def: 58, spa: 80, spd: 65, spe: 80 },
      baseExpYield: 142,
      growthRate: 'medium_slow',
      evYield: { hp: 0, atk: 0, def: 0, spa: 2, spd: 0, spe: 0 },
      abilityIds: ['blaze'],
      catchRate: 45,
      baseFriendship: 70,
      levelUpMoves: [{ level: 1, moveId: 'ember' }],
      teachableMoveIds: ['ember'],
      evolutions: [],
    },
    {
      id: 'aquapup',
      nationalDexNo: 3,
      types: ['water'],
      baseStats: { hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43 },
      baseExpYield: 63,
      growthRate: 'medium_slow',
      evYield: { hp: 0, atk: 0, def: 1, spa: 0, spd: 0, spe: 0 },
      abilityIds: ['torrent'],
      catchRate: 45,
      baseFriendship: 70,
      levelUpMoves: [
        { level: 1, moveId: 'tackle' },
        { level: 1, moveId: 'growl' },
        { level: 7, moveId: 'water-gun' },
      ],
      teachableMoveIds: ['water-gun', 'tackle'],
      evolutions: [],
    },
    {
      id: 'leafbud',
      nationalDexNo: 4,
      types: ['grass'],
      baseStats: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 },
      baseExpYield: 64,
      growthRate: 'medium_slow',
      evYield: { hp: 0, atk: 0, def: 0, spa: 1, spd: 0, spe: 0 },
      abilityIds: ['overgrow'],
      catchRate: 45,
      baseFriendship: 70,
      levelUpMoves: [
        { level: 1, moveId: 'tackle' },
        { level: 1, moveId: 'growl' },
        { level: 7, moveId: 'vine-whip' },
      ],
      teachableMoveIds: ['vine-whip', 'tackle'],
      evolutions: [],
    },
    {
      id: 'pebblit',
      nationalDexNo: 5,
      types: ['rock', 'ground'],
      baseStats: { hp: 40, atk: 80, def: 100, spa: 30, spd: 30, spe: 20 },
      baseExpYield: 73,
      growthRate: 'medium_slow',
      evYield: { hp: 0, atk: 0, def: 1, spa: 0, spd: 0, spe: 0 },
      abilityIds: ['sturdy'],
      catchRate: 255,
      baseFriendship: 70,
      levelUpMoves: [
        { level: 1, moveId: 'tackle' },
        { level: 9, moveId: 'rock-throw' },
      ],
      teachableMoveIds: ['rock-throw', 'tackle'],
      evolutions: [],
    },
  ],

  moves: [
    {
      id: 'tackle', type: 'normal', category: 'physical', power: 40, accuracy: 100,
      pp: 35, priority: 0, target: 'opponent',
    },
    {
      id: 'growl', type: 'normal', category: 'status', power: 0, accuracy: 100,
      pp: 40, priority: 0, target: 'all_opponents', effectId: 'lower-attack',
    },
    {
      id: 'ember', type: 'fire', category: 'special', power: 40, accuracy: 100,
      pp: 25, priority: 0, target: 'opponent', effectId: 'burn', effectChance: 10,
    },
    {
      id: 'water-gun', type: 'water', category: 'special', power: 40, accuracy: 100,
      pp: 25, priority: 0, target: 'opponent',
    },
    {
      id: 'vine-whip', type: 'grass', category: 'physical', power: 45, accuracy: 100,
      pp: 25, priority: 0, target: 'opponent',
    },
    {
      id: 'quick-attack', type: 'normal', category: 'physical', power: 40, accuracy: 100,
      pp: 30, priority: 1, target: 'opponent',
    },
    {
      id: 'rock-throw', type: 'rock', category: 'physical', power: 50, accuracy: 90,
      pp: 15, priority: 0, target: 'opponent',
    },
    {
      id: 'struggle', type: 'normal', category: 'physical', power: 50, accuracy: null,
      pp: 1, priority: 0, target: 'opponent',
    },
  ],

  items: [
    { id: 'potion', pocket: 'items', price: 300 },
    { id: 'pokeball', pocket: 'balls', price: 200 },
    { id: 'exp-candy-xs', pocket: 'items', price: 0, growthEffect: { kind: 'exp_candy', amount: 100 } },
    { id: 'rare-candy', pocket: 'items', price: 0, growthEffect: { kind: 'rare_candy' } },
    { id: 'silver-crown', pocket: 'items', price: 0, growthEffect: { kind: 'bottle_cap', allStats: false } },
  ],

  maps: [
    {
      id: 'test-town',
      name: '测试镇',
      width: 20,
      height: 18,
      tileSize: 16,
      layers: [
        { kind: 'visual', data: [] },
        { kind: 'collision', data: [] },
        { kind: 'behavior', data: [] },
      ],
      connections: [{ direction: 'north', targetMapId: 'test-route', offset: 0 }],
      warps: [],
      objects: [
        { id: 'npc-lab', kind: 'npc', x: 6, y: 4, facing: 'down', scriptId: 'give-starter' },
      ],
      encounterTableIds: [],
    },
    {
      id: 'test-route',
      name: '测试道路',
      width: 20,
      height: 20,
      tileSize: 16,
      layers: [
        { kind: 'visual', data: [] },
        { kind: 'collision', data: [] },
        { kind: 'behavior', data: [] },
      ],
      connections: [{ direction: 'south', targetMapId: 'test-town', offset: 0 }],
      warps: [],
      objects: [],
      encounterTableIds: ['route-grass'],
    },
  ],

  encounters: [
    {
      id: 'route-grass',
      mapId: 'test-route',
      kind: 'grass',
      rateDenominator: 187.5,
      slots: [
        { speciesId: 'pebblit', minLevel: 3, maxLevel: 5, weight: 70 },
        { speciesId: 'emberling', minLevel: 2, maxLevel: 4, weight: 30 },
      ],
    },
  ],

  trainers: [
    {
      id: 'gym-leader-brock-standin',
      name: '石原',
      classId: 'gym-leader',
      aiFlags: ['basic', 'prefer-effective'],
      rematchable: false,
      party: [
        { speciesId: 'pebblit', level: 12 },
        { speciesId: 'pebblit', level: 14 },
      ],
    },
  ],

  scripts: [
    {
      id: 'give-starter',
      body: [
        { op: 'dialogue', text: '这只是一份测试内容。' },
        { op: 'givePokemon', speciesId: 'emberling', level: 5 },
        { op: 'setFlag', flag: 'gotStarter', value: true },
        { op: 'end' },
      ],
    },
  ],

  typeChart,

  nameMap: {
    locale: 'zh-Hans',
    species: {
      emberling: '炽芽兽',
      embermaw: '炎牙兽',
      aquapup: '水泡犬',
      leafbud: '叶芽苗',
      pebblit: '碎石怪',
    },
    moves: {
      tackle: '撞击',
      growl: '叫声',
      ember: '火花',
      'water-gun': '水枪',
      'vine-whip': '藤鞭',
      'quick-attack': '电光一闪',
      'rock-throw': '落石',
      struggle: '挣扎',
    },
    abilities: { blaze: '猛火', torrent: '激流', overgrow: '茂盛', sturdy: '结实' },
    items: {
      potion: '伤药',
      pokeball: '精灵球',
      'exp-candy-xs': '经验糖果XS',
      'rare-candy': '神奇糖果',
      'silver-crown': '银色王冠',
    },
    types: {
      normal: '一般', fighting: '格斗', flying: '飞行', poison: '毒', ground: '地面',
      rock: '岩石', bug: '虫', ghost: '幽灵', steel: '钢', fire: '火', water: '水',
      grass: '草', electric: '电', psychic: '超能力', ice: '冰', dragon: '龙',
      dark: '恶', fairy: '妖精',
    },
    maps: { 'test-town': '测试镇', 'test-route': '测试道路' },
    trainers: { 'gym-leader-brock-standin': '馆主 石原' },
  },
};

export function loadSyntheticPack(): ContentPack {
  return JSON.parse(JSON.stringify(SYNTHETIC_PACK)) as ContentPack;
}

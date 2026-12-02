import type { ContentPack } from '@pkmn/content-schema';

/**
 * 合成测试包 —— 原创内容，仅供单测 / 集成 / E2E。
 *
 * 它不是可玩内容：只有几只原创生物、几个招式、两张图。作用是把「CI 没有 ROM
 * 也必须全绿」这条硬性要求变成现实（04 §2）。
 *
 * 注意：ROM 导入器产出的内容包与这里**结构完全相同**，只是数据来源不同，
 * 所以「换成真实火红素材」是换一份数据，不是改架构（比较表第 15 项）。
 */
export const SYNTHETIC_PACK_ID = 'synthetic';

export function loadSyntheticPack(): ContentPack {
  throw new Error('Step 1 尚未构建合成内容包；由主控在 Step 2B 完成。');
}

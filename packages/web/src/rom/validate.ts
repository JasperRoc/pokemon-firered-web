/**
 * ROM 文件校验 —— 设计稿 §1.3 的分级错误态。
 *
 * 这是用户在首屏遇到的第一个东西，也是最容易劝退人的地方。评审给的具体要求：
 * 非技术用户最高频的三个错误是「拖了压缩包」「拖了叶绿」「拖了汉化改版」，
 * 原本都只会得到一句泛化的「不认识」。这里用 GBA 头部 GameCode（偏移 0xAC）
 * 把它们区分开，每种都给一条能往前走的路。
 *
 * 纯函数、无 DOM 依赖（除了入参是 Uint8Array），因此可以单测。
 */

export const FRLG_ROM_SIZE = 16 * 1024 * 1024; // 16 MB

/** GBA 卡带头部 GameCode 的偏移。 */
export const GAME_CODE_OFFSET = 0xac;
export const GAME_CODE_LENGTH = 4;

export type RomCheckResult =
  | { kind: 'ok'; gameCode: string; sha256: string }
  | { kind: 'archive'; extension: string }
  | { kind: 'wrong-size'; actualSize: number }
  | { kind: 'wrong-game'; gameCode: string; gameName: string }
  | { kind: 'unknown'; gameCode: string; sha256: string };

/** 已知 GameCode 的可读名。只用于文案，不用于放行决策。 */
const GAME_CODE_NAMES: Record<string, string> = {
  BPRE: '火红',
  BPGE: '叶绿',
  BPEE: '绿宝石',
  BPEE_: '绿宝石',
  AXVE: '红宝石',
  AXPE: '蓝宝石',
};

const ARCHIVE_EXTENSIONS = new Set(['zip', '7z', 'rar', 'gz', 'tar']);

export function extensionOf(fileName: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(fileName.trim());
  return m?.[1]?.toLowerCase() ?? '';
}

/** 读取 GameCode（4 个 ASCII 字节）。越界时返回空串。 */
export function readGameCode(bytes: Uint8Array): string {
  if (bytes.length < GAME_CODE_OFFSET + GAME_CODE_LENGTH) return '';
  let out = '';
  for (let i = 0; i < GAME_CODE_LENGTH; i++) {
    const b = bytes[GAME_CODE_OFFSET + i];
    if (b === undefined || b === 0) break;
    out += String.fromCharCode(b);
  }
  return out;
}

/**
 * 分级校验。
 *
 * 顺序很重要：先看扩展名（压缩包最常见，且不必读内容），再看大小
 * （16 MB 是硬门槛，防止把超大文件整个读进内存），最后看 GameCode。
 *
 * `knownHashes` 是经校验的版本白名单（美版 v1.0 / v1.1 的 SHA-256）。
 * 传空集时表示「只做结构校验、不做版本白名单」—— 用于测试与开发；
 * 真实导入必须传白名单，否则「汉化改版」会被放行。
 */
export function classifyRomFile(input: {
  fileName: string;
  bytes: Uint8Array;
  sha256: string;
  knownHashes: ReadonlySet<string>;
}): RomCheckResult {
  const { fileName, bytes, sha256, knownHashes } = input;
  const ext = extensionOf(fileName);

  if (ARCHIVE_EXTENSIONS.has(ext)) {
    return { kind: 'archive', extension: ext };
  }

  if (bytes.length !== FRLG_ROM_SIZE) {
    return { kind: 'wrong-size', actualSize: bytes.length };
  }

  const gameCode = readGameCode(bytes);

  if (gameCode !== 'BPRE') {
    return {
      kind: 'wrong-game',
      gameCode,
      gameName: GAME_CODE_NAMES[gameCode] ?? '未知',
    };
  }

  if (knownHashes.size > 0 && !knownHashes.has(sha256.toLowerCase())) {
    // GameCode 是火红，但哈希不在白名单 —— 典型是汉化改版或非美版原版。
    return { kind: 'unknown', gameCode, sha256 };
  }

  return { kind: 'ok', gameCode, sha256 };
}

/** 面向玩家的文案。与设计稿 §1.3 的表一一对应。 */
export function describeRomResult(r: RomCheckResult): { title: string; detail: string } {
  switch (r.kind) {
    case 'ok':
      return { title: '已识别', detail: `火红 ROM（${r.gameCode}）` };
    case 'archive':
      return {
        title: '这是压缩包',
        detail: `请先解压出里面的 .gba 文件（16 MB）后再导入。`,
      };
    case 'wrong-size':
      return {
        title: '文件大小不对',
        detail: `该文件不是有效的 GBA ROM（应为 16 MB，实际 ${(r.actualSize / 1024 / 1024).toFixed(1)} MB）。`,
      };
    case 'wrong-game':
      return {
        title: r.gameName === '未知' ? '无法识别该 ROM 文件' : `检测到这是《${r.gameName}》`,
        detail:
          r.gameName === '未知'
            ? '目前仅支持《火红》美版 v1.0 / v1.1。'
            : '目前仅支持《火红》美版 v1.0 / v1.1。',
      };
    case 'unknown':
      return {
        title: '这个火红版本暂不支持',
        detail:
          '检测到这可能是汉化版或改版 ROM，数据位置与原版不同，暂无法解析。' +
          `请使用未修改的美版原版 v1.0 / v1.1。（SHA-256 前 16 位：${r.sha256.slice(0, 16)}）`,
      };
  }
}

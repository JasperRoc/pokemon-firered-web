import { describe, expect, it } from 'vitest';
import { classifyRomFile, describeRomResult, readGameCode, FRLG_ROM_SIZE, GAME_CODE_OFFSET } from './validate.js';

/** 造一个带指定 GameCode 的 16 MB 假 ROM。 */
function fakeRom(gameCode: string, size = FRLG_ROM_SIZE): Uint8Array {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < gameCode.length && i < 4; i++) {
    bytes[GAME_CODE_OFFSET + i] = gameCode.charCodeAt(i);
  }
  return bytes;
}

const HASH = 'a'.repeat(64);
const KNOWN = new Set([HASH]);

describe('ROM 分级校验（设计稿 §1.3）', () => {
  it('读取 GameCode', () => {
    expect(readGameCode(fakeRom('BPRE'))).toBe('BPRE');
  });

  it('合法火红原版放行', () => {
    const r = classifyRomFile({ fileName: 'firered.gba', bytes: fakeRom('BPRE'), sha256: HASH, knownHashes: KNOWN });
    expect(r.kind).toBe('ok');
  });

  it('压缩包优先于其他判断（最常见错误）', () => {
    for (const ext of ['zip', '7z', 'rar']) {
      const r = classifyRomFile({
        fileName: `fire.${ext}`, bytes: fakeRom('BPRE'), sha256: HASH, knownHashes: KNOWN,
      });
      expect(r.kind).toBe('archive');
      if (r.kind === 'archive') expect(r.extension).toBe(ext);
    }
  });

  it('大小不对给出实际大小', () => {
    const r = classifyRomFile({
      fileName: 'x.gba', bytes: fakeRom('BPRE', 8 * 1024 * 1024), sha256: HASH, knownHashes: KNOWN,
    });
    expect(r.kind).toBe('wrong-size');
    if (r.kind === 'wrong-size') expect(r.actualSize).toBe(8 * 1024 * 1024);
  });

  it('叶绿被识别为叶绿而不是泛化的「不认识」', () => {
    const r = classifyRomFile({ fileName: 'leaf.gba', bytes: fakeRom('BPGE'), sha256: HASH, knownHashes: KNOWN });
    expect(r.kind).toBe('wrong-game');
    if (r.kind === 'wrong-game') expect(r.gameName).toBe('叶绿');
    expect(describeRomResult(r).title).toContain('叶绿');
  });

  it('GameCode 是火红但哈希不在白名单 → 判定为汉化/改版', () => {
    const r = classifyRomFile({
      fileName: 'fr.gba', bytes: fakeRom('BPRE'), sha256: 'b'.repeat(64), knownHashes: KNOWN,
    });
    expect(r.kind).toBe('unknown');
  });

  it('空白名单表示只做结构校验（开发/测试用）', () => {
    const r = classifyRomFile({
      fileName: 'fr.gba', bytes: fakeRom('BPRE'), sha256: 'b'.repeat(64), knownHashes: new Set(),
    });
    expect(r.kind).toBe('ok');
  });

  it('每种结果都有面向玩家的文案，且不含占位符', () => {
    const samples = [
      classifyRomFile({ fileName: 'a.zip', bytes: fakeRom('BPRE'), sha256: HASH, knownHashes: KNOWN }),
      classifyRomFile({ fileName: 'a.gba', bytes: fakeRom('BPRE', 100), sha256: HASH, knownHashes: KNOWN }),
      classifyRomFile({ fileName: 'a.gba', bytes: fakeRom('BPGE'), sha256: HASH, knownHashes: KNOWN }),
      classifyRomFile({ fileName: 'a.gba', bytes: fakeRom('BPRE'), sha256: 'b'.repeat(64), knownHashes: KNOWN }),
    ];
    for (const s of samples) {
      const text = describeRomResult(s);
      expect(text.title.length).toBeGreaterThan(0);
      expect(text.detail).not.toContain('XX');
    }
  });
});

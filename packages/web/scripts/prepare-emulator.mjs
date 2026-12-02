/**
 * 把 EmulatorJS 的运行时文件复制进 public/，实现**自托管、离线可用**。
 *
 * 为什么不走 CDN：本项目对用户的承诺是「断网也能用、不上传任何文件」。
 * 从第三方 CDN 拉模拟器核心会让这条承诺打折扣，也会让离线预览失效。
 *
 * 只复制 mGBA 一个核心（GBA 唯一需要），避免把几十个核心塞进产物。
 */
import { cpSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const nm = join(root, 'node_modules', '@emulatorjs');

const out = join(here, '..', 'public', 'emulatorjs');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'data', 'cores'), { recursive: true });

cpSync(join(nm, 'emulatorjs', 'data'), join(out, 'data'), { recursive: true });

const mgbaDir = join(nm, 'core-mgba');
for (const f of readdirSync(mgbaDir)) {
  if (f.endsWith('.data')) copyFileSync(join(mgbaDir, f), join(out, 'data', 'cores', f));
}

console.log('[prepare-emulator] 已复制 EmulatorJS 运行时与 mGBA 核心到 public/emulatorjs');

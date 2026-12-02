import { useRef, useState } from 'react';
import { classifyRomFile, describeRomResult, type RomCheckResult } from '../rom/validate.js';

/**
 * S0 · ROM 导入。
 *
 * 设计稿 §1 与评审 P0-3/P1-4 的落地，且现在是**真实通路**（战略调整后，
 * 校验通过即交给 EmulatorJS 运行，不再需要自建素材提取器）：
 *  - 三条信任承诺外露、不折叠；「断网也能用」是最直白的零上传证明。
 *  - 第三条承诺**提前暴露**预期：仅支持美版原版、对白为英文。
 *  - 每种错误至少两条出路，**没有死路**。
 *  - 文件选择器不写死 accept=".gba"（iOS Safari 会把 .gba 置灰）。
 *
 * 校验逻辑见 rom/validate.ts，有单测覆盖。
 */

type Phase = { kind: 'idle' } | { kind: 'error'; result: RomCheckResult } | { kind: 'checking' };

export function ImportScreen({ onRomReady }: { onRomReady?: (file: File) => void }): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const [drag, setDrag] = useState(false);
  const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

  async function handleFile(file: File): Promise<void> {
    setPhase({ kind: 'checking' });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const sha256 = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    // 空白名单 = 只做结构校验（GameCode / 大小 / 压缩包），不做版本白名单。
    // 版本白名单待用户提供 ROM 后按实际 SHA-256 固化。
    const result = classifyRomFile({ fileName: file.name, bytes, sha256, knownHashes: new Set() });

    if (result.kind !== 'ok') {
      setPhase({ kind: 'error', result });
      return;
    }

    setPhase({ kind: 'idle' });
    onRomReady?.(file);
  }

  const onPick = () => inputRef.current?.click();

  return (
    <main className="screen">
      <h1>Pokémon FireRed Web</h1>

      <p>这个版本需要你自己的《火红》ROM 文件。</p>

      <div
        className={`dropzone${drag ? ' drag' : ''}`}
        role="button"
        tabIndex={0}
        onClick={onPick}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files[0];
          if (f) void handleFile(f);
        }}
      >
        {phase.kind === 'checking'
          ? '正在校验…'
          : isTouch
            ? '点击选择 .gba 文件'
            : '把 .gba 文件拖到这里，或点击选择'}
      </div>

      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
        }}
      />

      <ul className="trust">
        <li>全程在浏览器本地运行，断网也能用，绝不上传文件</li>
        <li>ROM 与存档都只留在本机，可随时清除</li>
        <li>仅支持美版原版 v1.0 / v1.1（16 MB .gba，剧情对白为英文）</li>
      </ul>

      {phase.kind === 'error' && (
        <div className="panel" style={{ display: 'grid', gap: 12 }}>
          <div className="error-box">
            <strong>{describeRomResult(phase.result).title}</strong>
            <p className="small dim" style={{ marginTop: 4 }}>
              {describeRomResult(phase.result).detail}
            </p>
          </div>
          {/* 每条错误态都留前面的路 —— 不允许死路 */}
          <div className="row wrap">
            <button className="primary" onClick={() => setPhase({ kind: 'idle' })}>
              重新选择文件
            </button>
            <button className="ghost" onClick={() => setPhase({ kind: 'idle' })}>
              查看支持的版本
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

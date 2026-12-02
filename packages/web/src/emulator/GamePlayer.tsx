import { useEffect, useRef } from 'react';

/**
 * 在浏览器里运行真实 GBA ROM（EmulatorJS + mGBA 核心）。
 *
 * 这是战略调整（docs/orchestration/10）的核心：不再重写引擎，而是让原版
 * ROM 原样运行。素材、地图、对白、音乐、151 只数据、全部剧情都在 ROM 里，
 * 保真度 100%。
 *
 * 要点：
 *  - ROM 以 Blob URL 交给模拟器，**全程在本机内存中**，没有任何上传。
 *  - 运行时文件自托管在 /emulatorjs/（见 scripts/prepare-emulator.mjs），
 *    不依赖第三方 CDN，断网也能用。
 *  - EJS_threads=false：多线程核心需要 COOP/COEP 响应头，静态托管难以保证；
 *    单线程 mGBA 足够跑 GBA，且部署零特殊要求。
 */

// EmulatorJS 通过 window 上的全局变量配置，没有类型定义。
type EjsWindow = Window & Record<string, unknown>;

const LOADER_ERROR_KEY = '__ejs_loader_attached';

export function GamePlayer({ rom, onExit }: { rom: File; onExit: () => void }): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const w = window as unknown as EjsWindow;
    const url = URL.createObjectURL(rom);

    w['EJS_player'] = '#ejs-game';
    w['EJS_core'] = 'gba';
    w['EJS_gameUrl'] = url;
    w['EJS_gameName'] = rom.name;
    w['EJS_pathtodata'] = './emulatorjs/data/';
    w['EJS_startOnLoaded'] = true;
    w['EJS_threads'] = false;
    w['EJS_language'] = 'zh-CN';

    let script: HTMLScriptElement | null = null;
    if (!(w as unknown as Record<string, boolean>)[LOADER_ERROR_KEY]) {
      script = document.createElement('script');
      script.src = './emulatorjs/data/loader.js';
      (w as unknown as Record<string, boolean>)[LOADER_ERROR_KEY] = true;
      document.body.appendChild(script);
    }

    return () => {
      URL.revokeObjectURL(url);
      // 注意：EmulatorJS 不提供官方卸载 API；这里只清理我们把控的资源。
      script?.remove();
    };
  }, [rom]);

  return (
    <div className="player">
      <div className="player-bar">
        <span className="small dim">{rom.name}</span>
        <span className="spacer" />
        <button className="ghost small" onClick={onExit}>
          更换 ROM
        </button>
      </div>
      <div ref={hostRef} className="player-host">
        <div id="ejs-game" className="player-canvas" />
      </div>
    </div>
  );
}

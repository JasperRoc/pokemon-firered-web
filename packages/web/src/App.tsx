import { useState } from 'react';
import { ImportScreen } from './screens/ImportScreen.js';
import { GamePlayer } from './emulator/GamePlayer.js';

/**
 * 应用外壳（战略调整后）。
 *
 * 流程很短：选 ROM → 校验 → 交给 EmulatorJS 运行。这就是「网页端玩上火红」
 * 的完整实现 —— 原版 ROM 原样运行，保真度 100%，不需要重写引擎。
 *
 * 等级成长现代化不在这里做，而在 ROM 补丁里做（docs/orchestration/10）。
 *
 * React 只做外壳；游戏画面由 EmulatorJS 的 Canvas 负责，React 不参与每帧状态。
 */
export function App(): React.JSX.Element {
  const [rom, setRom] = useState<File | null>(null);

  return (
    <>
      {rom ? (
        <GamePlayer rom={rom} onExit={() => setRom(null)} />
      ) : (
        <ImportScreen onRomReady={setRom} />
      )}
    </>
  );
}

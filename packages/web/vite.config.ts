import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * 纯静态构建（零后端）。base 用相对路径，便于任意静态托管或本地文件预览。
 * 生产构建产物按 03 §2.7 有 gzip < 250KB 的门禁，见 test:perf。
 */
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2022',
    sourcemap: true,
    reportCompressedSize: true,
  },
  server: { port: 5173, host: '127.0.0.1' },
});

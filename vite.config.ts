import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    host: true, // 等价于 '0.0.0.0'
    port: 3123, // 你也可以手动指定端口，如 3000/5173
  },
});


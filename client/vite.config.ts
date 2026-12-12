import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
    server: { allowedHosts: ['host.docker.internal'], host: '0.0.0.0', port: 3000, watch: { usePolling: true }, fs: { allow: ['..', '/shared'] } },
    
  test: {
    include: ['src/**/*.{test,spec}.{ts,tsx}'], environment: 'jsdom', setupFiles: './src/test/setup.ts', css: true },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    // Bind to all interfaces to avoid IPv4/IPv6 localhost mismatch issues
    host: true,
    port: 5175,
    strictPort: true,
  },
});

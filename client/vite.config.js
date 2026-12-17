import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Workspace dependencies are hoisted to the repository root. Explicit
    // includes avoid Vite crawling outside the checkout in restricted setups.
    noDiscovery: true,
    include: ['react', 'react-dom/client', 'react-router-dom', 'axios', 'lucide-react'],
  },
});

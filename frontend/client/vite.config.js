import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Backend (Express) ka address. Alag jagah ho to: VITE_BACKEND_URL=http://... npm run dev
const BACKEND = process.env.VITE_BACKEND_URL || 'http://127.0.0.1:5000';
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // /api/user/login -> http://localhost:5000/user/login  (backend ke routes mein /api prefix nahi hai)
      '/api': {
        target: BACKEND,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      // Logos aur documents jo backend /uploads se serve karta hai
      '/uploads': { target: BACKEND, changeOrigin: true },
    },
  },
});

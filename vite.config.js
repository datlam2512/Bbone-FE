import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import securityHtml from './build/security-html.js'

// Mirrors vercel.json so `npm run preview` behaves like production.
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), securityHtml(env)],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      host: '127.0.0.1',
      port: 5173,
      proxy: Object.fromEntries(
        ['/api', '/media'].map((path) => [
          path,
          { target: env.BACKEND_URL || 'http://localhost:5080', changeOrigin: true },
        ]),
      ),
    },
    preview: { host: '127.0.0.1', port: 4173, strictPort: true, headers: securityHeaders },
    build: { sourcemap: false },
  }
})

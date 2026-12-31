import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

/** Runs api/booking.js during `npm run dev`; on the live site Vercel runs it. */
const bookingApi: Plugin = {
  name: 'booking-api',
  configureServer(server) {
    server.middlewares.use('/api/booking', async (req, res) => {
      const chunks: Buffer[] = []
      for await (const chunk of req) chunks.push(chunk as Buffer)
      const api = await server.ssrLoadModule('/api/booking.js')
      const answer: Response =
        req.method === 'POST'
          ? await api.POST(
              new Request(`http://${req.headers.host}/api/booking`, {
                method: 'POST',
                headers: { origin: req.headers.origin ?? '' },
                body: Buffer.concat(chunks).toString(),
              }),
            )
          : await api.GET()
      res.statusCode = answer.status
      res.setHeader('Content-Type', 'application/json')
      res.end(await answer.text())
    })
  },
}

export default defineConfig({
  plugins: [react(), bookingApi],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    // Dev-time security headers. In production these MUST be set at the
    // reverse proxy (Nginx) along with CSP, HSTS, and a stricter
    // Permissions-Policy. Do not duplicate them in Nginx config blindly -
    // some headers (e.g. CSP) need values that differ between dev and prod.
    headers: {
      // SAMEORIGIN (not DENY) so the Funnels + SamplePlan modals can
      // iframe their own /funnels/*.html and /sample-automation-plan.html
      // documents. Cross-origin framing is still blocked.
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
})

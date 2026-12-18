import { defineConfig, devices } from '@playwright/test'

// Puerto configurable, y ya no el 3010: en la maquina de Memo ese cae dentro del rango que
// Windows reserva (Hyper-V/WSL) y node truena con EACCES antes de escuchar, asi que Playwright
// no podia levantar su servidor y NINGUN e2e corria. Se puede pisar con E2E_PORT.
const PORT = Number(process.env.E2E_PORT || 3457)
const BASE = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './test/e2e',
  // 45s: la página /tienda optimiza 143 imágenes con ipx en el primer load del server frío
  // (en prod van por CDN/Vercel). Da holgura bajo varios workers en paralelo.
  timeout: 45_000,
  fullyParallel: false,
  // Cap de 2 workers: reduce la contención cuando varios specs golpean /tienda en frío
  // (optimización de imágenes ipx) y vuelve la suite determinista. En CI fresco sobra holgura.
  workers: 2,
  // 1 reintento: absorbe hipos transitorios de los tests que tocan Supabase (rate-limit de auth).
  retries: 1,
  reporter: [['list']],
  use: {
    baseURL: BASE,
    headless: true,
    trace: 'off',
  },
  // Un solo proyecto desktop. La cobertura móvil vive en responsive.spec.ts, que fija el viewport
  // con setViewportSize(393) — así no forzamos a los specs desktop a un layout donde algunos
  // controles (p.ej. los filtros colapsados) quedarían ocultos.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `node .output/server/index.mjs`,
    env: {
      PORT: String(PORT),
      NUXT_PUBLIC_WHATSAPP_PHONE: '5214431112233',
      // Para los tests de pedidos (Etapa 3): se pasa la service_role desde el shell (SB_SVC),
      // nunca hardcodeada. Sin ella, los endpoints de orden responden 500 (tests env-gated).
      SUPABASE_SERVICE_ROLE_KEY: process.env.SB_SVC || '',
      // PayPal: credenciales dummy en sandbox. El token falla (401), el order queda 'pending'.
      NUXT_PAYPAL_CLIENT_ID: 'TEST-PAYPAL-INVALID',
      NUXT_PAYPAL_CLIENT_SECRET: 'TEST-PAYPAL-INVALID',
      NUXT_PAYPAL_ENV: 'sandbox',
      NODE_ENV: 'test',
    },
    port: PORT,
    reuseExistingServer: true,
    timeout: 60_000,
  },
})

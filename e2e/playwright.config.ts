import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 4173);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${PORT}`;
// Une API à elle, sur un autre port que celle de `pnpm dev` : les E2E ne réutilisent
// jamais un serveur de développement, qui appellerait l'IA avec les clés du .env
const API_PORT = Number(process.env.E2E_API_PORT ?? 3100);
const API_URL = process.env.API_URL ?? `http://127.0.0.1:${API_PORT}`;

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['html'], ['github']] : 'list',

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Sans animation : axe mesure les contrastes sur l'état final, pas sur un texte à demi transparent
    reducedMotion: 'reduce',
    // De vraies barres de défilement, qui prennent de la place : sans elles,
    // un débordement horizontal qu'elles provoqueraient passe inaperçu
    launchOptions: {
      ignoreDefaultArgs: ['--hide-scrollbars'],
      args: ['--disable-features=OverlayScrollbar,OverlayScrollbars'],
    },
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  // Deux serveurs : l'API, et le front construit qui lui proxifie /api — comme
  // Caddy le fait en production. Playwright démarre les deux et les arrête
  // ensuite.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : [
        {
          // en CI, c'est le build qui part en production, donc c'est lui qu'on
          // teste ; en local, tsx watch évite une reconstruction à chaque essai
          command: process.env.CI ? 'pnpm --filter ../api serve' : 'pnpm --filter ../api start',
          // la readiness, qui n'est un 2xx que lorsque la base et le cache
          // répondent : attendre une route métier laisserait les tests démarrer
          // contre une API à moitié prête
          url: `${API_URL}/health/ready`,
          reuseExistingServer: !process.env.CI,
          timeout: 10_000,
          // sans IA : les rédactions restent hors note, la note ne dépend d'aucun service externe
          env: {
            HTTP_PORT: String(API_PORT),
            AI_API_URL: '',
            AI_API_KEY: '',
            // l'éditeur des E2E (fixtures/accounts.ts, ADMIN_EMAIL)
            ADMIN_EMAILS: 'editeur@nitroz.test',
          },
        },
        {
          // --host écoute aussi sur 127.0.0.1 : vite écoute par défaut sur
          // localhost (IPv6), que l'url ci-dessous n'atteindrait jamais.
          command: `pnpm --filter ../front exec vite preview --port ${PORT} --strictPort --host 127.0.0.1`,
          url: BASE_URL,
          reuseExistingServer: !process.env.CI,
          timeout: 10_000,
          env: { API_URL },
        },
      ],
});

import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests against the real stack, fully isolated from a running dev
 * session: API on :4200 (server/.env.test → *_test database), and a dedicated
 * Next production build in .next-e2e served on :3100.
 */
const API = 'http://localhost:4200';
const WEB = 'http://localhost:3100';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  reporter: [['list']],
  globalSetup: './e2e/global-setup.ts',
  use: { baseURL: WEB, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  webServer: [
    { command: 'npx tsx --env-file=.env.test src/server.ts', cwd: '../server', url: `${API}/health`, reuseExistingServer: false, timeout: 60_000, env: { PORT: '4200' } },
    { command: 'npx next build && npx next start -p 3100', url: WEB, reuseExistingServer: false, timeout: 300_000, env: { API_URL: API, NEXT_DIST_DIR: '.next-e2e' } },
  ],
});

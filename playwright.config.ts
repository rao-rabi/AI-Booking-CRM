import { existsSync } from 'node:fs';

import { defineConfig } from '@playwright/test';

// Locally the demo credentials live in .env.local; CI passes them in the environment.
if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: 'tests/e2e',
  // The tests share the demo practice, so they run one at a time on a fresh copy of it.
  workers: 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL,
    // The installed Chrome: no browser download, locally or on GitHub's runners.
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /sign-in\.setup\.ts/ },
    {
      name: 'desktop',
      dependencies: ['setup'],
      testIgnore: /\.phone\.spec\.ts/,
      use: { viewport: { width: 1280, height: 900 }, storageState: 'tests/e2e/.auth/demo.json' },
    },
    {
      name: 'phone',
      dependencies: ['setup'],
      testMatch: /\.phone\.spec\.ts/,
      use: { viewport: { width: 360, height: 800 }, storageState: 'tests/e2e/.auth/demo.json' },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});

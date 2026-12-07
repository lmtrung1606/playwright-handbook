import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './practice',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    headless: false,
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    /* Mở comment nếu muốn chạy trên trình duyệt Google Chrome thương mại cài sẵn trên máy:
    {
      name: 'Google Chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    */
  ],

  webServer: [
    {
      command: 'node sandbox-app/server.js',
      url: 'http://127.0.0.1:4173/api/health',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm --prefix study-hub run dev',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        ENABLE_LOCAL_TEST_AUTH: '1',
      },
    },
  ],
});

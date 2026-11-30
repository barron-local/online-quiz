import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  timeout: 120000,
  use: {
    baseURL: 'http://localhost:5173',
    headless: false,
    channel: 'chrome', // ใช้ Google Chrome จริงที่ติดตั้งในเครื่อง
    viewport: { width: 1280, height: 720 },
    launchOptions: {
      slowMo: 200, // ปรับให้ไวขึ้นกำลังดี (200ms) มองทันสบายตา ไม่ช้าจนเกินไป
    },
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm.cmd run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
  projects: [
    {
      name: 'google-chrome',
      use: {
        channel: 'chrome',
        headless: false,
      },
    },
  ],
});

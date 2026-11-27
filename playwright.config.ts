import { defineConfig } from '@playwright/test';

const servedURL = process.env.EYECON_TEST_URL;

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: servedURL ?? 'http://127.0.0.1:4173/',
    trace: process.env.EYECON_TRACE ? 'retain-on-failure' : 'off',
    launchOptions: { args: process.env.EYECON_HARDWARE
      ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-software-rasterizer']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  webServer: servedURL ? undefined : {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: true,
  },
});

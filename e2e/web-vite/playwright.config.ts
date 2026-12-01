import { defineConfig } from '@playwright/test'

// Runs on the host against the stack from `make e2e-up` (ports 42xx).
export default defineConfig({
  testDir: './tests',
  // One shared database: tests run one by one.
  workers: 1,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:4201',
    trace: 'retain-on-failure',
  },
})

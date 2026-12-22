import { defineConfig } from "@playwright/test";

// Runs against a production build: npm run build && npm run test:e2e
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: { baseURL: "http://localhost:3200", launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {} },
  webServer: { command: "npx next start -p 3200", url: "http://localhost:3200", reuseExistingServer: false },
});

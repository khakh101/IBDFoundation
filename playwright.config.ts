import { defineConfig } from "@playwright/test";

// Runs against a production build: npm run build && npm run test:e2e
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:3200",
    // the cookie choice is already made, except in the test about it
    storageState: { cookies: [], origins: [{ origin: "http://localhost:3200", localStorage: [{ name: "ibd-cookies", value: JSON.stringify({ chat: false, at: Date.now() }) }] }] },
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  webServer: { command: "npx next start -p 3200", url: "http://localhost:3200", reuseExistingServer: false },
});

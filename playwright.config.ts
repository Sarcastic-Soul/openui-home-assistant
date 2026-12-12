import { defineConfig } from "@playwright/test";

// Needs the local Home Assistant: npm run ha:up && npm run ha:onboard
// Uses Playwright's own Chromium (npx playwright install chromium). To use another browser
// binary instead, set PLAYWRIGHT_CHROME_PATH, e.g. /usr/bin/google-chrome.
const chrome = process.env.PLAYWRIGHT_CHROME_PATH;
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  fullyParallel: false,
  reporter: [["list"]],
  outputDir: process.env.DEMO === "1" ? "demo-video" : "test-results",
  use: {
    viewport: { width: 1400, height: 1000 },
    launchOptions: chrome ? { executablePath: chrome, args: ["--no-sandbox"] } : {},
    trace: "off",
  },
});

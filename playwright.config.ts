import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * Set PLAYWRIGHT_BASE_URL to run the suite against a live deployment
 * (e.g. a smoke test after deploying); otherwise a local server is started.
 */
const remoteBaseUrl = process.env.PLAYWRIGHT_BASE_URL;

/**
 * End-to-end tests run against the production build. In CI the build step
 * runs first, so the web server only starts it; locally it builds too.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: remoteBaseUrl ?? `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: remoteBaseUrl ? undefined : {
    command: process.env.CI
      ? `pnpm start --port ${PORT}`
      : `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});

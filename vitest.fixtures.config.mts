import path from "node:path";

import { defineConfig } from "vitest/config";

/** Only generates the export fixtures; see tests/fixtures/generate.fixture.ts. */
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    environment: "node",
    globalSetup: ["./tests/global-setup.ts"],
    include: ["tests/fixtures/generate.fixture.ts"],
  },
});

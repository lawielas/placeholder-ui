import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Copied components run outside Next.js, so they can't use next/image,
    // and the logo upload previews a data URL, which it couldn't optimize.
    files: ["src/registry/**", "src/studio/controls/image-upload.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Export fixtures are generated and built by pnpm test:exports.
    "tests/fixtures/*-app/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;

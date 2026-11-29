// eslint.config.js
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig({
  files: ["**/*.{js,ts,tsx,mts,cts}"],
  extends: [
    js.configs.recommended,
    tseslint.configs.recommended,
  ],
  languageOptions: {
    ecmaVersion: 2021,
    sourceType: "commonjs",
    globals: {
      browser: true,
    },
  },
  rules: {
    // any custom rules go here
  },
}, {
  ignores: [
    "**/node_modules/**",
    "**/out/**",
    "client/out/**",
    "server/out/**",
    "**/*.d.ts",
  ],
});
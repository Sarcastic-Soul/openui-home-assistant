import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "happy-dom",
    env: { OPENUI_TELEMETRY_DISABLED: "1" },
  },
});

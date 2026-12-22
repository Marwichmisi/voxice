import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    pool: "threads",
    include: ["packages/volume-core/tests/**/*.test.ts"],
  },
});

import { defineConfig } from "vitest/config";

export default defineConfig({
  ssr: {
    resolve: {
      conditions: ["voxice-source", "node", "import", "default"],
    },
  },
  test: {
    environment: "node",
    pool: "threads",
    include: ["packages/volume-core/tests/**/*.test.ts"],
  },
});

import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig({
  resolve: {
    conditions: ["voxice-source", ...defaultClientConditions],
  },
});

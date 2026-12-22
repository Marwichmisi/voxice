import { defineConfig } from "vite";

export default defineConfig({
  ssr: {
    resolve: {
      conditions: ["voxice-source", "node", "import", "default"],
    },
  },
});

import { defineConfig } from "vite";

// One ES module for Home Assistant: custom_components/openui/frontend/openui-card.js
export default defineConfig({
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    target: "es2022",
    outDir: "custom_components/openui/frontend",
    emptyOutDir: false,
    sourcemap: false,
    minify: true,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "openui-card.js",
    },
  },
  server: { port: 5302, strictPort: true },
});

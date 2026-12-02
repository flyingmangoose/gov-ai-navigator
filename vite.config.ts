import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// Source lives in /src. `npm run build` writes a complete static site to /dist
// and scripts/place-built.mjs copies it to the repo root, because the live
// DigitalOcean app serves source directory "/" with no build command.
export default defineConfig({
  plugins: [react()],
  root: resolve(__dirname, "src"),
  publicDir: resolve(__dirname, "static"),
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    assetsDir: "assets",
    sourcemap: false,
    cssCodeSplit: false,
  },
  base: "/",
});

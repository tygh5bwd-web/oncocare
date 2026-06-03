import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

/** 固定檔名，避免 assets/ 累積 home-xxxx.css / home-xxxx.js */
const BUILD_ASSETS = {
  homeEntry: "assets/home.js",
  previewEntry: "assets/preview.js",
  sharedChunk: "assets/HomePreview.js",
  homeCss: "assets/home.css",
};

export default defineConfig({
  base: "./",
  plugins: [react()],
  optimizeDeps: {
    include: ["react", "react-dom"],
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsDir: "assets",
    rollupOptions: {
      input: {
        home: resolve(__dirname, "home.src.html"),
        preview: resolve(__dirname, "home-preview.html"),
      },
      output: {
        entryFileNames(chunkInfo) {
          if (chunkInfo.name === "home") return BUILD_ASSETS.homeEntry;
          if (chunkInfo.name === "preview") return BUILD_ASSETS.previewEntry;
          return "assets/[name].js";
        },
        chunkFileNames: BUILD_ASSETS.sharedChunk,
        assetFileNames(assetInfo) {
          const base =
            assetInfo.names?.[0] || assetInfo.name || "asset";
          if (base.endsWith(".css")) return BUILD_ASSETS.homeCss;
          return "assets/[name][extname]";
        },
      },
    },
  },
  server: {
    open: "/home.src.html",
  },
});

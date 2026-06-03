/**
 * 刪除 Vite 產生的帶 hash 舊檔（home-xxxx.css / home-xxxx.js 等）
 * 保留：圖片、固定檔名 home.js / home.css / preview.js / HomePreview.js
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HASHED_BUILD =
  /^(home|preview)-[A-Za-z0-9_-]+\.(js|css)$|^HomePreview-[A-Za-z0-9_-]+\.js$/;

const KEEP_BUILD = new Set([
  "home.js",
  "home.css",
  "preview.js",
  "HomePreview.js",
]);

export function cleanViteBuildArtifacts(dir) {
  if (!fs.existsSync(dir)) return { removed: [], kept: [] };

  const removed = [];
  const kept = [];

  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (!fs.statSync(full).isFile()) continue;

    if (KEEP_BUILD.has(name)) {
      kept.push(name);
      continue;
    }

    if (HASHED_BUILD.test(name)) {
      fs.unlinkSync(full);
      removed.push(name);
    } else if (/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(name)) {
      kept.push(name);
    }
  }

  return { removed, kept };
}

const isMain = process.argv[1]?.endsWith("clean-vite-build-artifacts.mjs");
if (isMain) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  const targets = [
    path.join(root, "assets"),
    path.join(root, "dist", "assets"),
  ].map((p) => path.normalize(p));

  for (const dir of targets) {
    const { removed } = cleanViteBuildArtifacts(dir);
    if (removed.length) {
      console.log(`${dir}: 已刪除 ${removed.length} 個舊 build 檔`);
    }
  }
}

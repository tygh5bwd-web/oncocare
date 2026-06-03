/**
 * 將 dist/ 建置結果同步到專案根目錄（Firebase hosting public: "."）
 * 只複製最新 dist/assets/，並刪除根目錄 assets/ 內舊的 hash 檔。
 * home.html 一律寫入正式模板（oncocare-responsive + home-page.css），勿用 dist/home.src.html 覆蓋。
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { cleanViteBuildArtifacts } from "./clean-vite-build-artifacts.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const distAssets = path.join(dist, "assets");
const rootAssets = path.join(root, "assets");

const RESPONSIVE_CSS_VER = "20260616";
const HOME_PAGE_CSS_VER = "20260531";
const HOME_JS_VER = "20260618";

if (!fs.existsSync(distAssets)) {
  console.error("找不到 dist/assets/，請先執行 npm run build");
  process.exit(1);
}

// 備份 Vite 開發入口
const homeHtmlPath = path.join(root, "home.html");
if (fs.existsSync(homeHtmlPath)) {
  const devEntry = fs.readFileSync(homeHtmlPath, "utf8");
  if (devEntry.includes("home-main.jsx")) {
    fs.writeFileSync(path.join(root, "home.dev.html"), devEntry);
  }
}

function buildProductionHomeHtml() {
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>暖伴 OncoCare — 病人首頁</title>
  <link rel="stylesheet" href="oncocare-responsive.css?v=${RESPONSIVE_CSS_VER}">
  <link rel="stylesheet" id="oc-home-bundle-css" href="./assets/home.css?v=${HOME_PAGE_CSS_VER}">
  <link rel="stylesheet" id="oc-home-page-css" href="home-page.css?v=${HOME_PAGE_CSS_VER}">
  <script type="module" crossorigin src="./assets/home.js?v=${HOME_JS_VER}"></script>
  <link rel="modulepreload" crossorigin href="./assets/HomePreview.js?v=${HOME_JS_VER}">
</head>
<body class="oc-app">
  <!-- 請用本機伺服器開啟（勿雙擊 file://）：npm run serve 或 firebase serve -->
  <div id="root">
    <p style="margin:24px;font-family:'PingFang TC','PingFang SC','Noto Sans TC',sans-serif;font-weight:400;line-height:1.6;color:#8a6e5a;opacity:.72">
      暖伴載入中…
    </p>
  </div>
</body>
</html>
`;
}

fs.writeFileSync(homeHtmlPath, buildProductionHomeHtml());

// 同步 dist/home-preview.html（可選預覽入口）
const distPreview = path.join(dist, "home-preview.html");
if (fs.existsSync(distPreview)) {
  let previewHtml = fs.readFileSync(distPreview, "utf8");
  previewHtml = previewHtml.replace(/src="\/assets\//g, 'src="./assets/');
  previewHtml = previewHtml.replace(/href="\/assets\//g, 'href="./assets/');
  fs.writeFileSync(path.join(root, "home-preview.built.html"), previewHtml);
}

// 保留根目錄 assets 內的靜態圖片
const preservedStatic = new Map();
if (fs.existsSync(rootAssets)) {
  const { removed } = cleanViteBuildArtifacts(rootAssets);
  if (removed.length) {
    console.log(`assets/: 已清除 ${removed.length} 個舊 hash build 檔`);
  }
  for (const name of fs.readdirSync(rootAssets)) {
    if (/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(name)) {
      preservedStatic.set(name, fs.readFileSync(path.join(rootAssets, name)));
    }
  }
} else {
  fs.mkdirSync(rootAssets, { recursive: true });
}

// 只從 dist/assets 複製本次 build（固定檔名）
for (const name of fs.readdirSync(distAssets)) {
  const src = path.join(distAssets, name);
  if (!fs.statSync(src).isFile()) continue;
  fs.copyFileSync(src, path.join(rootAssets, name));
}

for (const [name, data] of preservedStatic) {
  fs.writeFileSync(path.join(rootAssets, name), data);
}

const publicImages = path.join(root, "public", "images");
const rootImages = path.join(root, "images");
if (fs.existsSync(publicImages)) {
  fs.mkdirSync(rootImages, { recursive: true });
  fs.cpSync(publicImages, rootImages, { recursive: true });
}

const publicAssets = path.join(root, "public", "assets");
/** 以 assets/ 為準，deploy 時勿被 public 舊檔覆蓋 */
const ASSETS_IMAGE_TRUTH = new Set([
  "logo.png",
  "暖伴商標.png",
  "hero-naun.png",
  "hero-nuan.png",
  "hospital.png",
  "nuandown.png",
  "nuanstar.png",
]);
if (fs.existsSync(publicAssets)) {
  for (const name of fs.readdirSync(publicAssets)) {
    const src = path.join(publicAssets, name);
    if (!fs.statSync(src).isFile() || !/\.(png|jpe?g|webp|gif|svg)$/i.test(name)) {
      continue;
    }
    const dest = path.join(rootAssets, name);
    if (ASSETS_IMAGE_TRUTH.has(name) && fs.existsSync(dest)) {
      continue;
    }
    fs.copyFileSync(src, dest);
  }
}

const heroImageSources = [
  path.join(root, "assets", "hero-naun.png"),
  path.join(root, "public", "assets", "hero-naun.png"),
  path.join(root, "public", "assets", "hero-nuan.png"),
  path.join(root, "public", "hero-nuan.png"),
  path.join(root, "assets", "hero-nuan.png"),
  path.join(dist, "assets", "hero-naun.png"),
  path.join(dist, "assets", "hero-nuan.png"),
];
for (const src of heroImageSources) {
  if (!fs.existsSync(src)) continue;
  const targets = [
    path.join(rootAssets, "hero-naun.png"),
    path.join(publicAssets, "hero-naun.png"),
    path.join(root, "hero-naun.png"),
  ];
  for (const dest of targets) {
    try {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    } catch {
      /* ignore */
    }
  }
  console.log("hero 圖已同步:", src);
  break;
}

const deployed = fs
  .readdirSync(rootAssets)
  .filter((n) => /\.(js|css)$/i.test(n))
  .sort();

console.log("已寫入正式 home.html（oncocare-responsive + home-page.css）");
console.log("已複製 dist/assets/ → assets/（本次 build）：", deployed.join(", "));

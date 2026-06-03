/**
 * 將 Photoroom／去背圖安裝為 public/hero-nuan.png 與根目錄 hero-nuan.png
 * 用法: node scripts/install-hero-nuan.mjs "完整路徑\你的圖.png"
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];

if (!src || !fs.existsSync(src)) {
  console.error("請指定圖片路徑，例如：");
  console.error('  node scripts/install-hero-nuan.mjs "C:\\Users\\你\\Downloads\\小暖.png"');
  process.exit(1);
}

const meta = await sharp(src).metadata();
let pipeline = sharp(src).rotate();

if (meta.hasAlpha) {
  pipeline = pipeline.png({ compressionLevel: 9 });
} else {
  const { data, info } = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const isBlack = r <= 15 && g <= 15 && b <= 15;
    data[i + 3] = isBlack ? 0 : 255;
  }
  pipeline = sharp(data, { raw: { width, height, channels: 4 } }).png({
    compressionLevel: 9,
  });
}

const resized = pipeline.resize(520, null, {
  fit: "inside",
  withoutEnlargement: true,
});

const buf = await resized.toBuffer();
const targets = [
  path.join(root, "assets", "hero-nuan.png"),
  path.join(root, "public", "assets", "hero-nuan.png"),
  path.join(root, "public", "hero-nuan.png"),
  path.join(root, "hero-nuan.png"),
];

for (const dest of targets) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  console.log("已寫入", dest, `(${buf.length} bytes)`);
}

console.log("\n完成。請在瀏覽器開 home.html 後按 Ctrl+F5。");
console.log("若仍舊圖，請執行: npm run build:deploy");

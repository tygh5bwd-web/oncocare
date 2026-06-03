/**
 * 僅移除純黑／近黑背景，不影響插圖本體（避免整張變淡）。
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
const out = path.join(root, "hero-image.png");

if (!src || !fs.existsSync(src)) {
  console.error("用法: node scripts/process-hero-png.mjs <來源圖>");
  process.exit(1);
}

const meta = await sharp(src).metadata();
let pipeline = sharp(src).ensureAlpha();

if (meta.hasAlpha) {
  await pipeline.png({ compressionLevel: 9 }).toFile(out);
  console.log("來源已有透明通道，已直接複製：", out);
  process.exit(0);
}

const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;

for (let i = 0; i < data.length; i += channels) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const sum = r + g + b;
  let alpha = 255;
  if (sum <= 36) alpha = 0;
  else if (sum <= 72) alpha = Math.round(((sum - 36) / 36) * 255);
  data[i + 3] = alpha;
}

await sharp(data, { raw: { width, height, channels: 4 } })
  .png({ compressionLevel: 9, palette: true })
  .toFile(out);

console.log("已輸出去背 Hero：", out);

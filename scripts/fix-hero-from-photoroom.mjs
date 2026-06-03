import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
const out = path.join(root, "hero-image.png");

if (!src || !fs.existsSync(src)) {
  console.error("用法: node scripts/fix-hero-from-photoroom.mjs <來源圖>");
  process.exit(1);
}

const meta = await sharp(src).metadata();
console.log("來源格式:", meta.format, meta.width, "x", meta.height, "alpha:", meta.hasAlpha);

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({
  resolveWithObject: true,
});
const { width, height, channels } = info;

const corners = [
  [0, 0],
  [width - 1, 0],
  [0, height - 1],
  [width - 1, height - 1],
];
let cornerSum = 0;
for (const [x, y] of corners) {
  const i = (y * width + x) * channels;
  cornerSum += data[i] + data[i + 1] + data[i + 2];
}
const cornerAvg = cornerSum / (corners.length * 3);
const removeWhite = cornerAvg > 200;
console.log("角落平均亮度:", Math.round(cornerAvg), "→ 去除", removeWhite ? "白底" : "黑底");

function alphaFor(r, g, b) {
  if (removeWhite) {
    if (r >= 250 && g >= 250 && b >= 250) return 0;
    if (r >= 235 && g >= 235 && b >= 235) {
      const min = Math.min(r, g, b);
      return Math.round(((250 - min) / 15) * 255);
    }
    return 255;
  }
  if (r <= 12 && g <= 12 && b <= 12) return 0;
  return 255;
}

for (let i = 0; i < data.length; i += channels) {
  data[i + 3] = alphaFor(data[i], data[i + 1], data[i + 2]);
}

await sharp(data, { raw: { width, height, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toFile(out);

console.log("已寫入透明 PNG:", out);

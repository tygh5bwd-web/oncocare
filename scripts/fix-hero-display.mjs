/**
 * 強化 hero-nuan.png：硬化透明邊緣、略增飽和，避免在奶油色背景上發淡。
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2] || path.join(root, "assets", "hero-nuan.png");

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({
  resolveWithObject: true,
});
const { width, height, channels } = info;
const BG = { r: 255, g: 244, b: 214 }; // #fff4d6 與 Hero 背景接近

for (let i = 0; i < data.length; i += channels) {
  let r = data[i];
  let g = data[i + 1];
  let b = data[i + 2];
  let a = data[i + 3];

  if (a < 24) {
    data[i + 3] = 0;
    continue;
  }
  if (a < 200) {
    const t = a / 255;
    r = Math.round(r * t + BG.r * (1 - t));
    g = Math.round(g * t + BG.g * (1 - t));
    b = Math.round(b * t + BG.b * (1 - t));
    a = 255;
  } else {
    a = 255;
  }

  data[i] = r;
  data[i + 1] = g;
  data[i + 2] = b;
  data[i + 3] = a;
}

const buf = await sharp(data, { raw: { width, height, channels: 4 } })
  .modulate({ saturation: 1.18, brightness: 1.04 })
  .png({ compressionLevel: 9 })
  .resize(640, null, { fit: "inside", withoutEnlargement: true })
  .toBuffer();

const targets = [
  path.join(root, "assets", "hero-nuan.png"),
  path.join(root, "public", "assets", "hero-nuan.png"),
  path.join(root, "public", "hero-nuan.png"),
];

for (const dest of targets) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  console.log("已更新", dest, buf.length);
}

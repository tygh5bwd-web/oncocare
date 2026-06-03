import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cssPath = path.join(root, "home-page.css");
let css = fs.readFileSync(cssPath, "utf8");

const replacement = `.oc-hero-subtitle,
.hero-subtitle {
  margin: 0 0 16px;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.2;
  color: #321c12;
  white-space: nowrap;
  text-align: left;
}`;

const corrupted = /}\s*\n\s*;\s*\n\s*font-weight: 800;[\s\S]*?text-align: left;\s*\n}/;
if (corrupted.test(css)) {
  css = css.replace(corrupted, `}\n\n${replacement}`);
  fs.writeFileSync(cssPath, css);
  console.log("已修復損壞的 .hero-subtitle 區塊");
} else if (!css.includes(".hero-subtitle {")) {
  console.error("找不到預期的損壞樣式，請手動檢查 home-page.css");
  process.exit(1);
} else {
  console.log("home-page.css 已是正常結構");
}

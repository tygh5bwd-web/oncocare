/**
 * 量測病人 App 主容器與底部導覽寬度（viewport 430px）
 * 阻擋 Firebase 以避免未登入導向 login.html
 */
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:8080";

async function setupPage(page) {
  page.on("dialog", (d) => d.dismiss());
  await page.route(/gstatic\.com|firebase|googleapis\.com/, (route) => route.abort());
}

async function measure(page, url, selectors) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1500);
  const widths = {};
  for (const [name, sel] of Object.entries(selectors)) {
    widths[name] = await page.evaluate((selector) => {
      const el = document.querySelector(selector);
      if (!el) return { found: false, width: null };
      const r = el.getBoundingClientRect();
      return { found: true, width: Math.round(r.width * 10) / 10 };
    }, sel);
  }
  const wide = await page.evaluate(() =>
    [...document.querySelectorAll("body *")]
      .map((el) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 430.5 || r.height <= 0) return null;
        return {
          tag: el.tagName.toLowerCase(),
          className: String(el.className || "").slice(0, 60),
          width: Math.round(r.width * 10) / 10,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.width - a.width)
      .slice(0, 8)
  );
  const cssVar = await page.evaluate(() => {
    const body = document.body;
    const nav = document.querySelector("nav.bottom-nav, nav.oc-bottom-nav");
    return {
      bodyWidth: body?.getBoundingClientRect().width,
      cssVar: getComputedStyle(body).getPropertyValue("--oc-used-shell-width").trim(),
      navWidth: nav?.getBoundingClientRect().width,
      navComputedWidth: nav ? getComputedStyle(nav).width : null,
    };
  });
  return { url, meta: cssVar, widths, wideElements: wide, title: await page.title() };
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 430, height: 900 } });
await setupPage(page);

const home = await measure(page, `${BASE}/home.html`, {
  root: "#root > div",
  inner: "#root > div > div",
  nav: "nav.bottom-nav, nav.oc-bottom-nav",
});

const symptom = await measure(page, `${BASE}/symptom.html`, {
  shell: ".symptom-page",
  painScale: ".pain-scale",
  nav: "nav.bottom-nav, nav.oc-bottom-nav",
});

console.log(JSON.stringify({ viewport: 430, home, symptom }, null, 2));
await browser.close();

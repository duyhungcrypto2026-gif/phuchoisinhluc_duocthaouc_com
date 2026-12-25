// Vẽ lại ảnh minh hoạ bài viết: node scripts/illustrations/render.mjs [slug...]
// Cần Chromium; đặt CHROME_PATH nếu trình duyệt không nằm ở chỗ mặc định của Playwright.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";
import { document, H, reseed, W } from "./kit.mjs";
import { scenes } from "./scenes.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.env.OUT_DIR ?? "public/images/articles";
mkdirSync(out, { recursive: true });
const wanted = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const [slug, scene] of Object.entries(scenes)) {
  if (wanted.length && !wanted.includes(slug)) continue;
  reseed([...slug].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) % 2147483646 || 1);
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${document(scene())}`);
  const picture = await page.screenshot({ type: "png" });
  await sharp(picture).webp({ quality: 80 }).toFile(`${out}/${slug}.webp`);
  await sharp(picture).resize(600).webp({ quality: 78 }).toFile(`${out}/${slug}-600.webp`);
}
await browser.close();

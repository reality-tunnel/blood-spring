// Films a page that runs on one clock: every animation is set to the time of each picture, so nothing can stutter.
//   node browser/film.mjs demo/trailer.html OUT seconds fps [from to]     writes OUT/00000.jpg and so on
import { createRequire } from "node:module"; import { resolve } from "node:path"; import { pathToFileURL } from "node:url"; import { mkdirSync } from "node:fs";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), [page, out, seconds, fps, from = 0, to = seconds] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await pw.chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.setDefaultTimeout(60000); await p.goto(pathToFileURL(resolve(page)).href); await p.evaluate(() => document.documentElement.classList.add("film")); await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
const show = t => p.evaluate(t => { for (const a of document.getAnimations()) a.currentTime = t; return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
// The first pictures after loading can still show an older state.
for (let i = 0; i < 3; i++) { await show(from * 1000 + i); await p.screenshot(); }
for (let i = Math.round(from * fps); i < Math.round(to * fps); i++) { await show(i / fps * 1000); await p.screenshot({ path: `${out}/${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 93 }); }
await b.close();

// Real clicks on the cards, quicker than they can follow. Records each frame with the time it is made for.
//   node browser/clicks.mjs                                                  writes browser/clicks.json
//   uv run -q --with numpy python3 browser/exact_scene.py cards clicks       works out a true spring for these clicks
//   node browser/clicks.mjs compare
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { readFileSync, writeFileSync } from "node:fs";
if (process.argv[2] == "compare") {
  const r = JSON.parse(readFileSync("browser/clicks.json")), e = JSON.parse(readFileSync("browser/exact_cards.json")), k = e.parts.indexOf("c6") * 4, pts = Object.values(e.feels)[0].turns.pts, far = r.frames.map((f, i) => Math.max(...[0, 1, 2, 3].map(c => Math.hypot(f[1 + c * 2] - pts[i][k + c][0], f[2 + c * 2] - pts[i][k + c][1]))));
  console.log(r.clicks.length, "clicks at", r.clicks.map(Math.round).join(", "), "ms,", r.frames.length, "frames: the last card is never more than", Math.max(...far).toFixed(3) + "px from a true spring");
} else {
  const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), b = await pw.chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 900, height: 620 } });
  await p.goto(pathToFileURL("demo/cards.html").href); await p.waitForTimeout(400);
  const rec = p.evaluate(() => new Promise(d => {
    const c = document.querySelector(".c6"), s = document.querySelector(".scene").getBoundingClientRect(), cx = s.x + s.width / 2, cy = s.y + s.height / 2, marks = ["left:0;top:0", "left:100%;top:0", "left:0;top:100%", "left:100%;top:100%"].map(q => { const m = document.createElement("x-mark"); m.style.cssText = `position:absolute;right:auto;bottom:auto;${q};width:0;height:0`; c.append(m); return m; });
    const frames = [], starts = new Set(); const f = () => { const t = document.timeline.currentTime; for (const a of document.getAnimations()) if (a.startTime != null) starts.add(a.startTime); if (starts.size) frames.push([t, ...marks.flatMap(m => { const r = m.getBoundingClientRect(); return [r.x - cx, r.y - cy]; })]); if (!starts.size || t - Math.min(...starts) < 4200) requestAnimationFrame(f); else d([[...starts].sort((a, b) => a - b), frames]); }; requestAnimationFrame(f); }));
  for (const w of [0, 230, 200, 1700, 300, 250]) { await p.waitForTimeout(w); await p.locator("label.switch:visible").click(); }
  const [starts, frames] = await rec; writeFileSync("browser/clicks.json", JSON.stringify({ clicks: starts.map(x => x - starts[0]), frames: frames.map(f => [f[0] - starts[0], ...f.slice(1)]).filter(f => f[0] >= 0) })); await b.close();
}

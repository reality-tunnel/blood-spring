// Frames a second on the real graphics chip while a scene opens: node browser/frames_scene.mjs zoom calm
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), [scene, feel] = process.argv.slice(2);
const b = await pw.chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1200, height: 760 }, deviceScaleFactor: 2 });
await p.goto(pathToFileURL(`demo/${scene}.html`).href); await p.waitForTimeout(700); await p.click(`#${feel}`); await p.waitForTimeout(200);
for (const way of ["open", "close"]) {
  await b.startTracing(p, { categories: ["viz", "devtools.timeline", "disabled-by-default-devtools.timeline"] });
  const r = await p.evaluate(async () => { const t = performance.now(); document.getElementById("open").click(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const first = performance.now() - t, a = document.getAnimations(); await Promise.all(a.map(x => x.finished)); return [first, performance.now() - t, a.length]; });
  const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents, at = ev.filter(e => e.name == "Display::DrawAndSwap" && e.ph != "E").map(e => e.ts / 1000).sort((x, y) => x - y), gaps = at.slice(1).map((t, i) => t - at[i]).sort((x, y) => y - x), n = k => ev.filter(e => e.name == k && e.ph != "E").length;
  console.log(scene, feel, way, `| tap to second frame ${r[0].toFixed(0)} ms | ${at.length} frames in ${r[1].toFixed(0)} ms, ${(at.length / (at.at(-1) - at[0]) * 1000).toFixed(0)} a second | longest gaps ${gaps.slice(0, 3).map(x => x.toFixed(0)).join(" ")} ms | layouts ${n("Layout")}, paints ${n("Paint")} | ${r[2]} moving`); await p.waitForTimeout(300);
}
await b.close();

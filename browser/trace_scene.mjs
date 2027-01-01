// Chrome's work in one second of opening: node browser/trace_scene.mjs cards
// The second line is the same with one card moved by `left` as well, to show that the count works.
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), b = await pw.chromium.launch(), scene = process.argv[2];
for (const control of [false, true]) {
  const p = await b.newPage({ viewport: { width: 1000, height: 640 } }); await p.goto(pathToFileURL(`demo/${scene}.html`).href); await p.waitForTimeout(300);
  if (control) await p.addStyleTag({ content: "form{position:relative;left:0;transition:left 2s} :root:has(#open:checked) form{left:9px}" });
  await p.click("label[for=open]"); await p.waitForTimeout(80);
  const where = () => p.evaluate(() => { const r = [...document.querySelector(".scene").querySelectorAll("div")].at(-1).getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width), document.getAnimations().length]; });
  const from = await where(); await b.startTracing(p, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] }); await p.waitForTimeout(1000);
  const n = {}; for (const e of JSON.parse((await b.stopTracing()).toString()).traceEvents) if (["Layout", "Paint", "UpdateLayoutTree", "PrePaint", "Layerize", "DrawFrame"].includes(e.name) && e.ph != "E") n[e.name] = (n[e.name] || 0) + 1;
  console.log(scene, control ? "with `left`:" : "as it is:   ", JSON.stringify(n), "last part [x, width, animations]", JSON.stringify(from), "->", JSON.stringify(await where())); await p.close();
}
await b.close();

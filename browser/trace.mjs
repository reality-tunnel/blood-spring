// What Chrome does while a transition runs: counts layout and paint work, and asks whether the compositor took it.
import { createRequire } from "node:module"; import { readFileSync } from "node:fs";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), css = readFileSync("spring.css", "utf8");
const b = await pw.chromium.launch();
for (const [what, rule, on] of [["transform with the spring", "transform", "transform:translateX(300px)"], ["left with the spring, for comparison", "left", "left:300px"]]) {
  const p = await b.newPage(); await p.setContent(`<!doctype html><style>${css}#a{position:absolute;left:0;width:40px;height:40px;background:#c33;transition:${rule} var(--pop-time) var(--pop)}.on #a{${on}}</style><body><div id=a></div>`);
  await p.waitForTimeout(300); await p.evaluate(() => { document.body.className = "on"; }); await p.waitForTimeout(80);
  await b.startTracing(p, { categories: ["devtools.timeline", "blink.animations", "disabled-by-default-devtools.timeline"] }); await p.waitForTimeout(600);
  const t = JSON.parse((await b.stopTracing()).toString()).traceEvents, n = {};
  for (const e of t) if (["Layout", "Paint", "UpdateLayoutTree", "PrePaint", "Layerize"].includes(e.name) && e.ph != "E") n[e.name] = (n[e.name] || 0) + 1;
  // Again from the start, for what Chrome says about the animation itself.
  await p.evaluate(() => { document.body.className = ""; }); await p.waitForTimeout(1200); await b.startTracing(p, { categories: ["blink.animations", "devtools.timeline"] }); await p.evaluate(() => { document.body.className = "on"; }); await p.waitForTimeout(400);
  const u = JSON.parse((await b.stopTracing()).toString()).traceEvents.filter(e => e.name == "Animation").map(e => e.args?.data).filter(d => d && "compositeFailed" in d);
  console.log(what, "| in 600 ms:", JSON.stringify(n), "| compositeFailed:", u.map(d => d.compositeFailed + (d.unsupportedProperties?.length ? " " + d.unsupportedProperties : "")).join(",")); await p.close();
}
await b.close();

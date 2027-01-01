// A film strip of a scene while it opens: node browser/shots_scene.mjs cards easy 0,120,240,360,520,1786
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), [scene, feel, times] = process.argv.slice(2), b = await pw.chromium.launch();
const p = await b.newPage({ viewport: { width: 760, height: 560 } }); await p.goto(pathToFileURL(`demo/${scene}.html`).href);
await p.evaluate(f => { document.getElementById(f).checked = true; (document.getElementById("open")||document.getElementById("open-1")).checked = true; document.body.getBoundingClientRect(); document.getAnimations().forEach(a => a.pause()); }, feel);
const shots = []; for (const t of times.split(",")) { await p.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = +t; }), t); shots.push((await p.screenshot()).toString("base64")); }
await p.setViewportSize({ width: 1140, height: 560 }); await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,380px)">${shots.map(s => `<img width=380 src="data:image/png;base64,${s}">`).join("")}`);
await p.screenshot({ path: `demo/film_${scene}.png` }); await b.close();

// What the browsers really show, against the exact spring. PLAYWRIGHT is the folder of playwright-core.
import { createRequire } from "node:module"; import { readFileSync } from "node:fs";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const css = readFileSync("spring.css", "utf8"), exact = JSON.parse(readFileSync("browser/exact.json", "utf8"));
const page_html = `<!doctype html><style>${css}
.box{width:40px;height:40px;background:#c33;transform:translateX(0px)}
.on .box{transform:translateX(300px)}
${Object.keys(exact).map(n => `#${n}{transition:transform var(--${n}-time) var(--${n})}`).join("\n")}</style>
<body>${Object.keys(exact).map(n => `<div class=box id=${n}></div>`).join("")}`;
for (const name of ["chromium", "firefox", "webkit"]) {
  let b; try { b = await pw[name].launch(); } catch (e) { console.log(name, "not here:", String(e).split("\n")[0].slice(0, 90)); continue; }
  const p = await b.newPage(); await p.setContent(page_html);
  const r = await p.evaluate(exact => {
    document.body.getBoundingClientRect(); document.body.className = "on"; const out = {};
    for (const [n, e] of Object.entries(exact)) {
      const el = document.getElementById(n), a = el.getAnimations()[0]; if (!a) { out[n] = "no transition"; continue; }
      a.pause(); let worst = 0, when = 0;
      e.at.forEach((t, i) => { if (i == e.at.length - 1) return; a.currentTime = t; const x = new DOMMatrix(getComputedStyle(el).transform).e, d = Math.abs(x - 300 * e.x[i]); if (d > worst) { worst = d; when = t; } });
      out[n] = `${worst.toFixed(3)}px at ${when.toFixed(0)}ms`;
    } return out; }, exact);
  console.log(name.padEnd(9), b.version().padEnd(16), JSON.stringify(r)); await b.close();
}

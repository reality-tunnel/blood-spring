// The corners of every third strip in the browsers against browser/exact_life.json, with a click and by the clock.
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { readFileSync } from "node:fs";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), exact = JSON.parse(readFileSync("browser/exact_life.json", "utf8"));
await Promise.all(["chromium", "firefox", "webkit"].map(async name => {
  let b; try { b = await pw[name].launch(); } catch { return; }
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); await p.goto(pathToFileURL("demo/life.html").href); await p.addStyleTag({ content: ".room{animation:none!important}" });
  const r = await p.evaluate(async e => {
    const strips = [...document.querySelectorAll(".strip")].filter((_, i) => i % 3 == 0), marks = strips.flatMap(s => { s.style.overflow = "visible"; return ["left:0;top:0", "left:0;top:12px", "left:404px;top:0", "left:404px;top:12px"].map(c => { const m = document.createElement("u"); m.style.cssText = `position:absolute;${c};width:0;height:0`; s.append(m); return m; }); });
    const box = document.querySelector(".room").getBoundingClientRect(), st = document.querySelector(".stage").getBoundingClientRect(), cx = st.x + st.width / 2, cy = st.y + st.height / 2, out = {};
    const far = (way, k) => { let worst = 0; marks.forEach((m, i) => { const q = m.getBoundingClientRect(), x = e.ways[way][i >> 2][k]; worst = Math.max(worst, Math.hypot(q.x - cx - x[(i & 3) * 2], q.y - cy - x[(i & 3) * 2 + 1])); }); return worst; };
    const anims = n => document.getAnimations().filter(a => a.effect.target.classList?.contains("strip") && !a.effect.pseudoElement && (n ? a.animationName == n : a.transitionProperty == "transform"));
    let most = 0; for (const way of Object.keys(e.ways)) { const [a, z] = way.split(","); document.getElementById("page" + a).checked = true; document.body.offsetWidth; anims().forEach(x => x.finish()); await new Promise(r => setTimeout(r, 30)); document.getElementById("page" + z).checked = true; document.body.offsetWidth; const all = anims(); all.forEach(x => x.pause()); if (all.length != document.querySelectorAll(".strip").length) out.missing = [way, all.length]; e.at.forEach((t, k) => { all.forEach(x => { x.currentTime = t; }); most = Math.max(most, far(way, k)); }); all.forEach(x => x.finish()); }
    out.click = most.toFixed(3) + "px"; most = 0; document.getElementById("all").checked = true; document.body.offsetWidth; const all = anims("fly"); all.forEach(x => x.pause()); out.clocks = all.length;
    for (let k = 0; k < 9; k++) e.at.forEach((t, i) => { if (i % 3) return; all.forEach(x => { x.currentTime = k * 7000 + t; }); most = Math.max(most, far(`${(k + 8) % 9},${k}`, i)); }); out.clock = most.toFixed(3) + "px"; return out;
  }, exact); console.log(name, b.version(), JSON.stringify(r)); await b.close();
}));

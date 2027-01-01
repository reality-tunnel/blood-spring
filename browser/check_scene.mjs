// Where the browsers put every corner of a scene, against browser/exact_NAME.json. node browser/check_scene.mjs cards
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { readFileSync } from "node:fs";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), scene = process.argv[2], exact = JSON.parse(readFileSync(`browser/exact_${scene}.json`, "utf8"));
await Promise.all(["chromium", "firefox", "webkit"].map(async name => {
  let b; try { b = await pw[name].launch(); } catch { return; }
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } }), out = {}; await p.goto(pathToFileURL(`demo/${scene}.html`).href);
  for (const [sel, e] of Object.entries(exact.feels)) out[sel] = await p.evaluate(async ([sel, e, parts]) => {
    const set = k => { document.getElementById("open-" + k).checked = true; document.body.getBoundingClientRect(); }, free = !document.getElementById("open"), opens = e.kind == "opens";
    // With six states, 0 is closed, 1 open and 2 closed again.
    const go = v => { if (free) return set(v ? 1 : opens ? 0 : 2); document.getElementById("open").checked = v; document.body.getBoundingClientRect(); };
    const feel = sel.match(/#(\w+):checked/); if (feel) document.getElementById(feel[1]).checked = true;
    go(!opens); document.getAnimations().forEach(a => a.finish()); await new Promise(r => setTimeout(r, 50));
    const marks = parts.flatMap(q => { const el = document.querySelector(`.${q}`); let had = el.querySelectorAll(":scope>.mark"); if (!had.length) for (const s of ["left:0;top:0", "left:100%;top:0", "left:0;top:100%", "left:100%;top:100%"]) { const m = document.createElement("x-mark"); m.className = "mark"; m.style.cssText = `position:absolute;place-self:start;right:auto;bottom:auto;transform:none;${s};width:0;height:0;margin:0;padding:0`; el.append(m); } return [...el.querySelectorAll(":scope>.mark")]; });
    go(opens); const all = document.getAnimations(); all.forEach(a => a.pause());
    const s = document.querySelector(".scene").getBoundingClientRect(), cx = s.x + s.width / 2, cy = s.y + s.height / 2; let worst = 0, info = "", sum = 0, n = 0;
    e.at.forEach((t, k) => { all.forEach(a => { a.currentTime = t; }); marks.forEach((m, i) => { const r = m.getBoundingClientRect(), d = Math.hypot(r.x - cx - e.pts[k][i][0], r.y - cy - e.pts[k][i][1]); sum += d; n++; if (d > worst) { worst = d; info = `${parts[i >> 2]} at ${t.toFixed(0)}ms`; } }); });
    let turned = "";
    if (e.turns) {
      // Each click sends one layer. Every animation is as old as the click that started it.
      all.forEach(a => a.finish()); set(0); document.getAnimations().forEach(a => a.finish()); const born = new Map(); let next = 0, far = 0;
      e.turns.at.forEach((t, k) => { while (next < e.turns.clicks.length && e.turns.clicks[next] <= t) { for (const [a, b] of born) a.currentTime = e.turns.clicks[next] - b; set((next + 1) % 6); for (const a of document.getAnimations()) if (!born.has(a)) { a.pause(); born.set(a, e.turns.clicks[next]); } next++; }
        for (const [a, b] of born) { if (t - b >= a.effect.getTiming().duration) { a.finish(); born.delete(a); } else a.currentTime = t - b; }
        marks.forEach((m, i) => { const r = m.getBoundingClientRect(); far = Math.max(far, Math.hypot(r.x - cx - e.turns.pts[k][i][0], r.y - cy - e.turns.pts[k][i][1])); }); });
      turned = `, turned around ${next - 1} times: ${far.toFixed(3)}px`;
    }
    return `${worst.toFixed(3)}px (${info}), mean ${(sum / n).toFixed(3)}, ${n} corners, ${all.length} animations${turned}`;
  }, [sel, e, exact.parts]);
  console.log(scene, name, b.version(), JSON.stringify(out, null, 1)); await b.close();
}));

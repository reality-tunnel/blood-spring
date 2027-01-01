// The colours of demo/wave.html in a browser, against springs worked out here step by step.
// PLAYWRIGHT=.../playwright-core node browser/check_colors.mjs chromium
import { readFileSync } from "node:fs";
const which = process.argv[2], play = await import(process.env.PLAYWRIGHT + "/index.mjs");
const [pull, link, drag, stiff] = /pull: ([\d.]+); link: ([\d.]+); drag: ([\d.]+); stiff: ([\d.]+)/.exec(readFileSync("demo/wave.blood", "utf8")).slice(1).map(Number);
const W = 12, H = 6, n = W * H, lead = i => i % W ? i - 1 : i ? i - W : -1;
// u is how far each is, 0 to 1. Sent off at 0 s, turned around at TURN.
const TURN = 0.4, AT = [0.05, 0.1, 0.2, 0.3, 0.38, 0.45, 0.55, 0.7, 0.9, 1.2, 1.6, 2.2, 3.5], h = 2e-5, real = [];
const u = new Float64Array(n), v = new Float64Array(n), f = new Float64Array(n);
for (let k = 0, next = 0; next < AT.length; k++) {
    const t = k * h, goal = t < TURN ? 1 : 0;
    if (t >= AT[next] - h / 2) { real.push([...u]); next++; }
    for (let i = 0; i < n; i++) f[i] = -drag * v[i];
    for (let i = 0; i < n; i++) { const l = lead(i);
        if (l < 0) f[i] += pull * (goal - u[i]) - stiff * pull * v[i];
        else { const x = link * (u[l] - u[i]) + stiff * link * (v[l] - v[i]); f[i] += x; f[l] -= x; } }
    for (let i = 0; i < n; i++) { v[i] += h * f[i]; u[i] += h * v[i]; }
}
const browser = await play[which].launch(), page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto("file://" + process.cwd() + "/demo/wave.html");
const read = () => page.evaluate(() => [...document.querySelectorAll(".tile")].map(e => getComputedStyle(e).backgroundColor.match(/-?[\d.]+(e-?\d+)?/g).map(Number)));
const from = await read();
await page.evaluate(() => { document.querySelector("#go-3").checked = true; });
await page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); });
const to = await read();
await page.evaluate(() => { document.querySelector("#go-0").checked = true; }); await page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); });
// Both clicks are there from the start: the animations of the second begin TURN later.
await page.evaluate(() => { document.querySelector("#go-1").checked = true; document.body.offsetWidth; window.first = document.getAnimations(); for (const a of first) a.pause(); });
await page.evaluate(() => { document.querySelector("#go-2").checked = true; document.body.offsetWidth; window.second = document.getAnimations().filter(a => !first.includes(a)); for (const a of second) a.pause(); });
const lab = ([l, c, h]) => [l, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)];
let worst = 0, most = 0;
for (let k = 0; k < AT.length; k++) {
    if (AT[k] < TURN) continue;
    await page.evaluate(([t, turn]) => { for (const a of first) a.currentTime = Math.min(t * 1000, a.effect.getComputedTiming().endTime - .001); for (const a of second) a.currentTime = Math.min((t - turn) * 1000, a.effect.getComputedTiming().endTime - .001); }, [AT[k], TURN]);
    const now = await read();
    now.forEach((c, i) => {
        // Lightness, strength and hue go along with the spring, the hue the shorter way round.
        const turn = ((to[i][2] - from[i][2] + 540) % 360) - 180, s = real[k][i];
        // Whoever swings past white stays white.
        const want = [Math.min(Math.max(from[i][0] + (to[i][0] - from[i][0]) * s, 0), 1), Math.max(from[i][1] + (to[i][1] - from[i][1]) * s, 0), from[i][2] + turn * s];
        worst = Math.max(worst, Math.hypot(...lab(c).map((x, j) => x - lab(want)[j]))); most = Math.max(most, s);
    });
}
console.log(which, "tiles", from.length, "colours never more than", worst.toFixed(4), "off after a turn on the way, largest share", most.toFixed(2), "ends", from[0], to[0]);
await browser.close();

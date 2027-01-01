// Hammers the stops of demo/flow.html and compares every cover with springs worked out here.
// PLAYWRIGHT=.../playwright-core node browser/check_stops.mjs chromium
import { readFileSync } from "node:fs";
const which = process.argv[2], play = await import(process.env.PLAYWRIGHT + "/index.mjs"), N = 9;
const [pull, link, drag, stiff] = /pull: ([\d.]+); link: ([\d.]+); drag: ([\d.]+); stiff: ([\d.]+)/.exec(readFileSync("demo/flow.blood", "utf8")).slice(1).map(Number);
// One click, every 0.1 ms: how far each cover is.
const h = 1e-4, S = [new Float64Array(N)], u = new Float64Array(N), v = new Float64Array(N), f = new Float64Array(N);
for (let k = 1; k < 60000; k++) {
    for (let i = 0; i < N; i++) f[i] = -drag * v[i];
    f[0] += pull * (1 - u[0]) - stiff * pull * v[0];
    for (let i = 1; i < N; i++) { const l = (i - 1) >> 1, x = link * (u[l] - u[i]) + stiff * link * (v[l] - v[i]); f[i] += x; f[l] -= x; }
    for (let i = 0; i < N; i++) { v[i] += h * f[i]; u[i] += h * v[i]; }
    S.push(u.slice());
}
const far = (i, ms) => ms <= 0 ? 0 : S[Math.min(Math.round(ms * 10), S.length - 1)][i];
const browser = await play[which].launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
for (const [name, clicks] of Object.entries({ "next, next, next": [[0, 1], [120, 2], [240, 3], [360, 4]], "there and back": [[0, 8], [150, 0]], "all over the place": [[0, 8], [200, 2], [400, 6], [600, 1], [800, 7], [1300, 3], [1800, 0], [2300, 5]] })) {
    await page.goto("file://" + process.cwd() + "/demo/flow.html");
    await page.waitForTimeout(200);
    const got = await page.evaluate(async ([clicks, N]) => {
        const covers = [...document.querySelectorAll(".cover")], out = [], began = [], t0 = document.timeline.currentTime;
        return await new Promise(done => { const tick = () => {
            const t = document.timeline.currentTime;
            out.push([t, covers.map(c => { const s = getComputedStyle(c); return [...Array(N).keys()].map(k => +s.getPropertyValue("--at" + k)); })]);
            if (began.length < clicks.length && t - t0 >= clicks[began.length][0]) {
                const old = new Set(document.getAnimations()), to = clicks[began.length][1];
                [...covers[to].querySelectorAll("label")].find(l => l.offsetParent).click(); getComputedStyle(covers[0]).transform;
                const a = document.getAnimations().find(a => !old.has(a) && /^--gone/.test(a.transitionProperty) && a.effect.getTiming().duration > 1), one = [0, to];
                // Later the browser may have thrown it away.
                a.ready.then(() => one[0] = a.startTime); began.push(one);
            }
            if (t - t0 > clicks.at(-1)[0] + 2500) done({ out, began }); else requestAnimationFrame(tick);
        }; requestAnimationFrame(tick); });
    }, [clicks, N]);
    let worst = 0, when = 0;
    for (const [t, covers] of got.out) covers.forEach((at, i) => {
        const want = Array(N).fill(0); want[0] = 1; let from = 0;
        for (const [began, to] of got.began) { const s = far(i, t - began); want[to] += s; want[from] -= s; from = to; }
        at.forEach((x, s) => { const off = Math.abs(x - want[s]); if (off > worst) { worst = off; when = t - got.began[0][0]; } });
    });
    console.log(which.padEnd(9), name.padEnd(20), "never more than", (worst * 100).toFixed(2) + "% of a way off, at", Math.round(when), "ms,", got.out.length, "pictures,", got.began.length, "clicks");
}
await browser.close();

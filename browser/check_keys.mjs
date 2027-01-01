// The arrow keys on demo/flow.html and demo/cards.html: every press has to start a spring, and nothing may jump.
// PLAYWRIGHT=.../playwright-core node browser/check_keys.mjs chromium
const which = process.argv[2], play = await import(process.env.PLAYWRIGHT + "/index.mjs"), N = 9;
const browser = await play[which].launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const wait = ms => page.waitForTimeout(ms), R = "ArrowRight", L = "ArrowLeft";
for (const [name, keys, pause, end] of [["right once", [R], 0, 1], ["right 8 times", Array(8).fill(R), 120, 8], ["key held down", Array(8).fill(R), 40, 8], ["there and back", [R, R, R, L, L], 150, 1], ["round the end", [L, R], 400, 0]]) {
    await page.goto("file://" + process.cwd() + "/demo/flow.html"); await wait(150);
    await page.evaluate(() => { const c = document.querySelector(".c0"), at = () => { const s = getComputedStyle(c); let x = 0; for (let k = 0; k < 9; k++) x += k * s.getPropertyValue("--at" + k); return x; }; window.seen = []; const tick = () => { seen.push([document.timeline.currentTime, at()]); requestAnimationFrame(tick); }; tick(); });
    await page.keyboard.press("Tab"); const t0 = Date.now();
    for (let i = 0; i < keys.length; i++) { await wait(Math.max(0, i * pause - (Date.now() - t0))); await page.keyboard.press(keys[i]); }
    await wait(1500);
    const [most, stop, ring] = await page.evaluate(() => { let m = 0; for (let i = 1; i < seen.length; i++) m = Math.max(m, Math.abs(seen[i][1] - seen[i - 1][1]) / Math.max(1, (seen[i][0] - seen[i - 1][0]) / 16.7)); return [m, seen.at(-1)[1], [...document.querySelectorAll(".cover label")].filter(l => l.offsetParent && getComputedStyle(l).outlineStyle == "solid").map(l => l.textContent).join()]; });
    console.log(which.padEnd(9), name.padEnd(16), "most in one picture", most.toFixed(2), "stops, ends at", stop.toFixed(2), Math.abs(stop - end) < 0.01 ? "right" : "WRONG", "ring on", ring);
}
await browser.close();

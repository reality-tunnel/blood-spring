// Plays demo/pong.html with a mouse that follows the ball, and checks that each round follows from the one before.
// PLAYWRIGHT=.../playwright-core node browser/check_pong.mjs chromium [seconds] [miss]
const [which, seconds = "20", miss, slow] = process.argv.slice(2), play = await import(process.env.PLAYWRIGHT + "/index.mjs");
const browser = await play[which].launch(), page = await browser.newPage({ viewport: { width: 900, height: 640 } });
await page.goto("file://" + process.cwd() + "/demo/pong.html");
if (slow) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +slow });
const box = await page.locator(".field").boundingBox();
await page.evaluate(() => {
    const e = document.querySelector(".ball"), names = ["x", "y", "vx", "vy", "cpu", "us", "them"]; window.rounds = []; window.frames = 0;
    const tick = () => { frames++; const s = getComputedStyle(e), now = names.map(n => +(+s.getPropertyValue(`--${n}-new`)).toFixed(3)), old = names.map(n => +(+s.getPropertyValue(`--${n}`)).toFixed(3)), key = now.join(); if (!rounds.length || now.some((x, i) => Math.abs(x - rounds.at(-1).now[i]) > .05)) rounds.push({ key, now, old, me: +s.getPropertyValue("--me"), t: performance.now() }); requestAnimationFrame(tick); }; tick();
});
await page.mouse.move(box.x + 300, box.y + 210); await page.mouse.down(); await page.mouse.up();
const t0 = Date.now(); let shots = 0;
while (Date.now() - t0 < seconds * 1000) {
    const y = await page.evaluate(() => rounds.at(-1).now[1]); await page.mouse.move(box.x + 300, box.y + (miss == "miss" ? 5 : Math.min(Math.max(y + 18 * Math.sin(Date.now() / 300), 4), 415)));
    if (shots < 4 && Date.now() - t0 > 1500 + shots * 2500) await page.screenshot({ path: `/tmp/toys/pong_${which}${miss || ''}${shots++}.png` });
    await page.waitForTimeout(30);
}
const { rounds, frames } = await page.evaluate(() => ({ rounds, frames })); let wrong = 0, steps = 0, hits = 0, gaps = [];
for (let i = 1; i < rounds.length; i++) {
    const a = rounds[i - 1].now, b = rounds[i].now, [x, y, vx, vy] = a, ax = x + vx, ay = y + vy;
    if (Math.abs(rounds[i].t - rounds[i - 1].t) < 20) continue; // the same round, seen with the bat in another place
    gaps.push(rounds[i].t - rounds[i - 1].t); steps++;
    const lost = ax < -10, won = ax > 730; if (Math.sign(b[2]) != Math.sign(vx) && !lost && !won) hits++;
    const wantX = lost || won ? 360 : Math.sign(b[2]) != Math.sign(vx) && b[2] ? (vx < 0 ? 42 : 678) : ax, wantY = lost || won ? 210 : Math.min(Math.max(ay, 8), 412);
    if (Math.abs(b[0] - wantX) > 0.1 || Math.abs(b[1] - wantY) > 0.1 || b[5] != a[5] + won || b[6] != a[6] + lost) { wrong++; if (wrong < 4) console.log("  wrong:", a, "->", b); }
}
gaps.sort((a, b) => a - b); console.log(which, steps, "rounds,", wrong, "wrong,", hits, "hits, score", rounds.at(-1).now.slice(5).join(":"), "| a round takes", gaps[gaps.length >> 1]?.toFixed(0), "ms, slowest", gaps.at(-1)?.toFixed(0), "|", (frames / seconds).toFixed(0), "pictures a second");
await browser.close();

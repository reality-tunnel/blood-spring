// Plays demo/pong.html with the keys, as people do: press Play, leave the mouse where it is, use the arrows.
// PLAYWRIGHT=.../playwright-core node browser/check_keys_pong.mjs chromium
const which = process.argv[2], play = await import(process.env.PLAYWRIGHT + "/index.mjs"), b = await play[which].launch(), p = await b.newPage({ viewport: { width: 900, height: 640 } });
await p.goto("file://" + process.cwd() + "/demo/pong.html"); const me = () => p.evaluate(() => Math.round(getComputedStyle(document.querySelector(".me")).getPropertyValue("--me"))), wait = ms => p.waitForTimeout(ms);
const c = await p.locator(".court").boundingBox(), at = y => p.mouse.move(c.x + 360, c.y + y), out = [];
await at(210); await p.mouse.down(); await p.mouse.up(); await wait(400); out.push("Play " + await me());
await at(100); await wait(400); out.push("mouse at 100: " + await me());
for (let i = 0; i < 4; i++) { await p.keyboard.press("ArrowDown"); await wait(40); } await wait(400); out.push("4 x down: " + await me());
await at(110); await wait(400); out.push("mouse nudged: " + await me());
for (let i = 0; i < 9; i++) { await p.keyboard.press("ArrowUp"); await wait(40); } await wait(400); out.push("9 x up: " + await me());
await p.mouse.down(); await p.mouse.up(); await at(300); await wait(400); out.push("click, mouse at 300: " + await me());
await at(-40); await wait(400); out.push("above the court: " + await me());
await p.locator(".stop").click(); await wait(300); out.push("New game: start " + await p.locator(".start").isVisible());
await p.reload(); await p.keyboard.press("Tab"); await p.keyboard.press("Space"); await wait(100); await p.keyboard.press("ArrowDown"); await wait(400); out.push("keys only: " + await me() + ", running " + !(await p.locator(".start").isVisible()));
console.log(which, "|", out.join(" | ")); await b.close();

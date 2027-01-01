// Plays demo/pong.html with the keys, as people do. It looks seldom, because looking helps the browser.
// PLAYWRIGHT=.../playwright-core node browser/check_keys_pong.mjs chromium
const which = process.argv[2], play = await import(process.env.PLAYWRIGHT + "/index.mjs"), b = await play[which].launch(), p = await b.newPage({ viewport: { width: 900, height: 640 } });
await p.goto("file://" + process.cwd() + "/demo/pong.html"); const wait = ms => p.waitForTimeout(ms), me = async () => { await wait(450); return p.evaluate(() => Math.round(getComputedStyle(document.querySelector(".me")).getPropertyValue("--bat"))); };
const c = await p.locator(".field").boundingBox(), at = y => p.mouse.move(c.x + 360, c.y + y), click = async () => { await p.mouse.down(); await p.mouse.up(); await wait(150); }, keys = async (k, n, ms = 60) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await wait(ms); } };
let wrong = 0; const is = async (what, want) => { const got = await me(); if (Math.abs(got - want) > 11) { wrong++; console.log(`${which}: ${what}: ${got} and not ${want}`); } };
await at(210); await click(); await is("play", 210); await keys("ArrowDown", 1); await is("one down", 230); await at(50); await is("mouse", 50); await keys("ArrowUp", 1); await is("one up from the mouse", 30);
await keys("ArrowUp", 11); await is("against the top", 10); await keys("ArrowDown", 3); await is("down again", 70); await click(); await is("a click changes nothing", 70); await keys("ArrowDown", 5); await is("keys after a click", 170);
await p.mouse.move(40, 600); await click(); await keys("ArrowUp", 2); await is("keys after a click beside it", 130); await keys("ArrowDown", 20, 25); await is("held down", 410); await keys("ArrowUp", 2); await is("and up", 370); await at(300); await is("mouse again", 310);
await p.locator(".stop").click(); await wait(200); if (!await p.locator(".start").isVisible()) { wrong++; console.log(which, "New game doesn't stop it"); }
await p.reload(); await p.keyboard.press("Tab"); await p.keyboard.press("Space"); await keys("ArrowDown", 2); if (await p.locator(".start").isVisible()) { wrong++; console.log(which, "the keys alone don't start it"); }
console.log(which, wrong ? wrong + " wrong" : "all right"); await b.close();

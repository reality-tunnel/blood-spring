// Presses the keys of demo/finish.html in all browsers and prints what the style sheet makes of it.
// PLAYWRIGHT=.../playwright-core node browser/finish.mjs chromium tra color:
const [which, ...words] = process.argv.slice(2);
const play = await import(process.env.PLAYWRIGHT + "/index.mjs");
const letters = (await import("node:fs")).readFileSync("gpt/css.txt", "utf8").split("\n")[0];
const browser = await play[which].launch(), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("file://" + process.cwd() + "/demo/finish.html");
const line = () => page.evaluate(() => [...document.querySelectorAll(".line b")].map(b => +getComputedStyle(b).getPropertyValue("--sign"))).then(x => x.map(i => letters[i] ?? "").join(""));
for (const word of words) {
    await page.locator("button").click();
    for (const sign of word) {
        await page.locator(`label:visible:has([value="${letters.indexOf(sign)}"])`).click();
    }
    const first = await line();
    await page.locator(".below label:visible").click();
    console.log(which, "|", first, "|", await line(), "|", await page.locator(".keys:visible").count(), "keyboard,", await page.locator(".keys label:visible").count(), "keys, wider than the window:", await page.evaluate(() => document.documentElement.scrollWidth > innerWidth));
    if (word.length == 18) await page.screenshot({ path: `/tmp/full_${which}.png` });
}
await browser.close();

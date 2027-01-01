// The pictures that go with links to the pages, 1280 by 640: each page itself, caught in the act, with a headline.
//   PLAYWRIGHT=.../playwright-core node browser/share.mjs [name ...]     writes assets/share-NAME.jpg
import { createRequire } from "node:module"; import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), letters = readFileSync("gpt/css.txt", "utf8").split("\n")[0];
// Clicks the label in sight that leads somewhere, and stops all clocks at `ms`.
const at = (page, ms) => page.evaluate(ms => { document.body.offsetWidth; for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }, ms);
const pages = {
    finish: {
        say: ["CSS that", "writes CSS."], css: "form{display:block;padding:0}h1,.below,.more{display:none!important}.line{position:absolute!important;left:556px;top:60px;width:684px!important;max-width:none!important;height:520px!important}.keys{grid-template-rows:repeat(5,72px)!important}.keys label{height:72px!important}.line{font-size:36px!important}b::before{animation:none!important}",
        act: async p => { for (const c of "tra") await p.locator(`label:visible:has([value="${letters.indexOf(c)}"])`).click(); },
    },
    flow: {
        say: ["Cover flow on springs."], css: ".room{top:50px;zoom:1.35}.say{top:34px!important;left:0!important;right:0;text-align:center}",
        act: async p => { await p.evaluate(() => [...document.querySelectorAll(".cover")[4].querySelectorAll("label")].find(l => l.offsetParent).click()); await p.waitForTimeout(1500); },
    },
    wave: {
        say: ["Colour", "on springs."], css: "form{display:none!important}body{display:block!important}.wall{position:absolute!important;left:400px;top:46px;zoom:1.52}",
        act: async p => { await p.evaluate(() => { document.querySelector("#go-1").checked = true; }); await at(p, 130); },
    },
    hang: {
        say: [], css: ".top h1{zoom:1.1}.lamps{margin-top:-300px!important;border:0!important}",
        act: async p => { await p.mouse.move(640, 300); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 20); await p.waitForTimeout(30); } await p.waitForTimeout(260); },
    },
    pong: {
        say: ["Pong,", "in CSS."], css: "form>*:not(:has(.field)){display:none!important}body{display:block!important}.field{position:absolute!important;left:500px;top:110px;zoom:1}",
        act: async p => { await p.locator(".start").click(); await p.mouse.move(900, 250); await p.waitForTimeout(3300); },
    },
    cards: {
        say: ["A deck of cards", "on springs."], css: "form{visibility:hidden}.scene{position:absolute!important;left:552px;top:70px;zoom:1.02}.say{color:#eef0e6}.say+.say{color:#eef0e6}",
        act: async p => { await p.evaluate(() => { document.querySelector("#open-1").checked = true; document.body.offsetWidth; for (const a of document.getAnimations()) a.finish(); }); },
    },
    trailer: {
        say: ["Not a video.", "A web page."], css: "h1:not(.say){display:none!important}.stage{left:76%!important}",
        act: async p => { await p.evaluate(() => document.documentElement.classList.add("film")); await at(p, 2300); },
    },
};
const b = await pw.chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] }), names = process.argv.slice(2);
await Promise.all((names.length ? names : Object.keys(pages)).map(async name => {
    const { say, css, act } = pages[name], p = await b.newPage({ viewport: { width: 1280, height: 640 } });
    await p.goto(pathToFileURL(resolve(`demo/${name}.html`)).href);
    await p.addStyleTag({ content: `.say{position:absolute!important;left:48px;margin:0;z-index:9;font:400 84px/1.08 ui-serif,Georgia,serif!important;color:#f3e9d8;white-space:nowrap}${css}` });
    await p.evaluate(([say]) => {
        const tall = say.length * 91 + 0, top = 320 - tall / 2;
        say.forEach((t, i) => document.body.insertAdjacentHTML("beforeend", `<div class=say style="top:${top + i * 91}px">${t}</div>`));
    }, [say]);
    await act(p); await p.waitForTimeout(200);
    await p.screenshot({ path: `assets/share-${name}.jpg`, type: "jpeg", quality: 90 });
}));
await b.close();

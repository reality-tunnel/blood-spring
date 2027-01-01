// One picture of a page: node browser/still.mjs PAGE OUT wide high
import { createRequire } from "node:module"; import { resolve } from "node:path"; import { pathToFileURL } from "node:url";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT), [page, out, wide, high] = process.argv.slice(2), b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: +wide, height: +high } });
await p.goto(pathToFileURL(resolve(page)).href); await p.waitForTimeout(600); await p.screenshot({ path: out, ...(out.endsWith("jpg") ? { type: "jpeg", quality: 92 } : {}) }); await b.close();

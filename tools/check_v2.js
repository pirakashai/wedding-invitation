// Checks that Invitation 2's wedding facts (v2/content.js) match Invitation 1's CONFIG (index.html).
// Run from the repository folder: node tools/check_v2.js   (exit code 1 when something differs)
const fs = require("fs"), vm = require("vm");
const html = fs.readFileSync("index.html", "utf8");
const cfgSrc = html.match(/const CONFIG = (\{[\s\S]*?\n\});/)[1];
const C = vm.runInNewContext("(" + cfgSrc + ")");
const box = { window: {} }; vm.runInNewContext(fs.readFileSync("v2/content.js", "utf8"), box);
const W = box.window.V2.wedding;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const checks = [
  ["bride", { en: C.bride.en, full: C.bride.full }, W.bride], ["groom", { en: C.groom.en, full: C.groom.full }, W.groom],
  ...["date", "dateText", "muhurthamStart", "muhurthamEnd", "calStart", "calEnd", "muhurthamText"].map(k => [k, C[k], W[k]]),
  ["venue", C.venue, W.venue], ["timeline", C.timeline, W.timeline], ["contacts", C.contacts, W.contacts],
  ["music", "../" + C.music, W.music]
];
let bad = 0;
for (const [k, a, b] of checks) { const ok = same(a, b); if (!ok) bad++; console.log((ok ? "same      " : "DIFFERENT ") + k + (ok ? "" : "\n  Invitation 1: " + JSON.stringify(a) + "\n  Invitation 2: " + JSON.stringify(b))); }
process.exit(bad ? 1 : 0);

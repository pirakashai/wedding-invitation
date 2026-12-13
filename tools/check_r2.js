// Checks that Reception Invitation 2's facts (reception/v2/content.js) match Reception Invitation 1's CONFIG
// (reception/index.html). Run from the repository folder: node tools/check_r2.js   (exit code 1 when something differs)
const fs = require("fs"), vm = require("vm");
const html = fs.readFileSync("reception/index.html", "utf8");
const C = vm.runInNewContext("(" + html.match(/const CONFIG = (\{[\s\S]*?\n\});/)[1] + ")");
const box = { window: {} }; vm.runInNewContext(fs.readFileSync("reception/v2/content.js", "utf8"), box);
const R = box.window.R2.reception;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const checks = [["bride", C.bride, R.bride], ["groom", C.groom, R.groom], ["date", C.date, R.date], ["defaultTime", C.defaultTime, R.defaultTime],
  ["hours", C.hours, R.hours], ["venue", C.venue, R.venue], ["contacts", C.contacts, R.contacts]];
let bad = 0;
for (const [k, a, b] of checks) { const ok = same(a, b); if (!ok) bad++; console.log((ok ? "same      " : "DIFFERENT ") + k + (ok ? "" : "\n  Reception 1: " + JSON.stringify(a) + "\n  Reception 2: " + JSON.stringify(b))); }
process.exit(bad ? 1 : 0);

// Checks that Combined Invitation 2's facts (both/v2/content.js) match Wedding Invitation 2 (v2/content.js) and
// Reception Invitation 2 (reception/v2/content.js). Run from the repository folder: node tools/check_c2.js
// (exit code 1 when something differs). Reply-by dates, reception times and songs are per guest from the portal.
const fs = require("fs"), vm = require("vm");
const load = (f, k) => { const box = { window: {} }; vm.runInNewContext(fs.readFileSync(f, "utf8"), box); return box.window[k]; };
const W2 = load("v2/content.js", "V2").wedding, R2 = load("reception/v2/content.js", "R2").reception, C2 = load("both/v2/content.js", "C2");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pick = (o, ks) => Object.fromEntries(ks.map(k => [k, o[k]]));
const WK = ["date", "dateText", "muhurthamStart", "muhurthamEnd", "calStart", "calEnd", "muhurthamText", "venue"];
const checks = [
  ["wedding facts", pick(W2, WK), pick(C2.wedding, WK)],
  ["reception facts", pick(R2, ["date", "defaultTime", "hours", "venue"]), pick(C2.reception, ["date", "defaultTime", "hours", "venue"])],
  ["first names", [W2.bride.en, W2.groom.en, R2.bride.en, R2.groom.en], [C2.couple.bride.en, C2.couple.groom.en, C2.couple.bride.en, C2.couple.groom.en]],
  ["full names (V04 adds the title Dr.)", [W2.bride.full, W2.groom.full], [C2.couple.bride.full.replace(/^Dr\. /, ""), C2.couple.groom.full]],
  ["contacts", W2.contacts, C2.contacts], ["contacts (reception)", R2.contacts, C2.contacts],
  ["wedding date 22 Jan 2027, reception 23 Jan 2027", ["2027-01-22", "2027-01-23"], [C2.wedding.date, C2.reception.date]]
];
let bad = 0;
for (const [k, a, b] of checks) { const ok = same(a, b); if (!ok) bad++; console.log((ok ? "same      " : "DIFFERENT ") + k + (ok ? "" : "\n  expected: " + JSON.stringify(a) + "\n  combined: " + JSON.stringify(b))); }
process.exit(bad ? 1 : 0);

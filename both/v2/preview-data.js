/* =========================================================================
   Combined Invitation 2 — SAFE PREVIEW DATA (synthetic guests only)
   Loaded only when the link has ?demo=<scenario>. In that mode the page never
   contacts the live Apps Script: guest lookups and replies are answered here,
   and replies are kept in this browser tab only (sessionStorage).
   No real guest names, codes or numbers appear in this file.
   ========================================================================= */
(function (root) {
  "use strict";
  const yes = { status: "Attending", veg: 2, nonveg: 1, message: "So happy for you both!" };
  const yes1 = { status: "Attending", veg: 1, nonveg: 0, message: "" };
  const no = { status: "Declined", veg: 0, nonveg: 0, message: "Blessings from afar." };
  const RS = o => Object.assign({ rsvpBy: "2026-12-29", rsvpByText: "29 December 2026", closed: false, song: "Anbil-Avan.mp3", time: "18:00" }, o || {});
  const S = (o, r) => Object.assign({ rsvpBy: "2026-12-29", rsvpByText: "29 December 2026", closed: false, song: "Saarattu-Vandiyila.mp3", weddingDesign: "1", receptionDesign: "1", combinedDesign: "2" }, o || {}, { reception: RS(r) });
  const G = o => Object.assign({ name: "Test Guest Kamala", max: 4, invitedTo: "Both", wedding: null, reception: null }, o);
  const COLL = { rsvpBy: "2026-12-22", rsvpByText: "22 December 2026" };
  const PAST = { rsvpBy: "2026-12-01", rsvpByText: "1 December 2026", closed: true };

  /* scenario: { guest, settings (wedding + design), reception (settings.reception), delay, fail, sendFail: "w"|"r"|true, serverClosed: "w"|"r"|true } */
  const SCENARIOS = {
    pending:       { label: "Both events, not replied (reception 6 pm)", guest: G({}) },
    time5:         { label: "Reception 5 pm allocation", guest: G({ name: "Test Guest Early" }), reception: { time: "17:00" } },
    time7:         { label: "Reception 7 pm allocation", guest: G({ name: "Test Guest Late" }), reception: { time: "19:00" } },
    bothyes:       { label: "Returning: coming to both", guest: G({ wedding: yes, reception: yes }) },
    bothno:        { label: "Returning: not coming to either", guest: G({ wedding: no, reception: no }) },
    wyesrno:       { label: "Returning: wedding yes, reception no", guest: G({ wedding: yes, reception: no }) },
    wnoryes:       { label: "Returning: wedding no, reception yes", guest: G({ wedding: no, reception: yes1 }) },
    wonly:         { label: "Returning: replied to the wedding only", guest: G({ wedding: yes }) },
    ronly:         { label: "Returning: replied to the reception only", guest: G({ reception: no }) },
    colleague:     { label: "Colleague (reply by 22 Dec for both)", guest: G({ name: "Test Colleague" }), settings: COLL, reception: COLL },
    wclosed:       { label: "Wedding replies closed, reception still open", guest: G({}), settings: PAST },
    rclosed:       { label: "Reception replies closed, wedding still open", guest: G({ wedding: yes }), reception: PAST },
    allclosed:     { label: "Both closed, had replied to the wedding", guest: G({ wedding: yes }), settings: PAST, reception: PAST },
    serverclosed:  { label: "Server closes the reception on send", guest: G({}), serverClosed: "r" },
    max1:          { label: "Allowance of 1 person", guest: G({ name: "Test Guest Single", max: 1 }) },
    longname:      { label: "Very long name (longer than any real guest)", guest: G({ name: "Test Guest Thiruchelvam Kanagasabapathy Ponnambalam and Family", max: 6 }) },
    generic:       { label: "Generic link (no guest code)", guest: null },
    wedding:       { label: "Wedding-only guest (moves to their own invitation)", guest: G({ name: "Test Guest Wedding", invitedTo: "Wedding" }) },
    reception:     { label: "Reception-only guest (moves to their own invitation)", guest: G({ name: "Test Guest Reception", invitedTo: "Reception" }) },
    notinvited:    { label: "Not invited (moves to Combined Invitation 1)", guest: G({ name: "Test Guest Not Invited", invitedTo: "Not invited" }) },
    design1:       { label: "Active combined design is Invitation 1", guest: G({}), settings: { combinedDesign: "1" } },
    nosong:        { label: "No invitation song set (uses reception song)", guest: G({}), settings: { song: "" } },
    slow:          { label: "Slow connection (4 s)", guest: G({}), delay: 4000 },
    error:         { label: "Network error", guest: G({}), fail: true },
    sendfail:      { label: "Reception reply fails to send (wedding saves)", guest: G({}), sendFail: "r" }
  };

  function store(id) { try { return JSON.parse(sessionStorage.getItem("c2demo-" + id) || "{}"); } catch (e) { return {}; } }
  function keep(id, v) { try { sessionStorage.setItem("c2demo-" + id, JSON.stringify(v)); } catch (e) {} }

  function api(id) {
    const sc = SCENARIOS[id] || SCENARIOS.pending;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const log = [];
    return {
      kind: "demo", scenario: id, label: sc.label, log: log,
      async guest() {
        await wait(sc.delay || 250);
        if (sc.fail) throw new Error("Simulated network error");
        const g = sc.guest ? JSON.parse(JSON.stringify(sc.guest)) : null;
        const saved = store(id);
        if (g && saved.w) g.wedding = saved.w;
        if (g && saved.r) g.reception = saved.r;
        return { ok: true, guest: g, settings: S(sc.settings, sc.reception) };
      },
      async rsvp(p) {
        log.push(JSON.parse(JSON.stringify(p)));
        await wait(500);
        const e = p.event === "reception" ? "r" : "w";
        if (sc.sendFail === true || sc.sendFail === e) throw new Error("Simulated network error");
        const closedHere = e === "w" ? (sc.settings && sc.settings.closed) : (sc.reception && sc.reception.closed);
        if (sc.serverClosed === true || sc.serverClosed === e || closedHere) return { ok: false, closed: true, error: "Replies have closed" };
        const max = sc.guest ? (Number(sc.guest.max) || 1) : 10;
        const isYes = p.attending === "yes";
        if (isYes && p.veg + p.nonveg === 0) return { ok: false, error: "Add the number of meals" };
        if (p.veg + p.nonveg > max) return { ok: false, error: "If more of you are coming, please call us" };
        if (sc.guest) { const s = store(id); s[e] = { status: isYes ? "Attending" : "Declined", veg: p.veg, nonveg: p.nonveg, message: p.message }; keep(id, s); }
        return { ok: true, demo: true };
      }
    };
  }
  root.C2Demo = { api: api, SCENARIOS: SCENARIOS, reset: id => { try { sessionStorage.removeItem("c2demo-" + id); } catch (e) {} } };
})(window);

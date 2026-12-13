/* =========================================================================
   Reception Invitation 2 — SAFE PREVIEW DATA (synthetic guests only)
   Loaded only when the link has ?demo=<scenario>. In that mode the page never
   contacts the live Apps Script: guest lookups and replies are answered here,
   and replies are kept in this browser tab only (sessionStorage).
   No real guest names, codes or numbers appear in this file.
   ========================================================================= */
(function (root) {
  "use strict";
  const yes = { status: "Attending", veg: 2, nonveg: 1, message: "So happy for you both!" };
  const no = { status: "Declined", veg: 0, nonveg: 0, message: "Blessings from afar." };
  const RS = (o) => Object.assign({ rsvpBy: "2026-12-29", rsvpByText: "29 December 2026", closed: false, song: "Anbil-Avan.mp3", time: "18:00" }, o || {});
  const S = (o, r) => Object.assign({ rsvpBy: "2026-12-29", rsvpByText: "29 December 2026", closed: false, song: "Saarattu-Vandiyila.mp3", weddingDesign: "2", receptionDesign: "2" }, o || {}, { reception: RS(r) });
  const G = (o) => Object.assign({ name: "Test Guest Kamala", max: 4, invitedTo: "Reception", wedding: null, reception: null }, o);

  /* scenario: { guest, settings, reception (settings.reception), delay, fail, sendFail, serverClosed } */
  const SCENARIOS = {
    pending:        { label: "Reception guest, not replied (6 pm default)", guest: G({}) },
    longname:       { label: "Very long name (longer than any real guest)", guest: G({ name: "Test Guest Thiruchelvam Kanagasabapathy Ponnambalam and Family", max: 6 }) },
    attending:      { label: "Returning guest, coming", guest: G({ reception: yes }) },
    declined:       { label: "Returning guest, not coming", guest: G({ reception: no }) },
    max1:           { label: "Allowance of 1 person", guest: G({ name: "Test Guest Single", max: 1 }) },
    time5:          { label: "Own time 5 pm (guest override)", guest: G({ name: "Test Guest Early" }), reception: { time: "17:00" } },
    time1930:       { label: "Group time 7.30 pm", guest: G({ name: "Test Guest Late" }), reception: { time: "19:30" } },
    colleague:      { label: "Colleague (own date 22 Dec)", guest: G({ name: "Test Colleague" }), reception: { rsvpBy: "2026-12-22", rsvpByText: "22 December 2026" } },
    closed:         { label: "Replies closed, not replied", guest: G({}), reception: { rsvpBy: "2026-12-01", rsvpByText: "1 December 2026", closed: true } },
    closedreplied:  { label: "Replies closed, had replied", guest: G({ reception: yes }), reception: { rsvpBy: "2026-12-01", rsvpByText: "1 December 2026", closed: true } },
    serverclosed:   { label: "Server closes replies on send", guest: G({}), serverClosed: true },
    generic:        { label: "Generic link (no guest code)", guest: null },
    both:           { label: "Invited to both events", guest: G({ name: "Test Guest Both", invitedTo: "Both" }) },
    bothreplied:    { label: "Both events, reception reply only", guest: G({ name: "Test Guest Both", invitedTo: "Both", reception: yes }) },
    wedding:        { label: "Wedding only (moves to the wedding)", guest: G({ name: "Test Guest Wedding", invitedTo: "Wedding" }) },
    notinvited:     { label: "Not invited", guest: G({ name: "Test Guest Not Invited", invitedTo: "Not invited" }) },
    design1:        { label: "Active reception design is Invitation 1", guest: G({}), settings: { receptionDesign: "1" } },
    nosong:         { label: "No reception song set (uses wedding song)", guest: G({}), reception: { song: "" } },
    slow:           { label: "Slow connection (4 s)", guest: G({}), delay: 4000 },
    error:          { label: "Network error", guest: G({}), fail: true },
    sendfail:       { label: "Reply fails to send", guest: G({}), sendFail: true }
  };

  function store(id) { try { return JSON.parse(sessionStorage.getItem("r2demo-" + id) || "null"); } catch (e) { return null; } }
  function keep(id, v) { try { sessionStorage.setItem("r2demo-" + id, JSON.stringify(v)); } catch (e) {} }

  function api(id) {
    const sc = SCENARIOS[id] || SCENARIOS.pending;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    return {
      kind: "demo", scenario: id, label: sc.label,
      async guest() {
        await wait(sc.delay || 250);
        if (sc.fail) throw new Error("Simulated network error");
        const g = sc.guest ? JSON.parse(JSON.stringify(sc.guest)) : null;
        const saved = store(id);
        if (g && saved) g.reception = saved;
        return { ok: true, guest: g, settings: S(sc.settings, sc.reception) };
      },
      async rsvp(p) {
        await wait(600);
        if (sc.sendFail) throw new Error("Simulated network error");
        if (p.event !== "reception") return { ok: false, error: "Wrong event" };
        if (sc.serverClosed || (sc.reception && sc.reception.closed)) return { ok: false, closed: true, error: "Replies have closed" };
        const max = 30;   // mirrors the server: the invitation number never limits a reply
        const isYes = p.attending === "yes";
        if (isYes && p.veg + p.nonveg === 0) return { ok: false, error: "Add the number of meals" };
        if (p.veg + p.nonveg > max) return { ok: false, error: "For more than 30 people, please call us" };
        if (sc.guest) keep(id, { status: isYes ? "Attending" : "Declined", veg: p.veg, nonveg: p.nonveg, message: p.message });
        return { ok: true, demo: true };
      }
    };
  }
  root.R2Demo = { api: api, SCENARIOS: SCENARIOS, reset: id => { try { sessionStorage.removeItem("r2demo-" + id); } catch (e) {} } };
})(window);

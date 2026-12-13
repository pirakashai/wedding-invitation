/* =========================================================================
   Shared guest logic for the wedding invitations.
   Used by Invitation 2 (v2/). Invitation 1 (index.html, both/) keeps its own
   built-in copy of the same rules and is deliberately not rewired before the
   invitation milestones. The rules below mirror index.html exactly:
   - personal link ?g=CODE, legacy #g-CODE
   - preview links ?pv=pending|yes|no&inv=…&t=HH:MM (made-up guest, never saved)
   - GET  API?action=guest&code=CODE
   - POST {action:"rsvp", event, code, name, attending, veg, nonveg, total, message, at}
   No page in this folder reads or writes anything else.
   ========================================================================= */
(function (root) {
  "use strict";
  const Core = {};

  /* ---------- Link ---------- */
  Core.readLink = function (loc) {
    const q = new URLSearchParams(loc.search || "");
    let code = q.get("g") || "";
    if (!code && (loc.hash || "").startsWith("#g-")) code = loc.hash.slice(3);
    const pv = /^(pending|yes|no)$/.test(q.get("pv") || "") ? q.get("pv") : "";
    if (pv) code = "";
    // test guests: ?demo=NAME, or #demo-NAME where a host keeps only the #part (e.g. a shared preview page)
    const demo = q.get("demo") || ((loc.hash || "").startsWith("#demo-") ? loc.hash.slice(6) : "");
    return { code: code, pv: pv, inv: q.get("inv") || "", t: q.get("t") || "", d: q.get("d") || "", demo: demo, search: loc.search || "" };
  };
  /* Query string that carries the guest (or the preview) to another invitation page */
  Core.qs = function (link) {
    if (link.pv || link.demo) return link.search;
    return "?g=" + encodeURIComponent(link.code);
  };

  /* ---------- Data service: the live Apps Script, read and RSVP only ---------- */
  Core.httpApi = function (url, opts) {
    opts = opts || {};
    const readOnly = !!opts.readOnly;
    async function withTimeout(p, ms) {
      let t; const timeout = new Promise((_, rej) => { t = setTimeout(() => rej(new Error("timeout")), ms); });
      try { return await Promise.race([p, timeout]); } finally { clearTimeout(t); }
    }
    return {
      kind: readOnly ? "preview" : "live",
      async guest(code) {
        const r = await withTimeout(fetch(url + "?action=guest&code=" + encodeURIComponent(code || "")), opts.timeout || 15000);
        return await r.json();
      },
      async rsvp(payload) {
        if (readOnly) return { ok: true, preview: true };   // previews never send a reply
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        return await r.json();
      }
    };
  };

  /* Same made-up guest as Invitation 1's preview mode */
  Core.previewData = function (j, link, ev) {
    j = (j && j.ok) ? j : { ok: true, settings: (j && j.settings) || {} };
    j.settings = j.settings || {};
    const st = link.pv === "yes" ? { status: "Attending", veg: 1, nonveg: 1, message: "" }
      : link.pv === "no" ? { status: "Declined", veg: 0, nonveg: 0, message: "" } : { status: "Pending" };
    const inv = link.inv || { w: "Wedding", r: "Reception", both: "Both" }[ev];
    j.guest = { name: "Preview Guest", max: 4, invitedTo: inv, wedding: st, reception: st };
    if (/^\d{1,2}:\d{2}$/.test(link.t)) j.settings.reception = Object.assign({}, j.settings.reception || {}, { time: link.t });
    return j;
  };

  /* ---------- Event routing (same table as Invitation 1) ---------- */
  const WANT = { Wedding: "w", Reception: "r", Both: "both" };
  /* Returns the folder this guest belongs in, or "" to stay. Unknown values (e.g. "Not invited") stay, as in Invitation 1. */
  Core.routeFor = function (invitedTo, here) {
    const want = WANT[invitedTo];
    if (!want) return "";
    const okHere = want === here || (want === "both" && here !== "both");
    return okHere ? "" : { w: "", r: "reception/", both: "both/" }[want];
  };

  /* Active wedding design from the portal. Anything other than "2" means Invitation 1. */
  Core.weddingDesign = function (settings) {
    return settings && String(settings.weddingDesign || "").trim() === "2" ? "2" : "1";
  };

  /* ---------- Reply-by ---------- */
  Core.closedByDate = function (rsvpBy, now) {
    return !!rsvpBy && (now || new Date()) > new Date(rsvpBy + "T23:59:59+05:30");
  };

  /* ---------- Links ---------- */
  Core.digits = p => String(p || "").replace(/[^\d]/g, "");
  Core.tel = p => "tel:+" + Core.digits(p);
  Core.wa = (p, text) => "https://wa.me/" + Core.digits(p) + (text ? "?text=" + encodeURIComponent(text) : "");
  Core.calendarUrl = function (W, label) {
    const fmt = s => new Date(s).toISOString().replace(/[-:]|\.\d{3}/g, "");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE"
      + "&text=" + encodeURIComponent(`${label || "Wedding"} of ${W.bride.en} & ${W.groom.en}`)
      + "&dates=" + fmt(W.calStart || W.muhurthamStart) + "/" + fmt(W.calEnd || W.muhurthamEnd)
      + "&location=" + encodeURIComponent(`${W.venue.name}, ${W.venue.area}`)
      + "&details=" + encodeURIComponent(`Muhurtham ${W.muhurthamText}`);
  };

  /* ---------- RSVP ---------- */
  /* Client-side checks, in the same order and words as Invitation 1 */
  Core.checkReply = function (r, T) {
    if (!r.attending) return T.errChoose;
    if (r.attending === "yes" && (r.veg + r.nonveg) === 0) return T.errMeals;
    if (!r.name) return T.errName;
    return "";
  };
  Core.rsvpPayload = function (ev, r, code) {
    const yes = r.attending === "yes";
    return {
      action: "rsvp", event: ev === "r" ? "reception" : "wedding",
      code: code, name: r.name, attending: r.attending,
      veg: yes ? r.veg : 0, nonveg: yes ? r.nonveg : 0, total: yes ? r.veg + r.nonveg : 0,
      message: r.message || "", at: new Date().toISOString()
    };
  };
  /* Prior reply from the server, in the shape the page keeps */
  Core.priorReply = function (p) {
    if (!p || (p.status !== "Attending" && p.status !== "Declined")) return null;
    const v = parseInt(p.veg, 10) || 0, n = parseInt(p.nonveg, 10) || 0;
    return { attending: p.status === "Attending" ? "yes" : "no", veg: v, nonveg: n, total: v + n, message: p.message || "" };
  };

  root.InviteCore = Core;
  if (typeof module !== "undefined") module.exports = Core;
})(typeof window !== "undefined" ? window : globalThis);

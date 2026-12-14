/* Reception Invitation 2 "Our Journey" — page logic.
   Guest rules come from ../../shared/invite-core.js (same link, API and RSVP contract as Reception
   Invitation 1); words and pictures from content.js. */
(async function () {
  "use strict";
  const V = window.R2, R = V.reception, T = V.rsvp, Core = window.InviteCore;
  const $ = id => document.getElementById(id);
  const EV = "r";
  const link = Core.readLink(location);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);

  /* ---------- Data service ---------- */
  let api = null, mode = "none";
  if (link.demo) {
    await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "preview-data.js?v=1"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    api = window.R2Demo.api(link.demo); mode = "demo";
  } else if (window.WEDDING_API) {
    api = Core.httpApi(window.WEDDING_API, { readOnly: !!link.pv }); mode = link.pv ? "pv" : "live";
  }
  const SAVES = mode === "live";   // only a real guest link ever sends a reply

  /* ---------- Static words ---------- */
  document.querySelectorAll("[data-t]").forEach(el => { const v = V.text[el.dataset.t]; if (v != null) el.innerHTML = v; });
  const m = V.opening.monogram;
  $("mono").innerHTML = `${esc(m[0])}<span class="amp">${esc(m[1])}</span>${esc(m[2])}`;
  $("gHeading").textContent = V.opening.heading;
  $("wbCaps").textContent = V.opening.welcomeBack;
  $("side").style.backgroundImage = `url("${V.images.openingStill}")`;
  [["lYes", T.yes], ["lNo", T.no], ["lMeals", T.meals], ["lVeg", T.veg], ["lNv", T.nonveg], ["lName", T.name], ["lWish", T.wish], ["rBtn", T.send], ["rLater", T.later], ["rEdit", T.change], ["lCal", T.addCal], ["lMap", T.directions], ["wbChange", T.change], ["tyEdit", T.change], ["tyRsvp", T.replyNow]]
    .forEach(([id, t]) => $(id).textContent = t);
  $("rName").placeholder = T.name; $("rMsg").placeholder = T.wishPh;
  $("rsvpH").textContent = V.text["p13.title"];
  document.querySelectorAll("[data-xlink]").forEach(a => a.textContent = T.wedding);

  if (mode === "demo" || mode === "pv") {
    const b = document.createElement("div"); b.id = "badge";
    b.textContent = "Preview · not saved" + (mode === "demo" ? " · " + api.label : "");
    document.body.appendChild(b);
  }

  // The page has drawn itself: from here on a problem no longer sends the guest to Invitation 1.
  window.R2READY = true;

  /* ---------- Guest ---------- */
  let G0 = null, PRIOR = null, CLOSED = null, netErr = false, S = {}, TIME = R.defaultTime;
  const design = s => s && String(s.receptionDesign || "").trim() === "2" ? "2" : "1";
  async function load() {
    $("openBtn").disabled = true; $("openLbl").textContent = "Loading…";
    let j = null;
    if (api) {
      try { j = await api.guest(link.code); } catch (e) { netErr = true; }
      if (mode === "pv") j = Core.previewData(j, link, EV);
    }
    if (j && j.ok) {
      S = j.settings || {};
      const RS = S.reception || null;
      if (RS) {
        if (RS.rsvpBy) { R.rsvpBy = RS.rsvpBy; R.rsvpByText = RS.rsvpByText || R.rsvpByText; }
        if (typeof RS.closed === "boolean") CLOSED = RS.closed;
        if (RS.song) R.music = "../../music/" + encodeURIComponent(RS.song);
        if (/^\d{1,2}:\d{2}$/.test(RS.time || "")) TIME = RS.time.padStart(5, "0");
      }
      if (!R.music && S.song) R.music = "../../music/" + encodeURIComponent(S.song);
      if (j.guest) {
        G0 = { name: j.guest.name, max: j.guest.max, invitedTo: j.guest.invitedTo };
        PRIOR = j.guest.reception;
        // Wedding-only guests belong on the wedding invitation (same rule as Reception Invitation 1)
        if (j.guest.invitedTo === "Wedding") {
          location.replace("../../" + (mode === "demo" ? "?pv=pending&inv=Wedding" : Core.qs(link))); return false;
        }
      }
      // Reception Invitation 2 shows only while it is the active reception design; otherwise back to Invitation 1.
      // ?d=2 opens it on purpose (controlled check with a real link); preview links (?pv=) always show it.
      if (link.d !== "2" && mode !== "pv" && design(S) !== "2") {
        location.replace("../" + (mode === "demo" ? "?pv=pending&inv=Reception" : Core.qs(link)) + "&d=1"); return false;
      }
    }
    return true;
  }
  /* DI-03-BUG-01: start the opening motion download now, in parallel with the guest lookup */
  try { const ev = $("motion"); if (ev && !reduced && V.images.openingMotion && V.motion.opening !== false) { ev.preload = "auto"; ev.muted = true; ev.src = V.images.openingMotion; } } catch (e) {}
  if (!(await load())) return;

  /* ---------- Fill in the reception ---------- */
  const START = `${R.date}T${TIME}:00+05:30`;
  const END = new Date(new Date(START).getTime() + R.hours * 36e5).toISOString();
  const d0 = new Date(R.date + "T12:00:00+05:30");
  const dayName = d0.toLocaleDateString("en-GB", { weekday: "long", timeZone: "Asia/Colombo" });
  const monthName = d0.toLocaleDateString("en-GB", { month: "long", timeZone: "Asia/Colombo" });
  const [hh, mm] = TIME.split(":").map(Number);
  const timeText = `${(hh % 12) || 12}${mm ? "." + String(mm).padStart(2, "0") : ""} ${hh < 12 ? "am" : "pm"}`;
  const dateText = `${dayName}, ${d0.getUTCDate()} ${monthName} ${d0.getUTCFullYear()}`;

  const gname = G0 ? G0.name : V.text["p02.generic"];
  $("guestName").textContent = gname;
  if (gname.length > 26) $("guestName").classList.add("long");
  $("nameWrap").hidden = !!G0;
  $("n1").textContent = R.bride.en; $("n2").textContent = R.groom.en;
  $("dateText").textContent = dateText; $("timeText").textContent = timeText;
  $("venueName").textContent = R.venue.name; $("venueArea").textContent = R.venue.area;
  if (V.images.venue) { $("venueImg").src = V.images.venue; $("vimg").hidden = false; $("vmark").hidden = true; }
  $("thanksNames").textContent = `${R.bride.en} & ${R.groom.en}`;
  (function calendar() {
    const y = d0.getUTCFullYear(), mo = d0.getUTCMonth(), day = d0.getUTCDate();
    const first = new Date(Date.UTC(y, mo, 1)).getUTCDay(), days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    let h = `<div class="month">${monthName} ${y}</div><div class="grid">`;
    "SMTWTFS".split("").forEach(x => h += `<span class="wd" aria-hidden="true">${x}</span>`);
    for (let i = 0; i < first; i++) h += `<span></span>`;
    for (let i = 1; i <= days; i++) h += i === day ? `<span class="on" aria-label="Reception day, ${day} ${monthName}">${i}</span>` : `<span>${i}</span>`;
    $("cal").innerHTML = h + "</div>";
  })();
  const card = (c, msg) => `<div class="ccard"><div class="cn">${esc(c.name)}</div><div class="cp">${esc(c.phone)}</div>
     <div class="actions"><a class="btn ghost" href="${Core.tel(c.phone)}">Call</a><a class="btn ghost" href="${Core.wa(c.phone, msg)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`;
  $("contactPanel").innerHTML = R.contacts.map(c => card(c)).join("");
  // Calendar invite: the same as Reception Invitation 1 (guest's own start time, 4 hours)
  const fmt = s => new Date(s).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calTitle = fill(T.calTitle, { bride: R.bride.en, groom: R.groom.en });
  const CAL = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + "&text=" + encodeURIComponent(calTitle) + "&dates=" + fmt(START) + "/" + fmt(END)
    + "&location=" + encodeURIComponent(`${R.venue.name}, ${R.venue.area}`) + "&details=" + encodeURIComponent(calTitle);
  document.querySelectorAll("[data-cal]").forEach(a => a.href = CAL);
  document.querySelectorAll("[data-map]").forEach(a => a.href = R.venue.mapUrl);
  // Guests invited to both events: link across to the wedding (never shown to anyone else)
  if (G0 && G0.invitedTo === "Both") {
    const xw = "../../" + (mode === "demo" ? "?pv=pending&inv=Both" : Core.qs(link));
    document.querySelectorAll("[data-xlink]").forEach(a => { a.href = xw; a.hidden = false; });
  }

  /* ---------- Countdown (Sri Lanka time) ---------- */
  function tick() {
    const s = Math.max(0, Math.floor((new Date(START) - new Date()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    ["cdD", "cdH", "cdM", "cdS"].forEach((k, i) => $(k).textContent = String(v[i]).padStart(2, "0"));
    ["mcD", "mcH", "mcM", "mcS"].forEach((k, i) => $(k).textContent = i === 3 ? String(v[i]).padStart(2, "0") : v[i]);
    if (!s) $("cdNote").textContent = V.text["p11.countDone"];
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Toast, petals, music ---------- */
  let tt; function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }
  function petals(n) {
    if (reduced || document.hidden) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div"); p.className = "petal"; p.setAttribute("aria-hidden", "true");
      const sz = 9 + Math.random() * 11, col = ["#c9b8ec", "#f0cdd8", "#ddd2f2", "#e9d6a6"][i % 4];
      p.innerHTML = `<svg width="${sz}" height="${sz}" viewBox="0 0 10 10"><path d="M5 0 C9 3 9 7 5 10 C1 7 1 3 5 0Z" fill="${col}"/></svg>`;
      p.style.left = Math.random() * 100 + "vw"; p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      p.style.setProperty("--r", (Math.random() * 540) + "deg"); p.style.animationDuration = (5 + Math.random() * 5) + "s";
      p.style.animationDelay = (Math.random() * 2.5) + "s";
      document.body.appendChild(p); setTimeout(() => p.remove(), 13000);
    }
  }
  const audio = $("audio"), mb = $("music");
  if (R.music) audio.src = R.music; else mb.hidden = true;
  const setMusic = on => { mb.setAttribute("aria-pressed", on ? "true" : "false"); mb.setAttribute("aria-label", on ? "Pause music" : "Play music"); };
  setMusic(false);
  function play() { if (!R.music) return; audio.play().then(() => setMusic(true)).catch(() => setMusic(false)); }
  mb.onclick = () => { if (audio.paused) play(); else { audio.pause(); setMusic(false); } };

  /* ---------- Pages ---------- */
  const pages = [...document.querySelectorAll("main .pg")];          // P02..P15
  const N = pages.length + 1;                                           // 15 including the opening
  const P = { date: 11, rsvp: 13, contact: 14, thanks: 15 };
  let cur = 0;                                                          // 0 = opening (P01), else page number
  const sec = n => pages[n - 2];
  const onRsvpUnanswered = () => cur === P.rsvp && $("done").hidden && $("closed").hidden;
  /* Swipe-first (as Wedding Invitation 2): no page numbers; arrows appear after ~4 s without activity
     or on keyboard focus; swipe hints on the first pages until the guest swipes. */
  let swiped = false, idleT = 0;
  function controls() {
    $("nextB").hidden = onRsvpUnanswered() || cur >= N;
    $("prevB").hidden = cur < 2;
    const hint = cur >= 2 && cur <= 4 && !swiped;
    $("hintR").hidden = !hint || $("nextB").hidden; $("hintL").hidden = !hint || cur === 2;
    $("skipB").hidden = cur >= P.date || cur === 2;
    $("rsvpB").hidden = cur >= P.rsvp;
  }
  function wake() {
    document.body.classList.remove("idle"); clearTimeout(idleT);
    if (cur) idleT = setTimeout(() => document.body.classList.add("idle"), 4000);
  }
  ["touchstart", "keydown", "scroll", "wheel"].forEach(ev => addEventListener(ev, e => { if (!(e.target.closest && e.target.closest(".arrow"))) wake(); }, { passive: true }));
  addEventListener("mousemove", () => { if (cur && matchMedia("(hover:hover)").matches) { document.body.classList.add("idle"); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.remove("idle"), 4000); } }, { passive: true });
  function show(n, back) {
    if (n < 1) n = 1;
    if (n > N) n = N;
    if (n === 1) { openGate(); return; }
    pages.forEach(p => p.classList.remove("on", "back"));
    const p = sec(n); p.classList.add("on"); if (back) p.classList.add("back");
    p.prepend($("decor"));
    cur = n; scrollTo(0, 0); controls(); wake();
    const h = p.querySelector("h2"); if (h) h.setAttribute("tabindex", "-1");
    const nx = sec(n + 1); if (nx) nx.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager");
  }
  const canNext = () => !$("nextB").hidden;
  $("prevB").onclick = () => show(cur - 1, true);
  $("nextB").onclick = () => { if (!canNext() || cur >= N) return; show(cur + 1); };
  $("skipB").onclick = () => show(P.date);
  $("rsvpB").onclick = () => show(P.rsvp);
  $("rLater").onclick = () => show(P.contact);
  document.addEventListener("keydown", e => {
    if (!cur || e.target.closest("input,textarea,select")) return;
    if (e.key === "ArrowRight" && canNext() && cur < N) { e.preventDefault(); show(cur + 1); }
    if (e.key === "ArrowLeft" && cur > 1) { e.preventDefault(); show(cur - 1, true); }
  });
  /* Swipe left / right turns the page; up and down scroll normally. Never on the form or a button. */
  let sx = null, sy = 0, st = 0;
  document.addEventListener("touchstart", e => {
    if (!cur || e.target.closest("form,input,textarea,select,button,a,label")) { sx = null; return; }
    const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
  }, { passive: true });
  document.addEventListener("touchend", e => {
    if (sx == null) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Date.now() - st > 800 || Math.abs(dx) < 50 || Math.abs(dx) < 1.2 * Math.abs(dy)) return;
    swiped = true;
    if (dx < 0 && canNext() && cur < N) show(cur + 1); else if (dx > 0) show(cur - 1, true); else controls();
  }, { passive: true });
  /* Wheel / trackpad: sideways turns the page; up/down scrolls and turns only at the end of the page. */
  let wAcc = 0, wLock = 0;
  addEventListener("wheel", e => {
    if (!cur || e.target.closest("form,textarea") || Date.now() < wLock) return;
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = sideways ? e.deltaX : e.deltaY;
    if (!sideways) {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2, atTop = scrollY <= 0;
      if ((d > 0 && !atEnd) || (d < 0 && !atTop)) { wAcc = 0; return; }
    }
    wAcc += d;
    if (Math.abs(wAcc) < 120) return;
    const fwd = wAcc > 0; wAcc = 0; wLock = Date.now() + 800;
    if (fwd && canNext() && cur < N) show(cur + 1); else if (!fwd && cur > 2) show(cur - 1, true);
  }, { passive: true });

  /* ---------- Opening (still first; the approved motion loop fades in only if it plays) ---------- */
  const gate = $("gate"), vid = $("motion"), mt = $("mtoggle");
  let motionPaused = false;
  const motionOn = () => !!(V.images.openingMotion && V.motion.opening !== false && !reduced);
  function motionStop() { vid.pause(); vid.classList.remove("playing"); }
  function motionRun() {
    if (!motionOn() || motionPaused || document.hidden || gate.hidden || cur) { motionStop(); return; }
    if (!vid.getAttribute("src")) { vid.src = V.images.openingMotion; vid.preload = "auto"; }
    vid.muted = true;
    const pr = vid.play(); if (pr) pr.catch(() => { motionStop(); mt.hidden = true; reveal(false); });
  }
  vid.addEventListener("playing", () => { if (cur || motionPaused) { motionStop(); return; } vid.classList.add("playing"); mt.hidden = false; });
  vid.addEventListener("error", () => { motionStop(); mt.hidden = true; });
  vid.addEventListener("canplay", () => { if (!cur && vid.paused && !motionPaused) motionRun(); });
  /* DI-03-BUG-01: keep the gate neutral (champagne) until the motion really plays, so the guest never sees a still, a poster fade, then the motion. Still stays as the fallback (error, refused autoplay, 2.5 s timeout, reduced motion). */
  function reveal(v) { if (reveal.done) return; reveal.done = true; if (v) gate.classList.add("vr"); gate.classList.remove("wait"); }
  if (motionOn()) { vid.preload = "auto"; vid.src = V.images.openingMotion; vid.addEventListener("playing", () => reveal(true)); vid.addEventListener("error", () => reveal(false)); setTimeout(() => reveal(false), 2500); } else reveal(false);
  mt.onclick = () => {
    motionPaused = !motionPaused;
    mt.textContent = motionPaused ? "Play animation" : "Pause animation"; mt.setAttribute("aria-pressed", String(motionPaused));
    if (motionPaused) vid.pause(); else motionRun();
  };
  function openGate() {
    pages.forEach(p => p.classList.remove("on")); cur = 0; document.body.classList.remove("idle"); clearTimeout(idleT);
    gate.hidden = false; gate.classList.remove("hide"); document.body.classList.add("gated"); scrollTo(0, 0);
    motionRun();
    $("openBtn").focus({ preventScroll: true });
  }
  function openInv(start) {
    gate.classList.add("hide"); document.body.classList.remove("gated");
    if (!mb.hidden && audio.paused && !openInv.played) { openInv.played = true; play(); }
    petals(24);
    show(start || 2);
    motionStop();
    setTimeout(() => { if (cur) gate.hidden = true; }, 950);
  }
  $("openBtn").onclick = () => openInv();
  $("retry").onclick = () => location.reload();

  /* ---------- RSVP ---------- */
  if (CLOSED === null) CLOSED = Core.closedByDate(R.rsvpBy);
  $("rsvpBy").textContent = "Kindly reply by " + R.rsvpByText;
  let LAST = null;
  const replyText = d => d.attending === "yes" ? T.replyYes : T.replyNo;
  const cnt = { veg: 0, nv: 0 };
  const showTotal = () => { const t = cnt.veg + cnt.nv; $("total").textContent = t ? `${t} ${t === 1 ? "person" : "people"}` : ""; };
  document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
    const k = b.dataset.c, v = +b.dataset.v;
    cnt[k] = Math.max(0, cnt[k] + v); $(k).textContent = cnt[k]; $("rErr").textContent = ""; showTotal();
  });
  const form = $("rsvpForm");
  form.addEventListener("change", e => {
    if (e.target.name !== "att") return;
    $("rErr").textContent = "";
    const yes = form.att.value === "yes";
    $("meals").hidden = !yes;
    if (!yes) { cnt.veg = 0; cnt.nv = 0; $("veg").textContent = 0; $("nv").textContent = 0; showTotal(); }
  });
  let sending = false;
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (sending) return;                                   // ignore double taps
    const r = { attending: form.att.value, veg: cnt.veg, nonveg: cnt.nv, name: G0 ? G0.name : $("rName").value.trim(), message: $("rMsg").value.trim() };
    const bad = Core.checkReply(r, T);
    if (bad) { $("rErr").textContent = bad; if (bad === T.errName) $("rName").focus(); return; }
    const payload = Core.rsvpPayload(EV, r, link.code);
    sending = true; $("rBtn").textContent = T.sending; $("rBtn").disabled = true; $("rErr").textContent = "";
    let err = "";
    if (api && mode !== "pv") {
      try {
        const j = await api.rsvp(payload);
        if (!j || !j.ok) {
          if (j && j.closed) { CLOSED = true; showClosed(); sending = false; $("rBtn").textContent = T.send; $("rBtn").disabled = false; controls(); return; }
          err = (j && j.error) || "Couldn't send.";
        }
      } catch (e) { err = T.errNet; }
    } else if (!api) err = T.errNet;
    sending = false; $("rBtn").textContent = T.send; $("rBtn").disabled = false;
    if (err) { $("rErr").textContent = err; return; }
    const data = { code: payload.code, name: payload.name, attending: payload.attending, veg: payload.veg, nonveg: payload.nonveg, total: payload.total, message: payload.message, at: payload.at };
    if (SAVES) try { localStorage.setItem("rsvp-r" + link.code, JSON.stringify(data)); } catch (e) {}
    showDone(data);
    if (data.attending === "yes") petals(16);
    show(P.thanks);
  });
  function showDone(d) {
    LAST = d;
    $("formState").hidden = true; $("closed").hidden = true; $("done").hidden = false;
    $("rEdit").hidden = !!CLOSED;
    $("rsvpH").textContent = T.yourReply;
    $("doneMsg").textContent = replyText(d) + ".";
    thanks();
    if (cur) controls();
  }
  /* P15: thank you + reply confirmation. Never says a reply was sent unless one was. */
  function thanks() {
    const d = LAST, yes = d && d.attending === "yes", no = d && d.attending === "no";
    $("tyStatus").hidden = !d;
    if (d) $("tyStatus").textContent = yes ? T.doneYesTitle : T.doneNoTitle;
    $("thanksMsg").textContent = yes ? fill(T.doneYes, { time: timeText }) : no ? (CLOSED ? T.thanksNo : T.doneNo) : V.text["p15.message"];
    $("tyEdit").hidden = !d || !!CLOSED;
    $("tyRsvp").hidden = !!d || !!CLOSED;
    $("tyLinks").hidden = !yes;                            // calendar and directions only for guests who are coming
  }
  $("tyEdit").onclick = () => { editReply(); show(P.rsvp, true); };
  $("tyRsvp").onclick = () => show(P.rsvp, true);
  function editReply() {
    $("rsvpH").textContent = V.text["p13.title"];
    $("formState").hidden = false; $("done").hidden = true;
    if (LAST) {
      form.querySelector(`input[name=att][value=${LAST.attending}]`).checked = true;
      cnt.veg = LAST.veg || 0; cnt.nv = LAST.nonveg || 0; $("veg").textContent = cnt.veg; $("nv").textContent = cnt.nv; showTotal();
      $("meals").hidden = LAST.attending !== "yes";
      if (LAST.message) $("rMsg").value = LAST.message;
    }
    if (cur) controls();
  }
  $("rEdit").onclick = editReply;
  function showClosed() {
    $("formState").hidden = true; $("done").hidden = true; $("closed").hidden = false;
    $("rsvpH").textContent = T.closedTitle; $("closedMsg").textContent = T.closed;
    if (LAST) { $("closedPrior").textContent = replyText(LAST) + "."; $("closedPrior").hidden = false; }
    const who = G0 ? G0.name : "a guest";
    $("closedCards").innerHTML = R.contacts.map(c => card(c, `Hi ${c.name}, this is ${who}. About the reception RSVP: `)).join("");
    thanks();
    if (cur) controls();
  }
  const prior = Core.priorReply(PRIOR);
  if (prior) showDone(prior);
  else if (!api) { try { const saved = JSON.parse(localStorage.getItem("rsvp-r" + link.code) || "null"); if (saved) showDone(saved); } catch (e) {} }
  if (CLOSED) showClosed();
  thanks();

  /* ---------- Opening screen state ---------- */
  if (G0 && LAST) {
    // Welcome back: this guest has replied before (same summary as Reception Invitation 1)
    gate.classList.add("returning");
    $("wb").hidden = false; $("wbReply").textContent = replyText(LAST);
    if (LAST.attending === "yes") {
      $("wbWhen").hidden = false;
      $("wbWhen").innerHTML = `${esc(dayName)} ${d0.getUTCDate()} ${esc(monthName)}, ${esc(timeText)} · <a href="${CAL}" target="_blank" rel="noopener">${esc(T.addCal)}</a><br>${esc(R.venue.name)}, ${esc(R.venue.area)} · <a href="${R.venue.mapUrl}" target="_blank" rel="noopener">${esc(T.directions)}</a>`;
    }
    $("openLbl").textContent = T.view;
    $("openBtn").classList.add("ghost");
    $("wbChange").hidden = !!CLOSED; $("wbChange").classList.remove("ghost");
    $("openBtn").before($("wbChange"));
    $("wbChange").onclick = () => { editReply(); openInv(P.rsvp); };
    if (CLOSED) { $("wbNote").textContent = T.closedWb; $("wbNote").hidden = false; }
  } else {
    $("openLbl").textContent = V.opening.button;
    document.querySelectorAll(".gact [data-xlink]").forEach(a => a.hidden = true);   // the wedding link shows inside
  }
  if (netErr) $("netNote").hidden = false;
  $("openBtn").disabled = false;
  const still = $("still");
  const ready = () => { if (ready.done) return; ready.done = true; setTimeout(() => { gate.classList.add("ready"); motionRun(); }, reduced ? 0 : 400); };
  if (still.complete) ready(); else { still.onload = ready; still.onerror = ready; setTimeout(ready, 5000); }
  document.addEventListener("visibilitychange", () => { document.body.classList.toggle("paused", document.hidden); if (document.hidden) motionStop(); else if (!cur) motionRun(); });
  if (V.motion.sway === false) document.querySelectorAll("#decor img").forEach(i => i.style.animation = "none");

  // Testing hook (read-only): lets the automated checks see the state without touching anything.
  window.R2STATE = () => ({ mode, page: cur, swiped, idle: document.body.classList.contains("idle"), guest: G0, closed: CLOSED, last: LAST, design: design(S), rsvpByText: R.rsvpByText, music: R.music || "", time: TIME, timeText, start: START, cal: CAL, motion: vid.classList.contains("playing") });
})().catch(err => { console.error(err); if (window.R2FAIL) { window.R2READY = false; window.R2FAIL("start"); } });

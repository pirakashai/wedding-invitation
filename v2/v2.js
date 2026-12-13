/* Invitation 2 "Our Journey" — page logic.
   Guest rules come from ../shared/invite-core.js; words and pictures from content.js. */
(async function () {
  "use strict";
  const V = window.V2, W = V.wedding, T = V.rsvp, Core = window.InviteCore;
  const $ = id => document.getElementById(id);
  const EV = "w";
  const link = Core.readLink(location);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Data service ---------- */
  let api = null, mode = "none";
  if (link.demo) {
    await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "preview-data.js?v=1"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    api = window.V2Demo.api(link.demo); mode = "demo";
  } else if (window.WEDDING_API) {
    api = Core.httpApi(window.WEDDING_API, { readOnly: !!link.pv }); mode = link.pv ? "pv" : "live";
  }
  const SAVES = mode === "live";   // only a real guest link ever sends a reply

  /* ---------- Static words and pictures ---------- */
  document.querySelectorAll("[data-t]").forEach(el => { const v = V.text[el.dataset.t]; if (v != null) el.innerHTML = v; });
  document.querySelectorAll("[data-mono]").forEach(el => el.textContent = V.opening.monogram[+el.dataset.mono] || "");
  $("gHeading").textContent = V.opening.heading;
  $("wbCaps").textContent = V.opening.welcomeBack;
  document.querySelector("#gate .ext.top").style.backgroundImage = `url("${V.images.openingTop}")`;
  document.querySelector("#gate .ext.bot").style.backgroundImage = `url("${V.images.openingBottom}")`;
  $("side").style.backgroundImage = `url("${V.images.openingPlate}")`;
  [["lYes", T.yes], ["lNo", T.no], ["lMeals", T.meals], ["lVeg", T.veg], ["lNv", T.nonveg], ["lName", T.name], ["lWish", T.wish], ["rBtn", T.send], ["rLater", T.later], ["rEdit", T.change], ["lCal", T.addCal], ["lMap", T.directions], ["wbChange", T.change], ["tyEdit", T.change], ["tyRsvp", T.replyNow]]
    .forEach(([id, t]) => $(id).textContent = t);
  $("rName").placeholder = T.name; $("rMsg").placeholder = T.wishPh;
  $("rsvpH").textContent = V.text["p16.title"];
  document.querySelectorAll("[data-xlink]").forEach(a => a.textContent = T.reception);

  if (mode === "demo" || mode === "pv") {
    const b = document.createElement("div"); b.id = "badge";
    b.textContent = "Preview · not saved" + (mode === "demo" ? " · " + api.label : "");
    document.body.appendChild(b);
  }

  // The page has drawn itself: from here on a problem no longer sends the guest to Invitation 1.
  window.V2READY = true;

  /* ---------- Guest ---------- */
  let G0 = null, PRIOR = null, CLOSED = null, netErr = false, S = {};
  async function load() {
    $("openBtn").disabled = true; $("openLbl").textContent = "Loading…";
    let j = null;
    if (api) {
      try { j = await api.guest(link.code); } catch (e) { netErr = true; }
      if (mode === "pv") j = Core.previewData(j, link, EV);
    }
    if (j && j.ok) {
      S = j.settings || {};
      if (S.rsvpBy) { W.rsvpBy = S.rsvpBy; W.rsvpByText = S.rsvpByText || W.rsvpByText; }
      if (typeof S.closed === "boolean") CLOSED = S.closed;
      if (S.song) W.music = "../music/" + encodeURIComponent(S.song);
      if (j.guest) {
        G0 = { name: j.guest.name, max: j.guest.max, invitedTo: j.guest.invitedTo };
        PRIOR = j.guest.wedding;
        // Always show the invitation this guest is invited to (reception-only guests go to the reception page)
        const to = Core.routeFor(j.guest.invitedTo, EV);
        if (to) {
          const q = mode === "demo" ? "?pv=pending&inv=" + encodeURIComponent(j.guest.invitedTo) : Core.qs(link);
          location.replace("../" + to + q); return false;
        }
      }
      // Invitation 2 shows only while it is the active design. Otherwise go back to Invitation 1.
      // ?d=2 opens it on purpose (controlled preview); preview links (?pv=) always show it.
      if (link.d !== "2" && mode !== "pv" && Core.weddingDesign(S) !== "2") {
        location.replace("../" + (mode === "demo" ? "?pv=pending&inv=Wedding" : Core.qs(link)) + "&d=1"); return false;
      }
    }
    return true;
  }
  if (!(await load())) return;

  /* ---------- Fill in the wedding ---------- */
  const MAX = (G0 && Number(G0.max)) || 10;
  $("guestName").textContent = G0 ? G0.name : V.text["p03.generic"];
  $("nameWrap").hidden = !!G0;
  $("n1").textContent = W.bride.en; $("n1f").textContent = W.bride.full;
  $("n2").textContent = W.groom.en; $("n2f").textContent = W.groom.full;
  $("dateText").textContent = W.dateText; $("muhurText").textContent = W.muhurthamText;
  $("venueName").textContent = W.venue.name; $("venueArea").textContent = W.venue.area;
  $("thanksNames").textContent = `${W.bride.en} & ${W.groom.en}`;
  (function calendar() {
    const d = new Date(W.date + "T00:00:00"), y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    let h = `<div class="month">${d.toLocaleString("en", { month: "long" })} ${y}</div><div class="grid">`;
    "SMTWTFS".split("").forEach(x => h += `<span class="wd" aria-hidden="true">${x}</span>`);
    for (let i = 0; i < first; i++) h += `<span></span>`;
    for (let i = 1; i <= days; i++) h += i === day ? `<span class="on" aria-label="Wedding day, ${day} ${d.toLocaleString("en", { month: "long" })}">${i}</span>` : `<span>${i}</span>`;
    $("cal").innerHTML = h + "</div>";
  })();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  $("timeline").innerHTML = W.timeline.map(t => `<div class="event"><time>${esc(t.time)}</time><div class="detail"><strong>${esc(t.title)}</strong><p>${esc(t.note)}</p></div></div>`).join("");
  // Both contacts side by side, between the two dividers, equally prominent
  $("contactPanel").innerHTML = W.contacts.map(c =>
    `<div class="ccard"><div class="cn">${esc(c.name)}</div><div class="cp">${esc(c.phone)}</div>
     <div class="actions"><a class="btn ghost" href="${Core.tel(c.phone)}">Call</a><a class="btn ghost" href="${Core.wa(c.phone)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`).join("");
  const CAL = Core.calendarUrl(W, "Wedding");
  document.querySelectorAll("[data-cal]").forEach(a => a.href = CAL);
  document.querySelectorAll("[data-map]").forEach(a => a.href = W.venue.mapUrl);
  // Guests invited to both events: link across to the reception (never shown to anyone else)
  if (G0 && G0.invitedTo === "Both") {
    const xr = "../reception/" + Core.qs(link);
    document.querySelectorAll("[data-xlink]").forEach(a => { a.href = xr; a.hidden = false; });
  }

  /* ---------- Countdown ---------- */
  function tick() {
    let s = Math.max(0, Math.floor((new Date(W.muhurthamStart) - new Date()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    ["cdD", "cdH", "cdM", "cdS"].forEach((k, i) => $(k).textContent = String(v[i]).padStart(2, "0"));
    ["mcD", "mcH", "mcM", "mcS"].forEach((k, i) => $(k).textContent = i === 3 ? String(v[i]).padStart(2, "0") : v[i]);
    if (!s) $("cdNote").textContent = V.text["p12.countDone"];
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Toast, petals, music ---------- */
  let tt; function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }
  function petals(n, drift) {
    if (reduced || document.hidden) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div"); p.className = "petal"; p.setAttribute("aria-hidden", "true");
      const sz = 10 + Math.random() * 12, col = ["#e58fa0", "#f3a6b5", "#e8912a", "#f5c26b"][i % 4];
      p.innerHTML = `<svg width="${sz}" height="${sz}" viewBox="0 0 10 10"><path d="M5 0 C9 3 9 7 5 10 C1 7 1 3 5 0Z" fill="${col}"/></svg>`;
      if (drift) p.classList.add("drift");
      p.style.left = Math.random() * 100 + "vw"; p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      p.style.setProperty("--r", (Math.random() * 540) + "deg"); p.style.animationDuration = (5 + Math.random() * 5) + "s";
      p.style.animationDelay = drift ? "0s" : (Math.random() * 2.5) + "s";
      document.body.appendChild(p); setTimeout(() => p.remove(), 13000);
    }
  }
  const audio = $("audio"), mb = $("music");
  if (W.music) audio.src = W.music; else mb.hidden = true;
  const setMusic = on => { mb.setAttribute("aria-pressed", on ? "true" : "false"); mb.setAttribute("aria-label", on ? "Pause music" : "Play music"); };
  setMusic(false);
  function play() { if (!W.music) return; audio.play().then(() => setMusic(true)).catch(() => setMusic(false)); }
  mb.onclick = () => { if (audio.paused) play(); else { audio.pause(); setMusic(false); } };

  /* ---------- Pages ---------- */
  const pages = [...document.querySelectorAll("main .pg")];          // P02..P17
  const N = pages.length + 1;                                           // 17 including the opening
  let cur = 0;                                                          // 0 = opening (P01), else page number
  const sec = n => pages[n - 2];
  const onRsvpUnanswered = () => cur === 16 && $("done").hidden && $("closed").hidden;
  /* Swipe-first: no page numbers or progress. Arrows appear only after ~4 s without activity
     (or when focused with the keyboard); swipe hints show on the first pages until the guest swipes. */
  let swiped = false, idleT = 0;
  function controls() {
    $("nextB").hidden = onRsvpUnanswered() || cur >= N;
    $("prevB").hidden = cur < 2;
    const hint = cur >= 2 && cur <= 4 && !swiped;
    $("hintR").hidden = !hint || $("nextB").hidden; $("hintL").hidden = !hint || cur === 2;
    $("skipB").hidden = cur >= 11 || cur === 2;
    $("rsvpB").hidden = cur >= 16;
  }
  function fit(p) {
    // Grow the page so nothing overlaps the buttons at the bottom; it scrolls instead (no scrolling boxes inside).
    if (!p) return;
    p.style.setProperty("--need", "0px");
    const H = p.offsetHeight; let need = 0;
    p.querySelectorAll("[data-flow]").forEach(el => {
      const t = el.offsetTop / H; if (t >= .95) return;
      need = Math.max(need, (el.offsetHeight + 88) / (1 - t));
    });
    if (p.id === "p03") need = Math.max(need, fitName());
    if (need > H) p.style.setProperty("--need", Math.ceil(need) + "px");
    if (p.id === "p16") fitRsvp(p);
  }
  /* RSVP (as in V04): the answer and meals sit above the lower divider, the wish and buttons start below it.
     The page grows when they need more room. Cards in the "Let's talk" view never sit on the divider. */
  function fitRsvp(p) {
    const lower = p.querySelector(".bottom");
    lower.style.marginTop = "";
    p.querySelectorAll("#closed .ccard").forEach(c => c.style.marginTop = "");
    if (!$("formState").hidden) {
      lower.style.marginTop = "0px";
      const upper = lower.offsetTop, lowerH = lower.offsetHeight, H0 = Math.max(innerHeight, 760);
      const need = Math.ceil(Math.max(H0, upper / .294, (lowerH + 70) / .343));
      p.style.setProperty("--need", need + "px");
      const ph = p.offsetHeight;
      lower.style.marginTop = Math.max(12, Math.ceil(ph * .657 - ph * .307 - upper)) + "px";
    } else if (!$("closed").hidden) {
      const ph = p.offsetHeight, panelTop = p.querySelector(".formpanel").offsetTop, line = ph * .617;
      p.querySelectorAll("#closed .ccard").forEach(c => {
        const top = panelTop + c.offsetTop, bottom = top + c.offsetHeight;
        if (top < line + 10 && bottom > line - 10) c.style.marginTop = Math.ceil(line + 14 - top) + "px";
      });
      const f = p.querySelector(".formpanel"), end = f.offsetTop + f.offsetHeight + 80;
      if (end > p.offsetHeight) p.style.setProperty("--need", end + "px");
    }
  }
  function fitName() {
    const g = $("guestName"), box = $("greeting"), p = $("p03");
    let fs = innerWidth <= 375 ? 42 : 46;
    const H = Math.max(p.offsetHeight, 790);
    for (; fs >= 30; fs -= 2) {
      g.style.fontSize = fs + "px";
      const cs = getComputedStyle(g), lines = (g.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight);
      if (lines <= 2.05 && box.offsetHeight <= H * .30 - 28) break;
    }
    const h = box.offsetHeight;
    // keep the greeting between the label (16%) and the children (bottom 35%)
    return Math.max((h / 2 + 12) / .198, (h / 2 + 30) / .292);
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
    if (n === N) startVanakkam();
    p.prepend($("amb"));
    wake();
    cur = n; scrollTo(0, 0); fit(p); controls(); wake();
    const h = p.querySelector("h2,.guest"); if (h && !back) { h.setAttribute("tabindex", "-1"); }
    const nx = sec(n + 1); if (nx) nx.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager");
  }
  const canNext = () => !$("nextB").hidden;
  $("prevB").onclick = () => show(cur - 1, true);
  $("nextB").onclick = () => { if (!canNext() || cur >= N) return; show(cur + 1); };
  $("skipB").onclick = () => show(12);
  $("rsvpB").onclick = () => show(16);
  $("rLater").onclick = () => show(17);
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
  /* Mouse wheel / trackpad: sideways turns the page; up/down scrolls, and turns the page only at the end of the page. */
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
  addEventListener("resize", () => { if (cur > 1) fit(sec(cur)); });
  if (document.fonts) document.fonts.ready.then(() => { if (cur > 1) fit(sec(cur)); });

  /* ---------- Opening ---------- */
  const gate = $("gate");
  function openGate() {
    // back to the opening screen (Back on page 2, or Replay)
    pages.forEach(p => p.classList.remove("on")); cur = 0; document.body.classList.remove("idle"); clearTimeout(idleT);
    gate.hidden = false; gate.classList.remove("hide"); document.body.classList.add("gated"); scrollTo(0, 0);
    $("openBtn").focus({ preventScroll: true });
  }
  function openInv(start) {
    preloadVanakkam();
    gate.classList.add("hide"); document.body.classList.remove("gated");
    if (!$("music").hidden && audio.paused && cur === 0 && !openInv.played) { openInv.played = true; play(); }
    petals(24);
    show(start || 2);
    setTimeout(() => { if (cur) gate.hidden = true; }, 950);
  }
  $("openBtn").onclick = () => openInv();
  $("retry").onclick = () => location.reload();

  /* ---------- RSVP ---------- */
  if (CLOSED === null) CLOSED = Core.closedByDate(W.rsvpBy);
  $("rsvpBy").textContent = "Kindly reply by " + W.rsvpByText;
  let LAST = null;
  const replyText = d => d.attending === "yes" ? T.replyYes : T.replyNo;
  const cnt = { veg: 0, nv: 0 };
  const showTotal = () => { const t = cnt.veg + cnt.nv; $("total").textContent = t ? `${t} ${t === 1 ? "person" : "people"}` : ""; };
  document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
    const k = b.dataset.c, v = +b.dataset.v;
    if (v > 0 && cnt.veg + cnt.nv >= MAX) { $("rErr").textContent = T.errMax; return; }
    cnt[k] = Math.max(0, cnt[k] + v); $(k).textContent = cnt[k]; $("rErr").textContent = ""; showTotal();
  });
  const form = $("rsvpForm");
  form.addEventListener("change", e => {
    if (e.target.name !== "att") return;
    $("rErr").textContent = "";
    const yes = form.att.value === "yes";
    $("meals").hidden = !yes;
    if (!yes) { cnt.veg = 0; cnt.nv = 0; $("veg").textContent = 0; $("nv").textContent = 0; showTotal(); }
    fit(sec(16));
  });
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const r = { attending: form.att.value, veg: cnt.veg, nonveg: cnt.nv, name: G0 ? G0.name : $("rName").value.trim(), message: $("rMsg").value.trim() };
    const bad = Core.checkReply(r, T);
    if (bad) { $("rErr").textContent = bad; if (bad === T.errName) $("rName").focus(); fit(sec(16)); return; }
    const payload = Core.rsvpPayload(EV, r, link.code);
    $("rBtn").textContent = T.sending; $("rBtn").disabled = true;
    let err = "";
    if (api && mode !== "pv") {
      try {
        const j = await api.rsvp(payload);
        if (!j.ok) {
          if (j.closed) { CLOSED = true; showClosed(); $("rBtn").textContent = T.send; $("rBtn").disabled = false; controls(); return; }
          err = j.error || "Couldn't send.";
        }
      } catch (e) { err = T.errNet; }
    }
    $("rBtn").textContent = T.send; $("rBtn").disabled = false;
    if (err) { $("rErr").textContent = err; fit(sec(16)); return; }
    const data = { code: payload.code, name: payload.name, attending: payload.attending, veg: payload.veg, nonveg: payload.nonveg, total: payload.total, message: payload.message, at: payload.at };
    if (SAVES) try { localStorage.setItem("rsvp-" + EV + link.code, JSON.stringify(data)); } catch (e) {}
    showDone(data);
    show(17);
  });
  function showDone(d) {
    LAST = d;
    $("formState").hidden = true; $("closed").hidden = true; $("done").hidden = false;
    $("rEdit").hidden = !!CLOSED;
    $("rsvpH").textContent = T.yourReply;
    $("doneMsg").textContent = replyText(d) + ".";
    thanks();
    if (cur) { controls(); fit(sec(16)); }
  }
  /* P17: thank you + RSVP confirmation in one place. Never says a reply was sent unless one was. */
  function thanks() {
    const d = LAST, yes = d && d.attending === "yes", no = d && d.attending === "no";
    $("tyStatus").hidden = !d;
    if (d) $("tyStatus").textContent = yes ? T.doneYesTitle : T.doneNoTitle;
    $("thanksMsg").textContent = yes ? T.doneYes : no ? (CLOSED ? T.thanksNo : T.doneNo) : V.text["p17.message"];
    $("tyEdit").hidden = !d || !!CLOSED;
    $("tyRsvp").hidden = !!d || !!CLOSED;
    $("tyLinks").hidden = !!no;
    if (cur === N) fit(sec(N));
  }
  $("tyEdit").onclick = () => { editReply(); show(16, true); };
  $("tyRsvp").onclick = () => show(16, true);
  function editReply() {
    $("rsvpH").textContent = V.text["p16.title"];
    $("formState").hidden = false; $("done").hidden = true;
    if (LAST) {
      form.querySelector(`input[name=att][value=${LAST.attending}]`).checked = true;
      cnt.veg = LAST.veg || 0; cnt.nv = LAST.nonveg || 0; $("veg").textContent = cnt.veg; $("nv").textContent = cnt.nv; showTotal();
      $("meals").hidden = LAST.attending !== "yes";
      if (LAST.message) $("rMsg").value = LAST.message;
    }
    if (cur) { controls(); fit(sec(16)); }
  }
  $("rEdit").onclick = editReply;
  function showClosed() {
    $("formState").hidden = true; $("done").hidden = true; $("closed").hidden = false;
    $("rsvpH").textContent = T.closedTitle; $("closedMsg").textContent = T.closed;
    if (LAST) { $("closedPrior").textContent = replyText(LAST) + "."; $("closedPrior").hidden = false; }
    const who = G0 ? G0.name : "a guest";
    $("closedCards").innerHTML = W.contacts.map(c => {
      const msg = `Hi ${c.name}, this is ${who}. About the wedding RSVP: `;
      return `<div class="ccard"><div class="cn">${esc(c.name)}</div><div class="cp">${esc(c.phone)}</div>
        <div class="actions"><a class="btn ghost" href="${Core.wa(c.phone, msg)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${Core.tel(c.phone)}">Call</a></div></div>`;
    }).join("");
    thanks();
    if (cur) { controls(); fit(sec(16)); }
  }
  const prior = Core.priorReply(PRIOR);
  if (prior) showDone(prior);
  else if (!api) { try { const saved = JSON.parse(localStorage.getItem("rsvp-" + EV + link.code) || "null"); if (saved) showDone(saved); } catch (e) {} }
  if (CLOSED) showClosed();
  thanks();

  /* ---------- Opening screen state ---------- */
  if (G0 && LAST) {
    // Welcome back: this guest has replied before
    $("wb").hidden = false; $("wbReply").textContent = replyText(LAST);
    if (LAST.attending === "yes") {
      $("wbWhen").hidden = false;
      $("wbWhen").innerHTML = `${esc(W.dateText)} · <a href="${CAL}" target="_blank" rel="noopener">${esc(T.addCal)}</a><br>${esc(W.venue.name)} · <a href="${W.venue.mapUrl}" target="_blank" rel="noopener">${esc(T.directions)}</a>`;
    }
    // Returning guest: "Welcome back" sits on the plaque, the buttons move down onto the sand
    gate.classList.add("returning");
    $("plaque").textContent = V.opening.welcomeBack; $("plaque").hidden = false; $("wbCaps").hidden = true;
    $("openLbl").textContent = T.view;
    $("wbAct").hidden = false; $("wbNote").after($("openBtn"));
    $("wbChange").hidden = !!CLOSED;
    $("wbChange").onclick = () => { editReply(); openInv(16); };
    if (CLOSED) { $("wbNote").textContent = T.closedWb; $("wbNote").hidden = false; }
  } else {
    $("openLbl").textContent = V.opening.button;
    document.querySelectorAll("#wbAct [data-xlink]").forEach(a => a.hidden = true);   // the reception link shows inside
  }
  if (netErr) $("netNote").hidden = false;
  $("openBtn").disabled = false;
  const plate = $("plate");
  const ready = () => setTimeout(() => gate.classList.add("ready"), reduced ? 0 : 400);
  if (plate.complete) ready(); else { plate.onload = ready; plate.onerror = ready; setTimeout(ready, 5000); }

  /* ---------- Living illustration (CSS only; off with reduced motion; paused when hidden) ---------- */
  function ambient() {
    if (reduced || !V.motion || V.motion.ambient === false) return;
    const ga = $("gamb");
    // lamp flames on the opening artwork
    [6.4, 8.0, 12.9, 14.5, 85.0, 86.6, 91.7, 93.3].forEach((x, i) => {
      const f = document.createElement("i"); f.className = "flame"; f.style.left = x + "%"; f.style.top = "63.6%";
      f.style.animationDelay = (-i * .37) + "s"; f.style.animationDuration = (1.6 + (i % 3) * .35) + "s"; ga.appendChild(f);
    });
    ga.insertAdjacentHTML("beforeend", '<i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i><i class="glint g4"></i><i class="shore"></i><i class="sea"></i>');
    // occasional birds across the evening sky
    const bird = () => {
      if (document.hidden || gate.hidden) return;
      const b = document.createElement("div"); b.className = "birds";
      b.style.top = (52 + Math.random() * 4) + "%"; b.style.animationDuration = (16 + Math.random() * 6) + "s";
      const dir = Math.random() < .5; if (dir) b.classList.add("rtl");
      b.innerHTML = [0, 1, 2].slice(0, 2 + (Math.random() < .5)).map(k => `<svg viewBox="0 0 20 8" style="left:${k * 14}px;top:${(k % 2) * 7}px;animation-delay:${-k * .3}s"><path d="M1 6 Q5 1 10 5 Q15 1 19 6"/></svg>`).join("");
      ga.appendChild(b); setTimeout(() => b.remove(), 24000);
    };
    setTimeout(bird, 2500); setInterval(bird, 19000);
    // page sea shimmer
    $("amb").innerHTML = '<i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i>';
    // an occasional drifting petal
    setInterval(() => { if (!document.hidden && !reduced) petals(1, true); }, 4200);
  }
  ambient();
  document.addEventListener("visibilitychange", () => document.body.classList.toggle("paused", document.hidden));

  /* Vanakkam: a short video (no sound) fetched as soon as the invitation is opened, so it is ready and plays
     smoothly on P17. It ends on its last frame (eyes open, palms joined); the still picture is that same frame
     and is what reduced-motion guests, or a failed load, see. */
  const vk = $("vkAnim");
  function preloadVanakkam() {
    const src = V.images.vanakkamAnim;
    if (!src || reduced || vk.src) return;
    vk.preload = "auto"; vk.src = src; vk.load();
    vk.addEventListener("error", () => sec(N).querySelector(".vk").classList.remove("anim"));
  }
  function startVanakkam() {
    if (!V.images.vanakkamAnim || reduced) return;
    preloadVanakkam();
    const box = sec(N).querySelector(".vk");
    const go = () => { box.classList.add("anim"); try { vk.currentTime = 0; } catch (e) {} const pr = vk.play(); if (pr) pr.catch(() => box.classList.remove("anim")); };
    if (vk.readyState >= 3) go(); else vk.addEventListener("canplaythrough", function h() { vk.removeEventListener("canplaythrough", h); if (cur === N) go(); });
  }
  vk.addEventListener("ended", () => { /* stays on the last frame */ });

  // Testing hook (read-only): lets the automated checks see the state without touching anything.
  window.V2STATE = () => ({ mode, page: cur, swiped, idle: document.body.classList.contains("idle"), guest: G0, closed: CLOSED, last: LAST, design: Core.weddingDesign(S), max: MAX, rsvpByText: W.rsvpByText, music: W.music });
})().catch(err => { console.error(err); if (window.V2FAIL) { window.V2READY = false; window.V2FAIL("start"); } });

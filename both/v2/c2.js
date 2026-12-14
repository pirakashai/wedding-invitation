/* Combined Invitation 2 "Champagne Romance" (DI-03) — page logic.
   For guests invited to both events. Guest rules come from ../../shared/invite-core.js (same link, API and
   RSVP contract as the live invitations); words and pictures from content.js.
   One shared story, two event reveals, two event pages, two INDEPENDENT replies (each sent as its own
   request, exactly like the wedding and reception pages send them), one closing. */
(async function () {
  "use strict";
  const V = window.C2, W = V.wedding, R = V.reception, CP = V.couple, T = V.rsvp, Core = window.InviteCore;
  const $ = id => document.getElementById(id);
  const link = Core.readLink(location);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);
  const EVS = ["w", "r"], EVNAME = { w: T.wedding, r: T.reception };

  /* ---------- Data service ---------- */
  let api = null, mode = "none";
  if (link.demo) {
    await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "preview-data.js?v=1"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    api = window.C2Demo.api(link.demo); mode = "demo";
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
  document.querySelectorAll("[data-names]").forEach(el => el.textContent = `${CP.bride.en} & ${CP.groom.en}`);
  document.querySelectorAll("[data-full]").forEach(el => el.innerHTML = `${esc(CP.bride.full)}<br>&amp;<br>${esc(CP.groom.full)}`);
  [["lName", T.name], ["lWish", T.wish], ["rLater", T.later], ["wbChange", T.changeReplies], ["tyEdit", T.changeReplies], ["tyRsvp", T.replyNow]].forEach(([id, t]) => $(id).textContent = t);
  $("rName").placeholder = T.name; $("rMsg").placeholder = T.wishPh;
  // every page carries its own flowers, so the page waiting beside the current one is already complete
  const decorT = $("decorT");
  document.querySelectorAll("main .pg").forEach(p => p.prepend(decorT.content.cloneNode(true)));
  if (V.motion.sway === false || reduced) document.querySelectorAll(".decor img").forEach(i => i.style.animation = "none");

  if (mode === "demo" || mode === "pv") {
    const b = document.createElement("div"); b.id = "badge";
    b.textContent = "Preview · not saved" + (mode === "demo" ? " · " + api.label : "");
    document.body.appendChild(b);
  }
  // The page has drawn itself: from here on a problem no longer sends the guest to Invitation 1.
  window.C2READY = true;

  /* ---------- Guest ---------- */
  let G0 = null, PRIOR = { w: null, r: null }, CLOSED = { w: null, r: null }, netErr = false, S = {}, TIME = R.defaultTime;
  let MUSIC = "";
  const design = s => s && String(s.combinedDesign || "").trim() === "2" ? "2" : "1";
  async function load() {
    $("openBtn").disabled = true; $("openLbl").textContent = "Loading…";
    let j = null;
    if (api) {
      try { j = await api.guest(link.code); } catch (e) { netErr = true; }
      if (mode === "pv") j = Core.previewData(j, link, "both");
    }
    if (j && j.ok) {
      S = j.settings || {};
      // Wedding reply-by: the guest's own date > their group's date > default (the server decides)
      if (S.rsvpBy) { W.rsvpBy = S.rsvpBy; W.rsvpByText = S.rsvpByText || W.rsvpByText; }
      if (typeof S.closed === "boolean") CLOSED.w = S.closed;
      // Reception: own reply-by, start time (guest > group > default) and song
      const RS = S.reception || null;
      if (RS) {
        if (RS.rsvpBy) { R.rsvpBy = RS.rsvpBy; R.rsvpByText = RS.rsvpByText || R.rsvpByText; }
        if (typeof RS.closed === "boolean") CLOSED.r = RS.closed;
        if (/^\d{1,2}:\d{2}$/.test(RS.time || "")) TIME = RS.time.padStart(5, "0");
      }
      // Music: the song chosen for Combined Invitation 2 in the portal, else the invitation song (as Combined Invitation 1), else the reception song
      if (S.combinedSong) MUSIC = "../../music/" + encodeURIComponent(S.combinedSong);
      else if (S.song) MUSIC = "../../music/" + encodeURIComponent(S.song);
      else if (RS && RS.song) MUSIC = "../../music/" + encodeURIComponent(RS.song);
      if (j.guest) {
        G0 = { name: j.guest.name, max: j.guest.max, invitedTo: j.guest.invitedTo };
        PRIOR = { w: j.guest.wedding, r: j.guest.reception };
        // This page is only for guests invited to both events. Everyone else goes to Combined Invitation 1,
        // which sends them to their own invitation exactly as today.
        if (j.guest.invitedTo !== "Both") {
          const q = mode === "demo" ? "?pv=pending&inv=" + encodeURIComponent(j.guest.invitedTo || "Wedding") : Core.qs(link);
          location.replace("../" + q + "&d=1"); return false;
        }
      }
      // Shows only while Combined Invitation 2 is the active combined design; otherwise back to Invitation 1.
      // ?d=2 opens it on purpose (controlled check with a real link); preview links (?pv=) always show it.
      if (link.d !== "2" && mode !== "pv" && design(S) !== "2") {
        location.replace("../" + (mode === "demo" ? "?pv=pending&inv=Both" : Core.qs(link)) + "&d=1"); return false;
      }
    }
    return true;
  }
  /* DI-03-BUG-01: start the opening motion download now, in parallel with the guest lookup */
  try { const ev = $("motion"); if (ev && !reduced && V.images.openingMotion && V.motion.opening !== false) { ev.preload = "auto"; ev.muted = true; ev.src = V.images.openingMotion; } } catch (e) {}
  if (!(await load())) return;

  /* ---------- Facts ---------- */
  const d0 = new Date(R.date + "T12:00:00+05:30");
  const dateLong = iso => { const d = new Date(iso + "T12:00:00+05:30"); return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Colombo" }).replace(/^(\w+) /, "$1, "); };
  const [hh, mm] = TIME.split(":").map(Number);
  const rTimeText = `${(hh % 12) || 12}${mm ? "." + String(mm).padStart(2, "0") : ""} ${hh < 12 ? "am" : "pm"}`;
  const R_START = `${R.date}T${TIME}:00+05:30`, R_END = new Date(new Date(R_START).getTime() + R.hours * 36e5).toISOString();
  const gname = G0 ? G0.name : V.text["p02.generic"];
  $("guestName").textContent = gname;
  if (gname.length > 24) document.querySelector("#p02 .guest").classList.add("long");
  $("nameWrap").hidden = !!G0;
  $("wDate").textContent = W.dateText || dateLong(W.date);
  $("wTime").textContent = W.muhurthamText;
  $("wVenue").textContent = W.venue.name; $("wArea").textContent = W.venue.area;
  $("rDate").textContent = dateLong(R.date);
  $("rTime").textContent = rTimeText;
  $("rVenue").textContent = R.venue.name; $("rArea").textContent = R.venue.area;
  const fmt = s => new Date(s).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const names = { bride: CP.bride.en, groom: CP.groom.en };
  const CAL = {
    w: Core.calendarUrl({ bride: CP.bride, groom: CP.groom, calStart: W.calStart, calEnd: W.calEnd, venue: W.venue, muhurthamText: W.muhurthamText }, "Wedding"),
    r: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(fill(T.calReception, names))
      + "&dates=" + fmt(R_START) + "/" + fmt(R_END) + "&location=" + encodeURIComponent(`${R.venue.name}, ${R.venue.area}`)
      + "&details=" + encodeURIComponent(fill(T.calReception, names))
  };
  const MAP = { w: W.venue.mapUrl, r: R.venue.mapUrl };
  const BY = { w: () => W.rsvpByText, r: () => R.rsvpByText };
  const SHORT = { w: "22 Jan", r: "23 Jan" };

  /* ---------- Toast, petals, music ---------- */
  let tt; function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }
  function petals(n) {
    if (reduced || document.hidden) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div"); p.className = "petal"; p.setAttribute("aria-hidden", "true");
      const sz = 9 + Math.random() * 11, col = ["#e6c9cf", "#d7a7b4", "#c9b0d6", "#e9d6a6"][i % 4];
      p.innerHTML = `<svg width="${sz}" height="${sz}" viewBox="0 0 10 10"><path d="M5 0 C9 3 9 7 5 10 C1 7 1 3 5 0Z" fill="${col}"/></svg>`;
      p.style.left = Math.random() * 100 + "vw"; p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      p.style.setProperty("--r", (Math.random() * 540) + "deg"); p.style.animationDuration = (5 + Math.random() * 5) + "s";
      p.style.animationDelay = (Math.random() * 2.5) + "s";
      document.body.appendChild(p); setTimeout(() => p.remove(), 13000);
    }
  }
  const audio = $("audio"), mb = $("music");
  if (MUSIC) audio.src = MUSIC; else mb.hidden = true;
  const setMusic = on => { mb.setAttribute("aria-pressed", on ? "true" : "false"); mb.setAttribute("aria-label", on ? "Pause music" : "Play music"); };
  setMusic(false);
  function play() { if (!MUSIC) return; audio.play().then(() => setMusic(true)).catch(() => setMusic(false)); }
  mb.onclick = () => { if (audio.paused) play(); else { audio.pause(); setMusic(false); } };

  /* ---------- Pages ---------- */
  const pages = [...document.querySelectorAll("main .pg")];          // P02..P15
  const N = pages.length + 1;                                           // 15 including the opening
  const P = { wedding: 12, rsvp: 14, thanks: 15 };
  let cur = 0;
  const sec = n => pages[n - 2];
  let swiped = false, idleT = 0;
  const anyOpen = () => EVS.some(e => VIEW[e] === "form");
  const onRsvpUnanswered = () => cur === P.rsvp && anyOpen() && !LAST.w && !LAST.r;
  function controls() {
    $("nextB").hidden = onRsvpUnanswered() || cur >= N;
    $("prevB").hidden = cur < 2;
    const hint = cur >= 2 && cur <= 4 && !swiped;
    $("hintR").hidden = !hint || $("nextB").hidden; $("hintL").hidden = !hint || cur === 2;
    $("skipB").hidden = cur >= P.wedding || cur === 2;
    $("rsvpB").hidden = cur >= P.rsvp;
  }
  /* Grow a page only when its content is taller than the screen (then the whole page scrolls). */
  function fit(p) {
    if (!p) return;
    p.style.setProperty("--need", "0px");
    const f = p.querySelector(".frame"), cs = getComputedStyle(p);
    const need = f.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    if (need > p.offsetHeight + 1) p.style.setProperty("--need", Math.ceil(need) + "px");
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
    if (NAV.state !== "idle") { clearTimeout(NAV.t); NAV.fin = null; NAV.state = "idle"; document.body.classList.remove("dragging"); }
    if (n === 1) { openGate(); return; }
    pages.forEach(p => { p.classList.remove("on", "peek"); p.style.transform = p.style.top = p.style.opacity = p.style.transition = ""; });
    const p = sec(n); p.classList.add("on");
    cur = n; scrollTo(0, 0); fit(p); controls(); wake();
    if (n === N) startClosing(); else stopClosing();
    const h = p.querySelector("h2"); if (h && !back) h.setAttribute("tabindex", "-1");
    prep(n + 1); prep(n - 1); setTimeout(() => prep(n + 2), 600);   // neighbours first
  }

  /* ---------- Pictures appear only once fully downloaded and decoded ---------- */
  const imgsOf = p => p ? [...p.querySelectorAll("img")] : [];
  function settleImg(i) {
    if (i.dataset.ok) return Promise.resolve();
    const done = () => { i.dataset.ok = 1; i.classList.remove("wait"); };
    if (i.complete && i.naturalWidth) return (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(done);
    i.classList.add("wait");
    return new Promise(res => {
      i.addEventListener("load", () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => { done(); res(); }), { once: true });
      i.addEventListener("error", () => { i.classList.remove("wait"); res(); }, { once: true });
    });
  }
  function prep(n) {
    const p = n >= 2 ? sec(n) : null; if (!p) return Promise.resolve();
    return Promise.all(imgsOf(p).map(i => { if (i.loading === "lazy") i.loading = "eager"; return settleImg(i); }));
  }
  pages.forEach(p => imgsOf(p).forEach(i => { if (!(i.complete && i.naturalWidth)) i.classList.add("wait"); i.addEventListener("load", () => settleImg(i), { once: true }); }));
  const within = (pr, ms) => Promise.race([pr, new Promise(r => setTimeout(r, ms))]);

  /* ---------- Navigation (as Wedding Invitation 2): the page follows the finger, the next page waits beside it;
     taps, arrows and keys use a soft drift and cross-fade. One move at a time. ---------- */
  const NAV = { state: "idle", to: 0, el: null, nb: null, fin: null };
  const EASE = "cubic-bezier(.22,.8,.24,1)", SOFT = 460;
  const colW = () => $("pages").clientWidth || innerWidth;
  function place(el, x, anim) { el.style.transition = anim ? `transform 300ms ${EASE}` : "none"; el.style.transform = `translate3d(${x || 0}px,0,0)`; }
  function peek(n, side) {
    const p = n >= 2 && n <= N ? sec(n) : null; if (!p) return null;
    p.classList.add("peek"); p.style.top = scrollY + "px"; place(p, side * colW(), false); fit(p);
    return p;
  }
  function unpeek() { pages.forEach(p => { if (!p.classList.contains("on")) { p.classList.remove("peek"); p.style.transform = p.style.top = p.style.transition = p.style.opacity = ""; } }); }
  function finish() { if (NAV.state !== "settle") return; clearTimeout(NAV.t); const f = NAV.fin; NAV.fin = null; NAV.state = "idle"; if (f) f(); }
  function settle(to, back, cancel, soft) {
    const el = NAV.el, nb = NAV.nb, w = colW(), dir = back ? 1 : -1, ms = reduced ? 0 : soft ? SOFT : 380;
    const tr = `transform ${ms}ms ${EASE}, opacity ${ms}ms ease`;
    NAV.state = "settle";
    [el, nb].forEach(x => x && (x.style.transition = tr));
    if (cancel || !nb) {
      el.style.transform = "translate3d(0,0,0)"; el.style.opacity = "";
      if (nb) { nb.style.transform = `translate3d(${back ? -w : w}px,0,0)`; nb.style.opacity = ""; }
      NAV.fin = () => { el.style.transition = el.style.transform = el.style.opacity = ""; unpeek(); };
    } else {
      const off = soft ? 42 : w;
      el.style.transform = `translate3d(${dir * off}px,0,0)`; el.style.opacity = "0";
      nb.style.transform = "translate3d(0,0,0)"; nb.style.opacity = "1";
      NAV.fin = () => { el.style.transition = el.style.transform = el.style.opacity = ""; if (nb) nb.style.opacity = ""; show(to, back); };
    }
    NAV.t = setTimeout(finish, ms + 40);
  }
  function allReady(p) { return imgsOf(p).every(i => i.dataset.ok || (i.complete && !i.naturalWidth && i.src)); }
  function go(n, back) {
    if (NAV.state === "wait") { const w = NAV.want; NAV.state = "idle"; show(w.n, w.back); }
    finish();
    if (n === cur) return;
    if (n < 2 || !cur || reduced || !sec(n)) { show(n, back); return; }
    back = back == null ? n < cur : back;
    const start = () => {
      NAV.el = sec(cur); NAV.nb = peek(n, back ? -1 : 1);
      NAV.nb.style.transform = `translate3d(${back ? -42 : 42}px,0,0)`; NAV.nb.style.opacity = "0";
      void NAV.nb.offsetWidth;
      settle(n, back, false, true);
    };
    if (allReady(sec(n))) { start(); return; }
    NAV.state = "wait"; NAV.want = { n, back }; const tok = NAV.tok = {};
    within(prep(n), 700).then(() => { if (NAV.tok !== tok || NAV.state !== "wait") return; NAV.state = "idle"; start(); });
  }
  const canNext = () => !$("nextB").hidden;
  $("prevB").onclick = () => cur > 2 ? go(cur - 1, true) : show(cur - 1, true);
  $("nextB").onclick = () => { if (!canNext() || cur >= N) return; go(cur + 1, false); };
  $("skipB").onclick = () => go(P.wedding, false);
  $("rsvpB").onclick = () => go(P.rsvp, false);
  $("rLater").onclick = () => go(P.thanks, false);
  document.addEventListener("keydown", e => {
    if (!cur || e.target.closest("input,textarea,select")) return;
    if (e.key === "ArrowRight" && canNext() && cur < N) { e.preventDefault(); go(cur + 1, false); }
    if (e.key === "ArrowLeft" && cur > 1) { e.preventDefault(); cur > 2 ? go(cur - 1, true) : show(1); }
  });
  const G = { id: null, x: 0, y: 0, axis: "", dx: 0, hist: [] };
  const noDrag = t => !cur || !!t.closest("form,input,textarea,select,button,a,label,.tools,.unav");
  document.addEventListener("touchstart", e => {
    if (e.touches.length > 1 || noDrag(e.target)) { G.id = null; return; }
    finish();
    const t = e.changedTouches[0]; Object.assign(G, { id: t.identifier, x: t.clientX, y: t.clientY, axis: "", dx: 0, hist: [[t.clientX, performance.now()]] });
  }, { passive: true });
  let raf = 0;
  function drawDrag() {
    raf = 0; if (NAV.state !== "drag") return;
    const w = colW(); let dx = G.dx;
    const n = dx < 0 ? cur + 1 : cur - 1, ok = dx < 0 ? canNext() && cur < N : cur > 2;
    if (!ok) dx = dx / 3.2;
    const want = ok ? n : 0;
    if (want !== NAV.to) { unpeek(); NAV.nb = want ? peek(want, dx < 0 ? 1 : -1) : null; NAV.to = want; }
    place(NAV.el, dx, false); NAV.el.style.opacity = String(1 - Math.min(.55, Math.abs(dx) / w * .7));
    if (NAV.nb) place(NAV.nb, dx + (dx < 0 ? w : -w), false);
  }
  document.addEventListener("touchmove", e => {
    if (G.id == null) return;
    const t = [...e.changedTouches].find(x => x.identifier === G.id); if (!t) return;
    const dx = t.clientX - G.x, dy = t.clientY - G.y;
    if (!G.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      G.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (G.axis === "x") { NAV.state = "drag"; NAV.el = sec(cur); NAV.nb = null; NAV.to = 0; swiped = true; document.body.classList.add("dragging"); }
    }
    if (G.axis !== "x") return;
    if (e.cancelable) e.preventDefault();
    G.dx = dx; G.hist.push([t.clientX, performance.now()]); if (G.hist.length > 6) G.hist.shift();
    if (!raf) raf = requestAnimationFrame(drawDrag);
  }, { passive: false });
  function endDrag(cancelled) {
    if (G.id == null) return; G.id = null;
    if (G.axis !== "x" || NAV.state !== "drag") return;
    document.body.classList.remove("dragging");
    if (raf) { cancelAnimationFrame(raf); raf = 0; drawDrag(); }
    const h = G.hist, a = h[0], z = h[h.length - 1], v = (z[0] - a[0]) / Math.max(1, z[1] - a[1]);
    const w = colW(), dx = G.dx, fwd = dx < 0;
    const commit = !cancelled && NAV.to && (Math.abs(dx) > w * .22 || (Math.abs(v) > .35 && Math.abs(dx) > 24 && (v < 0) === fwd));
    if (commit) settle(NAV.to, !fwd); else settle(cur, !fwd, true);
    controls();
  }
  document.addEventListener("touchend", () => endDrag(false), { passive: true });
  document.addEventListener("touchcancel", () => endDrag(true), { passive: true });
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
    if (fwd && canNext() && cur < N) go(cur + 1, false); else if (!fwd && cur > 2) go(cur - 1, true);
  }, { passive: true });
  /* Each page is exactly the visible browser area (re-measured on rotation and toolbar changes, never mid-swipe
     or while typing, so the form does not jump). */
  function setVH() {
    if (NAV.state === "drag") return;
    const a = document.activeElement; if (a && a.matches && a.matches("input,textarea,select")) return;
    document.documentElement.style.setProperty("--vh", innerHeight + "px");
  }
  setVH();
  addEventListener("resize", () => { setVH(); if (cur > 1) fit(sec(cur)); });
  addEventListener("orientationchange", () => setTimeout(() => { setVH(); if (cur > 1) fit(sec(cur)); }, 250));
  if (document.fonts) document.fonts.ready.then(() => { if (cur > 1) fit(sec(cur)); });

  /* ---------- Opening: approved background first; the motion fades in only once it really plays ----------
     The poster is the motion's own first frame, so the change from still to motion is seamless. If the motion
     can't play (or reduced motion is on), the approved still stays. iPhone/iPad Safari: muted, inline playback
     and autoplay are set as properties in script as well as attributes. */
  const gate = $("gate"), vid = $("motion"), mt = $("mtoggle"), poster = $("poster");
  let motionPaused = false, motionFailed = false;
  const motionOn = () => !!(V.images.openingMotion && V.motion.opening !== false && !reduced && !motionFailed);
  function motionStop() { if (!vid.paused) vid.pause(); }
  function motionFail() { motionFailed = true; vid.pause(); vid.classList.remove("playing"); gate.classList.remove("anim"); mt.hidden = true; }
  function motionRun() {
    if (!motionOn() || motionPaused || document.hidden || gate.hidden || cur) { motionStop(); return; }
    if (!vid.getAttribute("src")) { vid.preload = "auto"; vid.src = V.images.openingMotion; }
    vid.muted = true; vid.defaultMuted = true; vid.playsInline = true; vid.setAttribute("webkit-playsinline", "");
    if (vid.paused) { const pr = vid.play(); if (pr) pr.catch(() => { reveal(false); /* autoplay refused: still stays; first tap tries again */ }); }
  }
  if (motionOn() && V.images.openingPoster) {
    poster.onload = () => gate.classList.add("anim"); poster.onerror = () => {}; poster.src = V.images.openingPoster; poster.hidden = false;
  }
  vid.addEventListener("playing", () => { if (cur || motionPaused) { motionStop(); return; } vid.classList.add("playing"); mt.hidden = false; });
  vid.addEventListener("error", motionFail);
  /* DI-03-BUG-01: keep the gate neutral (champagne) until the motion really plays, so the guest never sees a still, a poster fade, then the motion. Still stays as the fallback (error, refused autoplay, 2.5 s timeout, reduced motion). */
  function reveal(v) { if (reveal.done) return; reveal.done = true; if (v) gate.classList.add("vr"); gate.classList.remove("wait"); }
  if (motionOn()) { vid.preload = "auto"; vid.src = V.images.openingMotion; vid.addEventListener("playing", () => reveal(true)); vid.addEventListener("error", () => reveal(false)); setTimeout(() => reveal(false), 2500); } else reveal(false);
  vid.addEventListener("canplay", () => { if (!cur && vid.paused) motionRun(); });
  mt.onclick = () => {
    motionPaused = !motionPaused;
    mt.textContent = motionPaused ? "Play animation" : "Pause animation"; mt.setAttribute("aria-pressed", String(motionPaused));
    if (motionPaused) vid.pause(); else motionRun();
  };
  ["touchend", "click"].forEach(ev => addEventListener(ev, () => { if (!cur && vid.paused && !motionPaused) motionRun(); }, { passive: true }));
  function openGate() {
    pages.forEach(p => p.classList.remove("on")); cur = 0; document.body.classList.remove("idle"); clearTimeout(idleT); stopClosing();
    gate.hidden = false; gate.classList.remove("hide"); document.body.classList.add("gated"); scrollTo(0, 0);
    motionRun();
    $("openBtn").focus({ preventScroll: true });
  }
  function openInv(start) {
    preloadClosing();
    gate.classList.add("hide"); document.body.classList.remove("gated");
    if (!mb.hidden && audio.paused && !openInv.played) { openInv.played = true; play(); }
    petals(24);
    show(start || 2);
    setTimeout(() => { if (cur) { gate.hidden = true; motionStop(); } }, 950);
  }
  $("openBtn").onclick = () => openInv();
  $("retry").onclick = () => location.reload();

  /* ---------- Closing clip: fetched when the invitation opens, plays once on Thank you, rests on its last frame
     (eyes open, palms joined), which is also the still shown for reduced motion or if it can't play.
     No sound track at all, so it never interrupts the invitation music. ---------- */
  const cv = $("cAnim"), cbox = $("cvid");
  const closingOn = () => !!(V.images.closingMotion && V.motion.closing !== false && !reduced);
  function preloadClosing() {
    if (!closingOn() || cv.getAttribute("src")) return;
    cv.muted = true; cv.defaultMuted = true; cv.playsInline = true; cv.setAttribute("webkit-playsinline", "");
    cv.preload = "auto"; cv.src = V.images.closingMotion; cv.load();
  }
  cv.addEventListener("error", () => cbox.classList.remove("anim"));
  function startClosing() {
    if (!closingOn()) return;
    preloadClosing();
    const run = () => { if (cur !== N) return; try { cv.currentTime = 0; } catch (e) {} const pr = cv.play(); if (pr) pr.then(() => cbox.classList.add("anim")).catch(() => cbox.classList.remove("anim")); else cbox.classList.add("anim"); };
    if (cv.readyState >= 3) run(); else cv.addEventListener("canplaythrough", function h() { cv.removeEventListener("canplaythrough", h); run(); });
  }
  function stopClosing() { if (!cv.paused) cv.pause(); cbox.classList.remove("anim"); }
  cv.addEventListener("ended", () => { /* rests on the last frame */ });

  /* ---------- RSVP: two independent replies ---------- */
  if (CLOSED.w === null) CLOSED.w = Core.closedByDate(W.rsvpBy);
  if (CLOSED.r === null) CLOSED.r = Core.closedByDate(R.rsvpBy);
  const LAST = { w: null, r: null }, VIEW = { w: "form", r: "form" }, CNT = { w: { veg: 0, nv: 0 }, r: { veg: 0, nv: 0 } };
  const replyText = d => d.attending === "yes" ? T.replyYes : T.replyNo;
  const sameBy = () => W.rsvpByText === R.rsvpByText;
  const fs = e => document.querySelector(`fieldset[data-ev="${e}"]`);
  function partyText(d) { const t = (d.veg || 0) + (d.nonveg || 0); return d.attending === "yes" && t ? `${t} ${t === 1 ? "person" : "people"}` : ""; }
  function renderEv(e) {
    const f = fs(e), last = LAST[e], v = VIEW[e];
    const by = sameBy() ? "" : `<p class="evby">Kindly reply by ${esc(BY[e]())}</p>`;
    let h = `<legend>${esc(EVNAME[e])} · ${SHORT[e]}</legend>`;
    if (v === "form") {
      h += by + `<div role="radiogroup" aria-label="${esc(EVNAME[e])}: will you attend?">
        <label class="opt"><input type="radio" name="att-${e}" value="yes"> ${esc(T.yes)}</label>
        <label class="opt"><input type="radio" name="att-${e}" value="no"> ${esc(T.no)}</label></div>
        <div class="meals" hidden><span class="fl">${esc(T.meals)}</span>
          <div class="meal"><span>${esc(T.veg)}</span><button type="button" data-c="veg" data-v="-1" aria-label="${esc(EVNAME[e])}: fewer vegetarian">−</button><output data-o="veg" aria-live="polite">0</output><button type="button" data-c="veg" data-v="1" aria-label="${esc(EVNAME[e])}: more vegetarian">+</button></div>
          <div class="meal"><span>${esc(T.nonveg)}</span><button type="button" data-c="nv" data-v="-1" aria-label="${esc(EVNAME[e])}: fewer non-vegetarian">−</button><output data-o="nv" aria-live="polite">0</output><button type="button" data-c="nv" data-v="1" aria-label="${esc(EVNAME[e])}: more non-vegetarian">+</button></div>
          <div class="total" aria-live="polite"></div></div>
        <p class="everr" role="alert"></p>`;
    } else if (v === "done") {
      h += `<div class="sum"><span>${esc(replyText(last))}<small>${esc(partyText(last))}</small></span><button type="button" class="btn ghost sm" data-edit="${e}" aria-label="Change my ${esc(EVNAME[e].toLowerCase())} reply">${esc(T.change)}</button></div>`;
    } else {   // closed
      h += (last ? `<div class="sum"><span>${esc(replyText(last))}<small>${esc(partyText(last))}</small></span></div>` : "") + `<p class="evclosed">${esc(T.closedEv)}</p>`;
    }
    f.innerHTML = h;
    if (v === "form") wireEv(e);
  }
  function wireEv(e) {
    const f = fs(e), c = CNT[e], meals = f.querySelector(".meals");
    const showTotal = () => { const t = c.veg + c.nv; f.querySelector(".total").textContent = t ? `${t} ${t === 1 ? "person" : "people"}` : ""; };
    const sync = () => { f.querySelector('[data-o="veg"]').textContent = c.veg; f.querySelector('[data-o="nv"]').textContent = c.nv; showTotal(); };
    f.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      const k = b.dataset.c, v = +b.dataset.v, er = f.querySelector(".everr");
      c[k] = Math.max(0, c[k] + v); er.textContent = ""; sync();
    });
    f.querySelectorAll(`input[name="att-${e}"]`).forEach(r => r.onchange = () => {
      f.querySelector(".everr").textContent = ""; $("rErr").textContent = "";
      const yes = r.value === "yes" && r.checked; meals.hidden = !yes;
      if (!yes) { c.veg = 0; c.nv = 0; }
      sync(); fit(sec(P.rsvp));
    });
    if (LAST[e]) {   // changing a reply: start from what the guest sent before
      const l = LAST[e]; const r = f.querySelector(`input[value="${l.attending}"]`); if (r) r.checked = true;
      c.veg = l.veg || 0; c.nv = l.nonveg || 0; meals.hidden = l.attending !== "yes";
    }   // otherwise keep the counts already entered (e.g. after a failed send)
    sync();
  }
  function renderRsvp() {
    EVS.forEach(e => { if (CLOSED[e]) VIEW[e] = "closed"; renderEv(e); });
    const open = EVS.filter(e => VIEW[e] === "form");
    $("replyBy").textContent = sameBy() ? `Kindly reply by ${W.rsvpByText}` : "";
    $("replyBy").hidden = !sameBy() || !EVS.some(e => !CLOSED[e]);
    $("common").hidden = !open.length;
    $("rBtn").textContent = open.length > 1 ? T.send : T.sendOne;
    const allClosed = EVS.every(e => CLOSED[e]);
    $("closedCards").hidden = !EVS.some(e => CLOSED[e]);
    if (!$("closedCards").hidden) {
      const who = G0 ? G0.name : "a guest";
      $("closedCards").innerHTML = V.contacts.map(c => `<div class="ccard"><div class="cn">${esc(c.name)}</div><div class="cp">${esc(c.phone)}</div>
        <div class="actions"><a class="btn ghost" href="${Core.wa(c.phone, `Hi ${c.name}, this is ${who}. About my RSVP: `)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${Core.tel(c.phone)}">Call</a></div></div>`).join("");
    }
    document.querySelector("#p14 h2.t").textContent = allClosed ? "Let's talk" : V.text["p14.title"];
    thanks();
    if (cur) { controls(); if (cur === P.rsvp) fit(sec(P.rsvp)); }
  }
  document.querySelector("#rsvpForm").addEventListener("click", ev => {
    const b = ev.target.closest("[data-edit]"); if (!b) return;
    const e = b.dataset.edit; VIEW[e] = "form"; renderRsvp();
    const first = fs(e).querySelector("input"); if (first) first.focus({ preventScroll: true });
  });
  let sending = false;
  $("rsvpForm").addEventListener("submit", async ev => {
    ev.preventDefault();
    if (sending) return;                                    // ignore double taps
    $("rErr").textContent = "";
    const name = G0 ? G0.name : $("rName").value.trim(), msg = $("rMsg").value.trim();
    const open = EVS.filter(e => VIEW[e] === "form");
    const todo = [];
    for (const e of open) {
      const f = fs(e), er = f.querySelector(".everr"); er.textContent = "";
      const pick = f.querySelector(`input[name="att-${e}"]:checked`);
      if (!pick) continue;                                   // an event left unanswered stays open
      const r = { attending: pick.value, veg: CNT[e].veg, nonveg: CNT[e].nv, name, message: msg || (LAST[e] && LAST[e].message) || "" };
      const bad = Core.checkReply(r, T);
      if (bad) { (bad === T.errName ? $("rErr") : er).textContent = bad; if (bad === T.errName) $("rName").focus(); fit(sec(P.rsvp)); return; }
      todo.push([e, r]);
    }
    if (!todo.length) { $("rErr").textContent = open.length > 1 ? T.errNone : T.errChoose; fit(sec(P.rsvp)); return; }
    sending = true; $("rBtn").textContent = T.sending; $("rBtn").disabled = true;
    let failed = 0;
    for (const [e, r] of todo) {                             // one request per event, as the live pages send them
      const payload = Core.rsvpPayload(e, r, link.code);
      let err = "";
      if (api && mode !== "pv") {
        try {
          const j = await api.rsvp(payload);
          if (!j || !j.ok) {
            if (j && j.closed) { CLOSED[e] = true; VIEW[e] = "closed"; failed++; continue; }
            err = (j && j.error) || "Couldn't send.";
          }
        } catch (x) { err = T.errNet; }
      } else if (!api) err = T.errNet;
      if (err) { failed++; fs(e).querySelector(".everr").textContent = err; continue; }
      const data = { code: payload.code, name: payload.name, attending: payload.attending, veg: payload.veg, nonveg: payload.nonveg, total: payload.total, message: payload.message, at: payload.at };
      LAST[e] = data; VIEW[e] = "done";
      if (SAVES) try { localStorage.setItem("rsvp-" + e + link.code, JSON.stringify(data)); } catch (x) {}
    }
    sending = false; $("rBtn").disabled = false;
    // keep the error messages of events that failed; redraw only the ones that were saved or closed
    const errs = {}; EVS.forEach(e => { const el = fs(e).querySelector(".everr"); if (el) errs[e] = el.textContent; });
    const keepPick = {}; EVS.forEach(e => { const p = fs(e).querySelector(`input[name="att-${e}"]:checked`); if (p) keepPick[e] = p.value; });
    renderRsvp();
    EVS.forEach(e => {
      if (VIEW[e] !== "form") return;
      if (keepPick[e]) { const r = fs(e).querySelector(`input[value="${keepPick[e]}"]`); if (r) { r.checked = true; fs(e).querySelector(".meals").hidden = keepPick[e] !== "yes"; } }
      if (errs[e]) fs(e).querySelector(".everr").textContent = errs[e];
    });
    if (failed) { fit(sec(P.rsvp)); return; }
    if (todo.some(([, r]) => r.attending === "yes")) petals(16);
    if (!anyOpen()) go(P.thanks, false); else { toast(T.savedOne); fit(sec(P.rsvp)); }
  });

  /* ---------- P15: thank you. Never says a reply was sent unless the server confirmed it. ---------- */
  function thanks() {
    const rows = EVS.filter(e => LAST[e] || !CLOSED[e]).map(e => `<div><b>${esc(EVNAME[e])}</b>${esc(LAST[e] ? replyText(LAST[e]) : T.pending)}</div>`);
    $("tyStat").innerHTML = (LAST.w || LAST.r) ? rows.join("") : "";
    const yes = EVS.some(e => LAST[e] && LAST[e].attending === "yes"), allNo = EVS.every(e => LAST[e] && LAST[e].attending === "no");
    $("thanksMsg").textContent = yes ? T.doneYes : allNo ? (EVS.every(e => CLOSED[e]) ? T.thanksNo : T.doneNo) : V.text["p15.message"];
    const some = !!(LAST.w || LAST.r), canChange = EVS.some(e => !CLOSED[e]);
    $("tyEdit").hidden = !some || !canChange;
    $("tyRsvp").hidden = some || !canChange;
    if (some && EVS.some(e => !CLOSED[e] && !LAST[e])) { $("tyRsvp").hidden = false; $("tyEdit").hidden = true; }
    // calendar and directions only for the events the guest is coming to
    $("tyLinks").innerHTML = EVS.filter(e => LAST[e] && LAST[e].attending === "yes").map(e =>
      `<div><span class="ev">${esc(EVNAME[e])}</span><a href="${CAL[e]}" target="_blank" rel="noopener">${esc(T.addCal)}</a><span aria-hidden="true">·</span><a href="${MAP[e]}" target="_blank" rel="noopener">${esc(T.directions)}</a></div>`).join("");
    if (cur === N) fit(sec(N));
  }
  $("tyEdit").onclick = () => { EVS.forEach(e => { if (!CLOSED[e]) VIEW[e] = "form"; }); renderRsvp(); show(P.rsvp, true); };
  $("tyRsvp").onclick = () => show(P.rsvp, true);

  EVS.forEach(e => {
    const prior = Core.priorReply(PRIOR[e]);
    if (prior) LAST[e] = prior;
    else if (!api) { try { const s = JSON.parse(localStorage.getItem("rsvp-" + e + link.code) || "null"); if (s) LAST[e] = s; } catch (x) {} }
    VIEW[e] = CLOSED[e] ? "closed" : LAST[e] ? "done" : "form";
  });
  const pm = (LAST.w && LAST.w.message) || (LAST.r && LAST.r.message) || "";
  if (pm) $("rMsg").value = pm;
  renderRsvp();

  /* ---------- Opening screen state ---------- */
  if (G0 && (LAST.w || LAST.r)) {
    gate.classList.add("returning");
    $("wb").hidden = false;
    $("wbRows").innerHTML = EVS.map(e => `<div class="wbrow"><b>${esc(EVNAME[e])} · ${SHORT[e]}</b>${esc(LAST[e] ? replyText(LAST[e]) : CLOSED[e] ? T.closedShort : T.pending)}${LAST[e] && LAST[e].attending === "yes" ? ` <a class="wbdir" href="${MAP[e]}" target="_blank" rel="noopener">${esc(T.directions)}</a>` : ""}</div>`).join("");
    $("openLbl").textContent = T.view;
    $("openBtn").classList.add("ghost");
    const canChange = EVS.some(e => !CLOSED[e]);
    $("wbChange").hidden = !canChange;
    $("wbChange").textContent = EVS.some(e => !CLOSED[e] && !LAST[e]) ? T.replyNow : T.changeReplies;
    $("openBtn").before($("wbChange"));
    $("wbChange").onclick = () => { EVS.forEach(e => { if (!CLOSED[e] && LAST[e]) VIEW[e] = "form"; }); renderRsvp(); openInv(P.rsvp); };
    if (!canChange) { $("wbNote").textContent = T.closedWb; $("wbNote").hidden = false; }
  } else {
    $("openLbl").textContent = V.opening.button;
  }
  if (netErr) $("netNote").hidden = false;
  $("openBtn").disabled = false;
  const still = $("still");
  const ready = () => { if (ready.done) return; ready.done = true; setTimeout(() => { gate.classList.add("ready"); motionRun(); }, reduced ? 0 : 300); };
  if (still.complete) ready(); else { still.onload = ready; still.onerror = ready; setTimeout(ready, 5000); }
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("paused", document.hidden);
    if (document.hidden) { motionStop(); if (!cv.paused) cv.pause(); } else if (!cur) motionRun();
  });

  // Testing hook (read-only): lets the automated checks see the state without touching anything.
  window.C2STATE = () => ({ mode, page: cur, nav: NAV.state, swiped, idle: document.body.classList.contains("idle"), guest: G0, closed: Object.assign({}, CLOSED), last: JSON.parse(JSON.stringify(LAST)), view: Object.assign({}, VIEW),
    design: design(S), rsvpBy: { w: W.rsvpByText, r: R.rsvpByText }, music: MUSIC, time: TIME, rTimeText, cal: CAL,
    motion: { src: vid.getAttribute("src"), playing: vid.classList.contains("playing"), paused: vid.paused, failed: motionFailed },
    closing: { src: cv.getAttribute("src"), paused: cv.paused, anim: cbox.classList.contains("anim"), muted: cv.muted } });
})().catch(err => { console.error(err); if (window.C2FAIL) { window.C2READY = false; window.C2FAIL("start"); } });

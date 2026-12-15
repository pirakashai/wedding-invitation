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
  /* Animated opening (DI-01-A05): the video is only a background. Monogram, ring, heading, divider and buttons
     are separate layers. The poster still shows first and stays if the video can't play. */
  const VIDG = !!V.images.openingPoster;   // still A02 artwork + separate layers (video optional)
  const BAKED = !!V.images.openingBaked;   // DI-04-IMP-005: monogram and heading are part of the supplied opening picture/video, so no live copies on top
  if (VIDG) {
    $("gate").classList.add("vid"); if (BAKED) $("gate").classList.add("baked"); else { $("ringbox").hidden = false; $("gdiv").hidden = false; }
    $("ringbox").appendChild(document.querySelector("#gate .mono"));
  } else $("plate").src = V.images.openingPlate;   // legacy still opening (no video)
  // The blurred backdrop beside the column uses the poster only once the video is playing or has failed (never competes with the video download)
  const sideArt = () => { $("side").style.backgroundImage = `url("${VIDG ? V.images.openingPoster : V.images.openingPlate}")`; };
  { const x = document.querySelector("#p12 .pvid"); if (x && !V.images.dateVideo && !V.images.datePoster) x.remove(); }
  /* Gentle sway (Pirakash 13 Dec): each bell is a separate cut-out laid exactly over the artwork and swings
     slightly from its chain. The artwork itself is untouched. Geometry = % of the artwork it sits on. */
  const SWAY = {"pg": [[17.75, 8.01, 8.29, 8.79], [11.05, 9.99, 8.4, 12.62], [73.96, 8.01, 8.5, 8.79], [80.55, 9.99, 8.4, 12.62]], "op": [[26.56, 16.04, 8.01, 7.47], [18.95, 20.55, 8.01, 6.92], [14.84, 32.53, 4.88, 4.51], [69.53, 16.04, 8.01, 7.47], [76.56, 20.55, 7.42, 6.92], [83.01, 32.53, 5.08, 4.51]], "sd": [[18.95, 8.46, 8.01, 8.57], [8.01, 16.48, 7.42, 6.04], [73.05, 8.46, 8.01, 8.57], [84.57, 16.48, 7.42, 6.04]]};
  function sway(host, key) {
    if (!host || !SWAY[key]) return;
    const box = document.createElement("div"); box.className = "sway"; box.setAttribute("aria-hidden", "true");
    SWAY[key].forEach(([x, y, w, h], i) => {
      const b = document.createElement("i");
      b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;background-image:url("assets/sway-${key}${i + 1}.webp");animation-delay:${-(i * 1.37 % 3.6).toFixed(2)}s;animation-duration:${(3.4 + (i % 3) * .35).toFixed(2)}s`;
      box.appendChild(b);
    });
    host.appendChild(box);
  }
  function artbox(host) { const a = document.createElement("div"); a.className = "artbox"; host.appendChild(a); return a; }
  if (VIDG) { const fr = document.querySelector("#gate .frame"); const ab = artbox(fr); fr.insertBefore(ab, $("gvid")); if (!BAKED) sway(ab, "op"); }
  const pv = document.querySelector("#p12 .pvid"); if (pv) { const ab = artbox(pv); pv.insertBefore(ab, pv.querySelector(".pdiv")); sway(ab, "sd"); }
  // The bell cut-outs were made from the earlier golden background; the pastel background (DI-04-IMP-005) has its own bells, so they stay still.
  if (V.motion.bellSway !== false) document.querySelectorAll("main .pg").forEach(p => { if (p.id !== "p12" || !pv) { sway(p, "pg"); p.lastChild.classList.add("pgsway"); } });
  [["lYes", T.yes], ["lNo", T.no], ["lMeals", T.meals], ["lVeg", T.veg], ["lNv", T.nonveg], ["lName", T.name], ["lWish", T.wish], ["rBtn", T.send], ["rLater", T.later], ["rEdit", T.change], ["lCal", T.addCal], ["lMap", T.directions], ["wbChange", T.change], ["tyEdit", T.change], ["tyRsvp", T.replyNow]]
    .forEach(([id, t]) => $(id).textContent = t);
  $("rName").placeholder = T.name; $("rMsg").placeholder = T.wishPh;
  /* DI-04-IMP-006 R03: the golden ornamental dividers (the same artwork as before, restored from DI-01-A05) are real elements that sit inside the
     page's own blocks, so they move with the text and can never land on it. The page background itself carries no dividers. */
  document.querySelectorAll("main .pg").forEach(p => {
    const mk = n => { const i = document.createElement("img"); i.className = "gdivider d" + n; i.alt = ""; i.decoding = "async"; i.setAttribute("aria-hidden", "true"); i.src = "assets/a05-p12-div" + n + ".webp"; return i; };
    const first = (host, n, where) => { if (host) host.insertBefore(mk(n), host.firstChild); };
    const id = p.id, h = p.querySelector(".heading"), flow = p.querySelector("[data-flow]");
    if (id === "p02") { p.querySelector(".sacred").appendChild(mk(1)); const k = p.querySelector(".kural"); k.insertBefore(mk(2), k.querySelector(".meaning")); return; }
    if (id === "p03") { p.querySelector(".label").appendChild(mk(1)); p.querySelector(".children").appendChild(mk(2)); return; }
    if (h) h.appendChild(mk(1));
    if (id === "p14") { p.querySelector(".timeline").appendChild(mk(2)); return; }
    if (id === "p16") { first(p.querySelector(".bottom"), 2); return; }
    if (flow) first(flow, 2);
  });
  $("rsvpH").textContent = V.text["p16.title"];
  document.querySelectorAll("[data-xlink]").forEach(a => a.textContent = T.reception);

  if (mode === "demo" || mode === "pv") {
    const b = document.createElement("div"); b.id = "badge";
    b.textContent = "Preview · not saved" + (mode === "demo" ? " · " + api.label : "");
    document.body.appendChild(b);
  }

  // The page has drawn itself: from here on a problem no longer sends the guest to Invitation 1.
  window.V2READY = true;

  /* DI-04-IMP-005 R01: the opening video starts straight away, in parallel with the guest lookup (muted, inline: allowed to autoplay
     on iPhone/Android/desktop). The matching poster is only a loading/failure state; the video fades in once frames really play. */
  const gv = $("gvid"), dv = $("dvid");
  let gEnded = false, gFail = false;
  /* DI-04-IMP-006 R01: the <video> already carries its source in the HTML so the download starts at parse time. The poster is fallback only:
     it is never shown first. Until frames play, a plain theme-matched gradient shows (no photograph). The poster appears only if the guest
     prefers reduced motion, autoplay is refused, the video fails, or nothing has played after 4 s on a very slow connection. */
  const showPoster = () => {
    const pl = $("plate"); if (!pl.getAttribute("src") && pl.dataset.src) pl.src = pl.dataset.src;
    $("gate").classList.add("fb"); sideArt();
  };
  if (!VIDG) sideArt();
  if (VIDG && (reduced || !V.images.openingVideo)) showPoster();
  if (VIDG && V.images.openingVideo && !reduced) {
    gv.muted = true; gv.defaultMuted = true; gv.playsInline = true; gv.setAttribute("webkit-playsinline", "");
    if (!gv.getAttribute("src")) gv.src = V.images.openingVideo;
    const pr = gv.play(); if (pr) pr.catch(e => { if (e && e.name === "NotAllowedError") showPoster(); });
    setTimeout(() => { if (gv.paused || gv.readyState < 3 || !gv.classList.contains("on")) { if (!gv.classList.contains("on")) showPoster(); } }, 4000);
    gv.addEventListener("playing", () => sideArt(), { once: true });
  }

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
  }
  function fit(p) {
    // Grow the page so nothing overlaps the buttons at the bottom; it scrolls instead (no scrolling boxes inside).
    if (!p || p.id === "p17" || p.id === "p02") return;   // these two lay themselves out in normal flow (DI-04-IMP-006)
    p.style.setProperty("--need", "0px");
    const H = p.offsetHeight; let need = 0;
    p.querySelectorAll("[data-flow]").forEach(el => {
      const t = el.offsetTop / H; if (t >= .95) return;
      need = Math.max(need, (el.offsetHeight + 88) / (1 - t));
    });
    if (p.id === "p03") need = Math.max(need, fitName());
    if (p.id === "p12") {   // keep the calendar between the two golden dividers on shorter screens
      const dp = p.querySelector(".datepanel"); dp.style.transform = "";
      const h = dp.offsetHeight, avail = H * .288 - 6;
      if (h > avail) { const k = Math.max(.74, avail / h); dp.style.transformOrigin = "50% 0"; dp.style.transform = `scale(${k.toFixed(3)})`; if (h * k > avail) need = Math.max(need, (h * k + 6) / .288); }
    }
    if (need > H) p.style.setProperty("--need", Math.ceil(need) + "px");
    if (p.id === "p16") fitRsvp(p);
  }
  /* RSVP (DI-04-IMP-007 R02). The page is exactly the visible browser area and the artwork stays proportional to it
     (CSS: #p16 background-size uses --vh, never the page height). The form is compacted to sit between the heading
     and the peacocks (about 82% of the height). Only when it genuinely cannot (very short screens, large text) does
     the page grow and scroll, with a peacock band at the foot (.grown). Cards in the "Let's talk" view never sit on the divider. */
  function fitRsvp(p) {
    const VH = Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh")) || innerHeight);
    p.classList.remove("grown");
    p.style.setProperty("--need", "0px");
    p.querySelectorAll("#closed .ccard").forEach(c => c.style.marginTop = "");
    const f = p.querySelector(".formpanel"), end = f.offsetTop + f.offsetHeight;
    if (!$("formState").hidden) {
      if (end > VH * .82) { p.classList.add("grown"); p.style.setProperty("--need", Math.ceil(end + VH * .22) + "px"); }
    } else if (!$("closed").hidden) {
      const ph = p.offsetHeight, panelTop = f.offsetTop, line = ph * .617;
      p.querySelectorAll("#closed .ccard").forEach(c => {
        const top = panelTop + c.offsetTop, bottom = top + c.offsetHeight;
        if (top < line + 10 && bottom > line - 10) c.style.marginTop = Math.ceil(line + 14 - top) + "px";
      });
      const e2 = f.offsetTop + f.offsetHeight + 80;
      if (e2 > p.offsetHeight) { p.classList.add("grown"); p.style.setProperty("--need", e2 + "px"); }
    }
  }
  function fitName() {
    const g = $("guestName"), box = $("greeting"), p = $("p03");
    let fs = innerWidth <= 375 ? 42 : 46;
    const H = p.offsetHeight;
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
    if (NAV.state !== "idle") { clearTimeout(NAV.t); NAV.fin = null; NAV.state = "idle"; document.body.classList.remove("dragging"); }
    if (n === 1) { openGate(); return; }
    pages.forEach(p => { p.classList.remove("on", "back", "peek"); p.style.transform = p.style.top = p.style.opacity = ""; });
    const p = sec(n); p.classList.add("on");
    if (n === N) startVanakkam();
    const amb = window.__amb || (window.__amb = $("amb"));
    if (amb) { if (p.id !== "p12" || !V.images.dateVideo) p.prepend(amb); else amb.remove(); }
    cur = n; scrollTo(0, 0); fit(p); controls(); wake(); videos();
    const h = p.querySelector("h2,.guest"); if (h && !back) { h.setAttribute("tabindex", "-1"); }
    prep(n + 1); prep(n - 1); setTimeout(() => prep(n + 2), 600);   // bounded preloading: neighbours first
  }
  /* ---------- Images: never show a half-downloaded picture ----------
     Each picture stays invisible until it has fully downloaded and decoded, then fades in. Pages next to
     the current one are fetched and decoded in advance, so a page normally arrives complete. */
  const imgsOf = p => p ? [...p.querySelectorAll("img")] : [];
  function settleImg(i) {
    if (i.dataset.ok) return Promise.resolve();
    const done = () => { i.dataset.ok = 1; i.classList.remove("wait"); };
    if (i.complete && i.naturalWidth) return (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(done);
    i.classList.add("wait");
    return new Promise(res => {
      i.addEventListener("load", () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => { done(); res(); }), { once: true });
      i.addEventListener("error", () => { i.classList.remove("wait"); res(); }, { once: true });  // a failed picture never blocks the page
    });
  }
  function prep(n) {
    const p = n >= 2 ? sec(n) : null; if (!p) return Promise.resolve();
    return Promise.all(imgsOf(p).map(i => { if (i.loading === "lazy") i.loading = "eager"; return settleImg(i); }));
  }
  pages.forEach(p => imgsOf(p).forEach(i => { if (!(i.complete && i.naturalWidth)) i.classList.add("wait"); i.addEventListener("load", () => settleImg(i), { once: true }); }));
  const within = (pr, ms) => Promise.race([pr, new Promise(r => setTimeout(r, ms))]);

  /* ---------- One navigation controller: drag, settle, buttons, keys, wheel ----------
     The current page follows the finger and the neighbouring page is already in place beside it.
     On release the move completes (or springs back) with a transform transition. Only one move runs
     at a time; a new touch during a settle finishes the previous move at once. */
  const NAV = { state: "idle", from: 0, to: 0, dir: 0, el: null, nb: null, fin: null };
  const SETTLE = 300, EASE = "cubic-bezier(.22,.8,.24,1)";
  const colW = () => $("pages").clientWidth || innerWidth;
  function place(el, x, anim) {
    el.style.transition = anim ? `transform ${SETTLE}ms ${EASE}` : "none";
    el.style.transform = x ? `translate3d(${x}px,0,0)` : "translate3d(0,0,0)";
  }
  function peek(n, side) {          // put page n beside the current one (side -1 = left, 1 = right)
    const p = n >= 2 && n <= N ? sec(n) : null; if (!p) return null;
    p.classList.add("peek"); p.style.top = scrollY + "px"; place(p, side * colW(), false); fit(p);
    return p;
  }
  function unpeek() { pages.forEach(p => { if (!p.classList.contains("on")) { p.classList.remove("peek"); p.style.transform = p.style.top = p.style.transition = p.style.opacity = ""; } }); }
  function finish() {               // complete a running settle immediately
    if (NAV.state !== "settle") return;
    clearTimeout(NAV.t); const f = NAV.fin; NAV.fin = null; NAV.state = "idle"; if (f) f();
  }
  /* Page turns: soft and unhurried (Pirakash 13 Dec: "a small fade or smooth transition", no hard cut).
     Dragged pages finish their slide with a gentle fade; taps, arrows and keys use a short drift + cross-fade. */
  const SOFT = 350;
  function settle(to, back, cancel, soft) {
    const el = NAV.el, nb = NAV.nb, w = colW(), dir = back ? 1 : -1, ms = reduced ? 0 : soft ? SOFT : 380;
    const tr = soft ? `opacity ${ms}ms ease-in-out` : `transform ${ms}ms ${EASE}, opacity ${ms}ms ease`;   // button/key turns: opacity crossfade only
    NAV.state = "settle";
    [el, nb].forEach(x => x && (x.style.transition = tr));
    if (cancel || !nb) {
      el.style.transform = "translate3d(0,0,0)"; el.style.opacity = "";
      if (nb) { nb.style.transform = `translate3d(${back ? -w : w}px,0,0)`; nb.style.opacity = ""; }
      NAV.fin = () => { el.style.transition = el.style.transform = el.style.opacity = ""; unpeek(); };
    } else {
      const off = soft ? 0 : w;
      el.style.transform = `translate3d(${dir * off}px,0,0)`; el.style.opacity = "0";
      nb.style.transform = "translate3d(0,0,0)"; nb.style.opacity = "1";
      NAV.fin = () => { el.style.transition = el.style.transform = el.style.opacity = ""; if (nb) nb.style.opacity = ""; show(to, back); };
    }
    NAV.t = setTimeout(finish, ms + 40);
  }
  function allReady(p) { return imgsOf(p).every(i => i.dataset.ok || (i.complete && !i.naturalWidth && i.src)); }
  function go(n, back) {            // buttons, keys, wheel, skip/RSVP links
    if (NAV.state === "wait") { const w = NAV.want; NAV.state = "idle"; show(w.n, w.back); }   // impatient tap: land the waiting page now
    finish();
    if (n === cur) return;
    if (n < 2 || !cur || reduced || !sec(n)) { show(n, back); return; }
    back = back == null ? n < cur : back;
    const start = () => {
      NAV.el = sec(cur); NAV.nb = peek(n, back ? -1 : 1);
      NAV.nb.style.transform = `translate3d(0,0,0)`; NAV.nb.style.opacity = "0";
      void NAV.nb.offsetWidth;                                  // commit the start position, then drift + fade
      settle(n, back, false, true);
    };
    if (allReady(sec(n))) { start(); return; }
    NAV.state = "wait"; NAV.want = { n, back }; const tok = NAV.tok = {};
    within(prep(n), 700).then(() => {   // the incoming page arrives complete (or after 0.7 s on a slow line)
      if (NAV.tok !== tok || NAV.state !== "wait") return;
      NAV.state = "idle"; start();
    });
  }
  const canNext = () => !$("nextB").hidden;
  $("prevB").onclick = () => cur > 2 ? go(cur - 1, true) : show(cur - 1, true);
  $("nextB").onclick = () => { if (!canNext() || cur >= N) return; go(cur + 1, false); };
  $("rLater").onclick = () => go(17, false);
  document.addEventListener("keydown", e => {
    if (!cur || e.target.closest("input,textarea,select")) return;
    if (e.key === "ArrowRight" && canNext() && cur < N) { e.preventDefault(); go(cur + 1, false); }
    if (e.key === "ArrowLeft" && cur > 1) { e.preventDefault(); cur > 2 ? go(cur - 1, true) : show(1); }
  });
  /* Gesture: decide the axis after a few pixels. Sideways = drag the pages; up/down = normal scrolling
     (only pages that genuinely need it, such as the RSVP form on a small phone, are taller than the screen). */
  const G = { id: null, x: 0, y: 0, axis: "", dx: 0, hist: [] };
  const noDrag = t => !cur || !!t.closest("form,input,textarea,select,button,a,label,.tools,.unav");
  document.addEventListener("touchstart", e => {
    if (e.touches.length > 1 || noDrag(e.target)) { G.id = null; return; }
    finish();                                      // rapid swipes: land the previous page first
    const t = e.changedTouches[0]; Object.assign(G, { id: t.identifier, x: t.clientX, y: t.clientY, axis: "", dx: 0, hist: [[t.clientX, performance.now()]] });
  }, { passive: true });
  let raf = 0;
  function drawDrag() {
    raf = 0; if (NAV.state !== "drag") return;
    const w = colW(); let dx = G.dx;
    const n = dx < 0 ? cur + 1 : cur - 1, ok = dx < 0 ? canNext() && cur < N : cur > 2;
    if (!ok) dx = dx / 3.2;                        // edge: gentle resistance, nothing to reveal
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
    if (e.cancelable) e.preventDefault();          // no vertical jiggle while the pages move sideways
    G.dx = dx; G.hist.push([t.clientX, performance.now()]); if (G.hist.length > 6) G.hist.shift();
    if (!raf) raf = requestAnimationFrame(drawDrag);
  }, { passive: false });
  function endDrag(cancelled) {
    if (G.id == null) return; G.id = null;
    if (G.axis !== "x" || NAV.state !== "drag") return;
    document.body.classList.remove("dragging");
    if (raf) { cancelAnimationFrame(raf); raf = 0; drawDrag(); }
    const h = G.hist, a = h[0], z = h[h.length - 1], v = (z[0] - a[0]) / Math.max(1, z[1] - a[1]);   // px per ms
    const w = colW(), dx = G.dx, fwd = dx < 0;
    const commit = !cancelled && NAV.to && (Math.abs(dx) > w * .22 || (Math.abs(v) > .35 && Math.abs(dx) > 24 && (v < 0) === fwd));
    if (commit) settle(NAV.to, !fwd); else settle(cur, !fwd, true);
    controls();
  }
  document.addEventListener("touchend", () => endDrag(false), { passive: true });
  document.addEventListener("touchcancel", () => endDrag(true), { passive: true });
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
    if (fwd && canNext() && cur < N) go(cur + 1, false); else if (!fwd && cur > 2) go(cur - 1, true);
  }, { passive: true });
  /* ---------- Viewport: each page is exactly the visible browser area ----------
     innerHeight is the area between Chrome/Safari's toolbars. It is re-measured on rotation, full screen and
     toolbar changes, but never mid-swipe or while the keyboard is up (so the RSVP form does not jump). */
  function setVH() {
    if (NAV.state === "drag") return;
    const a = document.activeElement; if (a && a.matches && a.matches("input,textarea,select")) return;
    document.documentElement.style.setProperty("--vh", innerHeight + "px");
  }
  setVH();
  addEventListener("resize", () => { setVH(); if (cur > 1) fit(sec(cur)); });
  addEventListener("orientationchange", () => setTimeout(() => { setVH(); if (cur > 1) fit(sec(cur)); }, 250));
  /* Optional full screen (never required): a small button, shown only where the browser supports it. */
  const fsB = $("fsB"), de = document.documentElement;
  const fsOK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(de.requestFullscreen || de.webkitRequestFullscreen);
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  if (fsB) {
    fsB.hidden = !fsOK;
    const fsSync = () => { const on = !!fsEl(); fsB.setAttribute("aria-pressed", on ? "true" : "false"); fsB.setAttribute("aria-label", on ? "Exit full screen" : "Full screen"); setTimeout(() => { setVH(); if (cur > 1) fit(sec(cur)); }, 120); };
    fsB.onclick = () => {
      try {
        const r = fsEl() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (de.requestFullscreen || de.webkitRequestFullscreen).call(de, { navigationUI: "hide" });
        if (r && r.catch) r.catch(() => {});
      } catch (e) { /* unsupported: the invitation simply stays as it is */ }
    };
    document.addEventListener("fullscreenchange", fsSync); document.addEventListener("webkitfullscreenchange", fsSync); fsSync();
  }
  if (document.fonts) document.fonts.ready.then(() => { if (cur > 1) fit(sec(cur)); });

  /* ---------- Opening ---------- */
  const gate = $("gate");
  function openGate() {
    // back to the opening screen (Back on page 2, or Replay)
    pages.forEach(p => p.classList.remove("on")); cur = 0; document.body.classList.remove("idle"); clearTimeout(idleT); videos();
    gate.hidden = false; gate.classList.remove("hide"); document.body.classList.add("gated"); scrollTo(0, 0);
    $("openBtn").focus({ preventScroll: true });
  }
  function openInv(start) {
    preloadVanakkam();
    gate.classList.add("hide"); document.body.classList.remove("gated");
    if (!$("music").hidden && audio.paused && cur === 0 && !openInv.played) { openInv.played = true; play(); }
    petals(24);
    show(start || 2);
    setTimeout(() => { if (cur) { gate.hidden = true; videos(); } }, 950);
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
    if (!VIDG) { $("plaque").textContent = V.opening.welcomeBack; $("plaque").hidden = false; $("wbCaps").hidden = true; }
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
  // Open Invitation never waits for the video or the poster (DI-04-IMP-006 R01): the page is ready as soon as the guest lookup is done.
  setTimeout(() => { gate.classList.add("ready"); videos(); prep(2); prep(3); }, 0);

  /* ---------- Living illustration (CSS only; off with reduced motion; paused when hidden) ---------- */
  function ambient() {
    if (reduced || !V.motion || V.motion.ambient === false) return;
    const ga = $("gamb");
    if (!VIDG) {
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
    }
    // page sea shimmer
    $("amb").innerHTML = '<i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i>';
    // an occasional drifting petal
    setInterval(() => { if (!document.hidden && !reduced && !onVideo()) petals(1, true); }, 4200);
  }
  ambient();
  document.addEventListener("visibilitychange", () => { document.body.classList.toggle("paused", document.hidden); videos(); });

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

  /* ---------- Animated backgrounds: play only the one on screen; pause button; never wait for them ---------- */
  let userPaused = false;   // DI-04-IMP-006 R05: the visible Pause/Play animation button is gone; reduced-motion keeps the video off
  function onVideo() { return (cur === 0 && VIDG && !!V.images.openingVideo) || (cur === 12 && !!V.images.dateVideo); }
  function want(v) { return !reduced && !userPaused && !document.hidden && !(v === gv && (gEnded || gFail)) && ((v === gv && cur === 0 && VIDG && !!V.images.openingVideo && !$("gate").hidden) || (v === dv && cur === 12)); }
  function videos() {
    if (reduced) return;
    if (VIDG && V.images.openingVideo && !gv.getAttribute("src")) { gv.preload = "auto"; gv.src = V.images.openingVideo; }
    if (dv && V.images.dateVideo && !dv.getAttribute("src") && cur >= 10) { dv.preload = "auto"; dv.src = V.images.dateVideo; }
    [gv, dv].forEach(v => {
      if (!v || !v.getAttribute("src")) return;
      if (want(v)) {
        // iPad/iPhone Safari: autoplay needs the muted *property* and inline playback set in script, not only the attributes.
        v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("webkit-playsinline", "");
        if (v.paused) { const pr = v.play(); if (pr) pr.catch(e => { if (v === gv && e && e.name === "NotAllowedError" && !gFail) { $("gPlay").hidden = false; showPoster(); } }); }
      } else if (!v.paused) v.pause();
    });
    document.body.classList.toggle("onvid", onVideo());
  }
  [gv, dv].forEach(v => v && v.addEventListener("playing", () => v.classList.add("on")));
  // Show the video only once frames are really playing (the poster stays underneath until then);
  // if Safari refused autoplay, the first touch or click anywhere starts it.
  [gv, dv].forEach(v => { if (!v) return;
    v.addEventListener("playing", () => { if (want(v)) v.classList.add("on"); else v.pause(); });
    v.addEventListener("canplay", () => { if (want(v) && v.paused) videos(); });
    v.addEventListener("error", () => { v.classList.remove("on"); if (v === gv) { gFail = true; $("gPlay").hidden = true; showPoster(); } });
  });
  // Autoplay refused: a clear "Tap to play" button (any other tap also starts it). Opening the invitation always works without it.
  if (gv.error || gv.networkState === 3) { gFail = true; showPoster(); }   // failed before this script attached its listener
  $("gPlay").onclick = () => { $("gPlay").hidden = true; gv.muted = true; const pr = gv.play(); if (pr) pr.catch(() => { gFail = true; }); };
  gv.addEventListener("playing", () => { $("gPlay").hidden = true; if (!gv.paused && want(gv)) gv.classList.add("on"); });
  /* Completion: the film plays once and rests on its last frame (same artwork as the poster). Every guest, first-time or returning,
     taps "Open invitation" themselves (Pirakash 15 Dec); that tap starts the song and shows the welcome page. */
  gv.addEventListener("ended", () => { gEnded = true; gv.classList.add("on"); });
  if (!gv.paused && gv.readyState > 2) gv.classList.add("on");
  const kick = () => { if ([gv, dv].some(v => v && v.paused && want(v))) videos(); };
  ["touchend", "click", "keydown"].forEach(ev => addEventListener(ev, kick, { passive: true }));
  videos();

  // Testing hook (read-only): lets the automated checks see the state without touching anything.
  window.V2STATE = () => ({ mode, page: cur, nav: NAV.state, gvid: { src: gv.getAttribute("src"), paused: gv.paused }, dvid: dv ? { src: dv.getAttribute("src"), paused: dv.paused } : null, userPaused, swiped, idle: document.body.classList.contains("idle"), guest: G0, closed: CLOSED, last: LAST, design: Core.weddingDesign(S), rsvpByText: W.rsvpByText, music: W.music });
})().catch(err => { console.error(err); if (window.V2FAIL) { window.V2READY = false; window.V2FAIL("start"); } });

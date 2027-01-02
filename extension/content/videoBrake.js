// videoBrake.js — the video brake on YouTube. Every part is a setting and off
// until switched on (Settings → Video brake). Nothing is fetched: everything it
// needs is already in the page (chapters, the "most replayed" curve, the end
// screen start, the genre). Counts stay in this browser.
//
//   hideRecs   hide recommendations (watch page sidebar, home feed)
//   hideEnd    hide end cards
//   noAutoplay switch autoplay off
//   instead    "Statt des nächsten Videos": the own list, before the end screen
//   skip       a button to skip the intro (chapter 2, else where most people watch again)
//   autoSkip   skip the intro on its own, with a way back
//   outro      stop where the end screen starts
//   check      "Noch dabei?" in longer videos, never for music
//   door       one question when the first video of a session opens
//   quota      videos per day (0 = off). A video counts after 30 s seen with sound;
//              30 min of one video, even in pieces, takes it out again. Music never counts.
(() => {
  if (window.__tgVideoBrake) return; window.__tgVideoBrake = true;
  if (!/(^|\.)youtube\.com$/.test(location.hostname) || location.hostname === "music.youtube.com") return;

  const DAY = 86400000, STORE = "tgVideoDay", SHOW = 3;
  let cfg = {}, vb = {}, LANG = "auto", I18N = null, dayStart = 300;
  const tr = (k, v) => { if (!I18N) return k; return I18N.t(LANG, k, v); };
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
  const on = () => cfg.enabled !== false && vb && Object.keys(vb).length > 0;
  function dayKey(now = Date.now()) { const d = new Date(now - dayStart * 60000); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

  async function loadCfg() {
    const g = await chrome.storage.local.get("tabguardConfig");
    cfg = g.tabguardConfig || {};
    vb = cfg.videoBrake || {};
    LANG = cfg.language || "auto";
    const m = /^(\d{1,2}):(\d{2})$/.exec(String((cfg.lateNight && cfg.lateNight.end) || "05:00")); dayStart = m ? +m[1] * 60 + +m[2] : 300;
    applyCss();
  }
  try { const u = chrome.runtime.getURL("assets/i18n.js"); import(u).then((m) => { I18N = m; }).catch(() => {}); } catch (_) {}
  chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && ch.tabguardConfig) loadCfg(); });

  // ---- what CSS can do ------------------------------------------------------
  let styleNode = null;
  function applyCss() {
    if (!styleNode) { styleNode = document.createElement("style"); styleNode.setAttribute("data-tabguard", "video"); (document.head || document.documentElement).appendChild(styleNode); }
    let css = "";
    if (on() && vb.hideRecs) css += "ytd-watch-flexy #related,ytd-watch-next-secondary-results-renderer,ytd-browse[page-subtype=\"home\"] ytd-rich-grid-renderer,.ytp-autonav-endscreen-upnext-container{display:none!important}";
    if (on() && vb.hideEnd) css += ".ytp-ce-element,.ytp-endscreen-content,.html5-endscreen,.ytp-videowall-still{display:none!important}";
    styleNode.textContent = css;
  }

  // ---- reading the page -----------------------------------------------------
  const player = () => document.querySelector("#movie_player");
  const video = () => document.querySelector("#movie_player video.html5-main-video") || document.querySelector("#movie_player video");
  const videoId = () => new URLSearchParams(location.search).get("v") || "";
  const isWatch = () => location.pathname === "/watch" && !!videoId();
  const isLive = () => { const p = player(), v = video(); return !!(p && p.classList.contains("ytp-live")) || !(v && isFinite(v.duration)); };
  // music: the page says so (genre, "- Topic" channels, "Official Audio"), or the tab is in the background
  function isMusic() {
    const ld = [...document.querySelectorAll('ytd-player-microformat-renderer script[type="application/ld+json"], script[type="application/ld+json"]')].map((s) => s.textContent).join(" ");
    if (/"genre"\s*:\s*"Music"/i.test(ld)) return true;
    const g = document.querySelector('meta[itemprop="genre"]'); if (g && /^music$/i.test(g.content || "")) return true;
    const ch = (document.querySelector("ytd-watch-metadata ytd-channel-name a, #owner ytd-channel-name a") || {}).textContent || "";
    if (/ - Topic\s*$/.test(ch.trim())) return true;
    const title = (document.querySelector("ytd-watch-metadata h1, h1.ytd-watch-metadata") || {}).textContent || document.title;
    return /\b(official (audio|music video)|lyrics?|full album|lofi|lo-fi)\b/i.test(title);
  }
  // chapter starts in seconds, from the player's chapter bar
  function chapters(d) {
    const parts = [...document.querySelectorAll("#movie_player .ytp-chapters-container .ytp-chapter-hover-container")];
    if (parts.length < 2) return [];
    const ws = parts.map((p) => p.getBoundingClientRect().width), sum = ws.reduce((a, b) => a + b, 0) || 1;
    let acc = 0; return ws.map((w) => { const t = acc / sum * d; acc += w; return t; });
  }
  // the "most replayed" curve: points 0..1000 across, 0..100 high (lower = more)
  function heat() {
    const p = document.querySelector("#movie_player .ytp-heat-map-path");
    const d = p && p.getAttribute("d"); if (!d) return [];
    const nums = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], 100 - nums[i + 1]]);
    pts.sort((a, b) => a[0] - b[0]);
    const out = []; for (let k = 0; k < 20; k++) { const x = k * 1000 / 19; const near = pts.reduce((b, q) => Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b, pts[0] || [0, 0]); out.push(near[1]); }
    return pts.length > 4 ? out : [];
  }
  // where to skip: chapter 2; else the first clear rise of the curve; else +30 s
  const skipCache = new Map();
  function skipTarget(v) {
    const key = videoId() + ":" + Math.round(v.duration || 0);
    if (skipCache.has(key)) return skipCache.get(key);
    const r = findSkip(v); if (r && r.why !== tr("vb_whyPlus")) skipCache.set(key, r); return r;
  }
  function findSkip(v) {
    const d = v.duration; if (!isFinite(d) || d < 90 || isMusic()) return null;
    const ch = chapters(d); if (ch.length > 1 && ch[1] < d * 0.3) return { at: ch[1], why: tr("vb_whyChapter") };
    const h = heat();
    if (h.length) { const max = Math.max(...h), lo = Math.min(...h.slice(0, 5)); for (let i = 1; i < 6; i++) if (h[i] >= lo + (max - lo) * 0.6 && h[i - 1] < h[i] && h.slice(0, i).some((x) => x <= lo + 1)) return { at: Math.round(i / 19 * d), why: tr("vb_whyHeat") }; }
    return { at: 30, why: tr("vb_whyPlus") };
  }
  // where the end screen starts: YouTube puts it in the page's player data
  const outroCache = new Map();
  function outroAt(v) {
    const d = v.duration; if (!isFinite(d)) return null;
    const key = videoId() + ":" + Math.round(d); if (outroCache.has(key)) return outroCache.get(key);
    const r = findOutro(d); outroCache.set(key, r); return r;
  }
  function findOutro(d) {
    for (const s of document.querySelectorAll("script")) {
      const t = s.textContent; if (!t || t.length < 1000 || !t.includes("endscreenElementRenderer") || !t.includes(videoId())) continue;
      const m = /"endscreenElementRenderer".{0,4000}?"startMs":"(\d+)"/s.exec(t);
      if (m) { const at = +m[1] / 1000; if (at > d * 0.5 && at < d) return at; }
    }
    return d - 20;
  }

  // ---- today's counts -------------------------------------------------------
  let day = null;
  async function loadDay() {
    const g = (await chrome.storage.local.get(STORE))[STORE];
    day = g && g.day === dayKey() ? g : { day: dayKey(), counted: [], refunded: [], watched: {}, extra: [], swapped: 0 };
    return day;
  }
  const saveDay = () => chrome.storage.local.set({ [STORE]: day });
  const used = () => day ? day.counted.filter((id) => !day.refunded.includes(id)).length : 0;
  const full = () => (+vb.quota || 0) > 0 && used() >= +vb.quota;

  // ---- the overlay inside the player ----------------------------------------
  let host = null, root = null;
  function overlay() {
    const p = player(); if (!p) return null;
    if (host && host.isConnected && host.parentNode === p) return root;
    host = document.createElement("div"); host.setAttribute("data-tabguard", "video-overlay");
    host.style.cssText = "all:initial;position:absolute;inset:0;z-index:70;display:none;";
    p.appendChild(host); globalThis.TGKeys?.hold(host);   // typing here is not meant for the player
    root = host.attachShadow({ mode: "open" });
    return root;
  }
  const CSS = `
    *{box-sizing:border-box} .w{position:absolute;inset:0;display:flex;align-items:safe center;justify-content:center;overflow-y:auto;padding:16px;
      background:rgba(8,10,15,.9);backdrop-filter:blur(6px);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f1f4fa}
    .b{width:min(480px,100%);text-align:center} h2{font-size:21px;margin:0 0 6px;line-height:1.25} p{margin:2px 0 12px;color:#a4adc0;font-size:15px}
    .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
    button{font:inherit;font-weight:700;border-radius:12px;padding:10px 16px;min-height:44px;cursor:pointer;border:1px solid #2a3042;background:#12151f;color:#f1f4fa}
    button:hover{border-color:#6f9dff} button.gold{background:#f5c66e;border-color:#f5c66e;color:#231a07} button.ghost{background:transparent;color:#a4adc0}
    button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid #6f9dff;outline-offset:2px}
    input{width:100%;font:inherit;font-size:16px;color:#f1f4fa;background:#0d1017;border:1px solid #2a3042;border-radius:10px;padding:9px 12px;text-align:center;margin-top:8px}
    ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px;text-align:left}
    li{padding:9px 12px;border:1px solid #2a3042;border-radius:12px;background:#12151fd9;font-size:15px}
    li a{color:#f1f4fa;text-decoration:none} li a:hover{text-decoration:underline} li a::after{content:" ↗";color:#8b93a7}
    .lbl{font-size:14px;color:#8b93a7;margin:0 0 4px} .small{font-size:13px;color:#8b93a7;margin-top:10px}
    .foot{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:8px}
    .foot button{background:none;border:0;color:#8b93a7;text-decoration:underline;font-weight:400;font-size:14px;min-height:36px;padding:0 4px}
    .foot button[disabled]{text-decoration:none;cursor:default}
    .foot form{display:flex;gap:6px;width:100%} .foot input{margin:0;text-align:left}
    .x{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;background:transparent;color:#8b93a7;font-size:16px;padding:0}
    .x:hover{color:#fff;background:#ffffff14}`;
  function show(build) {
    const r = overlay(); if (!r) return null;
    r.replaceChildren();
    const st = document.createElement("style"); st.textContent = CSS;
    const w = document.createElement("div"); w.className = "w"; const b = document.createElement("div"); b.className = "b"; w.append(b);
    r.append(st, w); host.style.display = "block";
    build(b, w);
    return b;
  }
  function hide() { if (host) { host.style.display = "none"; if (root) root.replaceChildren(); } overlayKind = ""; }
  const E = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = E("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };
  let overlayKind = "";

  // "Statt des nächsten Videos": three entries at a time, the same three for two
  // days; "Andere Vorschläge" swaps them once a day, and the new three stay.
  const items = () => (Array.isArray(vb.items) ? vb.items : DEFAULT_ITEMS).map((x) => x && (x.label ? x : x.key ? { ...x, label: tr(x.key) } : null)).filter(Boolean);
  const DEFAULT_ITEMS = [{ key: "vb_defRead" }, { label: "Project Gutenberg", url: "https://www.gutenberg.org/" }, { label: "ARTE Mediathek", url: "https://www.arte.tv/de/" }, { key: "vb_defOutside" }];
  function pickStart() { const n = items().length; if (n <= SHOW) return 0; const base = Math.floor(day.day / 2) * SHOW + (day.swapped || 0) * SHOW; return base % n; }
  function insteadList(box) {
    const list = items(), ul = E("ul");
    const shown = list.length <= SHOW ? list : Array.from({ length: SHOW }, (_, k) => list[(pickStart() + k) % list.length]);
    for (const o of shown) {
      const li = E("li");
      let url = null; try { const u = new URL(o.url || ""); if (u.protocol === "https:" || u.protocol === "http:") url = u.href; } catch (_) {}
      if (url) { const a = E("a", "", o.label); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; li.append(a); } else li.textContent = o.label;
      ul.append(li);
    }
    if (!list.length) ul.append(E("li", "", tr("vb_listEmpty")));
    box.append(ul);
    const foot = E("div", "foot");
    if (list.length > SHOW) {
      const sw = btn("", day.swappedDay === day.day ? tr("vb_swapDone") : tr("vb_swap"), async () => { day.swapped = (day.swapped || 0) + 1; day.swappedDay = day.day; await saveDay(); redraw(); });
      sw.disabled = day.swappedDay === day.day; foot.append(sw);
    }
    foot.append(btn("", tr("vb_add"), () => {
      foot.replaceChildren();
      const f = E("form"), inp = E("input"); inp.type = "text"; inp.placeholder = tr("vb_addPh"); inp.setAttribute("aria-label", tr("vb_add"));
      f.append(inp, Object.assign(E("button", "", tr("vb_addOk")), { type: "submit" }));
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const [label, url] = inp.value.split(/\s*(?:⇒|=>)\s*/).map((x) => (x || "").trim());
        if (label) {
          const g = await chrome.storage.local.get("tabguardConfig"), c = g.tabguardConfig || {};
          c.videoBrake = { ...(c.videoBrake || {}), items: [...((c.videoBrake || {}).items || DEFAULT_ITEMS), url ? { label, url: /^https?:/i.test(url) ? url : "https://" + url } : { label }] };
          await chrome.storage.local.set({ tabguardConfig: c });
        }
        redraw();
      });
      foot.append(f); inp.focus();
    }));
    box.append(foot);
  }
  let redraw = () => {};

  function showInstead(titleKey, after) {
    overlayKind = "instead";
    redraw = () => show((b, w) => {
      w.prepend(btn("x", "✕", () => { hide(); if (after) after(); }));
      w.querySelector(".x").setAttribute("aria-label", tr("vb_close"));
      b.append(E("h2", "", tr(titleKey)));
      insteadList(b);
    });
    redraw();
  }
  function showDoor(v) {
    overlayKind = "door"; v.pause();
    const qs = ["vb_q1", "vb_q2", "vb_q3"];
    show((b) => {
      b.append(E("h2", "", tr(qs[Math.floor(Math.random() * qs.length)])));
      const f = E("form"), inp = E("input"); inp.type = "text"; inp.placeholder = tr("vb_doorPh"); inp.setAttribute("aria-label", tr("vb_doorAria")); inp.autocomplete = "off"; f.append(inp); b.append(f);
      const go = () => { sessionStorage.setItem("tgVbDoor", "1"); hide(); v.play().catch(() => {}); };
      f.addEventListener("submit", (e) => { e.preventDefault(); go(); });
      const row = E("div", "row"); row.append(btn("gold", tr("vb_doorGo"), go), btn("ghost", tr("vb_doorNo"), () => { sessionStorage.setItem("tgVbDoor", "1"); showInstead("vb_insteadOne"); })); b.append(row);
      if (+vb.quota) b.append(E("p", "small", tr("vb_count", { k: Math.min(used(), +vb.quota), n: +vb.quota })));
      setTimeout(() => inp.focus(), 0);
    });
  }
  function showWall(v) {
    overlayKind = "wall"; v.pause();
    redraw = () => show((b) => {
      b.append(E("h2", "", tr("vb_wallTitle", { k: used(), n: +vb.quota })), E("p", "", tr("vb_wallSub", { t: String(Math.floor(dayStart / 60)) })));
      b.append(E("p", "lbl", tr("vb_insteadNext")));
      insteadList(b);
      const row = E("div", "row"), x = btn("", tr("vb_extra"), () => {
        let n = 60; x.disabled = true; x.textContent = tr("vb_extraIn", { s: n });
        const t = setInterval(async () => { n--; x.textContent = tr("vb_extraIn", { s: n }); if (n <= 0) { clearInterval(t); day.extra.push(videoId()); await saveDay(); hide(); v.play().catch(() => {}); } }, 1000);
      });
      row.append(x); b.append(row);
    });
    redraw();
  }
  function showCheck(v, d) {
    overlayKind = "check"; v.pause();
    show((b) => {
      b.append(E("h2", "", tr("vb_checkTitle")), E("p", "", tr("vb_checkLeft", { m: Math.max(1, Math.round((d - v.currentTime) / 60)) })));
      const row = E("div", "row"); row.append(btn("gold", tr("vb_checkGo"), () => { hide(); v.play().catch(() => {}); }), btn("", tr("vb_checkStop"), () => hide())); b.append(row);
    });
  }
  // the skip button and the "skipped" note live in the overlay host's corner
  let skipEl = null;
  function skipButton(text, sub, fn) {
    const p = player(); if (!p) return;
    if (!skipEl || !skipEl.isConnected) {
      skipEl = document.createElement("button"); skipEl.type = "button"; skipEl.setAttribute("data-tabguard", "video-skip");
      skipEl.style.cssText = "all:initial;position:absolute;right:14px;bottom:70px;z-index:69;background:rgba(15,15,20,.9);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:8px 14px;font:700 14px/1.3 system-ui,sans-serif;cursor:pointer;text-align:left;min-height:44px;";
      p.appendChild(skipEl);
    }
    skipEl.replaceChildren(document.createTextNode(text));
    if (sub) { const s = document.createElement("span"); s.style.cssText = "display:block;font-weight:400;font-size:12px;color:#c8c8d0"; s.textContent = sub; skipEl.append(s); }
    skipEl.onclick = fn; skipEl.style.display = "block";
  }
  const hideSkip = () => { if (skipEl) skipEl.style.display = "none"; };

  // ---- the loop -------------------------------------------------------------
  let cur = { id: "", lastT: 0, checked: new Set(), endShown: false, skipped: false, autoTried: false, autoplayOff: false };
  async function tick() {
    if (!on() || !isWatch()) { hideSkip(); return; }
    const v = video(); if (!v) return;
    if (!day || day.day !== dayKey()) await loadDay();
    const id = videoId();
    if (cur.id !== id) {
      cur = { id, lastT: v.currentTime, checked: new Set(), endShown: false, skipped: false, autoTried: false, autoplayOff: cur.autoplayOff };
      hide(); hideSkip();
      if (vb.door && !sessionStorage.getItem("tgVbDoor")) { showDoor(v); return; }
    }
    if (overlayKind) return;
    const d = v.duration, live = isLive(), music = isMusic();
    // autoplay off: the player's own switch
    if (vb.noAutoplay && !cur.autoplayOff) { const t = document.querySelector('.ytp-autonav-toggle-button[aria-checked="true"]'); if (t) { t.click(); cur.autoplayOff = true; } else if (document.querySelector('.ytp-autonav-toggle-button[aria-checked="false"]')) cur.autoplayOff = true; }
    // quota: a new video that would count stays paused when today is full
    const counts = !music && !document.hidden;
    if (+vb.quota && counts && !day.counted.includes(id) && !day.extra.includes(id) && full() && !v.paused) { showWall(v); return; }
    // watched time: only while playing, visible and with sound
    if (!v.paused && !document.hidden && !v.muted && v.volume > 0 && !music) {
      const dt = Math.min(2, Math.max(0, v.currentTime - cur.lastT));
      day.watched[id] = (day.watched[id] || 0) + dt;
      if (+vb.quota && day.watched[id] >= 30 && !day.counted.includes(id)) { day.counted.push(id); await saveDay(); }
      if (day.watched[id] >= 1800 && day.counted.includes(id) && !day.refunded.includes(id)) { day.refunded.push(id); await saveDay(); }
      if (Math.random() < 0.1) saveDay();
    }
    cur.lastT = v.currentTime;
    if (live || !isFinite(d)) { hideSkip(); return; }
    // intro: skip on its own once, or offer the button in the first part
    const sk = (vb.skip || vb.autoSkip) ? skipTarget(v) : null;
    if (vb.autoSkip && sk && !cur.autoTried && v.currentTime < 3 && !v.paused && sk.why !== tr("vb_whyPlus")) {
      cur.autoTried = true; v.currentTime = sk.at;
      skipButton(tr("vb_skipped", { t: fmt(sk.at) }), tr("vb_fromStart"), () => { v.currentTime = 0; hideSkip(); });
      setTimeout(hideSkip, 6000); return;
    }
    if (vb.skip && sk && !v.paused && v.currentTime < Math.min(sk.at, d * 0.15) && !cur.skipped) skipButton(tr("vb_skipTo", { t: fmt(sk.at) }), sk.why, () => { v.currentTime = sk.at; cur.skipped = true; hideSkip(); });
    else if (!cur.autoTried || v.currentTime > 10) hideSkip();
    // "Noch dabei?": from 8 min at the half, from 30 min every 15 min
    if (vb.check && !music && d >= 480 && !v.paused) {
      const marks = d >= 1800 ? Array.from({ length: Math.floor(d / 900) }, (_, k) => (k + 1) * 900).filter((x) => x < d - 60) : [Math.round(d / 2)];
      const mk = marks.find((x) => v.currentTime >= x && v.currentTime < x + 5 && !cur.checked.has(x));
      if (mk != null) { cur.checked.add(mk); showCheck(v, d); return; }
    }
    // before the end screen: stop there (outro) or in the last 15 s, and show the list
    if (vb.instead && items().length && !cur.endShown && !v.paused) {
      const endAt = vb.outro ? outroAt(v) : d - 15;
      if (endAt && v.currentTime >= endAt && v.currentTime < d - 0.5) { cur.endShown = true; v.pause(); showInstead("vb_insteadNext"); return; }
    } else if (vb.outro && !cur.endShown && !v.paused) {
      const endAt = outroAt(v); if (endAt && v.currentTime >= endAt && v.currentTime < d - 0.5) { cur.endShown = true; v.pause(); }
    }
  }

  loadCfg().then(loadDay).then(() => { setInterval(() => { tick().catch(() => {}); }, 500); });
  // YouTube navigates without reloading the page
  document.addEventListener("yt-navigate-finish", () => { hide(); hideSkip(); });
})();

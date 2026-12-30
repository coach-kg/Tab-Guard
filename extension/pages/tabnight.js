import { t, apply, resolve } from "../assets/i18n.js";
import { isAllowlisted, hostFromUrl, isSystemUrl } from "../src/allowlist.js";
import { DEFAULT_CONFIG } from "../src/config.js";

// Tab bedtime ("Tab-Feierabend") and, from the popup, "Tabs aufräumen".
// Lists the open tabs; you lift a few onto the shelf (for tomorrow, or to keep
// open) and close the rest. Tap or drag a tab to keep it, swipe it aside to
// close just this one. Closed tabs are remembered (only here, in this
// browser) until the next tab bedtime, at most 7 days, so one press brings
// them back. Private (incognito) tabs are left alone unless the setting asks for
// them; then what was closed is remembered in memory only, never on disk, and
// comes back in a private window only.
// Page content never goes in as HTML: titles and hosts are set as text.
// No network: site icons come from the browser itself (data: URLs in Firefox,
// Chrome's own icon store through _favicon); otherwise a letter tile.

const CLOSED_KEY = "tabNightClosed";
const DONE_KEY = "tabNightDone";
const VIEW_KEY = "tabNightView";
const DAY = 86400000;
const KEEP_CLOSED = 7 * DAY;
// ?mode=day: opened from the popup to tidy up, any time of day, with no limit
const DAYMODE = new URLSearchParams(location.search).get("mode") === "day";
let LANG = "auto", cfg = {}, tn = {}, me = null, tabs = [], tray = [], filter = "all", keepTrusted = false, done = null, glyphNow = "cup", view = "list", hint = "";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const tr = (k, v) => t(LANG, k, v);
const norm = (u) => { try { const x = new URL(u); x.hash = ""; return x.href.replace(/\/$/, ""); } catch (_) { return u; } };

// Lucide icons (ISC licence), only the few this page uses, built as SVG nodes
const ICON = {
  up: ["m5 12 7-7 7 7", "M12 19V5"],
  down: ["M12 5v14", "m19 12-7 7-7-7"],
  x: ["M18 6 6 18", "m6 6 12 12"],
  list: ["M4 6h16", "M4 12h16", "M4 18h16"],
  cols: ["M4 6h6", "M4 12h6", "M4 18h6", "M14 6h6", "M14 12h6", "M14 18h6"],
  boxes: ["M5 3h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z", "M5 14h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z"],
};
const SVG = "http://www.w3.org/2000/svg";
function svg(tag, attrs, ...kids) { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; }
function icon(name) {
  const w = el("span", "ic"); w.setAttribute("aria-hidden", "true");
  w.append(svg("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" }, ...ICON[name].map((d) => svg("path", { d }))));
  return w;
}

// The site's icon. Dark ones get a light plate, or they would vanish here.
const iconCache = new Map();
const OWN_ICONS = (chrome.runtime.getManifest().permissions || []).includes("favicon");
const iconUrl = (u) => chrome.runtime.getURL("/_favicon/") + "?pageUrl=" + encodeURIComponent(u) + "&size=32";
const dataUrl = async (u) => { const b = await (await fetch(u)).blob(); return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }); };
let blankIcon = null;
async function loadIcon(tb) {
  let src = /^data:image\//.test(tb.favIconUrl || "") ? tb.favIconUrl : null;
  if (!src && OWN_ICONS) {
    blankIcon ??= dataUrl(iconUrl("https://no-such-page.invalid/")).catch(() => "");
    src = await dataUrl(iconUrl(tb.url));
    if (src === await blankIcon) return null;
  }
  if (!src) return null;
  const img = new Image(); img.src = src; await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = 16;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, 16, 16);
  const px = x.getImageData(0, 0, 16, 16).data; let light = 0, solid = 0;
  for (let i = 0; i < px.length; i += 4) { const a = px[i + 3] / 255; solid += a; light += a * (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11); }
  return { src, dark: !solid || light / solid < 70 };
}
function fav(tb) {
  const host = (hostFromUrl(tb.url) || "").replace(/^www\./, "");
  const f = el("span", "fav"); f.setAttribute("aria-hidden", "true");
  const letter = () => { let h = 0; for (const c of host) h = (h * 31 + c.charCodeAt(0)) % 360; f.classList.add("letter"); f.style.setProperty("--c", `hsl(${h} 32% 42%)`); f.textContent = host.charAt(0); };
  const show = (g) => { if (!g) return letter(); const img = el("img"); img.src = g.src; img.alt = ""; img.draggable = false; f.classList.toggle("dark", g.dark); f.append(img); };
  const key = tb.url + (tb.favIconUrl ? " +" : ""), got = iconCache.get(key);
  if (got !== undefined) show(got);
  else loadIcon(tb).catch(() => null).then((g) => { iconCache.set(key, g); show(g); });
  return f;
}

// Pinned, tray and trusted tabs are never closed, whichever button is pressed.
const trustLists = () => [...(cfg.allowlist || DEFAULT_CONFIG.allowlist || []), ...(cfg.academicSearch || DEFAULT_CONFIG.academicSearch || []), ...(cfg.streamingHosts || DEFAULT_CONFIG.streamingHosts || [])];
const trusted = (tb) => keepTrusted && isAllowlisted(hostFromUrl(tb.url), trustLists());
const inTray = (tb) => tray.includes(tb.id);
const keeps = (tb) => tb.pinned || inTray(tb) || trusted(tb);
function duplicates() {
  // of each page one tab stays: the pinned, tray or trusted copy, else the most recently used
  const seen = new Set(), out = [];
  [...tabs].sort((a, b) => (keeps(b) - keeps(a)) || ((b.lastAccessed || 0) - (a.lastAccessed || 0))).forEach((tb) => {
    const k = (tb.incognito ? "p " : "") + norm(tb.url); if (seen.has(k)) out.push(tb); else seen.add(k);
  });
  return out.filter((tb) => !keeps(tb));
}
const dormant = () => tabs.filter((tb) => !keeps(tb) && tb.lastAccessed && Date.now() - tb.lastAccessed > (+tn.dormantDays || 3) * DAY);
const maxKeep = () => DAYMODE ? Infinity : Math.max(0, Math.min(10, Number.isFinite(+tn.maxKeep) ? +tn.maxKeep : 3));

// Tab Guard's day starts when late-night mode ends (05:00 by default)
function dayKey(now = new Date()) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String((cfg.lateNight && cfg.lateNight.end) || "05:00"));
  const start = m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : 300;
  const d = new Date(now.getTime() - start * 60000);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
// Moon or tea: the moon comes more often the fuller it is tonight
// (about 1 in 5 at new moon, 9 in 10 at full moon), the same all evening.
function glyph() {
  const phase = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / (29.530588853 * DAY)) % 1 + 1) % 1;
  const lit = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  let h = 2166136261; for (const c of String(dayKey())) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000 < 0.2 + 0.7 * lit ? "moon" : "cup";
}
function glyphEl() {
  const g = el("div", "glyph"); g.setAttribute("aria-hidden", "true");
  if (glyphNow === "moon") {
    // tonight's real moon: its lit part between the edge and the terminator
    const p = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / (29.530588853 * DAY)) % 1 + 1) % 1, k = Math.cos(2 * Math.PI * p), r = 24;
    // the sea areas where they really lie, the shadow with a soft edge
    const flip = p > .5 ? "scale(-1 1)" : "", grown = 1 - Math.abs(2 * p - 1);
    const seas = (fill, opacity) => svg("g", { fill, opacity, filter: "url(#msoft2)" }, ...[[-7, -9, 7, 5.8], [3.8, -8.6, 4.6, 4.2], [8.4, -2, 5.8, 4.6], [16.4, -6.6, 2.5, 2], [-14.4, -1.5, 4.8, 8.6], [-9, 2, 4.5, 4], [-5, 9.2, 5, 3.6], [-12.4, 9.4, 2.7, 2.4], [13.2, 3.4, 2.8, 4.2], [9, 6.6, 2.2, 2]].map(([cx, cy, rx, ry]) => svg("ellipse", { cx, cy, rx, ry })));
    const stop = (offset, c, o = 1) => svg("stop", { offset, "stop-color": c, "stop-opacity": o });
    g.append(svg("svg", { viewBox: "-32 -32 64 64" },
      svg("defs", {},
        svg("radialGradient", { id: "mglow" }, stop(.5, "#f3e6c0", .07 + .17 * grown), stop(.72, "#f3e6c0", .02 + .05 * grown), stop(1, "#f3e6c0", 0)),
        svg("radialGradient", { id: "mface", cx: .4, cy: .36, r: .7 }, stop(0, "#fbf5e6"), stop(.7, "#ece0c5"), stop(1, "#cbbd9d")),
        svg("filter", { id: "msoft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, svg("feGaussianBlur", { stdDeviation: .9 })),
        svg("filter", { id: "msoft2" }, svg("feGaussianBlur", { stdDeviation: .45 })),
        svg("mask", { id: "mlit" }, svg("path", { fill: "#fff", filter: "url(#msoft)", transform: flip, d: `M0 ${-r - 3}A${r + 3} ${r + 3} 0 0 1 0 ${r + 3}L0 ${r}A${Math.abs(k) * r} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}Z` })),
        svg("clipPath", { id: "mdisc" }, svg("circle", { r }))),
      svg("circle", { r: 46, fill: "url(#mglow)" }),
      svg("g", { "clip-path": "url(#mdisc)" },
        svg("circle", { r, fill: "#292b3a" }), seas("#212331", 1),
        svg("g", { mask: "url(#mlit)" }, svg("circle", { r, fill: "url(#mface)" }), seas("#a89a80", .42),
          svg("circle", { cx: -2.5, cy: 17, r: 1.5, fill: "#fffaf0" }), svg("circle", { cx: -13, cy: -3.5, r: 1.1, fill: "#fffaf0" })))));
  } else {
    // a tea bowl on a wooden saucer, all seen from the same height
    const oval = (cy, rx, ry, fill, cx = 32) => svg("ellipse", { cx, cy, rx, ry, fill });
    const steam = svg("g", { class: "steam", fill: "none", stroke: "#efe9dc", "stroke-width": "2", "stroke-linecap": "round" }, svg("path", { d: "M27 17c-3-4 3-6 0-11" }), svg("path", { d: "M37 17c-3-4 3-6 0-11" }));
    g.append(svg("svg", { viewBox: "0 0 64 64" }, steam,
      oval(52.2, 26, 7.6, "#6d4f3a"), oval(50.2, 26, 7.6, "#a57e5e"), oval(50.4, 19, 5.3, "#8f6a4c"), oval(51.4, 13, 3.6, "#74553d", 34),
      svg("path", { d: "M12.5 26C12.5 38 18 46.5 23.5 49.5A8.5 2.5 0 0 0 40.5 49.5C46 46.5 51.5 38 51.5 26Z", fill: "#ece4d5" }),
      svg("path", { d: "M51.5 26C51.5 38 46 46.5 40.5 49.5A8.5 2.5 0 0 1 34 51.93C40 47 43.5 39 43.5 30Z", fill: "#d2c7b4" }),
      oval(26, 19.5, 5.7, "#f8f3e9"), oval(26.3, 17.6, 4.7, "#c9bda7"), oval(27.2, 16.2, 3.8, "#93ab62")));
  }
  return g;
}
// What was closed: normal tabs on this computer, private ones only in memory.
const mem = chrome.storage.session;
async function closedList() {
  const ok = (g) => g && Array.isArray(g.items) && g.items.length && Date.now() - (g.at || 0) < KEEP_CLOSED ? g : null;
  const a = ok((await chrome.storage.local.get(CLOSED_KEY))[CLOSED_KEY]), b = ok((await mem.get(CLOSED_KEY))[CLOSED_KEY]);
  return a || b ? { items: [...(a?.items || []), ...(b?.items || []).map((x) => ({ ...x, incognito: true }))] } : null;
}

async function load() {
  cfg = (await chrome.storage.local.get("tabguardConfig")).tabguardConfig || {};
  LANG = cfg.language || "auto";
  tn = { ...DEFAULT_CONFIG.tabNight, ...(cfg.tabNight || {}) };
  apply(document, LANG);
  document.documentElement.lang = resolve(LANG);
  document.title = tr(DAYMODE ? "tn_dayTitle" : "tn_title");
  document.body.classList.toggle("day", DAYMODE);
  glyphNow = DAYMODE ? "cup" : glyph();
  view = (await chrome.storage.local.get(VIEW_KEY))[VIEW_KEY] || "list";
  if (!DAYMODE) { const st = $("stars"); st.replaceChildren(); for (let i = 0; i < 26; i++) { const x = el("i"); const rnd = (n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }; if (i % 4) { x.style.left = (i % 2 ? 100 - rnd(1) * 17 : rnd(1) * 17) + "%"; x.style.top = rnd(2) * 62 + "%"; } else { x.style.left = 18 + rnd(1) * 64 + "%"; x.style.top = 1 + rnd(2) * 5 + "%"; } x.style.scale = .6 + rnd(3) * .7; x.style.animationDelay = (i % 7) * .4 + "s"; st.append(x); } }
  keepTrusted = !!tn.keepTrusted;
  me = await chrome.tabs.getCurrent();
  if (location.hash === "#done") {
    const g = (await mem.get(DONE_KEY))[DONE_KEY] || (await chrome.storage.local.get(DONE_KEY))[DONE_KEY];
    if (g && Array.isArray(g.kept)) done = g;
  }
  await refreshTabs();
  render(); renderFoot();
}
async function refreshTabs() {
  // a tab that is just being opened has its address in pendingUrl
  tabs = (await chrome.tabs.query({})).map((tb) => (tb.url && tb.url !== "about:blank" ? tb : { ...tb, url: tb.pendingUrl || "" })).filter((tb) => me && tb.id !== me.id && (!tb.incognito || tn.showPrivate) && !isSystemUrl(tb.url || "") && /^https?:/.test(tb.url || ""));
  const ids = new Set(tabs.map((tb) => tb.id)); tray = tray.filter((id) => ids.has(id));
}

// Draws the page again and lets every tab glide from where it was.
let dragging = false, waiting = false;
function render() {
  if (dragging) { waiting = true; return; }
  const was = new Map([...document.querySelectorAll("[data-id]")].map((n) => [n.dataset.id, n.getBoundingClientRect()]));
  const rows = [...document.querySelectorAll(".list [data-id]")], at = rows.indexOf(document.activeElement?.closest?.("[data-id]"));
  const m = $("main"); m.replaceChildren(); m.className = ""; $("acts").replaceChildren();
  document.body.classList.toggle("night", !!done && !isMorning() && !DAYMODE);
  document.body.classList.toggle("dawn", !!done && isMorning());
  if (done) return renderDone(m);
  renderPick(m);
  if (at >= 0) { const now = document.querySelectorAll(".list [data-id] .row"); now[Math.min(at, now.length - 1)]?.focus({ preventScroll: true }); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const n of document.querySelectorAll("[data-id]")) {
    const a = was.get(n.dataset.id), b = n.getBoundingClientRect();
    if (!a || b.top > innerHeight && a.top > innerHeight) continue;
    const x = a.left - b.left, y = a.top - b.top;
    if (Math.abs(x) + Math.abs(y) > 1) n.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
}

const room = () => tray.length < maxKeep();
function keep(tb) {
  if (trusted(tb)) return render();
  if (!room()) {
    const n = maxKeep(); hint = n === 1 ? tr("tn_full1") : tr("tn_fullN", { n }); render();
    document.querySelector(".shelf")?.classList.add("nudge");
    clearTimeout(keep.t); keep.t = setTimeout(() => { hint = ""; render(); }, 3500);
    return;
  }
  tray.push(tb.id); render();
}
function putBack(tb) { hint = ""; tray = tray.filter((id) => id !== tb.id); render(); }
async function closeOne(tb, node, dir) {
  if (node) { node.style.transition = "transform .25s ease-in, opacity .25s"; node.style.transform = `translateX(${dir * 70}%)`; node.style.opacity = "0"; }
  await close([tb]); render(); renderFoot();
}

// A tab can be dragged onto the shelf (or off it) and swept aside to close it.
// By touch, up and down scrolls the list; sideways sweeps.
function handle(node, tb, kept) {
  node.addEventListener("pointerdown", (e) => {
    if (e.button || !e.isPrimary || e.target.closest(".x")) return;
    const x0 = e.clientX, y0 = e.clientY; let on = false, dx = 0, dy = 0, over = false;
    const shelf = document.querySelector(".shelf"), far = () => Math.abs(dx) > Math.min(150, node.offsetWidth * .4) && Math.abs(dx) > 1.4 * Math.abs(dy);
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      dx = ev.clientX - x0; dy = ev.clientY - y0;
      if (!on) {
        if (Math.hypot(dx, dy) < 8) return;
        on = dragging = true; node.setPointerCapture(e.pointerId);
        node.classList.add("lift"); document.body.classList.add("dragging");
      }
      const s = shelf?.getBoundingClientRect();
      over = !!s && ev.clientY > s.top - 6 && ev.clientY < s.bottom + 6 && ev.clientX > s.left - 20 && ev.clientX < s.right + 20;
      shelf?.classList.toggle("over", over && !kept && room());
      node.classList.toggle("away", !over && (kept || far()));
      node.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-3, Math.min(3, dx / 60))}deg)`;
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      for (const [k, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]]) removeEventListener(k, f);
      if (!on) return;
      // the click that follows a drag is not a tap
      const stop = (c) => { c.stopPropagation(); c.preventDefault(); }; addEventListener("click", stop, true); setTimeout(() => removeEventListener("click", stop, true), 0);
      dragging = false; document.body.classList.remove("dragging"); shelf?.classList.remove("over");
      const ok = ev.type === "pointerup";
      if (ok && kept && (!over || far())) return putBack(tb);
      if (ok && !kept && over) return keep(tb);
      if (ok && !kept && far()) return void closeOne(tb, node, Math.sign(dx));
      if (waiting) refreshTabs().then(render); else render();
      waiting = false;
    };
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
  });
  // two fingers sideways on a trackpad: decided once the movement has come to rest
  let sum = 0, t = 0;
  node.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) < 1.5 * Math.abs(e.deltaY) || dragging && !t) return;
    e.preventDefault(); dragging = true; sum -= e.deltaX;
    const w = node.offsetWidth, x = Math.max(-w * .6, Math.min(w * .6, sum)), far = Math.abs(x) > Math.min(150, w * .4);
    node.style.transform = `translateX(${x}px)`; node.classList.toggle("away", far);
    clearTimeout(t); t = setTimeout(() => { t = 0; sum = 0; dragging = false; if (!far) render(); else if (kept) putBack(tb); else closeOne(tb, node, Math.sign(x)); }, 160);
  }, { passive: false });
}

function rowEl(tb, dup) {
  const li = el("li", "item"); li.dataset.id = tb.id;
  const r = el("button", "row"), host = (hostFromUrl(tb.url) || "").replace(/^www\./, ""), name = tb.title || host; r.type = "button"; r.title = name + "\n" + host;
  r.append(fav(tb), el("span", "ttl", name));
  if (dup) r.append(el("span", "tag", tr("tn_tagDup")));
  if (tb.incognito) r.append(el("span", "tag", tr("tn_tagPrivate")));
  if (trusted(tb)) r.append(el("span", "tag", tr("tn_tagTrusted")));
  r.append(el("span", "host", host));
  const can = maxKeep() > 0 && !trusted(tb);
  if (can) { const i = icon("up"); if (!room()) i.style.visibility = "hidden"; r.append(i); }
  r.disabled = !can;
  r.addEventListener("click", () => keep(tb));
  li.append(r);
  if (!trusted(tb)) {
    const x = el("button", "x"); x.type = "button"; x.title = tr("tn_x"); x.setAttribute("aria-label", tr("tn_x") + ": " + name); x.append(icon("x"));
    x.addEventListener("click", () => closeOne(tb, li, 1)); li.append(x);
    handle(li, tb, false);
  }
  return li;
}

// What belongs together: each tab group, and the loose tabs of each window.
function boxes(list) {
  const wins = [...new Set([me.windowId, ...tabs.map((x) => x.windowId)])], out = new Map();
  for (const tb of list) {
    const g = tb.groupId > -1 ? tb.groupId : 0, k = tb.windowId + "/" + g, w = wins.indexOf(tb.windowId);
    if (!out.has(k)) out.set(k, { w, name: (tb.incognito ? tr("tn_winPrivate") : w === 0 ? tr("tn_winHere") : tr("tn_win", { n: w + 1 })) + (g ? ", " + tr("tn_grp") : ""), list: [] });
    out.get(k).list.push(tb);
  }
  return [...out.values()].sort((a, b) => a.w - b.w);
}

function renderPick(m) {
  const max = maxKeep(), dd = duplicates(), oo = dormant(), open = tabs.filter((tb) => !tb.pinned);
  const hero = el("div", "hero"), ht = el("div");
  ht.append(el("h1", "", tr(DAYMODE ? "tn_dayTitle" : "tn_title")), el("p", "lead", tr(!open.length ? "tn_none" : DAYMODE ? "tn_dayLead" : max === 0 ? "tn_lead0" : "tn_lead")));
  hero.append(glyphEl(), ht); m.append(hero);
  if (!open.length) return;

  if (max > 0) {
    const shelf = el("div", "shelf"); shelf.setAttribute("aria-live", "polite");
    for (const id of tray) {
      const tb = tabs.find((x) => x.id === id); if (!tb) continue;
      const w = el("div", "item"); w.dataset.id = id;
      const c = el("button", "card"); c.type = "button"; c.title = tb.title || ""; c.setAttribute("aria-label", tr("tn_putBack", { t: tb.title || "" }));
      c.append(fav(tb), el("span", "ttl", tb.title || hostFromUrl(tb.url)), icon("down"));
      c.addEventListener("click", () => putBack(tb));
      w.append(c); handle(w, tb, true); shelf.append(w);
    }
    if (hint || !tray.length) shelf.append(el("p", "say", hint || (DAYMODE ? tr("tn_dropDay") : max === 1 ? tr("tn_drop1") : tr("tn_dropN", { n: max }))));
    m.append(shelf);
  }

  // filters and views appear only when there is something to choose
  const F = [["all", tr("tn_fAll"), 0], ["dup", tr("tn_fDup"), dd.length], ["old", tr("tn_fOld"), oo.length]].filter((f) => f[0] === "all" || f[2]);
  if (!F.some((f) => f[0] === filter)) filter = "all";
  const some = filter === "dup" ? dd : filter === "old" ? oo : null;
  const list = open.filter((x) => !inTray(x) && (!some || some.includes(x)));
  const units = boxes(open), V = [["list", "list"], ...(open.length > 5 ? [["cols", "cols"]] : []), ...(units.length > 1 ? [["boxes", "boxes"]] : [])];
  const v = V.some((x) => x[0] === view) ? view : "list";
  if (F.length > 1 || V.length > 1) {
    const bar = el("div", "tools");
    for (const [k, label, n] of F) {
      if (F.length === 1) { bar.append(el("span", "", label)); continue; }
      const b = el("button", "f", label + (n ? " " + n : "")); b.type = "button"; b.setAttribute("aria-pressed", String(filter === k));
      if (k === "dup") b.title = tr("tn_dupHint");
      b.addEventListener("click", () => { filter = k; render(); }); bar.append(b);
    }
    if (V.length > 1) {
      const g = el("div", "views" + (V.length === 2 && V[1][0] === "cols" ? " two" : "")); g.setAttribute("role", "group");
      for (const [k] of V) {
        const b = el("button", "v" + (k === "cols" ? " two" : "")); b.type = "button"; b.setAttribute("aria-pressed", String(v === k));
        b.title = tr("tn_v_" + k); b.setAttribute("aria-label", b.title); b.append(icon(k));
        b.addEventListener("click", () => { view = k; chrome.storage.local.set({ [VIEW_KEY]: k }); render(); }); g.append(b);
      }
      bar.append(g);
    }
    m.append(bar);
  }

  const wrap = el("div", "list"), rows = (l, cls) => { const ul = el("ul", cls); for (const tb of l) ul.append(rowEl(tb, dd.includes(tb))); return ul; };
  m.classList.toggle("wide", v !== "list");
  if (v === "boxes") for (const u of boxes(list)) { const b = el("section", "box"); b.setAttribute("aria-label", u.name); b.append(el("span", "name", u.name), rows(u.list)); wrap.append(b); }
  else wrap.append(rows(list, v === "cols" ? "cols" : ""));
  m.append(wrap);

  const acts = $("acts"), rest = some || tabs.filter((tb) => !keeps(tb)), n = rest.length, one = n === 1 ? "1" : "N";
  if (tabs.some((tb) => !tb.pinned && isAllowlisted(hostFromUrl(tb.url), trustLists()))) {
    const opt = el("label", "opt"), oc = el("input"); oc.type = "checkbox"; oc.checked = keepTrusted;
    oc.addEventListener("change", () => { keepTrusted = oc.checked; if (keepTrusted) tray = tray.filter((id) => !trusted(tabs.find((x) => x.id === id) || {})); render(); });
    opt.append(oc, el("span", "", tr("tn_keepTrusted"))); acts.append(opt);
  }
  if (n) {
    const go = el("button", "main", some ? tr((filter === "dup" ? "tn_closeDup" : "tn_closeOld") + one, { n }) : n === open.length ? tr("tn_closeAll") : tr("tn_close" + one, { n })); go.type = "button";
    go.addEventListener("click", async () => {
      go.disabled = true;
      if (some) { await close(some); filter = "all"; render(); renderFoot(); return; }
      const kept = tabs.filter(inTray).map(({ id, url, title, favIconUrl, incognito }) => ({ id, url, title, incognito, favIconUrl: /^data:/.test(favIconUrl || "") && favIconUrl.length < 20000 ? favIconUrl : "" }));
      await close(rest);
      done = { at: Date.now(), kept }; await saveDone();
      render(); renderFoot();
    });
    acts.append(go);
  }
  const later = el("button", "link", tr(DAYMODE ? "tn_dayLater" : "tn_later")); later.type = "button";
  later.addEventListener("click", () => window.close()); acts.append(later);
}

// The night is over: 4 o'clock has passed since the page was used.
function isMorning() {
  if (!done || !done.at) return false;
  const d = new Date(done.at); d.setHours(4, 0, 0, 0);
  if (d.getTime() <= done.at) d.setDate(d.getDate() + 1);
  return Date.now() >= Math.max(d.getTime(), done.at + 3 * 3600 * 1000);
}
// Remembered with the page, so that it comes back the same after a reload or
// a restart of the browser ("#done" in its address says so).
function saveDone() {
  try { history.replaceState(null, "", location.pathname + location.search + "#done"); } catch (_) {}
  return Promise.all([mem.set({ [DONE_KEY]: done }), chrome.storage.local.set({ [DONE_KEY]: { ...done, kept: done.kept.filter((x) => !x.incognito) } })]);
}
// Goes to a kept tab, or opens it again when it is no longer there.
async function goTo(tb, active) {
  const all = (await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] }).catch(() => [])).filter((x) => x.incognito === !!tb.incognito);
  const there = all.find((x) => x.id === tb.id && x.url === tb.url) || all.find((x) => x.url === tb.url) || all.find((x) => x.id === tb.id && hostFromUrl(x.url) === hostFromUrl(tb.url));
  try {
    if (!there) return void await openAgain([tb], active);
    if (active) { await chrome.tabs.update(there.id, { active: true }); await chrome.windows.update(there.windowId, { focused: true }); }
  } catch (_) {}
}
// Opens closed tabs again. A private one only ever in a private window.
async function openAgain(items, active) {
  const good = items.filter((x) => { try { return /^https?:$/.test(new URL(x.url).protocol); } catch (_) { return false; } });
  for (const it of good.filter((x) => !x.incognito)) await chrome.tabs.create({ url: it.url, active }).catch(() => {});
  const secret = good.filter((x) => x.incognito).map((x) => x.url); if (!secret.length) return;
  const win = (await chrome.windows.getAll()).find((w) => w.incognito && w.type === "normal");
  if (win) for (const url of secret) await chrome.tabs.create({ url, active, windowId: win.id }).catch(() => {});
  else await chrome.windows.create({ url: secret, incognito: true, focused: active }).catch(() => {});
  if (!active) await chrome.windows.update(me.windowId, { focused: true }).catch(() => {});
}

let shownMorning = null;
function renderDone(m) {
  const am = shownMorning = isMorning(), k = done.kept.length;
  const d = el("div", "done"); d.append(glyphEl());
  const h = el("h1", "", tr(am ? "tn_welcome" : DAYMODE ? "tn_dayDone" : "tn_doneTitle")); h.tabIndex = -1; d.append(h);
  if (am) { if (k) d.append(el("p", "lead", tr("tn_doneTap"))); }
  else if (k) d.append(el("p", "lead", tr(k === 1 ? "tn_tabs1" : "tn_tabsN", { k })));
  else if (!DAYMODE) d.append(el("p", "lead", tr("tn_emptyMorning")));
  if (k) {
    const box = el("div", "kept");
    for (const tb of done.kept) {
      const sl = el("button", "card" + (tb.seen ? " seen" : "")); sl.type = "button"; sl.title = tb.title || "";
      sl.append(fav(tb), el("span", "ttl", tb.title || hostFromUrl(tb.url)));
      // the page stays until every tab was visited, so the others stay in reach
      sl.addEventListener("click", async () => {
        tb.seen = true; sl.classList.add("seen"); await saveDone(); await goTo(tb, true);
        if (done.kept.every((x) => x.seen)) finish();
      });
      box.append(sl);
    }
    d.append(box);
    if (k > 1) {
      const all = el("button", am ? "main" : "link", tr("tn_openAll")); all.type = "button";
      all.addEventListener("click", async () => {
        for (const tb of done.kept.slice(1)) await goTo(tb, false);
        await goTo(done.kept[0], true); finish();
      });
      d.append(all);
    }
  }
  m.append(d);
  setTimeout(() => h.focus(), 0);
}
const forget = (k) => Promise.all([mem.remove(k), chrome.storage.local.remove(k)]);
async function finish() { await forget(DONE_KEY); window.close(); }
// the page often stays there overnight
function checkMorning() { if (done && shownMorning !== null && isMorning() !== shownMorning) { render(); renderFoot(); } }
document.addEventListener("visibilitychange", checkMorning);
setInterval(checkMorning, 60000);

async function close(list) {
  if (!list.length) return;
  const ids = new Set(list.map((tb) => tb.id));
  if (list.length > 1) document.querySelectorAll(".list [data-id]").forEach((n) => { if (ids.has(+n.dataset.id)) n.animate([{}, { opacity: 0, transform: "translateY(8px)" }], { duration: 260, fill: "forwards" }); });
  // a new evening starts a new list; within one evening, closing adds to it
  for (const [store, some] of [[chrome.storage.local, list.filter((tb) => !tb.incognito)], [mem, list.filter((tb) => tb.incognito)]]) {
    if (!some.length) continue;
    const got = (await store.get(CLOSED_KEY))[CLOSED_KEY];
    const fresh = got && got.day === dayKey() && Date.now() - (got.at || 0) < KEEP_CLOSED ? got.items : [];
    const items = [...fresh, ...some.map((tb) => ({ url: tb.url, title: tb.title || "" }))].slice(-300);
    await store.set({ [CLOSED_KEY]: { day: dayKey(), at: Date.now(), items } });
  }
  await new Promise((r) => setTimeout(r, 280));
  try { await chrome.tabs.remove([...ids]); } catch (_) {}
  tabs = tabs.filter((tb) => !ids.has(tb.id));
  tray = tray.filter((id) => !ids.has(id));
}

// the very bottom of the window: what was closed, and the way back
async function renderFoot() {
  const got = await closedList(), n = got ? got.items.length : 0, f = $("foot");
  f.hidden = !n;
  if (!n) return;
  f.replaceChildren(); f.title = tr("tn_undoHint");
  const cheers = tr("tn_cheers").split("|");
  const am = done && isMorning();
  const cheer = done && n >= 3 ? cheers[n % cheers.length] + " " : "";
  if (!am) f.append(document.createTextNode(cheer + tr(n === 1 ? "tn_foot1" : "tn_footN", { n }) + " "));
  const b = el("button", "", tr(am ? "tn_undoAm" : "tn_undo")); b.type = "button";
  b.addEventListener("click", async () => {
    b.disabled = true;
    const g = await closedList();
    await Promise.all([forget(CLOSED_KEY), forget(DONE_KEY)]);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
    // what you kept stays kept, and what comes back stands in the list again
    if (done) { tray = done.kept.map((x) => x.id); done = null; }
    await openAgain((g && g.items) || [], false);
    await refreshTabs(); render(); renderFoot();
  });
  f.append(b);
}

// Tabs opened, closed or still loading while the page is up: the list follows.
let soon = 0;
const look = (list) => JSON.stringify(list.map((x) => [x.id, x.url, x.title, !!x.favIconUrl, x.pinned, x.windowId, x.groupId]));
function follow() {
  clearTimeout(soon);
  soon = setTimeout(async () => { if (done) return; const was = look(tabs); await refreshTabs(); if (look(tabs) !== was) render(); }, 250);
}
chrome.tabs.onCreated.addListener(follow); chrome.tabs.onRemoved.addListener(follow);
chrome.tabs.onUpdated.addListener((id, c) => { if (c.url || c.title || c.favIconUrl || c.status === "complete" || "pinned" in c) follow(); });

load();

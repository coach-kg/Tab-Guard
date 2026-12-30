import { t, apply, resolve } from "../assets/i18n.js";
import { isAllowlisted, hostFromUrl, isSystemUrl } from "../src/allowlist.js";
import { DEFAULT_CONFIG } from "../src/config.js";

// Tab bedtime ("Tab-Feierabend") and, from the popup, "Tabs aufräumen".
// Lists the open tabs; you put a few into the tray (for tomorrow, or to keep
// open) and close the rest. Closed tabs are remembered (only here, in this
// browser) until the next tab bedtime, at most 7 days, so one press brings
// them back. Private (incognito) tabs are never listed, closed or remembered.
// Page content never goes in as HTML: titles and hosts are set as text.
// No network: favicons are shown only when the browser hands them over as
// data: URLs (Firefox); otherwise a coloured letter tile.

const CLOSED_KEY = "tabNightClosed";
const DONE_KEY = "tabNightDone";
const DAY = 86400000;
const KEEP_CLOSED = 7 * DAY;
// ?mode=day: opened from the popup to tidy up, any time of day, with no limit
const DAYMODE = new URLSearchParams(location.search).get("mode") === "day";
let LANG = "auto", cfg = {}, tn = {}, me = null, tabs = [], tray = [], filter = "all", keepTrusted = false, done = null, glyphNow = "🍵";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const tr = (k, v) => t(LANG, k, v);
const norm = (u) => { try { const x = new URL(u); x.hash = ""; return x.href.replace(/\/$/, ""); } catch (_) { return u; } };

// Lucide icons (ISC licence), only the few this page uses, built as SVG nodes
const ICON = {
  moon: ["M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"],
  plus: ["M5 12h14", "M12 5v14"],
  x: ["M18 6 6 18", "m6 6 12 12"],
  arrow: ["M7 7h10v10", "M7 17 17 7"],
};
const SVG = "http://www.w3.org/2000/svg";
function icon(name) {
  const s = document.createElementNS(SVG, "svg");
  for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) s.setAttribute(k, v);
  for (const d of ICON[name]) { const p = document.createElementNS(SVG, "path"); p.setAttribute("d", d); s.append(p); }
  return s;
}
function fav(tb) {
  const host = (hostFromUrl(tb.url) || "").replace(/^www\./, "");
  const f = el("span", "fav"); f.setAttribute("aria-hidden", "true");
  if (/^data:image\//.test(tb.favIconUrl || "")) { const img = el("img"); img.src = tb.favIconUrl; img.alt = ""; f.style.background = "#1b2130"; f.append(img); return f; }
  let h = 0; for (const c of host) h = (h * 31 + c.charCodeAt(0)) % 360;
  f.style.background = `hsl(${h} 45% 38%)`; f.textContent = host.charAt(0) || "·";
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
    const k = norm(tb.url); if (seen.has(k)) out.push(tb); else seen.add(k);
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
  return ((h >>> 0) % 1000) / 1000 < 0.2 + 0.7 * lit ? "🌙" : "🍵";
}
function glyphEl() {
  const g = el("div", "glyph", glyphNow); g.setAttribute("aria-hidden", "true");
  if (glyphNow === "🍵") { const s = el("span", "steam"); s.append(el("i"), el("i"), el("i")); g.append(s); }
  return g;
}
async function closedList() {
  const got = (await chrome.storage.local.get(CLOSED_KEY))[CLOSED_KEY];
  return got && Array.isArray(got.items) && Date.now() - (got.at || 0) < KEEP_CLOSED ? got : null;
}

async function load() {
  cfg = (await chrome.storage.local.get("tabguardConfig")).tabguardConfig || {};
  LANG = cfg.language || "auto";
  tn = { ...DEFAULT_CONFIG.tabNight, ...(cfg.tabNight || {}) };
  apply(document, LANG);
  document.documentElement.lang = resolve(LANG);
  document.title = tr(DAYMODE ? "tn_dayTitle" : "tn_title");
  document.body.classList.toggle("day", DAYMODE);
  glyphNow = DAYMODE ? "🍵" : glyph();
  if (glyphNow === "🌙") { const st = $("stars"); st.replaceChildren(); for (let i = 0; i < 30; i++) { const x = el("i"); x.style.left = (i * 37 % 100) + "%"; x.style.top = (i * 53 % 70) + "%"; x.style.animationDelay = (i % 7) * .4 + "s"; st.append(x); } }
  keepTrusted = !!tn.keepTrusted;
  me = await chrome.tabs.getCurrent();
  if (location.hash === "#done") {
    const g = (await chrome.storage.local.get(DONE_KEY))[DONE_KEY];
    if (g && Array.isArray(g.kept)) done = g;
  }
  await refreshTabs();
  render(); renderFoot();
}
async function refreshTabs() {
  tabs = (await chrome.tabs.query({})).filter((tb) => me && tb.id !== me.id && !tb.incognito && !isSystemUrl(tb.url || "") && /^https?:/.test(tb.url || ""));
  const ids = new Set(tabs.map((tb) => tb.id)); tray = tray.filter((id) => ids.has(id));
}

function render() {
  const m = $("main"); m.replaceChildren();
  if (done) return renderDone(m);
  const max = maxKeep();
  const hero = el("div", "hero"), ht = el("div");
  ht.append(el("h1", "", tr(DAYMODE ? "tn_dayTitle" : "tn_title")), el("p", "lead", tr(DAYMODE ? "tn_dayLead" : max === 0 ? "tn_lead0" : "tn_lead")));
  hero.append(glyphEl(), ht); m.append(hero);

  const dd = duplicates(), oo = dormant();
  const visible = tabs.filter((tb) => !tb.pinned);
  const F = [["all", tr("tn_fAll"), visible.length], ["dup", tr("tn_fDup"), dd.length], ["old", tr("tn_fOld"), oo.length]];
  if (filter !== "all" && !F.find((f) => f[0] === filter)[2]) filter = "all";
  const fl = el("div", "filters"); fl.setAttribute("role", "group");
  for (const [k, label, n] of F) {
    if (k !== "all" && !n) continue;
    const b = el("button", "fchip"); b.type = "button"; b.setAttribute("aria-pressed", String(filter === k));
    b.append(document.createTextNode(label), el("b", "", String(n)));
    b.addEventListener("click", () => { filter = k; render(); });
    fl.append(b);
  }
  m.append(fl);

  if (max > 0) {
    m.append(el("p", "traycap", DAYMODE ? tr("tn_trayDay", { k: tray.length }) : tr("tn_trayEve", { k: tray.length, n: max })));
    // evening: every place shows; day: the filled ones plus one free
    const slots = DAYMODE ? tray.length + 1 : max;
    const box = el("div", "tray"); box.style.setProperty("--n", Math.min(slots, 3));
    for (let i = 0; i < slots; i++) {
      const tb = tabs.find((x) => x.id === tray[i]);
      const sl = el("div", "slot" + (tb ? " full" : ""));
      if (tb) {
        const x = el("button", "x"); x.type = "button"; x.setAttribute("aria-label", tr("tn_putBack", { t: tb.title || "" })); x.append(icon("x"));
        x.addEventListener("click", () => { tray = tray.filter((id) => id !== tb.id); render(); });
        sl.append(fav(tb), el("span", "t", tb.title || hostFromUrl(tb.url)), x);
      } else {
        const ic = el("span", "ic"); ic.append(icon(DAYMODE ? "plus" : "moon"));
        sl.append(ic, el("span", "t", tr(i === tray.length ? "tn_slotTap" : "tn_slotFree")));
      }
      box.append(sl);
    }
    m.append(box);
  }

  const opt = el("label", "opt"), oc = el("input"); oc.type = "checkbox"; oc.checked = keepTrusted;
  oc.addEventListener("change", () => { keepTrusted = oc.checked; render(); });
  opt.append(oc, el("span", "", tr("tn_keepTrusted"))); m.append(opt);

  const dI = new Set(dd.map((x) => x.id)), oI = new Set(oo.map((x) => x.id));
  const ul = el("ul");
  for (const tb of visible.filter((x) => !inTray(x) && (filter === "all" || (filter === "dup" ? dI.has(x.id) : oI.has(x.id))))) {
    const li = el("li"); li.dataset.id = tb.id;
    const r = el("button", "row" + (trusted(tb) ? " kept" : "")); r.type = "button";
    const host = hostFromUrl(tb.url) || "";
    const txt = el("span", "txt"); txt.append(el("span", "ttl", tb.title || host), el("span", "host", host));
    const tags = el("span", "tags");
    if (dI.has(tb.id)) tags.append(el("span", "tag", tr("tn_tagDup")));
    if (oI.has(tb.id)) tags.append(el("span", "tag", tr("tn_tagOld")));
    if (trusted(tb)) tags.append(el("span", "tag", tr("tn_tagTrusted")));
    r.append(fav(tb), txt, tags);
    const full = tray.length >= max;
    if (max > 0 && !trusted(tb) && !full) r.append(el("span", "add", tr(DAYMODE ? "tn_addDay" : "tn_addEve")));
    r.disabled = max === 0 || full || trusted(tb);
    r.addEventListener("click", () => { tray.push(tb.id); render(); });
    li.append(r); ul.append(li);
  }
  m.append(ul);

  const rest = tabs.filter((tb) => !keeps(tb));
  const acts = el("div", "acts");
  const main = el("button", "main", tr(tray.length || keepTrusted ? "tn_closeOthers" : "tn_closeAll", { n: rest.length })); main.type = "button"; main.disabled = !rest.length;
  main.addEventListener("click", async () => {
    const kept = tabs.filter(inTray).map(({ id, url, title, favIconUrl }) => ({ id, url, title, favIconUrl: /^data:/.test(favIconUrl || "") && favIconUrl.length < 20000 ? favIconUrl : "" }));
    await close(rest);
    done = { at: Date.now(), kept }; await saveDone();
    render(); renderFoot();
  });
  acts.append(main);
  const two = el("div", "two");
  if (dd.length) { const b = el("button", "", tr("tn_closeDup", { n: dd.length })); b.type = "button"; b.title = tr("tn_dupHint"); b.addEventListener("click", async () => { await close(duplicates()); render(); renderFoot(); }); two.append(b); }
  if (oo.length) { const b = el("button", "", tr("tn_closeOld", { n: oo.length })); b.type = "button"; b.addEventListener("click", async () => { await close(dormant()); render(); renderFoot(); }); two.append(b); }
  if (two.children.length) acts.append(two);
  const later = el("button", "later", tr(DAYMODE ? "tn_dayLater" : "tn_later")); later.type = "button";
  later.addEventListener("click", () => window.close());
  acts.append(later);
  m.append(acts);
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
  return chrome.storage.local.set({ [DONE_KEY]: done });
}
// Goes to a kept tab, or opens it again when it is no longer there.
async function goTo(tb, active) {
  const all = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] }).catch(() => []);
  const there = all.find((x) => x.id === tb.id && x.url === tb.url) || all.find((x) => x.url === tb.url) || all.find((x) => x.id === tb.id && hostFromUrl(x.url) === hostFromUrl(tb.url));
  try {
    if (!there) { if (/^https?:/i.test(tb.url)) await chrome.tabs.create({ url: tb.url, active }); return; }
    if (active) { await chrome.tabs.update(there.id, { active: true }); await chrome.windows.update(there.windowId, { focused: true }); }
  } catch (_) {}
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
    const box = el("div", "tray"); box.style.setProperty("--n", Math.min(3, k));
    for (const tb of done.kept) {
      const sl = el("button", "slot full" + (tb.seen ? " seen" : "")); sl.type = "button"; sl.title = tb.title || "";
      const a = el("span", "arr"); a.append(icon("arrow"));
      sl.append(fav(tb), el("span", "t", tb.title || hostFromUrl(tb.url)), a);
      // the page stays until every tab was visited, so the others stay in reach
      sl.addEventListener("click", async () => {
        tb.seen = true; sl.classList.add("seen"); await saveDone(); await goTo(tb, true);
        if (done.kept.every((x) => x.seen)) finish();
      });
      box.append(sl);
    }
    d.append(box);
    if (k > 1) {
      const all = el("button", "openall", tr("tn_openAll")); all.type = "button";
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
async function finish() { await chrome.storage.local.remove(DONE_KEY); window.close(); }
// the page often stays there overnight
function checkMorning() { if (done && shownMorning !== null && isMorning() !== shownMorning) { render(); renderFoot(); } }
document.addEventListener("visibilitychange", checkMorning);
setInterval(checkMorning, 60000);

async function close(list) {
  if (!list.length) return;
  const ids = new Set(list.map((tb) => tb.id));
  document.querySelectorAll("ul li").forEach((li) => { if (ids.has(+li.dataset.id)) li.classList.add("bye"); });
  const got = (await chrome.storage.local.get(CLOSED_KEY))[CLOSED_KEY];
  // a new evening starts a new list; within one evening, closing adds to it
  const fresh = got && got.day === dayKey() && Date.now() - (got.at || 0) < KEEP_CLOSED ? got.items : [];
  const items = [...fresh, ...list.filter((tb) => !tb.incognito).map((tb) => ({ url: tb.url, title: tb.title || "" }))].slice(-300);
  await chrome.storage.local.set({ [CLOSED_KEY]: { day: dayKey(), at: Date.now(), items } });
  await new Promise((r) => setTimeout(r, 280));
  try { await chrome.tabs.remove([...ids]); } catch (_) {}
  tabs = tabs.filter((tb) => !ids.has(tb.id));
  tray = tray.filter((id) => !ids.has(id));
}

// the very bottom of the window: what was closed, and the way back
async function renderFoot() {
  const got = await closedList(), n = got ? got.items.length : 0, f = $("foot");
  f.hidden = !n; document.body.classList.toggle("hasfoot", !!n);
  if (!n) return;
  f.replaceChildren(); f.title = tr("tn_undoHint");
  const cheers = tr("tn_cheers").split("|");
  const am = done && isMorning();
  const cheer = done && n >= 3 ? cheers[n % cheers.length] + " " : "";
  if (!am) f.append(document.createTextNode(cheer + tr(n === 1 ? "tn_foot1" : "tn_footN", { n }) + " "));
  const b = el("button", "", tr(am ? "tn_undoAm" : "tn_undo")); b.type = "button";
  b.addEventListener("click", async () => {
    const g = await closedList();
    for (const it of (g && g.items) || []) {
      try { const u = new URL(it.url); if (u.protocol === "https:" || u.protocol === "http:") await chrome.tabs.create({ url: u.href, active: false }); } catch (_) {}
    }
    await chrome.storage.local.remove(CLOSED_KEY);
    await chrome.storage.local.remove(DONE_KEY); try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
    done = null; tray = []; await refreshTabs(); render(); renderFoot();
  });
  f.append(b);
}

// a tab opened elsewhere while the page is up: show it too
chrome.tabs.onCreated.addListener(() => setTimeout(async () => { if (!done) { await refreshTabs(); render(); } }, 300));
chrome.tabs.onRemoved.addListener(() => setTimeout(async () => { if (!done) { await refreshTabs(); render(); } }, 300));

load();

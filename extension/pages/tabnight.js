import { t, apply, resolve } from "../assets/i18n.js";
import { isAllowlisted, hostFromUrl, isSystemUrl } from "../src/allowlist.js";
import { DEFAULT_CONFIG } from "../src/config.js";

// Tab bedtime. Lists the open tabs, lets you keep up to N for tomorrow and
// closes the rest. Closed tabs are remembered (only here, in this browser)
// until the next evening, so one press brings them back.
// Page content never goes in as HTML: titles and hosts are set as text.

const CLOSED_KEY = "tabNightClosed";
const DAY = 86400000;
const KEEP_CLOSED = 7 * DAY;
let LANG = "auto", cfg = {}, tn = {}, me = null, tabs = [], picked = new Set();
// ?mode=day: opened from the popup to tidy up, any time of day, with no limit
const DAYMODE = new URLSearchParams(location.search).get("mode") === "day";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const norm = (u) => { try { const x = new URL(u); x.hash = ""; return x.href.replace(/\/$/, ""); } catch (_) { return u; } };

function duplicates() {
  // a pinned, picked or trusted copy stays, else the most recently used one
  const seen = new Map(), out = [];
  [...tabs].sort((a, b) => (keepable(b) - keepable(a)) || ((b.lastAccessed || 0) - (a.lastAccessed || 0))).forEach((tb) => {
    const k = norm(tb.url);
    if (seen.has(k)) out.push(tb); else seen.set(k, tb);
  });
  return out;
}
// Pinned, picked and trusted tabs are never closed, whichever button is pressed.
const trustLists = () => [...(cfg.allowlist || []), ...(cfg.academicSearch || DEFAULT_CONFIG.academicSearch || []), ...(cfg.streamingHosts || DEFAULT_CONFIG.streamingHosts || [])];
const trusted = (tb) => $("trusted").checked && isAllowlisted(hostFromUrl(tb.url), trustLists());
const keepable = (tb) => tb.pinned || picked.has(tb.id) || trusted(tb);
const dormant = () => tabs.filter((tb) => !keepable(tb) && tb.lastAccessed && Date.now() - tb.lastAccessed > (+tn.dormantDays || 3) * DAY);
const closableDups = () => duplicates().filter((tb) => !keepable(tb));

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
  $("glyph").textContent = DAYMODE ? "🍵" : glyph();
  if (DAYMODE) {
    document.querySelector("#pick h1").textContent = t(LANG, "tn_dayTitle");
    $("later").textContent = t(LANG, "tn_dayLater");
    document.querySelector("#done h1").textContent = t(LANG, "tn_dayDone");
  }
  $("trusted").checked = !!tn.keepTrusted;
  me = await chrome.tabs.getCurrent();
  tabs = (await chrome.tabs.query({})).filter((tb) => me && tb.id !== me.id && !tb.incognito && !isSystemUrl(tb.url || "") && /^https?:/.test(tb.url || ""));
  render();
  renderUndo();
}

function render() {
  const max = DAYMODE ? Infinity : Math.max(0, Math.min(10, Number.isFinite(+tn.maxKeep) ? +tn.maxKeep : 3));
  const dups = closableDups(), old = dormant();
  document.querySelector(".lead").textContent = DAYMODE ? t(LANG, "tn_dayLead") : t(LANG, max === 0 ? "tn_lead0" : "tn_lead", { n: max });
  $("facts").textContent = t(LANG, "tn_facts", { n: tabs.length, d: dups.length, o: old.length, days: +tn.dormantDays || 3 });
  $("count").textContent = DAYMODE ? (picked.size ? t(LANG, "tn_dayCount", { k: picked.size }) : "") : max ? t(LANG, "tn_count", { k: picked.size, n: max }) : "";
  const ul = $("list"); ul.replaceChildren();
  const dupIds = new Set(dups.map((x) => x.id)), oldIds = new Set(old.map((x) => x.id));
  for (const tb of tabs) {
    const li = el("li"); const lab = el("label");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = picked.has(tb.id);
    const full = picked.size >= max && !picked.has(tb.id);
    cb.disabled = max === 0 || full || tb.pinned;
    if (picked.has(tb.id)) li.className = "on"; else if (full && max) li.className = "off";
    cb.addEventListener("change", () => { cb.checked ? picked.add(tb.id) : picked.delete(tb.id); render(); });
    const host = hostFromUrl(tb.url) || "";
    const txt = el("span", "txt"); txt.append(el("span", "ttl", tb.title || host), el("span", "host", host));
    const tags = el("span", "tags");
    if (tb.pinned) tags.append(el("span", "tag", t(LANG, "tn_tagPinned")));
    if (dupIds.has(tb.id)) tags.append(el("span", "tag", t(LANG, "tn_tagDup")));
    if (oldIds.has(tb.id)) tags.append(el("span", "tag", t(LANG, "tn_tagOld")));
    if (trusted(tb)) tags.append(el("span", "tag", t(LANG, "tn_tagTrusted")));
    lab.append(cb, el("span", "badge", host.replace(/^www\./, "").charAt(0) || "·"), txt, tags);
    li.append(lab); ul.append(li);
  }
  const rest = tabs.filter((tb) => !keepable(tb));
  $("closeRest").textContent = t(LANG, "tn_closeRest", { n: rest.length });
  $("closeRest").disabled = rest.length === 0;
  $("closeDup").textContent = t(LANG, "tn_closeDup", { n: dups.length });
  $("closeDup").disabled = dups.length === 0;
  $("closeOld").textContent = t(LANG, "tn_closeOld", { n: old.length });
  $("closeOld").disabled = old.length === 0;
}

async function close(list) {
  if (!list.length) return;
  const got = (await chrome.storage.local.get(CLOSED_KEY))[CLOSED_KEY];
  // a new evening starts a new list; within one evening, closing adds to it
  const fresh = got && got.day === dayKey() && Date.now() - (got.at || 0) < KEEP_CLOSED ? got.items : [];
  const items = [...fresh, ...list.filter((tb) => !tb.incognito).map((tb) => ({ url: tb.url, title: tb.title || "" }))].slice(-300);
  await chrome.storage.local.set({ [CLOSED_KEY]: { day: dayKey(), at: Date.now(), items } });
  try { await chrome.tabs.remove(list.map((tb) => tb.id)); } catch (_) {}
  const ids = new Set(list.map((tb) => tb.id));
  tabs = tabs.filter((tb) => !ids.has(tb.id));
  picked = new Set([...picked].filter((id) => !ids.has(id)));
}

async function renderUndo() {
  const got = await closedList();
  const n = got ? got.items.length : 0;
  $("undo").hidden = n === 0;
  if (n) $("undoText").textContent = t(LANG, "tn_closedN", { n });
}

$("closeDup").addEventListener("click", async () => { await close(closableDups()); render(); renderUndo(); });
$("closeOld").addEventListener("click", async () => { await close(dormant()); render(); renderUndo(); });
$("closeRest").addEventListener("click", async () => {
  const kept = tabs.filter(keepable);
  await close(tabs.filter((tb) => !keepable(tb)));
  $("pick").hidden = true; $("done").hidden = false;
  const h = $("done").querySelector("h1"); h.tabIndex = -1; h.focus();
  $("doneLead").textContent = DAYMODE ? t(LANG, kept.length ? "tn_dayKept" : "tn_dayNone", { n: kept.length }) : t(LANG, kept.length ? "tn_doneKept" : "tn_doneNone", { n: kept.length });
  const ul = $("kept"); ul.replaceChildren();
  kept.forEach((tb) => { const li = el("li"); const lab = el("label"); const txt = el("span", "txt");
    txt.append(el("span", "ttl", tb.title || ""), el("span", "host", hostFromUrl(tb.url) || "")); lab.append(txt); li.append(lab); ul.append(li); });
  renderUndo();
});
$("trusted").addEventListener("change", render);
$("later").addEventListener("click", () => window.close());
$("undoBtn").addEventListener("click", async () => {
  const got = await closedList();
  for (const it of (got && got.items) || []) {
    try { const u = new URL(it.url); if (u.protocol === "https:" || u.protocol === "http:") await chrome.tabs.create({ url: u.href, active: false }); } catch (_) {}
  }
  await chrome.storage.local.remove(CLOSED_KEY);
  location.reload();
});
chrome.tabs.onCreated.addListener(() => setTimeout(async () => { if (!$("pick").hidden) { await load(); } }, 300));

load();

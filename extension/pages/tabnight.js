import { t, apply } from "../assets/i18n.js";
import { isAllowlisted, hostFromUrl, isSystemUrl } from "../src/allowlist.js";

// Tab bedtime. Lists the open tabs, lets you keep up to N for tomorrow and
// closes the rest. Closed tabs are remembered (only here, in this browser)
// until the next evening, so one press brings them back.
// Page content never goes in as HTML: titles and hosts are set as text.

const CLOSED_KEY = "tabNightClosed";
const DAY = 86400000;
let LANG = "auto", cfg = {}, tn = {}, me = null, tabs = [], picked = new Set();

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const norm = (u) => { try { const x = new URL(u); x.hash = ""; return x.href.replace(/\/$/, ""); } catch (_) { return u; } };

function duplicates() {
  // the most recently used copy stays, the others go
  const seen = new Map(), out = [];
  [...tabs].sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0)).forEach((tb) => {
    const k = norm(tb.url);
    if (seen.has(k)) out.push(tb); else seen.set(k, tb);
  });
  return out;
}
const dormant = () => tabs.filter((tb) => tb.lastAccessed && Date.now() - tb.lastAccessed > (+tn.dormantDays || 3) * DAY);
const trusted = (tb) => $("trusted").checked && isAllowlisted(hostFromUrl(tb.url), cfg.allowlist || []);
const keepable = (tb) => tb.pinned || picked.has(tb.id) || trusted(tb);

async function load() {
  cfg = (await chrome.storage.local.get("tabguardConfig")).tabguardConfig || {};
  LANG = cfg.language || "auto";
  tn = { enabled: false, time: "22:00", maxKeep: 3, keepTrusted: false, dormantDays: 3, ...(cfg.tabNight || {}) };
  apply(document, LANG);
  $("glyph").textContent = new Date().getHours() >= 21 || new Date().getHours() < 5 ? "🌙" : "🍵";
  $("trusted").checked = !!tn.keepTrusted;
  me = await chrome.tabs.getCurrent();
  tabs = (await chrome.tabs.query({})).filter((tb) => me && tb.id !== me.id && !isSystemUrl(tb.url || "") && /^https?:/.test(tb.url || ""));
  render();
  renderUndo();
}

function render() {
  const max = Math.max(0, +tn.maxKeep || 0);
  const dups = duplicates(), old = dormant();
  document.querySelector(".lead").textContent = t(LANG, max === 0 ? "tn_lead0" : "tn_lead", { n: max });
  $("facts").textContent = t(LANG, "tn_facts", { n: tabs.length, d: dups.length, o: old.length, days: +tn.dormantDays || 3 });
  $("count").textContent = max ? t(LANG, "tn_count", { k: picked.size, n: max }) : "";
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
  const fresh = got && Date.now() - got.at < 20 * 3600000 ? got.items : [];
  const items = [...fresh, ...list.map((tb) => ({ url: tb.url, title: tb.title || "" }))].slice(-300);
  await chrome.storage.local.set({ [CLOSED_KEY]: { at: Date.now(), items } });
  try { await chrome.tabs.remove(list.map((tb) => tb.id)); } catch (_) {}
  const ids = new Set(list.map((tb) => tb.id));
  tabs = tabs.filter((tb) => !ids.has(tb.id));
  picked = new Set([...picked].filter((id) => !ids.has(id)));
}

async function renderUndo() {
  const got = (await chrome.storage.local.get(CLOSED_KEY))[CLOSED_KEY];
  const n = got && Date.now() - got.at < 20 * 3600000 ? got.items.length : 0;
  $("undo").hidden = n === 0;
  if (n) $("undoText").textContent = t(LANG, "tn_closedN", { n });
}

$("closeDup").addEventListener("click", async () => { await close(duplicates()); render(); renderUndo(); });
$("closeOld").addEventListener("click", async () => { await close(dormant()); render(); renderUndo(); });
$("closeRest").addEventListener("click", async () => {
  const kept = tabs.filter(keepable);
  await close(tabs.filter((tb) => !keepable(tb)));
  $("pick").hidden = true; $("done").hidden = false;
  $("doneLead").textContent = t(LANG, kept.length ? "tn_doneKept" : "tn_doneNone", { n: kept.length });
  const ul = $("kept"); ul.replaceChildren();
  kept.forEach((tb) => { const li = el("li"); const lab = el("label"); const txt = el("span", "txt");
    txt.append(el("span", "ttl", tb.title || ""), el("span", "host", hostFromUrl(tb.url) || "")); lab.append(txt); li.append(lab); ul.append(li); });
  renderUndo();
});
$("trusted").addEventListener("change", render);
$("later").addEventListener("click", () => window.close());
$("undoBtn").addEventListener("click", async () => {
  const got = (await chrome.storage.local.get(CLOSED_KEY))[CLOSED_KEY];
  for (const it of (got && got.items) || []) {
    try { const u = new URL(it.url); if (u.protocol === "https:" || u.protocol === "http:") await chrome.tabs.create({ url: u.href, active: false }); } catch (_) {}
  }
  await chrome.storage.local.remove(CLOSED_KEY);
  location.reload();
});
chrome.tabs.onCreated.addListener(() => setTimeout(async () => { if (!$("pick").hidden) { await load(); } }, 300));

load();

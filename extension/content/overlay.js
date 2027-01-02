// overlay.js — the intervention screen, injected in a shadow root so page CSS
// can't touch it. Two modes:
//   "intention" — the OneSec-style breathe-then-set-intention pause
//   "pause"     — the circuit-breaker full-screen stop (too many tabs)
// Friction, not a hard wall: to bypass you must let the breath finish, and the
// dismiss button only unlocks after disableFrictionSeconds.

import { t, typo } from "../assets/i18n.js";
import { breath, pick, BREATH_CSS } from "../src/breath.js";

// Builds DOM from the extension's own markup templates (no page content goes in
// unescaped). DOMParser never runs scripts; the nodes are moved into place.
function setHTML(el, html) {
  const doc = new DOMParser().parseFromString("<!doctype html><body>" + html, "text/html");
  el.replaceChildren(...doc.body.childNodes);
}

let host = null;

export function removeIntervention() {
  if (host) { host.remove(); host = null; }
}

export function showIntervention(opts, onResult) {
  removeIntervention();
  const L = opts.lang;
  const tr = (k, v) => t(L, k, v);
  const breathSeconds = Math.max(3, Number(opts.breathSeconds) || 8);
  const friction = Math.max(0, Number(opts.disableFrictionSeconds) || 0);

  host = document.createElement("div");
  host.id = "tabguard-overlay-host";
  host.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;";
  (document.documentElement).appendChild(host);
  const root = host.attachShadow({ mode: "open" });
  // typing here is not meant for the site (src/keys.js)
  let enter = () => {};
  globalThis.TGKeys?.hold(host, { modal: true, onKey: (e, field) => {
    if (e.key === "Enter" && !e.isComposing && field?.id === "intent") { e.preventDefault(); enter(); }
  } });

  // Two looks: "calm" (warm) and "dark" (blue)
  const calm = opts.look !== "dark", ui = globalThis.TGUi; ui.font();
  setHTML(root, `
    <style>
      :host { all: initial; } * { box-sizing: border-box; }
      .wrap { position: fixed; inset: 0; display: flex; align-items: safe center; justify-content: center; padding: 16px;
        background: rgba(12,13,19,.62); backdrop-filter: blur(16px); overflow-y: auto; animation: in .4s ease;
        font: 16.5px/1.5 ${ui.FAMILY}; }
      @keyframes in { from { opacity: 0; } }
      .card { position: relative; overflow: hidden; width: min(100%, 440px); margin: auto; text-align: center; padding: 20px 34px 22px; border-radius: 28px;
        color: var(--ink); background: var(--ground); box-shadow: 0 24px 70px rgba(0,0,0,.38); color-scheme: dark; }
      .calm { --ink: #efece6; --soft: #bfbbbe; --faint: #aba7ae; --field: rgba(255,250,240,.085); --main: #ecd3a0; --main-h: #f5e2bb; --on: #2a2114; --ok: #b3c78a;
        --ground: linear-gradient(#24222c, #18171f 72%); }
      .dark { --ink: #eef1f8; --soft: #b3bbcd; --faint: #98a1b6; --field: rgba(200,215,255,.07); --main: #8fb0ff; --main-h: #a9c2ff; --on: #0e1730; --ok: #86cfa0;
        --ground: linear-gradient(#1a1f2e, #11141e 70%); }
      .in { position: relative; }
      ${BREATH_CSS} .breath { margin: -20px -34px 10px; color: var(--soft); } .art { height: 218px; }
      h1 { margin: 0 0 8px; font-size: 27px; font-weight: 400; -webkit-text-stroke: .012em currentColor; letter-spacing: -.012em; line-height: 1.2; text-wrap: balance; }
      .dark h1 { font-size: 25px; font-weight: 700; -webkit-text-stroke: 0; letter-spacing: -.02em; }
      p { margin: 0; color: var(--soft); text-wrap: balance; } .reason { margin-top: 6px; font-size: 14.5px; color: var(--faint); }
      .iw { position: relative; margin-top: 20px; }
      input { width: 100%; min-height: 50px; padding: 0 40px; text-align: center; font: inherit; color: var(--ink); background: var(--field); border: 0; border-radius: 17px; }
      input::placeholder { color: var(--faint); } input:focus { outline: 1.5px solid color-mix(in srgb, var(--ink) 32%, transparent); }
      .iw .tick { position: absolute; right: 16px; top: 13px; line-height: 1.5; color: var(--ok); opacity: 0; transition: opacity .4s; pointer-events: none; } .iw.ok .tick { opacity: 1; }
      .sources { margin-top: 16px; } .sources .lbl { font-size: 14.5px; color: var(--faint); margin-bottom: 6px; }
      button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; } button:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
      .src { margin: 3px; min-height: 38px; padding: 6px 15px; font-size: 15px; background: var(--field); border-radius: 19px; } .src:hover { background: color-mix(in srgb, var(--ink) 16%, transparent); }
      .btns { margin-top: 22px; display: grid; justify-items: center; gap: 2px; }
      .close { min-width: min(100%, 260px); min-height: 50px; padding: 0 28px; margin-bottom: 4px; border-radius: 25px; font-weight: 700; color: var(--on); background: var(--main); } .close:hover { background: var(--main-h); }
      .quiet { min-height: 42px; padding: 0 14px; font-size: 15.5px; color: var(--soft); font-variant-numeric: tabular-nums; } .quiet:hover:not(:disabled) { color: var(--ink); } .quiet:disabled { cursor: default; color: var(--faint); } .quiet.ok:disabled { color: var(--ok); }
      @media (max-height: 700px) { .breath { margin: -12px -34px 4px; } .art { height: 150px; } .card { padding-top: 12px; padding-bottom: 12px; } .iw { margin-top: 14px; } .btns { margin-top: 14px; } }
      @media (max-width: 420px) { .card { padding-left: 20px; padding-right: 20px; } .breath { margin-left: -20px; margin-right: -20px; } }
      @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
    </style>
    <div class="wrap">
      <div class="card ${calm ? "calm" : "dark"}" role="dialog" aria-modal="true" aria-labelledby="q">
        <div class="in">
        <div id="breath" aria-hidden="true"></div>
        <h1 id="q">${opts.mode === "pause" ? tr("ov_pauseTitle") : tr("ov_oneMoment")}</h1>
        <p>${opts.mode === "pause" ? tr("ov_pauseSub") : tr("ov_intentSub")}</p>
        ${opts.reason ? `<p class="reason">${escapeHtml(typo(opts.reason))}</p>` : ""}
        ${opts.late ? `<p class="reason">${tr("ov_late")}</p>` : ""}
        ${opts.mode === "intention" ? `<div class="iw" id="iw"><input id="intent" placeholder="${escapeHtml(opts.question || tr("ov_question"))}" autocomplete="off"/><span class="tick" aria-hidden="true">✓</span></div>` : ""}
        ${sourcesHtml(opts.betterSources, tr("ov_sources"))}
        <div class="btns">
          <button class="close" id="close">${tr("ov_close")}</button>
          <button class="quiet" id="break">${tr("ov_break")}</button>
          <button class="quiet" id="continue" disabled>${tr("ov_continue")}</button>
        </div>
        </div>
      </div>
    </div>`);
  const air = breath(root.querySelector("#breath"), { kind: pick(opts.breath), look: opts.look, say: opts.say || "first", labels: { in: tr("wr_in"), hold: tr("wr_hold"), out: tr("wr_out") } });

  // "Continue anyway" stays locked until the breath finishes + friction delay
  const cont = root.querySelector("#continue");
  let unlockAt = Date.now() + breathSeconds * 1000 + friction * 1000;
  let intentOk = false;
  const tick = setInterval(() => {
    const left = Math.ceil((unlockAt - Date.now()) / 1000);
    cont.classList.toggle("ok", intentOk);                       // a clear intention: the countdown just turns green
    if (left > 0) { cont.textContent = tr("ex_in", { label: tr("ov_continue"), s: left }); }
    else { cont.textContent = tr("ov_continue"); cont.disabled = false; clearInterval(tick); }
  }, 250);

  // A clear intention shortens the wait to 3–5 s (random, so it can't be
  // timed). No Enter needed: it counts once you pause typing for a moment.
  // Enter does it at once. A small ✓ at the end of the field says it counted;
  // something unreadable gets no comment — the ✓ just doesn't appear.
  const intent = root.querySelector("#intent");
  if (intent) {
    let idle = null;
    const accept = () => {
      if (intentOk || !intentLooksClear(intent.value)) return false;
      root.querySelector("#iw").classList.add("ok");
      intentOk = true;
      unlockAt = Math.min(unlockAt, Date.now() + 3000 + Math.floor(Math.random() * 2001));
      return true;
    };
    intent.addEventListener("input", () => {
      clearTimeout(idle);
      idle = setTimeout(accept, 1200);
    });
    enter = () => { clearTimeout(idle); accept(); };
  }

  function finish(action) {
    air.stop(); clearInterval(tick);
    removeIntervention();
    onResult(action);
  }

  root.querySelector("#close").addEventListener("click", () => finish("closed"));
  root.querySelector("#break").addEventListener("click", () => finish("break"));
  cont.addEventListener("click", () => { if (!cont.disabled) finish("continued"); });
  root.querySelectorAll(".src").forEach(el => el.addEventListener("click", () => {
    const url = el.getAttribute("data-url");
    if (url) { finish("continued"); location.href = url; }
  }));

  // Leaving the tab / navigating away without choosing counts as "ignored".
  window.addEventListener("pagehide", () => { if (host) onResult("ignored"); }, { once: true });
}

// Does this read like an actual intention? One real word is enough ("Buch").
// Only keyboard mashing ("ncs,dsjkf sdfjksdf", "asdf", "aaaa") and stock
// non-answers ("nichts", "weiter", "idk") are turned away.
const KEY_RUNS = ["qwertzuiop", "qwertyuiop", "asdfghjkl", "yxcvbnm", "zxcvbnm"];
function looksLikeWord(w) {
  const letters = w.replace(/[^\p{L}]/gu, "");
  if (letters.length < 3) return false;
  if (/(.)\1{2,}/u.test(letters)) return false;                         // "aaa", "kkkk"
  const vowels = (letters.match(/[aeiouyäöüàâéèêëîïôûùáíóúăœæ]/giu) || []).length;
  if (vowels === 0 || vowels / letters.length < 0.18) return false;      // "sdfjksdf", "dsjkf"
  for (const run of KEY_RUNS)                                          // "asdf", "qwer", "hjkl"
    for (let i = 0; i + 4 <= run.length; i++) if (letters.includes(run.slice(i, i + 4))) return false;
  return true;
}
export function intentLooksClear(text) {
  const t = String(text || "").toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!?…]+$/, "");
  const filler = /^(nothing|nix|nichts|idk|egal|whatever|weiter|weitermachen|scroll|scrolling|scrollen|keine ahnung|no idea|just looking|nur gucken|nur schauen|weiß nicht|weiss nicht|dunno|rien|nada|nimic|test)$/;
  if (!t || filler.test(t)) return false;
  const words = t.split(/[^\p{L}\p{N}']+/u).filter(w => /\p{L}/u.test(w));
  if (!words.length) return false;
  const real = words.filter(looksLikeWord).length;
  return real >= 1 && real >= words.length / 2;                         // most of it reads like words
}

function sourcesHtml(sources, label) {
  if (!Array.isArray(sources) || !sources.length) return "";
  const chips = sources.filter(s => s && s.url).slice(0, 6).map(s =>
    `<button type="button" class="src" data-url="${escapeHtml(s.url)}">${escapeHtml(s.label || s.url)}</button>`).join("");
  if (!chips) return "";
  return `<div class="sources"><div class="lbl">${escapeHtml(label || "Or go somewhere better:")}</div>${chips}</div>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

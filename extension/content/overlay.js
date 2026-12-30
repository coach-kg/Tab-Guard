// overlay.js — the intervention screen, injected in a shadow root so page CSS
// can't touch it. Two modes:
//   "intention" — the OneSec-style breathe-then-set-intention pause
//   "pause"     — the circuit-breaker full-screen stop (too many tabs)
// Friction, not a hard wall: to bypass you must let the breath finish, and the
// dismiss button only unlocks after disableFrictionSeconds.

import { t } from "../assets/i18n.js";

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

  const accent = opts.late ? "#8b5cf6" : "#3b82f6";
  setHTML(root, `
    <style>
      :host { all: initial; }
      .wrap { position: fixed; inset: 0; display: flex; align-items: safe center; justify-content: center; padding: 16px 0; box-sizing: border-box;
        background: rgba(10,12,18,.72); backdrop-filter: blur(14px);
        font: 16px/1.5 ${globalThis.TGUi.FAMILY}; color: #f4f6fb; overflow-y: auto; }
      ${globalThis.TGUi.DIAL_CSS} .dial { width: 164px; height: 164px; margin-bottom: 10px; }
      .card { width: min(92vw, 460px); box-sizing: border-box; text-align: center; padding: 22px 28px 24px;
        background: #12151f; border: 1px solid #232838; border-radius: 22px;
        box-shadow: 0 30px 80px rgba(0,0,0,.5); }
      h1 { margin: 0 0 6px; font-size: 24px; font-weight: 700; letter-spacing: -.02em; }
      .sub { margin: 0 0 12px; font-size: 15.5px; color: #aeb6c8; text-wrap: pretty; }
      .reason { font: 13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; color: #8b93a7; margin-bottom: 16px; }
      input { width: 100%; box-sizing: border-box; font-family: inherit; padding: 12px 14px; margin-bottom: 16px;
        background: #0d1017; border: 1px solid #2a3042; border-radius: 12px; color: #f4f6fb; font-size: 15px; }
      input::placeholder { color: #8b93a7; } input:focus { outline: none; border-color: #6f9dff; }
      .btns { display: flex; flex-direction: column; gap: 8px; }
      button { min-height: 44px; padding: 10px 16px; border-radius: 12px; border: 0; font-size: 15px; font-weight: 600;
        cursor: pointer; font-family: inherit; }
      .close { background: ${accent}; color: white; }
      .break { background: #1b2130; color: #cdd4e4; }
      .continue { background: transparent; color: #aeb6c8; border: 1px solid #2a3042; }
      .continue:disabled { color: #8b93a7; cursor: default; } .continue.ok:disabled { color: #6fbf8a; }
      .late { color: #c4b5fd; font-size: 14px; margin-bottom: 10px; }
      .sources { margin: 4px 0 14px; }
      .sources .lbl { font-size: 14px; color: #8b93a7; margin-bottom: 8px; }
      .src { display: inline-block; margin: 3px; padding: 7px 12px; font-size: 13px; color: #cdd4e4;
        background: #171c28; border: 1px solid #2a3042; border-radius: 999px; cursor: pointer; }
      .src:hover { border-color: ${accent}; color: #fff; }
      .iw { position: relative; }
      .iw input { padding-right: 38px; }
      .iw .tick { position: absolute; right: 14px; top: 12px; font-size: 15px; line-height: 1.4; color: #6fbf8a; opacity: 0; transition: opacity .4s; pointer-events: none; }
      .iw.ok .tick { opacity: .9; }
    </style>
    <div class="wrap">
      <div class="card">
        ${opts.late ? `<div class="late">${tr("ov_late")}</div>` : ''}
        <div id="dial"></div>
        <h1>${opts.mode === "pause" ? tr("ov_pauseTitle") : tr("ov_oneMoment")}</h1>
        <p class="sub">${opts.mode === "pause" ? tr("ov_pauseSub") : tr("ov_intentSub")}</p>
        <div class="reason">${escapeHtml(opts.reason || "")}</div>
        ${opts.mode === "intention" ? `<div class="iw" id="iw"><input id="intent" placeholder="${escapeHtml(opts.question || tr("ov_question"))}" autocomplete="off"/><span class="tick" aria-hidden="true">✓</span></div>` : ''}
        ${sourcesHtml(opts.betterSources, tr("ov_sources"))}
        <div class="btns">
          <button class="close" id="close">${tr("ov_close")}</button>
          <button class="break" id="break">${tr("ov_break")}</button>
          <button class="continue" id="continue" disabled>${tr("ov_continue")}</button>
        </div>
      </div>
    </div>`);

  const ui = globalThis.TGUi; ui.font();
  const stopDial = ui.dial(root.querySelector("#dial"), { in: tr("wr_in"), hold: tr("wr_hold"), out: tr("wr_out") });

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
    intent.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      clearTimeout(idle);
      accept();
    });
  }

  function finish(action) {
    stopDial(); clearInterval(tick);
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
    `<span class="src" data-url="${escapeHtml(s.url)}">${escapeHtml(s.label || s.url)}</span>`).join("");
  if (!chips) return "";
  return `<div class="sources"><div class="lbl">${escapeHtml(label || "Or go somewhere better:")}</div>${chips}</div>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

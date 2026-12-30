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

  const calm = globalThis.TGCalm;
  setHTML(root, `
    <style>${calm.css()}
      .ring { width: 150px; height: 150px; margin: 0 auto 20px; position: relative; display: grid; place-items: center; }
      .ring svg { position: absolute; inset: 0; width: 100%; height: 100%; transform-origin: 50% 50%; }
      .track { stroke: rgba(255,250,240,.1); } .prog { stroke: #e6decf; stroke-linecap: round; }
      .breath { position: relative; font-size: 16px; color: #b4b1b5; }
      .c p { margin-bottom: 18px; }
      input { width: 100%; font: inherit; text-align: center; min-height: 52px; padding: 0 40px; border: 0; border-radius: 18px; background: rgba(255,250,240,.08); color: #efece6; }
      input::placeholder { color: #a19ea6; }
      .btns { margin-top: 22px; } .quiet.ok:disabled { color: #a3b877; opacity: 1; }
      .late { color: #b4b1b5; font-size: 15px; margin-bottom: 14px; }
      .sources { margin: 18px 0 0; } .sources .lbl { font-size: 15px; color: #a19ea6; margin-bottom: 8px; }
      .src { display: inline-block; margin: 3px; padding: 9px 16px; font-size: 15px; background: rgba(255,250,240,.08); border-radius: 20px; cursor: pointer; } .src:hover { background: rgba(255,250,240,.15); }
      .iw { position: relative; } .iw .tick { position: absolute; right: 16px; top: 14px; color: #a3b877; opacity: 0; transition: opacity .4s; pointer-events: none; } .iw.ok .tick { opacity: .9; }
    </style>
    <div class="w">${calm.land()}
      <div class="c">
        ${opts.late ? `<div class="late">${tr("ov_late")}</div>` : ''}
        <div class="ring">
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle class="track" cx="64" cy="64" r="58" fill="none" stroke-width="4"/>
            <circle class="prog" cx="64" cy="64" r="58" fill="none" stroke-width="4"
              stroke-dasharray="364.4" stroke-dashoffset="0"/>
          </svg>
          <div class="breath">${tr("ov_breathe")}</div>
        </div>
        <h1 id="q">${opts.mode === "pause" ? tr("ov_pauseTitle") : escapeHtml(opts.question || tr("ov_question"))}</h1>
        <p>${escapeHtml(opts.reason || tr(opts.mode === "pause" ? "ov_pauseSub" : "ov_intentSub"))}</p>
        ${opts.mode === "intention" ? `<div class="iw" id="iw"><input id="intent" aria-labelledby="q" placeholder="${escapeHtml(tr("wr_ph"))}" autocomplete="off"/><span class="tick" aria-hidden="true">✓</span></div>` : ''}
        ${sourcesHtml(opts.betterSources, tr("ov_sources"))}
        <div class="btns">
          <button class="main" id="close">${tr("ov_close")}</button>
          <button class="quiet" id="break">${tr("ov_break")}</button>
          <button class="quiet" id="continue" disabled>${tr("ov_continue")}</button>
        </div>
      </div>
    </div>`);

  // Breathing animation: the outline fills on the inhale, holds full, empties
  // on the exhale — looping, so you can actually see the cadence and follow it.
  const C = 364.4;                    // circle circumference (r = 58)
  const IN = 4000, HOLD = 2000, OUT = 6000; // ms per phase (4-2-6, calming)
  const CYCLE = IN + HOLD + OUT;
  const prog = root.querySelector(".prog");
  const svg = root.querySelector(".ring svg");
  const breath = root.querySelector(".breath");
  prog.style.strokeDashoffset = String(C); // start empty
  const labels = { in: tr("ov_in"), hold: tr("ov_hold"), out: tr("ov_out") };
  let breatheRaf = null;
  const start = performance.now();
  function frame(now) {
    const pos = (now - start) % CYCLE;
    let p, phase; // p = fill 0..1
    if (pos < IN) { p = pos / IN; phase = "in"; }
    else if (pos < IN + HOLD) { p = 1; phase = "hold"; }
    else { p = 1 - (pos - IN - HOLD) / OUT; phase = "out"; }
    prog.style.strokeDashoffset = String(C * (1 - p));
    const scale = 0.82 + 0.18 * p;                 // gentle grow/shrink
    svg.style.transform = `rotate(-90deg) scale(${scale.toFixed(3)})`;
    breath.textContent = labels[phase];
    breatheRaf = requestAnimationFrame(frame);
  }
  breatheRaf = requestAnimationFrame(frame);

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
    if (breatheRaf) cancelAnimationFrame(breatheRaf); clearInterval(tick);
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

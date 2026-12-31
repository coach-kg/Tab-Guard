// Shared by the pauses on websites and by Tab Guard's own pages: the breath,
// a few line icons, and the app's typeface for covers on websites.
(() => {
  const SVG = "http://www.w3.org/2000/svg";
  // Lucide icons (ISC licence)
  const PATHS = {
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    detour: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5c.4 0 .9-.1 1.3-.2"/><path d="M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12"/><path d="m2 2 20 20"/><path d="M21 15.3a3.5 3.5 0 0 0-3.3-3.3"/><path d="M15 5h-4.3"/><circle cx="18" cy="5" r="3"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    wait: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#6f9dff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

  // The breath: a small round light whose glow opens while you breathe in, rests,
  // and closes as you breathe out. Three veils follow one another a little late,
  // so it moves like light in mist. Used with a word below, or a number inside.
  const IN = 4000, HOLD = 2000, OUT = 6000, ALL = IN + HOLD + OUT;
  const BREATH_CSS = `.breath{--halo:243,230,192;--disc:radial-gradient(circle at 40% 36%,#fbf5e6,#ece0c5 70%,#cbbd9d);text-align:center}
    .breath.blue{--halo:128,162,255;--disc:radial-gradient(circle at 40% 36%,#dfe8ff,#a9c0ff 62%,#7f9bf0)}
    .breath .orb{height:var(--size,150px);display:grid;place-items:center}.breath .orb>*{grid-area:1/1;border-radius:50%}
    .breath i{width:var(--size,150px);height:var(--size,150px);background:radial-gradient(circle,rgba(var(--halo),.42),rgba(var(--halo),.13) 46%,transparent 70%)}
    .breath b{position:relative;z-index:1;width:var(--disc-size,56px);height:var(--disc-size,56px);background:var(--disc);display:grid;place-items:center;color:#3a3122;font-size:30px;font-weight:400;font-variant-numeric:tabular-nums}
    .breath .say{min-height:1.5em;transition:opacity .45s}`;
  function breath(box, labels, { number = false } = {}) {
    const orb = document.createElement("div"), disc = document.createElement("b"), say = document.createElement("div");
    const veils = [0, 1, 2].map(() => document.createElement("i"));
    orb.className = "orb"; say.className = "say"; orb.append(...veils, disc); box.classList.add("breath"); box.replaceChildren(orb, say);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, ease = (x) => .5 - Math.cos(Math.PI * x) / 2;
    const open = (ms) => { const p = (ms % ALL + ALL) % ALL; return ms < 0 ? 0 : p < IN ? ease(p / IN) : p < IN + HOLD ? 1 : ease(1 - (p - IN - HOLD) / OUT); };
    const t0 = performance.now(); let raf = 0, last = "";
    const frame = (now) => {
      const ms = Math.max(0, now - t0), p = ms % ALL, phase = p < IN ? "in" : p < IN + HOLD ? "hold" : "out";
      if (phase !== last) {
        const set = () => { say.textContent = labels[phase]; say.style.opacity = 1; };
        if (last && !still) { say.style.opacity = 0; setTimeout(set, 420); } else set();
        last = phase;
      }
      veils.forEach((v, i) => { const f = still ? .6 : open(ms - i * 260); v.style.transform = `scale(${(.5 + f * (.34 + .17 * i)).toFixed(4)})`; v.style.opacity = ((.3 + .7 * f) * (1 - .24 * i)).toFixed(3); });
      if (!number && !still) disc.style.transform = `scale(${(.84 + .2 * open(ms)).toFixed(4)})`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return { disc, stop: () => cancelAnimationFrame(raf) };
  }

  // Websites don't know our typeface; it is handed over by the extension itself.
  let asked = false;
  function font() {
    if (asked) return; asked = true;
    for (const weight of ["400", "700"]) try {
      chrome.runtime.sendMessage({ type: "UI_FONT", weight }, (r) => {
        void chrome.runtime.lastError; if (!r || !r.b64) return;
        try { const f = new FontFace("Tab Guard Atkinson", Uint8Array.from(atob(r.b64), (c) => c.charCodeAt(0)).buffer, { weight }); f.load().then((x) => document.fonts.add(x)).catch(() => {}); } catch (_) {}
      });
    } catch (_) {}
  }
  const FAMILY = '"Tab Guard Atkinson",system-ui,-apple-system,"Segoe UI",sans-serif';
  globalThis.TGUi = { icon, breath, BREATH_CSS, font, FAMILY };
})();

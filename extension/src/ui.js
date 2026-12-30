// Shared by the pauses on websites and by Tab Guard's own pages: the breathing
// dial, a few line icons, and the app's typeface for covers on websites.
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

  // The breathing dial. Sixty marks light up from the bottom like water rising
  // while you breathe in, stay lit for the hold, and sink as you breathe out.
  // The dial widens and narrows with it, slow at both ends like a real breath.
  const IN = 4000, HOLD = 2000, OUT = 6000, N = 60;
  const DIAL_CSS = `.dial{position:relative;width:190px;height:190px;margin:0 auto}.dial svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .dial .mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center}
    .dial .say{font-size:17px;color:#dbe3f4;transition:opacity .35s}.dial .num{font:14px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#8b93a7;font-variant-numeric:tabular-nums}`;
  function dial(box, labels, color = "#6f9dff") {
    const make = (tag, at) => { const e = document.createElementNS(SVG, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
    const s = make("svg", { viewBox: "-100 -100 200 200", "aria-hidden": "true" }), g = make("g", {});
    const id = "tgd" + Math.random().toString(36).slice(2, 8);
    const defs = make("defs", {}), rg = make("radialGradient", { id });
    rg.append(make("stop", { offset: 0, "stop-color": color, "stop-opacity": .34 }), make("stop", { offset: .6, "stop-color": "#7f7cf8", "stop-opacity": .12 }), make("stop", { offset: 1, "stop-color": "#8b5cf6", "stop-opacity": 0 }));
    defs.append(rg);
    const glow = make("circle", { r: 78, fill: `url(#${id})` }), marks = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 * Math.PI + Math.PI / 2, five = i % 5 === 0, r1 = five ? 76 : 80, r2 = 88;   // 0 = bottom
      const l = make("line", { x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2, stroke: color, "stroke-width": five ? 2.4 : 1.8, "stroke-linecap": "round" });
      marks.push([l, Math.min(i, N - i) / (N / 2)]); g.append(l);
    }
    s.append(defs, glow, g);
    const mid = document.createElement("div"), say = document.createElement("div"), num = document.createElement("div");
    mid.className = "mid"; say.className = "say"; num.className = "num"; mid.append(say, num);
    box.classList.add("dial"); box.replaceChildren(s, mid);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, ease = (x) => .5 - Math.cos(Math.PI * x) / 2;
    const t0 = performance.now(); let raf = 0, last = "";
    const frame = (now) => {
      const pos = Math.max(0, now - t0) % (IN + HOLD + OUT);
      const phase = pos < IN ? "in" : pos < IN + HOLD ? "hold" : "out";
      const f = phase === "in" ? ease(pos / IN) : phase === "hold" ? 1 : ease(1 - (pos - IN - HOLD) / OUT);
      if (phase !== last) {
        const set = () => { say.textContent = labels[phase]; say.style.opacity = 1; };
        if (last && !still) { say.style.opacity = 0; setTimeout(set, 220); } else set();
        last = phase;
      }
      num.textContent = String(Math.ceil((phase === "in" ? IN - pos : phase === "hold" ? IN + HOLD - pos : IN + HOLD + OUT - pos) / 1000));
      const v = still ? .6 : f, k = still ? 1 : .86 + .16 * f;
      g.setAttribute("transform", `scale(${k.toFixed(4)})`); glow.setAttribute("transform", `scale(${(k * (.75 + .3 * v)).toFixed(4)})`); glow.setAttribute("opacity", (.35 + .65 * v).toFixed(3));
      for (const [l, d] of marks) l.setAttribute("opacity", (.14 + .86 * Math.max(0, Math.min(1, (v * 1.16 - d) / .16))).toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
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
  globalThis.TGUi = { icon, dial, DIAL_CSS, font, FAMILY };
})();

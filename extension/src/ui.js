// Shared by the pauses on websites and by Tab Guard's own pages:
// a few line icons and the app's typeface for covers on websites.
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
  globalThis.TGUi = { icon, font, FAMILY };
})();

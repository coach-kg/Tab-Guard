// keys.js: what you type in a Tab Guard field on a website stays there.
//
// Keyboard events leave a shadow root and travel on through the page, where the
// field looks like a plain box. Sites with single-key shortcuts (j, k, o, p, …)
// then take every letter for a command. This runs at document_start, so it is
// the first to hear a key on the window and ends its journey there. The letter
// still lands in the field: only the site's listeners are skipped.
globalThis.TGKeys = (() => {
  const held = new Map();                                   // host → { modal, onKey }
  const open = () => { for (const h of held.keys()) if (!h.isConnected) held.delete(h); return held.size > 0; };
  const owner = (e) => { const path = e.composedPath(); for (const h of held.keys()) if (path.includes(h)) return h; return null; };

  // hold(host): keys pressed inside belong to it. modal: while it is there, a
  // key pressed elsewhere on the page doesn't reach the site either.
  // onKey(e, field) hears the keydowns inside, since listeners further in don't.
  function hold(host, { modal = false, onKey } = {}) {
    held.set(host, { modal, onKey });
    // pasting and the like: end at the host, after our own listeners
    for (const t of ["input", "beforeinput", "paste", "copy", "cut", "compositionstart", "compositionupdate", "compositionend"])
      host.addEventListener(t, (e) => e.stopPropagation());
  }

  function key(e) {
    if (!open()) return;
    const host = owner(e);
    if (host) {
      e.stopImmediatePropagation();
      if (e.type === "keydown") held.get(host).onKey?.(e, e.composedPath()[0]);
      return;
    }
    if (e.type === "keyup" || e.ctrlKey || e.metaKey || e.altKey || ![...held.values()].some((h) => h.modal)) return;
    e.stopImmediatePropagation();
    if (e.key.length === 1 || /^(Arrow|Page|Home|End|Enter|Backspace|Delete)/.test(e.key)) e.preventDefault();
  }
  // a site that pulls the focus back into its own dialog would cut you off mid-word
  function focus(e) {
    if (open() && (owner(e) || held.has(e.relatedTarget))) e.stopImmediatePropagation();
  }
  for (const t of ["keydown", "keypress", "keyup"]) window.addEventListener(t, key, true);
  for (const t of ["focusin", "focusout"]) window.addEventListener(t, focus, true);
  return { hold };
})();

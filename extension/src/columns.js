// columns.js: where each tab stands in the two-column list (tab page).
//
// A tab keeps its column. When one goes, the tabs below it in that column move
// up one place. The columns may differ by one, never more: if closing the gap
// would make it two, the tab beside the gap comes across first and its own
// column moves up instead. Nobody jumps, everyone moves one place at most.
// A tab that comes back takes its old place, and the same happens in reverse.

export const newColumns = () => ({ cols: null, slots: new Map(), seq: 0 });
const copy = (c) => [c[0].slice(), c[1].slice()];

function remove(st, id) {
  const c = st.cols, k = c[0].includes(id) ? 0 : 1, o = 1 - k, i = c[k].indexOf(id);
  st.slots.set(id, { k, i, was: copy(c), at: ++st.seq });
  if (c[o].length - (c[k].length - 1) < 2) { c[k].splice(i, 1); return null; }
  const beside = c[o].splice(i, 1)[0];
  c[k][i] = beside;
  return beside;
}

function restore(st, id, slot) {
  const c = st.cols, all = [...c[0], ...c[1], id], was = [...slot.was[0], ...slot.was[1]];
  // nothing else has changed since: put everything back exactly as it stood
  if (all.length === was.length && all.every((x) => was.includes(x))) { st.cols = copy(slot.was); return null; }
  const { k } = slot, o = 1 - k, i = Math.min(slot.i, c[k].length);
  c[k].splice(i, 0, id);
  if (c[k].length - c[o].length < 2) return null;
  const pushed = c[k].splice(i < c[k].length - 1 ? i + 1 : i - 1, 1)[0];
  c[o].splice(Math.min(i, c[o].length), 0, pushed);
  return pushed;
}

// items: [{ id, url }] as they should be listed now. Returns the two columns of
// ids and the ids that step aside first, before the others move up.
export function arrange(st, items) {
  const ids = items.map((x) => x.id), first = new Set();
  const urls = new Map(items.map((x) => [x.id, x.url]));
  if (!st.cols) { st.urls = urls; st.cols = [ids.filter((_, i) => i % 2 === 0), ids.filter((_, i) => i % 2 === 1)]; return { cols: st.cols, first }; }
  for (const id of [...st.cols[0], ...st.cols[1]]) if (!ids.includes(id)) {
    const beside = remove(st, id); if (beside != null) first.add(beside);
  }
  for (const [id, s] of st.slots) if (!s.url && st.urls.has(id)) s.url = st.urls.get(id);
  const known = [...st.slots.values()];
  const back = items.filter((x) => !st.cols[0].includes(x.id) && !st.cols[1].includes(x.id)).map((x) => {
    if (st.slots.has(x.id)) return { ...x, slot: st.slots.get(x.id) };
    // closed and opened again: a new number, but the same address
    const old = [...st.slots].filter(([id, s]) => s.url && s.url === x.url && !ids.includes(id)).sort((a, b) => b[1].at - a[1].at)[0];
    if (!old) return x;
    st.slots.delete(old[0]);
    for (const s of known) s.was = s.was.map((c) => c.map((y) => (y === old[0] ? x.id : y)));
    return { ...x, slot: old[1] };
  }).sort((a, b) => (b.slot?.at || 0) - (a.slot?.at || 0));   // the last one to go comes back first
  for (const x of back) {
    if (x.slot) { const p = restore(st, x.id, x.slot); if (p != null) first.add(p); st.slots.delete(x.id); }
    else st.cols[st.cols[1].length < st.cols[0].length ? 1 : 0].push(x.id);
  }
  st.urls = urls;
  return { cols: st.cols, first };
}

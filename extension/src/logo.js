// logo.js: the icon in the browser bar, chosen in the settings. The icon in the
// browser's own list of extensions comes from the manifest and can't change.
export const LOGOS = ["classic", "turtle", "tea", "teaboth", "teapause"];
const known = (k) => (LOGOS.includes(k) ? k : "classic");
export const logoFile = (k, size) => (known(k) === "classic" ? `/assets/icon${size === 32 ? 48 : size}.png` : `/assets/logo/${k}-${size}.png`);

let shown = null;
export async function showLogo(k) {
  k = known(k);
  if (k === shown || !chrome.action?.setIcon) return;
  shown = k;
  try { await chrome.action.setIcon({ path: { 16: logoFile(k, 16), 32: logoFile(k, 32), 48: logoFile(k, 48) } }); } catch (_) { shown = null; }
}

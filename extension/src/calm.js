// The calm look, in one place: the landscape that follows the hour, the tea
// bowl, the way stones and the moon, and the styles for covers on websites.
// Used by Tab Guard's own pages and by the content scripts (all markup here is
// fixed text; nothing from a page goes in).
(() => {
  const SKY = {
    dawn:  ["#1c1f2c", "#37303f", "#5a4348", "#352c38", "#29242f", "#1b1a24"],
    day:   ["#161a20", "#20262b", "#323836", "#232a29", "#1a201f", "#131817"],
    dusk:  ["#12141d", "#1c1c29", "#302b37", "#1d1c27", "#161620", "#101118"],
    night: ["#0c0e16", "#131623", "#1f2436", "#141826", "#10131e", "#0b0d15"],
  };
  const mood = (d = new Date()) => { const h = d.getHours(); return h >= 5 && h < 9 ? "dawn" : h >= 9 && h < 17 ? "day" : h >= 17 && h < 22 ? "dusk" : "night"; };
  const vars = (m = mood()) => { const c = SKY[m]; return `--s1:${c[0]};--s2:${c[1]};--s3:${c[2]};--h1:${c[3]};--h2:${c[4]};--h3:${c[5]}`; };

  const HILLS = `<svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
    <path style="fill:var(--h1)" d="M0 150C150 90 260 70 400 110S660 190 800 140 1060 50 1200 90V300H0Z"/>
    <path style="fill:var(--h2)" d="M0 215C180 165 330 150 500 190S820 240 960 200 1120 160 1200 170V300H0Z"/>
    <path style="fill:var(--h3)" d="M0 262C220 225 420 262 620 254S1010 215 1200 246V300H0Z"/></svg>`;

  const CUP = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <g class="steam" fill="none" stroke="#efe9dc" stroke-width="2" stroke-linecap="round"><path d="M27 17c-3-4 3-6 0-11"/><path d="M37 17c-3-4 3-6 0-11"/></g>
    <ellipse cx="32" cy="52.2" rx="26" ry="7.6" fill="#6d4f3a"/><ellipse cx="32" cy="50.2" rx="26" ry="7.6" fill="#a57e5e"/><ellipse cx="32" cy="50.4" rx="19" ry="5.3" fill="#8f6a4c"/><ellipse cx="34" cy="51.4" rx="13" ry="3.6" fill="#74553d"/>
    <path fill="#ece4d5" d="M12.5 26C12.5 38 18 46.5 23.5 49.5A8.5 2.5 0 0 0 40.5 49.5C46 46.5 51.5 38 51.5 26Z"/><path fill="#d2c7b4" d="M51.5 26C51.5 38 46 46.5 40.5 49.5A8.5 2.5 0 0 1 34 51.93C40 47 43.5 39 43.5 30Z"/>
    <ellipse cx="32" cy="26" rx="19.5" ry="5.7" fill="#f8f3e9"/><ellipse cx="32" cy="26.3" rx="17.6" ry="4.7" fill="#c9bda7"/><ellipse cx="32" cy="27.2" rx="16.2" ry="3.8" fill="#93ab62"/></svg>`;

  // way stones: they mark that the path goes on somewhere else
  const STONES = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <ellipse cx="33" cy="57" rx="25" ry="4.4" fill="#000" opacity=".22"/>
    <path fill="#a39d93" d="M10.5 49.500C10 43.5 19 41 31 41S54 43 54.2 49.200C54.4 55.5 45 57.5 32.5 57.500S11 56 10.5 49.500Z"/><path fill="#7f7a73" d="M54.2 49.200C54.4 55.5 45 57.5 32.5 57.500S11 56 10.6 50.600C16 54.5 25 55 33 54.3 43 53.4 48 49 47.6 43.3 51.7 44.5 54.1 46.4 54.2 49.200Z"/>
    <path fill="#c3bbad" d="M16.5 34.800C16.2 30 23 28 32 28.200S48.3 30.6 48 35.4 40.5 42 31.5 41.8 16.8 39.5 16.5 34.800Z"/><path fill="#9b9488" d="M48 35.400C47.7 40.2 40.5 42 31.5 41.8 23.5 41.6 17.5 39.8 16.7 36 21 39 27.5 39.5 33 38.8 39.5 38 43 34.5 42.3 30 46 31 48.2 32.8 48 35.400Z"/>
    <path fill="#e6decf" d="M22.5 22.300C22.7 18 27 15.5 33 15.700S42.3 19 42 23.3 37.5 28.6 31.7 28.5 22.3 26.5 22.5 22.300Z"/><path fill="#bdb4a4" d="M42 23.300C41.7 27.6 37.5 28.6 31.7 28.5 26.7 28.4 23.3 27 22.6 23.8 26 26 30 26.3 33.3 25.6 37 24.8 39 21.5 38.3 17.3 40.8 18.5 42.2 20.5 42 23.300Z"/></svg>`;

  // tonight's moon: real phase, sea areas where they really lie, a soft shadow line
  function moon(now = Date.now()) {
    const p = (((now - Date.UTC(2000, 0, 6, 18, 14)) / (29.530588853 * 86400000)) % 1 + 1) % 1, k = Math.cos(2 * Math.PI * p), r = 24;
    const flip = p > .5 ? "scale(-1 1)" : "", grown = 1 - Math.abs(2 * p - 1);
    const seas = (fill, o) => `<g fill="${fill}" opacity="${o}" filter="url(#msoft2)">` + [[-7, -9, 7, 5.8], [3.8, -8.6, 4.6, 4.2], [8.4, -2, 5.8, 4.6], [16.4, -6.6, 2.5, 2], [-14.4, -1.5, 4.8, 8.6], [-9, 2, 4.5, 4], [-5, 9.2, 5, 3.6], [-12.4, 9.4, 2.7, 2.4], [13.2, 3.4, 2.8, 4.2], [9, 6.6, 2.2, 2]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`).join("") + "</g>";
    const stop = (at, c, o = 1) => `<stop offset="${at}" stop-color="${c}" stop-opacity="${o}"/>`;
    return `<svg viewBox="-32 -32 64 64" aria-hidden="true"><defs>
      <radialGradient id="mglow">${stop(.5, "#f3e6c0", .07 + .17 * grown)}${stop(.72, "#f3e6c0", .02 + .05 * grown)}${stop(1, "#f3e6c0", 0)}</radialGradient>
      <radialGradient id="mface" cx=".4" cy=".36" r=".7">${stop(0, "#fbf5e6")}${stop(.7, "#ece0c5")}${stop(1, "#cbbd9d")}</radialGradient>
      <filter id="msoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".9"/></filter><filter id="msoft2"><feGaussianBlur stdDeviation=".45"/></filter>
      <mask id="mlit"><path fill="#fff" filter="url(#msoft)" transform="${flip}" d="M0 ${-r - 3}A${r + 3} ${r + 3} 0 0 1 0 ${r + 3}L0 ${r}A${Math.abs(k) * r} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}Z"/></mask>
      <clipPath id="mdisc"><circle r="${r}"/></clipPath></defs>
      <circle r="46" fill="url(#mglow)"/><g clip-path="url(#mdisc)"><circle r="${r}" fill="#292b3a"/>${seas("#212331", 1)}
      <g mask="url(#mlit)"><circle r="${r}" fill="url(#mface)"/>${seas("#a89a80", .42)}<circle cx="-2.5" cy="17" r="1.5" fill="#fffaf0"/><circle cx="-13" cy="-3.5" r="1.1" fill="#fffaf0"/></g></g></svg>`;
  }

  // for covers on websites (inside a shadow root)
  const css = () => `:host{all:initial}*{box-sizing:border-box}h1,h2{text-wrap:balance}p{text-wrap:pretty}
    .w{${vars()};position:fixed;inset:0;display:flex;align-items:safe center;justify-content:center;overflow-y:auto;padding:24px 16px;font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#efece6;color-scheme:dark;background:linear-gradient(var(--s1),var(--s2) 46%,var(--s3) 88%)}
    .land{position:fixed;left:0;right:0;bottom:0;height:34%;min-height:180px;pointer-events:none}.land svg{display:block;width:100%;height:100%}
    .c{position:relative;width:min(100%,430px);text-align:center;padding-bottom:6vh}
    .g1{width:92px;height:92px;margin:0 auto 22px}.g1 svg{display:block;width:100%;height:100%;overflow:visible}
    .steam path{animation:st 5s ease-in-out infinite;opacity:0}.steam path+path{animation-delay:1.7s}@keyframes st{0%{transform:translateY(4px);opacity:0}45%{opacity:.55}100%{transform:translateY(-5px);opacity:0}}
    h1{font-size:30px;font-weight:500;line-height:1.2;letter-spacing:-.015em;margin:0 0 8px}p{color:#b4b1b5;margin:0 0 26px}
    button{font:inherit;cursor:pointer;border:0;background:none;color:inherit}button:focus-visible,input:focus-visible{outline:2px solid #efece6;outline-offset:2px}
    .main{display:block;margin:0 auto 6px;min-width:min(280px,100%);min-height:50px;padding:0 28px;border-radius:26px;background:#ecd3a0;color:#2a2114;font-weight:700}.main:hover{background:#f5e2bb}
    .quiet{display:block;margin:0 auto;min-height:44px;padding:0 12px;color:#b4b1b5;font-size:15.5px}.quiet:hover:not(:disabled){color:#efece6}.quiet:disabled{opacity:.6;cursor:default}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.steam path{opacity:.4}}`;
  const land = () => `<div class="land">${HILLS}</div>`;

  globalThis.TGCalm = { mood, vars, css, land, cup: () => CUP, stones: () => STONES, moon };

  // Tab Guard's own pages: <div data-calm="land"> and friends fill themselves
  if (/^(chrome|moz)-extension:$/.test(location.protocol)) {
    const put = (el, html) => el.replaceChildren(...new DOMParser().parseFromString("<!doctype html><body>" + html, "text/html").body.childNodes);
    globalThis.TGCalm.put = put;
    document.documentElement.style.cssText += ";" + vars();
    const fill = () => document.querySelectorAll("[data-calm]").forEach((el) => put(el, { land: HILLS, cup: CUP, stones: STONES }[el.dataset.calm] || ""));
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill); else fill();
  }
})();

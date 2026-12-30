// The tea bowl and the moon of the tab page.
(() => {
  const CUP = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <g class="steam" fill="none" stroke="#efe9dc" stroke-width="2" stroke-linecap="round"><path d="M27 17c-3-4 3-6 0-11"/><path d="M37 17c-3-4 3-6 0-11"/></g>
    <ellipse cx="32" cy="52.2" rx="26" ry="7.6" fill="#6d4f3a"/><ellipse cx="32" cy="50.2" rx="26" ry="7.6" fill="#a57e5e"/><ellipse cx="32" cy="50.4" rx="19" ry="5.3" fill="#8f6a4c"/><ellipse cx="34" cy="51.4" rx="13" ry="3.6" fill="#74553d"/>
    <path fill="#ece4d5" d="M12.5 26C12.5 38 18 46.5 23.5 49.5A8.5 2.5 0 0 0 40.5 49.5C46 46.5 51.5 38 51.5 26Z"/><path fill="#d2c7b4" d="M51.5 26C51.5 38 46 46.5 40.5 49.5A8.5 2.5 0 0 1 34 51.93C40 47 43.5 39 43.5 30Z"/>
    <ellipse cx="32" cy="26" rx="19.5" ry="5.7" fill="#f8f3e9"/><ellipse cx="32" cy="26.3" rx="17.6" ry="4.7" fill="#c9bda7"/><ellipse cx="32" cy="27.2" rx="16.2" ry="3.8" fill="#93ab62"/></svg>`;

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

  const put = (el, html) => el.replaceChildren(...new DOMParser().parseFromString("<!doctype html><body>" + html, "text/html").body.childNodes);
  globalThis.TGCalm = { cup: () => CUP, moon, put };
})();

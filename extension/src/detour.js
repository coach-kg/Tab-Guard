// detour.js — reads which site a page really shows when it is opened by way of
// another one: through a translator, AMP, a web archive, a proxy script, or an
// alternative front end (Redlib for Reddit, Invidious for YouTube, Nitter for X).
// The rules you set for the real site can then apply there too.
// Only reads the address and the page's own labels. Classic script, used in the
// background and in pages; exposes self.TGDetour.
(function () {
  const http = (s) => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) && /\.[a-z][a-z0-9-]*$/i.test(u.hostname) ? u.href : null; } catch (_) { return null; } };
  const dec = (s) => { try { return decodeURIComponent(s); } catch (_) { return s; } };
  function b64(v) {
    try { const t = atob(v.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "")); return /^[\x20-\x7e]+$/.test(t) ? t : ""; } catch (_) { return ""; }
  }
  // a value that is a whole address: plain, coded or Base64
  function addr(v) {
    if (!v) return null;
    if (/^https?:\/\//i.test(v)) return http(v);
    const d = dec(v);
    if (/^https?:\/\//i.test(d)) return http(d);
    if (v.length >= 12 && /^[A-Za-z0-9+/_-]+={0,2}$/.test(v)) { const t = b64(v); if (/^https?:\/\//i.test(t)) return http(t); }
    return null;
  }
  // "www.reddit.com/r/all" or a whole address
  const loose = (v) => addr(v) || (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#]|$)/i.test(v || "") ? http("https://" + v) : null);
  const GOOGLE = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/;
  const SCRIPT = /\/(browse|proxy|miniproxy|surf|unblock|nph-proxy|fetch|load)(\.(php|cgi|pl|aspx?|jsp))?$/i;
  const KEYS = ["u", "url", "q", "target", "site", "goto", "link", "uri", "address"];

  // → { url, kind } or null. kind: "copy" (translator, AMP, viewer: the live
  // page in another coat), "archive" (a stored version), "proxy".
  function target(href) {
    let u; try { u = new URL(href); } catch (_) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const h = u.hostname.toLowerCase(), p = u.pathname, sp = u.searchParams;
    const hit = (url, kind) => (url ? { url, kind } : null);
    // Google Translate: www-reddit-com.translate.goog ("-" is a dot, "--" a hyphen)
    if (h.endsWith(".translate.goog")) {
      const host = h.slice(0, -".translate.goog".length).replace(/--/g, "\0").replace(/-/g, ".").replace(/\0/g, "-");
      const q = new URLSearchParams(u.search); for (const k of [...q.keys()]) if (k.startsWith("_x_tr_")) q.delete(k);
      const s = q.toString();
      return hit(http("https://" + host + p + (s ? "?" + s : "")), "copy");
    }
    if (/^translate\.google\./.test(h)) return hit(loose(sp.get("u") || ""), "copy");
    if (/^translate\.yandex\./.test(h)) return hit(loose(sp.get("url") || ""), "copy");
    if (/(^|\.)(translatetheweb|microsofttranslator)\.com$/.test(h)) return hit(loose(sp.get("a") || ""), "copy");
    // Yandex shows the translated page at …/proxy_u/<languages>/https/<site>/…
    let m = h.endsWith(".turbopages.org") && p.match(/^\/proxy_u\/[^/]+\/https?\/(.+)$/);
    if (m) return hit(loose(m[1] + u.search), "copy");
    // AMP
    m = (GOOGLE.test(h) || /^(www\.)?bing\.com$/.test(h)) && p.match(/^\/amp\/(?:s\/)?(.+)$/);
    if (m) return hit(loose(dec(m[1]) + u.search), "copy");
    m = h.endsWith(".cdn.ampproject.org") && p.match(/^\/[a-z](?:\/s)?\/(.+)$/);
    if (m) return hit(loose(m[1] + u.search), "copy");
    if (h === "docs.google.com" && /^\/(viewer|gview|viewerng\/viewer)$/.test(p)) return hit(addr(sp.get("url")), "copy");
    // archives
    m = /^(web\.|wayback\.)?archive\.org$/.test(h) && p.match(/^\/web\/(?:\d+[a-z_]*|\*)\/(.+)$/);
    if (m) return hit(loose(m[1].replace(/^(https?):\/+/i, "$1://") + u.search), "archive");
    const isArchive = /(^|\.)archive\.(ph|today|is|li|vn|fo|md)$/.test(h);
    // the whole address in the path: 12ft.io/https://…, archive.ph/2024/https://…
    const i = p.search(/\/https?(:|%3A)(\/|%2F)+/i);
    if (i >= 0) {
      const coded = /^\/https?(:|%3A)%2F/i.test(p.slice(i));
      const rest = coded ? dec(p.slice(i + 1).split("/")[0]) : dec(p.slice(i + 1)) + u.search;
      return hit(http(rest.replace(/^(https?):\/+/i, "$1://")), isArchive ? "archive" : "proxy");
    }
    if (isArchive) return null;
    // proxy scripts: browse.php?u=…, miniProxy.php?https://…
    if (SCRIPT.test(p)) {
      for (const k of KEYS) { const t = addr(sp.get(k)); if (t) return hit(t, "proxy"); }
      const t = addr(u.search.slice(1)); if (t) return hit(t, "proxy");
    }
    m = p.match(/\/nph-proxy\.\w+\/[^/]*\/(https?)\/(.+)$/i);
    if (m) return hit(http(m[1] + "://" + m[2] + u.search), "proxy");
    // Base64 in the path: /p/aHR0cHM6Ly9…
    for (const seg of p.split("/")) if (/^aHR0c/.test(seg)) { const t = addr(dec(seg)); if (t) return hit(t, "proxy"); }
    return null;
  }

  // ---- alternative front ends --------------------------------------------------
  const SERVICES = ["reddit.com", "youtube.com", "x.com", "tiktok.com", "instagram.com"];
  // by name: redlib.example.org, nitter.net …
  const LABELS = { redlib: "reddit.com", libreddit: "reddit.com", teddit: "reddit.com", nitter: "x.com", invidious: "youtube.com", proxitok: "tiktok.com" };
  const HOSTS = {
    "safereddit.com": "reddit.com", "troddit.com": "reddit.com",
    "xcancel.com": "x.com", "twiiit.com": "x.com",
    "yewtu.be": "youtube.com", "inv.nadeko.net": "youtube.com", "piped.video": "youtube.com",
    "urlebird.com": "tiktok.com",
    "imginn.com": "instagram.com", "picuki.com": "instagram.com", "pixwox.com": "instagram.com", "picnob.com": "instagram.com", "dumpor.com": "instagram.com",
  };
  // the projects' own home pages and documentation
  const HOME = /(^|\.)(invidious\.io|nitter\.io|github\.io|github\.com|codeberg\.org|gitlab\.com)$/;
  function service(host) {
    const h = String(host || "").toLowerCase().replace(/^www\./, "");
    if (!h || HOME.test(h)) return null;
    for (let x = h; x.includes("."); x = x.slice(x.indexOf(".") + 1)) if (Object.hasOwn(HOSTS, x)) return HOSTS[x];
    for (const l of h.split(".").slice(0, -1)) if (Object.hasOwn(LABELS, l)) return LABELS[l];
    return null;
  }
  // by what the page says about itself (the front ends' own templates)
  function marks(doc) {
    doc = doc || document;
    const c = (sel) => { const m = doc.querySelector(sel); return m ? m.getAttribute("content") || "" : ""; };
    const search = [...doc.querySelectorAll('link[rel~="search"][type="application/opensearchdescription+xml"]')].map(l => l.getAttribute("title") || "").join("|");
    if (/\b(redlib|libreddit)\b/i.test(search) || /^(redlib|libreddit)$/i.test(c('meta[name="apple-mobile-web-app-title"]'))
      || /^view on (redlib|libreddit)\b/i.test(c('meta[name="description"]'))) return "reddit.com";
    if (/^nitter$/i.test(c('meta[property="og:site_name"]'))) return "x.com";
    if (/^(invidious|piped)$/i.test(search)) return "youtube.com";
    if (/\bproxitok\b/i.test(doc.title || "") && doc.querySelector('form[action*="redirect" i], a[href="/about"]')) return "tiktok.com";
    return null;
  }
  // The same page on the real site, as far as the paths agree.
  function serviceUrl(href, svc) {
    try { const u = new URL(href); return svc === "instagram.com" ? "https://" + svc + "/" : "https://" + svc + u.pathname + u.search; } catch (_) { return "https://" + svc + "/"; }
  }
  self.TGDetour = { target, service, marks, serviceUrl, SERVICES };
})();

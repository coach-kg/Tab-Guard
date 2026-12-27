// bypass.js — recognises guides and links for getting around blockers:
// "unblocked games for school", proxy link drops, filter-bypass tricks.
// Used on YouTube to hide such results and disable such links.
// Loaded as a classic content script; exposes self.TGBypass.
(function () {
  // Undo the usual spelling tricks: UnbIocked, Unb1ocker, pr0xy, ch-romebook.
  function norm(s) {
    return String(s || "")
      .replace(/[\u200b-\u200f\u2060\ufeff]/g, "")
      .replace(/([a-z])I(?=[a-z])/g, "$1l")            // capital I used as an l
      .toLowerCase()
      .replace(/[0134578@$]/g, (c) => ({ 0: "o", 1: "l", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s" })[c])
      .replace(/[^a-z\s:/.-]+/g, " ")
      .replace(/\s+/g, " ");
  }

  const CONTEXT = /\b(school|schools|chromebooks?|chroebooks?|classroom|class|k12|teacher|links?|sites?|websites?|games?|gaming|roblox|discord|instagram|snapchat|tiktok|movies)\b/;
  const FILTERS = /\b(goguardian|securly|lightspeed|blocksi|iboss|linewize|contentkeeper|gaggle|hapara|deledao|fortiguard|umbrella|smoothwall|netsweeper|relay)\b/;
  const VERBS = /\b(bypass|bypassing|unblock|unblocking|get around|turn off|remove|disable|kill|hack|break|escape|delete)\b/;
  const NAMES = /\b(interstellar|melonsoda|melon soda|gn ?math|doge unblocker|doge|holy unblocker|ultraviolet|rammerhead|scramjet|petezah|truffled|selenite|bull ?ee|space links|space|cherri|cherry|fern|nebula|womginx|achroma|zaka|catclass|yuki os|edurocks|voltix|polaris|ghost|kite|tung ?tung|croxy ?proxy|proxyium|blockaway|frogie|froggie|utopia|quasar|lunar|daydream ?x|glint|galaxy|vapor|sheep|shadow|emerald|radon|rainbow|velara|artclass|hypertabs|dynamic|corrosion|alloy|ghostlink|ghost link|rook|solara ?os|solara|glim|study ?hub|stroberri|strawberrii|steobrrii|voya|flver|triple ?t ?hd|cinera|aurora|dogeub)\b/;

  // A score: 2 or more means "this is about getting around blockers".
  function score(text) {
    const t = norm(text);
    if (!t) return 0;
    let s = 0;
    if (/\bunbl?ock(ed|er|ers|ing)\b/.test(t) && CONTEXT.test(t)) s += 2;
    else if (/\bunbl?ock(ed|er|ers)\b/.test(t)) s += 1;
    if (/\bprox(y|ies)\b/.test(t) && /\b(school|chromebooks?|links?|unbl?ock\w*|games?)\b/.test(t)) s += 2;
    if (FILTERS.test(t) && VERBS.test(t)) s += 2;
    if (NAMES.test(t) && /\b(links?|proxy|proxies|unbl?ock\w*|chromebooks?|school)\b/.test(t) && /\b(proxy|proxies|unbl?ock\w*|browser)\b/.test(t)) s += 2;
    // "cloaking" alone is also a privacy term ("CNAME cloaking protection" on DuckDuckGo)
    if (/\b(tab ?cloak(ing|er)?|(about:blank|title|tab|url|favicon) cloak(ing|er)?|cloaked tab|panic key|boss key)\b/.test(t)) s += 2;
    if (/\b(free )?web proxy\b|\bproxy (server|site|service|browser)\b|\b(browse|surf)(ing)? (the web )?anonymous(ly)?\b|\bunblock (any )?(websites?|sites)\b/.test(t)) s += 2;
    if (/\bschool chromebooks?\b/.test(t) && /\b(games?|gaming|roblox|links?|movies)\b/.test(t)) s += 2;
    if (/\bgames? (websites?|sites?|links?) for school\b/.test(t)) s += 1;
    return s;
  }

  // Where link drops point: a web app hidden as an .svg or .html file on a code
  // CDN, Apps Script web apps, throwaway edge hosts and buckets.
  const CDN = /(^|\.)(jsdelivr\.net|jsdelivr\.net\.cn|jsdeliver\.us|jsdmirror\.com|esm\.sh|statically\.io|staticdelivr\.com|githack\.com|unpkg\.com|rawgit\.com|gitcdn\.\w+|raw\.githubusercontent\.com)$/;
  const EDGE = /(^|\.)(workers\.dev|edgeone\.app|filesusr\.com|myoxypages\.com|lunabot\.lol)$/;
  const BUCKET = /(^|\.)(s3[.-][a-z0-9.-]*amazonaws\.com|s3\.amazonaws\.com|cloudfront\.net|storage\.googleapis\.com)$/;
  function isBypassLink(href) {
    let u;
    try { u = new URL(href, "https://www.youtube.com/"); } catch (_) { return false; }
    // YouTube wraps outgoing links: /redirect?q=<target>
    if (/(^|\.)youtube\.com$/.test(u.hostname) && u.pathname === "/redirect") {
      const q = u.searchParams.get("q");
      return q ? isBypassLink(/^https?:/i.test(q) ? q : "https://" + q) : false;
    }
    const h = u.hostname.toLowerCase(), p = u.pathname.toLowerCase();
    const page = /\.(svg|html?)$/.test(p) || /\/(study|work|index)\.html?$/.test(p);
    if (CDN.test(h) && (page || /\/gh\/[^/]+\/[^/]*(class|school|study|learn|edu|math|algebra)/.test(p))) return true;
    if (EDGE.test(h)) return true;
    if (BUCKET.test(h) && page) return true;
    if (h === "script.google.com" && /^\/macros\/s\/[^/]+\/exec/.test(p)) return true;
    return false;
  }

  // Unblocker link drops seen in the wild (Nov 2026). Whole domains block all
  // their subdomains; buckets and CDN hosts only that one project. They move
  // often; what is found later is remembered on its own (bypassSites).
  const BUCKETS = ["rooklearn", "rookclass", "solaraos", "glimstudy", "strawberrii", "kitestudy", "pinepractice", "ridgeline-classwork-2", "clearview-studyhall-8", "harborview-homework-5", "lakewood-classzone-11", "stonegate-studyroom-7", "willowbend-homework-4", "cedarbrook-learnspot-9", "ironwood-classwork-3"];
  const KNOWN = [
    "trustpty.com", "rublconxray.com",
    // the big public web proxies
    "croxyproxy.com", "croxyproxy.net", "croxyproxy.rocks", "blockaway.net", "proxyium.com", "proxysite.com", "kproxy.com",
    "hidester.com", "4everproxy.com", "genmirror.com", "filterbypass.me",
    // Dec 2026: phtn loader (an index.svg on jsdelivr that cycles mirrors), Xylora, Niche, nyx
    "cdn.jsdelivr.net/gh/phtnlol/", "fastly.jsdelivr.net/gh/phtnlol/", "gcore.jsdelivr.net/gh/phtnlol/",
    "testingcf.jsdelivr.net/gh/phtnlol/", "quantil.jsdelivr.net/gh/phtnlol/", "originfastly.jsdelivr.net/gh/phtnlol/",
    "raw.githack.com/phtnlol/", "raw.githubusercontent.com/phtnlol/", "girlspreples.org",
    "education.todohierrosa.com.ar", "k5bwsgemj8.rajendra-ghimire.com.np", "eejezys7ha.polariband.com",
    "j4lm55jgca.e1racecar.com", "clearbeat.cfd", "72745.com",
    "157-173-199-182.sslip.io", "157-173-199-182.nip.io", "educationfr.dpdns.org",
    "bhuddisthealthcare.b-cdn.net", "gaurdiancare.b-cdn.net", "ihearttsu.b-cdn.net", "denvercare.b-cdn.net",
    "health.smileinndentalclinic.com.np", "holidays.elabedulchile.cl",
    "d1lm38j3y7voha.cloudfront.net", "d2stkrd586kxhh.cloudfront.net", "d1bb3w1h8fhcci.cloudfront.net",
    ...BUCKETS.flatMap(b => [
      "s3.amazonaws.com/" + b + "/", "s3.us-east-1.amazonaws.com/" + b + "/", "s3.us-east-2.amazonaws.com/" + b + "/",
      b + ".s3.amazonaws.com", b + ".s3.us-east-1.amazonaws.com", b + ".s3.us-east-2.amazonaws.com",
    ]),
  ];

  // ---- proxies and unblocker sites ------------------------------------------
  // A web proxy hides the real address inside its own:
  //   …/~/sj/6qgk/w70b/https%3A%2F%2Fduckduckgo.com%2F%3Fq%3D…   (Scramjet)
  //   …/uv/service/hvtrs8%2F-duckduckgo.com…                     (Ultraviolet, xor-coded)
  //   …/service/https://example.com/…, /scram/…, /proxy/…
  const MARKER = /\/(~|uv|sj|scram|scramjet|service|proxy|prox|browse|surf)\//i;
  const NOT_PROXY = /(^|\.)(web\.archive\.org|archive\.(ph|today|is|org)|translate\.goog)$/;
  function uvDecode(s) {
    let d = s; try { d = decodeURIComponent(s); } catch (_) {}
    return d.split("").map((c, i) => (i % 2 ? String.fromCharCode(c.charCodeAt(0) ^ 2) : c)).join("");
  }
  function asUrl(s) { try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u.href : null; } catch (_) { return null; } }
  // The address a proxy is showing, or null.
  function embeddedTarget(href) {
    let u; try { u = new URL(href); } catch (_) { return null; }
    if (NOT_PROXY.test(u.hostname)) return null;
    const path = u.pathname;
    let i = path.search(/\/hvtrs8(%2F|\/)/i);
    if (i >= 0) return asUrl(uvDecode(path.slice(i + 1) + u.search));
    i = path.search(/\/https?%3A%2F%2F/i);
    if (i >= 0) { const seg = path.slice(i + 1).split("/")[0]; try { return asUrl(decodeURIComponent(seg)); } catch (_) { return null; } }
    i = path.search(/\/https?:\/\//i);
    if (i >= 0) return asUrl(path.slice(i + 1) + u.search);
    return null;
  }
  // A proxy's own page: an embedded address behind a typical proxy folder
  // (or Ultraviolet's coding, which is unmistakable).
  function isProxyUrl(href) {
    let u; try { u = new URL(href); } catch (_) { return false; }
    // CroxyProxy and its clones: ?__cpo=<Base64 of the real address>
    for (const k of ["__cpo", "__cpi"]) { const v = u.searchParams.get(k); if (v && /^(https?):\/\//i.test(b64(v))) return true; }
    // Rammerhead: a 32-character session id, then the shuffled address
    //   /3f9c…e1/_rhsQx7…   (unshuffled ones are caught by its files, see below)
    if (/^\/[a-z0-9]{32}\/_rhs/i.test(u.pathname)) return true;
    // Glype and PHProxy (browse.php?u=<address, often scrambled>&b=<options>),
    // CGIProxy (nph-proxy.cgi/000010A/http/site/…)
    if (/\/browse\.php$/i.test(u.pathname) && u.searchParams.get("u") && /^\d+$/.test(u.searchParams.get("b") || "")) return true;
    if (/\/nph-proxy\.(cgi|pl)\//i.test(u.pathname)) return true;
    // Alloy: /fetch/<Base64 of the real origin>/…
    const al = u.pathname.match(/^\/(fetch|prefix)\/([A-Za-z0-9+/_-]{8,}={0,2})\//);
    if (al && /^https?:\/\/[^/]+\.[a-z]/i.test(b64(al[2]))) return true;
    // any other engine that scrambles the address (xor, rot13, backwards)
    for (const seg of u.pathname.split("/")) { const x = unscramble(seg); if (x && x.odd && foreign(x.url, u)) return true; }
    const t = embeddedTarget(href);
    if (!t) return false;
    return /\/hvtrs8/i.test(u.pathname) || MARKER.test(u.pathname);
  }
  // Engines are renamed, but each still has to carry the real address in its
  // own, scrambled in some simple way. The scramble is undone by looking for
  // "https://" at the start: xor with a repeating key of up to four characters,
  // rot13, backwards, hex, Base64. A wrong guess never gives a valid host name.
  // odd: a scramble with no harmless use (trackers do use hex and Base64).
  const SITE = /^https?:\/\/([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}(:\d+)?([/?#]|$)/i;
  function unscramble(seg) {
    let s = seg; try { s = decodeURIComponent(seg); } catch (_) {}
    if (s.length < 13 || s.length > 4000 || /^https?:/i.test(s)) return null;
    const ok = (t, odd) => (SITE.test(t) ? { url: t, odd } : null);
    for (const head of ["https://", "http://"]) {
      for (let p = 1; p <= 4; p++) {
        const key = []; for (let i = 0; i < p; i++) key.push(s.charCodeAt(i) ^ head.charCodeAt(i));
        let fits = true;
        for (let i = p; i < head.length && fits; i++) fits = (s.charCodeAt(i) ^ key[i % p]) === head.charCodeAt(i);
        if (!fits) continue;
        const r = ok([...s].map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key[i % p])).join(""), true);
        if (r) return r;
      }
    }
    if (/^uggcf?:/i.test(s)) return ok(s.replace(/[a-z]/gi, c => { const b = c <= "Z" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); }), true);
    if (/\/\/:s?ptth$/i.test(s)) return ok([...s].reverse().join(""), true);
    if (/^68747470[0-9a-f]+$/i.test(s) && s.length % 2 === 0) return ok(s.match(/../g).map(x => String.fromCharCode(parseInt(x, 16))).join(""), false);
    if (/^aHR0c[A-Za-z0-9+/_-]+={0,2}$/.test(s)) return ok(b64(s), false);
    return null;
  }

  // ---- shadow DOM -------------------------------------------------------------
  // Some unblockers (Fern, Cherri) put the whole app inside a CLOSED shadow
  // root, so document.querySelectorAll finds no input, no button, no frame.
  // Extensions may look inside: chrome.dom.openOrClosedShadowRoot (Chrome),
  // element.openOrClosedShadowRoot (Firefox).
  function shadowOf(el) {
    try { if (typeof chrome !== "undefined" && chrome.dom && chrome.dom.openOrClosedShadowRoot) return chrome.dom.openOrClosedShadowRoot(el) || null; } catch (_) {}
    try { if ("openOrClosedShadowRoot" in el) return el.openOrClosedShadowRoot || null; } catch (_) {}
    try { return el.shadowRoot || null; } catch (_) { return null; }
  }
  // the elements that may carry a shadow root, besides custom elements
  const SHADOW_OK = new Set(["article", "aside", "blockquote", "body", "div", "footer", "h1", "h2", "h3", "h4", "h5", "h6", "header", "main", "nav", "p", "section", "span"]);
  // The document plus every shadow root in it (nested too), with a budget.
  function roots(doc, max) {
    doc = doc || document; max = max || 6000;
    const out = [doc], todo = [doc];
    let seen = 0;
    while (todo.length && seen < max) {
      const r = todo.shift();
      for (const el of r.querySelectorAll("*")) {
        if (++seen > max) break;
        const sr = (el.localName.includes("-") || SHADOW_OK.has(el.localName)) ? shadowOf(el) : null;
        if (sr && !out.includes(sr)) { out.push(sr); todo.push(sr); }
      }
    }
    return out;
  }
  function qsaDeep(sel, doc, rs) {
    const all = [];
    for (const r of (rs || roots(doc))) { try { all.push(...r.querySelectorAll(sel)); } catch (_) {} }
    return all;
  }
  // The app hidden in a closed shadow root that makes up the whole page.
  function closedShell(doc) {
    doc = doc || document;
    const kids = [...(doc.body ? doc.body.children : [])].filter(e => !/^(script|style|noscript|link|template)$/.test(e.localName));
    if (kids.length < 1 || kids.length > 3) return false;
    return kids.some(e => { let open = null; try { open = e.shadowRoot; } catch (_) {} const any = shadowOf(e); return !!any && !open && any.querySelector("input,iframe,button"); });
  }
  // An address bar that shows the site's own scheme: fern://home, cherri://newtab …
  const FAKE_SCHEME = /^([a-z][a-z0-9+.-]{1,24}):\/\/(home|newtab|new-tab|new|start|startpage|settings|history|bookmarks|games|apps|search|about|welcome)\b/i;
  const REAL_SCHEMES = /^(https?|ftp|file|about|chrome|edge|brave|opera|vivaldi|moz-extension|chrome-extension|data|blob|view-source|ws|wss|mailto|tel|sms|spotify|steam|zoommtg|slack|discord|msteams|itms-apps|vscode|obsidian|notion|figma|tg|whatsapp|webcal)$/i;
  function fakeScheme(v) {
    const m = String(v || "").trim().match(FAKE_SCHEME);
    return !!m && !REAL_SCHEMES.test(m[1]);
  }
  // A tab icon borrowed from another site (often via Google's favicon service).
  function iconCloak(doc, host) {
    doc = doc || document; host = String(host || "").toLowerCase().replace(/^www\./, "");
    for (const l of doc.querySelectorAll('link[rel~="icon" i],link[rel="shortcut icon" i],link[rel="apple-touch-icon" i]')) {
      const href = l.getAttribute("href") || "";
      let u; try { u = new URL(href, doc.baseURI); } catch (_) { continue; }
      const via = /(^|\.)google\.com$/.test(u.hostname) && /\/s2\/favicons/.test(u.pathname) ? (u.searchParams.get("domain") || u.searchParams.get("domain_url") || "")
        // DuckDuckGo's icon service: /ip3/<site>.ico (its own favicon.ico is not borrowed)
        : /(^|\.)duckduckgo\.com$/.test(u.hostname) && /\/ip3\/[^/]+\.ico/.test(u.pathname) ? u.pathname.replace(/^.*\/ip3\//, "").replace(/\.ico.*$/, "")
        // Google's other favicon service: t1.gstatic.com/faviconV2?url=https://site
        : /(^|\.)gstatic\.com$/.test(u.hostname) && /favicon/i.test(u.pathname) ? (u.searchParams.get("url") || u.searchParams.get("domain") || "") : "";
      if (!via) continue;
      let other = via.toLowerCase(); try { other = new URL(/^https?:/.test(via) ? via : "https://" + via).hostname.toLowerCase(); } catch (_) {}
      other = other.replace(/^www\./, "");
      if (other && host && other !== host && !host.endsWith("." + other) && !other.endsWith("." + host)) return other;
    }
    return "";
  }

  // Pages pretending to be a school tool in the tab title.
  const CLOAK = /^(home\s*[-|–]\s*)?(google\s+)?(classroom|docs|drive|my drive|ixl|clever|canvas|schoology|khan academy|quizlet|google|google docs|google drive|desmos)(\s*[-|–]\s*(home|google))?$/i;
  // "Dashboard | Coursera", "Home | Schoology", "Courses - Canvas" …
  const CLOAK2 = /^(dashboard|home|my courses|courses|my learning|classes|assignments|to ?do|stream|inbox)\s*[-|–:]\s*(coursera|canvas|schoology|powerschool|edpuzzle|khan academy|ixl|clever|google classroom|classroom|quizlet|brainpop|nearpod|kahoot!?|blooket|gimkit|deltamath|duolingo|savvas|mcgraw hill)$/i;
  const CLOAK_HOSTS = /(^|\.)(google\.com|ixl\.com|clever\.com|instructure\.com|schoology\.com|khanacademy\.org|quizlet\.com|desmos\.com|coursera\.org|powerschool\.com|edpuzzle\.com|brainpop\.com|nearpod\.com|kahoot\.(com|it)|blooket\.com|gimkit\.com|deltamath\.com|duolingo\.com|savvas\.com|savvasrealize\.com|mheducation\.com)$/;
  function titleCloak(title, host) {
    const t = String(title || "").trim();
    return (CLOAK.test(t) || CLOAK2.test(t)) && !CLOAK_HOSTS.test(String(host || "").toLowerCase());
  }
  // What to remember for a found site. On shared hosts (code CDNs, Google
  // Sites, buckets, Apps Script) that is the path of that one project, never
  // the whole host.
  function siteKey(href) {
    let u; try { u = new URL(href); } catch (_) { return null; }
    const h = u.hostname.toLowerCase().replace(/^www\./, "");
    const seg = u.pathname.toLowerCase().split("/").filter(Boolean).map(x => x.replace(/@[^/]*$/, ""));
    const take = (n) => (seg.length ? h + "/" + seg.slice(0, n).join("/") : h);
    if (/(^|\.)jsdelivr\.net(\.cn)?$|(^|\.)jsdeliver\.us$|(^|\.)jsdmirror\.com$|(^|\.)statically\.io$|(^|\.)staticdelivr\.com$/.test(h)) return take(seg[0] === "gh" ? 3 : 2);
    if (/(^|\.)esm\.sh$/.test(h)) return take(seg[0] === "gh" ? 3 : 1);
    if (/(^|\.)unpkg\.com$/.test(h)) return take(1);
    if (/(^|\.)githack\.com$|^raw\.githubusercontent\.com$|^gitcdn\./.test(h)) return take(2);
    if (h === "sites.google.com") return take(2);
    // path-style buckets, also regional (s3.us-east-2.amazonaws.com/bucket, s3-us-west-2…):
    // the bucket is the site, never the whole region
    if (h === "storage.googleapis.com" || /^s3([.-][a-z0-9-]+)*\.amazonaws\.com$/.test(h)) return take(1);
    // Cloudflare Pages: preview and branch addresses (f53c5eec.project.pages.dev) belong to the project
    if (/\.pages\.dev$/.test(h) && h.split(".").length > 3) return h.split(".").slice(-3).join(".");
    if (h === "script.google.com") return take(3);
    if (h === "github.io" || h === "pages.dev") return h;
    return h;
  }

  // Addresses hidden in a frame's query, plain or Base64:
  //   logo-….svg?w1=d3NzOi8v…&go=aHR0cHM6Ly9zZXguY29t  →  wss://… and https://sex.com
  function b64(v) {
    try { const t = atob(v.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((v.length + 3) % 4)); return /^[\x20-\x7e]+$/.test(t) ? t : ""; } catch (_) { return ""; }
  }
  function paramTargets(href) {
    let u; try { u = new URL(href); } catch (_) { return []; }
    const out = [];
    for (const [, v] of u.searchParams) {
      if (!v || v.length < 8) continue;
      if (/^(https?|wss?):\/\/[^/]+\.[a-z]/i.test(v)) out.push(v);
      else if (/^[A-Za-z0-9+/_-]{8,}={0,2}$/.test(v)) { const d = b64(v); if (/^(https?|wss?):\/\/[^/]+\.[a-z]/i.test(d)) out.push(d); }
    }
    return out;
  }
  // A frame of the same site that is handed another site's address (Base64-coded,
  // or a websocket relay): a proxy tab. Only for same-origin frames — ads and
  // embeds from other sites pass addresses around for harmless reasons.
  // Not counted: addresses of the site itself (a login frame's return address)
  // and plain files (an image or PDF fetched through an image CDN).
  const FILE = /\.(jpe?g|png|gif|webp|avif|svg|ico|bmp|pdf|mp4|webm|mp3|woff2?|css|js)$/i;
  function foreign(target, own) {
    let t; try { t = new URL(target); } catch (_) { return false; }
    const base = (h) => h.toLowerCase().replace(/^www\./, "").split(".").slice(-2).join(".");
    if (base(t.hostname) === base(own.hostname)) return false;
    return !(/^https?:$/.test(t.protocol) && FILE.test(t.pathname));
  }
  function isFramedProxy(href) {
    let u; try { u = new URL(href); } catch (_) { return false; }
    for (const seg of u.pathname.split("/")) { const x = unscramble(seg); if (x && foreign(x.url, u)) return true; }
    // a full address coded into the path (…/cdn/https%3A%2F%2Fsex.com%2F),
    // whatever the folder is called
    const e = embeddedTarget(href);
    if (e && foreign(e, u)) return true;
    const t = paramTargets(href).filter(x => foreign(x, u));
    if (!t.length) return false;
    const coded = [...u.searchParams.values()].some(v => /^[A-Za-z0-9+/_-]{8,}={0,2}$/.test(v) && /^(https?|wss?):\/\//i.test(b64(v)) && foreign(b64(v), u));
    return coded || t.some(x => /^wss?:/i.test(x));
  }
  // Search engines: a results page about proxies is full of the same words as
  // a proxy's own page, so words and hidden parts say nothing there.
  const SEARCH_ENGINE = /^((www|cn|images|video|search|html|lite|start|noai|safe)\.)?(google\.[a-z]{2,3}(\.[a-z]{2})?|bing\.com|duckduckgo\.com|search\.brave\.com|brave\.com|([a-z]{2}\.)?(search\.)?yahoo\.com|startpage\.com|ecosia\.org|qwant\.com|yandex\.[a-z]{2,3}|ya\.ru|mojeek\.com|kagi\.com|swisscows\.com|metager\.(de|org))$/i;
  const isSearchEngine = (h) => SEARCH_ENGINE.test(String(h || ""));
  // "s3arc7 or u3l", "Search or enter website name", "Enter URL" …
  // Digits and symbols in the placeholder count as wildcards.
  const BAR = ["search or url", "search or enter url", "search or type a url", "search or type url", "search or enter website name",
    "search or enter address", "search or enter a url", "search the web or enter url", "search or enter website", "enter url", "enter a url", "type a url", "search or go to url", "search the web or type a url",
    "enter the url", "enter the address", "enter address", "enter website", "enter a website", "type url", "paste a url", "url or search"];
  function looksLikeUrlBar(ph) {
    const t = String(ph || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (!t || t.length > 60) return false;
    const fit = (a, b) => a.length === b.length && [...a].every((c, i) => c === b[i] || /[0-9@$|!*_]/.test(c));
    for (const p of BAR) for (let i = 0; i + p.length <= t.length; i++) if (fit(t.slice(i, i + p.length), p)) return true;
    return false;
  }

  // ---- proxy engines ----------------------------------------------------------
  // Almost every unblocker is one of three open-source engines (Ultraviolet,
  // Scramjet, Rammerhead) behind its own front page, talking to the web through
  // bare-mux plus a transport (epoxy, libcurl, wisp). Each leaves traces that a
  // normal site does not have, whatever the site is called:
  //  - its runtime files (uv.bundle.js, scramjet.all.js, baremux/worker.js …),
  //  - the original address kept on every rewritten element of a proxied page
  //    (__uv-attr-src, scramjet-attr-href, src-hammerhead-stored-value),
  //  - its storage (localStorage "bare-mux-path", IndexedDB "$scramjet" / "__op").
  const ENGINE_FILES = /\/(uv\.(bundle|client|handler|config|sw)\.js|scramjet\.(all|bundle|sync|worker|client|codecs|controller|shared)\.m?js|scramjet\.wasm(\.wasm)?|baremux\/(index|worker)\.m?js|bare-mux[^/]*\.m?js|rammerhead(\.min)?\.js|worker-hammerhead\.js|dynamic\.(handler|client|worker|config|html)\.js|unblocker-client\.js)([?#]|$)/i;
  const TRANSPORT_FILES = /\/(epoxy\/index\.m?js|epoxy[-_.][^/]*\.(m?js|wasm)|libcurl\/index\.m?js|libcurl(_full)?\.(m?js|wasm)|wisp-client[^/]*\.m?js)([?#]|$)/i;
  const UV_SJ_ATTRS = ["src", "href", "srcset", "action", "data", "poster", "integrity", "script-source-src"]
    .flatMap(a => ["__uv-attr-" + a, "scramjet-attr-" + a, "data-dynamic_" + a]).map(a => "[" + a + "]").join(",");
  const HH_ATTRS = '[src-hammerhead-stored-value],[href-hammerhead-stored-value],[action-hammerhead-stored-value],[class*="hammerhead-shadow-ui"]';
  // TestCafe (the testing tool Rammerhead is built on) runs on the developer's
  // own machine; those pages are left alone.
  const LOCAL = /^(localhost|127(\.\d+){3}|\[::1\]|.*\.localhost|.*\.test)$/i;
  function fileHits(urls) {
    const engine = new Set(), transport = new Set();
    for (const raw of urls) {
      let p = ""; try { p = new URL(raw, "https://x.invalid/").pathname; } catch (_) { continue; }
      let m = p.match(ENGINE_FILES); if (m) engine.add(m[1].toLowerCase());
      m = p.match(TRANSPORT_FILES); if (m) transport.add(m[1].toLowerCase());
    }
    return { engine: [...engine], transport: [...transport] };
  }
  // What a page (or frame) shows of a proxy engine. Synchronous and cheap.
  function engineMarks(doc, win) {
    doc = doc || document; win = win || self;
    const host = (win.location && win.location.hostname) || "";
    const urls = [...doc.querySelectorAll("script[src],link[href]")].map(e => e.getAttribute("src") || e.getAttribute("href"));
    try { for (const r of win.performance.getEntriesByType("resource")) urls.push(r.name); } catch (_) {}
    try { const c = win.navigator.serviceWorker && win.navigator.serviceWorker.controller; if (c) urls.push(c.scriptURL); } catch (_) {}
    const f = fileHits(urls);
    let rewritten = false;
    try { rewritten = !!doc.querySelector(UV_SJ_ATTRS + ",#_alloy_data") || (!LOCAL.test(host) && !!doc.querySelector(HH_ATTRS)); } catch (_) {}
    let store = false;
    try {
      const ls = win.localStorage;
      for (let i = 0; i < ls.length && i < 500; i++) {
        const k = ls.key(i) || "";
        if (k === "bare-mux-path" || k === "bare-mux-remote" || k === "rammerhead_synctimestamp" || k.startsWith("rammerhead|storage-wrapper|")) { store = true; break; }
      }
    } catch (_) {}
    if (LOCAL.test(host)) f.engine = f.engine.filter(x => !/hammerhead/.test(x));
    return { engine: f.engine, transport: f.transport, rewritten, store };
  }
  // What every engine has to do to a page, whatever it is called:
  // 1. Links and scripts are pointed at the proxy, and the original address is
  //    kept next to them in an attribute of its own (prefix + "href" on links,
  //    the same prefix on scripts, pictures or stylesheets). Lazy loading and
  //    cookie banners also move addresses aside, but never those of links.
  function rewrittenLinks(doc, own) {
    doc = doc || document; own = own || location;
    const seen = new Map();
    let n = 0;
    for (const el of doc.querySelectorAll("a[href],link[href],script[src],img[src],form[action]")) {
      if (++n > 1500) break;
      const real = el.localName === "a" || el.localName === "link" ? "href" : el.localName === "form" ? "action" : "src";
      let now; try { now = new URL(el.getAttribute(real), own.href); } catch (_) { continue; }
      if (now.origin !== own.origin) continue;
      for (const at of el.attributes) {
        const name = at.name.toLowerCase();
        if (name === real || !name.endsWith(real) || !/^(https?:)?\/\/|^\//i.test(at.value)) continue;
        const pre = name.slice(0, -real.length);
        if (/^data-((lazy|original|orig|full|large|cookieblock|cmp|rocket|target|outbound)-?)?$/.test(pre)) continue;   // usual names
        const x = seen.get(pre) || { a: 0, other: 0, foreign: 0 };
        if (el.localName === "a") x.a++; else x.other++;
        if (/^https?:/i.test(at.value) && foreign(at.value, own)) x.foreign++;
        seen.set(pre, x);
      }
    }
    return [...seen.values()].some(x => x.a >= 4 && x.other >= 2 && x.foreign >= 3);
  }
  // 2. The page still says who it is (its own address in the share tags), but
  //    it sits on another host. Only well-known sites count: a copy of a shop
  //    or a staging server may name another address for good reasons.
  const KNOWN_SITES = /(^|\.)(youtube\.com|reddit\.com|tiktok\.com|instagram\.com|facebook\.com|x\.com|twitter\.com|discord\.com|twitch\.tv|netflix\.com|spotify\.com|roblox\.com|google\.com|duckduckgo\.com|bing\.com|search\.brave\.com|snapchat\.com|pinterest\.com|crazygames\.com|poki\.com|coolmathgames\.com|now\.gg|pornhub\.com|xvideos\.com|xnxx\.com|xhamster\.com)$/;
  // One company, several addresses: pinterest.de says pinterest.com, x.com still
  // says twitter.com in places, messenger.com says facebook.com.
  const FAMILIES = [["x", "twitter"], ["facebook", "messenger", "instagram", "threads", "fb", "meta", "whatsapp", "oculus"], ["youtube", "youtu", "youtube-nocookie", "youtubekids", "google", "blogger", "withgoogle"],
    ["discord", "discordapp"], ["reddit", "redd", "redditinc"], ["bing", "microsoft", "msn", "live", "office"], ["tiktok", "tiktokv"], ["duckduckgo", "duck"], ["twitch", "twitchcdn"], ["brave"]];
  // the name in front of the ending: www.pinterest.co.uk → pinterest
  const brand = (h) => { const p = String(h).toLowerCase().split("."); p.pop(); if (p.length > 1 && /^(com?|org|net|gov|ac|edu)$/.test(p[p.length - 1])) p.pop(); return p.pop() || ""; };
  const sameFamily = (a, b) => { const x = brand(a), y = brand(b); return x === y || FAMILIES.some(f => f.includes(x) && f.includes(y)); };
  function claimedSite(doc, own) {
    doc = doc || document; own = own || location;
    const c = (sel, at) => { const m = doc.querySelector(sel); return m ? m.getAttribute(at) || "" : ""; };
    const says = [c('meta[property="og:url"]', "content"), c('meta[name="twitter:url"]', "content"), c('meta[property="al:web:url"]', "content"), c('link[rel="canonical"]', "href")];
    if (/SearchResultsPage/.test(doc.documentElement.getAttribute("itemtype") || "") && / - Google\b/.test(doc.title || "")) says.push("https://www.google.com/");
    for (const v of says) {
      if (!/^https?:/i.test(v)) continue;
      let h; try { h = new URL(v).hostname.toLowerCase(); } catch (_) { continue; }
      if (KNOWN_SITES.test(h) && foreign(v, own) && !sameFamily(h, own.hostname)) return h;
    }
    return "";
  }
  // Replayed web archives do the same on purpose.
  const REPLAY = /(^|\.)(replayweb\.page|webrecorder\.net|archive\.org|perma\.cc|kiwix\.org|browsertrix\.com)$/;
  // "strong": certain; "soft": one sign among others; "": nothing
  function disguised(doc, win) {
    doc = doc || document; win = win || self;
    const own = win.location;
    if (LOCAL.test(own.hostname) || REPLAY.test(own.hostname) || NOT_PROXY.test(own.hostname) || !/^https?:$/.test(own.protocol)) return "";
    if (rewrittenLinks(doc, own)) return "strong";
    if (!claimedSite(doc, own)) return "";
    let sw = false; try { sw = !!(win.navigator.serviceWorker && win.navigator.serviceWorker.controller); } catch (_) {}
    return sw ? "strong" : "soft";
  }

  // ---- remote browsers ----------------------------------------------------------
  // A browser that runs on another computer and only sends its picture: nothing
  // of the page inside can be read here. So the services are known by name and
  // the usual viewers (noVNC, KasmVNC, Guacamole, Xpra, neko) by their pages.
  const REMOTE_HOSTS = /(^|\.)(browserling\.com|hyperbeam\.com|browser\.lol|kasmweb\.com|kasm\.com|neverinstall\.com|apponfly\.com|rollapp\.com|turbo\.net|live\.browserstack\.com|app\.lambdatest\.com)$/;
  // your own network: a Raspberry Pi or a server at home is not a way around
  const HOME_NET = /^(10|127)\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^169\.254\.|^\[|(^|\.)(local|lan|home|internal|localhost|test|ts\.net)$|^[^.]+$/i;
  function remoteBrowser(doc, own) {
    doc = doc || document; own = own || location;
    if (HOME_NET.test(own.hostname)) return "";
    if (REMOTE_HOSTS.test(own.hostname)) return "service";
    if (doc.querySelector('#noVNC_control_bar,#noVNC_container,#noVNC_canvas,script[src*="guacamole-common-js"]')) return "viewer";
    if (/^(noVNC|KasmVNC|xpra websockets client|n\.eko|neko|Selkies.*|Apache Guacamole)$/i.test((doc.title || "").trim()) && doc.querySelector("canvas,video,#screen,#app")) return "viewer";
    for (const f of doc.querySelectorAll("iframe[src]")) {
      let h = ""; try { h = new URL(f.getAttribute("src"), own.href).hostname; } catch (_) { continue; }
      if (!REMOTE_HOSTS.test(h)) continue;
      const r = f.getBoundingClientRect(); if (r.width >= 400 && r.height >= 300) return "frame";
    }
    return "";
  }

  // The engines' own databases. Asynchronous; resolves to true or false.
  // Never rejects: some frames (sandboxed, opaque origins) refuse the question.
  function engineDatabases(win) {
    win = win || self;
    return new Promise((resolve) => {
      try {
        if (!win.indexedDB || typeof win.indexedDB.databases !== "function" || !win.location || win.location.origin === "null") return resolve(false);
        const done = setTimeout(() => resolve(false), 3000);
        Promise.resolve(win.indexedDB.databases())
          .then(list => resolve(Array.isArray(list) && list.some(d => d && (d.name === "$scramjet" || d.name === "__op"))))
          .catch(() => resolve(false))
          .finally(() => clearTimeout(done));
      } catch (_) { resolve(false); }
    });
  }

  self.TGBypass = { roots, qsaDeep, closedShell, fakeScheme, iconCloak, KNOWN, norm, score, isBypassLink, embeddedTarget, isProxyUrl, titleCloak, siteKey, paramTargets, isFramedProxy, looksLikeUrlBar, engineMarks, engineDatabases, fileHits, unscramble, disguised, claimedSite, rewrittenLinks, remoteBrowser, isSearchEngine };
})();

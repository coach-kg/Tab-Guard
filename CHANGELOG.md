# Changelog

## 1.56.0
- Choose the logo in the settings: the blue one as before, a pixel turtle, or a tea bag in three versions. A click shows it in the browser bar right away.

## 1.55.2
- Tidying up in two columns is calmer. When a tab goes, only its own column moves up. The columns may differ by one; if it would become two, the tab beside the gap comes across first and its column moves up instead. No tab moves more than one place.
- A tab you bring back takes its old place again.

## 1.55.1
- What you type in the pause or in the question before a YouTube video stays there. Sites with single-key shortcuts took the letters for commands and could even keep them out of the field.

## 1.55.0
- Eight breathing pictures for the pause, live in the settings. Tick one or more; several take turns. Tea is the default: its scent rises as you breathe in, and you blow the steam aside as you breathe out.
- The words below (“breathe in”, “hold”, “breathe out”) show for the first breath only. In the settings you can have them always or never. Nothing moves when they go.
- The warm pause has a plain background without the landscape. Plants and tea keep their natural colours in the dark blue look.

## 1.54.0
- The pause on websites is redrawn, in two looks to choose from in the settings: calm with the landscape of the hour, or dark and plain.
- Breathing is now a soft light that opens and closes, instead of a dial with marks.
- The waiting room has its moon and landscape back, and the introduction its calm look.
- Tab page: “Include private tabs” sits right on the page. If the browser doesn't allow private windows yet, it says how.
- Steam and stars keep moving when you switch filters or views.
- Lines break better in all five languages: short texts are balanced, a new sentence no longer leaves its first word alone at the end of a line, and numbers stay with their unit.
- The popup says more clearly when and why the protection can't be loosened.

## 1.53.2
- The popup has its calm look back: warm tones, one lit button, and the landscape that follows the hour. A small spiral marks the scroll intensity.

## 1.53.1
- Tab Guard's dark look is back on the block pages, pauses, popup and introduction. The landscape belongs to the tab page alone.
- Texts speak of your decision again: “just as you set it up”, “You put … on your blocklist”. The softer, longer questions are back, and the emergency way is in plain sight.
- The pause on websites is a pop-up again, with a new breathing dial: its marks rise as you breathe in, hold, and sink as you breathe out.
- Pauses on websites use Atkinson too, and headlines are bold again.

## 1.53.0
- The whole app now has the calm look of the tab page: block pages, waiting room, pauses on websites, popup, introduction and settings. One question, one lit button, and a landscape that follows the hour.
- Block pages and pauses light up the way out. Why a site is blocked and how to undo it is behind “More”.
- Popup: the site comes first, zeros and rows without news are gone, and the lit button is the one that helps right then.
- Tab page: once everything is sorted, “Done” ends it. Installed apps (PWAs) and pop-up windows are no longer listed or closed.
- “Bring back” shows itself right after closing and later on hover, without an underline.
- Headlines use the app's own Atkinson again, a hair stronger. Line icons replace emoji in the settings.
- Clearer texts, above all in German.

## 1.52.1
- Fixed: bringing tabs back now shows them in the list at once, also while they are still loading, and what you had kept stays kept.
- Private tabs can be shown on the tab page too (new setting, off by default; the browser must allow Tab Guard in private windows). They come back in a private window only, and their addresses are kept in memory, never on disk.
- A tea bowl on a wooden saucer, a moon with its real seas and a soft shadow line, scattered stars that stay clear of the text, and headlines in Atkinson Hyperlegible Next.
- New design log with pictures of every version: docs/design.

## 1.52.0
- The tab page is redrawn, calmer: no boxes around every row, one warm colour for the one main button, and a quiet landscape that follows the hour (day, dusk, night, dawn).
- Drag a tab onto the shelf to keep it, or tap it. Swipe a tab left or right, with the mouse, a finger or two fingers on the trackpad, to close just this one. Dragging a kept tab off the shelf puts it back.
- Sites show their own icon, grey in the list and in colour once kept. Chrome reads them from the browser's own store (new permission “favicon”, without a new warning); nothing is loaded from the web.
- Three views: one list, two columns, or by window and tab group with a line around what belongs together. Filters, views and the tick box for trusted sites appear only when there is something to choose.
- The moon of the evening shows its real phase.

## 1.51.4
- Tab bedtime, the page after closing: calmer, with only the greeting, the number of tabs and the tabs themselves. The next morning it says “Welcome” and leaves out what was only of use in the evening.
- Opening one of your tabs no longer closes that page: the others stay in reach until you have visited all of them. “Open all” is new. The page also survives a reload or a restart of the browser, and opens a tab again if it is gone.

## 1.51.3
- Fixed: Shorts could keep playing behind Tab Guard’s block page, because YouTube starts a paused video again. Nothing plays behind it any more.
- Fixed: a Short opened by a click inside YouTube was not blocked, only one opened directly.
- Fixed: after you revealed one short video, all following ones in the same player were shown too. And a normal video that came after a short one stayed blurred.

## 1.51.2
- The tick boxes (“Trusted sites stay open” on the tab bedtime page, “Always normal on this site” in the popup) match the dark pages instead of showing the browser’s white box, and so does the scroll bar there.
- Fixed: “Trusted sites stay open” ignored the built-in trusted sites as long as you had never saved your own list. Those tabs were closed with the others.

## 1.51.1
- Fixed (from 1.51.0): a site with several addresses of its own, such as pinterest.de and pinterest.com or x.com and twitter.com, could be taken for a proxy and blocked. Sister addresses now count as one site, and this sign no longer overrides your trusted sites.
- Fixed: DuckDuckGo stayed blocked after an old false alarm, because its entry was still on the list. Search engines are no longer put on the lists of recognised sites, and old entries are removed at the start. Your own blocklist still applies to them.
- Settings on a phone, also with a large font: buttons wrap and fill the row, number fields sit next to their label, everything is easier to tap, and jumping to a section no longer hides its heading. The popup and the introduction fit narrow screens too.

## 1.51.0
- **Proxies are recognised by what they do, not only by name.** An engine can be renamed, but it still has to carry the real address and rewrite the page. Tab Guard now undoes simple scrambles in the address (xor, rot13, backwards, hex, Base64), notices when links and scripts are pointed at the site itself while their original address is kept next to them, and notices when a page served through a service worker says it is YouTube, Reddit, Google or another well-known site. Replayed web archives and development servers are left alone.
- **Block remote browsers** (Settings → Content filter, off until you turn it on): browsers that run on another computer and only send their picture, such as Browserling, Hyperbeam or a noVNC, KasmVNC, Guacamole or Xpra viewer. Trusted sites and your own network stay open.
- **The proxy scout’s finds are built in**, as hashes only. The list is updated with each release; Tab Guard fetches nothing.
- The big public web proxies (CroxyProxy, Proxyium, ProxySite and others) are closed before they load.
- Fixed: searching Bing for “proxy” could take Bing itself for a proxy and block it. Search engines are no longer judged by their words, and an entry left over from this is ignored.

## 1.50.0
- **Rules on detours too** (Settings → Blocklist, off until you turn it on). When a site is opened through Google Translate, AMP, a web archive, a proxy script or an address coded into another one, the rules of the real site apply: blocklist, imported lists, content filter, waiting room and tab brake. The same goes for alternative front ends such as Redlib, Invidious and Nitter, recognised by name or by what the page says about itself. Trusted sites and the targets of your own redirects stay open. The block page says which way you came.
- **Nothing is forgotten when the browser puts Tab Guard to sleep.** A running wait in the waiting room, the rest after a pause, active minutes and the guard against doubled block tabs were lost after about 30 idle seconds. They now survive (in memory, until the browser closes).
- An adult page or proxy opened through Google Translate is remembered under its own address. Before, the translator itself landed on the list.
- Two more proxy scripts are recognised by their address (Glype’s browse.php, CGIProxy’s nph-proxy).

## 1.49.0
- **Tab bedtime, new page.** Tap a tab and it lands in the tray (for tomorrow, or to keep open during the day). Filters show all open tabs, the duplicates or the tabs not used lately. The buttons stay at the bottom and say what they do: “Close all tabs (12)”, “Close duplicate tabs (1)”, “Close tabs not used lately (4)”. Closing animates; the result shows before and after, and the kept tabs open with one tap (the page then closes). The last line of the window says how many tabs were closed, with “Bring back”. Clearer German throughout (“geöffnet”, “geschlossen”). The popup button has no number any more.
- **“Pause grey” replaces the reveal button.** A pause icon and exact text: “Pause grey” (or “Pause blur”), “Pause in 3”, then “Grey again in 20 s” while the page is in colour. The button keeps one width, so the countdown never makes it jump, and you can drag it somewhere else.
- **Video brake for YouTube** (Settings → Video brake, every part off until you turn it on): hide recommendations, end cards off, autoplay off; “Instead of the next video” with your own list (a sentence or a link; three at a time, the same three for two days, “Other suggestions” once a day, “Add something” right there); a skip button at the start (chapter 2, else where the “most replayed” curve rises) or skipping the intro on its own; stopping before the end screen; “Still with it?” in long videos, never for music; one question at the first video of a session; videos per day. A video counts after 30 seconds seen with sound; 30 minutes of one video, even in pieces, take it out again; music never counts. Switching a part off, or allowing more videos, waits an hour.
- Block pages: small text has enough contrast now, and the buttons are 44 px high.
- Smaller package: the translations are one dictionary per language (unused texts removed), and the unused italic font is gone.

## 1.48.0
- **“Tidy up tabs” in the popup.** The tab bedtime page any time of day: pick what stays open and close the rest, the duplicates or the unused tabs. During the day there is no limit on how many stay. Off unless you turn it on (Settings → Tab bedtime → “Tidy up tabs” button in the popup); it works even with the evening page switched off.

## 1.47.0
- **Tab bedtime (Tab-Feierabend).** After a time you choose, a calm page opens in a new tab at your next tab switch, once a night. It lists your open tabs. Keep a few for tomorrow (none or one is nicest) and close the rest with one press, or just the duplicates, or the tabs you haven't looked at for days, or leave them all open. Pinned tabs always stay, trusted sites if you like; private tabs are never listed. Closed tabs can be opened again until the next tab bedtime (at most 7 days). Moon or tea in the middle: the fuller the moon, the more often the moon. Off unless you turn it on (Settings → Tab bedtime); "Try it now" opens the page at once.

## 1.46.1
- A proxy found on a regional S3 address (`s3.us-east-2.amazonaws.com/bucket`) is remembered by its bucket. Before, the whole region's address was remembered, which would block every bucket there.
- A proxy found on a Cloudflare Pages preview (`f53c5eec.project.pages.dev`) is remembered for the project, so the next preview address is caught too.

## 1.46.0
- **Redirect rules for one page or a part of a site.** `actualized.org/insights > …` takes only exactly that page. `actualized.org/insights/* > …` takes that page and everything below it. `reddit.com > safereddit.com` still takes the whole site and carries the path along. (In 1.45.3 a rule with a path also took everything below it; add `/*` for that now.)
- **Redirects with a path also apply on trusted sites.** A rule for one page is a deliberate choice, so it wins over the trusted list. A rule for a whole site still leaves trusted sites alone.

## 1.45.3
- **Redirects can name a path.** `actualized.org/insights > read.readwise.io/…` redirects only that part of the site. Before, the path was dropped and the rule took the whole site.
- Each redirect now runs once. Before, the tab was replaced a second time after it had arrived, so the redirect page showed twice.

## 1.45.2
- **Still pictures no longer raise the pressure.** Every .webp and .gif counted as moving media, so looking at a page of still WebP pictures (card decks, shops, photos) kept adding points. Tab Guard now reads the first bytes of the file and counts only pictures that are animated.
- **DuckDuckGo is no longer taken for a proxy.** Its own tab icon was read as an icon borrowed from another site, and “CNAME cloaking protection” counted as tab cloaking. Both are fixed.

## 1.45.1
- Scrolling the settings menu to its end no longer scrolls the settings next to it.
- The dropdowns on the welcome page have the same arrow as the settings, with room on the right.
- Two notes in the settings are plain sentences now (language, read-only mode).

## 1.45.0
- **One block page instead of dozens.** Some unblockers open new tabs again and again, and each one became a block page (5 to 70 tabs on Firefox for Android). Now one block page per site is enough. Further tabs for the same site within a minute are closed, and at most three replacement tabs open in 30 seconds.
- **More known unblockers:** the phtn loader (an index.svg on jsdelivr that cycles through mirrors), Xylora, Niche (including sites on sslip.io and nip.io addresses) and nyx buckets on S3 us-east-2.
- **Clearer English texts** in the settings, pages and notes, and a new store description in English and German.

## 1.44.0
- **Feed brake holds on Instagram.** Instagram loads more posts whenever you get near the end of the page. Held posts take no space, so you were always near the end, and it kept loading in the background (a saved feed had 426 posts waiting behind one button). While a full page waits, Tab Guard now keeps the end of the page away: scrolling stops at the button, and the site stops loading until you press it. Works for any feed that loads this way, without knowing its HTML.
- A slot that only shows the site's loading spinner no longer counts as a post.

## 1.43.0
- **Learned sites go to Touch Grass for Mac, and back.** With “Connect with Touch Grass” on and Touch Grass 60 or later, Tab Guard shares the names of the sites on its lists (caught proxies, learned adult sites, your blocklist) at most once a minute, so the Mac's network guard blocks them in every app. What the Mac's own check finds comes back into Tab Guard's lists, only into protections that are on, and a site you removed never comes back. Only host names, only on this computer. Details: [docs/touch-grass.md](docs/touch-grass.md#what-tab-guard-sends).

## 1.42.0
- **Unblockers that hide in a closed shadow root** (Fern, Cherri): Tab Guard now looks inside shadow roots, closed ones too, so their address bar, buttons and frames count again. Before, such a page looked empty to Tab Guard.
- **New signs of an unblocker:** an address bar showing the site's own scheme (`fern://home`, `cherri://newtab`), a tab icon borrowed from another site (for example through Google's favicon service), and titles like “Dashboard | Coursera” on a site that isn't Coursera.

## 1.41.1
- Unblocker detection knows “Fern” and “Cherry” (only together with words like proxy, unblocked or links, so “fern plant care” stays fine).

## 1.41.0
- **German texts reworked.** One word per meaning: the tab brake now says “ausgebremst” instead of “gesperrt”, the settings lock is “Einstellungsschutz”, “Warteraum” everywhere, buttons start with a capital letter, one kind of dash, no English words where German has one. Loosening always reads “Lockerung gilt in einer Stunde”. The previous German wording, key by key: [docs/texts-before-1.41.md](docs/texts-before-1.41.md).
- **Block and cooldown pages:** two new buttons under the question: “Back to your last tab” (only when there is one that isn’t a block page) and “Take a break” (five minutes, right on the page).

## 1.40.1
- Firefox for Android: the switch “Connect with Touch Grass” can be turned off again, and shows why it can’t reach Touch Grass.
- Known proxy and unblocker link drops are blocked while the content filter is on.
- A setting saved while Tab Guard was just waking up could be lost until the next restart. Fixed.

## 1.40.0
- **Touch Grass for Android.** “Connect with Touch Grass” now also works in Firefox for Android. There it asks to reach `127.0.0.1` (the phone itself) instead of native messaging. While a page is open, Tab Guard tells Touch Grass every 15 seconds that it runs, whether it may run in private tabs and whether it is paused; nothing leaves the phone. Touch Grass can then allow Firefox only with Tab Guard. Setup: [docs/touch-grass.md](docs/touch-grass.md#android-firefox-only-with-tab-guard).

## 1.39.3
- Waiting room: the heading takes turns between “Auf dem Weg zu …” and “Willst du zu …?” (EN: “On your way to …” / “Do you want to go to …?”) instead of “… öffnet gleich”, which sounded as if the site would open by itself.

## 1.39.2
- The lost-code warning no longer points to reinstalling.

## 1.39.1
- Content filter lock with a trusted person: setting it up and showing the code now say plainly that a lost code means the filter stays on for good. There is deliberately no way around it.

## 1.39.0
- **Content filter lock.** An optional lock just for the content filter, set up with a few tiles: open it with a long passphrase you type by hand (40–200 characters), with a code only a trusted person has, or not at all before a date or for 7–365 days. With the lock on, the filter can't be switched off: there is only a break of 30 min, 1 h or 2 h, which can start 21 hours after asking, needs the unlock and an answer to “what do you need it for right now?”, sends a reminder every 30 minutes, and ends by itself. Removing the lock follows the same path. The form, the inspector or a settings file can't switch the filter off or remove the lock.

## 1.38.0
- **Block a site for a while.** “Block this site” in the popup now asks for how long: 1 hour, until tomorrow's day start (05:00 by default), or for good (the blocklist). Open tabs of the site switch to the block screen right away. A temporary block also holds during a pause, can't be lifted early and has no emergency access; when it runs out, the block screen shows the way on.

## 1.37.4
- Stimulus dimmer: a live preview shows normal, grey, half and full blur at the strength you set.
- Dragging the thresholds in the chart no longer selects text.
- A page that keeps asking “Leave site?” is closed with a second try if the first one didn't take.

## 1.37.3
- Pressure chart: each step of the example is numbered on the curve and explained below (minute, what happened, points). It says plainly that a pause or lock itself also raises the pressure. Drag the dashed lines in the chart to move where grey, blur and block begin.
- Settings inputs fit the dark theme: dropdowns with an accent chevron and proper spacing, time fields with an accent clock and a dark picker, number fields with small accent steppers.
- Settings lock: the field you type in uses the same font, size and spacing as the code shown above it, so the two are easy to compare.

## 1.37.2
- **Stimulus dimmer, explained:** an example chart drawn with your settings (how scrolling, tab pauses and lingering raise the pressure, where grey, blur and block begin, how it cools off), the points each behaviour adds, and the half-life. New setting: how strongly behaviour counts (gentle · normal · strict); gentler waits an hour.
- Waiting room: “free for 15 minutes” now says what it means: no new wait for 15 minutes.
- Introduction: language switch in the top bar; language menus show flags.
- Number fields no longer hide their value behind spinner arrows.
- Side list in the settings: the current section is marked with a thin straight line, no rounded box.

## 1.37.1
- Store texts name no other products any more (the Chrome Web Store had flagged the list of search engines as keyword spam).
- New store screenshots in English and German, from the current version: intention, detection, calmer pages, waiting room, rules and privacy.
- Calm view in the popup: “Calm view · everywhere” and “Leave this site out”, so it's clear the switch is an exception for the open site.
- No more “Uncaught (in promise)” in the console on pages with sandboxed frames: the proxy database check never rejects and only runs in frames of the same site.
- Waiting room: no spell-check underline in the question field.

## 1.37.0
- **Waiting room for sites.** Sites on this list open only after a short wait (20 s by default) on a calm page with one question: what for? Then they stay free for a while (15 min). The wait is timed in the background, so it can't be skipped in the inspector. Applies during a pause too; removing a site or shortening the wait takes effect after an hour.
- **Introduction** after installing, in four steps: what Tab Guard does, trusted sites and streaming services, content filter and waiting room, settings lock. It can be opened again from the settings; then loosening choices wait an hour as usual.
- **Several imported lists.** Add as many Cold Turkey or hosts files as you like; each one is listed with its counts and can be removed on its own (after an hour) or kept after all. The lists live in Tab Guard: deleting the file on your computer changes nothing.
- **Settings, new layout and names.** Five groups (Basics · Blocking & filters · Interrupting autopilot · Calmer media · Safeguards & backup), each section a card with a readable heading. Clearer names in all languages, e.g. Tab brake, Feed brake, Stimulus dimmer, Strict night mode, Short-video filter, Full-site blur. The side list always marks the section you're on, also at the end of the page, and scrolls along. Works on phones.
- Lists have one small sort button in the corner that switches between as entered, A–Z and Z–A. Sorting only changes the view.
- Notes like “loosening takes effect after an hour” appear right where the change was made.
- Footer: “Made with ♥ in 🇩🇪”.
- Fix (from 1.36.0): saving the settings for the first time no longer holds the built-in trusted sites back for an hour.

## 1.36.1
- **“Leave site?” can't keep a blocked page open.** If a page holds its tab with that question and you answer “stay”, the tab is replaced by the block screen anyway.
- Block screen: clearer texts (“Proxy-Seite gesperrt” / “Proxy site blocked”), the nudge in bold with one of two questions (“Was war das?” / “Wofür war das?”), and the hint on how to unblock only where it applies, and correct about the code and the one-hour wait.
- Settings while locked: “Just look” shows everything read-only; exporting still works.
- Line breaks: headings balanced, text set so the last line isn't a lone word. Icons sit on the first line of the heading next to them.
- One more front-end name (Ghostlink).
- docs/store-kit.md: every field for the Chrome Web Store and addons.mozilla.org.

## 1.36.0
- **Frames within frames.** Content filter and proxy checks now also run in frames written by script (`about:blank`, `document.write`) and in frames inside frames. An adult page shown inside a site's own frame closes the site as a proxy (no emergency access). A browser inside a frame (address bar with back / forward / reload) is recognised too.
- **Iframe shells**: sites whose menu only swaps local pages in one big frame (`data-src="play.html"`, `"uu.html"` …), especially under a school-tool title such as "Student Practice Center", are recognised.
- **Guides outside YouTube**: YouTube front ends and mirrors (Invidious, Piped …), other video sites and blog posts that are mostly a list of unblocker addresses are covered like guide videos on YouTube; single guide entries in result lists are covered. Embedded YouTube players whose title is such a guide are covered in place; other embeds play.
- More engines recognised by their traces: Dynamic (`data-dynamic_*`, `dynamic.*.js`), node-unblocker (`unblocker-client.js`), Alloy (`/fetch/<Base64 origin>/`). More front-end names; names only count together with proxy / unblock words (no more hiding "Interstellar" trailers).
- **Late recognition**: when a page or a frame is largely rebuilt later (another site loaded into it), it is checked again. Engine databases are asked several times, not only once.
- **Trusted lists no longer open proxies.** A remembered proxy stays closed even if its site is on the trusted list; on trusted sites the unmistakable signs (engine, proxied address, page shown through a frame) still count. Adding sites to the trusted, academic or streaming lists now waits an hour, like every other loosening.
- Settings: lists can be shown A–Z, Z–A or in the order entered. Sorting only changes the view; the saved order stays the order you entered things in.

## 1.35.1
- The hidden-decoy check reads page styles only when another sign already points to a proxy site. On normal sites a site's own broken font (e.g. "Failed to decode downloaded font") no longer shows up in the extension's error list.

## 1.35.0
- **Proxy engines are recognised by their own traces**, whatever the site is called: the runtime files of Ultraviolet, Scramjet, Rammerhead and bare-mux, the original addresses that these engines keep on every element of a page they show (`__uv-attr-*`, `scramjet-attr-*`, `*-hammerhead-stored-value`), their storage (`bare-mux-path`, the `$scramjet` and `__op` databases) and Rammerhead's session addresses. Transports alone (epoxy, libcurl.js), which also have harmless uses, only add to the score.
- Fewer false alarms: a frame of the same site only counts when it is actually shown and is handed another site's address that is not a plain image or file. Hidden login and helper frames are left alone, as is TestCafe on localhost.

## 1.34.3
- Escalation ladder and calm view now also reach pictures and videos inside embedded frames, e.g. the page a web proxy shows inside its own window. Removing the filter in the inspector brings it back.
- Proxy detection: more proxy front ends are recognised (e.g. Kite, CroxyProxy with `__cpo` addresses, frames that load `…/cdn/https%3A…`), plus address bars like "Search the web or type a URL" and common proxy wording.

## 1.34.2
- Touch Grass link: the settings show the browser's own reason when the connection fails (e.g. "Specified native messaging host not found").

## 1.34.1
- No fixed `key` in the manifest any more: an unpacked copy keeps the extension id it already has, so updating from the folder works without reinstalling. Touch Grass learns the id through `tabguard_ids` in its config.

## 1.34.0
- **Experimental, optional: Touch Grass link.** Hidden under Settings → Experimental. Lets the Touch Grass Mac app see that Tab Guard is running, so it can require Tab Guard in every browser. Asks for the optional `nativeMessaging` permission only when switched on; nothing is sent over the network.
- The manifest carries a `key` so a copy loaded with “Load unpacked” always has the same id. The store packages leave it out.

## 1.33.2
- Proxy detection also catches disguised proxies: target addresses hidden Base64-coded in a same-site frame (e.g. `go=aHR0cHM6…`), websocket relays, address bars spelled with digits ("s3arc7 or u3l"), and back/forward/reload buttons next to such a bar.

## 1.33.1
- YouTube: a covered video no longer flashes while the page loads. The cover stays for that video and is only lifted after moving on to a video whose own details are clean.

## 1.33.0
- **Proxy and unblocker sites** (with the content filter on) are recognised and closed: pages that show other sites through a proxy (the real address coded into a frame or the page itself, e.g. Scramjet, Ultraviolet), unblocked-games sites, start pages that pretend to be Classroom or IXL, browser-style address bars, Games/Movies/Proxy menus, and web apps hidden in .svg files on code CDNs. Found sites are remembered; on shared hosts only that one project. The list is in the settings.
- **Harder to remove in the inspector:** covers, block screens and filters come back within a second when deleted or hidden. Underneath a cover the video and its description are hidden too. Covers lifted on purpose (emergency access, a reveal) stay lifted.

## 1.32.0
- **Calm view** in the popup: Normal · Grey · Blurred, for all sites, with "always normal on this site". Hovering a picture for a moment shows it. It is separate from the escalation ladder and applies at once.
- **Guides for getting around blockers** (with the content filter on): on YouTube, results about unblocked games, proxy link drops or beating school filters are covered with a short note, such a video page gets a cover with an explanation, and description links to unblocker sites are switched off. Can be turned off in the settings (the change waits an hour, like other loosening).

## 1.31.2
- Emergency access on a page that was blocked by the escalation ladder now lifts the block screen at once. Before, the page needed a manual reload.

## 1.31.1
- Safer page building: no `innerHTML` any more. Text that comes from a web page is always inserted as plain text.
- The extension's own modules (translations, the pause overlay) load through one function.

## 1.29 – 1.31.0
- **Never blocked:** helplines, health and government sites are never blocked, slowed or greyed out. You can add your own entries.
- **Emergency access:** once a day, 20 minutes for one blocked site. It ends early when the time turns into scrolling memes.
- **Exits with a price:** pausing and resetting wait a little longer each time (5 s, 10 s, 15 s …) within a daily budget. Your day starts at a time you choose (default 05:00).
- **Loosening waits an hour:** switching protection off, more budget, shorter waits or removing blocked entries take effect one hour after saving. Tightening applies at once.
- **Block list import**, e.g. from Cold Turkey. Replacing or removing an import also waits an hour.
- **SafeSearch** is enforced on Google, Bing, DuckDuckGo, Brave Search, Yahoo and SearXNG; searches that can't be filtered are blocked.
- **Short-form filter** also works inside embedded players, catches videos before they play, and has an experimental swipe-feed detection.
- **Intention prompt:** one clear word is enough, no Enter needed; a green check confirms it.
- **Popup:** calmer, shows whether the feed brake is active and outlines the feed on the page on hover.
- **Settings** work on small screens.
- New privacy policy (English and German).

## 1.28.1
- No more `host_permissions`. Content scripts still run on all sites; nothing is requested beyond that.

## Earlier
Feed to friction, tab circuit breaker, breathing pause with intention, escalation ladder, video preview stopper, short-form filter, content filter, blocklist and redirects, settings lock, five languages.

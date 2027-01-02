<p align="center">
  <img src="icon.png" width="64" alt="">
</p>

<h1 align="center">Connect Tab Guard with Touch Grass</h1>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai"><img src="badges/chrome-web-store.png" height="58" alt="Available in the Chrome Web Store"></a>
  &nbsp;
  <a href="https://addons.mozilla.org/en-US/firefox/addon/tab-guard/"><img src="badges/firefox-addons.svg" height="58" alt="Get the add-on for Firefox"></a>
</p>

<p align="center"><a href="touch-grass.de.md">Deutsch</a></p>

[Touch Grass for Mac, Windows and Linux](https://github.com/coach-kg/touchgrass-desktop) can require Tab Guard in every browser. Browsers without it are closed after 10 seconds. These four steps connect the two. Do them once in every browser you use.

## 1. Add Tab Guard

| Browser | Where |
|---|---|
| Chrome, Chromium, Brave, Arc, Vivaldi | [Chrome Web Store](https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai) |
| Edge, Opera | [Chrome Web Store](https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai). The store page shows a bar at the top: allow extensions from other stores once, then add Tab Guard. |
| Firefox, Zen, LibreWolf, Waterfox, Floorp | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/tab-guard/) |

Safari can't run Tab Guard. Touch Grass closes it while the browser rule is on.

## 2. Allow it in private windows

Touch Grass closes a browser if a private window could open there without Tab Guard.

**Chrome, Brave, Edge, Opera:** open `chrome://extensions` (Brave: `brave://extensions`, Edge: `edge://extensions`). Tab Guard → **Details** → turn on **Allow in Incognito**.

<p align="center">
  <img src="screenshots/touch-grass/incognito-en.png" width="680" alt="Allow in Incognito, switched on">
</p>

**Firefox, Zen:** when adding Tab Guard, tick **Allow this extension to run in Private Windows**. Missed it? Open `about:addons` → Tab Guard → **Run in Private Windows** → **Allow**.

## 3. Switch on the connection in Tab Guard

1. Open Tab Guard's settings. Right-click the Tab Guard icon → **Options** (Firefox: **Manage Extension** → **Preferences**).
2. At the bottom, under **Experimental**, click **Show experimental features**.
3. Turn on **Connect with Touch Grass**.
4. The browser asks for one more permission. Chrome calls it "Communicate with cooperating native applications", Firefox "Exchange messages with programs other than Firefox". Click **Allow**.

<p align="center">
  <img src="screenshots/touch-grass/connect-en.png" width="760" alt="Experimental → Connect with Touch Grass, on. Status: Connected to Touch Grass.">
</p>

The line under the description shows the state:

| Status | Meaning |
|---|---|
| Connected to Touch Grass. | Done. |
| Waiting for Touch Grass. Is the app installed on this computer? | Tab Guard can't reach the app yet. See [If it doesn't connect](#if-it-doesnt-connect). |
| Off. | The switch is off, or the browser didn't get the permission. |

## 4. Turn on the rule in Touch Grass

Touch Grass → **Settings** → **Browsers** → turn on **Browsers only with Tab Guard**.

Below the switch, every browser on the computer has a status:

| Status | Meaning |
|---|---|
| Protected | Tab Guard runs and is connected. |
| Without Tab Guard | Tab Guard is missing or not connected. **Set up** opens this page in that browser. |
| Private windows not allowed | Step 2 is missing. |
| Window without Tab Guard | A window runs without Tab Guard, for example another profile. |
| Not supported · closed | Tab Guard can't run in this browser, like Safari. |

## When Touch Grass blocks a browser

The block shows why and offers **Set up Tab Guard**. That opens this page, and the browser stays open for 3 minutes for the setup. While a schedule is active, this works once an hour.

## If it doesn't connect

- **Touch Grass is running?** It sits in the menu bar. It introduces itself to your browsers every 2 minutes and whenever its settings open. Open the settings once, then wait half a minute. Tab Guard tries again every 30 seconds.
- **Touch Grass 55 or newer?** Older versions don't know the store versions of Tab Guard. The version is at the bottom of the settings.
- **Several profiles?** Every profile needs Tab Guard and its own connection switch. Close profiles you don't use.
- **Still waiting?** Turn the switch in Tab Guard off and on again, or restart the browser.

## Android: Firefox only with Tab Guard

[Touch Grass for Android](https://github.com/coach-kg/touchgrass-releases) can allow Firefox only while Tab Guard runs in it. Chrome, Brave and Samsung Internet can't run extensions, so this is about Firefox and its relatives (Firefox Beta, Nightly, Fennec, Iceraven, Tor Browser). Firefox Focus can't run extensions either.

1. **Add Tab Guard** in Firefox: [Tab Guard for Android](https://addons.mozilla.org/android/addon/tab-guard/). When Firefox asks, allow it in private tabs. Missed it? Firefox menu → **Extensions** → Tab Guard → allow private browsing.
2. **Switch on the connection:** Firefox menu → **Extensions** → Tab Guard → **Settings**. At the bottom, under **Experimental**, turn on **Connect with Touch Grass**. Firefox asks to access `127.0.0.1`, the phone itself. Allow it.
3. **Turn on the rule:** Touch Grass → **Settings** → **Links** → **Firefox only with Tab Guard**. Below the switch it shows **Connected · Tab Guard 1.40.0** once the first sign of life arrived.

How it works: while a page is open, Tab Guard tells Touch Grass every 15 seconds that it runs, plus once a minute from the background. If Firefox has been in front for 20 seconds and Tab Guard has been silent for 90 seconds, isn't allowed in private tabs, or is paused past the end of its own pause (at most 2 hours), Touch Grass blocks Firefox. The block offers **Set up Tab Guard**: Firefox opens Tab Guard's page and stays free for 3 minutes. While a schedule is active, that works once an hour.

If Touch Grass can't check, it blocks nothing: protection off, port 47823 taken by another app, or Touch Grass not running. Switching the rule off is locked while a schedule is active.

## What Tab Guard sends

Every few seconds: a random id for the browser profile, the number of windows, whether it may run in private windows, whether it is paused, and its version. No addresses, no page titles.

**Learned sites (Mac, from 1.43.0):** Touch Grass for Mac 60 and later has a network guard that blocks proxies and adult sites in every app. Tab Guard shares with it, at most once a minute, the *names* of the sites on its lists: proxies it caught (only while the content filter's bypass block is on), adult sites it learned (only while the content filter is on), and your own blocklist. No paths, no pages you merely visited, no history. In return Tab Guard takes over the proxies and adult sites Touch Grass found itself, but only into protections that are on, and never a site you removed in Tab Guard. Both stay on this computer.

Native messaging only reaches a program on this computer, nothing goes over the network. On Android the same, without the window count, goes to `127.0.0.1:47823` on the phone, nothing leaves it. Without the switch this code doesn't run: [`extension/src/touchGrass.js`](../extension/src/touchGrass.js).

---

<sub>The Chrome Web Store badge is from Google's [branding guidelines](https://developer.chrome.com/docs/webstore/branding), the "Get the add-on" badge from [Mozilla](https://extensionworkshop.com/documentation/publish/promoting-your-extension/). Both link to Tab Guard's store listings.</sub>

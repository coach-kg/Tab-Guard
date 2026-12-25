# Tab bedtime (Tab-Feierabend)

Status: first version built in 1.47.0 (branch `tab-feierabend`). Written 25.12.2026 from Klaus's idea in the Touch Grass chat. The open questions at the end are for review.

## The idea

Tabs pile up. In the evening a calm page should help close them with a few presses, and almost always do the right thing:

- a reminder at a set time of day, which stays until the next morning;
- it knows which tabs are duplicates and which lay unused for days;
- one button: close all duplicates;
- one button: close everything except what you need tomorrow (pick up to 3, ideally 0 or 1);
- optionally keep the trusted sites (allowlist) open;
- a big moon or tea glyph in the middle, beautiful enough that closing feels like an ending, not a loss.

## What is built (1.47.0)

- Setting **Tab-Feierabend** (Einstellungen, after late-night mode): off by default; time (22:00), keep at most (3, 0–5), leave trusted sites open (off), unused after (3 days), and a "Try it now" button.
- `background.js` `tabNightCheck()`: on the 1-minute alarm, once per day (Tab Guard's day: starts when late-night mode ends, default 05:00), between the set time and the start of the next day, it opens `pages/tabnight.html` as the active tab.
- `pages/tabnight.html/.js`:
  - lists all http(s) tabs of all windows: first letter of the site (no favicons, so nothing is loaded from the sites), title, host, tags *angeheftet / doppelt / unbenutzt / vertraut*;
  - pick up to `maxKeep` with checkboxes; the rest disables at the limit;
  - **Alle anderen schließen**: closes every tab that is not picked, not pinned and (if chosen) not trusted, then shows "Gute Nacht" with the kept tabs;
  - **Doppelte schließen**: same URL without the #fragment; the most recently used copy stays;
  - **Unbenutzte schließen**: `tab.lastAccessed` older than the set days;
  - **Heute nicht** closes only the page;
  - every closed tab is remembered in `chrome.storage.local` (`tabNightClosed`, at most 300, for 20 hours); **Wieder öffnen** brings them all back.
- Texts in German and English (others fall back to English).

## Not built (ideas for later)

- Reopen the page later in the night if many tabs are still open (now: once per night).
- Pick from the list for tomorrow and have them open again at the start of the day ("morning tabs"), instead of keeping them open overnight.
- Paste URLs to keep.
- A daily summary in the popup ("12 tabs closed yesterday evening").
- The **◐ Zeigen** button on greyed or blurred pages: a Lucide icon (eye) instead of ◐, quiet (grey, semi-transparent, clear on hover), an easy size to hit, draggable, position remembered.

## Open questions

1. Should the page also open when the browser starts during the window (alarm missed while the browser was closed)? Now: yes, on the first alarm tick after start.
2. Does closing whole windows (all their tabs closed) feel wrong? Now they close.
3. Is `lastAccessed` reliable in Firefox and Chrome for discarded tabs?
4. Should trusted sites be kept by default after all?

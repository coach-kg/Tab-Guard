# Design log

How the look of Tab Guard changes, with pictures from the running code (example tabs, German texts), and the rules behind it.

## The rules

1. **One light per screen.** The warm colour belongs to the one main button and to the place where a dragged tab can land. If everything glows, nothing guides.
2. **One question per screen.** “What do you still need tomorrow?” says more than an instruction, and it fits in one line.
3. **Shown when needed.** A filter with one choice, a tick box without effect, a number that tells nothing: left out. Details such as a window's name appear on hover.
4. **Space first, then tone, then a line.** Space groups. If that is not enough, a slightly lighter surface does. A line is the last resort, and there are no boxes inside boxes.
5. **Colour means chosen.** Site icons are grey in the list and get their colour back when a tab is kept.
6. **The surroundings carry the mood, the controls stay quiet.** The landscape follows the hour: day, dusk, night, dawn. It never moves and never competes with text.
7. **Things glide from where they were.** A tab moves to its new place, so the eye does not have to search. Nothing blinks, and with reduced motion nothing moves.
8. **Undo instead of asking.** No “Are you sure?”. What was closed can be brought back in one press.
9. **Soft, but readable.** Warm off-white on dusk instead of white on black. Even the faintest text keeps a contrast of 4.5 to 1.
10. **One type family.** Atkinson Hyperlegible for text, its successor “Next” in medium weight for headlines. Size and space make the hierarchy, not heavy weights.
11. **Words say what happens.** “Close 8 tabs” instead of “Close all others (8)”.
12. **One small thing with care.** A tea bowl that steams, or the moon in its real phase. One per screen is enough.

## The tab page

### 1.47.0, 25 December 2026
The first version: tick boxes, small text, everything of equal weight.

| Choosing | Afterwards |
|---|---|
| ![](tab-page/1.47.0-pick.webp) | ![](tab-page/1.47.0-done.webp) |

### 1.49.0, 27 December 2026
Places to lay tabs on, larger text. The warm colour now sits in the filter, the places and the button at once.

| Choosing | Afterwards |
|---|---|
| ![](tab-page/1.49.0-pick.webp) | ![](tab-page/1.49.0-done.webp) |

### 1.51.2, 28 December 2026
The tick box follows the page colours.

| Choosing | Afterwards |
|---|---|
| ![](tab-page/1.51.2-pick.webp) | ![](tab-page/1.51.2-done.webp) |

### 1.51.4, 30 December 2026
The page afterwards loses its statistics, stays until every tab was visited and says “Welcome” the next day.

| Choosing | Afterwards |
|---|---|
| ![](tab-page/1.51.4-pick.webp) | ![](tab-page/1.51.4-done.webp) |

### 1.52.0 and 1.52.1, 30 December 2026
Redrawn after the rules above. 1.52.1 brings the tea bowl on its saucer, the moon with its seas, a slightly stronger headline and scattered stars that stay away from the text.

| Day | Evening |
|---|---|
| ![](tab-page/1.52.1-day.webp) | ![](tab-page/1.52.1-evening.webp) |

| Dragging a tab to keep it | Three tabs kept |
|---|---|
| ![](tab-page/1.52.1-drag.webp) | ![](tab-page/1.52.1-chosen.webp) |

| Swiping a tab away | Two columns |
|---|---|
| ![](tab-page/1.52.1-swipe.webp) | ![](tab-page/1.52.1-columns.webp) |

| By window | An evening with the moon |
|---|---|
| ![](tab-page/1.52.1-windows.webp) | ![](tab-page/1.52.1-moon.webp) |

| Right after closing | The next day |
|---|---|
| ![](tab-page/1.52.1-night.webp) | ![](tab-page/1.52.1-morning.webp) |

| Phone, evening | Phone, the next day |
|---|---|
| ![](tab-page/1.52.1-phone.webp) | ![](tab-page/1.52.1-phone-morning.webp) |

The moon through the month:

![](tab-page/1.52.1-moon-phases.webp)

## Next

Ideas, not decided yet:

- Tab page: “Load at the next start” for kept tabs, and a list of closed tabs for each evening.
- Block pages and waiting room: the same landscape, one question, one button. They are seen most often, so the feel matters most there.
- Popup: one warm button, the rest quiet.
- Settings: fewer boxes, more space, one accent.

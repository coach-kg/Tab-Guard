# Design log

How the look of Tab Guard changes, with pictures from the running code (example tabs, German texts), and the rules behind it.

## The rules

1. **One light per screen.** The warm colour belongs to the one main button and to the place where a dragged tab can land. If everything glows, nothing guides. On block pages the light falls on the way out, never on the way back in.
2. **One question per screen.** “What do you still need tomorrow?” says more than an instruction, and it fits in one line.
3. **Shown when needed.** A filter with one choice, a tick box without effect, a number that tells nothing: left out. Details such as a window's name appear on hover.
4. **Space first, then tone, then a line.** Space groups. If that is not enough, a slightly lighter surface does. A line is the last resort, and there are no boxes inside boxes.
5. **Colour means chosen.** Site icons are grey in the list and get their colour back when a tab is kept.
6. **Each place keeps its own mood.** The landscape that follows the hour belongs to the tab page, where the day ends, and to the popup. Everything else is Tab Guard’s dark look: near-black blue, thin line icons, numbers and small notes in mono.
7. **Things glide from where they were.** A tab moves to its new place, so the eye does not have to search. Nothing blinks, and with reduced motion nothing moves.
8. **Undo instead of asking.** No “Are you sure?”. What was closed can be brought back in one press.
9. **Soft, but readable.** Warm off-white on dusk instead of white on black. Even the faintest text keeps a contrast of 4.5 to 1.
10. **One typeface.** Atkinson Hyperlegible everywhere, also in pauses shown on websites. Headlines are bold; only the tab page uses a lighter cut.
11. **It was your decision.** “Blocked by you”, “just as you set it up”: a block should remind you of a choice, never feel like losing control. The emergency way stays in plain sight.
12. **Words say what happens.** “Close 8 tabs” instead of “Close all others (8)”.
13. **One small thing with care.** A tea bowl that steams, the moon in its real phase, a light that breathes with you. One per screen is enough.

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

## The whole app

### 1.53.0, 30 December 2026
The rules above, carried over from the tab page to everything else. Block pages ask one question and light one button; the why and the way to undo it wait behind “Mehr dazu”. Three stacked way stones stand for a blocked site, the tea bowl for a pause. Line icons replace emoji. Save lights up once there is something to save.

| | 1.52.1 | 1.53.0 |
|---|---|---|
| Blocked site | ![](app/1.52.1-blocked.webp) | ![](app/1.53.0-blocked.webp) |
| Cooldown | ![](app/1.52.1-cooldown.webp) | ![](app/1.53.0-cooldown.webp) |
| Waiting room | ![](app/1.52.1-waitroom.webp) | ![](app/1.53.0-waitroom.webp) |
| Pause on a website | ![](app/1.52.1-pause.webp) | ![](app/1.53.0-pause.webp) |
| Introduction | ![](app/1.52.1-welcome.webp) | ![](app/1.53.0-welcome.webp) |
| Settings | ![](app/1.52.1-settings.webp) | ![](app/1.53.0-settings.webp) |

The popup before, and now in four situations. The lit button is the one that helps right then:

![](app/1.53.0-popup.webp)

### 1.53.1, 30 December 2026
A step back: the landscape did not suit the rest of the app. The dark look with blue light and mono numbers returns, the pause is a pop-up again, and the softer, longer questions are back. What stays from 1.53.0: the settings, line icons, one lit button, and a popup that starts with the site.

| | 1.53.0 | 1.53.1 |
|---|---|---|
| Blocked site | ![](app/1.53.0-blocked.webp) | ![](app/1.53.1-blocked.webp) |
| Cooldown | ![](app/1.53.0-cooldown.webp) | ![](app/1.53.1-cooldown.webp) |
| Waiting room | ![](app/1.53.0-waitroom.webp) | ![](app/1.53.1-waitroom.webp) |
| Pause on a website | ![](app/1.53.0-pause.webp) | ![](app/1.53.1-pause.webp) |
| Introduction | ![](app/1.53.0-welcome.webp) | ![](app/1.53.1-welcome.webp) |

![](app/1.53.1-popup.webp)

### 1.53.2, 31 December 2026
The popup returns to its calm version from 1.53.0, now with a small spiral in front of the scroll intensity. Block pages and pauses keep the dark look.

![](app/1.53.2-popup.webp)

### 1.54.0, 31 December 2026
The breathing dial looked like a car dashboard, so a soft light takes its place. The pause comes in two looks, and the waiting room and introduction are calm again. Block pages stay dark.

| Pause, calm | Pause, dark |
|---|---|
| ![](app/1.54.0-pause-calm.webp) | ![](app/1.54.0-pause-dark.webp) |

| Waiting room | Introduction | Tab page with private tabs |
|---|---|---|
| ![](app/1.54.0-waitroom.webp) | ![](app/1.54.0-welcome.webp) | ![](app/1.54.0-tabs.webp) |

### 1.55.0, 31 December 2026
The picture itself now says when to breathe, so the words can go after the first breath. Tea is the default, seven others can be chosen. The landscape left the pause: one picture is enough.

| Tea, warm | Dandelion, dark blue | Settings |
|---|---|---|
| ![](app/1.55.0-pause-tea.webp) | ![](app/1.55.0-pause-dandelion.webp) | ![](app/1.55.0-settings.webp) |

## Next

Ideas, not decided yet:

- Tab page: “Load at the next start” for kept tabs, and a list of closed tabs for each evening.
- App icon: still blue, in the look before 1.53.

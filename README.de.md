<p align="center">
  <img src="docs/icon.png" width="88" alt="">
</p>

<h1 align="center">Tab Guard</h1>

<p align="center">
  <b>Surf mit Absicht, nicht auf Autopilot.</b><br>
  Eine Browser-Erweiterung gegen Doomscrolling und zwanghaftes Tab-Hopping.<br>
  Nur lokal · ohne Konto · ohne Tracking · kostenlos
</p>

<p align="center"><a href="README.md">English</a></p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai"><img src="docs/badges/chrome-web-store.png" height="58" alt="Im Chrome Web Store verfügbar"></a>
  &nbsp;
  <a href="https://addons.mozilla.org/de/firefox/addon/tab-guard/"><img src="docs/badges/firefox-addons.svg" height="58" alt="Add-on für Firefox holen"></a>
</p>

<p align="center">
  <img src="docs/screenshots/de/1-intention.png" width="760" alt="Tab Guard fragt: Was hast du hier vor?">
</p>

Tab Guard greift ein, wenn Surfen zum Autopiloten wird: der fünfte Tab derselben Seite, der Feed ohne Ende, das „nur noch ein Video“. Es stoppt dich mit einer bewussten Pause und einer Frage, macht Seiten reizärmer, je länger du bleibst, und sperrt, was du gar nicht sehen willst. Auf Seiten, denen du vertraust, hält es sich raus.

Für Köpfe, die ständig den nächsten Reiz suchen.

## Was es macht

- **Feed-Bremse:** Nach einer Seite eines Endlos-Feeds warten weitere Beiträge hinter einem Button mit kurzem Countdown.
- **Tab-Bremse:** Vier Tabs derselben Seite in 90 Sekunden lösen eine Atempause aus, sieben in fünf Minuten sperren die Seite für 30 Minuten. Danach landest du genau dort, wo du hinwolltest.
- **Atempause und Intention:** ein Atemzug, dann eine Frage: Was hast du hier vor? Ein klares Wort reicht.
- **Wartezimmer für Seiten:** Seiten, die du auswählst, öffnen erst nach einer kurzen Wartezeit mit einer Frage und sind danach eine Weile frei.
- **Reiz-Dimmer:** Je länger du auf beobachteten Seiten hängen bleibst, desto grauer und unschärfer werden Bilder, bis hin zur Sperre. Der Druck lässt von selbst nach.
- **Kurzvideo-Filter:** blendet Hochkant-Kurzvideos aus oder verwischt sie, auch in eingebetteten Playern, ebenso `/shorts/`- und `/reels/`-Seiten. Querformat-Videos bleiben unberührt.
- **Ruhige Ansicht:** Bilder im Popup auf grau oder unscharf stellen, mit Ausnahmen pro Seite. Kurz mit der Maus darauf zeigen, um eins zu sehen.
- **Vorschau-Videos:** stoppt Hover-Vorschauen und hält animierte GIFs beim ersten Bild an.
- **Jugendschutz:** erkennt Adult-Seiten an ihrem Inhalt, sperrt sie und erzwingt SafeSearch bei Google, Bing, DuckDuckGo, Brave, Yahoo und SearXNG. Proxy- und Unblocked-Games-Seiten erkennt er an ihrem Aufbau und sperrt sie; auf YouTube blendet er Anleitungen zum Umgehen von Filtern aus.
- **Sperrliste, Importe, Umleitungen:** eigene Sperrliste, beliebig viele importierte Listen (z. B. aus Cold Turkey) und Umleitungen wie reddit.com → eine ruhigere Oberfläche.
- **Notausgänge mit kleinem Preis:** Pausieren und Zurücksetzen warten jedes Mal etwas länger, mit einem Tagesbudget, das du festlegst.
- **Nie gesperrt:** Hilfe-, Gesundheits- und Behördenseiten werden nie gesperrt oder gebremst. Einmal am Tag gibt es 20 Minuten Notfallzugang zu einer gesperrten Seite.

### Erkennt von selbst, was dich reinzieht

Nicht alles hängt an einer Sperrliste. Jede Seite, die du nicht als vertraut markiert hast, gilt als *beobachtet*, und Tab Guard erkennt Endlos-Feeds, Kurzvideos und Adult-Seiten an dem, was auf der Seite ist. So fallen neue Seiten oder Umwege um deine Sperrliste oft trotzdem auf.

### Regeln, die du festlegst und die halten

Du bestimmst, was vertraut, beobachtet oder gesperrt ist. Arbeit, Fachsuche und die Streamingdienste, die du auswählst, bleiben unberührt.

- **Lockern wartet eine Stunde.** Ausschalten, mehr Budget oder eine Seite von der Sperrliste nehmen greift erst eine Stunde nach dem Speichern. Verschärfungen gelten sofort.
- **Einstellungssperre.** Auf Wunsch musst du vorher einen angezeigten Code von Hand abtippen (Einfügen geht nicht).
- **Pause-Button.** Schaltet die Bremsen eine Weile ab. Sperrliste, Jugendschutz und Umleitungen bleiben aktiv.

## Privat von Grund auf

Kein Konto, kein Server, keine Statistik. Einstellungen, Listen und Zähler bleiben im lokalen Speicher deines Browsers. Die Erweiterung stellt keine eigenen Netzwerkanfragen. Details: [Datenschutzerklärung](tab-guard-PRIVACY.md#deutsch).

## Touch Grass (optional, experimentell)

Tab Guard steht für sich allein. Wer auch [Touch Grass](https://github.com/coach-kg/touchgrass-desktop) nutzt, den Blocker, der erst nach einem Gang nach draußen entsperrt, findet einen versteckten Schalter unter **Einstellungen → Experimentell → Mit Touch Grass verbinden**. Damit kann die Touch-Grass-App auf dem Computer Tab Guard in jedem Browser verlangen und Browser ohne Tab Guard beenden.

Beim Einschalten fragt der Browser nach der optionalen Berechtigung `nativeMessaging`. Tab Guard meldet der App dann alle paar Sekunden, dass es läuft, wie viele Fenster es sieht und ob es in privaten Fenstern laufen darf. Sonst nichts, und nichts verlässt den Computer. Ohne den Schalter läuft dieser Code nicht. Code: [`extension/src/touchGrass.js`](extension/src/touchGrass.js).

Schritt für Schritt: [Tab Guard mit Touch Grass verbinden](docs/touch-grass.de.md)

Touch Grass: [für Mac, Windows und Linux](https://github.com/coach-kg/touchgrass-desktop) · [für Android](https://github.com/coach-kg/touchgrass-releases)

## Installieren

Chrome, Brave, Edge, Opera, Arc und Vivaldi holen Tab Guard aus dem Chrome Web Store. Firefox und Zen von Firefox Add-ons.

<p align="center">
  <a href="https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai"><img src="docs/badges/chrome-web-store.png" height="58" alt="Im Chrome Web Store verfügbar"></a>
  &nbsp;
  <a href="https://addons.mozilla.org/de/firefox/addon/tab-guard/"><img src="docs/badges/firefox-addons.svg" height="58" alt="Add-on für Firefox holen"></a>
</p>

Du nutzt Touch Grass auf dem Mac? [Beides Schritt für Schritt verbinden](docs/touch-grass.de.md).

### Neuester Stand aus dem Code

**Chrome, Brave, Edge, Opera**
1. Repository herunterladen oder klonen.
2. `chrome://extensions` öffnen (Brave: `brave://extensions`) und den **Entwicklermodus** einschalten.
3. **Entpackte Erweiterung laden** und den Ordner `extension` wählen.

**Firefox** (vorübergehend, bis zum nächsten Neustart)
1. `scripts/build.sh` ausführen.
2. `about:debugging#/runtime/this-firefox` öffnen, **Temporäres Add-on laden…** und `dist/tab-guard_vX.Y.Z-firefox.zip` wählen.

## Sprachen

Englisch, Deutsch, Französisch, Spanisch, Rumänisch. Die Sprache folgt deinem Browser und lässt sich in den Einstellungen ändern.

## Entwicklung, Lizenz

Aufbau, Build und Lint stehen im [englischen README](README.md#development). Lizenz: [MIT](LICENSE), ohne Gewähr. Du nutzt Tab Guard auf eigenes Risiko. Hilfe-, Gesundheits- und Behördenseiten werden nie gesperrt.

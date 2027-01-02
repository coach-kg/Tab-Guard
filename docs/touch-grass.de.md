<p align="center">
  <img src="icon.png" width="64" alt="">
</p>

<h1 align="center">Tab Guard mit Touch Grass verbinden</h1>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai"><img src="badges/chrome-web-store.png" height="58" alt="Im Chrome Web Store verfügbar"></a>
  &nbsp;
  <a href="https://addons.mozilla.org/de/firefox/addon/tab-guard/"><img src="badges/firefox-addons.svg" height="58" alt="Add-on für Firefox holen"></a>
</p>

<p align="center"><a href="touch-grass.md">English</a></p>

[Touch Grass für Mac, Windows und Linux](https://github.com/coach-kg/touchgrass-desktop) kann Tab Guard in jedem Browser verlangen. Browser ohne Tab Guard werden nach 10 Sekunden beendet. Diese vier Schritte verbinden beides. Einmal in jedem Browser, den du nutzt.

## 1. Tab Guard hinzufügen

| Browser | Wo |
|---|---|
| Chrome, Chromium, Brave, Arc, Vivaldi | [Chrome Web Store](https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai) |
| Edge, Opera | [Chrome Web Store](https://chromewebstore.google.com/detail/tab-guard/imjfddpobokjecegpoghmojaondepmai). Oben auf der Store-Seite erscheint ein Balken: Erweiterungen aus anderen Stores einmal zulassen, dann Tab Guard hinzufügen. |
| Firefox, Zen, LibreWolf, Waterfox, Floorp | [Firefox Add-ons](https://addons.mozilla.org/de/firefox/addon/tab-guard/) |

In Safari läuft Tab Guard nicht. Touch Grass beendet Safari, solange die Browser-Regel an ist.

## 2. In privaten Fenstern erlauben

Touch Grass beendet einen Browser, wenn dort ein privates Fenster ohne Tab Guard aufgehen könnte.

**Chrome, Brave, Edge, Opera:** `chrome://extensions` öffnen (Brave: `brave://extensions`, Edge: `edge://extensions`). Tab Guard → **Details** → **Im Inkognitomodus zulassen** einschalten.

<p align="center">
  <img src="screenshots/touch-grass/incognito-de.png" width="680" alt="Im Inkognitomodus zulassen, eingeschaltet">
</p>

**Firefox, Zen:** Beim Hinzufügen **Ausführung dieser Erweiterung in privaten Fenstern erlauben** ankreuzen. Verpasst? `about:addons` öffnen → Tab Guard → **In privaten Fenstern ausführen** → **Erlauben**.

## 3. In Tab Guard die Verbindung einschalten

1. Die Einstellungen von Tab Guard öffnen. Rechtsklick auf das Tab-Guard-Symbol → **Optionen** (Firefox: **Erweiterung verwalten** → **Einstellungen**).
2. Ganz unten bei **Experimentell** auf **Experimentelle Funktionen zeigen** klicken.
3. **Mit Touch Grass verbinden** einschalten.
4. Der Browser fragt nach einer weiteren Berechtigung. Chrome nennt sie „Mit kooperierenden nativen Anwendungen kommunizieren“, Firefox „Nachrichten mit anderen Programmen als Firefox austauschen“. **Erlauben** klicken.

<p align="center">
  <img src="screenshots/touch-grass/connect-de.png" width="760" alt="Experimentell → Mit Touch Grass verbinden, an. Status: Mit Touch Grass verbunden.">
</p>

Die Zeile unter der Beschreibung zeigt den Stand:

| Status | Bedeutung |
|---|---|
| Mit Touch Grass verbunden. | Fertig. |
| Wartet auf Touch Grass. Ist die App auf diesem Computer installiert? | Tab Guard erreicht die App noch nicht. Siehe [Wenn es nicht verbindet](#wenn-es-nicht-verbindet). |
| Aus. | Der Schalter ist aus, oder der Browser hat die Berechtigung nicht bekommen. |

## 4. In Touch Grass die Regel einschalten

Touch Grass → **Einstellungen** → **Browser** → **Browser nur mit Tab Guard** einschalten.

Unter dem Schalter steht bei jedem Browser auf dem Computer ein Status:

| Status | Bedeutung |
|---|---|
| Geschützt | Tab Guard läuft und ist verbunden. |
| Ohne Tab Guard | Tab Guard fehlt oder ist nicht verbunden. **Einrichten** öffnet diese Seite in dem Browser. |
| Private Fenster nicht erlaubt | Schritt 2 fehlt. |
| Fenster ohne Tab Guard | Ein Fenster läuft ohne Tab Guard, etwa ein anderes Profil. |
| Nicht unterstützt · wird beendet | Tab Guard läuft in diesem Browser nicht, etwa Safari. |

## Wenn Touch Grass einen Browser sperrt

Die Sperre zeigt den Grund und bietet **Tab Guard einrichten** an. Das öffnet diese Seite, und der Browser bleibt dafür 3 Minuten offen. Während ein Zeitplan aktiv ist, geht das einmal pro Stunde.

<p align="center">
  <img src="screenshots/touch-grass/wall-de.png" width="440" alt="Zen ist gesperrt. Zen läuft ohne Tab Guard. Tab Guard einrichten.">
</p>

## Wenn es nicht verbindet

- **Läuft Touch Grass?** Es sitzt in der Menüleiste. Es meldet sich alle 2 Minuten bei deinen Browsern an und jedes Mal, wenn du die Einstellungen öffnest. Einstellungen einmal öffnen, dann eine halbe Minute warten. Tab Guard versucht es alle 30 Sekunden neu.
- **Touch Grass 55 oder neuer?** Ältere Versionen kennen die Store-Versionen von Tab Guard nicht. Die Version steht unten in den Einstellungen.
- **Mehrere Profile?** Jedes Profil braucht Tab Guard und einen eigenen Verbindungsschalter. Profile, die du nicht nutzt, schließen.
- **Wartet immer noch?** Den Schalter in Tab Guard aus- und wieder einschalten, oder den Browser neu starten.

## Android: Firefox nur mit Tab Guard

[Touch Grass für Android](https://github.com/coach-kg/touchgrass-releases) kann Firefox nur erlauben, solange Tab Guard darin läuft. Chrome, Brave und Samsung Internet können keine Erweiterungen. Es geht also um Firefox und seine Ableger (Firefox Beta, Nightly, Fennec, Iceraven, Tor Browser). Firefox Focus kann auch keine Erweiterungen.

1. **Tab Guard hinzufügen** in Firefox: [Tab Guard für Android](https://addons.mozilla.org/android/addon/tab-guard/). Fragt Firefox nach privaten Tabs, erlauben. Verpasst? Firefox-Menü → **Erweiterungen** → Tab Guard → privates Surfen erlauben.
2. **Die Verbindung einschalten:** Firefox-Menü → **Erweiterungen** → Tab Guard → **Einstellungen**. Ganz unten unter **Experimentell** **Mit Touch Grass verbinden** einschalten. Firefox fragt nach Zugriff auf `127.0.0.1`, das Handy selbst. Erlauben.
3. **Die Regel einschalten:** Touch Grass → **Einstellungen** → **Links** → **Firefox nur mit Tab Guard**. Unter dem Schalter steht **Verbunden · Tab Guard 1.40.0**, sobald das erste Lebenszeichen da ist.

So funktioniert es: Solange eine Seite offen ist, meldet Tab Guard alle 15 Sekunden, dass es läuft, dazu einmal pro Minute aus dem Hintergrund. Ist Firefox seit 20 Sekunden vorne und Tab Guard seit 90 Sekunden still, in privaten Tabs nicht erlaubt oder länger pausiert, als seine eigene Pause dauert (höchstens 2 Stunden), sperrt Touch Grass Firefox. Die Sperre bietet **Tab Guard einrichten**: Firefox öffnet die Seite von Tab Guard und bleibt 3 Minuten frei. Während ein Zeitplan aktiv ist, geht das einmal pro Stunde.

Kann Touch Grass nicht prüfen, sperrt es nichts: Schutz aus, Port 47823 von einer anderen App belegt oder Touch Grass läuft nicht. Ausschalten lässt sich die Regel nicht, solange ein Zeitplan aktiv ist.

## Was Tab Guard sendet

Alle paar Sekunden: eine zufällige Kennung für das Browser-Profil, die Zahl der Fenster, ob es in privaten Fenstern laufen darf, ob es pausiert ist, und die Version. Keine Adressen, keine Seitentitel.

**Gelernte Seiten (Mac, ab 1.43.0):** Touch Grass für Mac ab Version 60 hat einen Netz-Wächter, der Proxys und Erwachsenen-Seiten in jeder App sperrt. Tab Guard teilt mit ihm höchstens einmal pro Minute die *Namen* der Seiten auf seinen Listen: erkannte Proxys (nur wenn die Proxy-Sperre des Jugendschutzes an ist), gelernte Erwachsenen-Seiten (nur wenn der Jugendschutz an ist) und deine eigene Sperrliste. Keine Pfade, keine Seiten, die du nur besucht hast, kein Verlauf. Umgekehrt übernimmt Tab Guard, was Touch Grass selbst als Proxy oder Erwachsenen-Seite erkannt hat, aber nur in Schutzfunktionen, die an sind, und nie eine Seite, die du in Tab Guard entfernt hast. Beides bleibt auf diesem Computer.

Native Messaging erreicht nur ein Programm auf diesem Computer, nichts geht übers Netz. Auf Android geht dasselbe, ohne die Fensterzahl, an `127.0.0.1:47823` auf dem Handy und verlässt es nicht. Ohne den Schalter läuft dieser Code nicht: [`extension/src/touchGrass.js`](../extension/src/touchGrass.js).

---

<sub>Das Chrome-Web-Store-Abzeichen stammt aus Googles [Branding-Richtlinien](https://developer.chrome.com/docs/webstore/branding), das „Get the add-on“-Abzeichen von [Mozilla](https://extensionworkshop.com/documentation/publish/promoting-your-extension/). Beide führen zu den Store-Einträgen von Tab Guard.</sub>

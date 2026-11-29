# Spielberichte vom Laptop abrufen (Windows)

handball360 lässt den automatischen Abruf von GitHub nicht mehr durch: Verbindungen von GitHubs Servern laufen ins Leere.
Vom eigenen Internetanschluss geht es. Darum läuft der Abruf jetzt auf dem Laptop: dasselbe Skript wie bisher auf GitHub,
nur auf deinem Rechner. Die neuen Daten werden danach zu GitHub hochgeladen, und die Website aktualisiert sich von selbst.

Der Abruf ist schonend: Spiele, die schon fertig gelesen sind, werden nicht erneut geladen. Er holt nur neue und noch
offene Spielberichte.

## Einmal einrichten (ca. 10 Minuten)

1. **Git for Windows** installieren: <https://git-scm.com/download/win>. Bei allen Fragen einfach „Next“ klicken.
2. **Node.js** installieren: <https://nodejs.org>, die Version „LTS“. Auch hier überall „Next“.
3. Projekt auf den Laptop holen:
   - Windows-Taste drücken, `cmd` eintippen, Enter.
   - Im schwarzen Fenster nacheinander eingeben (jeweils Enter):
     ```
     cd %USERPROFILE%\Documents
     git clone https://github.com/timjonnie/moskitos2.git
     ```
   - Jetzt gibt es den Ordner **Dokumente\moskitos2**.
4. Im Explorer **Dokumente\moskitos2\laptop** öffnen und **`spielberichte_abrufen.cmd`** doppelklicken.
   - Beim ersten Hochladen öffnet sich ein Fenster zur **Anmeldung bei GitHub**: mit deinem GitHub-Konto anmelden
     („Sign in with your browser“). Das ist nur einmal nötig.
   - Der erste Lauf liest einmal alle Berichte neu ein (wegen der neuen Blauen-Karte-Erkennung) und dauert deshalb etwas länger.

## Danach

- **Von Hand:** `spielberichte_abrufen.cmd` doppelklicken, z. B. sonntagabends oder montags. Am Ende steht
  „Fertig!“ bzw. „Keine Änderungen“.
- **Automatisch:** einmal **`automatisch_einrichten.cmd`** doppelklicken. Dann läuft der Abruf montags und
  donnerstags um 20:00 Uhr. War der Laptop aus, holt er den Abruf nach, sobald er wieder an ist und Internet hat.
  Wieder entfernen: im `cmd`-Fenster `automatisch_einrichten.cmd entfernen` eingeben.
- **Alles neu lesen** (selten nötig): `spielberichte_abrufen.cmd voll`.

## Wenn etwas nicht klappt

- „Git fehlt“ / „Node.js fehlt“: Schritt 1 bzw. 2 ausführen und den Laptop einmal neu starten.
- „handball360 ist nicht erreichbar“: Internet prüfen, später noch einmal starten.
- Sonst: das Fenster abfotografieren und an Claude schicken.

Auf GitHub läuft der Abruf weiterhin montags und donnerstags mit. Solange handball360 GitHub sperrt, gibt es dort nur einen
gelben Hinweis statt einer Fehler-Mail.

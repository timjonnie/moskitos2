# Scouting-Tool

Bereich `#scouting` im Team-Board (ab Version 4.34).

## Wer sieht was

| Rolle | Scouting | Rest des Team-Boards |
|---|---|---|
| Admin, Trainer | ja (Team → Werkzeuge → „Scouting“) | ja |
| Scout | ja – sieht nach dem Login **nur** das Scouting (Leiste: Scouting · Mehr) | nein (wird auf `#scouting` umgeleitet) |
| Spielerin | nein | wie bisher |

Scout-Zugänge legt der Admin unter **Verwaltung → Neuer Zugang** mit der Rolle **Scout** an.

## Daten

- Ligaspiele der laufenden Saison aus `gegner_daten.json` (Montags-Abruf), beim Trainerstab zusätzlich die in der
  Spielanalyse hochgeladenen Berichte (`a_gegner`, werden beim Öffnen des Scoutings durch den Trainerstab nach
  `sc_berichte` gespiegelt, damit Scouts sie auch sehen).
- Von Scouts im Reiter **„Berichte hochladen“** hochgeladene PDFs → Firestore `sc_berichte/{Spielnummer}` (`{j}`),
  Liga wird aus dem Bericht erkannt (Regionalliga/Oberliga/Verbandsliga).
- Scout-Daten je Spielerin → `sc_spieler/{Schlüssel}`: Beobachtungsliste, Status, Torhüterin, Notizen (mit Autor/Datum).
- Liga je Spiel: Feld `liga` (`RL`, `OL`, `VL`), ohne Angabe `OL`.
- **Verbandsliga Saar** holt der Montags-Abruf in `gegner_daten.json` → `ligen.VL.games` (Start-ID 399685,
  `2627SARVLERWA0105` = 399693). Getrennt von `games`, damit Oberliga-Tabelle, Ligastatistik und Spielberichte unberührt bleiben.
- **Regionalliga Südwest** holt der Abruf in `ligen.RL.games` (Start-ID 428893, `2627RSWRLERWA0103` = 428898). Einzelne
  Berichte enthalten nur Endstand und Kader ohne Spielverlauf (z. B. 428899) – die werden übersprungen (keine Spielerinnen-Werte).
- Der Gegner-Upload (Team-Board) weist Verbandsliga- und Regionalliga-Berichte ab; die gehören ins Scouting.
- **Abruf in kleinen Paketen:** Der tägliche Abruf holt RL/VL nach Oberliga und Pokal, höchstens 40 Anfragen je Lauf. Nach einer
  Pause (z. B. Sperre durch handball360) füllt sich das Scouting so nach und nach, ohne viele Anfragen auf einmal. Solange
  handball360 GitHub sperrt: Reiter „Berichte hochladen“ → **Fehlende Spielberichte** – das Board listet die fehlenden RL/VL-Nummern,
  der iPhone-Kurzbefehl „Moskitos Spielberichte“ lädt sie paketweise (40) herunter, danach alle auf einmal hochladen.

## Berechnung

- **Liga-Faktor:** 3. Liga 2,0 · Regionalliga Südwest 1,5 · Oberliga Saar 1,0 · Verbandsliga Saar 0,5 (Team-Board 4.44). Die 3. Liga erscheint, sobald Berichte von ihr hochgeladen sind (kein automatischer Abruf).
- **Scout-Score** = gegnerbereinigte Tore je Spiel × Liga-Faktor × Rollenfaktor × Konstanzfaktor − Disziplin.
  - gegnerbereinigt: Tore gegen den Tabellenersten ×1,2, gegen den Letzten ×0,8 (linear dazwischen).
  - Rollenfaktor: 0,9 + Anteil an den Teamtoren (0,9 … 1,3).
  - Konstanzfaktor: 1,1 (gleichmäßig) … 0,9 (stark schwankend), aus dem Variationskoeffizienten der Tore.
  - Disziplin: −0,15 je Disziplinpunkt pro Spiel. Punkte: Gelbe Karte 0,5 · 2 Min. 1 · direkte Rote Karte 4 · Blaue Karte 5
    (Rot nach der 3. Zeitstrafe zählt nicht extra).
- **Rangliste** ab 4 Spielen und mindestens 1 Tor: Top 50 gesamt, Top 25 je Liga. Moskitos 1/2/3 werden markiert.
- **Form:** gegnerbereinigte Tore der letzten 3 Spiele, ▲/▼ gegenüber dem Saisonschnitt.
- **Torhüterinnen:** in den Berichten nicht erkennbar → im Profil als „Torhüterin“ markieren; Liste mit Gegentoren
  des Teams in ihren Spielen (nur Anhaltspunkt).
- **Wochenbericht** (Mo–So): Spielerin der Woche und Torschützinnen je Liga, Top-50-Bewegung (Aufsteigerinnen, neu,
  herausgefallen), Formstärkste; als PDF/PNG/Teilen.

## Export

Im Scouting oben rechts **„Export ▾“** (gleiches Menü wie in allen Bereichen):
- **Gesamtbericht** (PDF, Bild, Teilen): Top 50 gesamt, Top 25 je Liga, Beobachtungsliste mit Status und Notizen,
  Torhüterinnen, aktueller Wochenbericht – am Ende **Erklärung** (Berechnung) und **Legende** der Spalten.
- **Diese Ansicht** als PDF (Top 50, Top 25 je Liga, Wochenbericht, Beobachtungsliste, Torhüterinnen), ebenfalls mit Erklärung
  und Legende; im Profil „Profil als PDF“ (mit Erklärung), im Wochenbericht „Wochenbericht als PDF“.
- **Alle Spielerinnen als CSV** (Excel: Semikolon, Dezimalkomma, UTF-8): Ränge, alle Kennzahlen, Beobachtung, Status,
  Torhüterin, Notizen; Erklärung unten in der Datei.

## Firestore-Regeln

Die vollständigen Regeln liegen in `firestore.rules` im Repo-Root. Einfügen: Firebase-Konsole → Firestore Database →
Regeln → alles ersetzen → Veröffentlichen. Scouting-Teil:

```
match /sc_spieler/{id}  { allow read, write: if isCoach() || isScout(); }
match /sc_berichte/{id} { allow read, write: if isCoach() || isScout(); }
```

Scouts haben sonst keinen Zugriff (kein `a_*`, `t_*`, `team/summary`, `profiles`, `rsvp`, keine fremden Zugänge).

## Datenschutz

Profile namentlich genannter Spielerinnen anderer Vereine nur intern verwenden. Notizen und Bewertungen liegen nur in
Firestore (nicht im öffentlichen Repo); Exporte sind als „nur für den internen Gebrauch“ gekennzeichnet.

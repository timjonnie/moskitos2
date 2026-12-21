# Moskitos 2 – Team-Board (Projektwissen für Claude Code)

Analyse- und Trainertool für die Frauenmannschaft **Moskitos 2** (HSG DJK Marpingen-SC Alsweiler II),
Oberliga Frauen HV Saar, Saison 2026/2027. Läuft als statische Website auf **GitHub Pages** (Branch `main`, Root).
Sprache im Projekt: **Deutsch** (UI, Texte in Du-Form, Commit-Messages). Mannschaftskürzel **F2** (nie „M2“),
die Startseite heißt **„Team-Board“**.

Daten liegen in **Firebase** (Projekt `moskitos2-fe016`, Spark-Tarif, Firestore `europe-west3`, Auth per
E-Mail/Passwort). Die HTML-Dateien sind nur noch Code – Inhalte werden nicht mehr per Export hochgeladen.

Die Vorgeschichte aus Claude Chat und Cowork steht in `docs/VERLAUF.md` – vor größeren Änderungen lesen.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Team-Board 4.62: Firebase-Login, Leiste Start · `#spiele` · `#liga` (Oberliga/Pokal) · `#gegner` · `#team` · `#mehr`, dazu `#scouting`, `#vorbereitung`, `#auswertung` (Trainer: gewählte Spielerin), Ersteinrichtung/Umzug. Alte Adressen `#berichte`, `#pokal` leiten um |
| `analyse/index.html` | Spielanalyse 2.28 (Firebase-Modus, Präfix `a_`); gleicher Name im Feld und im Tor → Torhüterin als „Name (TW)“ getrennt (`canonF`/`canonG`, auch im Team-Board `buildData`/Verwaltung), Namens-Zuordnung je Position (`feld:Name`/`tor:Name` in `settings/aliases`); **ohne Gegneranalyse** – der Reiter „Gegner“ führt zu `../#gegner` |
| `training/index.html` | Trainertool 1.14 (Firebase-Modus, Präfix `t_`). Aus dem Team-Board in zwei Bereichen geöffnet: `?bereich=orga` = **Spiel-Orga** (Kader, ZN/Sek, SR-Kosten), `?bereich=training` = **Training** (Übungen, Training, **Tafel**); ohne Parameter alle 5 Punkte (`BEREICHE`, `tabErlaubt`) |
| `board.json`, `alt/` | Alte verschlüsselte Daten – **nur für den einmaligen Umzug**, danach löschen |
| `gegner_daten.json` | Öffentliche Spielberichte (`games` = Oberliga), `ligen.RL`/`ligen.VL` (Regional-/Verbandsliga, nur Scouting), `cup`, Termine (`fixtures`); wird montags automatisch erneuert |
| `spielberichte_abruf.js` | Node-Skript: zählt handball360-IDs ab `START_ID` hoch, lädt PDFs, schreibt `gegner_daten.json`. **Kleine Pakete:** höchstens `PAKET` (40) Anfragen je Lauf mit 1,5 s Pause; fertige Spiele, Spiele in der Zukunft, fremde Ligen (`data.scan.*.fremd`) und leere Nummern (eine Woche) werden nicht angefragt; Reihenfolge OL → Pokal → RL → VL → Neu-Einlesen (`g.ps` < `PARSER_STAND`). Fortschritt in `data.scan` |
| `ga_parse.js` | PDF-Auslese (pdf.js) – **gleiche Logik wie im Team-Board** (`gaParse` vor `ga_module`); Änderungen an beiden Stellen synchron halten |
| `.github/workflows/montag.yml` | Täglich 05:23 UTC (kleines Paket) und Montag 13:47 UTC Abruf, Commit durch „Gegneranalyse-Bot“. **handball360 sperrt GitHub seit Ende 11/2026** (Connect-Timeout) – dann nur `::warning::`, kein roter Lauf; fehlende Berichte über „Fehlende Spielberichte“ (iPhone-Kurzbefehl + Upload, `fbPanel`) |
| `.github/workflows/pages.yml` | Veröffentlicht die Website (Pages-Quelle „GitHub Actions“); läuft bei Push auf `main` und nach dem Montags-Abruf |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA (installierbar, Service Worker cacht bewusst nichts) |
| `moskitos2-update2.zip` | Älteres Update-Paket, überholt |
| `ANLEITUNG.md` | Anleitung für Menschen (Firebase-Ablauf, Stand 31.10.2026) |
| `docs/SCOUTING.md` | Scouting-Tool: Rollen, Daten, Berechnung, Firestore-Regeln |
| `firestore.rules` | Firestore-Regeln (Rollen admin/trainer/spielerin/scout); in der Firebase-Konsole einfügen. Bei neuen Sammlungen hier ergänzen und mit dem Emulator testen |

## Wichtige Eigenschaften

- **Alles in einzelnen, selbstständigen HTML-Dateien** (CSS/JS inline, kein Build-Schritt, kein Framework).
  Die Dateien sind groß (Training ~3,8 MB im alten Stand) – gezielt mit `grep`/Offsets lesen, nicht komplett.
- **Eingebettete Bausteine** (inline in den HTML-Dateien, keine eigenen Dateien):
  `fb.js` (`window.MKFB`: Firebase Compat SDK 10.12.2, **Zwischenspeicher auf dem Gerät** `enablePersistence` (schneller Start, nur Änderungen vom Server), Benutzername → `u@moskitos2.team`, `ns()`-Wrapper mit
  Claude-DB-API, Dokumente als `{j: JSON.stringify(obj)}`, Bilder als Data-URL ≤ 450 KB),
  `fbmod.js` (stellt in den Modulen `window.claude.use(...)` bereit, nur wenn kein echtes `window.claude` da ist;
  ohne Login/Rolle → `../?ziel=…`), `mksite.js` (`window.MKSite`, Leiste/Footer/Theme), `ga_module.js` (`MKOpp`, Gegneranalyse – **nur noch im Team-Board**),
  `mkhold` (`<script id="mkhold-js">`, Team-Board + Trainertool: Knöpfe mit `data-hold` = **gedrückt halten zum Löschen**, Tastatur → Rückfrage),
  `mkfit` (`<style id="mkfit-css">` + `<script id="mkfit-js">`: auf dem Handy ≤ 700 px werden zu breite Tabellen
  automatisch zu Karten, Klasse `mkst`; Tabelle mit `data-nofit` ausnehmen; außerdem iPhone-Zoom aus: Felder ≥ 16 px, `touch-action:manipulation`, Gesten blockiert).
  Bausteine, die in mehreren Dateien stecken, **überall gleich halten**.
- **Firestore:** `a_*`/`t_*`/`team/summary`/`profiles/{pid}` als `{j}`; `users/{uid}` `{u, role, pid}`, `config/owner`,
  `tb_settings/*`, `rsvp/*` roh; hochgeladene Spielberichte in `a_gegner`, für Spielerinnen in `team/summary.upl` (nur noch nicht abgerufene); SR-Belege als Bilder in `t_srbelege/{id}` (`{j}` mit `pages`), Metadaten am Spiel `belege` (Einzelwerte je SR, Status, Fragen), Entscheidungen zu Hinweisen in `t_settings/main.srDec` (nur darauf greifen die Regeln). `publish()` im Team-Board berechnet Team-/Profildaten
  im Browser eines Trainers (keine Cloud Functions im Spark-Tarif), schreibt nur bei geändertem Hash.
- **Disziplinpunkte** (eine Stelle: `dpKinds`/`dpSide`/`dpTxt`, top-level vor `ga_module` im Team-Board): Gelbe Karte 0,5 · 2 Min. 1 · direkte Rote 4 · Blaue 5; Rot nach der 3. Zeitstrafe derselben Spielerin 0 extra.
  Blaue Karte = `disq` mit `ber:1` (der Parser liest dafür die Kader-Spalte „Ber.“, `gaBer`). Alle Disziplin-Anzeigen nutzen diese Punkte.
- **Tempo** (seit 4.61): Start lädt Trainerdaten, Rückmeldungen und Vorbereitung **parallel**; Banner „Spielberichte fehlen“ liest nur
  `sc_spieler/_fehlend` (`fbSubscribe`) – vorhandene RL/VL-Berichte als Index `have` (bei Upload und `fbSyncHave` gepflegt), alle `sc_berichte`
  lädt erst das Scouting (`scSubscribe`); `a_gegner` wird nur einmal gelesen (`UPL_ALL` aus der Beobachtung für `uploadsForPlayers`).
- **Kompakt/Effekte** (seit 4.61): Gegner = Kurzprofil (Kennzahlen, 5 Auffälligkeiten + „weitere“, Top-3-Torschützinnen) + aufklappbare
  Abschnitte (`gaFold`, Grafiken zeichnet `gaDraw` erst sichtbar); Spiele: nur 2 neueste Spieltage offen (`br-st`); Start: „Form und Tabelle“;
  Team: Saisonverlauf/Teamwerte/Termine aufklappbar; lange `p.sub/.note` (> 170 Zeichen) automatisch auf 2 Zeilen + „Mehr“ (`clampLong`,
  ausnehmen mit `data-full`); gleitende Markierung in Leiste und `.seg` (`fxPill`); Lade-Platzhalter `#skel` (`body.loading`); Export-Knöpfe
  mit Ladebalken und „✓ Fertig“ (`fxBusy`/`fxDone`); sanftes Eindrücken, Menüs klappen vom Knopf aus auf; `prefers-reduced-motion` beachtet.
- **Struktur Team-Board** (seit 4.39): Leiste `#tabbar` (Handy unten fest, Desktop oben), `route()`/`curView()` schalten die Views
  (`VIEWS`). Liga und Pokal teilen eine Abschnittsliste `lgParts(comp)` (Ansicht und Export); Spiele zeigen erst den Kurzbericht
  (`brDetail(g)`), `brDetail(g,0)` = Rest, `brDetail(g,true)` = alles für den Export. **Ein Export-Menü** `xMenu(items,label,extra)`
  (top-level) für alle Bereiche – neue Exporte dort einhängen, keine eigenen Knopfreihen.
- **Fehlende Spielberichte** (`fbPanel`/`fbListe`/`fbUpload`, seit 4.40, in Spiele für den Trainerstab und Scouting → Berichte hochladen):
  Liste aus `league_fixtures`/`cup` (vergangen = frühere Tage oder am Spieltag ab 2 h nach Anwurf, `fbVorbei`, Ortszeit `fbHeute`; noch kein Bericht) – Bericht ohne Spielverlauf bei Spielen der letzten 3 Tage: `nix` = Zeitstempel, nach 3 h wieder angeboten (sonst Datum, 7 Tage); Knopf „Jetzt erneut prüfen“ (`fbZurueck`, `data-fbretry`); RL/VL-Spiele des Tages (bekanntes Datum in `offen`) erst ab 22 Uhr; schon einmal ohne Bericht (`nix` mit Datum, älter als 7 Tage) und Pokalrunden ohne Termin = **Nachprüfung** (`re`): kommen hinten ins Paket, zählen nicht im Banner/„offen“; `nix` wird 150 Tage gemerkt und Abtasten der RL/VL-Nummern (`FB_LIGEN`, Ende nach 15 fremden
  Nummern); Paket (40 Links) per Zwischenablage an den iOS-Kurzbefehl „Moskitos Spielberichte“ (`shortcuts://run-shortcut`; 10 Aktionen:
  Ordnerinhalt abrufen → Wenn hat Wert: Dateien löschen → Zwischenablage → URLs aus Eingabe → Mit jedem wiederholen [Inhalte von URL, Namen = Wiederholungsindex.pdf, Datei sichern, Warten 2 s]).
  `1.pdf`… werden über das gemerkte Paket (`mk2_fehlend.paket`, mit Zeitstempel) der Spielnummer zugeordnet. Upload sortiert:
  OL/Pokal → `MKOpp.store` (a_gegner), RL/VL → `sc_berichte`. Gemerkt in Firestore `sc_spieler/_fehlend` (für alle Geräte; die
  Scouting-Logik liest `SCD.sp` nur per Schlüssel) und zusätzlich `localStorage mk2_fehlend` (fremd/offen/nix/paket).
  Banner `#fbHint` oben in allen Bereichen (Trainerstab und Scouts) „X Spielberichte fehlen → Jetzt holen“, ausgeblendet wenn alles da ist; `#fehlend` öffnet Spiele mit offenem Kasten
  (für die iPhone-Automation montags 19 Uhr).
- **Team → Werkzeuge** (Kacheln, Raster fest: Handy 2 Spalten, ab 700 px 4): Spiel-Orga (oben links) · Spiel erfassen · Spielanalyse · Scouting ·
  Saisonvorbereitung (`.t-wide`: Handy ganze Breite, Desktop 2 Spalten) · Spieltag-Mappe · Training (immer unten rechts, `.tool.t-last`).
- **Saisonvorbereitung** (`#vorbereitung`, `renderVB`, alles mit Präfix `vb`): Plan `vb/{id}` als `{j}` (Termine `ev` mit Art halle/outdoor/spiel/event,
  Phasen, Ferien, Orte, Wöchentlich, Trainingstage `days` – Vorlagen ohne Datum) – lesen Trainerstab + Spielerinnen; nur Trainerstab: `t_vb/{id}`
  (VB-Gegner, Kaderplanung Ist/Planung/Soll, Ansprechpartner, Checkliste). Reiter Überblick (Phasenleiste, Zahlen, Hinweise, Checkliste) · Kalender ·
  Termine (nach KW) · Trainingstage · VB-Gegner · Kaderplanung; Bearbeiten über einen Dialog `vbForm`. Zu-/Absage über `rsvp` (kind `v`,
  ref `Plan~Termin`, erscheint auch in „Meine nächsten Termine“ und „Rückmeldungen“). **Excel einlesen** (`vbParseWb`, ExcelJS 4.4.0 von cdnjs,
  erst bei Bedarf geladen) liest die Vorlage „Saisonvorbereitung“ (Blätter Kalender, VB-Gegner, Trainingstage, Laufplan & Spiele, Kader;
  **Jugend wird bewusst nicht übernommen**); Farben: Theme 7 in der Tagesspalte = Schulferien, Markierung S/E = Spiel/Event. Vergangener Plan →
  Angebot „kommende Vorbereitung anlegen“ (`vbNext`: +52 Wochen, einmalige Ganztags-Events und Spieltage weg, VB-Spiele „Gegner offen“).
  Export im Menü: Kalender ausgefüllt/blanko als Excel (Monatsraster wie die Vorlage, plus Blätter Termine, Trainingstage, beim Trainerstab
  VB-Gegner und Kader) und PDF (A4 quer, eigener PDF-Bau `vbPdf`). Feiertage Saarland automatisch (`vbHolidays`). Die Excel-Datei mit Namen,
  Telefonnummern und Geburtsdaten **nie ins Repo**.
  Planen: Termin „wöchentlich wiederholen bis“, „Kopie anlegen“, „Woche kopieren“ (Termine nach KW); Felder im Termin-Dialog je Art (`w`).
  Sommerferien Saarland in `VB_FERIEN` (2026, 2027 – neue Jahre ergänzen), Hinweis mit Ein-Klick-Eintrag. Am Desktop ≥ 1100 px breiter
  (4 Monate nebeneinander, Überblick zweispaltig: links Termine, Wöchentlich/Orte, Ansprechpartner – rechts Hinweise, Checkliste), am Handy Dialog als Blatt von unten; Datumsfelder in Zeilen ohne feste Breite (iOS).
  Kalender: Wochenende/Feiertag = grünes Tagesfeld, Schulferien = dezenter grauer Balken rechts (neben der KW), Phase = Farbstrich links
  plus Beschriftung am ersten Tag; Phasenfarben `VB_PH` bewusst ohne Blau/Gelb/Rot/Grau/Grün (das sind Termin-Arten und Wochenende).
  Exporte genauso: PDF grauer Balken rechts + Phasenstrich links; Excel dicker grauer Rand rechts (KW-Spalte) + Phasenfarbe als Rand links.
  Phasenfarbe je Phase änderbar (`phases[].col`, sonst `VB_PH`, `vbPhCol`). Hallenschließzeiten `closed[]` (Plan bearbeiten; Hinweis-Knopf
  „erste 3 Ferienwochen“, `vbZu`): Zickzack im Ferienbalken (App/PDF), Excel gestrichelter dunkler Rand; Hinweis bei Hallenterminen in der Schließzeit.
- **Tafel** (Trainertool, `tafel.css`/`tafel.js` vor `/* ---------- Events ---------- */`, Sammlung `t_boards`): Zeichenbrett im Maßstab
  1 Einheit = 1 m. Halbfeld 20×20 (Tor oben bei y=0: nur 2 kurze Querstriche bei x=8,5/11,5; Torraum = Viertelkreise r 6 m um die Pfosten
  + 3 m Gerade; 9-m-Linie gestrichelt; 7-m-Strich 1 m; 4-m-Strich 15 cm), Ganzfeld 40×20 (Halbfeld per Matrix gespiegelt), quer/hochkant
  (`m2-tafel-hoch`). Elemente `{t,x,y,s,r,c,l}`, Linien zusätzlich `x2,y2` und Kurvenpunkt `cx,cy`; Phasen `phases[].items`. Speichern
  `put('boards',…)`, PDF (A4 quer, JPEG), in Übungen „Skizze zeichnen“ → Bild als `sketch` + Tafel als `board` (bleibt bearbeitbar).
  SVG muss gültiges XML sein (keine doppelten Attribute), sonst scheitern PDF/Skizze. Testzugriff `window.MKTafel`.
- **Spieltag-Mappe** (`#mappe`, `mpGames`/`mpSections`/`mpExport`): kommende Spiele aus `fixtures` + Kaderplaner (`COACH.T.games`, nach
  Datum zusammengeführt, sonst ±14 Tage + Gegnername `sameTeam`; Datum/Uhrzeit/Halle aus dem Kaderplaner). Gegner ohne Oberliga-Berichte (z. B. Pokal gegen
  RL-Team): Trainerstab bekommt „Gegner kompakt“ aus Scouting-Berichten (`SCD.ber`, bei Bedarf `scSubscribe`) und Pokal; `MKOpp.facts(team, extraGames)`. Abschnitte: Spiel & Anfahrt, Gegner kompakt (mit `MKOpp.facts` = „Das fällt auf“, nur Trainerstab), Kader
  (nur Dabei/Offen, `kaderStatus` – dieselbe Logik wie „Rückmeldungen“ auf Start), Orga (ZN/Sek aus `t_staff`, SR aus `t_refs`, Hinweis).
  Export Trainerstab (alles) / Mannschaft (ohne „Das fällt auf“ und Hinweis). Spielerinnen sehen nur Spiel & Anfahrt und Gegner kompakt. Die Zurück-Leiste der Module (`mksite`) führt zu `../#team`.
- **Rollen:** Admin (alles + Verwaltung), Trainer (Board, Training, Analyse, Gegner, alle Profile, Scouting),
  Scout (sieht nach dem Login nur `#scouting`, Daten in `sc_spieler`/`sc_berichte`, siehe `docs/SCOUTING.md`; Liga-Faktoren in `SC_LIGEN`:
  3. Liga 2 · RL 1,5 · OL 1 · VL 0,5),
  Spielerin (nur eigenes Profil, `team/summary`, Gegneranalyse – **keine fremden Daten, keine Rankings**,
  serverseitig über Regeln erzwungen).
- **Datenschutz:** Repo ist **öffentlich**. Keine Zugangsdaten, Tokens oder personenbezogenen Daten committen
  (Ausnahme: offizielle Spielberichtsdaten in `gegner_daten.json`).
- **localStorage-Schlüssel** beginnen mit `mk2` (`mk2theme`, `mk2_gegner`, `mk2_gegner_notiz_…`).
- **Design „Kipper-CI“:** Lexend; Nachtblau `#1B2A4A`, Orange `#C2410C`, Holz `#F6C98B`, Ink `#0E1B2C`,
  Hintergrund `#F7F5F1`; Überschriften mit orangem Punkt („Moskitos 2.“); Hell/Dunkel; mobil zuerst, kein
  horizontaler Überlauf und **kein seitliches Wischen auf dem Handy** (alles auf einen Blick, keine Scrollbalken); Version + Datum im Footer; **kein Name/Logo des Admins**. Status nur als Klartext
  (Dabei/Offen/Absage/Nicht nominiert).

## Arbeiten im Repo

- Lokal testen: `python3 -m http.server 8000` im Repo-Root, dann `http://localhost:8000/`.
- Montags-Abruf lokal: `npm install --no-save pdfjs-dist@3.11.174 && node spielberichte_abruf.js`
  (braucht Netzzugriff auf handball360.isquad.de).
- Pokal: `POKAL.start` in `spielberichte_abruf.js` = erste `id_partido` des Pokal-Blocks (2026/27: 687617, alle Runden vorab
  angelegt). Daten in `gegner_daten.json` → `cup`; eigene offene Pokalspiele zusätzlich in `fixtures` mit `comp:"Pokal"`.
  Liga-Auswertungen filtern `comp!=="Pokal"`. Neue Saison: neuen Startwert eintragen (Spielbericht-Link von handball.net).
- Neue Saison: `START_ID`, `SAISON` im Abruf-Skript und Teamnamen in `GA_TEAMS` (`ga_parse.js`) anpassen.
- Nicht direkt auf `main` entwickeln; `main` ist die Live-Seite.
- `gegner_daten.json` **nie von Hand überschreiben** – die pflegt der Montags-Bot.
- Bei Änderungen Versionsnummer/Datum im Footer hochzählen.
- Vor dem Push testen: Syntax-Check und Playwright-Durchlauf mit Fixtures bzw. Firebase-Mock
  (echte Firebase-Daten sind hier nicht zugänglich).
- Offene Aufgaben und bekannte Einschränkungen: `docs/VERLAUF.md`, Abschnitte 4 und 5.

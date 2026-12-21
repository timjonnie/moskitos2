# Projektverlauf aus Claude Chat und Cowork

Diese Datei sammelt alles, was in früheren Chats und Cowork-Sitzungen zu Moskitos 2 besprochen und
entschieden wurde, damit Claude Code darauf aufbauen kann. Dateien selbst liegen bereits im Repo.

## So füllst du diese Datei

In **jedem** alten Chat bzw. jeder Cowork-Sitzung zu Moskitos 2 diesen Prompt absenden und die Antwort
unten als neuen Abschnitt einfügen (oder in Claude Code einfügen: „Trag das in docs/VERLAUF.md ein“):

> Fasse dieses Gespräch als Übergabe für einen Entwickler zusammen, der am Repo moskitos2 weiterarbeitet.
> Gliederung: 1. Ziel des Gesprächs, 2. Was wurde gebaut/geändert (Dateien, Funktionen, Versionsnummern),
> 3. Getroffene Entscheidungen und warum, 4. Bekannte Fehler und Einschränkungen, 5. Offene Aufgaben und Ideen,
> 6. Wichtige Regeln/Vorlieben (Design, Texte, Datenschutz). Keine Passwörter oder personenbezogenen Daten.
> Als Markdown, knapp und vollständig.

## Abgleich mit dem Repo (Stand 31.10.2026)

- Team-Board 4.1 und Spielanalyse 2.5 (29.10.2026) sind im Repo und laufen im Firebase-Modus
  (Projekt `moskitos2-fe016`). `fb.js`, `fbmod.js`, `mksite.js` und `ga_module.js` gibt es **nicht als eigene
  Dateien** – sie sind inline in `index.html`, `analyse/index.html` und `training/index.html` eingebettet.
- `firestore.rules` liegt seit 29.11.2026 im Repo (neu aus allen Zugriffen im Code abgeleitet, mit Emulator getestet).
- `alt/`, `board.json` und `moskitos2-update2.zip` liegen noch im Repo (nach dem Umzug löschen).

## Zusammenfassungen

<!-- Hier je Chat/Cowork-Sitzung einen Abschnitt einfügen: ### Datum – Thema -->

### bis 29.10.2026 – Gegneranalyse, Team-Board, GitHub Pages, Firebase

#### 1. Ziel des Gesprächs

- **Gegneranalyse** für die Damenmannschaft (Oberliga Frauen Saar, Saison 2026/27) auf Basis der offiziellen
  Spielberichte (handball360/DHB), wöchentlich automatisch aktualisiert.
- **Zusammenführung** von Trainertool, Spielanalyse und Gegneranalyse zu einer Website („Team-Board“) mit
  **zentralem Login und Rollen**.
- **Umzug** von Netlify auf **GitHub Pages**, danach von verschlüsselten Einzeldateien auf eine
  **Online-Datenbank (Firebase)**, damit nicht mehr nach jeder Änderung `index.html` exportiert und hochgeladen werden muss.
- **Spielerinnenprofile:** volle eigene Daten, kein Vergleich mit anderen.

#### 2. Was wurde gebaut/geändert

**Repo-Struktur** (GitHub Pages, Branch `main`, Root)

```
index.html                 Team-Board (Login, Dashboard, Gegner, Auswertung, Verwaltung)
manifest.webmanifest       PWA (start_url ./, standalone, theme #1B2A4A)
sw.js                      No-op-Service-Worker (nur Installierbarkeit, kein Cache)
icons/                     icon-192.png, icon-512.png, apple-touch-icon.png („F2.“)
gegner_daten.json          Öffentliche Spielberichtsdaten (vom Montags-Abruf gepflegt)
spielberichte_abruf.js     Node-Scraper handball360 → gegner_daten.json
ga_parse.js                PDF-Parser (pdf.js-Textpositionen), geteilt von Scraper und Tool
analyse/index.html         Spielanalyse (Firebase-Modus)
training/index.html        Trainertool (Firebase-Modus)
.github/workflows/montag.yml   Cron Mo 05:00 UTC, node 24, actions v5, commit gegner_daten.json
ANLEITUNG.md
alt/ + board.json          Nur für den einmaligen Umzug, danach löschen
```

**Versionen** (Stand Übergabe)

- **Team-Board 4.1:** Firebase, Rückmeldungen aus dem Trainertool.
- **Spielanalyse 2.5 / Trainertool 1.3:** Kipper-CI, Gegner-Reiter, Bereichs-Navigation, F2. Die ausgelieferten
  Dateien entsprechen den Artefakt-Live-Versionen plus Firebase-Shim.
- **Claude-Artefakte** (Spielanalyse, Trainertool) existieren weiter mit eigener Claude-Datenbank. Sie sind nicht
  mehr die führende Datenquelle.

**Kernbausteine**

- **`fb.js` (`window.MKFB`)**
  - Lädt das Firebase Compat SDK 10.12.2 von gstatic.
  - `email(u)`: Benutzername → `u@moskitos2.team`.
  - `ns(fs, prefix)`: Wrapper mit derselben API wie die Claude-Datenbank (`collection/doc/get/set/delete/onSnapshot`).
    Speichert Dokumente als `{j: JSON.stringify(obj)}`, weil Firestore keine verschachtelten Arrays erlaubt.
  - `assets.upload`: verkleinert Bilder auf max. 1400 px, JPEG, ≤ 450 KB, als Data-URL.
- **`fbmod.js`**
  - Nur aktiv auf `…/analyse/` bzw. `…/training/` und nur, wenn kein `window.claude` existiert.
  - Stellt `window.claude.use("db"|"user"|"assets")` bereit, Präfix `a_` bzw. `t_`.
  - Ist niemand angemeldet oder fehlt die Rolle Trainer/Admin, leitet es um auf `../?ziel=…`.
  - Die Module setzen `S.role` bzw. `ROLE` aus `MKFB.role`.
- **`mksite.js` (`window.MKSite`):** Leiste „← Team-Board“, Footer-Link, Theme aus `localStorage.mk2theme`.
- **Team-Board (`index.html`)**
  - Firebase-Login.
  - **Ersteinrichtung/Umzug:** liest `alt/*.html` und `board.json`, entschlüsselt mit den bisherigen Zugangsdaten
    und schreibt nach Firestore.
  - **Rollenansichten:**
    - Trainer/Admin: Kacheln, Schnellaktionen, Profilansicht, Rückmeldungen, Verwaltung.
    - Spielerin: Mein Dashboard, „Meine Auswertung“, Zu-/Absage, Gegner.
  - **Öffentliche Kennzahlen** aus `gegner_daten.json`: Tabelle, Form, Trend, nächstes und letztes Spiel.
  - **Gegneranalyse** (`#gegner`) mit `ga_module.js` (MKOpp), für alle Rollen nur lesend.
  - **Auswertung** (`#auswertung`): KPI-Kacheln mit Sparklines, Diagramme je Spiel, Plus/Minus, Spieltabelle mit
    Details. Formeln identisch zur Analyse (`fplus/fminus/gplus/gminus`, Effektivität = Σplus/(Σplus+Σminus),
    Durchschnitte nur über Spiele mit Aktionen).
  - **`publish()`** berechnet Team- und Profildaten clientseitig, sobald ein Trainer das Board öffnet. Geschrieben
    wird nur bei geändertem Hash.

**Firestore-Datenmodell**

| Pfad | Inhalt | Kodierung |
|---|---|---|
| `a_games/*`, `a_settings/aliases`, `a_gegner/*` | Spielanalyse | `{j}` |
| `t_players/*`, `t_games/*` (inkl. `squad`), `t_sessions/*`, `t_drills/*`, … | Trainertool | `{j}` |
| `team/summary` (inkl. `hash`), `profiles/{pid}` | berechnete Daten | `{j}` |
| `users/{uid}` `{u, role, pid}`, `config/owner`, `tb_settings/map\|pending`, `rsvp/{k}_{id}__{pid}` | Verwaltung, Rückmeldungen | roh |

- **`firestore.rules`:** Der Server erzwingt die Rollen (Datei im Repo, in der Firebase-Konsole einfügen).
- **Firebase-Projekt:** `moskitos2-fe016`, Spark-Tarif, Firestore in `europe-west3`, Auth per E-Mail/Passwort,
  autorisierte Domain = GitHub-Pages-Domain.

#### 3. Getroffene Entscheidungen und warum

- **GitHub Pages statt Netlify:** keine Deploy-Credits, gleiche Origin für alle Module (geteilter Auth-State), Versionsverlauf.
- **Firebase statt Supabase:** Die Module nutzen bereits eine Firestore-ähnliche API, dadurch reicht ein Shim ohne
  Logik-Umbau. Spark pausiert nicht, die Datenbank liegt in Frankfurt.
- **Moduldaten als JSON-String:** robust gegen Firestore-Strukturlimits. Regeln greifen deshalb nur auf roh
  gespeicherte Dokumente (`users`, `rsvp`, `config`).
- **Profile serverseitig getrennt:** Spielerinnen haben keinen Zugriff auf `a_*`/`t_*`, nur auf ihr eigenes
  `profiles/{pid}` und `team/summary`. Rankings und Vergleiche bleiben technisch ausgeschlossen.
- **Profilberechnung im Client der Trainer**, weil Cloud Functions den Blaze-Tarif brauchen.
- **Bilder als Data-URL in Dokumenten:** Neuer Cloud Storage braucht ebenfalls Blaze.
- **Konten anlegen über eine zweite Firebase-App-Instanz:** Die Admin-Sitzung bleibt dabei erhalten.
- **Spielberichte von handball360.isquad.de** (`id_partido` fortlaufend, Saisonstart-ID 399579). handball.net
  rendert per JavaScript und liefert keine PDF-Links.
- **Parser über Spaltenmitten und Tabellen-Kopfzeilen:** Die PDFs haben zwei Tabellen nebeneinander und gelegentlich
  Mini-Tabellen untereinander. Endstand wird per Regex gefunden, weil das Label umbricht. Validierung: gezählte
  Tore = Endstand, sonst Hinweis „Prüfen“.

#### 4. Bekannte Fehler und Einschränkungen

- **Umzug nicht mit Echtdaten getestet**, weil die Daten verschlüsselt sind. Getestet ist er mit Fixtures und einem
  Firebase-Mock. Live geprüft sind nur Auth und Erreichbarkeit.
- **Kein Passwort-Reset durch Admins** (Spark, kein Admin SDK). Workaround: `users`-Dokument löschen und unter neuem
  Benutzernamen neu anlegen. Gelöschte Auth-Konten bleiben bestehen, ihr Benutzername ist dauerhaft belegt.
- **Profile und Teamwerte** aktualisieren sich erst, wenn ein Trainer das Team-Board öffnet.
- **Spielerinnen-Rückmeldungen (`rsvp`) fließen nicht ins Trainertool-`squad`.** Das Team-Board zeigt beides
  kombiniert, Selbstauskunft hat Vorrang.
- **Firestore-Dokumentlimit 1 MB:** Bilder sind auf 450 KB begrenzt. Sehr große Analyse-Spiele sind nicht geprüft.
- **`gegner_daten.json` ist öffentlich** und enthält Torschützinnen aus den offiziellen Berichten, also auch der
  eigenen Mannschaft.
- **Im Firebase-Modus zeigt die Spielanalyse noch Export- und Zugangsfunktionen** aus dem Artefakt-Modus. Sie sind
  obsolet, aber nicht ausgeblendet.
- **Vier Ligaspiele sind verlegt** und stehen offen: ST2, ST5 und zweimal ST6. Der Abruf erfasst sie, sobald ein
  Endstand vorliegt.
- **Pokal-Kennung im Abruf nicht hinterlegt:** In `KLASSEN` muss die Bezeichnung ergänzt werden, sobald das erste
  Pokalspiel gespielt ist.
- **Nach dem Umzug** müssen `alt/` und `board.json` aus dem Repo gelöscht werden.

#### 5. Offene Aufgaben und Ideen

- [ ] **Ersteinrichtung live durchführen.** Danach Sicherheitstest mit einem Konto ohne `users`-Dokument: darf nichts
  lesen und nichts schreiben.
- [x] **Rückmeldungen ins Trainertool übernehmen** (Team-Board 4.2, per Knopf), per Knopf oder automatisch nach `t_games.squad`.
- [x] **Analyse-UI im Firebase-Modus aufräumen** (Spielanalyse 2.6): Export, Netlify und modulinterne Zugänge ausblenden.
- [ ] Optional echte E-Mails pro Konto für den Passwort-Reset (`sendPasswordResetEmail`).
- [ ] Optional automatische Profil-Neuberechnung per Cloud Function (erfordert Blaze).
- [ ] **Einwilligungstext für Spielerinnen** zur Verarbeitung der Leistungsdaten.
- [ ] **Netlify und Claude-Artefakte** nach stabiler Phase stilllegen.
- Ideen: „Neu seit letztem Besuch“ erweitern, Mannschafts-PDF und Teilen-Bilder aus dem Team-Board erzeugen.

#### 6. Wichtige Regeln und Vorlieben

- **Design „Kipper-CI“:** Schrift Lexend. Nachtblau `#1B2A4A`, Buntstift-Orange `#C2410C`, Holz `#F6C98B`,
  Ink `#0E1B2C`, Hintergrund `#F7F5F1`. Überschriften mit orangem Punkt („Moskitos 2.“). Hell- und Dunkelmodus,
  mobil zuerst, nichts darf horizontal überlaufen. **Kein Name und kein Logo des Admins** in Ausgaben.
- **Benennung:** Mannschaftskürzel **F2** (nie „M2“). Die Startseite heißt **„Team-Board“**. Versionsnummer und
  Datum stehen im Footer.
- **Texte:** Deutsch, Du-Form, klare Handlungsanweisungen. Status nur mit Klartext-Labels
  (Dabei/Offen/Absage/Nicht nominiert).
- **Datenschutz:** Spielerinnen sehen nur eigene Daten und das Gesamtbild. Vergleiche und Rankings nur für Trainer.
  Keine personenbezogenen Daten in öffentlichen Dateien außer den offiziellen Berichtsdaten. Keine Zugangsdaten
  oder Tokens im Repo oder Chat.
- **Arbeitsweise:** Vor Änderungen den aktuellen Repo-Stand holen. Nur geänderte Dateien ausliefern.
  `gegner_daten.json` nie überschreiben, die pflegt der Bot. Änderungen an Modulen auch in die Artefakt-Vorlagen
  übernehmen, falls diese weiter genutzt werden. Vor der Auslieferung testen: Syntax-Check und Playwright-Durchlauf
  mit Fixtures bzw. Mock.

### 31.10.2026 – Umzug nach Claude Code

- `CLAUDE.md` und diese Datei angelegt; Projektwissen aus Chat/Cowork übernommen.
- **Team-Board 4.2:** In „Rückmeldungen der Spielerinnen“ pro Spiel Knopf „… ins Trainertool übernehmen“.
  Schreibt in `t_games/{id}.squad`: Zusage → `x`, Absage → `o`. Eine Zusage überschreibt kein `-` (nicht nominiert).
  Trainings haben im Trainertool keine Anwesenheitsliste – dort bleiben die Rückmeldungen nur im Team-Board.
- **Spielanalyse 2.6:** Im Firebase-Modus (`S.site`) sind „Zugänge und Rollen“, „Für die Mannschaft exportieren“ und
  „Stand aus der Mannschafts-Datei übernehmen“ ausgeblendet; stattdessen Hinweis auf sofortiges Speichern und das Team-Board.
  Der eingebettete Export-Bauplan (`window.__MK_TPL__`) wurde nicht angepasst.
- **`ANLEITUNG.md`** komplett auf den Firebase-Ablauf umgeschrieben.
- Getestet mit Playwright und Firebase-Mock (390 px Breite, kein Überlauf, keine Skriptfehler).

### 09.11.2026 – Spielberichte kamen scheinbar nicht an

- Der geplante Montagslauf ist am 09.11. nicht gestartet (am 02.11. lief er mit 8 h Verspätung). Der manuelle Lauf
  um 07:01 UTC war erfolgreich, `gegner_daten.json` enthielt danach den 8. Spieltag.
- **Fehler 1:** Im Team-Board zeigte `DATA_URL` auf `../gegner_daten.json` – auf GitHub Pages außerhalb von `/moskitos2/` (404).
- **Fehler 2:** Der Gegner-Baustein übernahm Termine und Datenstand aus dem Browser-Speicher (`mk2_gegner`) ungeprüft,
  auch wenn sie älter waren als die Datei. Dadurch alte Termine/falscher nächster Gegner. Jetzt nur, wenn neuer.
- Team-Board 4.3, Spielanalyse 2.7. Zeitplan auf krumme Minuten (05:23 UTC) plus zweiter Lauf 13:47 UTC;
  `git pull --rebase` vor dem Push, falls beide Läufe sich überschneiden.

### 11.11.2026 – Gegneranalyse komplett exportieren

- Neuer Bereich „Komplette Analyse exportieren“ im Gegner-Baustein (`MKOpp`, in `index.html` und `analyse/index.html`
  identisch). Erzeugt A4-PDF (mehrseitig, eigener PDF-Bauer ohne Bibliothek), langes PNG oder teilt das PDF per
  `navigator.share`. Immer helles Kipper-CI, Diagramme werden dafür kurz im hellen Farbschema neu erzeugt.
- Auswahl: „Das fällt auf“ (nur Trainerstab) und – nur in der Spielanalyse – Trainer-Notizen. Mit Haken wird die Datei
  als „Trainerstab“ gekennzeichnet (Kopf, Fußzeile, Dateiname), ohne Haken als „Mannschaft“.
- Sichtbar für Trainer/Admin: in der Analyse über `admin()`, im Team-Board über neuen Host-Hook `MKHost.canExport` (= `isCoach()`).
  Spielerinnen sehen den Bereich nicht.
- Team-Board 4.4, Spielanalyse 2.8. Getestet mit Playwright + Firebase-Mock und Sichtprüfung der PDF-Seiten.
- Bekannt: Sehr lange Namen werden in der Torschützinnen-Grafik links abgeschnitten (auch in der normalen Ansicht).

### 11.11.2026 – Eigene Auswertung aus den Spielberichten

- Gegner-Baustein (`MKOpp`, beide Dateien identisch): In der Auswahl oben „Moskitos 2 – eigene Auswertung“ (Optgroup
  „Eigene Mannschaft“). `analyse()` war schon mannschaftsneutral.
- Für die eigene Mannschaft statt „Gegen uns“/„Gemeinsame Gegner“ der Block „Heim und auswärts“ (`haLine`).
- Datenschutz: `R.teamOnly` blendet Spielerinnen-Grafik, -Tabelle und namensbezogene „Das fällt auf“-Punkte aus,
  wenn nicht Trainer/Admin (`canExp()`). Export: Mannschaftsversion ohne Spielerinnenwerte; mit Haken
  („Das fällt auf und Werte einzelner Spielerinnen“) Trainerstab-Version. Dateiname `Eigene_Auswertung_…`.
- Team-Board 4.5, Spielanalyse 2.9.

### 11.11.2026 – Veröffentlichung über eigenen Workflow

- Nach dem Merge von #5 brach GitHubs eingebauter Lauf „pages build and deployment“ zweimal mit `startup_failure` ab
  (ohne Job, ohne Protokoll); normale Workflows liefen. Live blieb Team-Board 4.4.
- Neu: `.github/workflows/pages.yml` (configure-pages, upload-pages-artifact, deploy-pages), ausgelöst bei Push auf
  `main`, nach „Spielberichte Montag“ (Bot-Commits lösen selbst keinen Push-Lauf aus) und per Knopf. `.nojekyll` ergänzt.
- Einmalig nötig: Settings → Pages → Source „GitHub Actions“.

### 11.11.2026 – Kurzlink „Bericht“

- Team-Board 4.6: In der Schnellzugriff-Leiste (Trainer/Admin) Knopf „Bericht“ → `#gegner` mit „Moskitos 2 – eigene Auswertung“.
  Neuer Hook `MKOpp.select(team)` (beide Kopien); Kachel „Gegner“ und „Zur Gegneranalyse“ setzen die Auswahl zurück
  auf den nächsten Gegner. Veröffentlichung läuft seit #6 über `pages.yml` (hat funktioniert).

### 11.11.2026 – Spielerinnen nach Namen statt Rückennummer zählen

- Fehler: Gegner-Baustein (`analyse()`) und Startseite (`teamProfile()`) fassten Tore über alle Spiele **nach Rückennummer**
  zusammen. Nummern wechseln aber oft (z. B. #21: viermal Jolien Atz, einmal Nele Dillo → „Nele Dillo 16 Tore“ statt 2;
  bei HC Perl „Jennifer Christ 16“ statt 27). In fast jeder Mannschaft betroffen.
- Jetzt Schlüssel = Name aus dem Spielbericht (klein, Leerzeichen normalisiert); ohne Namen Fallback `#Nr`.
  Angezeigt werden alle getragenen Nummern (`p.nrTxt`, z. B. „8/21“). Geprüft: Summe der Spielerinnentore = Mannschaftstore
  bei allen 11 Mannschaften; keine Schreibvarianten desselben Namens in den Berichten (nur Geschwister).
- Team-Board 4.7, Spielanalyse 2.10.

### 11.11.2026 – Spielverläufe farbig

- `cCurve()`: Jedes Spiel bekommt eine eigene Farbe (12er-Palette, ab dem 13. Spiel gestrichelt). Vorher waren nur Spiele
  mit zeitweise 2+ Toren Rückstand farbig, der Rest grau.
- Tipp auf ein Spiel in der Legende (`data-gahl`) hebt dessen Verlauf hervor, die anderen werden blass; erneuter Tipp hebt
  es auf. PDF-Export übernimmt die Farben (Legenden-Regex in `xLegend` angepasst).
- Team-Board 4.8, Spielanalyse 2.11.

### 12.11.2026 – Ligastatistik, Kachel „Trainer“

- Team-Board 4.9: Aufklappbarer Bereich „Ligastatistik“ über der Tabelle (`ligaStats()` in `index.html`, Vorlage: handballstatistiken.de).
  Werte: Spiele (Heim/Remis/Gast), Tore gesamt/Schnitt (Heim/Gast), höchster Heim-/Auswärtssieg, torreichstes/-ärmstes Spiel,
  meiste Tore/7m-Tore/Feldtore einer Spielerin in einem Spiel, beste Torschützin der Saison (nach Name+Mannschaft),
  7m-Quote, Zeitstrafen. Gleichstände werden alle genannt; Moskitos 2 orange. Für alle Rollen sichtbar (öffentliche Berichtsdaten).
- Kachel „Training“ heißt jetzt „Trainer“ (Ziel unverändert `training/`).
- Team-Board 4.10: Export der Ligastatistik (PDF eine A4-Seite, PNG, Teilen) für Trainer/Admin. Nutzt die Export-Bausteine
  des Gegner-Moduls, die jetzt als `MKOpp.x` bereitstehen (in beiden Kopien gleich). Daten über `ligaRows()`/`LIGA`.
- Team-Board 4.11: Ligastatistik um „Bester Angriff“ (Tore ÷ Spiele) und „Beste Abwehr“ (Gegentore ÷ Spiele) ergänzt,
  Gleichstand auf zwei Nachkommastellen → alle genannt. Export als ein Baustein, damit er immer auf eine A4-Seite passt.
- Team-Board 4.12: Ligastatistik nennt bei „Siebenmeter“ die beste Quote (ab 5 Würfen) und die meisten verwandelten 7m,
  bei „Zeitstrafen“ die Mannschaft mit den meisten Zeitstrafen je Spiel (Gleichstände: alle).
- Team-Board 4.13: Desktop-Anordnung `.row.lt` – links „Form und Trend“ + Tabelle, rechts Ligastatistik (kein Leerraum mehr links).
  Handy (≤ 700 px): Spalten per `display:contents` aufgelöst, Reihenfolge Form → Ligastatistik → Tabelle wie bisher.
- Team-Board 4.14: „Letztes Spiel“ links, „Nächstes Spiel“ rechts. „Form und Trend“ erweitert (`trendMore()`): Heim/auswärts,
  Halbzeiten, „Wann fallen die Tore?“ (Tore/Gegentore je 10 Min.), „Alle Ergebnisse“ mit Halbzeitstand – alles aus den
  öffentlichen Spielberichten, für alle Rollen. Linke Spalte und Ligastatistik dehnen sich (`flex:1`), Unterkanten bündig.

### 12.11.2026 – Seite „Ligastatistik“ (#liga)

- Vorschläge per Auswahl angenommen (alle). Neue Ansicht `#ligaView` mit Navigation: Spieltag (Rückblick + Vorschau),
  Tabellen (Heim/Auswärts/1. HZ/2. HZ/Form 5), Tabellenverlauf (Platz je Spieltag, Vergleichsteam), Phasen-Tabelle,
  Spannung & Comebacks, Übersicht + Rekorde, Disziplin, Auszeiten-Wirkung (±5 Min.), Unter-/Überzahl (2 Min. nach Strafe,
  geschätzt), Restprogramm Moskitos, Ranglisten (nur `isCoach()`).
- Rekorde (höchste Halbzeitführung, schnellstes Tor, längste Torserie, meiste Tore einer Halbzeit) über `lgRekordRows()`
  auch in der Ligastatistik der Startseite und im Export (bleibt eine Seite).
- Pokalspiele werden auf der Ligaseite nicht mitgezählt (`comp!=="Pokal"`).
- `spielberichte_abruf.js`: speichert zusätzlich `league_fixtures` (alle offenen Ligaspiele) für die Spieltags-Vorschau.
  Bis zum nächsten Abruf zeigt die Vorschau nur das eigene Spiel mit Hinweis.
- Team-Board 4.15.
- Team-Board 4.16: Export der ganzen Ligaseite (`lvBlocks()` setzt die gerenderten Abschnitte in Canvas-Bausteine um:
  Tabellen, Listen, Kacheln, Kennzahlzeilen, SVG; alle fünf Tabellen; Überschriften bleiben beim Inhalt). Option
  „Ranglisten mitexportieren“ → Trainerstab-Version. `MKOpp.x.img` neu (beide Kopien; Spielanalyse 2.12).
- Startseite: `fillLiga()` misst am Desktop die natürliche Höhe der linken Spalte und hängt Zusatz-Kennzahlen aus
  `lgExtraRows()` an, bis die Ligastatistik bündig ist; Rest wird als Zeilenabstand verteilt. Läuft bei Laden, Größenänderung
  (ResizeObserver auf linker Spalte) und Auf-/Zuklappen. Ist die Ligastatistik von sich aus länger, wird nichts angehängt.
- Team-Board 4.17: Unter-/Überzahl exakt statt geschätzt (Hinweis Nutzer: Zeitstrafe dauert immer genau 2 Minuten).
  `lgStrength()` baut je Spiel die Strafintervalle [s, s+120) (auch Disqualifikation = 2 Min. Unterzahl, steht im Bericht ohne
  extra Zeitstrafe); Unter-/Überzahl = weniger/mehr Spielerinnen als der Gegner zu diesem Zeitpunkt (Überlappungen verrechnet).
  Ausgabe: Strafen, Minuten in Unter-/Überzahl, Tore:Gegentore je Zustand. Gegengerechnet in Python (Moskitos 14:43 Min., 5:8).
- Team-Board 4.18: Schnellzugriff „Ligastatistik“ (→ `#liga`) zwischen „Bericht“ und „Zugänge verwalten“ (Trainer/Admin).

### 12.11.2026 – Analyse Vorsaison und Pokal

- Plan in `docs/PLAN_POKAL.md` (Vorsaison verworfen, s. u.). Diese Claude-Umgebung erreicht handball360.isquad.de nicht (Netzwerkregel, 403);
  GitHub-Workflows schon. Vorsaison wird daher per neuem Workflow nachgeladen. Start 13.11.2026.

### 12.11.2026 – Feedback Lukas zur Spielerfassung (Tabelle)

- Spielanalyse 2.13, Erfassung → Reiter „Tabelle“:
  - „Tippen = +1 / −1“-Leiste (`.tmode-bar`) klebt unter der Spielstands-Leiste (`--liveH` per `efSticky()` gemessen).
  - Kopfzeilen der Feldspielerinnen- und Torhüterinnen-Tabelle folgen dem Seiten-Scrollen und bleiben unter der Leiste
    (`efHead()`, translateY auf `thead th`; kein verschachteltes Scrollfenster).
  - Schalter farbig: +1 grün, −1 rot (`.seg.tmode`).
  - Zeilen alphabetisch (nur Anzeige; `data-cell` behält den Originalindex, Verlauf/Rückgängig unverändert).
- Nicht angepasst: eingebetteter Export-Bauplan `__MK_TPL__` (nur für den alten Artefakt-Modus).

### 13.11.2026 – Vorsaison gestrichen, Pokal-Link

- Vorsaison-Vergleich gestrichen: Nach der Systemumstellung ist nur die neue Saison migriert, alte Berichte sind nicht
  abrufbar. Als Merkposten in `docs/PLAN_POKAL.md`.
- Pokal: Opel Deckert Cup Frauen auf handball.net (Liga 10446, Phase 17425). handball.net ist aus der Claude-Umgebung
  ebenfalls gesperrt → Freigabe der Domains oder ein Pokal-Bericht-Link nötig.

### 13.11.2026 – Freigabe handball.net / handball360

- handball360 erreichbar; handball.net blockt automatisierte Abrufe (Cloudflare 403) – nicht umgangen.
- Montags-Abruf manuell gestartet: `league_fixtures` mit 75 offenen Ligaspielen → Spieltags-Vorschau vollständig.
- Pokal: Termine aus dem Trainertool, Berichte per Link; Details in `docs/PLAN_POKAL.md`.

### 13.11.2026 – Pokal (Opel Deckert Cup) eingebaut

- Nutzer lieferte gespeicherte handball.net-Seiten (Runde 1) und den Bericht-Link 687625 → Pokal Frauen liegt als Block
  687617–687647 (16 Sechzehntel-, 8 Achtel-, 4 Viertel-, 2 Halbfinals, Finale). Moskitos 2: kampflos weiter gegen
  TuS Elm-Sprengen; Achtelfinale So 22.11., 14:00, gegen ASC Quierschied (Sporthalle Alsweiler).
- `spielberichte_abruf.js`: `pokalAbruf()`/`cupEntry()` – Runde, Termin, Halle, Mannschaften (lange Namen aus „Heim:/Gast:“),
  Endstand auch ohne Spielverlauf („Sieger …“), Status gespielt/Ergebnis/kampflos/Freilos/offen; kampflose Sieger aus der
  nächsten Runde erschlossen. `data.cup`, eigene offene Pokalspiele zusätzlich in `fixtures` (`comp:"Pokal"`).
- `GA_TEAMS` (alle drei Parser-Kopien): „…ALSWEILER 2“ = Moskitos 2 u. a. Pokalteams; Kürzel-Großschreibung erweitert.
- Team-Board 4.19: Kasten „Pokal“ + Seite `#pokal`; „Nächstes Spiel“ kann ein Pokalspiel sein („(Pokal)“).
  Liga-Auswertungen (Tabellen, Ligastatistik, Restprogramm, Gegner-Baustein) filtern Pokalspiele heraus. Spielanalyse 2.14.
- Getestet: Abruf lokal mit den 31 Pokal-PDFs (Mock-Fetch, Kopie der Daten), Playwright Spielerin/Trainer, 390/1100 px.
- Team-Board 4.20: Halbfinale und Finale immer am Ostermontag (Hinweis Nutzer). `osterMontag(jahr)` (Gauß), Jahr = Saisonende;
  wird angezeigt, solange im Bericht kein Datum steht (2026/27 → Mo, 29.03.2027).

### 13.11.2026 – Spielanalyse: Spiele als Raster statt Scrollleiste

- Spielanalyse 2.15, Übersicht: Spiele-Kacheln als umbrechendes Raster (`.gwrap`, Desktop ~5 je Zeile, Handy 2), letzte 8 Spiele,
  Knopf „Alle n Spiele anzeigen“ (`S.stripAll`). Kurznamen über `gridName()` (Vereinskürzel weg), Handy „H/A“ statt Heim/Ausw.

### 13.11.2026 – Neue Kennzahlen in der Spielanalyse

- Spielanalyse 2.16, Übersicht: „Tore“ (je Spiel) und „7m + 2 Min. herausgeholt“ (`drawn` = won7+won2min) bei Kennzahlen,
  „Tempo-Bilanz“ (`tgsBal` = eigene minus Gegner-Tempotore je Spiel, nur Spiele mit beiden Werten) bei Abwehr & Tempo.
  Damit volle Reihen (10 bzw. 5 Kacheln). Neue Kacheln tragen `web:1` und fehlen bewusst in den Teilen-Bildern (4er-Raster bleibt).
- Spielanalyse 2.17: weitere Kacheln bei Kennzahlen – Tordifferenz (mit Vorzeichen), Handlungseff. (`handEff`), Assists,
  Paraden 7m / Tempo (`save7` = Torhüterinnen-Zonen s7/c7, 7m und Tempo sind in der Erfassung zusammengefasst), 1:1 verloren.
  Kennzahlen jetzt 15 Kacheln (3 volle Reihen), Spielseite 20. Alle neuen mit `web:1` (nicht in den Teilen-Bildern).

### 13.11.2026 – Rückmeldungen: nicht nominierte ausgeblendet, Startseite robuster

- Team-Board 4.21: In „Rückmeldungen der Spielerinnen“ werden nicht nominierte Spielerinnen (Trainertool-Status „-“) nicht mehr
  angezeigt (auch keine Selbstauskunft, keine Übernahme ins Trainertool für sie).
- Nutzer sah den Bereich auf dem Handy nicht. Mit Testdaten nicht nachstellbar; Ursache vermutlich ein Fehler in einem vorherigen
  Startseiten-Bereich, der den Rest abbricht (nachgestellt mit fehlerhaftem Spielbericht → Rückmeldungen fehlten). Jetzt lädt jeder
  Bereich einzeln (`safe()`), Fehler erscheinen unten als „Nicht geladen: …“.

### 13.11.2026 – Gegneranalyse: weitere Kennzahlen (alle Vorschläge angenommen)

- Gegner-Baustein (beide Kopien): `mkSections(r,showPl)` liefert Abschnitte als Zeilen [Bezeichnung, Wert, Zusatz, Erläuterung]
  für Ansicht (`mkSectionHtml`) und PDF (`xsec`):
  - Einordnung: Tabellenplatz, Punkte, Form (5); Tore/Gegentore/Zeitstrafen/Verwarnungen je Spiel und 7m-Quote vs. Liga-Ø und Moskitos 2.
  - Spielverlauf: 1./2. Halbzeit, Pausenführung gehalten, Rückstand gedreht, Start-/Schlussphase, längste Serie für/gegen, knappe Spiele.
  - Taktik & Disziplin: Unter-/Überzahl exakt (2-Min.-Logik), Auszeiten (Anzahl, Minute, Spielstand, Wirkung ±5), Disziplin, Heim/Auswärts.
  - Kader (nur bei Spielerinnenwerten sichtbar, eigene Mannschaft nur Trainerstab): Torverteilung, 7m-Schützinnen, Strafen, Torzeiten.
- Team-Board 4.22, Spielanalyse 2.18.

### 14.11.2026 – Seite „Spielberichte“ (#berichte)

- Team-Board 4.23: Schnellzugriff „Spielberichte“ → `#berichteView` (`renderBerichte()`): alle Ligaspiele aus `gegner_daten.json`,
  gruppiert nach Spieltag, Filter Spieltag/Mannschaft, je Spiel aufklappbar (`brDetail()`): Verlauf (`brCurve`), Kennzahlen Heim/Gast
  (`brSide`: Halbzeit, 7m, Strafen, Auszeiten, Unterzahl exakt, Start/Schluss, höchste Führung, längste Serie), Führungswechsel,
  Torschützinnen (eigene nur `isCoach()`), Link zum Original-PDF. Details werden erst beim Aufklappen berechnet.
- Team-Board 4.24: Spielberichte-Export. `lvBlocks(staff,custom)` nimmt eigene Abschnitte + Kopf (`custom.head`).
  Je Spiel `brExport(kind,btn,gid)`: Verlauf, Kennzahlen Heim/Gast, Tore je 10 Min. (`brPhases`), Torschützinnen-Tabellen
  (`brScorerTable`), bei eigenen Spielen Spielanalyse-Werte aus `COACH.A.games` (Zuordnung über Datum, `brAnalyse`/`brAnalyseRows`,
  auch in der Detailansicht). Seiten-Export: Ergebnisübersicht der gefilterten Spiele je Spieltag. Alles nur `isCoach()`.

### 14.11.2026 – Komplettauswertung je Spiel: weitere Kennzahlen

- Team-Board 4.25 (Spielberichte, Ansicht + PDF/PNG-Export über `brExtraSections(g)`):
  - Kennzahlen-Tabelle: Tore 26.–30. / 31.–35. Min. (um die Pause), Zeit in Führung, längste Torflaute (`brDrought`),
    Ausgleiche, Zeit im Gleichstand, erstes Tor (`brLead`).
  - „Einordnung“ (`brEinordnung`): Platz · Punkte vor dem Spiel und danach (nur mit diesem Ergebnis), Tore/Gegentore/Zeitstrafen/7m-Tore
    vs. Saisonschnitt der übrigen Ligaspiele (▲▼, grün = besser, orange = schlechter).
  - „Torverteilung“ (`brDist`): Anzahl Torschützinnen, Anteil beste Werferin / Top-3 (eigene Mannschaft nur Trainerstab), Feldtore, 7m-Anteil.
  - „Duelle dieser Saison“ (`brDuels`): Liga + Pokal (gespielt) und noch offene Termine.
  - Nur Trainerstab, eigene Spiele (Spielanalyse): alle Kennzahlen mit Ø der übrigen erfassten Spiele (`BR_KPI`, `brKpiRows`),
    „Tempo & Abwehr“ (`BR_TEMPO`, nur wenn erfasst), Torhüterinnen nach Wurfposition (`brGkZones`), Plus/Minus je Spielerin (`brPlusMinus`).
- Abgelehnt: Auszeiten im Detail je Spiel.

### 15.11.2026 – SR-Kosten: Einträge sichtbar bearbeitbar

- Nutzer fand keinen Weg, falsch eingetragene SR-Kosten zu ändern (bisher war nur der Name in der Zeile antippbar, unauffällig).
- Trainertool 1.4: Jede Kostenzeile unter „Pro Spiel“ ist jetzt komplett ein Knopf (`.srline.sredit`) mit sichtbarem ✎;
  öffnet wie bisher das Fenster mit Person, Betrag, Speichern und Löschen. Die eingebettete Vorlage `__MK2T_TPL__`
  (alter Netlify-/Export-Modus) unverändert.

### 15.11.2026 – Keine Scrollbalken auf dem Handy

- In allen drei Dateien (Team-Board 4.26, Spielanalyse 2.19, Trainertool 1.5) eine CSS-Regel ergänzt:
  `@media (hover:none) and (pointer:coarse)` → `scrollbar-width:none` und `::-webkit-scrollbar{display:none}`.
  Auf Touch-Geräten sind Scrollbalken (Seite, Tabellen, Spielleisten) unsichtbar, Wischen funktioniert weiter;
  am Desktop mit Maus bleiben sie. Geprüft: alle Seiten/Reiter auf Pixel 7 und 1280 px ohne seitlichen Überlauf.

### 15.11.2026 – Handy: alles auf einen Blick, kein seitliches Wischen

- Wunsch: auf dem Handy auch kein seitliches Wischen mehr. Neuer Baustein `mkfit` (identisch in allen drei Dateien):
  CSS `#mkfit-css` + Skript `#mkfit-js` (MutationObserver, Resize, `toggle`). Bei ≤ 700 px werden Tabellen erst kompakter
  (12,5 px, enge Abstände, Umbruch erlaubt); passt eine Tabelle dann immer noch nicht, wird sie zur Kartenliste
  (`table.mkst`: Zeile = Karte, zweispaltig „Bezeichnung … Wert“, Namensspalte als Titel oben). Export-Host (links außerhalb)
  bleibt unberührt, PDF unverändert. Ausnahme pro Tabelle mit `data-nofit`.
- Spielanalyse: Menüleiste, Unterreiter, Erfassungs-Reiter brechen um; Spiel- und Spielerinnen-Liste als 2-Spalten-Raster
  (ohne Initialen-Kreis); Erfassungs-Tabelle („wie in der Excel“) als Karten je Spielerin mit sichtbaren Tipp-Feldern.
- Trainertool: Kategorie-Chips brechen um.
- Geprüft auf 360 und 412 px: alle Seiten/Reiter ohne inneren oder äußeren seitlichen Überlauf; Desktop unverändert.
- Team-Board 4.27, Spielanalyse 2.20, Trainertool 1.6.

### 18.11.2026 – SR-Kosten: mehrere Vorschüsse mit Buchungsdatum und Prognose

- Trainertool 1.7: `t_settings/main.srAdvances = [{id,date,amount,note}]` (sortiert nach Datum); `srAdvance` bleibt als Summe
  erhalten. Ohne Liste wird der alte Einzelbetrag als „Vorschuss vor der Saison“ zum 1.7. übernommen (`srAdv()`).
- Kachel „Rest vom SR-Vorschuss“ → Fenster „SR-Vorschüsse“ (Liste, „+ Vorschuss hinzufügen“, Max. Spielerinnen);
  Fenster `advitem` für Datum/Betrag/Notiz, Löschen solange mehr als ein Vorschuss existiert.
- „Verlauf“ statt „Pro Spiel“: Vorschüsse und Heimspiele/Spiele mit Kosten chronologisch, jeweils Stand danach.
- „Prognose bis Saisonende“ (`srForecast`): Ø je Spiel mit Kosten × offene Heimspiele (ohne Eintrag, auch schon gespielte),
  voraussichtlich übrig/fehlt, Spanne, ungünstigster Fall (teuerstes Spiel), Hinweis ab welchem Heimspiel es nicht mehr reicht.
- Achtung beim Bearbeiten: `training/index.html` enthält in `__MK2T_TPL__` eine eingebettete Kopie (alter Export-Modus);
  Ersetzungen nie global ausführen, sonst bricht dieses Skript (ist hier einmal passiert und wurde zurückgesetzt).

### 18.11.2026 – SR-Belege, Prüfung und Export für die Kassenwartin

- Trainertool 1.8. Belege: Foto oder PDF (pdf.js, max. 6 Seiten) → je Seite JPEG, zusammen ≤ ~860 KB, gespeichert in
  `t_srbelege/{id}` = `{g,file,pages:[DataURL]}` (wird erst beim Ansehen/Export geladen); am Spiel `belege=[{id,file,pages,amount,note,added}]`.
  Sheets `beleg` (neu) und `belegview` (ansehen, Betrag/Notiz ändern, löschen).
- Prüfung (`srChecks`): Belege x von y, Heimspiel ohne Kosten, Kosten ohne Beleg, Beleg ohne Kosten, Betrag laut Beleg ≠ Einträge,
  doppelte Schiedsrichter, Eintrag ohne Betrag, Ausreißer (> ±40 % vom Ø, ab 3 Spielen), Vorschuss überzogen, Prognose negativ.
- Export (`srExport`, jsPDF): „Abrechnung teilen …“ (Web Share) bzw. „Abrechnung als PDF“ – Kennzahlen, Prognose, Vorschüsse,
  Tabelle Spiele/Vorschüsse mit Stand und Beleg-Status, je Schiedsrichter/in, Prüfung, danach alle Belegseiten.
- Keine KI im Firebase-Modus (`claude.use('sample')` gibt es dort nicht): Belege werden nicht automatisch gelesen.
- Offen: Firestore-Regeln müssen `t_srbelege` für Trainer/Admin erlauben (falls die Regeln Sammlungen einzeln aufzählen) –
  beim ersten Speichern prüfen; Fehlermeldung „keine Berechtigung für SR-Belege“.
- CSS-Klasse `.chk` ist im Trainertool schon vergeben (Häkchen) → Prüfung nutzt `.srchk`.

### 18.11.2026 – Belege komplett in der App verwalten, Hinweise bearbeiten

- Nutzer schickte 8 Fotos von SR-Reisekostenabrechnungen (HVS-Formular); Claude hat sie im Chat geprüft (Rechnung, Datum,
  Unterschriften, Korrekturen, Kilometer). Wunsch: alles in der App bearbeiten, Hinweise zusagen/ablehnen/ignorieren.
- Trainertool 1.9: Beleg = `{id,file,pages,added,status,bdate,total,corr,note,sr:[{ref,sle,km,gkm,oepnv,sonst,sum,sig}×2],qs:[{id,t,s,n}]}`.
  Fenster `beleg` (anlegen/bearbeiten, Spiel neu anlegen, Foto, Live-Nachrechnung `srCalc` = Spielleitung + km×0,30 + Gespann-km×0,32
  + ÖPNV + Sonstiges, Kosten übernehmen). Alter Einzelbetrag `amount` bleibt lesbar.
- `srIssues()` ersetzt `srChecks()`: Hinweise mit stabilem Schlüssel; Status über `t_settings/main.srDec[key]` bzw. bei eigenen
  Fragen `beleg.qs[].s`. Werte: open/ok/rej/ign. Ausreißer getrennt nach Testspielen und Liga/Pokal; Prognose nur aus Liga/Pokal.
- „Prüfung von Claude übernehmen“ (`climpRun`): JSON `{belege:[{datum,gegner,heim,wettbewerb,belegdatum,gesamt,korrektur,notiz,
  sr:[{name,sle,km,gkm,oepnv,sonst,summe,unterschrift}],fragen:[…]}]}`; Zuordnung über Datum, Schiedsrichter über Namen
  (Reihenfolge egal, `nameKey`), fehlende Spiele werden als Testspiel angelegt. Namen nur im Chat, nicht im Repo.
- PDF: neuer Abschnitt „Belege im Detail“ (Einzelwerte, nachgerechnet, Unterschrift), Prüfung gruppiert nach Offen/Geklärt/Abgelehnt.

### 18.11.2026 – Beleg anzeigen (Vollbild)

- Problem: Vorschaubilder im Beleg-Fenster verlinkten auf `data:`-URLs; Browser blockieren das Öffnen solcher Adressen → „Ansehen
  funktioniert nicht“. Trainertool 1.10: `belegShow(gid,bid)` – eigene Vollbild-Ansicht (`#bviewer`, z-index 200, über Fenstern)
  mit allen Seiten, Knöpfen „Bearbeiten“, „In neuem Tab“ (Blob-URL) und „Schließen“ (auch Esc); Ladefehler mit Fehlercode.
- Beim Spiel je Beleg zwei Knöpfe: „📄 Beleg anzeigen“ (nur Foto) und „✎“ (bearbeiten); ohne Foto „📝 Beleg (ohne Foto)“ → bearbeiten.

### 22.11.2026 – iPhone: kein Zoom mehr

- Problem: Beim Antippen von Eingabefeldern zoomte iOS Safari automatisch hinein (Schrift < 16 px), dazu Doppeltipp-/Zwei-
  Finger-Zoom → Layout „zerschossen“. Lösung in allen drei Dateien: Viewport `maximum-scale=1, user-scalable=no`; im Baustein
  `mkfit`: Eingabefelder auf Touch-Geräten 16 px, `touch-action:manipulation`, `gesturestart/-change/-end` und Zwei-Finger-
  `touchmove` blockiert (außer in der Beleg-Ansicht `#bviewer`). Beleg-Ansicht: Antippen des Bilds vergrößert auf 250 % (scrollbar).
- Spielanalyse: KPI-Kachel-Überschrift darf umbrechen (sonst 360 px zu breit).
- Team-Board 4.28, Spielanalyse 2.21, Trainertool 1.11.
- Weitere 3 SR-Belege im Chat geprüft (14.11. Perl, 04.10. Quierschied, 22.11. Pokal Quierschied); Übernahme-Text im Chat.

### 23.11.2026 – Pokalanalyse bei den Spielberichten

- Team-Board 4.29: Seite `#berichte` mit Auswahl **Wettbewerb** (`BV.comp` = liga/pokal). Pokalspiele aus `PUB.cup.games[].game`
  (`brCupGames`, mit `round`, `cup:1`), Gruppierung/Filter nach Runde statt Spieltag, `brFind` sucht in beiden.
- Pokalanalyse (`pkSections`): Weg von Moskitos 2 (`pkWeg`, inkl. offener Pokal-Termine aus `fixtures`), Übersicht und Rekorde
  (`ligaRows` auf Pokalspiele mit umgesetztem `comp`, „in der Saison“ → „im Pokal“; `ligaStats` bewusst nicht, setzt globales LIGA),
  Runden (`pkRunden`), Phasen/Spannung/Disziplin/Auszeiten/Unter-Überzahl (Liga-Bausteine), Ranglisten nur `isCoach()`.
- Einzelspiel: Einordnung bei Pokalspielen als „Einordnung (Liga)“ – nur Liga-Platz vorher und Oberliga-Schnitt, kein „Platz danach“.
- Export: Pokalbericht je Spiel („POKAL · RUNDE“), Seiten-Export „Pokalanalyse“ mit allen Abschnitten. Link von `#pokal` (`data-brgo`).

### 29.11.2026 – Abruf: Ausfall von handball360 erkennen

- Lauf am 29.11. (manuell): handball360 antwortete auf keine Anfrage → „0 neu, Pokal 0 Einträge“, Lauf trotzdem grün, nur
  `updated` geändert. 10. Spieltag (28./29.11.) fehlt deshalb noch.
- `spielberichte_abruf.js`: `holen(id)` mit 20-s-Zeitlimit und zweitem Versuch; zählt Antworten (`NETZ`). Ohne jede Antwort wird
  nichts gespeichert und der Lauf endet mit Fehler (Exit 1, rot, GitHub-Mail) statt mit falschem „Stand“.
- Diagnose (Probelauf auf dem Arbeitszweig): `fetch failed (UND_ERR_CONNECT_TIMEOUT)` – GitHub-Server bekommen keine Verbindung
  zu handball360, im Browser ist die Seite erreichbar (vermutlich Sperre für Rechenzentrums-/GitHub-Adressen). Nicht umgehen.
- Abruf zeigt jetzt „Diagnose …“-Zeilen und „Abruf: x Antworten (y PDF)“; ohne ein einziges PDF → rot, nichts gespeichert.
- Team-Board 4.30: selbst hochgeladene Berichte (Spielanalyse → Gegner → „Spielberichte hinzufügen“, Firestore `a_gegner`)
  werden für den Trainerstab mit `gegner_daten.json` zusammengeführt (`subscribeUploads`/`pubApply`, auch Pokal über id/nr;
  Lösch-Markierungen beachtet). Spielerinnen (kein Zugriff auf `a_*`) sehen sie erst nach dem nächsten erfolgreichen Abruf.
- Abruf bricht nach 5 Anfragen in Folge ohne jede Verbindung ab (rot nach ca. 2 Min. statt ca. 25 Min.); zusätzlicher Termin
  donnerstags 06:17 UTC (07:17 MEZ), falls handball360 am Montag nicht erreichbar war. Pokal war nicht die Ursache
  (schon die erste Liga-ID 399579 lief in die Verbindungs-Zeitüberschreitung).
- Team-Board 4.31: hochgeladene Spielberichte auch für Spielerinnen. `publish()` übernimmt die noch nicht im Montags-Abruf
  enthaltenen Spiele aus `a_gegner` in `team/summary` (`upl`, max. ca. 400 KB, neueste zuerst; `uplDel` = Lösch-Markierungen).
  Spielerinnen führen sie beim Laden mit `pubApply()` zusammen. Neue Uploads bei offenem Team-Board → sofort `publish(COACH)`.
  Keine Änderung an den Firestore-Regeln nötig.
- Nutzer schickte den Bericht 399624 als Datei „dhb_acta_completa_pdf.php“ (so speichert der Browser den handball360-Download).
  Ausgelesen: ST10, 28.11.2026, TVA/ATSV Saarbrücken – Moskitos 2 20:26 (10:13). Die Dateiauswahl im Gegner-Baustein ließ nur
  `.pdf` zu → jetzt `accept="application/pdf,.pdf,.php"` (Inhalt wird ohnehin auf PDF geprüft), in beiden Kopien.
  Team-Board 4.32, Spielanalyse 2.22.
- Nutzer lud am Handy hoch, die Spielanalyse meldete „Gespeichert wird auf diesem Gerät“: Beim direkten Öffnen von
  `analyse/#gegner` wird der Gegner-Baustein gezeichnet, bevor `S.db` steht; Uploads in diesem Moment landeten nur in
  `localStorage` (`mk2_gegner`). Behoben im Gegner-Baustein (beide Kopien): `storeGames` wartet bis 6 s auf die Datenbank;
  `trySync()` übernimmt lokal gespeicherte Spiele dieser Saison, die weder im Abruf (`ST.srv`) noch in `a_gegner` stehen,
  automatisch in die Datenbank, sobald beides geladen ist (Spielanalyse für Admin/Trainer, Team-Board-Gegner über
  `MKHost.canSync` für den Trainerstab). Team-Board 4.33, Spielanalyse 2.23.
- Screenshot am Handy zeigte „eigene Auswertung (7)“ obwohl hochgeladen: Schlug das Schreiben in `a_gegner` fehl, kam nur ein kurzer
  Hinweis „Speichern nicht möglich.“ und es wurde gar nichts gespeichert. Jetzt: genaue Fehlermeldung (z. B. `permission-denied`)
  im Protokoll und als Hinweis, Bericht bleibt auf dem Gerät, `trySync()` versucht es beim nächsten Öffnen erneut.
  Falls `permission-denied`: Firestore-Regeln müssen `a_gegner` für Admin/Trainer zum Schreiben freigeben.

### 29.11.2026 – Scouting-Tool (Start mit der Oberliga)

- Wunsch: Scouting für den Verein aus den Spielberichten, Rolle „Scout“ (sieht nur das Tool), Trainer alles, Spielerinnen nichts.
  Ligen RL Südwest (Faktor 1,25), OL Saar (1,0), VL Saar (0,75); Top 25 je Liga, Top 50 gesamt; Wochenbericht, Form, Kennzahlen,
  Profil. Entscheidungen per Auswahl: alle drei Ligen; Abruf weiter über GitHub (kein Laptop), bis dahin Uploads (auch durch Scouts);
  Torhüterinnen eigene Liste mit Hinweis; Moskitos 1/2/3 anzeigen und markieren; Scouts lesen + Notizen/Beobachtungsliste,
  Trainerstab sieht alles; nur laufende Saison; Rangliste ab 4 Spielen.
- Team-Board 4.34: `#scouting` (`renderScouting`, `scCompute`, `scWeekly`, `scProfileHtml`, `scExport`), Rolle `scout` in `ROLES`,
  Scout-Login → nur `#scouting` (route leitet um), Firestore `sc_spieler` (Meta) und `sc_berichte` (Uploads, gespiegelt aus `a_gegner`
  durch den Trainerstab). Details und Regel-Ergänzung: `docs/SCOUTING.md`.
- Offen: Datenquellen für Regionalliga Südwest und Verbandsliga Saar (Links zu je einem Spielbericht vom Nutzer), Abruf-Skript um
  `liga` erweitern; Firestore-Regeln für `sc_*` und Rolle `scout` in der Konsole ergänzen.
- Nutzer schickte je einen Bericht 1. Spieltag Regionalliga (428899) und Verbandsliga (399693). VL: vollständig, gleiches Format.
  RL: bei handball360 nur Endstand „22:23 ()“ und Kader, kein Spielverlauf → keine Spielerinnen-Werte möglich (Quelle offen).
- Abruf: `LIGEN=[{k:"VL",klasse:"VERBANDSLIGA FRAUEN",start:399685}]` → `data.ligen.VL.games` (mit `liga:"VL"`), getrennt von `games`.
  Scouting liest `PUB.ligen`. Gegner-Upload weist VL/RL-Berichte mit Hinweis ab (beide Kopien). Team-Board 4.35, Spielanalyse 2.24.
- Zweiter RL-Bericht (428898, Wittlich – Budenheim 29:22) ist vollständig → RL grundsätzlich auswertbar, nur einzelne Berichte ohne
  Spielverlauf. Abruf: `LIGEN` um `{k:"RL",klasse:"REGIONALLIGA SW FRAUEN",start:428893}` erweitert → `ligen.RL.games`.
  `gaTeam` (ga_parse.js + beide Inline-Kopien): weitere Kürzel groß (SF, TSG, TSV, HSV, SSG, JSG, MTV, SSV, TG, FC, BSC, HV, RL, III), „VfL/VfR/VfB“.
- Team-Board 4.36: Scouting-Export „für alles mit Erklärungen“: Kasten „Export“ (`scExportPanel`) mit Gesamtbericht (Top 50,
  Top 25 je Liga, Beobachtungsliste inkl. Notizen, Torhüterinnen, Wochenbericht), aktueller Ansicht und CSV aller Spielerinnen
  (`scCsv`, BOM, Semikolon, Dezimalkomma, Erklärung am Ende). Jeder PDF-Export endet mit Erklärung (`scCalcHtml`) und Legende
  (`scLegendHtml`, als Absätze, damit nichts abgeschnitten wird).
### 29.11.2026 – Verwaltung am Handy

- Screenshot: Zugangs-Karten in der Verwaltung unleserlich („Rolle“/„Spielerin“ buchstabenweise umgebrochen), weil `mkfit`
  Auswahllisten in die zweispaltige Karte quetschte. `mkfit` (alle drei Dateien gleich): Zellen mit `select`/`textarea` über die
  ganze Kartenbreite, Beschriftung ohne Umbruch (min. 5,5em), Auswahlliste max. 75 %. Verwaltung: Auswahl „Spielerin“ nur noch bei
  Zugängen mit Rolle Spielerin, sonst „–“. Team-Board 4.37.

### 29.11.2026 – Firestore-Regeln

- 29.11.2026: `firestore.rules` neu erstellt und eingecheckt. Abgeleitet aus allen Firestore-Zugriffen (Ersteinrichtung-Batch
  users+config/owner, Verwaltung, publish, rsvp-Abfrage `where pid ==`, Module `a_*`/`t_*`, Scouting `sc_*`). Mit dem
  Firestore-Emulator und `@firebase/rules-unit-testing` geprüft: 51 Fälle (Admin, Trainer, Spielerin, Scout, ohne Login) bestanden.
  Rollen kommen aus `users/{uid}.role`; Spielerinnen sehen nur eigenes Profil/eigene Rückmeldungen und `team/summary`.

### 29.11.2026 – Disziplinpunkte

- Wunsch: alle Disziplin-Werte im Team-Board neu, gewichtet: Gelb 0,5 · 2 Min. 1 · direkte Rote 4 · Blaue 5.
- Zentrale Berechnung `dpKinds(g)` (WeakMap-Cache): ordnet jedes Strafereignis ein (`y`, `z`, `r`, `r3` = Rot nach der 3. Zeitstrafe → 0 Punkte,
  `b` = Blau). `dpSide`, `dpTxt`, `dpNum`, `DP_INFO`. Steckt top-level vor `ga_module` in `index.html` und `analyse/index.html`.
- Blaue Karte: Spielberichte haben im Kader die Spalte „Ber.“ (Disqualifikation mit Bericht). Neuer Parser-Teil `gaBer` (ga_parse.js und beide
  Inline-Kopien gleich) markiert das passende `disq`-Ereignis mit `ber:1` oder legt eins an. Bereits gespeicherte Uploads haben das noch nicht;
  der Montags-Abruf liest alle Berichte neu, sobald handball360 wieder erreichbar ist.
- Umgestellt: Gegneranalyse (Kennzahl, „Das fällt auf“, Einordnung gegen den Ligaschnitt, Taktik & Disziplin, Disziplin je Spielerin,
  Spielerinnen-Tabelle, PDF, CSV), Liga → Disziplin (Fairness-Tabelle Gelb/2 Min./Rot/Blau/Punkte, Top 10 Spielerinnen nur für den
  Trainerstab), Liga-Übersicht und „Fairste Mannschaft“, Pokal-Disziplin, Spielberichte (Karten je Team, Disziplinpunkte, Einordnung,
  Torschützinnen-Tabelle), Scouting (Score −0,15 je Disziplinpunkt/Spiel, Profil, Spiele-Tabelle, CSV, Erklärung, Legende).
  Team-Board 4.38, Spielanalyse 2.25.
- Nachtrag: 3× 2 Min. = Rot, zählt insgesamt 3 Punkte (nicht +4). Erkennung robuster: eine Disqualifikation ab 60 s vor der
  3. Zeitstrafe derselben Spielerin gilt als „Rot nach 3× 2 Min.“ (0 extra), auch wenn sie im Bericht etwas früher eingetragen ist.

### 29.11.2026 – Neue Struktur (Team-Board 4.39, Spielanalyse 2.26)

- Wunsch: keine doppelten Funktionen, Berichte weniger überfüllt, bessere Menüführung. Abgestimmt per Auswahlfragen:
  Leiste unten (Start · Spiele · Liga · Gegner · Team/Ich · Mehr), Pokal als Umschalter in der Liga, Gegneranalyse nur im
  Team-Board, Kurzbericht + „Ganze Auswertung“, Start nur nächstes/letztes Spiel, Form/Trend, Tabelle kompakt; „Mehr“ =
  Verwaltung + Einstellungen; Werkzeuge im Reiter „Team“; ein Export-Knopf überall; alles in einem PR.
- Entfernt (war doppelt): Seite `#pokal` und die Pokalanalyse oben in den Spielberichten (jetzt Liga → Pokal), Kasten
  „Ligastatistik“ auf der Startseite samt eigenem Export und Auffüllen (`fillLiga`, `ligaExport`; die Zusatzwerte `lgExtraRows`
  stehen jetzt in Liga → Statistik → Übersicht und Rekorde), Kacheln und Schnellzugriff, Pokal-Kasten auf Start, Gegneranalyse-Kopie
  in der Spielanalyse (inkl. Parser, Disziplinpunkte, gaSeed-Daten, CSS; ~214 KB). Hochladen/Verwalten von Spielberichten jetzt im
  Team-Board für den Trainerstab (`MKHost.canAdmin` = Trainerstab).
- Neu: `lgParts(comp)` (eine Abschnittsliste für Oberliga und Pokal, Ansicht + Export), Reiter Tabelle/Runden · Statistik
  (Akkordeon, nur einer offen) · Ranglisten, `xMenu` (Export-Menü, auf dem Handy als Blatt über der Leiste), Team-View
  (Werkzeuge, Saison, Saisonverlauf, Termine) bzw. Ich (eigene Auswertung), Mehr-View (Verwaltung, Profilansicht, Einstellungen).
- Alte Adressen bleiben gültig: `#berichte` → Spiele, `#pokal` → Liga/Pokal, `#auswertung` → Ich (Spielerin) bzw. gewählte Spielerin
  (Trainer, aus „Profilansicht prüfen“).

### 29.11.2026 – Spielberichte-Abruf: Sperre durch handball360

- Ursache: handball360 nimmt von GitHub-Runnern keine Verbindung mehr an (`UND_ERR_CONNECT_TIMEOUT`, TCP läuft ins Leere); auch aus der
  Claude-Cloud-Umgebung bricht die Verbindung ab. Vom privaten Anschluss (Handy) geht es. Vermutlich eine Sperre von Rechenzentrums-Adressen,
  ausgelöst durch die vielen Abrufe (jeder Lauf lud alle 300–600 Berichte der Saison neu; dazu viele Handstarts am 23.–29.11.).
  Die „grünen“ Läufe am 29.11. 07:30/08:13 UTC hatten ebenfalls 0 Berichte (altes Skript meldete das nicht). Letzte echte Daten: 16.11.
- Geprüft: handball.net ist nur eine Oberfläche auf handball360 (gleiche Daten, gleicher Server) – darüber abzurufen wäre eine Umgehung,
  also nein. Abruf im Browser scheitert an CORS (handball360 erlaubt fremden Seiten das Lesen der PDFs nicht). Erneuter GitHub-Lauf
  29.11. 15:20 UTC: weiterhin Connect-Timeout.
- Umgesetzt: schonender Abruf (fertige Spiele überspringen, `PARSER_STAND`), GitHub-Lauf bei Sperre nur noch Warnung. Bis dahin fehlende
  Berichte per Upload im Team-Board. Ein Laptop-Abruf (Windows-Skript) war vorbereitet, der Nutzer möchte ihn nicht. Ob die Sperre
  aufgehoben wird, ist offen; dann läuft der Montags-Abruf wieder von selbst.
- Nachtrag: Abruf in kleinen Paketen (für RL/VL im Scouting, ohne Sperre zu riskieren): `PAKET`=40 Anfragen je Lauf, 1,5 s Pause,
  Fortschritt in `data.scan` (je Wettbewerb `fremd` = andere Ligen, `offen` = künftige Spiele mit Termin, `leer`/`nix` = Bericht ohne
  Verlauf bzw. Nummer ohne Bericht, eine Woche nicht erneut). Neu-Einlesen je Spiel über `g.ps` statt alles auf einmal. Termine aus
  `scan.OL.offen`, bei unvollständigem Lauf mit den bisherigen zusammengeführt. Workflow täglich 05:23 UTC + Montag 13:47 UTC.
  Simuliert (nachgebaute Saison, echte PDFs): nach ~10 Läufen alles da, danach ~14 Anfragen je Lauf; bei Sperre 5 Anfragen, nichts geändert.

### 29.11.2026 – Fehlende Spielberichte per iPhone-Kurzbefehl (Team-Board 4.40)

- Weil handball360 GitHub sperrt (und Browser-Abruf an CORS scheitert): Das Team-Board berechnet, welche Berichte fehlen, und gibt
  sie in Paketen von 40 an einen iOS-Kurzbefehl (Zwischenablage + `shortcuts://run-shortcut?name=Moskitos%20Spielberichte`).
  Der Kurzbefehl leert den Ordner „Spielberichte“, lädt jede Nummer (`<id>.pdf`, 2 s Pause) über den Handy-Anschluss, dann Upload
  im Board (alle auswählen). Einsortieren nach Liga im Bericht; fremde/künftige/leere Nummern je Gerät gemerkt (`mk2_fehlend`).
- RL/VL: noch keine Daten → Nummernfenster RL 428893+160, VL 399685+130; beim ersten Mal ~290 Nummern (≈ 8 Pakete), danach
  nur noch neue. Hinweis: höchstens 2–3 Pakete am Tag.
- 4.41: Kurzbefehl vereinfacht, weil die Anleitung zu kompliziert war und Aktionsnamen auf dem iPhone anders heißen
  (z. B. kein „Text teilen“). Jetzt Links in der Zwischenablage → „URLs aus Eingabe abrufen“, Dateien heißen 1.pdf, 2.pdf …
  (Wiederholungsindex), Zuordnung über das gemerkte Paket; kein Ordner-Löschen nötig (ältere Dateien per Zeitstempel ignoriert).
  Anleitung mit englischen Aktionsnamen in Klammern.
- 4.42: Kurzbefehl lud nur den ersten Bericht (nach 10 s fertig). Ursache: Beginnt der kopierte Text mit einem Link, liefert iOS die
  Zwischenablage als einzelne URL. Jetzt steht eine Textzeile davor, dann findet „URLs aus Eingabe abrufen“ alle 40.
- 4.43: Montags-Ablauf. Hinweis auf der Startseite (Trainerstab), Adresse `#fehlend` öffnet den Kasten, Anleitung für eine iPhone-
  Automation (Montag 19:00 → URL öffnen). Gedächtnis (fremd/offen/nix/paket) jetzt in Firestore `sc_spieler/_fehlend` statt nur im
  Browser – sonst wüsste Safari (Automation) nichts von der installierten App. Pokal: auch Runden ohne Paarung/Termin listen.
- 4.44: Scouting-Faktoren neu: Verbandsliga 0,5 · Oberliga 1 · Regionalliga 1,5 · 3. Liga 2 (neu, `opt` – nur sichtbar mit Spielen; Erkennung
  „3. LIGA“ beim Hochladen im Scouting und bei „Fehlende Spielberichte“, Gegner-Upload weist sie wie RL/VL ab).
- 4.45 / Trainertool 1.12: Werkzeuge neu aufgeteilt. Kachel **Spiel-Orga** (oben links) öffnet das Trainertool mit `?bereich=orga`
  (unten nur Kader · ZN/Sek · SR-Kosten), **Training** (unten rechts) mit `?bereich=training` (Übungen · Training). Kachel „Kader“
  entfällt (steckt in Spiel-Orga). Gemerkter Reiter je Bereich; ein Reiter des anderen Bereichs wechselt die Adresse. Zurück-Leiste → `../#team`.
- 4.46: Kachel **Spieltag-Mappe** (unten links) mit Abschnitten Spiel & Anfahrt, Gegner kompakt, Kader (nur Dabei/Offen), Orga; Export
  Trainerstab/Mannschaft. Kader-Logik als `kaderStatus` gemeinsam mit „Rückmeldungen“ (keine Doppelung), „Das fällt auf“ über `MKOpp.facts`.
  Trainerdaten laden zusätzlich `t_staff` und `t_refs`. Banner „Spielberichte fehlen“ jetzt oben in allen Bereichen, auch für Scouts.
- 4.47: Kachel **Saisonvorbereitung** (`#vorbereitung`). Excel der Vorbereitung 2026 einlesen (Kalender mit Phasen, Ferien, Orten,
  Laufplan, VB-Spiele mit Status/SR, Trainingstag-Vorlagen, 40 VB-Gegner, Kaderplanung, Ansprechpartner; ohne Jugendlisten) und daraus
  gleich die Vorbereitung 2027 anlegen. Kalender/Termine/Trainingstage auch für Spielerinnen mit Zu-/Absage; Hinweise und Checkliste für
  den Trainerstab; Export Kalender ausgefüllt und blanko als Excel und PDF. Neue Firestore-Regel `vb/{id}`.
- 4.48: Saisonvorbereitung für Handy und Desktop überarbeitet (Dialog passte auf dem iPhone nicht, Datumsfelder zu breit). Planen-Menü,
  wöchentlich wiederholen, Kopie, Woche kopieren, Felder je Termin-Art, Sommerferien Saarland 2027 (28.06.–06.08.) per Klick,
  Desktop breit mit 4 Monaten nebeneinander.
- 4.49: Kalender der Vorbereitung verständlicher: Ferien als dezenter Balken rechts statt blauer Tage, Phasenfarben ohne Verwechslung
  mit Termin-Arten (Lila, Pink, Türkis …), Phasenbeginn beschriftet, Legende erklärt alle Markierungen.
- 4.50: Export der Vorbereitung (PDF und Excel) wie in der App: Ferien als grauer Balken rechts, Phasen als Farbrand links, Legende.
- 4.51: Phasenfarben Fitnessstudio/Halle getauscht und je Phase einstellbar; Hallenschließzeiten (erste 3 Ferienwochen per Klick)
  als Zickzack im Ferienbalken in App, PDF und Excel, Warnung bei Hallenterminen in der Schließzeit.
- 4.52: Werkzeug-Kacheln am Desktop ohne Lücken (feste 4 Spalten, Saisonvorbereitung doppelt breit, Training unten rechts).
- 4.53: Überblick der Vorbereitung am Desktop ausgeglichen (Ansprechpartner links unter Wöchentlich/Orte).
- 4.54: Kalender: Datum und Wochentag weiter eingerückt (Abstand zu Phasenstrich und Ferienbalken), auch im PDF.
- 4.55: „Fehlende Spielberichte“ zeigt Spiele schon am Spieltag (ab 2 Stunden nach Anwurf), Datum in Ortszeit statt UTC.
- 4.56: Anleitung zum Kurzbefehl ergänzt: Ordner „Spielberichte“ vor jedem Paket leeren (Ordnerinhalt abrufen → Wenn → Dateien löschen).
- 4.57: Spielberichte ohne Spielverlauf (noch nicht fertig) frischer Spiele werden nach 3 Stunden wieder angeboten statt erst nach 7 Tagen; Knopf „Jetzt erneut prüfen“.
- 4.58: Regional-/Verbandsliga-Spiele des Tages erscheinen in „Fehlende Spielberichte“ erst ab 22 Uhr (Wunsch Tim).
- 4.59: Banner „Spielberichte fehlen“ zählt nur noch wirklich fehlende Berichte. Nummern ohne Bericht (künftige Spiele, leere Nummern, Pokalrunden ohne Termin) laufen als wöchentliche Nachprüfung hinten im Paket; leere Nummern werden 150 statt 14 Tage gemerkt.
- 4.60 / Spielanalyse 2.27: Zwei Spielerinnen mit gleichem Namen (Anna-Lena im Feld und im Tor) wurden zusammengezählt. Torhüterin jetzt getrennt als „Name (TW)“, Zuordnung je Position (Verwaltung → Namen zusammenführen → „… – nur Tor“, Ziel frei eintippbar); Team-Board-Profile ordnen „Name (TW)“ eigenständig zu.
- 4.61 / Spielanalyse 2.28 / Trainertool 1.14: **Schneller und kompakter.** Zwischenspeicher auf dem Gerät (alle drei Module), paralleler
  Start, Banner ohne Laden aller Scouting-Berichte, `a_gegner` nur einmal gelesen. Gegner als Kurzprofil + Aufklappen (Handy ~11.500 → ~2.500 px),
  Spiele nur 2 Spieltage offen, Start „Form und Tabelle“, Team aufklappbar, lange Erklärtexte gekürzt. Effekte aus einem Video: gleitende
  Tab-Markierung, Lade-Platzhalter, Fortschritt im Knopf, gedrückt halten zum Löschen (Saisonvorbereitung, Trainertool-Blätter, Tafel-Phasen).
  Die Datenbank ist nicht voll (Spark: 1 GiB, genutzt nur wenige MB) – langsam war das wiederholte Laden ohne Zwischenspeicher.
- 4.62: Spieltag-Mappe erkennt das Pokalspiel aus dem Kaderplaner auch bei abweichendem Datum (Gegnername) und zeigt für Gegner aus anderen Ligen (Regionalliga) „Gegner kompakt“ aus den Scouting-Berichten.
- Trainertool 1.13: **Tafel** im Bereich Training (Wunsch Lucas/Tim). Halb- und Ganzfeld maßstabsgetreu nach IHF-Regeln (Torraum 6 m,
  Freiwurflinie 9 m gestrichelt, 7-m- und 4-m-Strich, Tor nur als zwei Querstriche), Ganzfeld quer oder hochkant. Elemente: Angriff,
  Abwehr, Torhüterin, Ball, Hütchen, Stange, Minitor, Kasten, Matte, Reifen, Dreieck/Kreis/Viereck, Laufweg, Passweg (gestrichelt),
  Prellen (Wellenlinie), Text; frei platzieren, ziehen, Länge über Endpunkt, Kurve über Mittelpunkt, Farbe, Größe, Drehen, Kopie,
  Löschen, Rückgängig/Wiederholen, Phasen. Speichern (`t_boards`), PDF, „Skizze zeichnen“ in jeder Übung. Vorbilder: Pocket Coach Board,
  Taktikboard Handball, Coach Tactic Board.

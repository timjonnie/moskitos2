# Moskitos 2 – Team-Board: Anleitung

Eine Adresse für alles: `https://timjonnie.github.io/moskitos2/`

| Adresse | Inhalt | für |
|---|---|---|
| `/moskitos2/` | Team-Board: Start (nächstes/letztes Spiel, Form, Tabelle, Rückmeldungen) | alle |
| `/moskitos2/#spiele` | Spiele: alle Spielberichte aus Liga und Pokal (alte Adresse `#berichte` geht weiter) | alle |
| `/moskitos2/#liga` | Liga: Oberliga oder Pokal, je mit Tabelle bzw. Runden, Statistik, Ranglisten (alte Adresse `#pokal` öffnet den Pokal) | alle |
| `/moskitos2/#gegner` | Gegneranalyse (einzige Stelle, auch Hochladen von Spielberichten) | alle |
| `/moskitos2/#team` | Team (Trainerstab: Saison, Werkzeuge, Termine) bzw. Ich (Spielerin: eigene Auswertung) | alle |
| `/moskitos2/#mehr` | Verwaltung, Profilansicht prüfen, Einstellungen, Abmelden | alle |
| `/moskitos2/training/` | Trainertool – über **Team → Werkzeuge** (Kader, ZN, SR, Übungen, Training, Tafel) | Trainer, Admin |
| `/moskitos2/analyse/` | Spielanalyse mit Erfassung – über **Team → Werkzeuge** | Trainer, Admin |

Alle Daten liegen in einer Online-Datenbank (Firebase, Server in Frankfurt).
Was du in Training, Analyse oder Team-Board speicherst, ist sofort für alle Berechtigten sichtbar.
**Exportieren und Hochladen ist nicht mehr nötig.**

## Menü

Unten auf dem Handy (am Desktop oben) steht immer die Leiste **Start · Spiele · Liga · Gegner · Team · Mehr**
(Spielerinnen: **Ich** statt Team; Scouts: nur **Scouting** und **Mehr**).

- **Start:** nächstes Spiel mit Zu-/Absagen bzw. Rückmeldungen, letztes Spiel, Form und Trend, Tabelle (eigener Platz mit Nachbarn).
- **Spiele:** alle Spielberichte, oben **Oberliga | Pokal**, darunter Spieltag/Runde und Mannschaft. Ein Spiel öffnet zuerst den
  **Kurzbericht**; **„Ganze Auswertung“** zeigt alles Weitere.
- **Liga:** oben **Oberliga | Pokal**, darunter die Reiter **Tabelle** (beim Pokal **Runden**) · **Statistik** · **Ranglisten**
  (nur Trainerstab). In der Statistik ist immer nur ein Abschnitt aufgeklappt.
- **Gegner:** die Gegneranalyse. Trainer und Admin laden hier auch fehlende Spielberichte hoch.
- **Team / Ich:** Trainerstab: Werkzeuge (**Spiel-Orga** = Kader, ZN/Sek, SR-Kosten · Spiel erfassen · Spielanalyse · Scouting · **Spieltag-Mappe** · **Training** = Übungen, Training, Tafel), Saison, Saisonverlauf, Termine.
  Spielerin: deine komplette Auswertung.
- **Mehr:** Verwaltung (Admin), Profilansicht prüfen (Trainerstab), Hell/Dunkel, App aufs Handy, Anleitung, Abmelden, Passwort.

**Export:** Jeder Bereich hat oben rechts einen Knopf **„Export ▾“** mit demselben Menü (PDF, Bild, Teilen, ggf. CSV).

## Anmelden

- Angemeldet wird auf der Startseite. Ein Login gilt für das ganze Team-Board.
- Wer Training oder Analyse direkt aufruft, ohne angemeldet zu sein, landet auf der Anmeldung und danach im Modul.
- „Abmelden“ meldet überall ab.
- Passwort ändern: oben auf **Passwort ändern** tippen. Das macht jede Person selbst.

## Rollen

| Rolle | sieht |
|---|---|
| Admin | alles, inkl. Verwaltung |
| Trainer | Team-Board, Training, Spielanalyse, Gegner, Profilansicht aller Spielerinnen, Rückmeldungen |
| Spielerin | eigenes Dashboard mit allen eigenen Werten, Zu-/Absage für Spiele und Training, Gesamtbild der Mannschaft, Gegneranalyse – keine Daten anderer Spielerinnen, keine Rankings |

Die Rollen werden von der Datenbank selbst durchgesetzt: Eine Spielerin kann technisch nur ihr eigenes Profil lesen.

## Einmalig: Ersteinrichtung (Umzug der alten Daten)

1. Startseite öffnen → **Ersteinrichtung**.
2. Mit dem **bisherigen Admin-Zugang** anmelden (Benutzername und Passwort wie früher) → **Daten übertragen**.
   Training, Analyse und die alte Verwaltung werden aus dem Ordner `alt/` und `board.json` gelesen und in die Datenbank geschrieben.
3. Danach in der **Verwaltung** unter „Aus der alten Verwaltung übernommen“ für jeden bisherigen Zugang ein Startpasswort
   vergeben → **Alle mit eingetragenem Passwort anlegen**.
4. Prüfen, ob Training, Analyse und Profile stimmen. Dann Bescheid geben: Der Ordner `alt/` und `board.json`
   werden aus dem Repo gelöscht. Sie enthalten die alten, verschlüsselten Daten und werden nicht mehr gebraucht.

## Verwaltung (nur Admin)

Team-Board → **Verwaltung öffnen**.

1. **Zugänge:** neue Zugänge anlegen (Benutzername, Rolle, zugeordnete Spielerin, Startpasswort),
   Rolle oder Zuordnung ändern, Zugänge entfernen. Änderungen gelten sofort.
   Mit „Für alle aktiven Spielerinnen ohne Zugang anlegen“ bekommen alle Spielerinnen auf einmal einen Zugang.
2. **Namensabgleich:** Namen aus der Spielanalyse den Spielerinnen im Kader zuordnen.

**Passwort vergessen:** Ein Admin kann Passwörter nicht zurücksetzen (Einschränkung des kostenlosen Firebase-Tarifs).
Lösung: den Zugang entfernen und unter einem **neuen** Benutzernamen neu anlegen (z. B. `anna.m2` statt `anna.m`).
Der alte Benutzername bleibt dauerhaft belegt.

## Spieltag-Mappe

**Team → Spieltag-Mappe** (oder auf der Startseite beim nächsten Spiel „Spieltag-Mappe →“): das nächste Spiel auf einen Blick, oben
ein anderes kommendes Spiel wählbar.
- **Spiel & Anfahrt:** Gegner, Datum, Anwurf, Halle (mit Karten-Link), Heim/Auswärts, Tabellenplätze, Hinspiel.
- **Gegner kompakt:** Form, Ø Tore/Gegentore, Disziplinpunkte, Torschützinnen, für den Trainerstab „Das fällt auf“.
- **Kader** (Trainerstab): nur **Dabei** und **Offen** – aus Kaderplaner und Zu-/Absagen.
- **Orga** (Trainerstab): Zeitnehmer/Sekretär, Schiedsrichter, Hinweis aus dem Kaderplaner.
- **Export ▾:** „PDF für den Trainerstab“ (alles) oder „für die Mannschaft“ (PDF, Bild, Teilen – ohne „Das fällt auf“ und ohne
  Hinweis), z. B. für die Mannschaftsgruppe. Spielerinnen sehen im Board nur Spiel & Anfahrt und Gegner kompakt.

## Liga (Oberliga und Pokal)

Oben **Oberliga** oder **Pokal** wählen, darunter die Reiter:

- **Tabelle** (Oberliga): Spieltag-Rückblick und -Vorschau, Tabellen (Heim, Auswärts, 1./2. Halbzeit, Form der letzten 5),
  Tabellenverlauf (mit Vergleichsmannschaft), Restprogramm Moskitos 2.
- **Runden** (Pokal): Weg von Moskitos 2 und alle Runden mit Paarungen und Ergebnissen. Halbfinale und Finale sind am
  **Ostermontag** – solange der Verband keinen Termin eingetragen hat, steht dieser da.
- **Statistik** (beide): Übersicht und Rekorde (auch beste Heim-/Auswärtsmannschaft, formstärkste Mannschaft, beste
  Start-/Schlussphase, fairste Mannschaft, Siegesserie, beste Halbzeiten, wirksamste Auszeiten; beim Pokal zusätzlich
  „Runden im Vergleich“), Phasen-Tabelle, Spannung und Comebacks, Disziplin, Auszeiten-Wirkung, Unter-/Überzahl.
- **Ranglisten** (nur Trainer und Admin): Torschützinnen, 7m-Schützinnen.

**Disziplinpunkte** (überall im Team-Board, auch Gegneranalyse, Spiele und Scouting): Gelbe Karte 0,5 ·
2 Minuten 1 · direkte Rote Karte 4 · Blaue Karte 5. Eine Rote Karte nach der 3. Zeitstrafe zählt nicht extra.

**Export ▾** (Trainer und Admin): die ganze Seite des gewählten Wettbewerbs als mehrseitiges A4-PDF, Bild oder zum Teilen;
**„Als PDF mit Ranglisten“** ist die Trainerstab-Version.

## Spiele (Liga und Pokal)

Oben **Oberliga** oder **Pokal**, darunter Filter nach Spieltag bzw. Runde und Mannschaft. Ein Tipp auf ein Spiel zeigt den
**Kurzbericht**: Spielverlauf, Halbzeit, 7m, Disziplinpunkte, höchste Führung, längste Torflaute und die Torschützinnen
(die von Moskitos 2 nur für den Trainerstab). **„Ganze Auswertung“** ergänzt Gelbe/Rote/Blaue Karten, Zeitstrafen, Auszeiten,
Unterzahl, Tore je Phase, Torserie, Zeit in Führung, Führungswechsel, Ausgleiche, erstes Tor, **Einordnung** (Tabellenplatz
vorher/danach, Vergleich mit dem Saisonschnitt), **Torverteilung** und die **Duelle dieser Saison** – bei unseren Spielen für den
Trainerstab auch die Werte **aus der Spielanalyse**. „Zum Spielbericht“ auf der Startseite öffnet das letzte Spiel direkt.

**Export ▾** je Spiel (Auswertung als PDF/Bild/Teilen) und oben für die Ergebnisübersicht der gefilterten Spiele.

## Rückmeldungen der Spielerinnen

- Spielerinnen sagen in ihrem Dashboard bei den nächsten Spielen und Trainings zu oder ab.
- Trainer sehen im Team-Board unter **Rückmeldungen der Spielerinnen** pro Termin, wer dabei ist, wer abgesagt hat und wer offen ist.
- Bei Spielen gibt es den Knopf **„… Rückmeldungen ins Trainertool übernehmen“**. Er trägt Zusagen als „Dabei“ und
  Absagen als „Absage“ beim Spiel im Trainertool ein. Eine Zusage ändert nichts an „Nicht nominiert“ – das bleibt Entscheidung des Trainers.

## Profile und Teamwerte

Profile und Mannschaftszahlen werden neu berechnet, **sobald ein Trainer oder Admin das Team-Board öffnet**.
Nach einem Spieltag also: Spiel in der Analyse erfassen, danach einmal das Team-Board öffnen.

## Spielberichte (automatisch)

- **Seit Ende November 2026 sperrt handball360 den Abruf von GitHub** (Verbindungen von GitHubs Servern laufen ins Leere).
  Bis die Sperre aufgehoben ist: **Spiele → „Fehlende Spielberichte“** (Trainerstab) bzw. **Scouting → Berichte hochladen**.
  Das Team-Board weiß, welche Berichte fehlen (Oberliga, Pokal, Regional- und Verbandsliga) und gibt sie in **Paketen von 40**
  an den iPhone-Kurzbefehl **„Moskitos Spielberichte“** weiter. Der lädt sie über dein Handy-Internet in den Ordner
  „Spielberichte“ (mit 2 Sekunden Pause). Danach **„PDFs hochladen“** → im Ordner alle auswählen. Das Board sortiert selbst ein:
  Oberliga/Pokal → Spiele, Liga, Gegner; Regional-/Verbandsliga → Scouting. Nummern anderer Ligen, künftige Spiele und leere
  Nummern merkt es sich (auf diesem Gerät) und fragt sie nicht wieder an. Höchstens 2–3 Pakete am Tag.
  Den Kurzbefehl einmal einrichten: Anleitung direkt im Kasten („Kurzbefehl … einrichten“).
  Solange Berichte fehlen, steht auf der **Startseite** ein Hinweis mit „Jetzt holen“. **Jeden Montag erinnern:** Kurzbefehle →
  Automation → Tageszeit Montag 19:00, „Sofort ausführen“, Aktion „URL öffnen“ `https://timjonnie.github.io/moskitos2/#fehlend`
  (öffnet direkt den Kasten). Was schon geprüft ist, merkt sich das Board in der Datenbank – egal ob App, Safari oder anderes Gerät.
- GitHub versucht es weiterhin montags und donnerstags (Actions → Spielberichte Montag). Solange die Sperre besteht, gibt es
  dort nur einen gelben Hinweis statt einer Fehler-Mail; wird sie aufgehoben, läuft alles wieder von selbst.
- Der Abruf läuft **täglich in kleinen Paketen** (höchstens 40 Anfragen mit Pause): fertig gelesene Spiele, Spiele in der
  Zukunft und Berichte anderer Ligen werden nicht angefragt, jeder Lauf macht dort weiter, wo der letzte aufgehört hat.
  Reihenfolge: Oberliga, Pokal, Regionalliga, Verbandsliga (Scouting), danach alte Berichte neu einlesen. Sobald handball360
  wieder erreichbar ist, sind Regional- und Verbandsliga nach etwa zwei Wochen vollständig; danach braucht ein Lauf nur noch
  wenige Anfragen.
- Verlegte Spiele erscheinen automatisch, sobald ein Endstand vorliegt.
- Einzelne PDFs können im Team-Board unter **Gegner → „Spielberichte hinzufügen“** hochgeladen werden.

- **Fehlt ein Spiel?** (z. B. weil handball360 den Abruf von GitHub nicht durchlässt) Den Spielbericht als PDF bei handball360
  herunterladen und im Team-Board unter **Gegner → „Spielberichte hinzufügen“** hochladen. Für den Trainerstab erscheint das
  Spiel sofort unter Spiele, Liga und auf der Startseite. **Spielerinnen** sehen es, sobald ein Trainer
  oder Admin das Team-Board danach einmal geöffnet hat (beim Hochladen mit offenem Team-Board sofort).
- Ist handball360 für GitHub nicht erreichbar, endet der Abruf jetzt **rot** (Mail von GitHub) und ändert nichts an den Daten.

## Gegneranalyse exportieren (Trainer und Admin)

Unter **Gegner** einen Gegner wählen → oben rechts **Export ▾**. Im Menü stehen oben die Häkchen, darunter PDF, Bild, Teilen und (Trainerstab) „Spielerinnen als CSV“.

- Ohne Haken entsteht die **Version für die Mannschaft**: Kennzahlen, Torschützinnen, Spielerinnen-Tabelle,
  Torphasen, Spielverläufe, Ergebnisse und Spiele gegen uns.
- Mit Haken bei **„Das fällt auf“** (und optional **Trainer-Notizen**) entsteht die
  **Version für den Trainerstab**. Sie ist im Kopf und auf jeder Seite so markiert und gehört nicht in die Mannschaftsgruppe.
- **Teilen …** (Handy, als PDF), **Als PDF** (A4, mehrseitig) oder **Als Bild (PNG)** (eine lange Grafik).

## Eigene Auswertung (Moskitos 2)

Im Reiter **Gegner** steht in der Auswahl ganz oben **„Moskitos 2 – eigene Auswertung“**. Sie wertet unsere eigenen
Spielberichte genauso aus wie die der Gegner: Bilanz, Torphasen, Spielverläufe, Ergebnisse, Heim und auswärts.

- **Spielerinnen** sehen nur Mannschaftswerte – keine Torschützinnen, keine Tabelle mit einzelnen Spielerinnen.
- **Trainer und Admin** sehen zusätzlich Torschützinnen und Spielerinnen-Tabelle.
- Beim Export enthält die Version für die Mannschaft nur Mannschaftswerte. Mit Haken bei
  „Das fällt auf und Werte einzelner Spielerinnen“ entsteht die Version für den Trainerstab.

## SR-Kosten und Vorschüsse (Trainer, Reiter „SR-Kosten“)

- **Kosten erfassen/ändern:** beim Spiel „+ Kosten erfassen“, einen vorhandenen Eintrag über ✎ ändern oder löschen.
- **Vorschüsse:** oben auf die Kachel „Rest vom SR-Vorschuss“ tippen → Liste aller Vorschüsse, **„+ Vorschuss hinzufügen“**
  mit Buchungsdatum, Betrag und Notiz. Der frühere einzelne Vorschuss steht dort als „Vorschuss vor der Saison“ (1.7.).
  Im „Verlauf“ stehen Vorschüsse und Spiele nach Datum, jeweils mit dem Stand danach.
- **Prognose bis Saisonende:** Ø Kosten je Spiel (aus allen Spielen mit eingetragenen Kosten) × offene Heimspiele
  (Heimspiele ohne Kosteneintrag, auch bereits gespielte). Zeigt, ob das Geld voraussichtlich reicht, den Betrag, der übrig
  bleibt bzw. fehlt, und den ungünstigsten Fall (jedes offene Spiel so teuer wie das bisher teuerste).

- **Belege (Abrechnungen der Schiedsrichter):** **„+ Beleg erfassen“** (oben) oder **„+ Beleg“** beim Spiel. Im Fenster:
  Spiel wählen oder **„+ Spiel anlegen“** (z. B. Testspiel), Foto/PDF, Datum auf dem Beleg, Status (offen/geprüft/abgelehnt),
  je Schiedsrichter/in Name, Spielleitung, km einzeln (× 0,30), km Gespann (× 0,32), ÖPNV, Sonstiges, Summe laut Beleg und
  Unterschrift, dazu Gesamt laut Beleg, Korrekturen, Notiz und **offene Fragen**. Die App rechnet live nach („nachgerechnet … ✓/≠“).
  Optional: **„Kosten beim Spiel aus diesem Beleg übernehmen“**. Beim Spiel: **„📄 Beleg anzeigen“** öffnet nur das Foto im Vollbild (zoomen, „In neuem Tab“, „Bearbeiten“), **✎** öffnet das Bearbeiten-Fenster; „📝 Beleg (ohne Foto)“ öffnet direkt das Bearbeiten.
- **Prüfung & offene Fragen:** alle Hinweise (Rechenfehler, fehlende Unterschrift/Summe, Datum, Korrekturen, Kilometer oder
  Spielleitung auffällig, fehlende Belege/Fotos, Abweichung zu den eingetragenen Kosten, Prognose) und die eigenen Fragen.
  Je Hinweis: **Bearbeiten**, **✓ Geklärt**, **✕ Ablehnen**, **Ignorieren**; antippen = Notiz ergänzen. Reiter Offen/Geklärt/
  Abgelehnt/Ignoriert, „Wieder öffnen“ macht es rückgängig. Geklärtes und Abgelehntes steht mit Notiz im PDF.
- **Prüfung von Claude übernehmen:** Text von Claude (beginnt mit `{"belege"`) einfügen → Belege samt Einzelwerten und Fragen
  werden den Spielen über das Datum zugeordnet, fehlende Testspiele angelegt. Fotos danach beim Beleg ergänzen.
- **Abrechnung für die Kassenwartin:** **„Abrechnung teilen …“** (Handy: direkt per WhatsApp/Mail) oder **„Abrechnung als PDF“**.
  Inhalt: Kennzahlen, Prognose, Vorschüsse, alle Spiele mit Schiedsrichtern, Beträgen, Stand und Beleg-Status, Summen je
  Schiedsrichter/in, Prüfung und dahinter alle Belege als eigene Seiten.

## Scouting (Trainer, Admin und Scouts)

**Team → Werkzeuge → „Scouting“** bzw. für Zugänge mit der Rolle **Scout** direkt nach dem Login (Scouts sehen nur das Scouting).
Spielerinnen sehen es nicht. Reiter:
- **Top 50 gesamt** und **Top 25 je Liga** nach Scout-Score (Liga-Faktor 3. Liga 2,0 · RL 1,5 · OL 1,0 · VL 0,5, gegnerbereinigt,
  Teamanteil, Konstanz, Disziplin; ab 4 Spielen). Moskitos 1/2/3 sind markiert. Tippen auf einen Namen öffnet das **Profil**
  (Leistung, Formkurve, Heim/Auswärts, gegen starke/schwache Gegner, alle Spiele) mit **Beobachten**, **Status**,
  **Torhüterin markieren** und **Notizen** – als PDF exportierbar.
- **Wochenbericht** (Spielerin der Woche, Torschützinnen, Auf-/Absteigerinnen der Top 50, Formstärkste) als PDF.
- **Beobachtungsliste**, **Torhüterinnen** (nur markierte; die Berichte enthalten keine Paraden), **Berichte hochladen**
  (Scouts laden Spielberichte selbst hoch, Liga wird erkannt), **So wird gerechnet**.
- **Export** (oben im Scouting): Gesamtbericht als PDF/Bild/Teilen, die aktuelle Ansicht als PDF und alle Spielerinnen als
  CSV für Excel – jeweils mit Erklärung der Berechnung und Legende der Spalten.
- Scout-Zugang: Verwaltung → Neuer Zugang → Rolle **Scout**. Vorher die Regeln aus `firestore.rules` in der Firebase-Konsole einfügen (`docs/SCOUTING.md`).

## Als App aufs Handy

- iPhone (Safari): Teilen → „Zum Home-Bildschirm“.
- Android (Chrome): Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.

## Änderungen am Team-Board selbst

Änderungen am Aussehen oder an Funktionen macht Claude Code direkt im Repo auf einem eigenen Branch.
Du prüfst den Pull Request auf GitHub und klickst **Merge** – eine Minute später ist die neue Version online.
Jede Datei hat auf GitHub einen Verlauf (**History**), alte Stände lassen sich jederzeit wiederherstellen.

## Wenn eine Änderung nicht online erscheint

Im Footer der Startseite steht die Version. Ist sie nach ein paar Minuten noch alt:
GitHub → **Actions → Website veröffentlichen** → **Run workflow**. Nach ein bis zwei Minuten ist der neue Stand online.

## Datenschutz

- Das Repo ist öffentlich. Es enthält nur den Programmcode und `gegner_daten.json` mit Angaben aus den
  offiziellen, öffentlichen Spielberichten (auch Torschützinnen der eigenen Mannschaft).
- Alle Mannschaftsdaten (Kader, Training, Analyse, Profile, Rückmeldungen) liegen geschützt in der Datenbank.
- Keine Passwörter in Chats, Mails oder Dateien weitergeben. Startpasswörter beim ersten Anmelden ändern lassen.
- Vor dem Start: Einwilligung der Spielerinnen zur Verarbeitung ihrer Leistungsdaten einholen (Text noch offen).

## Tafel (Training planen)

- **Team → Werkzeuge → Training → Tafel:** „+ Halbfeld“ (20 × 20 m) oder „+ Ganzfeld“ (40 × 20 m, oben quer/hochkant umschaltbar).
- Unten ein Werkzeug wählen (Spielerin, Material, Formen, Linien, Text) und aufs Feld tippen. Linien: auf dem Feld vom Start zum Ziel ziehen.
- **Auswahl:** Element antippen → Nummer/Text, Farbe, Größe, Drehen, Kopie, Löschen. Bei Linien den Endpunkt ziehen (Länge) oder den
  blauen Punkt ziehen (Kurve). ↶/↷ = Rückgängig/Wiederholen.
- **+ Phase** kopiert das aktuelle Bild als nächsten Schritt (z. B. vor und nach dem Pass).
- **Speichern** legt die Tafel in der Liste ab, **PDF** erzeugt ein Blatt zum Ausdrucken.
- In jeder Übung: **Skizze zeichnen** öffnet die Tafel; „Übernehmen“ hängt das Bild an die Übung und bleibt später bearbeitbar.

## Saisonvorbereitung

- **Team → Werkzeuge → Saisonvorbereitung.** Beim ersten Mal **„Excel einlesen“** und die Datei der Vorbereitung wählen
  (Blätter Kalender, VB-Gegner, Trainingstage, Laufplan & Spiele, Kader). Ist die Vorbereitung darin schon vorbei, bietet die App an,
  daraus gleich die **kommende** Vorbereitung anzulegen (alles 52 Wochen später, gleiche Wochentage). Danach Schulferien unter
  „Plan bearbeiten“ eintragen und die VB-Spiele (stehen als „Gegner offen“) mit Gegnern füllen.
- **Überblick:** Phasen, Zahlen, nächste Termine, Hinweise (fehlende Uhrzeit/SR, nicht gemeldete Spiele, offene Gegner) und Checkliste.
- **Kalender:** Tag antippen = neuer Termin, Termin antippen = bearbeiten. **Termine:** nach Kalenderwoche, mit Filter.
  **Trainingstage:** Ablauf mit Zeit, Einheit und Inhalt; Vorlagen mit „Kopie“ auf ein Datum legen.
- **VB-Gegner** und **Kaderplanung** sieht nur der Trainerstab. Bei einem Gegner „Spiel eintragen“ legt den Termin an.
- Spielerinnen sehen Überblick, Kalender, Termine und Trainingstage und sagen zu oder ab (auch auf der Startseite).
- **Export:** Kalender ausgefüllt oder blanko (für andere Teams), jeweils als Excel oder PDF.
- Einmalig: die Firestore-Regeln neu einfügen (neue Regel `vb`), sonst sehen Spielerinnen den Plan nicht.

#!/usr/bin/env node
/*
  Spielberichte Oberliga Frauen (HV Saar) automatisch abrufen.
  - zählt die IDs ab START_ID hoch: https://handball360.isquad.de/dhb_acta_completa_pdf.php?id_partido=<ID>
  - liest jeden Bericht mit derselben Logik wie der Gegner-Reiter (ga_parse.js)
  - gespielte Spiele -> games, noch nicht gespielte Spiele der Moskitos -> fixtures
  Aufruf: node spielberichte_abruf.js     (benötigt: npm i pdfjs-dist@3.11.174)
  Schonend: Bereits fertig gelesene Spiele (mit Endstand und Spielverlauf) werden nicht erneut geladen,
  nur neue und noch offene Berichte. Alles neu lesen (z. B. nach einer Änderung an ga_parse.js): VOLL=1
  (Windows-Laptop: laptop\spielberichte_abrufen.cmd voll).
*/
const fs = require("fs"), path = require("path");
// pdf.js meldet harmlose „Warning: …“ (Canvas, Schriften) – die blenden wir aus, damit das Protokoll lesbar bleibt
for (const k of ["log", "warn"]) { const orig = console[k]; console[k] = (...a) => { if (!/^Warning: /.test(String(a[0]))) orig(...a); }; }
global.window = { pdfjsLib: require("pdfjs-dist/legacy/build/pdf.js") };
eval(fs.readFileSync(path.join(__dirname, "ga_parse.js"), "utf8"));

const START_ID = 399579;          // erstes Spiel der Saison (2627SAROLERWA0101)
const MAX_MISS = 30;              // so viele IDs ohne Oberliga-Bericht in Folge -> Ende
const SAISON = "2026/2027";
const KLASSEN = ["OBERLIGA FRAUEN"];
// Weitere Ligen fürs Scouting: eigene Listen unter data.ligen, damit Oberliga-Tabelle und -Statistik unberührt bleiben.
// Regionalliga Südwest: manche Berichte enthalten nur den Endstand (ohne Spielverlauf) – die werden übersprungen.
const LIGEN = [
  { k: "RL", klasse: "REGIONALLIGA SW FRAUEN", start: 428893 },   // 2627RSWRLERWA0103 = 428898
  { k: "VL", klasse: "VERBANDSLIGA FRAUEN", start: 399685 },      // 2627SARVLERWA0105 = 399693
];
// Pokal (Opel Deckert Cup | Pokal Frauen): alle Runden sind als Berichte vorab angelegt, als Block ab POKAL_START.
// Neue Saison: erste Nummer des Pokal-Blocks hier eintragen (z. B. aus einem Spielbericht-Link auf handball.net).
const POKAL = { name: "OPEL DECKERT CUP | POKAL FRAUEN", anzeige: "Opel Deckert Cup", start: 687617, maxMiss: 5 };
const OWN = "Moskitos 2";
const DATEI = path.join(__dirname, "gegner_daten.json");
const URL = id => `https://handball360.isquad.de/dhb_acta_completa_pdf.php?id_partido=${id}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let VOLL = /^(1|ja|true)$/i.test(process.env.VOLL || "");   // alles neu lesen statt nur neue/offene Berichte
// Stand der Auslese (ga_parse.js). Bei Änderungen an der Auslese hochzählen → der nächste Abruf liest einmal alles neu.
const PARSER_STAND = 2;   // 2 = Blaue Karte (Kader-Spalte „Ber.“)
const fertig = g => g && g.score && g.events && g.events.length;  // Bericht vollständig gelesen → nicht erneut laden
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

function fixtureFrom(lines, id) {
  const t = lines.map(l => l.t).join("\n");
  const dt = t.match(/(\d{2})\.(\d{2})\.(\d{4}),\s*Spielbeginn\s+(\d{2}:\d{2})/);
  const home = (t.match(/^Heim:\s*(.+)$/m) || [])[1], away = (t.match(/^Gast:\s*(.+)$/m) || [])[1];
  const st = (t.match(/SPIELTAG\s+(\d+)/) || [])[1];
  const ort = ((t.match(/^Spielort\s+(.+?)(?:\s+Gastmannschaft.*)?$/m) || [])[1] || "").trim();
  if (!dt || !home || !away) return null;
  const h = gaTeam(home), a = gaTeam(away), iso = `${dt[3]}-${dt[2]}-${dt[1]}`;
  const tag = TAGE[new Date(iso + "T12:00:00").getDay()];
  const own = h === OWN ? "Heimspiel" : a === OWN ? "auswärts" : "";
  const halle = ort ? ort.toLowerCase().replace(/(^|[\s\-])(\S)/g, (x, p, q) => p + q.toUpperCase()) : "";
  return { id, st: st ? +st : null, date: iso, home: h, away: a,
           label: `${tag}, ${dt[1]}.${dt[2]}.${dt[3]}, ${dt[4]}${halle ? ", " + halle : ""}${own ? " (" + own + ")" : ""}` };
}

// Pokal-Bericht lesen: Runde, Termin, Halle, Mannschaften, Endstand (auch ohne Spielverlauf), Sieger
function cupEntry(lines, items, id) {
  const t = lines.map(l => l.t).join("\n");
  const round = (t.match(/POKAL FRAUEN • ([A-ZÄÖÜ]+)/) || [])[1] || "";
  const dt = t.match(/Datum (\d{2})\.(\d{2})\.(\d{4}), Spielbeginn (\d{2}:\d{2})/);
  // lange Namen brechen im Kopf um – dann die Zeilen „Heim:“/„Gast:“ der Aufstellung nehmen
  const pick = (a, b) => { a = (a || "").trim(); b = (b || "").trim(); return b.length > a.length ? b : a; };
  const home = pick((t.match(/Heimmannschaft (.*)$/m) || [])[1], (t.match(/^Heim:[ \t]*(.*)$/m) || [])[1]);
  const away = pick((t.match(/Gastmannschaft (.*)$/m) || [])[1], (t.match(/^Gast:[ \t]*(.*)$/m) || [])[1]);
  const ort = ((t.match(/^Spielort (.*?)\s*Gastmannschaft/m) || [])[1] || "").trim();
  const end = t.match(/Endstand (\d+):(\d+) \(([^)]*)\)(?:, Sieger ([^\n]+?))?\s*Zuschauer/);
  const nr = (t.match(/Spielnummer (\S+)/) || [])[1] || "";
  const clean = n => n ? gaTeam(n.replace(/\s*\(ZURÜCKGEZOGEN[^)]*\)+/i, " (zurückgezogen)")) : null;
  const e = { id, nr, round: round.charAt(0) + round.slice(1).toLowerCase(),
    date: dt ? `${dt[3]}-${dt[2]}-${dt[1]}` : null, time: dt && dt[4] !== "00:00" ? dt[4] : "",
    venue: ort ? ort.toLowerCase().replace(/(^|[\s\-(])(\S)/g, (x, p, q) => p + q.toUpperCase()) : "",
    home: clean(home), away: clean(away), score: null, ht: null, winner: null, status: "offen",
    pdf: URL(id) };
  if (end) { e.score = [+end[1], +end[2]]; if (end[4]) e.winner = clean(end[4]); }
  const r = gaParse(items, null, URL(id));
  if (!r.error && r.game) { const g = r.game; delete g.source; e.home = g.home || e.home; e.away = g.away || e.away; e.score = g.score; e.ht = g.ht; e.status = "gespielt"; e.game = g; }
  else if (e.score && (e.score[0] || e.score[1])) e.status = "Ergebnis";
  const heute = new Date().toISOString().slice(0, 10);
  if (e.status === "offen" && e.date && e.date < heute) e.status = e.home && e.away ? "ohne Ergebnis" : "Freilos";
  if (e.score && e.score[0] !== e.score[1] && !e.winner) e.winner = e.score[0] > e.score[1] ? e.home : e.away;
  return e;
}

// Abruf mit Zeitlimit und zweitem Versuch; zählt Antworten, damit ein Ausfall von handball360 erkannt wird
const NETZ = { ok: 0, fehler: 0, pdf: 0, kein: 0, alt: 0 };
async function holen(id) {
  for (let v = 1; v <= 2; v++) {
    try {
      const r = await fetch(URL(id), { headers: { "User-Agent": "Moskitos2-Gegneranalyse (1x pro Woche)" }, signal: AbortSignal.timeout(20000) });
      const buf = new Uint8Array(await r.arrayBuffer()); NETZ.ok++;
      if (String.fromCharCode(...buf.slice(0, 4)) === "%PDF") NETZ.pdf++;
      else if (NETZ.kein++ < 3) console.log(`Diagnose ${id}: HTTP ${r.status}, ${r.headers && r.headers.get ? r.headers.get("content-type") : "?"}, ${buf.length} Bytes: ${new TextDecoder().decode(buf.slice(0, 160)).replace(/\s+/g, " ")}`);
      return buf;
    } catch (e) {
      if (v === 2) { if (NETZ.ok === 0 && NETZ.fehler >= 4) NETZ.abbruch = true;   // 5 Anfragen in Folge ohne jede Verbindung → abbrechen
        if (NETZ.fehler++ < 3) console.log(`Diagnose ${id}: keine Antwort – ${e.name}: ${e.message}${e.cause ? " (" + (e.cause.code || e.cause.message) + ")" : ""}`); throw e; }
      await sleep(2000);
    }
  }
}

async function pokalAbruf(alt) {
  const out = []; let miss = 0;
  const altById = new Map(((alt && alt.games) || []).map(e => [e.id, e]));
  for (let id = POKAL.start; miss < POKAL.maxMiss && !NETZ.abbruch; id++) {
    const a = altById.get(id);
    if (!VOLL && a && (a.status === "gespielt" ? fertig(a.game) : a.status === "Ergebnis")) { miss = 0; out.push(a); NETZ.alt++; continue; }
    let buf;
    try { buf = await holen(id); }
    catch (e) { miss++; continue; }
    await sleep(300);
    if (String.fromCharCode(...buf.slice(0, 4)) !== "%PDF") { miss++; continue; }
    let items; try { items = await gaPdfItems(buf); } catch (e) { miss++; continue; }
    const lines = gaLines(items), text = lines.map(l => l.t).join("\n").toUpperCase();
    if (!text.includes(SAISON) || !text.includes(POKAL.name)) { miss++; continue; }
    miss = 0; out.push(cupEntry(lines, items, id));
  }
  // Wer ohne Ergebnis (kampflos) weiterkam: steht in einer späteren Runde
  const later = (e) => out.filter(x => x.id > e.id && x.round !== e.round);
  out.forEach(e => { if (!e.winner && e.status === "ohne Ergebnis") { const w = [e.home, e.away].filter(t => later(e).some(x => x.home === t || x.away === t));
    if (w.length === 1) { e.winner = w[0]; e.status = "kampflos"; } } });
  return out;
}

(async () => {
  const data = fs.existsSync(DATEI) ? JSON.parse(fs.readFileSync(DATEI, "utf8")) : { games: [] };
  if (data.parserStand !== PARSER_STAND) VOLL = true;   // neue Auslese → einmal alles neu lesen
  const byNr = new Map(data.games.map(g => [String(g.nr || g.id), g]));
  const byId = new Map(data.games.filter(fertig).map(g => [g.id, g]));
  const fixtures = [], ligaFixtures = [];
  let miss = 0, neu = 0, upd = 0, offen = 0;
  console.log(VOLL ? "Alle Berichte werden neu gelesen" + (data.parserStand !== PARSER_STAND ? " (neue Auslese)." : " (VOLL=1).") : "Nur neue und offene Berichte werden geladen (alles neu: VOLL=1).");
  for (let id = START_ID; miss < MAX_MISS && !NETZ.abbruch; id++) {
    if (!VOLL && byId.has(id)) { miss = 0; NETZ.alt++; continue; }   // schon fertig gelesen
    let buf;
    try { buf = await holen(id); } catch (e) { miss++; continue; }
    await sleep(300);
    if (String.fromCharCode(...buf.slice(0, 4)) !== "%PDF") { miss++; continue; }
    let items;
    try { items = await gaPdfItems(buf); } catch (e) { miss++; continue; }
    const lines = gaLines(items), text = lines.map(l => l.t).join("\n").toUpperCase();
    if (!text.includes(SAISON) || !KLASSEN.some(k => text.includes(k))) { miss++; continue; }
    miss = 0;
    const r = gaParse(items, null, URL(id));
    if (r.error) {                       // noch nicht gespielt
      const f = fixtureFrom(lines, id); offen++;
      if (f) ligaFixtures.push(f);
      if (f && (f.home === OWN || f.away === OWN)) fixtures.push(f);
      continue;
    }
    const g = r.game; delete g.source;
    const key = String(g.nr || g.id);
    if (byNr.has(key)) upd++; else neu++;
    byNr.set(key, g);
    console.log(`${id}: ST${g.st} ${g.home} – ${g.away} ${g.score[0]}:${g.score[1]}${g.note ? "  " + g.note : ""}`);
  }
  data.ligen = data.ligen || {};
  for (const L of LIGEN) {
    if (NETZ.abbruch) break;
    const alt = new Map((((data.ligen[L.k] || {}).games) || []).map(g => [String(g.nr || g.id), g])); let m = 0, n = 0;
    const fertigIds = new Set([...alt.values()].filter(fertig).map(g => g.id));
    for (let id = L.start; m < MAX_MISS && !NETZ.abbruch; id++) {
      if (!VOLL && fertigIds.has(id)) { m = 0; NETZ.alt++; continue; }
      let buf; try { buf = await holen(id); } catch (e) { m++; continue; }
      await sleep(300);
      if (String.fromCharCode(...buf.slice(0, 4)) !== "%PDF") { m++; continue; }
      let items; try { items = await gaPdfItems(buf); } catch (e) { m++; continue; }
      const text = gaLines(items).map(l => l.t).join("\n").toUpperCase();
      if (!text.includes(SAISON) || !text.includes(L.klasse)) { m++; continue; }
      m = 0; const r = gaParse(items, null, URL(id)); if (r.error) continue;   // noch nicht gespielt
      const g = r.game; delete g.source; g.liga = L.k; alt.set(String(g.nr || g.id), g); n++;
    }
    data.ligen[L.k] = { name: L.klasse, games: [...alt.values()].sort((a, b) => a.date.localeCompare(b.date) || String(a.nr).localeCompare(String(b.nr))) };
    console.log(`${L.k}: ${n} Spielberichte gelesen, ${data.ligen[L.k].games.length} insgesamt.`);
  }
  data.games = [...byNr.values()].sort((a, b) => a.date.localeCompare(b.date) || String(a.nr).localeCompare(String(b.nr)));
  const heute = new Date().toISOString().slice(0, 10);
  if (fixtures.length) data.fixtures = fixtures.filter(f => f.date >= heute).sort((a, b) => a.date.localeCompare(b.date));
  if (ligaFixtures.length) data.league_fixtures = ligaFixtures.filter(f => f.date >= heute).sort((a, b) => a.date.localeCompare(b.date)); // alle offenen Ligaspiele (Spieltag-Vorschau)
  data.results_only = [];
  try { const cup = await pokalAbruf(data.cup); if (cup.length) data.cup = { name: POKAL.anzeige, games: cup };
    // eigene offene Pokalspiele zusätzlich als Termin (für „Nächstes Spiel“ und Gegneranalyse); comp = "Pokal"
    const pf = cup.filter(e => e.status === "offen" && e.date && e.date >= heute && e.home && e.away && (e.home === OWN || e.away === OWN)).map(e => {
      const tag = TAGE[new Date(e.date + "T12:00:00").getDay()], d = e.date.split("-");
      return { id: e.id, comp: "Pokal", round: e.round, date: e.date, home: e.home, away: e.away,
        label: `${tag}, ${d[2]}.${d[1]}.${d[0]}${e.time ? ", " + e.time : ""}${e.venue ? ", " + e.venue : ""} (Pokal, ${e.round}, ${e.home === OWN ? "Heimspiel" : "auswärts"})` }; });
    if (pf.length) data.fixtures = (data.fixtures || []).filter(f => f.comp !== "Pokal").concat(pf).sort((a, b) => a.date.localeCompare(b.date));
    console.log(`Pokal: ${cup.length} Einträge, ${cup.filter(e => e.status === "gespielt").length} mit Bericht.`); }
  catch (e) { console.log("Pokal-Abruf fehlgeschlagen: " + e.message); }
  console.log(`Abruf: ${NETZ.ok} Antworten (${NETZ.pdf} PDF), ${NETZ.fehler} ohne Antwort, ${NETZ.alt} schon vorhandene Berichte nicht erneut geladen.`);
  if (NETZ.ok === 0 || (NETZ.pdf === 0 && NETZ.alt === 0)) {   // handball360 nicht erreichbar bzw. kein Bericht: nichts speichern
    if (NETZ.ok === 0 && process.env.GITHUB_ACTIONS) {   // GitHub wird von handball360 gesperrt → nur Hinweis, keine rote Fehler-Mail
      console.log("::warning::handball360 sperrt den Abruf von GitHub. Daten unverändert – Abruf auf dem Laptop starten (laptop\\spielberichte_abrufen.cmd).");
      return;
    }
    console.error(NETZ.ok === 0 ? `handball360 ist nicht erreichbar (${NETZ.fehler} Anfragen ohne Antwort). Daten bleiben unverändert. Von GitHub aus wird handball360 derzeit gesperrt – bitte auf dem Laptop laptop\\spielberichte_abrufen.cmd starten.`
      : `handball360 antwortet, liefert aber keine Spielberichte (${NETZ.ok} Antworten ohne PDF, siehe „Diagnose“ oben). Daten bleiben unverändert.`);
    process.exitCode = 1; return;
  }
  data.updated = new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  if (VOLL && NETZ.fehler === 0) data.parserStand = PARSER_STAND;   // nur nach vollständigem Lauf ohne Verbindungsfehler
  fs.writeFileSync(DATEI, JSON.stringify(data, null, 1));
  console.log(`Fertig: ${neu} neu, ${upd} aktualisiert, ${offen} noch nicht gespielt, ${data.fixtures ? data.fixtures.length : 0} Termine der Moskitos.`);
})();

#!/usr/bin/env node
/*
  Spielberichte Oberliga Frauen (HV Saar) automatisch abrufen.
  - zählt die IDs ab START_ID hoch: https://handball360.isquad.de/dhb_acta_completa_pdf.php?id_partido=<ID>
  - liest jeden Bericht mit derselben Logik wie der Gegner-Reiter (ga_parse.js)
  - gespielte Spiele -> games, noch nicht gespielte Spiele der Moskitos -> fixtures
  Aufruf: node spielberichte_abruf.js     (benötigt: npm i pdfjs-dist@3.11.174)
  Schonend in kleinen Paketen: höchstens PAKET (40) Anfragen je Lauf mit Pause; fertig gelesene Spiele, Spiele in der
  Zukunft und Berichte anderer Ligen werden nicht angefragt. Der nächste Lauf macht dort weiter (Fortschritt in data.scan).
  Nach einer Änderung an ga_parse.js PARSER_STAND hochzählen → alte Berichte werden nach und nach neu eingelesen.
  Alles sofort neu lesen: VOLL=1 (auch dann höchstens PAKET Anfragen je Lauf).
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
// Stand der Auslese (ga_parse.js). Bei Änderungen an der Auslese hochzählen → alte Berichte werden paketweise neu eingelesen.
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

// ---------- Abruf in kleinen Paketen ----------
// Je Lauf höchstens PAKET Anfragen mit Pause dazwischen. Was nicht nötig ist, wird nicht angefragt:
// fertig gelesene Spiele, Spiele in der Zukunft, Berichte anderer Ligen. Der nächste Lauf macht dort weiter.
// Reihenfolge: Oberliga → Pokal → Regionalliga → Verbandsliga (neue/offene Berichte), danach Neu-Einlesen alter Berichte
// (geänderter PARSER_STAND). Fortschritt steht in data.scan (nur Spielnummern und Termine).
const PAKET = +process.env.PAKET || 40;    // höchstens so viele Anfragen je Lauf
const PAUSE = +process.env.PAUSE || 1500;  // Pause zwischen zwei Anfragen (ms)
const HEUTE = new Date().toISOString().slice(0, 10);
const NETZ = { ok: 0, fehler: 0, pdf: 0, kein: 0, alt: 0, anfragen: 0 };
const paketVoll = () => NETZ.abbruch || NETZ.anfragen >= PAKET;
const aktuell = g => fertig(g) && g.ps === PARSER_STAND;   // mit der aktuellen Auslese gelesen

// Abruf mit Zeitlimit und zweitem Versuch; zählt Antworten, damit eine Sperre von handball360 erkannt wird
async function holen(id) {
  NETZ.anfragen++;
  for (let v = 1; v <= 2; v++) {
    try {
      const r = await fetch(URL(id), { headers: { "User-Agent": "Moskitos2-Gegneranalyse (kleine Pakete, 2-3x pro Woche)" }, signal: AbortSignal.timeout(20000) });
      const buf = new Uint8Array(await r.arrayBuffer()); NETZ.ok++;
      if (String.fromCharCode(...buf.slice(0, 4)) === "%PDF") NETZ.pdf++;
      else if (NETZ.kein++ < 3) console.log(`Diagnose ${id}: HTTP ${r.status}, ${r.headers && r.headers.get ? r.headers.get("content-type") : "?"}, ${buf.length} Bytes: ${new TextDecoder().decode(buf.slice(0, 160)).replace(/\s+/g, " ")}`);
      await sleep(PAUSE);
      return buf;
    } catch (e) {
      if (v === 2) { if (NETZ.ok === 0 && NETZ.fehler >= 4) NETZ.abbruch = true;   // 5 Anfragen in Folge ohne jede Verbindung → abbrechen
        if (NETZ.fehler++ < 3) console.log(`Diagnose ${id}: keine Antwort – ${e.name}: ${e.message}${e.cause ? " (" + (e.cause.code || e.cause.message) + ")" : ""}`); throw e; }
      await sleep(2000);
    }
  }
}
// Bericht laden und lesen; null = (noch) kein PDF unter dieser Nummer
async function lesen(id) {
  const buf = await holen(id);
  if (String.fromCharCode(...buf.slice(0, 4)) !== "%PDF") return null;
  let items; try { items = await gaPdfItems(buf); } catch (e) { return null; }
  const lines = gaLines(items);
  return { items, lines, text: lines.map(l => l.t).join("\n").toUpperCase() };
}
// Fortschritt je Wettbewerb: fremd = Nummern anderer Ligen (nie wieder anfragen), offen = noch nicht gespielt {id: {date, f}},
// leer = Bericht ohne Spielverlauf, nix = Nummer ohne Bericht hinter dem Ende der Liga (beides höchstens wöchentlich erneut prüfen)
function stand(data, k) { const S = (data.scan = data.scan || {})[k] = data.scan[k] || {}; S.fremd = S.fremd || []; S.offen = S.offen || {}; S.leer = S.leer || {}; S.nix = S.nix || {}; return S; }
const vorTagen = (iso, n) => { const d = new Date(HEUTE + "T12:00:00"); d.setDate(d.getDate() - n); return iso > d.toISOString().slice(0, 10); };

// Nummern ab start hochzählen, bis maxMiss Nummern in Folge nichts für diesen Wettbewerb liefern (oder das Paket voll ist)
async function durchsuchen(S, start, maxMiss, meins, bekannt, verarbeiten) {
  const fremd = new Set(S.fremd); let miss = 0, ende = false;
  for (let id = start; ; id++) {
    if (miss >= maxMiss) { ende = true; break; }
    if (paketVoll()) break;
    if (!VOLL && bekannt(id)) { miss = 0; NETZ.alt++; continue; }
    if (fremd.has(id)) { miss++; continue; }
    if (!VOLL && S.nix[id] && vorTagen(S.nix[id], 7)) { miss++; continue; }   // erst vor Kurzem geprüft: gibt es (noch) nicht
    const o = S.offen[id]; if (!VOLL && o && o.date > HEUTE) { miss = 0; NETZ.alt++; continue; }   // Spiel liegt noch in der Zukunft
    if (!VOLL && S.leer[id] && vorTagen(S.leer[id], 7)) { miss = 0; NETZ.alt++; continue; }
    let doc; try { doc = await lesen(id); } catch (e) { miss++; continue; }
    if (!doc) { S.nix[id] = HEUTE; miss++; continue; }
    if (!doc.text.includes(SAISON) || !meins(doc.text)) { fremd.add(id); delete S.nix[id]; miss++; continue; }
    miss = 0; delete S.offen[id]; delete S.leer[id]; delete S.nix[id];
    verarbeiten(id, doc);
  }
  S.fremd = [...fremd].sort((a, b) => a - b);
  for (const k in S.nix) if (!vorTagen(S.nix[k], 7)) delete S.nix[k];   // alte Einträge aufräumen
  return ende;
}

(async () => {
  const data = fs.existsSync(DATEI) ? JSON.parse(fs.readFileSync(DATEI, "utf8")) : { games: [] };
  delete data.parserStand;
  console.log(`Paket: höchstens ${PAKET} Anfragen, ${PAUSE / 1000} s Pause.` + (VOLL ? " Alle Berichte werden neu gelesen (VOLL=1)." : ""));
  let neu = 0, upd = 0;

  // 1) Oberliga
  const byNr = new Map(data.games.map(g => [String(g.nr || g.id), g]));
  const olIds = () => new Set([...byNr.values()].filter(fertig).map(g => g.id));
  let olFertig = olIds();
  const SO = stand(data, "OL");
  const olEnde = await durchsuchen(SO, START_ID, MAX_MISS, t => KLASSEN.some(k => t.includes(k)), id => olFertig.has(id), (id, doc) => {
    const r = gaParse(doc.items, null, URL(id));
    if (r.error) { const f = fixtureFrom(doc.lines, id); SO.offen[id] = { date: f ? f.date : HEUTE, f }; return; }
    const g = r.game; delete g.source; g.ps = PARSER_STAND;
    if (!g.events.length) SO.leer[id] = HEUTE;
    const key = String(g.nr || g.id); if (byNr.has(key)) upd++; else neu++;
    byNr.set(key, g); olFertig = olIds();
    console.log(`${id}: ST${g.st} ${g.home} – ${g.away} ${g.score[0]}:${g.score[1]}${g.note ? "  " + g.note : ""}`);
  });

  // 2) Pokal (alle Runden vorab angelegt)
  const altCup = new Map((((data.cup || {}).games) || []).map(e => [e.id, e]));
  const cupFertig = e => e && (e.status === "gespielt" ? fertig(e.game) : ["Ergebnis", "kampflos", "Freilos"].includes(e.status) || (e.status === "offen" && e.date && e.date > HEUTE));
  const SP = stand(data, "POKAL");
  await durchsuchen(SP, POKAL.start, POKAL.maxMiss, t => t.includes(POKAL.name), id => cupFertig(altCup.get(id)), (id, doc) => {
    const e = cupEntry(doc.lines, doc.items, id); if (e.game) e.game.ps = PARSER_STAND; altCup.set(id, e);
  });

  // 3) Regional- und Verbandsliga (nur Scouting)
  data.ligen = data.ligen || {};
  const alt = {}, ligaN = {};
  for (const L of LIGEN) {
    const A = alt[L.k] = new Map((((data.ligen[L.k] || {}).games) || []).map(g => [String(g.nr || g.id), g])); ligaN[L.k] = 0;
    let ids = new Set([...A.values()].filter(fertig).map(g => g.id));
    const S = stand(data, L.k);
    await durchsuchen(S, L.start, MAX_MISS, t => t.includes(L.klasse), id => ids.has(id), (id, doc) => {
      const r = gaParse(doc.items, null, URL(id));
      if (r.error) { const f = fixtureFrom(doc.lines, id), d = f ? f.date : HEUTE;
        if (vorTagen(d, 14)) S.offen[id] = { date: d }; else S.leer[id] = HEUTE;   // lange vorbei und trotzdem kein Ergebnis → nur wöchentlich prüfen
        return; }
      const g = r.game; delete g.source; g.liga = L.k; g.ps = PARSER_STAND;
      if (!g.events.length) { S.leer[id] = HEUTE; return; }   // nur Endstand ohne Spielverlauf (manche RL-Berichte) – keine Werte
      A.set(String(g.nr || g.id), g); ids.add(id); ligaN[L.k]++;
    });
  }

  // 4) Neu einlesen, was mit einer älteren Auslese gelesen wurde (z. B. vor der Blauen-Karte-Erkennung)
  const alte = [...byNr.values()].filter(g => fertig(g) && !aktuell(g)).map(g => ["OL", g.id, g])
    .concat([...altCup.values()].filter(e => e.game && fertig(e.game) && !aktuell(e.game)).map(e => ["POKAL", e.id, e.game]))
    .concat(...LIGEN.map(L => [...alt[L.k].values()].filter(g => fertig(g) && !aktuell(g)).map(g => [L.k, g.id, g])));
  let erneuert = 0;
  for (const [k, id, vorher] of alte) {
    if (paketVoll()) break;
    let doc; try { doc = await lesen(id); } catch (e) { continue; }   // Verbindungsfehler: im nächsten Lauf erneut
    const behalten = () => { vorher.ps = PARSER_STAND; erneuert++; };  // Bericht nicht (mehr) lesbar: alten Stand behalten, nicht wieder anfragen
    if (!doc) { behalten(); continue; }
    if (k === "POKAL") { const e = cupEntry(doc.lines, doc.items, id); if (e.game) { e.game.ps = PARSER_STAND; altCup.set(id, e); erneuert++; } else behalten(); continue; }
    const r = gaParse(doc.items, null, URL(id)); if (r.error) { behalten(); continue; }
    const g = r.game; delete g.source; g.ps = PARSER_STAND;
    const M = k === "OL" ? byNr : alt[k]; M.delete(String(vorher.nr || vorher.id));   // alten Eintrag ersetzen
    if (k !== "OL") g.liga = k; M.set(String(g.nr || g.id), g);
    erneuert++;
  }
  const nochAlt = alte.length - erneuert;

  // Speichern (Vorhandenes bleibt immer erhalten; nur Neues kommt dazu)
  console.log(`Abruf: ${NETZ.anfragen} Anfragen, ${NETZ.ok} Antworten (${NETZ.pdf} PDF), ${NETZ.fehler} ohne Antwort; ${NETZ.alt} Spiele ohne Anfrage übersprungen.`);
  if (NETZ.ok === 0 && NETZ.fehler > 0) {   // handball360 nicht erreichbar: nichts speichern
    if (process.env.GITHUB_ACTIONS) { console.log("::warning::handball360 sperrt den Abruf von GitHub. Daten unverändert – fehlende Spielberichte im Team-Board unter Gegner → „Spielberichte hinzufügen“ hochladen."); return; }
    console.error(`handball360 ist nicht erreichbar (${NETZ.fehler} Anfragen ohne Antwort). Daten bleiben unverändert.`); process.exitCode = 1; return;
  }
  data.games = [...byNr.values()].sort((a, b) => a.date.localeCompare(b.date) || String(a.nr).localeCompare(String(b.nr)));
  for (const L of LIGEN) {
    data.ligen[L.k] = { name: L.klasse, games: [...alt[L.k].values()].sort((a, b) => a.date.localeCompare(b.date) || String(a.nr).localeCompare(String(b.nr))) };
    console.log(`${L.k}: ${ligaN[L.k]} neue Spielberichte, ${data.ligen[L.k].games.length} insgesamt.`);
  }
  // Termine aus den offenen Oberliga-Berichten (gespeichert in scan.OL.offen) – vollständig, auch wenn das Paket voll war
  const gespielt = new Set(data.games.map(g => g.id));
  const lf = Object.values(SO.offen).map(o => o.f).filter(f => f && f.date >= HEUTE && !gespielt.has(f.id)).sort((a, b) => a.date.localeCompare(b.date));
  const altLf = (data.league_fixtures || []).filter(f => f.date >= HEUTE && !gespielt.has(f.id) && !lf.some(x => x.id === f.id));
  data.league_fixtures = (olEnde ? lf : lf.concat(altLf)).sort((a, b) => a.date.localeCompare(b.date));
  let fx = data.league_fixtures.filter(f => f.home === OWN || f.away === OWN);
  // Pokal
  const cup = [...altCup.values()].sort((a, b) => a.id - b.id);
  const later = (e) => cup.filter(x => x.id > e.id && x.round !== e.round);
  cup.forEach(e => { if (!e.winner && e.status === "ohne Ergebnis") { const w = [e.home, e.away].filter(t => later(e).some(x => x.home === t || x.away === t));
    if (w.length === 1) { e.winner = w[0]; e.status = "kampflos"; } } });
  if (cup.length) {
    data.cup = { name: POKAL.anzeige, games: cup };
    fx = fx.concat(cup.filter(e => e.status === "offen" && e.date && e.date >= HEUTE && e.home && e.away && (e.home === OWN || e.away === OWN)).map(e => {
      const tag = TAGE[new Date(e.date + "T12:00:00").getDay()], d = e.date.split("-");
      return { id: e.id, comp: "Pokal", round: e.round, date: e.date, home: e.home, away: e.away,
        label: `${tag}, ${d[2]}.${d[1]}.${d[0]}${e.time ? ", " + e.time : ""}${e.venue ? ", " + e.venue : ""} (Pokal, ${e.round}, ${e.home === OWN ? "Heimspiel" : "auswärts"})` }; }));
    console.log(`Pokal: ${cup.length} Einträge, ${cup.filter(e => e.status === "gespielt").length} mit Bericht.`);
  }
  if (fx.length || olEnde) data.fixtures = fx.sort((a, b) => a.date.localeCompare(b.date));
  data.results_only = [];
  data.updated = new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  fs.writeFileSync(DATEI, JSON.stringify(data, null, 1));
  console.log(`Fertig: ${neu} neu, ${upd} aktualisiert, ${erneuert} neu eingelesen` + (nochAlt > 0 ? `, ${nochAlt} warten noch auf Neu-Einlesen` : "") +
    (paketVoll() && !NETZ.abbruch ? ` – Paket voll (${PAKET} Anfragen), der Rest folgt im nächsten Lauf.` : "."));
})();

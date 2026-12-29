// Ruhestandsrechner, Rechenteil ruhestand.js (Schritt 1, 29.12.2026). Aufruf wie vorlagen.test.js.
// Der Haushalt hier ist frei erfunden, Sollwerte sind von Hand gerechnet. Der Abgleich mit dem privaten Bericht liegt außerhalb des Repos.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const [storePath, dataPath] = process.argv.slice(2);
const dir = path.dirname(storePath), rhSrc = fs.readFileSync(path.join(dir, 'ruhestand.js'), 'utf8');
const R = require(path.resolve(dir, 'ruhestand.js')), M = R.monat;
const results = [];
function check(name, fn) {
  let ok = false, info = '';
  try { const r = fn(); ok = r === true || (Array.isArray(r) && r[0] === true); if (Array.isArray(r)) info = r[1]; } catch (e) { info = e.message; }
  results.push((ok ? 'OK   ' : 'FAIL ') + name + (info !== '' ? '  [' + info + ']' : ''));
}
const near = (a, b, t) => Math.abs(a - b) <= t;

// Ohne Rendite, Inflation und Partner lässt sich alles im Kopf nachrechnen
const ruhig = { aktienReal: 0, aktienVol: 0, cashReal: 0, inflation: 0 };
const allein = x => Object.assign({
  start: M(2030, 1), personen: [{ geburt: M(1970, 6), arbeitsende: 60, rente: { punkte: 30, stand: M(2030, 1), punkteJahr: 0, rentenwert: 40, beginn: 67 }, vertraege: [] }],
  splitting: false, kinder: [], ausgaben: 2000, sparen: { jahr: 12000, anteilTagesgeld: 1 }, vermoegen: { tagesgeld: 1000000, depot: 0, einstand: 0 }, zusatzbeitrag: 3, annahmen: ruhig }, x);
const paar = x => Object.assign(allein({ splitting: true, kinder: [M(2015, 3), M(2018, 9)], studium: { kosten: 700, jahre: 4 }, vermoegen: { tagesgeld: 200000, depot: 400000, einstand: 250000 },
  annahmen: { aktienReal: 0.03, aktienVol: 0.16, cashReal: 0, inflation: 0.02 } }), {
  personen: [{ geburt: M(1970, 6), arbeitsende: 60, rente: { punkte: 35, stand: M(2030, 1), punkteJahr: 1.5, rentenwert: 40, beginn: 63 }, vertraege: [{ art: 'pension', betrag: 900, ab: M(2033, 7), dynamik: 0.01 }, { art: 'privat', betrag: 150, ab: M(2032, 7), alterBeginn: 62 }] },
             { geburt: M(1974, 2), arbeitsende: 63, netto: 1500, zvE: 15000, rente: { punkte: 15, stand: M(2030, 1), punkteJahr: 0.7, rentenwert: 40, beginn: 67 }, vertraege: [] }] }, x);
const jahr = (r, j) => r.zeilen.find(z => z.jahr === j);

check('Arbeitsende: letzter Sparmonat = Geburtsmonat, danach Ausgaben und Kasse', () => {
  const z = jahr(R.verlauf(allein({ anteilIch: 0 })), 2030), kv = 1318.33 * (0.14 + 0.03 + 0.042);
  return [near(z.sparen, 6000, 0.01) && near(z.ausgaben, 12000, 0.01) && near(z.kv, 6 * kv, 0.01) && near(z.tagesgeld, 1000000 + 6000 - 12000 - 6 * kv, 0.01), [z.sparen, z.ausgaben, z.kv.toFixed(2)].join(' / ')]; });
check('Tagesgeld: Vorjahr + Saldo, jedes Jahr und auf den Cent', () => {
  const r = R.verlauf(allein()); return r.zeilen.every((z, i) => !i || near(z.tagesgeld, r.zeilen[i - 1].tagesgeld + z.saldo, 0.01)) && r.leerAb === null; });
check('Gesetzliche Rente: Punkte × Rentenwert, mit 63 = 14,4 % Abschlag, mit 45 Jahren ohne', () => {
  const g = x => { const e = allein(); Object.assign(e.personen[0].rente, x); return R.vorbereiten(e).ich; };
  const a = g({}), b = g({ beginn: 63 }), c = g({ beginn: 65, abschlagsfrei: true });
  return [near(a.grv, 1200, 0.001) && near(b.grv, 1200 * 0.856, 0.001) && near(c.grv, 1200, 0.001) && a.beginn === M(2037, 7), [a.grv, b.grv, c.grv].join(' / ')]; });
check('Weniger als 35 Jahre Wartezeit: Rente erst mit Regelalter', () => {
  const e = allein(); Object.assign(e.personen[0].rente, { beginn: 63, versichertSeit: M(2000, 1) }); const v = R.vorbereiten(e).ich;
  e.personen[0].rente.versichertSeit = M(1990, 1); return v.beginnAlter === 67 && v.faktor === 1 && R.vorbereiten(e).ich.beginnAlter === 63; });
check('Vertragsrente verliert Kaufkraft: 1.000 € in 10 Jahren bei 2 % Inflation', () => {
  const e = allein({ annahmen: Object.assign({}, ruhig, { inflation: 0.02 }) }); e.personen[0].vertraege = [{ art: 'privat', betrag: 1000, ab: M(2040, 1), alterBeginn: 69 }];
  const z = jahr(R.verlauf(e), 2040); return [z.vertraege < 12000 / Math.pow(1.02, 10) && z.vertraege > 12000 / Math.pow(1.02, 11), z.vertraege.toFixed(0)]; });
check('Versorgungsfreibetrag: 2026 = 12,8 % / 960 / 288, 2058 = 0', () => {
  const a = R.versorgungsfreibetrag(2026), b = R.versorgungsfreibetrag(2058); return near(a.satz, 0.128, 1e-9) && a.max === 960 && a.zuschlag === 288 && b.satz === 0 && b.max === 0; });
check('Studium: Kind vom März startet Oktober mit 19, Kind vom Dezember mit 19 im Folgejahr', () =>
  R.studienbeginn(M(2015, 3)) === M(2034, 10) && R.studienbeginn(M(2015, 12)) === M(2035, 10));
check('Auto und Erbe: im richtigen Jahr, in voller Höhe', () => {
  const e = allein({ auto: { betrag: 20000, alle: 8, ab: 2032, bis: 2050 }, erbe: { betrag: 50000, jahr: 2041 } }), r = R.verlauf(e);
  return r.zeilen.filter(z => z.auto).map(z => z.jahr).join() === '2032,2040,2048' && jahr(r, 2041).erbe === 50000; });
check('Geld alle: Monat wird genannt, Bestand nie negativ', () => {
  const r = R.verlauf(allein({ vermoegen: { tagesgeld: 50000, depot: 50000, einstand: 50000 } }));
  return [r.leerAb > M(2032, 1) && r.leerAb < M(2036, 1) && r.zeilen.every(z => z.tagesgeld >= 0 && z.depot >= 0), r.leerAb]; });
check('Grenzfälle: ohne Vermögen, ohne Partner, Arbeitsende = Rentenbeginn', () => {
  const e = allein({ vermoegen: { tagesgeld: 0, depot: 0, einstand: 0 }, sparen: { jahr: 0 } }); e.personen[0].arbeitsende = 67;
  const r = R.verlauf(e); return r.zeilen.every(z => Object.values(z).every(Number.isFinite)) && R.simulieren(e, 20, 1).quote === 0 && R.sichereAusgaben(allein({ vermoegen: { tagesgeld: 0, depot: 0, einstand: 0 } }), 20, 1, 0.9) === 0; });
check('Paar: alle Werte gültig, Reihe bis der Jüngere 95 ist', () => {
  const r = R.verlauf(paar()); return [r.zeilen.every(z => Object.values(z).every(Number.isFinite)) && r.zeilen[r.zeilen.length - 1].jahr === 2069, r.zeilen.length]; });
check('Später aufhören, weniger ausgeben, mehr Vermögen: nie schlechter', () => {
  const q = x => R.simulieren(x, 200, 7).quote, a = q(paar({ ausgaben: 3600 })), s = paar({ ausgaben: 3600 }); s.personen[0].arbeitsende = 62;
  const w = [a, q(s), q(paar({ ausgaben: 3000 })), q(paar({ ausgaben: 3600, vermoegen: { tagesgeld: 300000, depot: 400000, einstand: 250000 } }))];
  return [a > 0 && a < 1 && w.every(x => x >= a), w.join(' / ')]; });
check('Gleicher Startwert = gleiches Ergebnis, Eingabe bleibt unverändert', () => {
  const e = paar(), vor = JSON.stringify(e), a = R.simulieren(e, 100, 5), b = R.simulieren(e, 100, 5);
  return JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(e) === vor; });
check('Band: schlecht ≤ mittel ≤ gut in jedem Jahr', () => R.simulieren(paar(), 200, 3).band.every(b => b.schlecht <= b.mittel && b.mittel <= b.gut));
check('Sicher ausgeben passt zur Quote: Betrag hält das Ziel, 50 € mehr nicht', () => {
  const s = R.sichereAusgaben(paar(), 200, 7, 0.9), q = x => R.simulieren(paar({ ausgaben: x }), 200, 7).quote;
  return [s > 0 && q(s) >= 0.9 && q(s + 50) < 0.9, s + ' €: ' + q(s) + ' / ' + q(s + 50)]; });

// ── Einbau in die App ──
const storeSrc = fs.readFileSync(path.join(dir, 'store-allein.js'), 'utf8');
function lade(src) {
  const mem = { finanzplaner_v3: JSON.stringify((d => { d = d.store || d; if (d.settings && d.settings.azureSync) d.settings.azureSync.enabled = false; return d; })(JSON.parse(fs.readFileSync(dataPath, 'utf8')))) };
  const ctx = { window: { dispatchEvent() {}, addEventListener() {} }, console: { log() {}, warn() {}, error() {} }, CustomEvent: function () {},
    localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } };
  vm.createContext(ctx); vm.runInContext(src, ctx); ctx.window.FP.Store.load(); return ctx.window.FP;
}
check('Fehlt ruhestand.js (altes index.html nach einem Update), lädt die App trotzdem alle Daten', () => {
  const n = lade(storeSrc).Store.get().transactions.length; return [n > 0 && n === lade(rhSrc + '\n' + storeSrc).Store.get().transactions.length, n]; });
check('Steuertarif und Beitragssätze stehen nur in ruhestand.js', () => !/12348\)|914\.51|kvFreibetragBav:|5512/.test(storeSrc) && /914\.51/.test(rhSrc));
check('ruhestand.js: kein DOM, kein Store, kein Speicher', () => !/\bdocument\.|\bwindow\.|localStorage|FP\.Store/.test(rhSrc));
check('Datenschutz: keine Namen und keine privaten Beträge aus den Daten im Code', () => {
  const st = lade(rhSrc + '\n' + storeSrc).Store.get(), code = rhSrc + fs.readFileSync(__filename, 'utf8'), treffer = [];
  st.persons.forEach((p, i) => { if (p.name && p.name.length > 2 && !/^person/i.test(p.name) && new RegExp('\\b' + p.name.split(' ')[0].replace(/\W/g, '') + '\\b', 'i').test(code)) treffer.push('Name ' + (i + 1)); });
  Object.values(st.retirement.profiles).forEach(p => [p.gesetzlicheRente && p.gesetzlicheRente.currentEntgeltpunkte, p.direktzusage && p.direktzusage.monthlyAmountAtStart, p.ruerupRente && p.ruerupRente.monthlyAmountAtStart]
    .concat((p.weitereRentenversicherungen || []).map(w => w.monthlyAmountAtStart)).forEach((x, i) => { if (x > 0 && String(x).length > 3 && code.includes(String(x))) treffer.push('Betrag ' + (i + 1)); }));
  return [treffer.length === 0, treffer.join(', ')]; });

const bad = results.filter(r => r.startsWith('FAIL')).length;
results.forEach(r => console.log(r));
console.log('SUMMARY ' + (results.length - bad) + '/' + results.length);
process.exit(bad ? 1 : 0);

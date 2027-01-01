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
  const z = jahr(R.verlauf(allein({ anteilIch: 0 })), 2030), kv = 1376.67 * (0.14 + 0.03 + 0.045);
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
function lade(src, aendern) {
  const mem = { finanzplaner_v3: JSON.stringify((d => { d = d.store || d; if (aendern) aendern(d); if (d.settings && d.settings.azureSync) d.settings.azureSync.enabled = false; return d; })(JSON.parse(fs.readFileSync(dataPath, 'utf8')))) };
  const ctx = { window: { dispatchEvent() {}, addEventListener() {} }, console: { log() {}, warn() {}, error() {} }, CustomEvent: function () {},
    localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } };
  vm.createContext(ctx); vm.runInContext(src, ctx); ctx.window.FP.Store.load(); return ctx.window.FP;
}
// Jährlich mit den Werten in ruhestand.js anheben. Alles hängt an der Bezugsgröße, dem Mindestlohn und dem Durchschnittsentgelt.
check('Gesetzliche Werte 2027 passen zueinander', () => {
  const S = R.SV_SAETZE, bezug = 4130, mini = Math.ceil(14.60 * 130 / 3);
  return [near(S.kvMindestBmg, bezug / 3, 0.005) && S.kvFreibetragBav === bezug / 20 && S.famGrenze === bezug / 7 && S.minijobGrenze === mini && near(S.rvMindestbeitrag, mini * 0.186, 0.005)
    && near(S.rvMindestPunkteJahr, 12 * mini / S.durchschnittsentgelt, 0.0005) && S.kvBbgMonat * 12 === 76500 && S.bbgRvJahr === 106200 && near(R.pvSatzNachKindern(0), 0.045, 1e-9), mini]; });
check('Alte Kopien gesetzlicher Werte in den Nutzerdaten ändern nichts', () => {
  const ep = (gehalt, a) => lade(rhSrc + '\n' + storeSrc, d => { d.retirement.profiles.person_1.epPerYearMode = 'auto'; d.salary = { person_1: { '01.2027': { grossSalary: gehalt } } }; Object.assign(d.retirement.assumptions, a); }).Calculator.epProJahr('person_1');
  const alt = { durchschnittsentgelt: 51944, bbgRvJahr: 101400 };
  return [ep(53452 / 12, alt) === 1 && ep(20000, alt) === 1.99 && ep(20000, {}) === 1.99, ep(20000, alt)]; });
check('Mitversicherter Partner ab 2028: Zuschlag 2,5 % + 0,52 % Pflege', () => R.SV_SAETZE.famZuschlag === 0.025 && R.SV_SAETZE.famZuschlagPv === 0.0052 && R.SV_SAETZE.famZuschlagAb === 2028);
check('Fehlt ruhestand.js (altes index.html nach einem Update), lädt die App trotzdem alle Daten', () => {
  const n = lade(storeSrc).Store.get().transactions.length; return [n > 0 && n === lade(rhSrc + '\n' + storeSrc).Store.get().transactions.length, n]; });
check('Steuertarif und Beitragssätze stehen nur in ruhestand.js', () => !/12348\)|914\.51|kvFreibetragBav:|5512/.test(storeSrc) && /914\.51/.test(rhSrc));
check('ruhestand.js: kein DOM, kein Store, kein Speicher', () => !/\bdocument\.|\bwindow\.|localStorage|FP\.Store/.test(rhSrc));
check('Auftrag: Vermögen beim Aufhören von Hand (sechs Monate zu je 1.000 € gespart), Monate ohne Geld aufsteigend', () => {
  const a = R.auftrag({ art: 'quote', e: allein() }), knapp = R.auftrag({ art: 'quote', e: allein({ vermoegen: { tagesgeld: 50000, depot: 0, einstand: 0 } }) });
  return [near(R.verlauf(allein()).beiStop, 1006000, 0.01) && near(a.beiStop, 1006000, 1000) && a.stop === M(2030, 7) && knapp.quote === 0 && knapp.leer.length === 1000 && knapp.leer.every((m, i, l) => !i || m >= l[i - 1]) && R.auftrag({ art: 'sicher', e: allein() }) === R.sichereAusgaben(allein(), 1000, 7, 0.9), a.beiStop]; });
// Übersetzung Store → Eingabe mit erfundenen Angaben
const alles = rhSrc + '\n' + storeSrc;
const erfunden = st => {
  delete st.retirement.plan; st.settings.partnerEnabled = true; st.settings.kinder = { anzahl: 1, ausbildungKosten: 500, ausbildungDauer: 3 }; st.espp = Object.assign({}, st.espp, { zyklen: [] });
  st.settings.steuerlicheVeranlagung = 'gemeinsam';
  st.persons[0].birthDate = '01.05.1975'; st.persons[1].birthDate = '20.08.1980';
  const a = (id, type, ownerId, value, costBasis) => ({ id, name: id, type, ownerId, status: 'aktiv', currency: 'EUR', costBasis, snapshots: [{ date: '01.2026', value }] });
  st.assets = [a('e1', 'etf', 'person_1', 100000, 60000), a('t1', 'tagesgeld', 'joint', 50000), a('e2', 'etf', 'person_2', 20000), a('haus', 'immobilie', 'person_1', 1), a('aus', 'etf', 'joint', 9999, 1)];
  const p = st.retirement.profiles, leer = { ausgabenOverride: null, weitereRentenversicherungen: [], kinderKostenOverride: null, kinderDauerOverride: null };
  Object.assign(p.person_1, leer, { monthlyExpenseInRetirement: 2500, direktzusage: { monthlyAmountAtStart: 700, startAge: 65, dynamicPct: 1 }, ruerupRente: { monthlyAmountAtStart: 90, startAge: 58, linkedAge: true } });
  Object.assign(p.person_2, leer, { monthlyExpenseInRetirement: 300, direktzusage: {}, ruerupRente: {} });
};
const PLAN = { p1Stop: 60, p1Rente: 65, p2Stop: 60, p2Rente: 63, sparenJahr: 12000, sparenTagesgeld: 25, umschichtung: 30000, p2Netto: 1500, kind1Geb: '04.2016', 'depotAus:aus': true };
check('Übersetzung: Vermögen, Umschichtung, Kaufpreis, Ausgaben, Kinder', () => {
  const FP = lade(alles, erfunden); FP.Store.Retirement.updatePlan(PLAN); const r = FP.Calculator.ruhestandInput(), e = r.eingabe, v = e.vermoegen;
  return [v.tagesgeld === 20000 && v.depot === 150000 && v.einstand === 90000 && e.ausgaben === 2800 && e.kinder[0] === M(2016, 4) && e.studium.kosten === 500 && e.studium.jahre === 3 && e.sparen.anteilTagesgeld === 0.25 && near(e.anteilIch, 125000 / 170000, 1e-9) && e.splitting
    && r.hinweise.some(h => h.includes('e2')) && !r.hinweise.some(h => h.includes('e1')), JSON.stringify(v)]; });
check('Übersetzung: Alter und Verträge unabhängig vom alten Regler, am Ersten geboren zählt der Vormonat', () => {
  const FP = lade(alles, st => { erfunden(st); st.retirement.profiles.person_1.targetRetirementAge = 58; }); FP.Store.Retirement.updatePlan(PLAN); const p = FP.Calculator.ruhestandInput().eingabe.personen[0];
  return p.geburt === M(1975, 4) && p.arbeitsende === 60 && p.rente.beginn === 65 && p.vertraege.map(x => x.ab).join() === [M(2040, 5), M(2040, 5)].join() && p.vertraege[0].dynamik === 0.01; });
check('Übersetzung: 45 Jahre (auch mit freiwilligen Beiträgen) = kein Abschlag ab 65, unter 35 Jahren Rente erst mit 67', () => {
  const FP = lade(alles, erfunden), R1 = FP.Store.Retirement; R1.updatePlan(Object.assign({}, PLAN, { p1Versichert: '07.1990', p2Versichert: '01.2010' })); const a = FP.Calculator.ruhestandInput();
  R1.updatePlan({ p1Versichert: '05.1990', p1Stop: 65 }); const b = FP.Calculator.ruhestandInput().eingabe.personen[0].rente.abschlagsfrei;
  R1.updatePlan({ p1Versichert: '06.1995' }); const c = FP.Calculator.ruhestandInput().eingabe.personen[0].rente.abschlagsfrei;
  R1.updatePlan({ p1Versichert: null, p1Stop: 60 }); const d = FP.Calculator.ruhestandInput(), d0 = d.eingabe.personen[0].rente; R1.updatePlan({ p1Rente: 64 }); const f = FP.Calculator.ruhestandInput().eingabe.personen[0].rente;
  return a.eingabe.personen[0].rente.abschlagsfrei && a.eingabe.personen[0].rente.freiwillig && d0.freiwillig && d0.abschlagsfrei && d.hinweise.some(h => /angenommen, nicht geprüft/.test(h)) && !f.freiwillig && !f.abschlagsfrei && b === true && c === false && a.hinweise.some(h => /35 Versicherungsjahre.*67/.test(h)); });
check('Ohne Pflichtangaben keine Eingabe, fehlende werden genannt; Partner aus = nur eine Person', () => {
  const FP = lade(alles, erfunden), n = FP.Calculator.ruhestandInput(); const solo = lade(alles, st => { erfunden(st); st.settings.partnerEnabled = false; });
  solo.Store.Retirement.updatePlan({ p1Stop: 60, p1Rente: 65, sparenJahr: 0 }); const s = solo.Calculator.ruhestandInput();
  return [n.eingabe === null && n.fehlt.length === 6 && s.eingabe.personen.length === 1 && s.eingabe.splitting === false && s.eingabe.ausgaben === 2500 && R.verlauf(s.eingabe).zeilen.length > 30, n.fehlt.length]; });
check('Plan: ungültige Werte abgelehnt, gleicher Posten ist keine Änderung, gelesener Posten ist eine Kopie', () => {
  const S = lade(alles, erfunden).Store.Retirement; let ab = 0;
  [{ p1Rente: 62 }, { p1Stop: 58.3 }, { sparenJahr: -1 }, { krise: '5' }, { sparenTagesgeld: 101 }, { auto: { betrag: 1, alle: 2 } }, { auto: { betrag: 1, alle: 5, ab: 2040, bis: 2030 } }, { erbe: { jahr: 2040, betrag: 5 } }, { job: [] }].forEach(x => { try { S.updatePlan(x); } catch (e) { ab++; } });
  const er = { betrag: 5, jahr: 2040 }; const x = S.updatePlan({ erbe: er }), y = S.updatePlan({ erbe: { betrag: 5, jahr: 2040 } }); S.value('erbe').betrag = 9;
  return [ab === 9 && x === true && y === false && S.value('erbe').betrag === 5, ab]; });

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

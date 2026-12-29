// Rente-Tab, Schritt 0 (29.12.2026): Steuertarif 2026, Vertragsbeträge in heutiger Kaufkraft, abgewählte Anlagen,
// Geburtsmonat der Kinder, Ruhestandsplan mit Zeit je Feld. Aufruf wie vorlagen.test.js.
// Keine privaten Zahlen hier: alle Sollwerte sind erfunden oder werden aus den geladenen Daten berechnet.
'use strict';
const fs = require('fs'), vm = require('vm');
const [storePath, dataPath] = process.argv.slice(2);
const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const src = fs.readFileSync(storePath, 'utf8');
function fresh(mutate) {
  const mem = {};
  const localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  const ctx = { window: { dispatchEvent() {}, addEventListener() {} }, localStorage, console: { log() {}, warn() {}, error() {} }, CustomEvent: function () {} };
  vm.createContext(ctx);
  const st = JSON.parse(JSON.stringify(raw.store || raw));
  if (st.settings && st.settings.azureSync) st.settings.azureSync.enabled = false;
  delete st.retirement.plan;   // Ausgangslage immer ohne Plan, egal was der Nutzer schon eingetragen hat
  if (mutate) mutate(st);
  mem['finanzplaner_v3'] = JSON.stringify(st);
  vm.runInContext(src + ';this.__est=rpCalcIncomeTax;', ctx);
  ctx.window.FP.Store.load();
  return { FP: ctx.window.FP, est: ctx.__est, saved: () => JSON.parse(mem['finanzplaner_v3']) };
}
const results = [];
function check(name, fn) {
  let ok = false, info = '';
  try { const r = fn(); ok = r === true || (Array.isArray(r) && r[0] === true); if (Array.isArray(r)) info = r[1]; } catch (e) { info = e.message; }
  results.push((ok ? 'OK   ' : 'FAIL ') + name + (info !== '' ? '  [' + info + ']' : ''));
}
const near = (a, b, t) => Math.abs(a - b) <= t;

// ── Tarif § 32a EStG 2026: Zonengrenzen und Stetigkeit ──
check('Steuer 2026: Grundfreibetrag 12.348 frei, darüber steuerpflichtig', () => { const { est } = fresh(); return [est(12348, false) === 0 && est(12448, false) > 0, est(12348, false)]; });
check('Steuer 2026: Werte an den Zonengrenzen', () => {
  const { est } = fresh(), soll = [[17799, 1034.87], [69878, 18213.13], [277825, 105550.87], [300000, 115529.62]];
  return [soll.every(([z, s]) => near(est(z, false), s, 1)), soll.map(([z]) => est(z, false).toFixed(2)).join(' / ')];
});
check('Steuer 2026: Splitting = 2 × halbes Einkommen', () => { const { est } = fresh(); return near(est(60000, true), 2 * est(30000, false), 0.01) && est(24696, true) === 0; });
check('Ertragsanteil nach § 22 EStG (54 = 27 %, 63 = 20 %, 67 = 17 %, 75 = 11 %)', () => {
  const { FP } = fresh(); return [[54, 27], [60, 22], [63, 20], [66, 18], [67, 17], [75, 11]].every(([a, s]) => FP.ertragsanteil(a) === s); });

// ── Vertragsbeträge: nominal bei Beginn → heutige Kaufkraft ──
const nurVertrag = st => {
  st.persons[0].birthDate = '15.06.1980';
  const p = st.retirement.profiles.person_1;
  p.targetRetirementAge = 65;
  p.direktzusage = { monthlyAmountAtStart: 1000, startAge: 65 };
  p.ruerupRente = { monthlyAmountAtStart: 500, startAge: 65 };
  p.weitereRentenversicherungen = [{ name: 'x', modus: 'monatlich', type: 'privat', startAge: 60, monthlyAmountAtStart: 200 }];
};
check('Betriebsrente, Rürup, private Rente: Inflation bis Rentenbeginn herausgerechnet', () => {
  const r = fresh(nurVertrag).FP.Calculator.calcRente('person_1'), f = r.inflationFactorAtRetire;
  return [f > 1.1 && near(r.direktzusageBrutto * f, 1000, 0.1) && near(r.ruerupBrutto * f, 500, 0.1) && near(r.weitereBrutto * f, 200, 0.1),
          [r.direktzusageBrutto, r.ruerupBrutto, r.weitereBrutto].join(' / ')];
});
check('Rente, die erst nach Rentenbeginn startet: Inflation bis zu ihrem eigenen Beginn', () => {
  const a = fresh(nurVertrag).FP.Calculator.calcRente('person_1');
  const b = fresh(st => { nurVertrag(st); st.retirement.profiles.person_1.direktzusage.startAge = 70; }).FP.Calculator.calcRente('person_1');
  return near(b.direktzusageBrutto, a.direktzusageBrutto / Math.pow(1 + a.inflationRate / 100, 5), 0.05);
});
check('Gesetzliche Rente bleibt unverändert (Rentenwert ist schon heutiges Geld)', () => {
  const r = fresh(st => { nurVertrag(st); Object.assign(st.retirement.profiles.person_1, { epPerYearMode: 'manuell', regularRetirementAge: 65 });
    Object.assign(st.retirement.profiles.person_1.gesetzlicheRente, { currentEntgeltpunkte: 40, estimatedNewPointsPerYear: 0.0001, rentenwertWest: 40, zugangsfaktorOverride: null }); }).FP.Calculator.calcRente('person_1');
  return [near(r.gesetzlicheMonatsrenteBrutto, 1600, 1), r.gesetzlicheMonatsrenteBrutto];
});

// ── Anlagen abwählen ──
check('Abgewählte Anlage zählt nicht für die Rente, Vermögen bleibt gleich, wieder anwählbar', () => {
  const { FP } = fresh(), C = FP.Calculator;
  const it = C.vorsorgeItems('person_1')[0], vor = C.calcRente('person_1').depotStart, ges = C.getAssetSummary().total;
  FP.Store.Retirement.updatePlan({ ['depotAus:' + it.id]: true });
  const aus = C.calcRente('person_1').depotStart, inListe = C.vorsorgeItems('person_1', { alle: true }).some(i => i.id === it.id);
  FP.Store.Retirement.updatePlan({ ['depotAus:' + it.id]: null });
  return near(vor - aus, it.value, 0.02) && it.value > 0 && C.getAssetSummary().total === ges && inListe && near(C.calcRente('person_1').depotStart, vor, 0.01);
});
check('Abgewählte Anlage: auch ihre Sparrate zählt nicht', () => {
  const { FP } = fresh(st => { st.savingsPlans = []; st.assets.forEach(a => { a.monthlyPlan = null; }); const a = st.assets.find(x => x.status === 'aktiv' && x.type === 'etf'); a.ownerId = 'person_1'; a.monthlyPlan = 100; });
  const a = FP.Store.get().assets.find(x => x.monthlyPlan === 100), vor = FP.Calculator.vorsorgeSparrate('person_1');
  FP.Store.Retirement.updatePlan({ ['depotAus:' + a.id]: true });
  return vor === 100 && FP.Calculator.vorsorgeSparrate('person_1') === 0;
});

// ── Kinder ──
check('Geburtsmonat → Alter wächst mit; ohne Geburtsmonat gilt das alte Feld', () => {
  const { FP } = fresh(st => { st.settings.kinder = { anzahl: 2, kind1Alter: 3, kind2Alter: 5 }; });
  const n = new Date(), geb = String(n.getMonth() + 1).padStart(2, '0') + '.' + (n.getFullYear() - 8);
  FP.Store.Retirement.updatePlan({ kind1Geb: geb });
  const k = FP.Calculator.kinder();
  return [k.length === 2 && k[0].alter === 8 && k[0].geb === geb && k[1].alter === 5 && k[1].geb === null, JSON.stringify(k)];
});
check('Ausbildungsband liegt 18 Jahre nach der Geburt', () => {
  const { FP } = fresh(st => { nurVertrag(st); st.settings.kinder = { anzahl: 1 }; });
  const n = new Date(); FP.Store.Retirement.updatePlan({ kind1Geb: String(n.getMonth() + 1).padStart(2, '0') + '.' + (n.getFullYear() - 8) });
  const r = FP.Calculator.calcRente('person_1'); return r.ausbildungPhasen.length === 1 && r.ausbildungPhasen[0].start === r.currentAge + 10;
});

// ── Plan: Speichern und Zusammenführen ──
check('Ohne Plan entsteht keiner, Datenversion bleibt 6', () => { const x = fresh(); x.FP.Store.save(); const s = x.saved(); return s.meta.version === 6 && !('plan' in s.retirement); });
check('Ungültige Werte werden abgelehnt, gleicher Wert bekommt keine neue Zeit', () => {
  const { FP } = fresh(); let n = 0;
  ['0020', '13.2020', '01.2999', '<b>'].forEach(v => { try { FP.Store.Retirement.updatePlan({ kind1Geb: v }); } catch (e) { n++; } });
  try { FP.Store.Retirement.updatePlan({ fremd: 1 }); } catch (e) { n++; }
  return n === 5 && FP.Store.Retirement.updatePlan({ kind1Geb: '01.2020' }) === true && FP.Store.Retirement.updatePlan({ kind1Geb: '01.2020' }) === false;
});
check('Ungültiger Inhalt in den Daten wird nie ausgeliefert', () => {
  const { FP } = fresh(st => { st.retirement.plan = { werte: { kind1Geb: '<img src=x>', 'depotAus:a': 'ja' }, at: {} }; });
  return FP.Store.Retirement.value('kind1Geb') === null && FP.Store.Retirement.value('depotAus:a') === null;
});
check('Änderung ist jünger als der gesehene Stand, auch wenn die Uhr nachgeht', () => {
  const z = '2090-01-01T00:00:00.000Z', x = fresh(st => { st.retirement.plan = { werte: { kind1Geb: '01.2020' }, at: { kind1Geb: z } }; });
  x.FP.Store.Retirement.updatePlan({ kind1Geb: '02.2020' }); return Date.parse(x.saved().retirement.plan.at.kind1Geb) > Date.parse(z);
});
const P = (w, t) => ({ werte: w, at: t });
const A = P({ kind1Geb: '01.2020', 'depotAus:a': true }, { kind1Geb: '2027-01-02T00:00:00Z', 'depotAus:a': '2027-01-01T00:00:00Z' });
const B = P({ kind1Geb: '05.2019', 'depotAus:a': null, 'depotAus:b': true }, { kind1Geb: '2027-01-01T00:00:00Z', 'depotAus:a': '2027-01-03T00:00:00Z', 'depotAus:b': '2027-01-01T00:00:00Z' });
const norm = p => JSON.stringify(Object.keys(p.at).sort().map(k => [k, p.werte[k], p.at[k]]));
check('Zusammenführen: jüngere Änderung je Feld, Entfernen bleibt entfernt, nichts fehlt', () => {
  const m = fresh().FP.mergePlan(A, B); return [m.werte.kind1Geb === '01.2020' && m.werte['depotAus:a'] === null && m.werte['depotAus:b'] === true, norm(m)]; });
check('Zusammenführen: Reihenfolge egal, doppelt = einmal, Gleichstand eindeutig', () => {
  const { FP } = fresh(), m = FP.mergePlan, t = '2027-01-01T00:00:00Z', c = P({ kind1Geb: '01.2020' }, { kind1Geb: t }), d = P({ kind1Geb: '02.2020' }, { kind1Geb: t });
  return norm(m(A, B)) === norm(m(B, A)) && norm(m(m(A, B), B)) === norm(m(A, B)) && norm(m(c, d)) === norm(m(d, c)) && norm(m(A, undefined)) === norm(A);
});

const bad = results.filter(r => r.startsWith('FAIL'));
console.log(results.join('\n'));
console.log('SUMMARY ' + (results.length - bad.length) + ' ok / ' + bad.length + ' fail');
process.exit(bad.length ? 1 : 0);

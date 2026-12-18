// „Kündbar bis“ + „Nächste Fristen“ (18.12.2026). Aufruf: node fristen.test.js <store.js> <daten.fpbackup>
// Verträge hier sind erfunden; die echten Daten dienen nur der Frage, ob alte Daten unverändert bleiben.
// Der Sync-Merge kommt aus der app.js neben store.js (gleicher Ordner).
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const [storePath, dataPath] = process.argv.slice(2);
const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const src = fs.readFileSync(storePath, 'utf8');
const app = fs.readFileSync(path.join(path.dirname(storePath), 'app.js'), 'utf8');

function boot(state) {
  const mem = {};
  const localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  const window = { dispatchEvent() {}, addEventListener() {} };
  const ctx = { window, localStorage, console: { log() {}, warn() {}, error() {} }, CustomEvent: function () {} };
  vm.createContext(ctx);
  if (state) mem['finanzplaner_v3'] = JSON.stringify(state);
  vm.runInContext(src, ctx);
  ctx.window.FP.Store.load();
  return ctx.window.FP;
}
const clone = x => JSON.parse(JSON.stringify(x));
const results = [];
function check(name, cond, info) { results.push((cond ? 'OK   ' : 'FAIL ') + name + (info !== undefined ? '  [' + info + ']' : '')); }
function part(name, fn) { try { fn(); } catch (e) { check(name, false, e.message); } }
const throws = fn => { try { fn(); return false; } catch (e) { return true; } };
const R = FP => FP.Store.Recurring;
const named = (FP, n) => R(FP).getAll().filter(r => r.name === n);
const txOf = FP => JSON.stringify(FP.Store.Transactions.getAll());
const a = app.indexOf('  function _mergeBackups('), b = app.indexOf('  function _showConflict(');
const merge = (FP, local, remote) => new Function('FP', app.slice(a, b) + ';return _mergeBackups')(FP)({ store: clone(local) }, { store: clone(remote) }).store;

part('Alte Daten', () => {
  const st = clone(raw.store || raw);
  if (st.settings && st.settings.azureSync) st.settings.azureSync.enabled = false;
  (st.recurring || []).forEach(r => { delete r.cancelBy; delete r.cancelByAt; });
  st.meta.version = 6;
  const before = clone(st.recurring), n = st.transactions.length, FP = boot(st);
  check('Alte Daten: Vorlagen und Buchungen nach dem Laden unverändert', JSON.stringify(R(FP).getAll()) === JSON.stringify(before) && FP.Store.Transactions.getAll().length === n, before.length + ' Vorlagen');
  check('Alte Daten: keine Fristen', R(FP).deadlines().length === 0);
  check('Datenversion bleibt 6 (alte App kann weiter laden)', FP.Store.get().meta.version === 6);
  // Frist an einem echten Vertrag: Beträge und Buchungen bleiben, wie sie sind
  FP.Store.generateRecurringTransactions({ retroactive: true, silent: true });
  const r = R(FP).ownersInMonth(FP.currentMonthStr())[0], tx = txOf(FP);
  R(FP).update(r.id, { cancelBy: '2090-01-31' });
  check('Frist setzen ändert keine Buchung', txOf(FP) === tx && R(FP).deadlineOf(r.id) === '2090-01-31');
});

part('Eintragen', () => {
  const FP = boot(), v = R(FP).add({ name: 'A', amount: 10, validFrom: '01.2026', cancelBy: '2027-02-28' });
  check('Neu mit Frist', R(FP).deadlineOf(v.id) === '2027-02-28');
  R(FP).update(v.id, { cancelBy: '2027-03-31' });
  check('Ändern', R(FP).deadlineOf(v.id) === '2027-03-31');
  R(FP).update(v.id, { amount: 11 });
  check('Anderes Feld ändern lässt die Frist stehen', R(FP).deadlineOf(v.id) === '2027-03-31');
  const bad = ['2027-02-30', '31.03.2027', '2027-13-01', '0202-01-01', 'x'].filter(d => !throws(() => R(FP).update(v.id, { cancelBy: d })));
  check('Ungültiges Datum wird abgelehnt, Frist bleibt', !bad.length && R(FP).deadlineOf(v.id) === '2027-03-31', bad.join());
  R(FP).update(v.id, { cancelBy: null });
  check('Entfernen', R(FP).deadlineOf(v.id) === null && R(FP).deadlines().length === 0);
  const FP2 = boot(clone(FP.Store.get()));
  check('Entfernt bleibt nach Neustart entfernt', R(FP2).deadlineOf(v.id) === null);
});

part('Fassungen', () => {
  const FP = boot(), v = R(FP).add({ name: 'B', amount: 10, validFrom: '01.2026', cancelBy: '2027-02-28' });
  const n = R(FP).split(v.id, '06.2026', 12);
  check('Preisänderung: beide Fassungen zeigen die Frist', R(FP).deadlineOf(v.id) === '2027-02-28' && R(FP).deadlineOf(n.id) === '2027-02-28');
  check('Preisänderung: nur ein Eintrag in der Liste', R(FP).deadlines('2026-12-18').length === 1);
  R(FP).update(v.id, { cancelBy: '2028-02-29' });
  check('Frist an alter Fassung geändert gilt für den ganzen Vertrag', R(FP).deadlineOf(n.id) === '2028-02-29');
  R(FP).delete(v.id);
  check('Alte Fassung gelöscht: Frist bleibt', R(FP).deadlineOf(n.id) === '2028-02-29');
  R(FP).update(n.id, { name: 'B neu' });
  check('Umbenennen: Frist geht mit', R(FP).deadlineOf(n.id) === '2028-02-29');
  // Wie eine alte App ↕ macht: die neue Fassung hat die Felder nicht
  const st = clone(FP.Store.get()), last = st.recurring.find(r => r.id === n.id);
  st.recurring.push({ ...last, id: 'rec_alt', amount: 15, validFrom: '09.2026' });
  delete st.recurring[st.recurring.length - 1].cancelBy; delete st.recurring[st.recurring.length - 1].cancelByAt;
  last.validUntil = '08.2026';
  const G = boot(st);
  check('Preisänderung in alter App: Frist bleibt sichtbar', R(G).deadlineOf('rec_alt') === '2028-02-29');
  R(G).update('rec_alt', { name: 'B drei' });
  check('… auch nach Umbenennen', R(G).deadlineOf('rec_alt') === '2028-02-29');
});

part('Liste', () => {
  const FP = boot(), T = '2026-12-18';
  const add = (name, cancelBy, x) => R(FP).add(Object.assign({ name, amount: 5, validFrom: '01.2026', cancelBy }, x));
  add('Feb27', '2027-02-01'); add('Dez26', '2026-12-31'); add('Heute', T); add('Alt1', '2026-09-30'); add('Alt2', '2026-12-17');
  add('OhneFrist'); add('Beendet', '2027-01-15', { validUntil: '11.2026' }); add('EndetBald', '2027-01-20', { validUntil: '01.2027' });
  const l = R(FP).deadlines(T);
  check('Reihenfolge: früheste zuerst, vergangene unten, beendete fehlen', l.map(d => d.name).join() === 'Heute,Dez26,EndetBald,Feb27,Alt2,Alt1', l.map(d => d.name).join());
  check('Tage stimmen (auch über den Jahreswechsel)', l.map(d => d.days).join() === '0,13,33,45,-1,-79', l.map(d => d.days).join());
  check('Späteres Ende steht dabei', l[2].endsIn === '01.2027' && l[0].endsIn === null);
});

part('Merge', () => {
  const base = boot(), v = R(base).add({ name: 'C', amount: 10, validFrom: '01.2026', cancelBy: '2027-01-31' });
  const s0 = clone(base.Store.get());
  const mit = (cancelBy, at) => { const s = clone(s0); Object.assign(s.recurring.find(r => r.id === v.id), { cancelBy, cancelByAt: at }); return s; };
  const get = s => s.recurring.find(r => r.id === v.id).cancelBy;
  const alt = mit('2027-01-31', '2026-12-01T10:00:00.000Z'), neu = mit('2027-06-30', '2026-12-02T10:00:00.000Z'), weg = mit(null, '2026-12-03T10:00:00.000Z');
  const ohne = clone(s0); ohne.recurring.forEach(r => { delete r.cancelBy; delete r.cancelByAt; });
  check('Zusammenführen: jüngere Frist gewinnt in beiden Richtungen', get(merge(base, neu, alt)) === '2027-06-30' && get(merge(base, alt, neu)) === '2027-06-30');
  check('Zusammenführen: jüngeres Entfernen gewinnt in beiden Richtungen', get(merge(base, weg, neu)) === null && get(merge(base, neu, weg)) === null);
  check('Zusammenführen: Stand ohne Feld löscht keine Frist', get(merge(base, neu, ohne)) === '2027-06-30' && get(merge(base, ohne, neu)) === '2027-06-30');
  // Uhr eines anderen Geräts geht vor: eine Änderung hier muss trotzdem die jüngere sein
  const FP = boot(mit('2027-01-31', '2099-01-01T00:00:00.000Z'));
  R(FP).update(v.id, { cancelBy: '2027-09-30' });
  check('Vorgehende Uhr: spätere Änderung setzt sich durch', R(FP).deadlineOf(v.id) === '2027-09-30' && get(merge(FP, FP.Store.get(), mit('2027-01-31', '2099-01-01T00:00:00.000Z'))) === '2027-09-30');
});

console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log('SUMMARY ' + (results.length - failed) + '/' + results.length);
process.exit(failed ? 1 : 0);

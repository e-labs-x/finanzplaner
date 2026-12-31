// Sicherheit: echte Daten mit Gift-Einträgen laden, alle Ansichten durchklicken, ausgeführtes Fremd-Script zählen.
// Zweitens: „Kurse aktualisieren“ darf kein Script von fremden Servern nachladen. Wird VOR store.js eingebunden.
(function () {
  var errs = [], hits = {}, fields = [], step = 'start', foreign = [], viol = [];
  document.addEventListener('securitypolicyviolation', function (e) { viol.push(e.effectiveDirective + ' ' + e.blockedURI); });
  window.addEventListener('error', function (e) { if (e.message) errs.push(step + ': ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.__x = function (n, el) {
    var f = fields[n] || ('#' + n), w = where(el), k = step + (w ? ' @' + w : '');
    (hits[f] = hits[f] || []).indexOf(k) < 0 && hits[f].push(k);
  };
  function where(el) { var a = []; for (var e = el && el.parentNode; e && e.nodeType === 1 && a.length < 3; e = e.parentNode) { if (e.id) a.push('#' + e.id); else if (!a.length && e.className) a.push('.' + String(e.className).split(' ')[0]); } return a.join('<'); }
  function gift(label) { fields.push(label); var n = fields.length - 1; return '"\'><img src=x onerror=__x(' + n + ',this)>'; }
  function vergiften(o, key, label) { if (o && o[key] != null) o[key] = String(o[key]) + gift(label); }
  function farbe(o, label) { if (o) o.color = '#123456' + gift(label); }

  localStorage.clear();
  var st = JSON.parse(JSON.stringify(window.__REAL.store || window.__REAL));
  st.settings.azureSync.enabled = false;
  (st.persons || []).forEach(function (p, i) { vergiften(p, 'name', 'Person.name ' + i); });
  (st.categories || []).forEach(function (c) { vergiften(c, 'name', 'Kategorie.name'); farbe(c, 'Kategorie.color'); });
  (st.objects || []).forEach(function (o) { vergiften(o, 'name', 'Objekt.name'); vergiften(o, 'description', 'Objekt.description'); farbe(o, 'Objekt.color'); });
  (st.recurring || []).forEach(function (r) { vergiften(r, 'name', 'Fixkosten.name'); r.cancelBy = '2090-01-31'; r.cancelByAt = '2026-01-01T00:00:00.000Z'; });
  if (st.recurring && st.recurring[0]) st.recurring[0].cancelBy = 'x' + gift('Fixkosten.cancelBy');
  (st.transactions || []).forEach(function (t, i) {
    if (i % 7) return;
    t.rawName = (t.rawName || 'x') + gift('Buchung.rawName');
    t.note = (t.note || 'x') + gift('Buchung.note');
  });
  (st.assets || []).forEach(function (a) { vergiften(a, 'name', 'Anlage.name'); vergiften(a, 'isin', 'Anlage.isin'); vergiften(a, 'wkn', 'Anlage.wkn'); vergiften(a, 'ticker', 'Anlage.ticker'); });
  (st.freistellungsauftraege || []).forEach(function (f) { vergiften(f, 'institution', 'FSA.institution'); vergiften(f, 'note', 'FSA.note'); });
  // Weitere Einnahmen (v5): Gift in Name und Notiz, eine laufende und eine einmalige im aktuellen Jahr
  var _y = new Date().getFullYear();
  st.incomes = (st.incomes || []).concat([
    { id: 'inc_gift1', name: 'Kindergeld', amount: 255, personId: 'gemeinsam', kind: 'monatlich', validFrom: '01.' + _y, validUntil: null, note: 'n', createdAt: '' },
    { id: 'inc_gift2', name: 'Steuer', amount: 1000, personId: 'person_2', kind: 'einmalig', validFrom: '05.' + _y, validUntil: '05.' + _y, note: 'n', createdAt: '' }
  ]);
  st.incomes.forEach(function (e) { vergiften(e, 'name', 'Einnahme.name'); vergiften(e, 'note', 'Einnahme.note'); });
  (st.currencies || []).forEach(function (c) { if (c.code !== 'EUR') { vergiften(c, 'name', 'Waehrung.name'); vergiften(c, 'symbol', 'Waehrung.symbol'); } });
  if (st.espp && st.espp.settings) vergiften(st.espp.settings, 'ticker', 'ESPP.ticker');
  Object.keys((st.retirement && st.retirement.profiles) || {}).forEach(function (k) {
    (st.retirement.profiles[k].weitereRentenversicherungen || []).forEach(function (w) { vergiften(w, 'name', 'Rente.weitere.name'); });
  });
  (st.log || []).slice(-5).forEach(function (l) { vergiften(l, 'level', 'Log.level'); vergiften(l, 'msg', 'Log.msg'); });
  // Waise: Buchung, deren Kategorie gelöscht wurde (entsteht über Sync-Merge oder Papierkorb)
  var _d = new Date(), _m = ('0' + (_d.getMonth() + 1)).slice(-2) + '.' + _d.getFullYear();
  st.transactions.push({ id: 'tx_waise', date: _m, categoryId: 'cat_geloescht', objectId: null, amount: 123.45, rawName: 'Waisenbuchung', note: '', source: 'manual', recurringId: null, createdAt: _d.toISOString() });
  // Kontoauszug-Import (v6): vergiftete Import-Buchung von Person 2 (Bankname, Zweck)
  st.transactions.push({ id: 'tx_inggift', date: _m, dateISO: _d.getFullYear() + '-' + _m.slice(0, 2) + '-' + ('0' + _d.getDate()).slice(-2), categoryId: st.categories[0].id, objectId: null, amount: 9.99,
    rawName: 'Laden' + gift('Import.rawName'), note: 'z' + gift('Import.note'), source: 'import', personId: 'person_2', createdAt: _d.toISOString() });
  localStorage.setItem('finanzplaner_v3', JSON.stringify(st));
  // Erfundener ING-Export mit Gift in Kunde, Kontoname, Zeitraum, Empfänger und Zweck (Felder in Anführungszeichen)
  function qq(s) { return '"' + String(s).replace(/"/g, '""') + '"'; }
  window.__impCsv = ['Umsatzanzeige;x', '', 'IBAN;DE00 1111 2222 3333 4444 99', 'Kontoname;' + qq('Giro' + gift('Import.Kontoname')),
    'Bank;ING', 'Kunde;' + qq('K' + gift('Import.Kunde')), 'Zeitraum;' + qq('Z' + gift('Import.Zeitraum')), '',
    'Buchung;Wertstellungsdatum;Auftraggeber/Empfänger;Buchungstext;Verwendungszweck;Referenz;Saldo;Währung;Betrag;Währung',
    '03.01.2026;03.01.2026;' + qq('Geber' + gift('Import.Geldeingang')) + ';Gutschrift;' + qq('g' + gift('Import.Zweck2')) + ';;95,00;EUR;5,00;EUR',
    '02.01.2026;02.01.2026;' + qq('Shop' + gift('Import.Empfaenger')) + ';Lastschrift;' + qq('p' + gift('Import.Zweck')) + ';;90,00;EUR;-10,00;EUR'
  ].join('\n');

  // fremde Scripte beobachten (eigene Dateien und das SRI-gesicherte jsdelivr sind erlaubt)
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) {
        if (n.tagName !== 'SCRIPT' || !n.src) return;
        var u = new URL(n.src, location.href);
        if (u.protocol !== 'file:' && u.origin !== location.origin && u.host !== 'cdn.jsdelivr.net') foreign.push(u.host);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  function first(a) { return a && a.length ? a[0] : null; }
  window.addEventListener('load', function () {
    var S = FP.Store.get(), steps = [];
    function add(label, fn, until) { steps.push([label, fn, until]); }
    'home eingabe auswertung budget cashflow reports objekte fixkosten gehalt vermoegen rente einstellungen mehr'.split(' ')
      .forEach(function (t) { add('Tab ' + t, function () { nav(t); }); });
    ['verlauf', 'stichtag', 'rente', 'haushalt'].forEach(function (t) {
      add('Rente ' + t, function () { nav('rente'); rpSelectTab(t); });
    });
    add('Rente Person 2', function () { nav('rente'); rpS.person = 'person_2'; rpRenderMain(); rpS.person = 'person_1'; });
    add('Rente neue Seite', function () { NN_ON = true; nav('rente');
      FP.Store.Retirement.updatePlan({ p1Stop: 60, p1Rente: 64, p2Stop: 62, p2Rente: 67, sparenJahr: 15000, p2Netto: 1300 }); ruRender();
      [].forEach.call(document.querySelectorAll('#ru details'), function (d) { d.open = true; }); },
      function () { if (ruLauf) FP.Calculator.ruhestandRechnen(ruLauf);   // echte Zeit verbrauchen, der Worker läuft nicht in Chromes virtueller Zeit
        return document.getElementById('ru-cv1') && document.getElementById('ru-cv1')._fpChart; });
    add('Rente neue Seite Tabelle', function () { ruTabelle(); if (!document.querySelector('.ru-t td')) errs.push('Rente: Tabelle leer'); });
    add('Rente zurueck', function () { NN_ON = false; nav('rente'); rpInit(); });
    ['gruppen', 'kategorien', 'objekte'].forEach(function (v) {
      add('Uebersicht ' + v, function () { nav('auswertung'); avS.katView = v; avS.detail = null; avRender(); });
    });
    add('Kategorie-Detail', function () { avS.detail = { id: S.categories[0].id, objId: null }; avRender(); avS.detail = null; });
    S.objects.forEach(function (o) { add('Objekt-Detail', function () { nav('objekte'); obRenderDetail(o.id); }); });
    ['x', 'img', 'a', '<img src=x onerror=__x(' + (fields.push('Suchbegriff') - 1) + ')>'].forEach(function (q) {
      add('Suche ' + q.slice(0, 5), function () { srSearch(q); });
    });
    add('Suche Waise', function () { srSearch('waisenbuchung'); if (document.getElementById('sr-results').textContent.indexOf('Ohne Kategorie') < 0) errs.push('Suche zeigt Buchung ohne Kategorie nicht'); });
    add('Reports alle', function () { nav('reports'); rp2SelectAll(); if (!rp2Filter().some(function (t) { return t.id === 'tx_waise'; })) errs.push('Reports: Alle waehlen blendet Buchung ohne Kategorie aus'); });
    add('Buchungsliste alle', function () {
      nav('liste'); blS.kind = 'all'; blS.y = blS.y || 2026; blS.m = blS.m || 1; blRender();
      [].slice.call(document.querySelectorAll('#bl-list .bl-month')).forEach(function (b) { blS.open[b.getAttribute('onclick').match(/'(.+?)'/)[1]] = true; }); blRender();
      if (!blFilter().some(function (t) { return t.id === 'tx_waise'; })) errs.push('Buchungsliste: Buchung ohne Kategorie fehlt');
    });
    ['zeit', 'kat', 'obj', 'person'].forEach(function (k) { add('Listenfilter ' + k, function () { blOpen(k); closeM('m-bl'); }); });
    add('Listenfilter gewaehlt', function () { S.categories.forEach(function (c) { blS.cats = [c.id]; blRender(); }); blS.cats = []; S.objects.forEach(function (o) { blObj(o.id); }); blReset(); });
    add('Objekt-Karten', function () { nav('objekte'); obRenderCards(); S.objects.forEach(function (o) { o.status = o.status === 'archiviert' ? 'aktiv' : 'archiviert'; }); obRenderCards(); S.objects.forEach(function (o) { o.status = o.status === 'archiviert' ? 'aktiv' : 'archiviert'; }); });
    add('Naechste Fristen alle', function () { nav('fixkosten'); fkToggleDeadlines(); if (!document.querySelector('#fk-deadlines .fk-dl-row')) errs.push('Naechste Fristen: keine Zeile'); });
    add('Frist Formular', function () { fkOpenEdit(S.recurring[0].id); closeM('m-fk'); });
    add('Vorlage loeschen fragt', function () {
      nav('fixkosten'); var id = S.recurring[0].id; fkDelete(id);
      var asked = document.getElementById('m-confirm').classList.contains('open'), still = S.recurring.some(function (r) { return r.id === id; });
      closeM('m-confirm');
      if (!asked || !still) errs.push('Vorlage loeschen ohne Rueckfrage');
    });
    add('FSA loeschen fragt', function () {
      nav('vermoegen'); var f = (S.freistellungsauftraege || [])[0]; if (!f) return;
      vmDelFsa({ stopPropagation: function () {} }, f.id);
      var asked = document.getElementById('m-confirm').classList.contains('open');
      closeM('m-confirm');
      if (!asked || !S.freistellungsauftraege.some(function (x) { return x.id === f.id; })) errs.push('Freistellungsauftrag loeschen ohne Rueckfrage');
    });
    add('Einnahme bearbeiten', function () { nav('gehalt'); ghIncOpen('inc_gift1'); });
    add('Einnahme Betrag ab', function () { ghIncOpenSplit(); closeM('m-inc-split'); });
    add('Einnahme neu', function () { ghIncOpen(null); closeM('m-inc'); });
    add('Einnahme loeschen fragt', function () {
      ghIncOpen('inc_gift2'); ghIncDelete();
      var asked = document.getElementById('m-confirm').classList.contains('open');
      closeM('m-confirm'); closeM('m-inc');
      if (!asked || !FP.Store.Incomes.getById('inc_gift2')) errs.push('Einnahme loeschen ohne Rueckfrage');
    });
    add('Letzte Eintraege zeigen Import mit Schild', function () {
      nav('eingabe'); renderEntries();
      var row = document.querySelector('#e-list [onclick*="tx_inggift"]');
      if (!row) errs.push('Letzte Eintraege: Import-Buchung fehlt');
      else if (!row.querySelector('.tx-person')) errs.push('Letzte Eintraege: Import-Buchung ohne Personen-Schild');
    });
    add('Import Pruefliste', function () { nav('eingabe'); impFile({ files: [new File([window.__impCsv], 'x.csv')] }); });
    // Datei wird echt asynchron gelesen (arrayBuffer) → nicht feste 120 ms, sondern warten bis die Prüfliste offen ist
    // (max. 5 s). Vorher rot je nach Rechnerlast, z. B. im pre-push-Hook direkt nach einem Prüflauf (22.11.2026).
    add('Import Datei lesen (wartet)', function () {}, function () { return !!window._imp; });
    add('Import einzeln', function () {
      if (!_imp) { errs.push('Import: Pruefliste oeffnet nicht'); return; }
      impToggle(_imp.groups.findIndex(function (g) { return !g.other; }));
      _imp.otherOpen = true; impRender();
    });
    add('Import neue Kategorie', function () { var g = _imp && _imp.groups.find(function (x) { return !x.other; }); if (g) impSetCat(g.idx, '__new'); });
    add('Import uebernehmen', function () {
      if (!_imp) return;
      _imp.items.forEach(function (i) { i.take = true; i.categoryId = S.categories[0].id; });
      impCommit();
    });
    add('Import Verlauf + rueckgaengig fragt', function () {
      nav('eingabe'); var b = FP.Store.Imports.batches()[0];
      if (!b) { errs.push('Import: kein Lauf im Verlauf'); return; }
      impUndo(b.id);
      var asked = document.getElementById('m-confirm').classList.contains('open');
      closeM('m-confirm');
      if (!asked || !FP.Store.Imports.batches().length) errs.push('Import rueckgaengig ohne Rueckfrage');
    });
    add('Import schliessen', function () { impClose(); });
    add('Uebersicht Import-Buchung', function () { nav('auswertung'); avS.detail = { id: S.categories[0].id, objId: null }; avRender(); avS.detail = null; });
    add('Import-Buchung bearbeiten', function () { editTx('tx_inggift'); closeM('m-tx-edit'); });
    if (window.ST_MENU) ST_MENU.forEach(function (g) { g.items.forEach(function (it) { add('Einstellungen ' + it.k, function () { nav('einstellungen'); stOpen(it.k); }); }); });
    add('Log', function () { stOpenLog(); });
    add('Kategorie bearbeiten', function () { stEditCat(S.categories[0].id); });
    add('Objekt bearbeiten', function () { stEditObj(S.objects[0].id); });
    S.currencies.forEach(function (c) { if (c.code !== 'EUR') add('Kurs ' + c.code, function () { stOpenRate(c.code); }); });
    add('Kategorie-Modal', function () { openKatModal(); });
    add('Buchung bearbeiten', function () { editTx(S.transactions[S.transactions.length - 1].id); });
    add('Fixkosten neu', function () { nav('fixkosten'); fkOpenNew(); });
    add('Fixkosten bearbeiten', function () { fkOpenEdit(S.recurring[0].id); });
    add('Fixkosten Betrag ab', function () { fkOpenSplit(S.recurring[0].id); });
    add('FSA', function () { nav('vermoegen'); vmOpenFsa(); });
    add('Anlage neu', function () { vmOpenNewAsset(); });
    S.assets.forEach(function (a) { add('Anlage bearbeiten', function () { vmEditAsset(a.id); }); });
    add('ESPP neu', function () { esppOpenNew(); });
    if (first(S.espp && S.espp.zyklen)) add('ESPP Zyklus', function () { esppEditZyklus(S.espp.zyklen[0].id); });
    add('Budget neu', function () { nav('budget'); bgtOpenAdd(); });
    add('Budget bearbeiten', function () { bgtStartEdit(S.categories[0].id); });
    // CSP: Abruf an fremden Server muss blockiert werden; Excel-Bibliothek lädt mit Prüfsumme
    add('CSP fremder Server', function () {
      window.__cspProbe = 'offen';
      fetch('https://ausleitung.example/x?d=1').then(function () { window.__cspProbe = 'durchgelassen'; }, function () {});
    });
    add('Excel-Bibliothek', function () {
      window.__xlsx = 'laedt';
      _loadXLSX(function () { window.__xlsx = (window.XLSX && XLSX.version) || 'ohne XLSX'; }, function () { window.__xlsx = 'Ladefehler'; });
    });
    // Kurse: fetch beantwortet sofort mit Schein-Kursen, damit kein echter Abruf läuft
    add('Kurse aktualisieren', function () {
      var r = { USD: 1.1, GBP: 0.9, CHF: 0.95, JPY: 160, SEK: 11, NOK: 11, DKK: 7.4 };
      window.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ rates: r, eur: r }); } }); };
      nav('einstellungen'); stUpdateRates();
    });

    var i = 0;
    (function next() {
      if (i < steps.length) {
        step = steps[i][0];
        try { steps[i][1](); } catch (e) { errs.push(step + ': ' + e.message); }
        var until = steps[i][2], t0 = Date.now();
        i++;
        (function wait() {
          var ok = false;
          try { ok = !until || until(); } catch (e) { ok = true; }
          if (!ok && Date.now() - t0 < 5000) return setTimeout(wait, 100);
          setTimeout(next, 120);
        })();
        return;
      }
      setTimeout(function () {
        var csp = viol.filter(function (v) { return v.indexOf('ausleitung.example') >= 0; }).length > 0 && window.__cspProbe !== 'durchgelassen';
        var other = viol.filter(function (v) { return v.indexOf('ausleitung.example') < 0; });
        var xok = window.__xlsx === '0.20.3';
        var hitList = Object.keys(hits).map(function (f) { return f + ' [' + hits[f].slice(0, 12).join(', ') + ']'; });
        var pre = document.createElement('pre'); pre.id = 'out';
        pre.textContent = JSON.stringify({
          pass: hitList.length === 0 && foreign.length === 0 && errs.length === 0 && csp && !other.length && xok,
          info: steps.length + ' Ansichten, ' + fields.length + ' Gift-Eintraege, ' + hitList.length + ' Felder ausgefuehrt, fremde Scripte: ' + foreign.length + ', CSP sperrt: ' + (csp ? 'ja' : 'NEIN') + ', XLSX: ' + window.__xlsx,
          errors: hitList.map(function (h) { return 'XSS ' + h; }).concat(foreign.map(function (h) { return 'Fremdes Script ' + h; })).concat(other.map(function (v) { return 'CSP blockiert Erlaubtes: ' + v; })).concat(errs)
        });
        document.body.appendChild(pre);
      }, 1500);
    })();
  });
})();

// Buchungsliste + Personen-Umschalter (Schritt 3b Teil 1, 29.12.2026), neue Navigation, Rahmen 390 px breit (iPhone).
// Alle Summen werden hier unabhängig aus den Rohdaten nachgerechnet, nicht mit den Funktionen der App.
(function () {
  if (/liste\.html/.test(location.pathname)) {   // äußere Seite: App im 390-px-Rahmen, Ergebnis nach außen reichen
    window.addEventListener('load', function () {
      var f = document.createElement('iframe'); f.src = 'liste-app.html'; f.style.cssText = 'width:390px;height:844px;border:0';
      document.body.appendChild(f);
      var t = setInterval(function () {
        var o = f.contentDocument && f.contentDocument.getElementById('out'); if (!o) return;
        clearInterval(t); var p = document.createElement('pre'); p.id = 'out'; p.textContent = o.textContent; document.body.appendChild(p);
      }, 200);
    });
    return;
  }
  var errs = [], n = 0;
  window.addEventListener('error', function (e) { errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  localStorage.clear();
  var st = JSON.parse(JSON.stringify(window.__REAL.store || window.__REAL));
  st.settings.azureSync.enabled = false;
  localStorage.setItem('finanzplaner_v3', JSON.stringify(st));
  localStorage.setItem('fp_newnav', '1');
  function $(s) { return document.querySelector(s); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  function ok(name, cond, info) { n++; if (!cond) errs.push(name + (info !== undefined ? ' (' + info + ')' : '')); }
  function num(s) { var m = (s || '').replace(/[^\d,\-−+]/g, '').replace(/^\+/, '-').replace('−', '-').replace(',', '.'); return parseFloat(m); }
  function near(a, b) { return Math.abs(a - b) < 0.011; }
  function kpi(i) { return num($$('#bl-kpis .cf-kpi-val')[i].textContent); }
  function ym(t) { var p = t.date.split('.'); return p[1] + '-' + p[0]; }
  function p2(t) { return t.personId === 'person_2'; }

  window.addEventListener('load', function () {
    var S = FP.Store.get(), T = S.transactions, now = new Date();
    var arch = {}; S.objects.forEach(function (o) { if (o.status === 'archiviert') arch[o.id] = 1; });
    function raw(f) { return T.filter(function (t) { return !arch[t.objectId] && f(t); }); }
    function sum(l) { return l.reduce(function (s, t) { return s + Number(t.amount); }, 0); }
    function expect(name, f) { var l = raw(f); ok(name + ' Summe', near(kpi(0), sum(l)), kpi(0) + ' statt ' + sum(l).toFixed(2)); ok(name + ' Anzahl', kpi(1) === l.length, kpi(1) + ' statt ' + l.length); }
    var cur = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0'), Y = String(now.getFullYear());
    var steps = [
      function () { nav('liste'); },
      function () {
        ok('startet mit dem laufenden Monat', blRange().from === cur && blRange().to === cur, blRange().label);
        expect('laufender Monat', function (t) { return ym(t) === cur; });
        ok('kein Querlauf', $('#p-liste').scrollWidth <= $('#p-liste').clientWidth, $('#p-liste').scrollWidth);
        $$('#bl-kpis .cf-kpi-val').forEach(function (e) { ok('Kachel abgeschnitten: ' + e.textContent, e.scrollWidth <= e.clientWidth + 1); });
        // Pfeile über den Jahreswechsel
        blS.y = 2026; blS.m = 1; blShift(-1); ok('Pfeil zurück: Januar -> Dezember', blS.y === 2025 && blS.m === 12, blS.m + '/' + blS.y);
        blShift(1); ok('Pfeil vor: Dezember -> Januar', blS.y === 2026 && blS.m === 1);
        blSetKind('quarter'); blS.y = 2026; blS.m = 2; blShift(-1); ok('Quartal zurück', blRange().label === 'Q4 2025', blRange().label);
        // Jahr, Person
        blNow(); blSetKind('year'); expect('Jahr', function (t) { return ym(t).indexOf(Y) === 0; });
        var mo = $$('#bl-list .bl-month').reduce(function (s, b) { return s + num(b.lastElementChild.textContent); }, 0);
        ok('Monatszeilen ergeben die Summe', near(mo, kpi(0)), mo.toFixed(2) + ' / ' + kpi(0));
        pfSet('person_2'); expect('Jahr, Person 2', function (t) { return ym(t).indexOf(Y) === 0 && p2(t); }); var s2 = kpi(0);
        pfSet('person_1'); expect('Jahr, Person 1', function (t) { return ym(t).indexOf(Y) === 0 && !p2(t); }); var s1 = kpi(0);
        pfSet('alle'); ok('Person 1 + Person 2 = Alle', near(s1 + s2, kpi(0)));
        blSetKind('all'); expect('Gesamt', function () { return true; });
        ok('Gesamt: nur der neueste Monat offen', $$('#bl-list .bl-month[aria-expanded=true]').length === 1);
        ok('Gesamt kein Querlauf', $('#p-liste').scrollWidth <= $('#p-liste').clientWidth);
        $$('#bl-kpis .cf-kpi-val').forEach(function (e) { ok('Kachel abgeschnitten: ' + e.textContent, e.scrollWidth <= e.clientWidth + 1); });
        var b = $$('#bl-list .bl-month')[1], cnt = num(b.querySelector('.bl-n').textContent), r0 = $$('#bl-list .av-cd-tx').length;
        b.click(); ok('Monat antippen klappt auf', $$('#bl-list .av-cd-tx').length === r0 + cnt);
        // Oberkategorie enthält Unterkategorien
        var par = S.categories.filter(function (c) { return S.categories.some(function (x) { return x.parentId === c.id && T.some(function (t) { return t.categoryId === x.id; }); }); })[0];
        if (par) {
          var ids = {}; ids[par.id] = 1; S.categories.forEach(function (c) { if (c.parentId === par.id) ids[c.id] = 1; });
          var kid = S.categories.filter(function (c) { return c.parentId === par.id; })[0];
          blOpen('kat'); blCat(kid.id); expect('Unterkategorie allein', function (t) { return t.categoryId === kid.id; });
          blCat(par.id); expect('Oberkategorie mit Unterkategorien', function (t) { return ids[t.categoryId]; });
          ok('Oberkategorie ersetzt Unterkategorie', blS.cats.length === 1); closeM('m-bl');
        }
        ok('Knopf Zurücksetzen da', !!$('.bl-reset')); blReset(); expect('nach Zurücksetzen', function () { return true; });
        // Objekt, auch archiviert
        var o = S.objects.filter(function (x) { return T.some(function (t) { return t.objectId === x.id; }); })[0];
        if (o) {
          blObj(o.id); expect('Objekt', function (t) { return t.objectId === o.id; });
          var all = T.filter(function (t) { return t.objectId === o.id; }), was = o.status; o.status = 'archiviert'; arch[o.id] = 1; blRender();
          ok('archiviertes Objekt gewählt: Buchungen sichtbar', kpi(1) === all.length); blReset();
          expect('archiviertes Objekt zählt sonst nicht', function () { return true; }); o.status = was; delete arch[o.id]; blRender();
        }
        // Suche nach Text und Betrag
        var x = raw(function (t) { return t.rawName && t.rawName.length > 4; })[0], q = $('#bl-search');
        q.value = x.rawName; blRender(); ok('Textsuche findet die Buchung', blFilter().indexOf(x) >= 0);
        q.value = Math.abs(x.amount).toFixed(2).replace('.', ','); blRender(); var hit = blFilter();
        ok('Betragssuche findet die Buchung', hit.indexOf(x) >= 0 && hit.length < T.length / 2, hit.length);
        q.value = 'gibtesnichtxyz'; blRender(); ok('kein Treffer: Hinweis', $('#bl-list').textContent.indexOf('Keine Buchungen') >= 0); q.value = ''; blRender();
        // Antippen → bearbeiten → Liste zeigt den neuen Stand
        blSetKind('year'); var before = kpi(0), row = $('#bl-list .av-cd-tx'), id = row.getAttribute('onclick').match(/'(.+)'/)[1], tx = FP.Store.Transactions.getById(id), a0 = Number(tx.amount);
        row.click(); ok('Zeile öffnet Bearbeiten', $('#m-tx-edit').classList.contains('open'));
        $('#etx-amt').value = (Math.abs(a0) + 10).toFixed(2); etxSave();
        ok('Liste nach Bearbeiten neu gerechnet', near(kpi(0), before + (a0 < 0 ? -10 : 10)), before + ' -> ' + kpi(0));
        // alle Auswahl-Blätter
        blOpen('kat'); var fb = $('#m-bl .btn-p').getBoundingClientRect(), mb = $('#m-bl .modal-box').getBoundingClientRect();
        ok('Fertig bei langer Kategorienliste sichtbar', fb.bottom <= mb.bottom + 1 && fb.top > mb.top, fb.bottom + ' / ' + mb.bottom); closeM('m-bl');
        ['zeit', 'kat', 'obj', 'person'].forEach(function (k) { blOpen(k); ok('Blatt ' + k, $('#bl-sheet').children.length > 0 && $('#bl-sheet').scrollWidth <= $('#bl-sheet').clientWidth + 1); closeM('m-bl'); });
        pfSet('person_2'); nav('auswertung');
      },
      function () {
        // Person gilt auch in der Auswertung; gleiche Zahl wie die Liste
        // Am Jahresanfang hat Person 2 noch keine Buchungen → dann das Vorjahr
        var AY = raw(function (t) { return ym(t).indexOf(Y) === 0 && p2(t); }).length ? Y : String(Y - 1);
        avS.mode = 'jahr'; avS.year = +AY; avRender();
        var l = raw(function (t) { return ym(t).indexOf(AY) === 0 && p2(t); }), v = $$('#av-kpis .cf-kpi-val');
        ok('Auswertung übernimmt die Person', $('#av-person .on') && $('#av-person .on').textContent === ghIncPersonLabel('person_2'));
        ok('Auswertung Person 2 = Rohdaten', near(num(v[0].textContent), sum(l)), v[0].textContent + ' statt ' + sum(l).toFixed(2));
        ok('Tabelle Gesamt = Kachel', near(num($('#av-kat-list .tot .av-kat-amt').textContent), Math.abs(sum(l))));
        ok('keine Sparquote bei einer Person', v.length === 2 && !$('.av-kpi-spar'));
        ok('Auswertung kein Querlauf', $('#p-auswertung').scrollWidth <= $('#p-auswertung').clientWidth);
        pfSet('alle'); ok('Alle: Sparquote wieder da', !!$('.av-kpi-spar'));
        // Sparquote: negativ rot, positiv grün
        var red = getComputedStyle(document.documentElement).getPropertyValue('--red'), probe = document.createElement('i'); document.body.appendChild(probe);
        function col(c) { probe.style.color = c; return getComputedStyle(probe).color; }
        var sal = FP.Calculator.householdNetIncome;
        FP.Calculator.householdNetIncome = function () { return 1; }; avRender();
        ok('negative Sparquote rot', getComputedStyle($('.av-kpi-spar .cf-kpi-val')).color === col('var(--red)') && red);
        FP.Calculator.householdNetIncome = function () { return 1e7; }; avRender();
        ok('positive Sparquote grün', getComputedStyle($('.av-kpi-spar .cf-kpi-val')).color === col('var(--green)'));
        FP.Calculator.householdNetIncome = sal; avRender();
        nav('objekte');
      },
      function () {
        // ── Objekt-Karten (Teil 2): Summen gegen Rohdaten, Kategorien ergeben die Summe ──
        function e0(s) { return num((s || '').replace(/\./g, '')); }
        function cards(name, f) {
          var with_ = S.objects.filter(function (o) { return o.status !== 'archiviert' && T.some(function (t) { return t.objectId === o.id && f(t); }); });
          var C = $$('#ob-wrap .obc');
          ok(name + ': Anzahl Karten', C.length === with_.length, C.length + ' statt ' + with_.length);
          C.forEach(function (c) {
            var o = S.objects.filter(function (x) { return c.getAttribute('onclick').indexOf("'" + x.id + "'") >= 0; })[0];
            var l = T.filter(function (t) { return t.objectId === o.id && f(t); }), s = sum(l);
            ok(name + ' ' + o.type + ': Summe', Math.abs(e0(c.querySelector('.obc-total').textContent) - s) <= 0.51, c.querySelector('.obc-total').textContent + ' statt ' + s.toFixed(2));
            var k = [].slice.call(c.querySelectorAll('.obc-amt')).reduce(function (a, x) { return a + e0(x.textContent); }, 0);
            ok(name + ' ' + o.type + ': Balken ergeben die Summe', Math.abs(k - s) <= 3.6, k + ' / ' + s.toFixed(2));
            var bars = [].slice.call(c.querySelectorAll('.obc-row:not(.obc-rest) .obc-amt')).map(function (x) { return Math.abs(e0(x.textContent)); });
            ok(name + ' ' + o.type + ': Balken absteigend sortiert', bars.every(function (v, i) { return !i || bars[i - 1] >= v; }), bars.join());
            var sub = c.querySelector('.obc-sub').textContent;
            ok(name + ' ' + o.type + ': Buchungen', sub.indexOf(' ' + l.length + ' Buchung') >= 0, sub);
            ok(name + ' ' + o.type + ': Ø nur bei Nicht-Reisen', (sub.indexOf('Ø') >= 0) === (o.type !== 'reise'), sub);
          });
          ok(name + ': kein Querlauf', $('#p-objekte').scrollWidth <= $('#p-objekte').clientWidth);
        }
        cards('Karten Gesamt', function () { return true; });
        ok('leere Objekte in kurzer Liste', $$('#ob-wrap .av-cd-tx').length === S.objects.length - $$('#ob-wrap .obc').length);
        obSetYear(Y); cards('Karten Jahr', function (t) { return ym(t).indexOf(Y) === 0; }); obSetYear('');
        ['amount', 'name', 'type', 'date'].forEach(function (b) { obSetSort(b); ok('Sortierung ' + b, $$('#ob-wrap .obc').length > 0); });
        var tot = (obSetSort('amount'), $$('#ob-wrap .obc-total').map(function (e) { return e0(e.textContent); }));
        ok('nach Betrag absteigend', tot.every(function (v, i) { return !i || tot[i - 1] >= v; }), tot.join()); obSetSort('date');
        // archiviert → nicht mehr als Karte, aber in der Liste „Archiviert“
        var a = S.objects.filter(function (o) { return T.some(function (t) { return t.objectId === o.id; }); })[0], was = a.status, n0 = $$('#ob-wrap .obc').length;
        a.status = 'archiviert'; obRender(); ok('archiviert: keine Karte, aber auffindbar', $$('#ob-wrap .obc').length === n0 - 1 && $('#ob-wrap').textContent.indexOf('Archiviert') >= 0); a.status = was; obRender();
        // Karte → Einzelansicht → Buchung bearbeiten → Summe neu
        $('#ob-wrap .obc').click(); var row = $('#ob-wrap .av-cd-tx[onclick]'); ok('Einzelansicht mit antippbaren Buchungen', !!row);
        var tx = FP.Store.Transactions.getById(row.getAttribute('onclick').match(/'(.+)'/)[1]), b0 = num($('.ob-detail-total').textContent), neg = tx.amount < 0;
        row.click(); $('#etx-amt').value = (Math.abs(tx.amount) + 5).toFixed(2); etxSave();
        ok('Einzelansicht nach Bearbeiten neu', near(num($('.ob-detail-total').textContent), b0 + (neg ? -5 : 5)), b0 + ' -> ' + $('.ob-detail-total').textContent);
        obBack(); ok('Zurück zeigt die Karten', $$('#ob-wrap .obc').length === n0);
        nav('liste');
      }
    ], i = 0;
    function finish() {
      var pre = document.createElement('pre'); pre.id = 'out';
      pre.textContent = JSON.stringify({ pass: errs.length === 0, info: n + ' Prüfungen bei ' + innerWidth + ' px', errors: errs }); document.body.appendChild(pre);
    }
    (function next() {
      if (i < steps.length) { try { steps[i](); } catch (e) { errs.push('Schritt ' + i + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } i++; return void setTimeout(next, 400); }
      _loadXLSX(function () {
        try {
          var wb = null, W = XLSX.writeFile; XLSX.writeFile = function (w) { wb = w; };
          blSetKind('all'); pfSet('person_2'); blExport(null);   // Gesamt: im Januar ist das laufende Jahr noch leer XLSX.writeFile = W;
          var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]), l = blFilter();
          ok('Excel: Zeilen = Liste', rows.length === l.length && l.length > 0, rows.length + ' / ' + l.length);
          ok('Excel: Summe = Liste', near(rows.reduce(function (s, r) { return s + r['Betrag (€)']; }, 0), kpi(0)));
          ok('Excel: Spalte Person', rows.every(function (r) { return r.Person === ghIncPersonLabel('person_2'); }));
        } catch (e) { errs.push('Excel: ' + e.message); }
        finish();
      }, function () { errs.push('Excel-Bibliothek nicht geladen'); finish(); });
    })();
  });
})();

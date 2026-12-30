// Rundgang: echte Daten laden (Sync aus), alle Tabs öffnen, Fehler sammeln. Wird VOR store.js eingebunden.
(function () {
  var errs = [];
  window.addEventListener('error', function (e) { errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  localStorage.clear();
  var st = JSON.parse(JSON.stringify(window.__REAL.store || window.__REAL));
  st.settings.azureSync.enabled = false;
  localStorage.setItem('finanzplaner_v3', JSON.stringify(st));
  window.addEventListener('load', function () {
    var tabs = 'home eingabe auswertung budget cashflow reports objekte fixkosten gehalt vermoegen rente einstellungen mehr'.split(' '), i = 0;
    (function next() {
      if (i < tabs.length) {
        try { nav(tabs[i]); } catch (e) { errs.push(tabs[i] + ': ' + e.message); }
        i++; setTimeout(next, 400);
        return;
      }
      // Einstellungen: jeder Menüpunkt zeigt genau seine Karte(n), nichts anderes
      var nSec = 0;
      if (window.ST_MENU && window.stOpen) {
        try { nav('einstellungen'); } catch (e) { errs.push('einstellungen: ' + e.message); }
        ST_MENU.forEach(function (g) {
          g.items.forEach(function (it) {
            try {
              stOpen(it.k); nSec++;
              var vis = [].filter.call(document.querySelectorAll('#st-wrap [data-st]'), function (c) { return c.offsetHeight > 0; });
              if (!vis.length || vis.some(function (c) { return c.getAttribute('data-st') !== it.k; }))
                errs.push('Einstellungen ' + it.k + ': sichtbar ' + vis.map(function (c) { return c.getAttribute('data-st'); }).join('+'));
            } catch (e) { errs.push('Einstellungen ' + it.k + ': ' + e.message); }
          });
        });
      }
      // Kategorien-Dialog (22.11.2026): „+ Neu“ in der Eingabe nach einem Bearbeiten legt eine NEUE Kategorie an
      // (alter Stand überschrieb die zuletzt bearbeitete), und eine in den Einstellungen angelegte steht sofort in der Liste.
      try {
        var cats0 = FP.Store.Categories.getAll(), n0 = cats0.length;
        var first = cats0.filter(function (c) { return !c.parentId; })[0], name0 = first.name;
        nav('einstellungen'); stOpen('kategorien');
        stEditCat(first.id); closeM('m-cat');
        openKatModal(); document.getElementById('mc-name').value = 'Rundgang Neu A'; saveKat();
        var cats1 = FP.Store.Categories.getAll();
        var still = cats1.filter(function (c) { return c.id === first.id; })[0] || {};
        if (cats1.length !== n0 + 1) errs.push('Kategorie „+ Neu“ (Eingabe): Anzahl ' + n0 + ' -> ' + cats1.length);
        if (still.name !== name0) errs.push('Kategorie „+ Neu“ (Eingabe) hat „' + name0 + '“ überschrieben');
        stNewKat(); document.getElementById('mc-name').value = 'Rundgang Neu B'; saveKat();
        if ((document.getElementById('st-cats').textContent || '').indexOf('Rundgang Neu B') < 0)
          errs.push('Kategorie „+ Neu“ (Einstellungen) erscheint nicht in der Liste');
      } catch (e) { errs.push('Kategorien-Dialog: ' + e.message); }
      // Rente-Formular (30.12.2026): Füllen + Speichern ohne Eingabe darf nichts verändern; wartende Eingabe überlebt den Personenwechsel
      try {
        nav('rente');
        var flach = function (o, p, r) { Object.keys(o || {}).forEach(function (k) { var v = o[k]; if (v && typeof v === 'object') flach(v, p + k + '.', r); else r[p + k] = v; }); return r; };
        ['person_1', 'person_2'].forEach(function (pid) {
          if (!FP.Store.get().retirement.profiles[pid]) return;
          FP.Store.Settings.updateRetirementProfile(pid, { gesetzlicheRente: { estimatedNewPointsPerYear: 0.55 }, epPerYearMode: 'manuell' });
          rpSelectPerson(pid);
          var vor = flach(JSON.parse(JSON.stringify(FP.Store.get().retirement.profiles[pid])), '', {});
          _rpQuickSaveNow();
          var nach = flach(FP.Store.get().retirement.profiles[pid], '', {});
          Object.keys(vor).forEach(function (k) { if (vor[k] !== nach[k]) errs.push('Rente-Formular ' + pid + ' ' + k + ': ' + vor[k] + ' -> ' + nach[k]); });
        });
        rpSelectPerson('person_1');
        document.getElementById('rp-punkte').value = '33.3'; rpQuickSave(); rpSelectPerson('person_2');
        if (FP.Store.get().retirement.profiles.person_1.gesetzlicheRente.currentEntgeltpunkte !== 33.3) errs.push('Rente: Eingabe beim Personenwechsel verloren');
      } catch (e) { errs.push('Rente-Formular: ' + e.message); }
      // Excel-Export: Datei abfangen statt herunterladen; Blatt „Sparpläne“ = alle Sparraten der Daten
      var xInfo = 'Excel nicht geprueft';
      function finish() {
        var pre = document.createElement('pre'); pre.id = 'out';
        pre.textContent = JSON.stringify({ pass: errs.length === 0 && FP.Store.writeLock() === null, info: tabs.length + ' Tabs, ' + nSec + ' Einstellungsbereiche, ' + xInfo, errors: errs });
        document.body.appendChild(pre);
      }
      _loadXLSX(function () {
        try {
          var wb = null;
          XLSX.writeFile = function (w) { wb = w; };
          stExportExcel();
          var S = FP.Store.get();
          var soll = (S.assets || []).filter(function (a) { return a.status === 'aktiv' && a.monthlyPlan > 0; }).length + (S.savingsPlans || []).length;
          function blatt(n) { return wb && wb.Sheets[n] ? XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1 }).slice(1) : null; }
          function summe(r, col) { return Math.round(r.reduce(function (a, z) { return a + (Number(z[col]) || 0); }, 0) * 100); }
          function gleich(name, ist, sollW) { if (ist !== sollW) errs.push('Excel-Export ' + name + ': ' + ist + ' statt ' + sollW); }
          var rows = (blatt('Sparpläne') || []).length;
          gleich('Sparplaene Zeilen', rows, soll);
          if (!soll) errs.push('Excel-Export: Testdaten ohne Sparplan - Pruefung waere wirkungslos');
          // Buchungen: jede Zeile, Summe auf den Cent, Kategorie überall gesetzt
          var tx = blatt('Transaktionen') || [];
          gleich('Transaktionen Zeilen', tx.length, S.transactions.length);
          gleich('Transaktionen Summe (Cent)', summe(tx, 1), Math.round(S.transactions.reduce(function (a, t) { return a + t.amount; }, 0) * 100));
          gleich('Transaktionen ohne Kategorie', tx.filter(function (z) { return !z[2]; }).length, 0);
          var txt = function (arr) { return arr.slice().sort().join(''); };
          gleich('Transaktionen Spalte Text = Buchungstexte', txt(tx.map(function (z) { return String(z[3] == null ? '' : z[3]); })) === txt(S.transactions.map(function (t) { return t.rawName || ''; })), true);
          // Vorlagen: jede Vorlage, Summe der Monatsbeträge
          var fk = blatt('Vorlagen') || [];
          gleich('Vorlagen Zeilen', fk.length, (S.recurring || []).length);
          var objIds = {}; S.objects.forEach(function (o) { objIds[o.id] = 1; });
          gleich('Vorlagen mit Objekt', fk.filter(function (z) { return z[4]; }).length, (S.recurring || []).filter(function (r) { return objIds[r.objectId]; }).length);
          gleich('Vorlagen Summe (Cent)', summe(fk, 1), Math.round((S.recurring || []).reduce(function (a, r) { return a + (r.amount || 0); }, 0) * 100));
          // Vermögen: jede aktive Anlage + ESPP-Zeile, Summe = Gesamtvermögen der App
          var akt = (S.assets || []).filter(function (a) { return a.status === 'aktiv'; });
          var vm = blatt('Vermögen') || [];
          var vs = FP.Calculator.getAssetSummary();
          gleich('Vermoegen Zeilen', vm.length, akt.length + ((vs.byType.espp || 0) > 0 ? 1 : 0));
          gleich('Vermoegen Summe (Cent) gegen App', summe(vm, 3), Math.round(vs.total * 100));
          // Gehalt: jeder Monat jeder Person, Netto-Summe
          var gl = blatt('Gehalt') || [], gSoll = 0, gNetto = 0;
          Object.keys(S.salary || {}).forEach(function (pid) { Object.keys(S.salary[pid] || {}).forEach(function (m) { gSoll++; gNetto += S.salary[pid][m].netSalary || 0; }); });
          gleich('Gehalt Zeilen', gl.length, gSoll);
          gleich('Gehalt Netto (Cent)', summe(gl, 3), Math.round(gNetto * 100));
          // Weitere Einnahmen: jeder Eintrag, Betragssumme
          var ein = blatt('Einnahmen') || [];
          gleich('Einnahmen Zeilen', ein.length, (S.incomes || []).length);
          gleich('Einnahmen Summe (Cent)', summe(ein, 3), Math.round((S.incomes || []).reduce(function (a, e) { return a + (e.amount || 0); }, 0) * 100));
          // ESPP: jeder Zyklus
          var es = blatt('ESPP') || [];
          gleich('ESPP Zeilen', es.length, ((S.espp && S.espp.zyklen) || []).length);
          xInfo = 'Excel ' + tx.length + ' Buchungen, ' + fk.length + ' Vorlagen, ' + vm.length + ' Vermoegen, ' + rows + ' Sparplaene, ' + gl.length + ' Gehalt, ' + es.length + ' ESPP geprueft';
        } catch (e) { errs.push('Excel-Export: ' + e.message); }
        finish();
      }, function () { errs.push('Excel-Bibliothek laedt nicht'); finish(); });
    })();
  });
})();

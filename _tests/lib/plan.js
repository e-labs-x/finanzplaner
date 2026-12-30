// Karte „Ruhestandsplan“ (Schritt 2, 30.12.2026), neue Navigation, Rahmen 390 px breit (iPhone). Bedient die Felder wie ein Nutzer.
// Alle eingetragenen Werte sind erfunden. Der Plan der echten Daten wird vorher entfernt.
(function () {
  if (/plan\.html/.test(location.pathname)) {   // äußere Seite: App im 390-px-Rahmen, Ergebnis nach außen reichen
    window.addEventListener('load', function () {
      var f = document.createElement('iframe'); f.src = 'plan-app.html'; f.style.cssText = 'width:390px;height:844px;border:0';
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
  st.settings.azureSync.enabled = false; delete st.retirement.plan;
  localStorage.setItem('finanzplaner_v3', JSON.stringify(st));
  localStorage.setItem('fp_newnav', '1'); localStorage.setItem('fp_rp_sb_collapsed', '0');
  function ok(name, cond, info) { n++; if (!cond) errs.push(name + (info !== undefined ? ' (' + info + ')' : '')); }
  function feld(k, t) { return document.querySelector('#rx [data-k="' + k + '"]' + (t ? '[data-t="' + t + '"]' : '')); }
  function tippe(k, wert, t) { var f = feld(k, t); f.value = wert; f.dispatchEvent(new Event('change')); return f.value; }
  function W(k) { return JSON.stringify(FP.Store.Retirement.value(k)); }
  function info() { return document.getElementById('rx-info').textContent; }
  window.addEventListener('load', function () {
    setTimeout(function () { nav('rente'); }, 300);   // rpInit läuft 80 ms später
    setTimeout(function () {
      try {
        var rx = document.getElementById('rx');
        ok('Karte sichtbar', rx && !rx.hidden && rx.offsetHeight > 300, rx && rx.offsetHeight);
        ok('leer: fehlende Angaben genannt', info().indexOf('Fehlt noch') >= 0 && info().indexOf('Sparen im Jahr') >= 0);
        ok('Zahl mit Punkt', tippe('sparenJahr', '24.000') === '24.000' && W('sparenJahr') === '24000', W('sparenJahr'));
        ok('Zahl mit Komma', tippe('p2Netto', '1234,5') === '1.234,5' && W('p2Netto') === '1234.5', W('p2Netto'));
        ok('Unsinn abgelehnt, alter Wert zurück', tippe('sparenJahr', 'viel') === '24.000' && W('sparenJahr') === '24000');
        ok('Rente vor 63 abgelehnt', tippe('p1Rente', '58') === '' && W('p1Rente') === 'null');
        tippe('p1Rente', '64'); tippe('p1Stop', '60'); tippe('p2Stop', '62'); tippe('p2Rente', '67');
        ok('Pflichtangaben da: vollständig', info().indexOf('Angaben vollständig') >= 0, info().slice(0, 90));
        ok('Monat in Kurzform', tippe('p2Versichert', '9/2005') === '09.2005' && W('p2Versichert') === '"09.2005"', W('p2Versichert'));
        ok('Prozent über 100 abgelehnt', tippe('sparenTagesgeld', '120') === '' && W('sparenTagesgeld') === 'null');
        // Gruppen: nie halb gespeichert
        tippe('erbe', '30.000', 'betrag'); ok('Erbe ohne Jahr: nichts gespeichert, Eingabe bleibt stehen', W('erbe') === 'null' && feld('erbe', 'betrag').value === '30.000');
        tippe('erbe', '2048', 'jahr'); ok('Erbe vollständig', W('erbe') === '{"betrag":30000,"jahr":2048}', W('erbe'));
        tippe('erbe', '', 'betrag'); ok('Erbe entfernt, Jahr leer', W('erbe') === 'null' && feld('erbe', 'jahr').value === '');
        tippe('auto', '20.000', 'betrag'); var a = FP.Store.Retirement.value('auto');
        ok('Auto: fehlende Angaben vorbelegt', a && a.betrag === 20000 && a.alle === 8 && a.bis === a.ab + 30 && feld('auto', 'alle').value === '8', W('auto'));
        tippe('auto', '2031', 'ab'); ok('Auto: Jahr ohne Tausenderpunkt', FP.Store.Retirement.value('auto').ab === 2031 && feld('auto', 'ab').value === '2031');
        ok('Auto: Ende vor Anfang abgelehnt', tippe('auto', '2029', 'bis') !== '2029' && FP.Store.Retirement.value('auto').bis > 2031);
        tippe('job', '900', 'netto'); tippe('job', '63', 'bis'); ok('Nebenjob', W('job') === '{"netto":900,"bis":63}', W('job'));
        // Eingaben überleben Personenwechsel, Zuklappen und Neuzeichnen
        rpSelectPerson('person_2'); ok('nach Personenwechsel noch da', feld('sparenJahr').value === '24.000' && feld('job', 'bis').value === '63');
        rxToggle(); ok('zugeklappt', !feld('sparenJahr')); rxToggle(); ok('wieder offen mit Werten', feld('p1Stop').value === '60');
        // Neuzeichnen nimmt nichts unter dem Finger weg, Abgleich wartet
        var f = feld('krise'); f.focus(); f.value = '1'; rxRender(); ok('offene Eingabe bleibt beim Neuzeichnen', document.activeElement === f && f.value === '1'); f.value = ''; f.blur();
        // Layout
        var page = document.getElementById('p-rente');
        ok('kein Querlauf', page.scrollWidth <= page.clientWidth, page.scrollWidth + '/' + page.clientWidth);
        var box = rx.getBoundingClientRect();
        [].forEach.call(rx.querySelectorAll('input,.rx-l,.rx-t span,.rx-b'), function (e) {
          var r = e.getBoundingClientRect(); ok('über dem Rand: ' + (e.getAttribute('aria-label') || e.textContent.slice(0, 20)), r.right <= box.right + 0.5 && r.left >= box.left - 0.5);
          if (e.tagName === 'INPUT') { ok('Schrift unter 16 px (iPhone vergrößert sonst)', parseFloat(getComputedStyle(e).fontSize) >= 16); ok('Wert abgeschnitten: ' + e.value, e.scrollWidth <= e.clientWidth + 1); }
        });
        var plan = JSON.parse(localStorage.getItem('finanzplaner_v3')).retirement.plan;
        ok('jedes Feld mit eigener Zeit gespeichert', Object.keys(plan.werte).length >= 9 && Object.keys(plan.werte).every(function (k) { return plan.at[k]; }), Object.keys(plan.werte).join());
        NN_ON = false; rxRender(); ok('alte Navigation: Karte nicht sichtbar', rx.hidden && rx.offsetHeight === 0);
      } catch (e) { errs.push('Plan: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
      var pre = document.createElement('pre'); pre.id = 'out';
      pre.textContent = JSON.stringify({ pass: errs.length === 0, info: n + ' Prüfungen bei ' + innerWidth + ' px', errors: errs }); document.body.appendChild(pre);
    }, 900);
  });
})();

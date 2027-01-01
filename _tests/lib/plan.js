// Rente-Seite, zugeklappte Bereiche: Annahmen, Renten und Verträge, Vermögen (31.12.2026), neue Navigation, 390 px breit. Bedient die Felder wie ein Nutzer.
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
  function $(id) { return document.getElementById(id); }
  function feld(k, t) { return document.querySelector('#ru [data-k="' + k + '"]' + (t ? '[data-t="' + t + '"]' : '')); }
  function rf(p, f) { return document.querySelector('#ru [data-p="person_' + p + '"][data-f="' + f + '"]'); }
  function setz(f, wert) { f.value = wert; f.dispatchEvent(new Event('change')); return f.value; }
  function tippe(k, wert, t) { return setz(feld(k, t), wert); }
  function W(k) { return JSON.stringify(FP.Store.Retirement.value(k)); }
  function prof(p) { return FP.Store.get().retirement.profiles['person_' + p]; }
  function dann(ms, f) { setTimeout(function () { try { f(); } catch (e) { errs.push('Plan: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); ende(); } }, ms); }
  function ende() { var pre = document.createElement('pre'); pre.id = 'out';
    pre.textContent = JSON.stringify({ pass: errs.length === 0, info: n + ' Prüfungen bei ' + innerWidth + ' px', errors: errs }); document.body.appendChild(pre); }
  window.addEventListener('load', function () {
    setTimeout(function () { nav('rente'); }, 300);   // rpInit läuft 80 ms später
    dann(900, function () {
      ok('Seite sichtbar, alte Ansicht und runder Knopf weg', $('ru').offsetHeight > 300 && !document.querySelector('#p-rente .rp-layout').offsetHeight && !document.querySelector('#p-rente .rp-fab').offsetHeight);
      ok('leer: fehlende Angaben genannt', /Fehlt noch/.test($('ru-kpi').textContent) && /Neu sparen pro Jahr/.test($('ru-kpi').textContent) && !$('ru-dia').offsetHeight);
      ok('alles Weitere ist zugeklappt', ![].some.call(document.querySelectorAll('#ru details'), function (d) { return d.open; }));
      [].forEach.call(document.querySelectorAll('#ru details'), function (d) { d.open = true; });
      ok('Zahl mit Punkt', tippe('sparenJahr', '24.000') === '24.000' && W('sparenJahr') === '24000', W('sparenJahr'));
      ok('Zahl mit Komma', tippe('p2Netto', '1234,5') === '1.234,5' && W('p2Netto') === '1234.5', W('p2Netto'));
      ok('Unsinn abgelehnt, alter Wert zurück', tippe('sparenJahr', 'viel') === '24.000' && W('sparenJahr') === '24000');
      ok('Monat in Kurzform', tippe('p2Versichert', '9/2005') === '09.2005' && W('p2Versichert') === '"09.2005"', W('p2Versichert'));
      ok('Prozent über 100 abgelehnt', tippe('sparenTagesgeld', '120') === '' && W('sparenTagesgeld') === 'null');
      tippe('erbe', '30.000', 'betrag'); ok('Erbe ohne Jahr: nichts gespeichert, Eingabe bleibt stehen', W('erbe') === 'null' && feld('erbe', 'betrag').value === '30.000');
      tippe('erbe', '2048', 'jahr'); ok('Erbe vollständig', W('erbe') === '{"betrag":30000,"jahr":2048}', W('erbe'));
      tippe('erbe', '', 'betrag'); ok('Erbe entfernt, Jahr leer', W('erbe') === 'null' && feld('erbe', 'jahr').value === '');
      tippe('auto', '20.000', 'betrag'); var a = FP.Store.Retirement.value('auto');
      ok('Auto: fehlende Angaben vorbelegt', a && a.betrag === 20000 && a.alle === 8 && a.bis === a.ab + 30 && feld('auto', 'alle').value === '8', W('auto'));
      tippe('auto', '2031', 'ab'); ok('Auto: Jahr ohne Tausenderpunkt', FP.Store.Retirement.value('auto').ab === 2031 && feld('auto', 'ab').value === '2031');
      ok('Auto: Ende vor Anfang abgelehnt', tippe('auto', '2029', 'bis') !== '2029' && FP.Store.Retirement.value('auto').bis > 2031);
      tippe('job', '900', 'netto'); tippe('job', '66', 'bis'); ok('Nebenjob', W('job') === '{"netto":900,"bis":66}', W('job'));
      // Vorgaben gelten, bis etwas eingetragen ist
      var A = function () { return FP.Calculator.ruhestandInput({ p1Stop: 60, p1Rente: 65, p2Stop: 60, p2Rente: 67 }).eingabe.annahmen; };
      ok('Vorgabe Rendite und Inflation', A().aktienReal === 0.035 && A().inflation === 0.02 && feld('rendite').placeholder === '3,5');
      tippe('rendite', '2,5'); tippe('inflation', '3'); ok('Rendite und Inflation wirken', A().aktienReal === 0.025 && A().inflation === 0.03);
      tippe('rendite', ''); tippe('inflation', ''); ok('geleert: wieder Vorgabe', A().aktienReal === 0.035);
      // Rentenprofil: nur das geänderte Feld ändert sich
      var vor = JSON.parse(JSON.stringify(prof(1)));
      setz(rf(1, 'punkte'), '33,25'); ok('Rentenpunkte', prof(1).gesetzlicheRente.currentEntgeltpunkte === 33.25);
      setz(rf(1, 'stand'), '3.2024'); ok('Stand', prof(1).gesetzlicheRente.dataDate === '03.2024');
      ok('Stand Unsinn abgelehnt', setz(rf(1, 'stand'), '13.2024') === '3.2024' && prof(1).gesetzlicheRente.dataDate === '03.2024');
      setz(rf(1, 'jePunkt'), '1,2'); ok('eigene Punkte je Jahr', FP.Calculator.epProJahr('person_1') === 1.2); setz(rf(1, 'jePunkt'), ''); ok('leer = wieder automatisch', prof(1).epPerYearMode === 'auto');
      setz(rf(1, 'bav'), '1.500'); 
      dann(60, function () {
        setz(rf(1, 'bavPlus'), '1,5'); setz(rf(1, 'bavAb'), '64'); setz(rf(1, 'ruerup'), '80');
        ok('Betriebsrente', JSON.stringify([prof(1).direktzusage.monthlyAmountAtStart, prof(1).direktzusage.dynamicPct, prof(1).direktzusage.startAge]) === '[1500,1.5,64]');
        ok('übriges Profil unberührt', prof(1).targetRetirementAge === vor.targetRetirementAge && prof(1).direktzusage.employer === vor.direktzusage.employer && prof(1).gesetzlicheRente.rentenwertWest === vor.gesetzlicheRente.rentenwertWest && JSON.stringify(prof(1).weitereRentenversicherungen) === JSON.stringify(vor.weitereRentenversicherungen));
        dann(60, teil2);
      });
    });
    function teil2() {
      var ab = function () { return FP.Calculator.ruhestandInput({ p1Stop: 60, p1Rente: 65, p2Stop: 60, p2Rente: 67 }).eingabe.personen[0].vertraege.filter(function (v) { return v.art === 'ruerup'; })[0].ab; };
      setz(rf(1, 'ruerupAb'), '64'); var x = ab(); setz(rf(1, 'ruerupAb'), ''); ok('Rürup: eigenes Alter oder wie Rente', ab() - x === 12, ab() - x);
      var n0 = prof(2).weitereRentenversicherungen.length; ruDazu('person_2'); setz(rf(2, 'w' + n0 + 'name'), 'Probe'); setz(rf(2, 'w' + n0 + 'betrag'), '55');
      ok('weitere Rente angelegt', prof(2).weitereRentenversicherungen[n0].name === 'Probe' && prof(2).weitereRentenversicherungen[n0].monthlyAmountAtStart === 55);
      ruWeg('person_2', n0); ok('Entfernen fragt nach', $('m-confirm').classList.contains('open') && prof(2).weitereRentenversicherungen.length === n0 + 1); $('mconf-ok') ? $('mconf-ok').click() : document.querySelector('#m-confirm button:last-child').click();
      ok('weitere Rente entfernt', prof(2).weitereRentenversicherungen.length === n0, prof(2).weitereRentenversicherungen.length);
      var c = document.querySelector('#ru-geld input:checked'), t0 = FP.Calculator.ruhestandInput().ist; c.click(); var t1 = FP.Calculator.ruhestandInput().ist;
      ok('abgewählte Anlage zählt nicht', t0.depot + t0.tagesgeld > t1.depot + t1.tagesgeld);
      // Neuzeichnen nimmt nichts unter dem Finger weg
      var f = feld('krise'); f.focus(); f.value = '1'; ruRender(); ok('offene Eingabe bleibt beim Neuzeichnen', document.activeElement === f && f.value === '1' && document.contains(f)); f.value = ''; f.blur();
      ruStartwerte(); ok('Startwerte füllen nur Fehlendes', W('p1Stop') === '63' && W('p2Rente') === '67' && W('sparenJahr') === '24000' && !/Fehlt noch/.test($('ru-kpi').textContent));
      var page = $('p-rente'); ok('kein Querlauf', page.scrollWidth <= page.clientWidth, page.scrollWidth + '/' + page.clientWidth);
      [].forEach.call(document.querySelectorAll('#ru input[type=text],#ru .rx-l'), function (e) {
        var r = e.getBoundingClientRect(); ok('über dem Rand: ' + (e.getAttribute('aria-label') || e.textContent.slice(0, 20)), r.right <= innerWidth - 12 && r.left >= 12);
        if (e.tagName === 'INPUT') { ok('Schrift unter 16 px (iPhone vergrößert sonst)', parseFloat(getComputedStyle(e).fontSize) >= 16); ok('Wert abgeschnitten: ' + e.value, e.scrollWidth <= e.clientWidth + 1); }
      });
      var plan = JSON.parse(localStorage.getItem('finanzplaner_v3')).retirement.plan;
      ok('jedes Feld mit eigener Zeit gespeichert', Object.keys(plan.werte).length >= 9 && Object.keys(plan.werte).every(function (k) { return plan.at[k]; }), Object.keys(plan.werte).join());
      NN_ON = false; nav('rente'); rpInit(); ok('alte Navigation: alte Ansicht wie bisher', !$('ru').offsetHeight && document.querySelector('#p-rente .rp-layout').offsetHeight > 300 && $('rp-kpi-grid').offsetHeight > 0);
      ende();
    }
  });
})();

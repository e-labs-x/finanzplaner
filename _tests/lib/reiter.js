// Reiter „Ruhestand“ (Schritt 3, 30.12.2026), neue Navigation, Rahmen 390 px breit (iPhone). Bedient die Felder wie ein Nutzer.
// Alle eingetragenen Werte sind erfunden. Der Plan der echten Daten wird vorher entfernt.
(function () {
  if (/reiter\.html/.test(location.pathname)) {   // äußere Seite: App im 390-px-Rahmen, Ergebnis nach außen reichen
    window.addEventListener('load', function () {
      var f = document.createElement('iframe'); f.src = 'reiter-app.html' + location.search; f.style.cssText = 'width:390px;height:844px;border:0';
      document.body.appendChild(f);
      var t = setInterval(function () {
        var o = f.contentDocument && f.contentDocument.getElementById('out'); if (!o) return;
        clearInterval(t); var p = document.createElement('pre'); p.id = 'out'; p.textContent = o.textContent; document.body.appendChild(p);
      }, 200);
    });
    return;
  }
  var errs = [], n = 0, ohne = /ohne=1/.test(location.search);   // ohne=1: Hintergrund-Rechner startet nicht → Ersatzweg im Hauptprogramm
  if (ohne) window.Worker = function () { throw new Error('gesperrt'); };
  window.addEventListener('error', function (e) { errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  localStorage.clear();
  var st = JSON.parse(JSON.stringify(window.__REAL.store || window.__REAL));
  st.settings.azureSync.enabled = false; delete st.retirement.plan;
  localStorage.setItem('finanzplaner_v3', JSON.stringify(st));
  localStorage.setItem('fp_newnav', '1'); localStorage.setItem('fp_rp_sb_collapsed', '1');
  function ok(name, cond, info) { n++; if (!cond) errs.push(name + (info !== undefined ? ' (' + info + ')' : '')); }
  function $(id) { return document.getElementById(id); }
  function txt(id) { return $(id) ? $(id).textContent : ''; }
  function schieb(id, v) { var f = $(id); f.value = v; f.dispatchEvent(new Event('input')); f.dispatchEvent(new Event('change')); }
  function fertig() { return !rhLauf && !rhWarte.length && txt('rh-kopf').indexOf('…') < 0 && $('rh-cv1') && $('rh-cv1')._fpChart && $('rh-cv2')._fpChart; }
  function zahl(s) { return parseFloat(s.replace(/\./g, '').replace(',', '.')); }
  function wenn(f, dann, t0) { t0 = t0 || Date.now(); if (f()) return dann(); if (Date.now() - t0 > 25000) { errs.push('Rechnung nicht fertig: ' + f); return ende(); } 
    if (rhLauf) FP.Calculator.ruhestandRechnen({ art: 'quote', e: rhLauf.e });   // verbraucht echte Zeit: Chrome spult die Uhr vor, der Worker rechnet aber in echter Zeit
    setTimeout(function () { wenn(f, dann, t0); }, 100); }
  function ende() { var pre = document.createElement('pre'); pre.id = 'out'; pre.textContent = JSON.stringify({ pass: errs.length === 0, info: n + ' Prüfungen bei ' + innerWidth + ' px, ' + (rhW ? 'im Hintergrund' : 'im Hauptprogramm') + ' gerechnet', errors: errs }); document.body.appendChild(pre); }
  function versuch(f) { return function () { try { f(); } catch (e) { errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]); ende(); } }; }
  function summen() {     // beide Seiten der Jahresansicht aus dem Bild nachrechnen
    var rein = 0, raus = 0, seite = '';
    [].forEach.call($('rh-jahr').children, function (e) { if (e.className === 'rh-s') seite = e.textContent; else if (e.className === 'rh-r') { var v = zahl(e.lastChild.textContent); if (/rein/.test(seite)) rein += v; else raus += v; } });
    return [rein, raus, zahl(document.querySelector('#rh-jahr .rh-sum b').textContent)];
  }
  window.addEventListener('load', function () {
    setTimeout(function () { nav('rente'); }, 300);
    setTimeout(versuch(function () {
      ok('Reiter vorn und offen', document.querySelector('#rp-tabs .rp-tab').textContent.trim() === 'Ruhestand' && rpActiveTab === 'ruhestand');
      ok('kein „undefined“ sichtbar', !/undefined|NaN/.test($('p-rente').querySelector('.rp-main').innerHTML));
      ok('ohne Plan: fehlende Angaben, kein Ergebnis', txt('rh-regler').indexOf('Fehlt noch') >= 0 && !$('rh-kopf'));
      ok('alte Kacheln ausgeblendet', $('rp-kpi-grid').offsetHeight === 0 && $('rp-warn').offsetHeight === 0);
      FP.Store.Retirement.updatePlan({ p1Stop: 60, p1Rente: 64, p2Stop: 62, p2Rente: 67, sparenJahr: 15000, sparenTagesgeld: 50, p2Netto: 1300, auto: { betrag: 20000, alle: 6, ab: 2031, bis: 2061 } });
      rhNeu();
      ok('während der Rechnung bedienbar: Regler da, Ergebnis angekündigt', !!$('rh-stop') && /Wird gerechnet/.test(txt('rh-kopf')));
      wenn(fertig, versuch(teil2));
    }), 900);
  });
  function teil2() {
    var plan0 = localStorage.getItem('finanzplaner_v3'), e = FP.Calculator.ruhestandInput(rpS.scenarioId).eingabe;
    var soll = FP.Calculator.ruhestandRechnen({ art: 'quote', e: e }), sich = FP.Calculator.ruhestandRechnen({ art: 'sicher', e: e });
    ok('Quote wie direkt gerechnet', txt('rh-kopf').indexOf(soll.quote >= 0.995 ? 'über 99' : String(Math.round(soll.quote * 100))) >= 0, soll.quote + ' / ' + txt('rh-kopf').slice(0, 60));
    ok('sichere Ausgaben wie direkt gerechnet', zahl(document.querySelector('#rh-sicher .rh-v').textContent) === sich, sich);
    ok('Ergebnis ohne undefined/NaN', !/undefined|NaN/.test($('rh').innerHTML)); ok('Rechenweg wie erwartet', !!rhW === !ohne);
    ok('Vermögen beim Aufhören', zahl(document.querySelector('#rh-verm .rh-v').textContent) === Math.round(soll.beiStop / 1000));
    var z = [].map.call(document.querySelectorAll('#rh-vgl tbody tr'), function (r) { return [].map.call(r.cells, function (c) { return c.textContent; }); });
    ok('Vergleich 55/58/60/63 vollständig', z.map(function (r) { return r[0]; }).join() === '55,58,60,63' && !/…/.test(z.join()), z.join('|'));
    ok('später aufhören ist nie schlechter', z.every(function (r, i) { return !i || zahl(r[2]) >= zahl(z[i - 1][2]); }), z.join('|'));
    ok('Planzeile markiert und gleich dem Kopf', document.querySelector('#rh-vgl .an td').textContent === '60' && zahl(document.querySelectorAll('#rh-vgl .an td')[2].textContent) === sich);
    ok('Diagramm: Anfang = heutiges Vermögen ungefähr', Math.abs($('rh-cv1')._fpChart.data.datasets[0].data[0].y / (e.vermoegen.tagesgeld + e.vermoegen.depot) - 1) < 0.1);
    // Jahresansicht: beide Seiten gehen in jedem Jahr auf, auch gegen die ungerundete Rechnung
    var jahre = rhJahre(soll, e.personen[0].geburt), schief = [], roh = [];
    jahre.forEach(function (y) { rhJahrWahl(y.jahr); var s = summen(); if (s[0] !== s[1] || s[1] !== s[2]) schief.push(y.jahr + ':' + s);
      var q = rhQuellen(y), d = q.rente1 + q.rente2 + q.vertraege + q.lohn + q.job + q.vermoegen - q.leben - q.studium - q.auto - q.kv - q.steuer - q.uebrig; if (Math.abs(d) > 0.01) roh.push(y.jahr + ':' + d.toFixed(2)); });
    ok('Geld rein = Geld raus in jedem Jahr', !schief.length, schief.join(' ')); ok('auch ungerundet', !roh.length, roh.join(' ')); ok('viele Jahre', jahre.length > 25, jahre.length);
    ok('Balken = Jahresansicht', Math.abs($('rh-cv2')._fpChart.data.datasets.reduce(function (s, d) { return s + d.data[3]; }, 0) - (function (q) { return q.rente1 + q.rente2 + q.vertraege + q.lohn + q.job + q.vermoegen; })(rhQuellen(jahre[3]))) < 0.01);
    // Layout
    var page = $('p-rente'); ok('kein Querlauf', page.scrollWidth <= page.clientWidth, page.scrollWidth);
    [].forEach.call(document.querySelectorAll('#rh .rh-c,#rh .rh-r b,#rh td,#rh .rh-v'), function (x) { var r = x.getBoundingClientRect(); if (r.right > innerWidth - 8 || r.left < 8 || x.scrollWidth > x.clientWidth + 1 && x.clientWidth) errs.push('über dem Rand: ' + x.textContent.slice(0, 30)); });
    ok('letzter Reiter erreichbar', $('rp-tabs').scrollWidth >= $('rp-tabs').clientWidth);
    // Ausprobieren ändert keine Daten
    schieb('rh-stop', '57'); schieb('rh-aus', '3000');
    wenn(fertig, versuch(function () {
      var e2 = FP.Calculator.ruhestandInput(rpS.scenarioId, { p1Stop: 57, ausgaben: 3000 }).eingabe;
      ok('Regler wirken', e2.ausgaben === 3000 && e2.personen[0].arbeitsende === 57 && zahl(document.querySelector('#rh-sicher .rh-v').textContent) === FP.Calculator.ruhestandRechnen({ art: 'sicher', e: e2 }));
      ok('ausprobiertes Alter steht im Vergleich', document.querySelector('#rh-vgl .an td').textContent === '57' && document.querySelectorAll('#rh-vgl tbody tr').length === 5);
      ok('Ausprobieren speichert nichts', localStorage.getItem('finanzplaner_v3') === plan0);
      ok('Weg zurück sichtbar', $('rh-zurueck').offsetHeight > 0); $('rh-zurueck').click();
      ok('zurück zum Plan, ohne neu zu rechnen', $('rh-stop').value === '60' && !$('rh-zurueck').offsetHeight && !rhLauf && zahl(document.querySelector('#rh-sicher .rh-v').textContent) === sich);
      // schnell hintereinander: nur die letzte Eingabe zählt
      schieb('rh-stop', '61'); schieb('rh-stop', '62'); schieb('rh-stop', '65');
      wenn(fertig, versuch(function () {
        var e3 = FP.Calculator.ruhestandInput(rpS.scenarioId, { p1Stop: 65 }).eingabe;
        ok('nach schnellem Schieben gilt der letzte Stand', zahl(document.querySelector('#rh-sicher .rh-v').textContent) === FP.Calculator.ruhestandRechnen({ art: 'sicher', e: e3 }));
        ok('Rente beginnt nie vor dem Aufhören', e3.personen[0].rente.beginn === 65 && txt('rh-plan').indexOf('65') >= 0);
        rhPlan(); rpSelectTab('verlauf'); ok('andere Reiter: alte Kacheln wieder da', $('rp-kpi-grid').offsetHeight > 0 && !$('rh'));
        rpSelectTab('ruhestand'); ok('zurück: Ergebnis sofort da', /von 100/.test(txt('rh-kopf')) && txt('rh-kopf').indexOf('…') < 0);
        ende();
      }));
    }));
  }
})();

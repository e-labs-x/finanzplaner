// Rente-Seite: Regler, Kennzahlen, Diagramme, Jahresansicht (31.12.2026), neue Navigation: 390 px (iPhone), mit ?ohne=1 1500 px (PC).
// Alle eingetragenen Werte sind erfunden. Der Plan der echten Daten wird vorher entfernt.
(function () {
  if (/reiter\.html/.test(location.pathname)) {   // äußere Seite: App im 390-px-Rahmen, Ergebnis nach außen reichen
    window.addEventListener('load', function () {
      var f = document.createElement('iframe'); f.src = 'reiter-app.html' + location.search; f.style.cssText = (/ohne=1/.test(location.search) ? 'width:1500px;height:900px' : 'width:390px;height:844px') + ';border:0';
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
  function fertig() { return !ruLauf && !ruWarte.length && /von 100/.test(txt('ru-kpi')) && !document.querySelector('#ru-kpi.ru-warte') && $('ru-cv1')._fpChart && $('ru-cv2')._fpChart; }
  function kpi(i) { return document.querySelectorAll('#ru-kpi .ru-k b')[i].textContent; }
  function calc(e) { return FP.Calculator.ruhestandRechnen({ art: 'quote', e: e }); }
  function zahl(s) { return parseFloat(s.replace(/\./g, '').replace(',', '.')); }
  function wenn(f, dann, t0) { t0 = t0 || Date.now(); if (f()) return dann(); if (Date.now() - t0 > 25000) { errs.push('Rechnung nicht fertig: ' + f); return ende(); } 
    if (ruLauf) FP.Calculator.ruhestandRechnen({ art: 'quote', e: ruLauf.e });   // verbraucht echte Zeit: Chrome spult die Uhr vor, der Worker rechnet aber in echter Zeit
    setTimeout(function () { wenn(f, dann, t0); }, 100); }
  function ende() { var pre = document.createElement('pre'); pre.id = 'out'; pre.textContent = JSON.stringify({ pass: errs.length === 0, info: n + ' Prüfungen bei ' + innerWidth + ' px, ' + (ruW ? 'im Hintergrund' : 'im Hauptprogramm') + ' gerechnet', errors: errs }); document.body.appendChild(pre); }
  function versuch(f) { return function () { try { f(); } catch (e) { errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]); ende(); } }; }
  function summen() {     // beide Seiten der Jahresansicht aus dem Bild nachrechnen
    return [].map.call(document.querySelectorAll('#ru-jahr .ru-zwei > div'), function (d) { return [].reduce.call(d.querySelectorAll('.ru-r b'), function (s, b) { return s + zahl(b.textContent); }, 0); });
  }
  window.addEventListener('load', function () {
    setTimeout(function () { nav('rente'); }, 300);
    setTimeout(versuch(function () {
      ok('ohne Plan: fehlende Angaben, kein Ergebnis', /Fehlt noch/.test(txt('ru-kpi')) && !$('ru-dia').offsetHeight);
      FP.Store.Retirement.updatePlan({ p1Stop: 60, p1Rente: 64, p2Stop: 55, p2Rente: 63, p2Versichert: '01.2015', sparenJahr: 15000, sparenTagesgeld: 50, p2Netto: 1300, auto: { betrag: 20000, alle: 6, ab: 2031, bis: 2061 } });
      ruRender();
      ok('während der Rechnung bedienbar: Regler da, Ergebnis angekündigt', !!$('ru-p1Stop') && /wird gerechnet/.test(txt('ru-kpi')));
      wenn(fertig, versuch(teil2));
    }), 900);
  });
  function teil2() {
    var C = FP.Calculator, inp = C.ruhestandInput(), e = inp.eingabe, soll = calc(e);
    ok('keine Szenarien, Reiter und Kacheln mehr', !$('rp-tabs').offsetHeight && !$('rp-kpi-grid').offsetHeight && !$('rp-sz-bar').offsetHeight);
    ok('Quote wie direkt gerechnet', kpi(0) === (soll.quote >= 0.995 ? 'über 99' : String(Math.round(soll.quote * 100))) + ' von 100', soll.quote + ' / ' + kpi(0));
    ok('gesetzliche Rente', zahl(kpi(1)) === Math.round(inp.renten[0].grv), kpi(1));
    ok('Rechenweg wie erwartet', !!ruW === !ohne); ok('ohne undefined/NaN', !/undefined|NaN/.test($('ru').innerHTML));
    // Regler zeigen, womit gerechnet wird
    ok('Beschriftung', txt('ru-p1Stop-v') === 'mit 60' && txt('ru-p1Rente-v') === 'ab 64 (10,8 % Abzug)', txt('ru-p1Rente-v'));
    ok('ohne 35 Jahre: Rente erst ab 67, Regler gesperrt, erklärt', $('ru-p2Rente').disabled && txt('ru-p2Rente-v').indexOf('ab 67') === 0 && /35 Versicherungsjahren/.test(txt('ru-p2-h')) && inp.renten[1].beginn === 67);
    // Jahresansicht: beide Seiten gehen in jedem Jahr auf, auch ungerundet; Balken = Jahresansicht
    var jahre = ruJahre(soll), schief = [], roh = [], c2 = $('ru-cv2')._fpChart, balken = [];
    jahre.forEach(function (y, i) { ruJahrWahl(y.jahr); var s = summen(); if (s[0] !== s[1]) schief.push(y.jahr + ':' + s);
      var q = ruQuellen(y), rein = q.lohn + q.rente1 + q.rente2 + q.betrieb1 + q.betrieb2 + q.privat1 + q.privat2 + q.job + q.vermoegen, d = rein - q.alltag - q.studium - q.auto - q.rv - q.abgaben - q.uebrig; if (Math.abs(d) > 0.01) roh.push(y.jahr + ':' + d.toFixed(2));
      if (Math.abs(c2.data.datasets.reduce(function (t, x) { return t + x.data[i]; }, 0) - rein) > 0.01) balken.push(y.jahr); });
    ok('Geld rein = Geld raus in jedem Jahr', !schief.length, schief.join(' ')); ok('auch ungerundet', !roh.length, roh.join(' ')); ok('Balken = Jahresansicht', !balken.length, balken.join()); ok('viele Jahre', jahre.length > 25, jahre.length);
    // Antippen streckt nichts (Fund 31.12.2026: im Muster wuchs das Diagramm mit jedem Tippen)
    var h0 = $('ru-cv2').getBoundingClientRect().height, rc = $('ru-cv2').getBoundingClientRect();
    [0.3, 0.5, 0.7, 0.9].forEach(function (x) { $('ru-cv2').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: rc.left + rc.width * x, clientY: rc.top + rc.height / 2 })); c2.resize(); });
    ok('Antippen wählt ein Jahr, Diagramm behält die Höhe', $('ru-cv2').getBoundingClientRect().height === h0 && ruS.jahr > jahre[10].jahr && h0 > 150 && h0 < 400, h0 + '/' + ruS.jahr);
    // Layout
    var page = $('p-rente'); ok('kein Querlauf', page.scrollWidth <= page.clientWidth, page.scrollWidth);
    [].forEach.call(document.querySelectorAll('#ru .ru-c,#ru .ru-r b,#ru .ru-k,#ru .ru-k b,#ru .ru-sl b'), function (x) { var r = x.getBoundingClientRect(); if (r.width && (r.right > innerWidth - 8 || r.left < 8 || x.scrollWidth > x.clientWidth + 1 && x.clientWidth)) errs.push('über dem Rand: ' + x.textContent.slice(0, 30)); });
    var t1 = $('ru-cv1').getBoundingClientRect(), t2 = rc; ok('Diagramme untereinander', $('ru-cv2').getBoundingClientRect().top >= t1.bottom);
    $('ru-tab-d').open = true; ruTabelle(); ok('Tabelle mit allen Jahren', document.querySelectorAll('.ru-t tbody tr').length === jahre.length);
    // Fund 31.12.2026: am PC stand die alte Ansicht unter der neuen Seite (stärkere CSS-Regel nur für breite Fenster)
    ok('alte Ansicht ausgeblendet', !document.querySelector('#p-rente .rp-layout').offsetHeight && !document.querySelector('#p-rente .rp-fab').offsetHeight);
    var tb = document.querySelector('#ru-tab .tbl-scroll'); if (innerWidth > 1000) { ok('PC: Tabelle ganz sichtbar', tb.scrollWidth <= tb.clientWidth + 1, tb.scrollWidth + '/' + tb.clientWidth); ok('PC: Seite rollt', page.scrollHeight > page.clientHeight && getComputedStyle(page).overflowY === 'auto'); }
    // Regler speichern
    schieb('ru-p1Stop', '57'); schieb('ru-p1Stop', '58'); schieb('ru-ausgaben', '3000');
    ok('Regler speichern in den Plan', FP.Store.Retirement.value('p1Stop') === 58 && FP.Store.Retirement.value('ausgaben') === 3000 && JSON.parse(localStorage.getItem('finanzplaner_v3')).retirement.plan.werte.ausgaben === 3000);
    wenn(fertig, versuch(function () {
      var e2 = C.ruhestandInput().eingabe; ok('nach schnellem Schieben gilt der letzte Stand', e2.ausgaben === 3000 && e2.personen[0].arbeitsende === 58 && kpi(0).indexOf(calc(e2).quote >= 0.995 ? 'über 99' : String(Math.round(calc(e2).quote * 100))) === 0, kpi(0));
      schieb('ru-p1Rente', '65'); var x = C.ruhestandInput();
      ok('Rente ab 65: ohne Abzug, mit freiwilligen Beiträgen und Hinweis', txt('ru-p1Rente-v') === 'ab 65 (ohne Abzug)' && x.eingabe.personen[0].rente.freiwillig && x.hinweise.some(function (t) { return /45 Versicherungsjahre/.test(t); }));
      schieb('ru-p2Stop', '67'); ok('genug Jahre: Regler wieder frei mit altem Wunsch', !$('ru-p2Rente').disabled && FP.Store.Retirement.value('p2Rente') === 63 && txt('ru-p2Rente-v').indexOf('ab 67') === 0, txt('ru-p2Rente-v'));
      wenn(fertig, versuch(function () { nav('home'); nav('rente'); setTimeout(versuch(function () {
        ok('zurück auf der Seite: Werte und Ergebnis da', $('ru-p1Rente').value === '65' && $('ru-ausgaben').value === '3000' && fertig()); ende(); }), 400); }));
    }));
  }
})();

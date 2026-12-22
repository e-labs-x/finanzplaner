// „↻ Kurse aktualisieren“ im Vermögen lädt auch die Währungen (22.12.2026), damit der ESPP-Wert stimmt.
// Nur erfundene Werte, alle Abrufe werden von einer Attrappe beantwortet. Wird VOR store.js eingebunden.
(function () {
  var errs = [], abrufe = [], meldung = '', netz = true;
  window.addEventListener('error', function (e) { errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  localStorage.clear();
  function soll(name, ok, info) { if (!ok) errs.push(name + (info !== undefined ? ' [' + info + ']' : '')); }
  function antwort(d, ms) { return new Promise(function (r) { setTimeout(function () { r({ ok: true, status: 200, json: function () { return Promise.resolve(d); } }); }, ms); }); }
  window.fetch = function (url) {
    abrufe.push(url);
    if (url.indexOf('alphavantage') >= 0) return antwort({ 'Global Quote': { '05. price': url.indexOf('ULS') >= 0 ? '90.00' : '200.00', '07. latest trading day': '2026-12-21' } }, 20);
    if (!netz) return Promise.reject(new Error('offline'));
    // schnelle Quelle kennt BAM nicht (wie die EZB), die langsamere schon
    if (url.indexOf('frankfurter') >= 0) return antwort({ rates: { USD: 1.0707, GBP: 0.87, CHF: 0.93, JPY: 165, SEK: 11, NOK: 11.5 } }, 10);
    if (url.indexOf('jsdelivr') >= 0) return antwort({ eur: { usd: 1.09, bam: 1.95583, gbp: 0.88 } }, 200);
    return new Promise(function (_, no) { setTimeout(function () { no(new Error('HTTP 500')); }, 30); });
  };
  function rate(c) { return (FP.Store.Currencies.getAll().find(function (x) { return x.code === c; }) || {}).rate; }
  function espp() { return Math.round((FP.Calculator.getAssetSummary().byType.espp || 0) * 100) / 100; }
  function klick(fertig) {
    var btn = document.getElementById('vm-refresh-btn'), t0 = Date.now();
    abrufe = []; meldung = ''; vmRefreshPrices();
    soll('Knopf ist während des Ladens gesperrt', btn.disabled);
    (function warte() {
      if ((btn.disabled || !meldung) && Date.now() - t0 < 15000) return setTimeout(warte, 50);
      soll('Knopf ist danach wieder frei', !btn.disabled);
      try { fertig(); } catch (e) { errs.push(e.message); ende(); }
    })();
  }
  function ende() {
    var pre = document.createElement('pre'); pre.id = 'out';
    pre.textContent = JSON.stringify({ pass: errs.length === 0, info: 'mit und ohne Netz fuer Waehrungen', errors: errs });
    document.body.appendChild(pre);
  }
  window.addEventListener('load', function () {
    try {
      var st = FP.Store.get();
      st.currencies = [{ code: 'USD', name: 'US-Dollar', symbol: '$', rate: 1.2, active: false }, { code: 'BAM', name: 'Mark', symbol: 'KM', rate: 2.5, active: true }];
      st.espp = { settings: { ticker: 'ULS', rabatt: 15, eurUsdKurs: 1.2, aktuellerKursUsd: 80, grenzsteuersatz: 42, rabattFreibetrag: 2000, sparerpauschbetrag: 0 },
        zyklen: [{ id: 'z1', halbjahr: 'H1', jahr: 2026, kaufkursUsd: 80, anzahlAktienOverride: 10, verkaufskursUsd: null, verkaufsDatum: '' }] };
      FP.Store.Settings.setApiKey('alphavantage', 'test');
      FP.Store.Assets.update(FP.Store.Assets.add({ name: 'Test-ETF', type: 'etf' }).id, { ticker: 'TEST.DE', shares: 2 });
      var echt = window.toast; window.toast = function (m) { meldung = m; echt(m); };
      nav('vermoegen');
    } catch (e) { errs.push(e.message); return ende(); }
    klick(function () {
      soll('Dollarkurs neu und mit 4 Stellen', rate('USD') === 1.0707, rate('USD'));
      soll('Mark aus der zweiten Quelle ergänzt', rate('BAM') === 1.9558, rate('BAM'));
      soll('ESPP rechnet mit dem neuen Dollarkurs', FP.Store.get().espp.settings.eurUsdKurs === 1.0707, FP.Store.get().espp.settings.eurUsdKurs);
      soll('ESPP-Wert in Euro', espp() === 840.57, espp());
      var w = abrufe.findIndex(function (u) { return u.indexOf('frankfurter') >= 0; }), k = abrufe.findIndex(function (u) { return u.indexOf('alphavantage') >= 0; });
      soll('Währungen vor den Aktienkursen', w >= 0 && w < k, w + '/' + k);
      soll('ETF-Wert gespeichert', FP.Store.Assets.getAll().some(function (a) { return a.name === 'Test-ETF' && a.snapshots.length === 1 && a.snapshots[0].value === 400; }));
      soll('Meldung nennt ESPP und Währungen', /ESPP/.test(meldung) && /Währungen aktuell/.test(meldung), meldung);
      // Kurs direkt geändert (Einstellungen): Gesamtwert stimmt sofort, ohne dass der Vermögen-Tab neu gezeichnet wurde
      FP.Store.Currencies.updateRate('USD', 1.25);
      soll('Gesamtwert folgt dem Dollarkurs sofort', espp() === 720, espp());
      netz = false;
      klick(function () {
        soll('Ohne Währungs-Netz bleibt der alte Dollarkurs', rate('USD') === 1.25, rate('USD'));
        soll('Aktienkurse laufen trotzdem', abrufe.filter(function (u) { return u.indexOf('alphavantage') >= 0; }).length === 2);
        soll('Meldung nennt die fehlenden Währungen', /Währungen nicht alle geladen/.test(meldung), meldung);
        ende();
      });
    });
  });
})();

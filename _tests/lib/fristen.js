// „Kündbar bis“ im Formular und Karte „Nächste Fristen“ (18.12.2026): eintragen, ändern, entfernen wie der Nutzer.
// Nur erfundene Verträge (Standard-Datensatz). Wird VOR store.js eingebunden.
(function () {
  var errs = [];
  window.addEventListener('error', function (e) { errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  localStorage.clear();
  window.addEventListener('load', function () {
    nav('fixkosten');
    // nav() zeichnet die Seite verzögert → warten, bis die Karte da ist (max. 5 s)
    var t0 = Date.now();
    (function warte() {
      if (!$('fk-deadlines').children.length && Date.now() - t0 < 5000) return setTimeout(warte, 50);
      try { run(); } catch (e) { errs.push(e.message); }
      var pre = document.createElement('pre'); pre.id = 'out';
      pre.textContent = JSON.stringify({ pass: errs.length === 0, info: 'Formular und Liste bedient', errors: errs });
      document.body.appendChild(pre);
    })();
  });
  function $(id) { return document.getElementById(id); }
  function soll(name, ok, info) { if (!ok) errs.push(name + (info !== undefined ? ' [' + info + ']' : '')); }
  function iso(days) { var d = new Date(); d.setDate(d.getDate() + days); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function namen() { return [].map.call(document.querySelectorAll('#fk-deadlines .fk-row-name'), function (e) { return e.textContent; }).join(); }
  function neu(name, frist) { fkOpenNew(); $('mfk-name').value = name; $('mfk-amount').value = '10'; $('mfk-cancel').value = frist; fkSave(); }
  function id(name) { return FP.Store.Recurring.getAll().filter(function (r) { return r.name === name; }).pop().id; }
  function run() {
    soll('Ohne Frist: Hinweis statt leerer Karte', $('fk-deadlines').textContent.indexOf('Noch keine Fristen') >= 0);
    var kids = [].map.call(document.querySelector('.fk-wrap').children, function (e) { return e.id || e.className; });
    soll('Karte steht zwischen Kacheln und Vertragsliste', kids.indexOf('fk-stats') < kids.indexOf('fk-deadlines') && kids.indexOf('fk-deadlines') < kids.indexOf('fk-list'), kids.join());
    neu('Spät', iso(300)); neu('Vorbei', iso(-10)); neu('Bald', iso(20)); neu('Ohne', '');
    soll('Sortierung', namen() === 'Bald,Spät,Vorbei', namen());
    soll('Abstand in Tagen', document.querySelector('#fk-deadlines .fk-dl-in').textContent === 'in 20 Tagen', document.querySelector('#fk-deadlines .fk-dl-in').textContent);
    soll('Vergangene Frist grau markiert', document.querySelectorAll('#fk-deadlines .past').length === 1);
    document.querySelector('#fk-deadlines .fk-dl-row').click();
    soll('Antippen öffnet den Vertrag mit seiner Frist', $('m-fk').classList.contains('open') && $('mfk-name').value === 'Bald' && $('mfk-cancel').value === iso(20));
    soll('„Frist entfernen“ sichtbar', $('mfk-cancel-del').style.display !== 'none');
    $('mfk-cancel').value = iso(400); fkSave();
    soll('Ändern sortiert neu', namen() === 'Spät,Bald,Vorbei', namen());
    $('mfks-id').value = id('Spät');
    FP.Store.Recurring.split(id('Spät'), FP.currentMonthStr() === '01.' + new Date().getFullYear() ? '02.' + new Date().getFullYear() : FP.currentMonthStr(), 20); fkRender();
    soll('Nach Preisänderung weiter genau ein Eintrag', namen() === 'Spät,Bald,Vorbei', namen());
    fkOpenEdit(id('Spät'));
    soll('Neue Fassung zeigt die Frist im Formular', $('mfk-cancel').value === iso(300), $('mfk-cancel').value);
    $('mfk-cancel-del').click();
    soll('Entfernen gilt erst mit Speichern', namen() === 'Spät,Bald,Vorbei' && $('mfk-cancel-del').style.display === 'none');
    fkSave();
    soll('Entfernt', namen() === 'Bald,Vorbei', namen());
    fkOpenNew(); soll('Neues Formular startet ohne alte Frist', $('mfk-cancel').value === ''); closeM('m-fk');
    for (var i = 1; i <= 5; i++) neu('Mehr' + i, iso(30 + i));
    soll('Höchstens 5 Zeilen', document.querySelectorAll('#fk-deadlines .fk-dl-row').length === 5);
    document.querySelector('#fk-deadlines .fk-dl-more').click();
    soll('„Alle anzeigen“', document.querySelectorAll('#fk-deadlines .fk-dl-row').length === 7);
  }
})();

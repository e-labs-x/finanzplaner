/**
 * FinanzPlaner — Ruhestandsrechner (Rechenteil)
 * =============================================
 * Reine Funktionen: kein DOM, kein Store, kein Speicherzugriff. Eingabe ist ein Objekt, Ausgabe ist ein Objekt.
 * Läuft unverändert in der Seite, im Web Worker und in Node. Wird VOR store.js geladen.
 *
 * Hier liegen auch Steuertarif, Besteuerungs-/Ertragsanteil und Beitragssätze. store.js ruft sie von hier auf (keine Kopie).
 * KEINE privaten Zahlen in dieser Datei (öffentliches Repo) — alles Persönliche kommt über die Eingabe.
 *
 * Alle Beträge in heutiger Kaufkraft, außer Vertragsrenten (Euro des Auszahlungsjahres).
 * Zeitpunkte sind ganze Monate: monat(2040, 3) = März 2040. Nie mit Dezimaljahren rechnen — Rundungsfehler
 * verschieben sonst Renten und Studienkosten um einen Monat.
 */
var FPRuhestand = (function () {
  'use strict';

  // ═════════════════════════════════════════════════════════════
  // GESETZLICHE WERTE — jährlich prüfen (jaehrliche_pruefung.md)
  // ═════════════════════════════════════════════════════════════

  // Einkommensteuer, Grundtarif § 32a Abs. 1 EStG „ab dem Veranlagungszeitraum 2026“ (gesetze-im-internet.de, geprüft 01.01.2027).
  // Gilt vorerst auch 2027: Das Einkommensteuerreformgesetz 2027 ist noch nicht beschlossen.
  // Bei der jährlichen Prüfung ALLE Zahlen der Formel tauschen, nicht nur den Grundfreibetrag.
  function einkommensteuer(zvE, isSplit) {
    if (isSplit) return 2 * einkommensteuer(zvE / 2, false);
    if (zvE <= 0)       return 0;
    if (zvE <= 17799)  { var y = (zvE - 12348) / 10000; return y <= 0 ? 0 : (914.51 * y + 1400) * y; }
    if (zvE <= 69878)  { var z = (zvE - 17799) / 10000; return (173.10 * z + 2397) * z + 1034.87; }
    if (zvE <= 277825)   return 0.42 * zvE - 11135.63;
    return 0.45 * zvE - 19470.38;
  }

  // Besteuerungsanteil § 22 Nr. 1 S. 3 a) aa) EStG nach Wachstumschancengesetz 2024 (Dezimalbruch):
  //   2005→50%, +2%/Jahr bis 2020 (80%), 2021/22 +1%/Jahr (81/82%),
  //   ab 2023 +0,5%/Jahr (2023=82,5%, 2026=84%) → 100% erst 2058.
  function besteuerungsanteil(jahr) {
    return jahr >= 2058 ? 1.0
         : jahr >= 2023 ? Math.min(1.0, 0.825 + (jahr - 2023) * 0.005)
         : jahr >= 2021 ? 0.80 + (jahr - 2020) * 0.01
         : jahr >  2005 ? Math.min(0.80, 0.50 + (jahr - 2005) * 0.02)
         : 0.50;
  }

  // Ertragsanteil privater Renten § 22 Nr. 1 S. 3 a) bb) EStG in % nach Alter bei Rentenbeginn (geprüft 29.12.2026).
  // Eingabefeld beginnt bei 50; jünger wird wie 50 gerechnet, älter als 77 wie 77.
  function ertragsanteil(alter) {
    var T = [[50,30],[52,29],[53,28],[54,27],[56,26],[57,25],[58,24],[59,23],[61,22],[62,21],[63,20],[64,19],[66,18],
             [67,17],[68,16],[70,15],[71,14],[73,13],[74,12],[75,11]];
    var t = T.find(function (x) { return alter <= x[0]; });
    return t ? t[1] : 10;
  }

  // R13: Zentrale Wahrheitsquelle der Sozialversicherungswerte, Stand 2027 (geprüft 01.01.2027; Rechengrößen: BGBl. 2026 I Nr. 387).
  // Nie zusätzlich in den Nutzerdaten speichern, sonst rechnet die App nach dem Jahreswechsel mit alten Werten weiter. Der kassenindividuelle KV-Zusatzbeitrag
  // steht NICHT hier, sondern in retirement.assumptions.kvZusatzbeitrag (vom Nutzer änderbar).
  var SV_SAETZE = {
    kvAllgemein:             14.6,    // allg. KV-Beitragssatz § 241 SGB V (%)
    kvErmaessigt:            14.0,    // ohne Krankengeld § 243 SGB V (%)
    kvBbgMonat:              6375,    // Beitragsbemessungsgrenze KV/PV 2027 (€/Monat)
    kvMindestBmg:            1376.67, // Mindestgrundlage freiwillig Versicherte § 240 Abs. 4 SGB V (1/3 Bezugsgröße, €/Monat)
    famGrenze:               590,     // Einkommensgrenze Familienversicherung § 10 SGB V (1/7 Bezugsgröße, €/Monat)
    famZuschlag:             0.025,   // Zuschlag für mitversicherte Partner ab 2028 (GKV-Beitragssatzstabilisierungsgesetz, geprüft 02.11.2026)
    famZuschlagPv:           0.0052,  // dasselbe in der Pflegeversicherung ab 2028, § 55c SGB XI (BGBl. 2026 I Nr. 438)
    famZuschlagAb:           2028,
    famZuschlagKindBis:      12,      // kein Zuschlag, solange ein Kind jünger ist
    pvBasis:                 3.6,     // PV-Basissatz § 55 SGB XI (%)
    pvKinderlosZuschlag:     0.9,     // Zuschlag für Kinderlose ab 23 J. (%), seit 2027 (BGBl. 2026 I Nr. 438)
    pvKindAbschlag:          0.25,    // Abschlag je Kind ab dem 2., max. bis 5. Kind (%)
    kvFreibetragBav:         206.5,   // Freibetrag Versorgungsbezüge § 226 SGB V (1/20 Bezugsgröße, €/Monat)
    werbungskostenPauschale: 102,     // § 9a Abs. 1 Nr. 3 EStG (€/Jahr, pro Person)
    sonderausgabenPauschale: 36,      // § 10c EStG (€/Jahr, pro Person)
    rvMindestbeitrag:        117.74,  // freiwillige Rentenversicherung (€/Monat) = 18,6 % von 633 €
    rvMindestPunkteJahr:     0.142,   // 12 × 633 € / 53.452 € Durchschnittsentgelt
    minijobGrenze:           633,     // Geringfügigkeitsgrenze § 8 SGB IV (€/Monat)
    durchschnittsentgelt:    53452,   // vorläufig 2027, Anlage 1 SGB VI (€/Jahr)
    bbgRvJahr:               106200,  // Beitragsbemessungsgrenze Rentenversicherung 2027 (€/Jahr)
    rentenwert:              42.52,   // seit 01.07.2026 (BGBl. 2026 I Nr. 178), ändert sich jeden Juli; nur Vorgabe, der Nutzer kann ihn ändern
    werbungskostenArbeit:    1230,    // § 9a EStG (€/Jahr)
  };

  // PV-Beitragssatz nach Kinderzahl (§ 55 SGB XI) als Dezimalbruch.
  // 0 K=4,5 / 1=3,6 / 2=3,35 / 3=3,10 / 4=2,85 / 5+=2,60 (%)
  function pvSatzNachKindern(kinderAnzahl) {
    var k = kinderAnzahl || 0;
    if (k === 0) return (SV_SAETZE.pvBasis + SV_SAETZE.pvKinderlosZuschlag) / 100;
    var abschlaege = Math.min(Math.max(0, k - 1), 4);  // ab 2. Kind, max. bis 5. Kind
    return (SV_SAETZE.pvBasis - abschlaege * SV_SAETZE.pvKindAbschlag) / 100;
  }

  // Versorgungsfreibetrag § 19 Abs. 2 EStG (Anteil, Höchstbetrag, Zuschlag) nach Jahr des Versorgungsbeginns.
  // 2026: 12,8 % / 960 € / 288 €; sinkt jährlich um 0,4 Punkte / 30 € / 9 € bis 0 im Jahr 2058.
  function versorgungsfreibetrag(jahr) {
    var n = Math.min(32, Math.max(0, 2058 - jahr));
    return { satz: 0.004 * n, max: 30 * n, zuschlag: 9 * n };
  }

  // Grobe Schätzungen aus dem Nettolohn (kleine bis mittlere Löhne): Brutto = Netto × 1,32, davon 18 % Vorsorgeaufwendungen
  function bruttoAusNetto(netto) { return netto <= SV_SAETZE.minijobGrenze ? netto : netto * 1.32; }
  function zvEAusNetto(netto) {
    return netto <= SV_SAETZE.minijobGrenze ? 0 : Math.max(0, bruttoAusNetto(netto) * 12 * 0.82 - SV_SAETZE.werbungskostenArbeit);
  }
  // Nebenjob: über der Minijob-Grenze krankenversichert, Rentenpunkte aus dem Brutto
  function jobAusNetto(netto) {
    return { kvPflicht: netto > SV_SAETZE.minijobGrenze, punkteJahr: bruttoAusNetto(netto) * 12 / SV_SAETZE.durchschnittsentgelt };
  }

  // Annahmen für laufende Kapitalerträge, die die Krankenkasse bei freiwillig Versicherten mitzählt
  var ZINS_NOMINAL = 0.025, BASISZINS = 0.032, VORAB_FAKTOR = 0.7, TEILFREI = 0.30, ABGELTUNG = 0.26375;

  // ═════════════════════════════════════════════════════════════
  // VORBEREITUNG — aus der Eingabe alles ableiten, was nicht vom Zufall abhängt
  // ═════════════════════════════════════════════════════════════

  function monat(jahr, m) { return jahr * 12 + m - 1; }
  function jahrVon(mo) { return Math.floor(mo / 12); }

  /**
   * Eingabe e:
   *  start          Monat des ersten Rechenschritts (monat(jahr, m))
   *  personen       [ich, partner?] je:
   *     geburt        Geburtsmonat; geboren am Ersten: Vormonat angeben (dann gilt das Alter schon als erreicht)
   *     arbeitsende   Alter in Jahren; der Monat danach ist der erste ohne Gehalt
   *     netto, zvE    nur Partner: Nettolohn im Monat, zu versteuerndes Einkommen im Jahr
   *     rente         { punkte, stand (Monat nach dem Stichtag), punkteJahr, rentenwert, beginn (Alter), regelalter,
   *                     abschlagsfrei (45 Jahre), freiwillig (Mindestbeiträge bis zur Rente),
   *                     versichertSeit, kinderzeitBis (Monate; prüfen 35 Jahre Wartezeit, sonst Beginn mit Regelalter) }
   *     vertraege     [{ art: 'pension'|'bav'|'ruerup'|'privat', betrag (Euro/Monat im Auszahlungsjahr), ab (Monat),
   *                     dynamik (z. B. 0.01), alterBeginn (für 'privat') }]
   *  splitting      gemeinsame Veranlagung
   *  kinder         [Geburtsmonat]       studium { kosten (€/Monat), jahre }
   *  ausgaben       €/Monat ab dem Aufhören
   *  sparen         { jahr (€ bis zum Aufhören), anteilTagesgeld (0–1) }
   *  vermoegen      { tagesgeld, depot, einstand }   anteilIch: Anteil der Kapitalerträge auf den eigenen Namen (0–1)
   *  auto           { betrag, alle, ab, bis } | null      erbe { betrag, jahr } | null
   *  nebenjob       { netto, bis (Alter), punkteJahr, kvPflicht } | null
   *  krise          Anteil, um den die Ausgaben sinken, solange Aktien mehr als 20 % unter ihrem Hoch stehen
   *  zusatzbeitrag  KV-Zusatzbeitrag in %
   *  annahmen       { aktienReal, aktienVol, cashReal, inflation } als Dezimalbruch
   */
  function vorbereiten(e) {
    var ich = person(e.personen[0], e.nebenjob), partner = e.personen[1] ? person(e.personen[1], null) : null;
    var juengster = partner ? Math.max(ich.geburt, partner.geburt) : ich.geburt;
    var kinder = e.kinder || [];
    var v = {
      e: e, ich: ich, partner: partner, personen: partner ? [ich, partner] : [ich], stop: ich.ende,
      schluss: monat(jahrVon(juengster) + 96, 1),                    // bis Ende des Jahres, in dem der Jüngere 95 wird
      zusatz: (e.zusatzbeitrag != null ? e.zusatzbeitrag : 2.9) / 100,
      kinder: kinder,
      juengstesKind: kinder.length ? Math.max.apply(null, kinder) : null,
      studium: e.studium && e.studium.kosten > 0 ? kinder.map(function (g) {
        var von = studienbeginn(g);
        return [von, von + Math.round(e.studium.jahre * 12)];
      }) : [],
      anteilIch: e.anteilIch != null ? e.anteilIch : 1,
    };
    v.jahre = jahrVon(v.schluss - 1) - jahrVon(e.start) + 1;
    v.brueckeZiel = brueckenBedarf(v);
    return v;
  }

  // Einschulung mit 6 (Geburtstag bis Juni im selben Jahr, sonst im nächsten), 13 Schuljahre, Studium ab Oktober
  function studienbeginn(geburt) {
    return monat(jahrVon(geburt) + (geburt % 12 < 6 ? 6 : 7) + 13, 10);
  }

  function person(p, job) {
    var r = p.rente, ende = p.geburt + Math.round(p.arbeitsende * 12) + 1;
    var regel = r.regelalter || 67;
    var beginnAlter = r.beginn, beginn = p.geburt + Math.round(beginnAlter * 12) + 1;
    if (r.versichertSeit != null && beginnAlter < regel) {
      var zeit = Math.max(Math.min(ende, beginn), r.kinderzeitBis || 0) - r.versichertSeit;
      if (zeit < 35 * 12) { beginnAlter = regel; beginn = p.geburt + Math.round(regel * 12) + 1; }
    }
    var abstand = Math.round((regel - beginnAlter) * 12);
    var faktor = abstand > 0 ? (r.abschlagsfrei ? 1 : 1 - 0.003 * abstand) : 1 - 0.005 * abstand;   // § 77 SGB VI
    var jobEnde = job ? Math.max(ende, Math.min(p.geburt + Math.round(job.bis * 12) + 1, beginn)) : ende;
    var freiwMonate = r.freiwillig ? Math.max(0, beginn - jobEnde) : 0;
    var punkte = r.punkte + r.punkteJahr * Math.max(0, Math.min(ende, beginn) - r.stand) / 12
               + SV_SAETZE.rvMindestPunkteJahr * freiwMonate / 12
               + (job ? (job.punkteJahr || 0) * (jobEnde - ende) / 12 : 0);
    return {
      geburt: p.geburt, ende: ende, beginn: beginn, beginnAlter: beginnAlter, jobEnde: jobEnde, freiwillig: !!r.freiwillig,
      punkte: punkte, faktor: faktor, grv: punkte * r.rentenwert * faktor, grvAnteil: besteuerungsanteil(jahrVon(beginn)),
      netto: p.netto || 0, zvE: p.zvE || 0,
      vertraege: (p.vertraege || []).map(function (x) {
        var j = jahrVon(x.ab);
        return { art: x.art, betrag: x.betrag, ab: x.ab, dynamik: x.dynamik || 0,
                 steuerAnteil: x.art === 'ruerup' ? besteuerungsanteil(j) : x.art === 'privat' ? ertragsanteil(x.alterBeginn) / 100 : 1 };
      }),
      vfb: versorgungsfreibetrag(jahrVon(p.vertraege && p.vertraege.reduce(function (a, x) {
        return x.art === 'pension' ? Math.min(a, x.ab) : a; }, Infinity) || 0)),
    };
  }

  // Renten einer Person in Monat m, in heutiger Kaufkraft (preis = Preisniveau gegenüber heute)
  function renten(p, m, preis) {
    var o = { grv: m >= p.beginn ? p.grv : 0, pension: 0, bav: 0, privat: 0, frei: 0 };
    o.frei = o.grv * p.grvAnteil;                                    // steuerpflichtiger Teil außer pension/bav
    for (var i = 0; i < p.vertraege.length; i++) {
      var x = p.vertraege[i];
      if (m < x.ab) continue;
      var b = x.betrag * (x.dynamik ? Math.pow(1 + x.dynamik, Math.floor((m - x.ab) / 12)) : 1) / preis;
      if (x.art === 'pension') o.pension += b;
      else if (x.art === 'bav') o.bav += b;
      else { o.privat += b; o.frei += b * x.steuerAnteil; }
    }
    o.vertraege = o.pension + o.bav + o.privat;
    return o;
  }

  // Zu versteuerndes Einkommen im Jahr aus den Renten einer Person (kv = Kassenbeitrag im Monat)
  function rentenZvE(p, o, kv) {
    var pj = o.pension * 12;
    var pension = Math.max(0, pj - Math.min(p.vfb.satz * pj, p.vfb.max) - p.vfb.zuschlag - SV_SAETZE.werbungskostenPauschale);
    return o.frei * 12 + pension + o.bav * 12 - kv * 12;
  }

  // Zielgröße fürs Tagesgeld beim Aufhören: Lücke bis zur gesetzlichen Rente + 1 Jahr (feste Inflation, ohne Zufall)
  function brueckenBedarf(v) {
    var e = v.e, s = 0, kv = SV_SAETZE.kvMindestBmg * ((SV_SAETZE.kvErmaessigt) / 100 + v.zusatz + pvSatz(v, v.stop));
    function lohn(m) { return v.partner && m < v.partner.ende ? v.partner.netto : 0; }
    for (var m = v.stop; m < v.ich.beginn; m++) {
      var preis = Math.pow(1 + e.annahmen.inflation, (m - e.start) / 12);
      s += Math.max(0, e.ausgaben + kv + (v.ich.freiwillig && m >= v.ich.jobEnde ? SV_SAETZE.rvMindestbeitrag : 0)
                       - lohn(m) - 0.9 * renten(v.ich, m, preis).vertraege);
    }
    return s + 12 * Math.max(0, e.ausgaben - lohn(v.ich.beginn));
  }

  // Abschlag gilt bis einschließlich des Monats, in dem ein Kind 25 wird; wer Kinder hatte, zahlt nie den Kinderlosenzuschlag
  function pvSatz(v, m) {
    if (!v.kinder.length) return pvSatzNachKindern(0);
    var n = 0;
    for (var i = 0; i < v.kinder.length; i++) if (m <= v.kinder[i] + 300) n++;
    return pvSatzNachKindern(Math.max(1, n));
  }

  // ═════════════════════════════════════════════════════════════
  // EIN VERLAUF — Monatsschritte bis zum Schluss
  // ═════════════════════════════════════════════════════════════

  /**
   * v = vorbereiten(e). z = null: fester Verlauf mit den mittleren Annahmen.
   * Sonst Zufallszahlen { werte, ab }: je Jahr vier Normalwerte (Aktien, Inflation, Zinsen, frei).
   * nurOb = true: bricht beim ersten fehlenden Euro ab (nur für die Frage „reicht es?“).
   */
  function verlauf(v, z, nurOb) {
    var e = v.e, A = e.annahmen, ich = v.ich, pa = v.partner, S = SV_SAETZE;
    var cash = e.vermoegen.tagesgeld, akt = e.vermoegen.depot, basis = e.vermoegen.einstand;
    var infl = A.inflation, aR = A.aktienReal, cR = A.cashReal, preis = 1, idx = 1, hoch = 1;
    var mInfl = 1, mAkt = 1, mCash = 1, aktBeiStop = null, beiStop = null, leerAb = null, zeilen = [], y = null, jahr = null, zi = z ? z.ab : 0;
    var steuerLohn = pa ? steuer(0, pa.zvE) : 0;

    function neuesJahr(J) {
      if (z) {
        aR = Math.exp(Math.log(1 + A.aktienReal) + A.aktienVol * z.werte[zi]) - 1;   // Median = Erwartung
        infl = Math.max(-0.01, A.inflation + 0.012 * z.werte[zi + 1]);
        cR = A.cashReal + 0.01 * z.werte[zi + 2];
        zi += 4;                                                     // vierter Wert bleibt frei (im Bericht: Anleihen)
      }
      mInfl = Math.pow(1 + infl, 1 / 12); mAkt = Math.pow(1 + aR, 1 / 12); mCash = Math.pow(1 + cR, 1 / 12);
      y = { jahr: J, tagesgeld: 0, depot: 0, sparen: 0, lohnPartner: 0, nebenjob: 0, grv: 0, grvPartner: 0, vertraege: 0, betrieb: 0, vertraegePartner: 0, betriebPartner: 0, erbe: 0, rv: 0,
            ausgaben: 0, studium: 0, auto: 0, kv: 0, steuer: 0, kapSteuer: 0, entnahme: 0, saldo: 0, krisenMonate: 0 };
      zeilen.push(y);
    }
    function steuer(a, b) { return e.splitting ? einkommensteuer(Math.max(0, a + b), true) : einkommensteuer(a, false) + einkommensteuer(b, false); }
    // Verkauf aus dem Depot; liefert, was netto noch fehlt. Abgeltungsteuer nur auf den Gewinnanteil, 30 % teilfrei.
    function verkaufe(netto) {
      if (akt <= 0) return netto;
      var satz = Math.max(0, 1 - basis / akt) * (1 - TEILFREI) * ABGELTUNG;
      var brutto = Math.min(akt, netto / (1 - satz)), st = brutto * satz;
      y.kapSteuer += st; basis -= basis * (brutto / akt); akt -= brutto;
      return Math.max(0, netto - (brutto - st));
    }
    function umschichten(netto) { if (netto > 0) cash += netto - verkaufe(netto); }
    function bezahle(betrag, m) {
      var c = Math.min(cash, betrag); cash -= c;
      if (betrag > c && verkaufe(betrag - c) > 1 && leerAb === null) leerAb = m;
    }

    for (var m = e.start; m < v.schluss; m++) {
      var J = jahrVon(m), mon = m % 12;
      if (J !== jahr) { jahr = J; neuesJahr(J); }
      preis *= mInfl; basis /= mInfl; akt *= mAkt; cash *= mCash;
      idx *= mAkt; if (idx > hoch) hoch = idx;

      // Brücke in den drei Jahren vor dem Aufhören schrittweise aufbauen
      if (mon === 0 && m < v.stop && J >= jahrVon(v.stop) - 2) {
        var ziel = v.brueckeZiel * (J - jahrVon(v.stop) + 3) / 3;
        if (cash < ziel) umschichten(Math.min(ziel - cash, akt * 0.9));
      }
      if (e.auto && e.auto.betrag > 0 && mon === 3 && J >= e.auto.ab && J <= e.auto.bis && (J - e.auto.ab) % e.auto.alle === 0) {
        y.auto += e.auto.betrag; y.saldo -= e.auto.betrag; if (m >= v.stop) y.entnahme += e.auto.betrag;
        bezahle(e.auto.betrag, m);
      }
      if (e.erbe && J === e.erbe.jahr && mon === 0) { cash += e.erbe.betrag; y.erbe = e.erbe.betrag; y.saldo += e.erbe.betrag; }

      if (m < v.stop) {
        var sp = e.sparen.jahr / 12, spC = sp * (e.sparen.anteilTagesgeld || 0);
        cash += spC; akt += sp - spC; basis += sp - spC; y.sparen += sp; y.saldo += sp;
      } else {
        if (aktBeiStop === null) { aktBeiStop = akt; beiStop = cash + akt; }
        var aus = e.ausgaben, ein = 0, i;
        if (idx < 0.8 * hoch) { aus -= e.ausgaben * (e.krise || 0); y.krisenMonate++; }
        for (i = 0; i < v.studium.length; i++) if (m >= v.studium[i][0] && m < v.studium[i][1]) { aus += e.studium.kosten; y.studium += e.studium.kosten; }
        var paArbeitet = !!pa && m < pa.ende, jobAktiv = !!e.nebenjob && m < ich.jobEnde;
        if (jobAktiv) { ein += e.nebenjob.netto; y.nebenjob += e.nebenjob.netto; }
        if (paArbeitet) { ein += pa.netto; y.lohnPartner += pa.netto; }

        var pv = pvSatz(v, m), kvHalb = (S.kvAllgemein / 100 + v.zusatz) / 2, kvVoll = S.kvAllgemein / 100 + v.zusatz;
        var satzFreiw = S.kvErmaessigt / 100 + v.zusatz + pv;
        var kvRentner = function (o) {                               // Krankenversicherung der Rentner
          var vb = o.pension + o.bav;
          return o.grv * (kvHalb + pv) + Math.max(0, vb - S.kvFreibetragBav) * kvVoll + (vb > S.kvFreibetragBav ? vb * pv : 0);
        };
        var r = renten(ich, m, preis), kv;
        var kapital = v.anteilIch * (cash * ZINS_NOMINAL + akt * BASISZINS * VORAB_FAKTOR * (1 - TEILFREI)) / 12;
        if (m >= ich.beginn) kv = kvRentner(r);
        else if (jobAktiv && e.nebenjob.kvPflicht) kv = 0;           // Arbeitnehmeranteil steckt im Nettolohn
        else kv = Math.min(S.kvBbgMonat, Math.max(S.kvMindestBmg, r.vertraege + kapital)) * satzFreiw;
        if (ich.freiwillig && m < ich.beginn && !jobAktiv) { aus += S.rvMindestbeitrag; y.rv += S.rvMindestbeitrag; }

        var zPartner = 0;
        if (pa && !paArbeitet) {
          var rp = renten(pa, m, preis), kvP = 0;
          if (m >= pa.beginn) kvP = kvRentner(rp);
          else if (rp.vertraege > S.famGrenze) kvP = Math.max(S.kvMindestBmg, rp.vertraege) * satzFreiw;
          else if (J >= S.famZuschlagAb && !(v.juengstesKind !== null && m <= v.juengstesKind + S.famZuschlagKindBis * 12))
            kv += (S.famZuschlag + S.famZuschlagPv) * (m < ich.beginn ? Math.max(S.kvMindestBmg, r.vertraege + kapital) : r.grv + r.pension + r.bav);
          ein += rp.grv + rp.vertraege; y.grvPartner += rp.grv; y.vertraege += rp.vertraege; y.vertraegePartner += rp.vertraege; y.betriebPartner += rp.pension + rp.bav; y.kv += kvP; ein -= kvP;
          zPartner = rentenZvE(pa, rp, kvP) - S.sonderausgabenPauschale;
        } else if (pa) zPartner = pa.zvE - S.sonderausgabenPauschale;
        var st = Math.max(0, steuer(rentenZvE(ich, r, kv) - S.sonderausgabenPauschale, zPartner) - (paArbeitet ? steuerLohn : 0)) / 12;

        ein += r.grv + r.vertraege - kv - st;
        y.grv += r.grv; y.vertraege += r.vertraege; y.betrieb += r.pension + r.bav; y.kv += kv; y.steuer += st; y.ausgaben += aus;
        var bedarf = aus - ein; y.saldo -= bedarf;
        if (bedarf > 0) { y.entnahme += bedarf; bezahle(bedarf, m); } else cash -= bedarf;

        // Im Januar Tagesgeld auf zwei Jahresbedarfe auffüllen — nicht nach schlechten Börsenjahren
        if (mon === 0) {
          var soll = 2 * Math.max(0, e.ausgaben * 12 - (r.grv + r.vertraege) * 12 * 0.8 - (paArbeitet ? pa.netto * 12 : 0));
          if (cash < soll && akt > 0 && (!z || aR > 0 || akt >= aktBeiStop * 0.85)) umschichten(Math.min(soll - cash, akt * 0.95));
        }
        if (mon === 0 && m === v.stop && cash < v.brueckeZiel) umschichten(Math.min(v.brueckeZiel - cash, akt * 0.9));
      }
      if (nurOb && leerAb !== null) return { leerAb: leerAb };
      y.tagesgeld = cash; y.depot = akt;
    }
    return { zeilen: zeilen, leerAb: leerAb, beiStop: beiStop, ende: cash + akt };
  }

  // ═════════════════════════════════════════════════════════════
  // VIELE VERLÄUFE — „Geld reicht in X von 100 Fällen“
  // ═════════════════════════════════════════════════════════════

  // Zufallszahlen vorab ziehen: feste Folge je Startwert, damit Vergleiche nicht zittern
  function zufall(v, n, startwert) {
    var s = (startwert || 7) >>> 0, werte = new Float64Array(n * v.jahre * 4);
    function u() {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (var i = 0; i < werte.length; i++) { var a = u() || 1e-12, b = u(); werte[i] = Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }
    return werte;
  }

  // Quote (0–1), Monate, in denen das Geld ausging (aufsteigend), mittleres Vermögen beim Aufhören und je Jahr das Band schlecht/mittel/gut (10 %, 50 %, 90 % der Verläufe)
  function simulieren(e, n, startwert) {
    var v = vorbereiten(e), w = zufall(v, n, startwert), ok = 0, i, k, werte = [], leer = [], stop = new Float64Array(n);
    for (k = 0; k < v.jahre; k++) werte.push(new Float64Array(n));
    for (i = 0; i < n; i++) {
      var r = verlauf(v, { werte: w, ab: i * v.jahre * 4 });
      if (r.leerAb === null) ok++; else leer.push(r.leerAb);
      stop[i] = r.beiStop;
      for (k = 0; k < v.jahre; k++) werte[k][i] = r.zeilen[k].tagesgeld + r.zeilen[k].depot;
    }
    var j0 = jahrVon(e.start);
    stop.sort(); leer.sort(function (a, b) { return a - b; });
    return { quote: ok / n, leer: leer, beiStop: stop[Math.floor(0.5 * (n - 1))], band: werte.map(function (a, k) {
      a.sort();
      function q(x) { return a[Math.floor(x * (n - 1))]; }
      return { jahr: j0 + k, schlecht: q(0.1), mittel: q(0.5), gut: q(0.9) };
    }) };
  }

  // Höchste Ausgaben im Monat (auf 50 € abgerundet), bei denen das Geld in mindestens ziel (0–1) der Fälle reicht
  function sichereAusgaben(e, n, startwert, ziel) {
    var w = null, erlaubt = Math.floor(n * (1 - (ziel || 0.9)) + 1e-9);
    function reicht(ausgaben) {
      var v = vorbereiten(Object.assign({}, e, { ausgaben: ausgaben })), fehl = 0;
      if (!w) w = zufall(v, n, startwert);
      for (var i = 0; i < n; i++) if (verlauf(v, { werte: w, ab: i * v.jahre * 4 }, true).leerAb !== null && ++fehl > erlaubt) return false;
      return true;
    }
    var lo = 0, hi = 80;                                             // in Schritten von 50 €
    while (hi < 2000 && reicht(hi * 50)) { lo = hi; hi *= 2; }
    if (lo === 0 && !reicht(0)) return 0;
    while (hi - lo > 1) { var mi = (lo + hi) >> 1; if (reicht(mi * 50)) lo = mi; else hi = mi; }
    return lo * 50;
  }

  // Ein Rechenauftrag der Oberfläche: immer 1.000 Verläufe mit derselben Zufallsfolge, „sicher“ = reicht in 90 von 100 Fällen
  function auftrag(a) {
    if (a.art === 'sicher') return sichereAusgaben(a.e, 1000, 7, 0.9);
    var r = simulieren(a.e, 1000, 7), v = vorbereiten(a.e);
    r.zeilen = verlauf(v, null).zeilen; r.stop = v.stop;
    return r;
  }

  return {
    auftrag: auftrag,
    einkommensteuer: einkommensteuer, besteuerungsanteil: besteuerungsanteil, ertragsanteil: ertragsanteil,
    versorgungsfreibetrag: versorgungsfreibetrag, zvEAusNetto: zvEAusNetto, jobAusNetto: jobAusNetto, SV_SAETZE: SV_SAETZE, pvSatzNachKindern: pvSatzNachKindern,
    monat: monat, studienbeginn: studienbeginn, vorbereiten: vorbereiten,
    verlauf: function (e) { return verlauf(vorbereiten(e), null); },
    simulieren: simulieren, sichereAusgaben: sichereAusgaben,
  };
})();
// Als Hintergrund-Rechner (Web Worker) geladen: Aufträge { nr, art, e } annehmen, { nr, wert } zurückgeben
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  self.onmessage = function (m) { self.postMessage({ nr: m.data.nr, wert: FPRuhestand.auftrag(m.data) }); };
if (typeof module !== 'undefined' && module.exports) module.exports = FPRuhestand;

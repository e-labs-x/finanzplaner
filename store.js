/**
 * FinanzPlaner v2 — Store & Calculator
 * =====================================
 * SCHICHT 1: Store     — Laden, Speichern, Migrieren, Validieren
 * SCHICHT 2: Calculator — Alle Berechnungen, kein UI-Code
 *
 * Kein Tab, keine UI-Referenz. Reine Logik.
 */

'use strict';

// ═══════════════════════════════════════════════════════════════
// KONSTANTEN
// ═══════════════════════════════════════════════════════════════

const FP_VERSION = '12.2.0';
const STORE_VERSION    = 6;
const LS_KEY           = 'finanzplaner_v3';
const BACKUP_KEY       = 'finanzplaner_v3_backups';
const MAX_AUTO_BACKUPS = 5;
const FREIBETRAG_EINZEL    = 1000;
const FREIBETRAG_GEMEINSAM = 2000;

// Monats-Kürzel DE
const MONATE_KURZ = ['Jan','Feb','Mär','Apr','Mai','Jun',
                     'Jul','Aug','Sep','Okt','Nov','Dez'];
const MONATE_LANG = ['Januar','Februar','März','April','Mai','Juni',
                     'Juli','August','September','Oktober','November','Dezember'];

// ═══════════════════════════════════════════════════════════════
// DEFAULT-DATEN
// ═══════════════════════════════════════════════════════════════

function createDefaultStore() {
  const now = new Date().toISOString();
  return {
    meta: {
      version:      STORE_VERSION,
      appVersion:   FP_VERSION,
      created:      now,
      lastModified: now,
      deviceId:     generateId('dev'),
    },

    // ── Personen ──
    persons: [
      {
        id:        'person_1',
        name:      'Person 1',
        birthDate: '',             // Bitte eintragen
        isPrimary: true,
        gender:    'm',
      },
      {
        id:        'person_2',
        name:      'Partner',
        birthDate: '',             // Bitte eintragen
        isPrimary: false,
        // R14: kein isActive — der Partner wird allein über settings.partnerEnabled aktiviert
        gender:    null,
      },
    ],

    // ── Kategorien ──
    // parentId:null = Hauptkategorie, parentId:'cat_xxx' = Unterkategorie
    categories: [
      // ── Notwendig (Hauptkategorien) ──
      { id:'cat_lebensmittel',  name:'Lebensmittel',     parentId:null,       group:'fixkosten', color:'var(--green)', hidden:false, sortOrder:1,  source:'system' },
      { id:'cat_wohnung',       name:'Wohnung',          parentId:null,       group:'fixkosten', color:'var(--cat-violet)', hidden:false, sortOrder:2,  source:'system' },
      { id:'cat_steuer',        name:'Steuer',           parentId:null,       group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:3,  source:'system' },
      // Auto als Gruppe
      { id:'cat_auto',          name:'Auto & Mobilität', parentId:null,       group:'fixkosten', color:'var(--cat-cyan)', hidden:false, sortOrder:4,  source:'system' },
      { id:'cat_tanken',        name:'Tanken',           parentId:'cat_auto', group:'fixkosten', color:'var(--cat-cyan)', hidden:false, sortOrder:41, source:'system' },
      { id:'cat_autowaesche',   name:'Autowäsche',       parentId:'cat_auto', group:'fixkosten', color:'var(--cat-teal)', hidden:false, sortOrder:42, source:'system' },
      { id:'cat_autoteile',     name:'Auto-Teile',       parentId:'cat_auto', group:'fixkosten', color:'var(--amber)', hidden:false, sortOrder:43, source:'system' },
      { id:'cat_parken',        name:'Parken',           parentId:'cat_auto', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:44, source:'system' },
      { id:'cat_reinigung',     name:'Reinigung',        parentId:'cat_auto', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:45, source:'system' },

      // ── Freizeit & Lifestyle (Hauptkategorien) ──
      { id:'cat_restaurant',    name:'Restaurant',       parentId:null,       group:'freizeit',  color:'var(--amber)', hidden:false, sortOrder:10, source:'system' },
      { id:'cat_kaffee',        name:'Kaffee',           parentId:null,       group:'freizeit',  color:'var(--purple)', hidden:false, sortOrder:11, source:'system' },
      { id:'cat_kleidung',      name:'Kleidung',         parentId:null,       group:'freizeit',  color:'var(--cat-pink)', hidden:false, sortOrder:12, source:'system' },
      { id:'cat_urlaub',        name:'Urlaub',           parentId:null,       group:'freizeit',  color:'var(--cat-blue)', hidden:false, sortOrder:13, source:'system' },
      { id:'cat_geschenke',     name:'Geschenke',        parentId:null,       group:'freizeit',  color:'var(--cat-pink)', hidden:false, sortOrder:14, source:'system' },
      { id:'cat_gesundheit',    name:'Gesundheit',       parentId:null,       group:'freizeit',  color:'var(--red)', hidden:false, sortOrder:15, source:'system' },
      { id:'cat_friseur',       name:'Friseur',          parentId:null,       group:'freizeit',  color:'var(--cat-orange)', hidden:false, sortOrder:16, source:'system' },
      { id:'cat_weiterbildung', name:'Weiterbildung',    parentId:null,       group:'freizeit',  color:'var(--cat-cyan)', hidden:false, sortOrder:17, source:'system' },
      { id:'cat_lotto',         name:'Lotto',            parentId:null,       group:'freizeit',  color:'var(--cat-lime)', hidden:false, sortOrder:18, source:'system' },
      // Streaming als Gruppe
      { id:'cat_abos',          name:'Streaming & Abo',  parentId:null,       group:'freizeit',  color:'var(--cat-red)', hidden:false, sortOrder:19, source:'system' },
      { id:'cat_amazon',        name:'Amazon Prime',     parentId:'cat_abos', group:'freizeit',  color:'var(--cat-orange)', hidden:false, sortOrder:191,source:'system' },
      { id:'cat_netflix',       name:'Netflix',          parentId:'cat_abos', group:'freizeit',  color:'var(--cat-red)', hidden:false, sortOrder:192,source:'system' },
      { id:'cat_youtube',       name:'YouTube Premium',  parentId:'cat_abos', group:'freizeit',  color:'var(--cat-red)', hidden:false, sortOrder:193,source:'system' },
      { id:'cat_appletv',       name:'Apple TV',         parentId:'cat_abos', group:'freizeit',  color:'var(--cat-slate)', hidden:false, sortOrder:194,source:'system' },
      { id:'cat_icloud',        name:'iCloud',           parentId:'cat_abos', group:'freizeit',  color:'var(--cat-blue)', hidden:false, sortOrder:195,source:'system' },

      { id:'cat_sim_gps',       name:'SIM GPS',          parentId:null,       group:'fixkosten', color:'var(--cat-cyan)', hidden:false, sortOrder:20, source:'system' },
      { id:'cat_sonstiges',     name:'Sonstiges',        parentId:null,       group:'freizeit',  color:'var(--cat-slate)', hidden:false, sortOrder:99, source:'system' },

      // Fixkosten-only Kategorien (showInInput:false → erscheinen nicht in der Eingabe-Leiste)
      { id:'fk_versicherungen', name:'Versicherungen',     parentId:null,                group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:50,  source:'system', showInInput:false },
      { id:'fk_kfz_vers',       name:'KFZ-Versicherung',   parentId:'fk_versicherungen', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:501, source:'system', showInInput:false },
      { id:'fk_haftpflicht',    name:'Haftpflicht',        parentId:'fk_versicherungen', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:502, source:'system', showInInput:false },
      { id:'fk_hausrat',        name:'Hausrat',            parentId:'fk_versicherungen', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:503, source:'system', showInInput:false },
      { id:'fk_leben_bu',       name:'Leben / BU',         parentId:'fk_versicherungen', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:504, source:'system', showInInput:false },
      { id:'fk_pkv',            name:'Krankenversicherung',parentId:'fk_versicherungen', group:'fixkosten', color:'var(--cat-slate)', hidden:false, sortOrder:505, source:'system', showInInput:false },
      { id:'fk_kredite',        name:'Kredite & Leasing',  parentId:null,                group:'fixkosten', color:'var(--red)',       hidden:false, sortOrder:60,  source:'system', showInInput:false },
      { id:'fk_kredit',         name:'Kredit / Rate',      parentId:'fk_kredite',        group:'fixkosten', color:'var(--red)',       hidden:false, sortOrder:601, source:'system', showInInput:false },
      { id:'fk_leasing',        name:'Leasing',            parentId:'fk_kredite',        group:'fixkosten', color:'var(--red)',       hidden:false, sortOrder:602, source:'system', showInInput:false },
      { id:'fk_kfz_steuer',     name:'KFZ-Steuer',         parentId:'cat_auto',          group:'fixkosten', color:'var(--cat-cyan)', hidden:false, sortOrder:46,  source:'system', showInInput:false },
      { id:'fk_kfz_hu',         name:'HU / TÜV',           parentId:'cat_auto',          group:'fixkosten', color:'var(--cat-cyan)', hidden:false, sortOrder:47,  source:'system', showInInput:false },
    ],

    // ── Objekte / Projekte ──
    objects: [],

    // ── Transaktionen ──
    transactions: [],

    // ── Wiederkehrende Ausgaben (v2.0: ersetzt fixedCosts) ──
    // type: 'fixed' | 'variable' | 'savings' (Rücklage)
    // Kein autoGenerate mehr — alle können per generateRecurring() gebucht werden
    // source auf Transaktionen: 'recurring', recurringId: id dieser Vorlage
    recurring: [],

    // ── Gehalt ──
    salary: { person_1: {}, person_2: {} },

    // ── Sparplan ──
    savingsPlans: [],

    // ── Assets ──
    assets: [],

    // ── Freistellungsaufträge ──
    freistellungsauftraege: [],

    // ── Weitere Einnahmen (v5): Kindergeld, Steuererstattung … — zählen zum Haushaltseinkommen ──
    // { id, name, amount, personId:'gemeinsam'|'person_1'|'person_2', kind:'monatlich'|'einmalig',
    //   validFrom:'MM.JJJJ', validUntil:'MM.JJJJ'|null (einmalig: = validFrom), note, createdAt }
    incomes: [],

    // ── Kontoauszug-Import (v6): jede geprüfte Bankzeile, übernommen oder ausgelassen ──
    // { id: Fingerabdruck, key: Empfänger-Schlüssel, status:'taken'|'skipped', categoryId|null, at, date }
    // Merkt sich die Entscheidung → eine Zeile erscheint nie zweimal in der Prüfliste.
    importLog: [],
    // Rückgängig gemachte Import-Läufe { id: batch, at, fps:[Fingerabdrücke] } — Liste, Merge per id
    importUndone: [],

    // ── Rentenplanung ──
    retirement: {
      assumptions: {
        version:            1,
        inflationRate:      2.3,
        expectedReturn:     6.0,
        safeWithdrawalRate: 3.5,
        currency:           'EUR',
        kvZusatzbeitrag:    2.9,            // durchschn. Zusatzbeitrag 2026 (BMG 10.11.2025), jährlich prüfen
        familienversicherungGrenze: 565,    // § 10 Abs. 1 Nr. 5 SGB V (1/7 Bezugsgröße 2026 = 3.955/7), jährlich prüfen
        gkvMindestBmg:      1318.33,        // § 240 Abs. 4 SGB V (1/3 Bezugsgröße 2026 = 3.955/3), jährlich prüfen
        durchschnittsentgelt: 51944,        // § 69 SGB VI, vorläufiges Durchschnittsentgelt 2026, jährlich prüfen
        bbgRvJahr:          101400,         // BBG Rentenversicherung 2026 (8.450 €/Monat), jährlich prüfen
      },
      profiles: {
        person_1: {
          targetRetirementAge:          63,
          regularRetirementAge:         67,
          monthlyExpenseInRetirement:   4000,
          gesetzlicheRente: {
            currentEntgeltpunkte:       0,
            dataDate:                   '',
            estimatedNewPointsPerYear:  1.8,
            rentenwertWest:             40.79,
            region:                     'west',
            zugangsfaktorOverride:      null,
          },
          direktzusage: {
            employer:              'Arbeitgeber GmbH',
            monthlyAmountAtStart:  0,
            startAge:              63,
            dynamicPct:            0,
            guaranteed:            true,
            note:                  '',
          },
          ruerupRente: {
            provider:              '',
            monthlyAmountAtStart:  0,
            startAge:              67,
            dynamicPct:            0,
            currentValue:          0,
            dataDate:              '',
            note:                  '',
          },
          weitereRentenversicherungen: [],
          sonstigeEinkommen:           [],
          erbimmobilie: { enabled:false, inJahren:15, wert:250000, modus:'verkauf', miete:900, instandPct:1.5 },
          ausgabenOverride: null,
          kvStatus:                    'gkv',
        },
        person_2: {
          targetRetirementAge:          63,
          regularRetirementAge:         67,
          monthlyExpenseInRetirement:   0,
          gesetzlicheRente: {
            currentEntgeltpunkte:       0,
            dataDate:                   '',
            estimatedNewPointsPerYear:  1.5,
            rentenwertWest:             40.79,
            region:                     'west',
            zugangsfaktorOverride:      null,
          },
          direktzusage:                { employer:'', monthlyAmountAtStart:0, startAge:63, dynamicPct:0, guaranteed:false, note:'' },
          ruerupRente:                 { provider:'', monthlyAmountAtStart:0, startAge:67, dynamicPct:0, currentValue:0, rentenfaktor:0, autoCalc:true, linkedAge:true, dataDate:'', note:'' },
          weitereRentenversicherungen: [],
          sonstigeEinkommen:           [],
          erbimmobilie: { enabled:false, inJahren:15, wert:250000, modus:'verkauf', miete:900, instandPct:1.5 },
          ausgabenOverride: null,
          kvStatus:                    'gkv',
        },
      },
      scenarios: [
        {
          id:        'sz_basis',
          name:      'Basis',
          createdAt: new Date().toISOString(),
          overrides: { inflationRate:2.3 },
          classReturns: { etf:7.0, aktie:7.0, fonds:7.0, geldmarkt:2.5, tagesgeld:2.0, girokonto:0.0, espp:7.0, rsu:7.0 },
          isPinned:  true,
        },
        {
          id:        'sz_pessimistisch',
          name:      'Pessimistisch',
          createdAt: new Date().toISOString(),
          overrides: { inflationRate:3.5 },
          classReturns: { etf:4.0, aktie:4.0, fonds:4.0, geldmarkt:1.0, tagesgeld:0.5, girokonto:0.0, espp:4.0, rsu:4.0 },
          isPinned:  false,
        },
        {
          id:        'sz_optimistisch',
          name:      'Optimistisch',
          createdAt: new Date().toISOString(),
          overrides: { inflationRate:1.8 },
          classReturns: { etf:9.0, aktie:9.0, fonds:9.0, geldmarkt:3.5, tagesgeld:3.0, girokonto:0.0, espp:9.0, rsu:9.0 },
          isPinned:  false,
        },
        {
          id:        'sz_stresstest',
          name:      'Stresstest',
          createdAt: new Date().toISOString(),
          overrides: { inflationRate:4.0 },
          classReturns: { etf:1.0, aktie:1.0, fonds:1.0, geldmarkt:0.5, tagesgeld:0.5, girokonto:0.0, espp:1.0, rsu:1.0 },
          isPinned:  false,
        },
      ],
    },

    // ── Inflation ──
    inflation: {
      2001:2.0, 2002:1.4, 2003:1.0, 2004:1.7, 2005:1.5, 2006:1.6,
      2007:2.3, 2008:2.6, 2009:0.4, 2010:1.1, 2011:2.1, 2012:2.0,
      2013:1.5, 2014:0.9, 2015:0.3, 2016:0.5, 2017:1.8, 2018:1.9,
      2019:1.4, 2020:0.5, 2021:3.1, 2022:6.9, 2023:5.9, 2024:2.2,
      2025:2.3, 2026:2.1,
    },

    // ── Budget ──
    budget: { fixPct:50, freiPct:30, sparPct:20 },
    categoryBudgets: {},

    // ── Währungen (Kurs = Einheiten Fremdwährung pro 1 EUR) ──
    currencies: [
      { code:'USD', name:'US-Dollar',           symbol:'$',   rate:1.08,  active:true  },
      { code:'GBP', name:'Brit. Pfund',          symbol:'£',   rate:0.86,  active:true  },
      { code:'CHF', name:'Schweizer Franken',    symbol:'Fr.', rate:0.94,  active:true  },
      { code:'JPY', name:'Japan. Yen',           symbol:'¥',   rate:160.0, active:false },
      { code:'TRY', name:'Türkische Lira',       symbol:'₺',   rate:38.5,  active:false },
      { code:'PLN', name:'Poln. Zloty',          symbol:'zł',  rate:4.25,  active:false },
      { code:'SEK', name:'Schwed. Krone',        symbol:'kr',  rate:11.5,  active:false },
      { code:'NOK', name:'Norw. Krone',          symbol:'kr',  rate:11.8,  active:false },
      { code:'DKK', name:'Dän. Krone',           symbol:'kr',  rate:7.46,  active:false },
      { code:'CAD', name:'Kanad. Dollar',        symbol:'C$',  rate:1.48,  active:false },
      { code:'AUD', name:'Austral. Dollar',      symbol:'A$',  rate:1.65,  active:false },
      { code:'AED', name:'Dirham (VAE)',          symbol:'د.إ', rate:3.97,  active:false },
      { code:'HUF', name:'Ungar. Forint',        symbol:'Ft',  rate:405.0, active:false },
      { code:'CZK', name:'Tschech. Krone',       symbol:'Kč',  rate:25.3,  active:false },
    ],

    // ── Papierkorb (30 Tage, dann auto-gelöscht) ──
    trash: [],

    // ── Einstellungen ──
    settings: {
      currency:        'EUR',
      locale:          'de-DE',
      dateFormat:      'DD.MM.YYYY',
      theme:           'auto',
      partnerEnabled:  false,
      steuerlicheVeranlagung: 'gemeinsam',
      kinder: {
        anzahl:          0,
        kind1Alter:      0,
        kind2Alter:      0,
        kind3Alter:      0,
        ausbildungKosten: 800,
        ausbildungDauer:  4,
      },
      azureSync: {
        enabled:  false,
        autoSync: true,
        blobUrl:  null,
        lastSync: null,
        lastETag: null,
      },
      deletedSystemCats: [],
    },

    // ── ESPP (Employee Stock Purchase Plan) ──
    espp: {
      settings: {
        ticker:           '',     // Aktien-Ticker für Alpha Vantage GLOBAL_QUOTE
        rabatt:           15,     // % Rabatt auf Kaufkurs
        eurUsdKurs:       1.10,   // EUR/USD Kursannahme
        aktuellerKursUsd: null,   // aktueller Marktpreis (überschreibt Kaufkurs im Depotwert)
        grenzsteuersatz:  42,     // % Grenzsteuersatz
        rabattFreibetrag: 2000,   // §8 Abs. 3 EStG — Freibetrag pro Jahr
      },
      zyklen: [],
    },

    // ── App-Log (max. 200 Einträge, älteste werden verdrängt) ──
    log: [],
  };
}

// ═══════════════════════════════════════════════════════════════
// HILFSFUNKTIONEN
// ═══════════════════════════════════════════════════════════════

function generateId(prefix) {
  const ts  = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 7);
  return `${prefix || 'id'}_${ts}_${rnd}`;
}

/** Datum-Format DD.MM.YYYY → Date-Objekt */
function parseDate(str) {
  if (!str) return null;
  // Format MM.YYYY (Monat.Jahr)
  const m1 = str.match(/^(\d{2})\.(\d{4})$/);
  if (m1) {
    const mon = parseInt(m1[1]), yr = parseInt(m1[2]);
    if (mon < 1 || mon > 12 || yr < 1900 || yr > 2200) return null;
    return new Date(yr, mon - 1, 1);
  }
  // Format DD.MM.YYYY
  const m2 = str.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (m2) {
    const day = parseInt(m2[1]), mon = parseInt(m2[2]), yr = parseInt(m2[3]);
    if (mon < 1 || mon > 12 || day < 1 || day > 31 || yr < 1900 || yr > 2200) return null;
    const d = new Date(yr, mon - 1, day);
    if (d.getMonth() !== mon - 1) return null; // ungültiges Datum (z.B. 31.02.)
    return d;
  }
  return null;
}

/** Aktuelles Monat als MM.YYYY */
function currentMonthStr() {
  const d = new Date();
  return String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
}

/** Alle Monate von MM.YYYY bis MM.YYYY als Array */
// ── Vorlagen-Regel (Paket 3, 18.10.2026) ─────────────────────────────────────
// EINE Antwort auf „welche Vorlage gilt in Monat M?" — Generierung, Bereinigung, Fixkosten-Liste
// und Migration fragen nur diese Funktionen. Serie = Vorlagenname + Objekt (nie der Buchungsname).
// Vorrang: späterer Start > längere Laufzeit (offen schlägt befristet) > höhere id. Damit gibt es
// pro Serie und Monat genau einen Gewinner, auch bei gleichem Startmonat.
const RECURRING_TYPES = ['fixed', 'variable', 'savings'];

function recMonthNum(mmyyyy) {
  const m = /^(\d{1,2})\.(\d{4})$/.exec(String(mmyyyy || ''));
  if (!m || +m[1] < 1 || +m[1] > 12) return 0;   // 0 = ungültig (z. B. Monat 13)
  return parseInt(m[2]) * 12 + parseInt(m[1]);
}
function monthStrFromNum(n) {
  const y = Math.floor((n - 1) / 12), m = ((n - 1) % 12) + 1;
  return String(m).padStart(2, '0') + '.' + y;
}
// Weitere Einnahmen: gilt der Eintrag im Monat mit der Nummer n?
const INCOME_KINDS   = ['monatlich', 'einmalig'];
const INCOME_PERSONS = ['gemeinsam', 'person_1', 'person_2'];
function incomeActiveIn(e, n) {
  const from = recMonthNum(e && e.validFrom);
  if (!from || n < from) return false;
  const to = e.kind === 'einmalig' ? from : (e.validUntil ? recMonthNum(e.validUntil) : Infinity);
  return n <= to;
}
// ── Buchung → Person (v6). Fehlt das Feld (Altstand, Fixkosten-Generierung), ist es Person 1. ──
const TX_PERSONS = ['person_1', 'person_2'];
function txPerson(t) { return (t && t.personId === 'person_2') ? 'person_2' : 'person_1'; }

// ── Kontoauszug-Import (v6): reine Funktionen ohne Zustand ──
// 64-Bit-Hash (cyrb53) → stabiler Fingerabdruck einer Bankzeile. Gleiche Zeile = gleiche id auf jedem Gerät.
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}
// Bytes → Text. ING liefert Windows-1252 („Ums\xe4tze“); UTF-8 wird erkannt, falls die Bank umstellt.
function bankDecode(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s;
  try { s = new TextDecoder('utf-8', { fatal: true }).decode(u8); }
  catch (e) { s = new TextDecoder('windows-1252').decode(u8); }
  return s.replace(/^﻿/, '');
}
function csvSplit(line, sep) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === sep) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function deNum(s) {
  const t = String(s == null ? '' : s).trim().replace(/\./g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
function deDateToISO(s) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s || '').trim());
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return null;
  return m[3] + '-' + m[2] + '-' + m[1];
}
// ING-CSV („Umsätze“ → Export) lesen. Wirft bei fremdem Format — nie halb lesen.
function parseIngCsv(text) {
  const lines = String(text || '').split(/\r?\n/);
  const meta = {};
  let hi = -1;
  for (let i = 0; i < lines.length; i++) {
    const c = csvSplit(lines[i], ';').map(x => x.trim());
    if (c[0] === 'Buchung' && c.includes('Betrag')) { hi = i; break; }
    if (c.length >= 2 && c[0]) meta[c[0]] = c[1];
  }
  if (hi < 0 || !meta.IBAN) throw new Error('Das ist kein ING-Kontoauszug. Erwartet wird die CSV-Datei aus „Umsätze → Exportieren“.');
  const head = csvSplit(lines[hi], ';').map(x => x.trim());
  const iB = head.indexOf('Buchung'), iP = head.findIndex(h => /^Auftraggeber/.test(h)), iT = head.indexOf('Buchungstext'),
        iV = head.indexOf('Verwendungszweck'), iS = head.indexOf('Saldo'), iA = head.indexOf('Betrag');
  if ([iB, iP, iT, iV, iS, iA].some(i => i < 0)) throw new Error('Unbekannter Spaltenaufbau der CSV-Datei – hat die ING das Format geändert?');
  const rows = [];
  for (let i = hi + 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const c = csvSplit(lines[i], ';');
    if (c.length !== head.length) throw new Error('Zeile ' + (i + 1) + ' hat ' + c.length + ' statt ' + head.length + ' Spalten.');
    const date = deDateToISO(c[iB]), amount = deNum(c[iA]), saldo = deNum(c[iS]);
    if (!date || !Number.isFinite(amount) || !Number.isFinite(saldo)) throw new Error('Zeile ' + (i + 1) + ': Datum oder Betrag nicht lesbar.');
    rows.push({ line: i + 1, date, party: c[iP].trim(), text: c[iT].trim(), purpose: c[iV].trim(), saldo, amount });
  }
  if (!rows.length) throw new Error('Die Datei enthält keine Umsätze.');
  // Kontostand-Kette: Saldo nach Zeile i minus Betrag = Saldo nach der älteren Zeile (Sortierung: neueste zuerst)
  let gaps = 0;
  for (let i = 0; i < rows.length - 1; i++) if (Math.abs(r2(rows[i].saldo - rows[i].amount) - rows[i + 1].saldo) > 0.005) gaps++;
  const iban = String(meta.IBAN || '').replace(/\s/g, '').toUpperCase();
  const acctKey = cyrb53('iban|' + iban);
  // Fingerabdruck: Konto + Buchungsdatum + Betrag + Saldo danach (+ Zählung bei exakt gleichen Zeilen).
  // Ändert sich bei keinem späteren Export → derselbe Umsatz bekommt immer dieselbe id.
  const seen = {};
  rows.forEach(r => {
    const base = acctKey + '|' + r.date + '|' + r.amount.toFixed(2) + '|' + r.saldo.toFixed(2);
    seen[base] = (seen[base] || 0) + 1;
    r.fp = 'ing' + cyrb53(base + '|' + seen[base]);
  });
  return { bank: 'ING', account: { key: acctKey, last4: iban.slice(-4), name: meta.Kontoname || '', owner: meta.Kunde || '', period: meta.Zeitraum || '' }, rows, gaps };
}
// Empfänger-Schlüssel: gleiche Firma = gleicher Schlüssel, auch wenn ING den Namen leicht anders schreibt
// („PayPal Europe S.a.r.l.“ / „PayPal (Europe) S.a r.l.“). Bei Zahlungsdienstleistern (Adyen) steht der Händler im Zweck.
const BANK_STOP = new Set(['GMBH', 'MBH', 'CO', 'KG', 'AG', 'SE', 'UG', 'EUROPE', 'DEUTSCHLAND', 'GERMANY', 'PAYMENTS', 'SAGT',
  'DANKE', 'DANK', 'VIELEN', 'DER', 'DIE', 'DAS', 'FUR', 'FUER', 'THE', 'CIE', 'SCA', 'SARL', 'VISA', 'TREUHAND',
  'SERVICEGESELLSCHAFT', 'HAFTUNGSBESCHRANKT', 'AKTIENGESELLSCHAFT']);
function bankWords(s) { return String(s || '').toUpperCase().split(/[^A-ZÄÖÜß]+/).filter(w => w.length >= 3 && !BANK_STOP.has(w)); }
function bankPartyKey(r) {
  const P = String(r.party || r.text || '').toUpperCase().replace(/^VISA\s+/, '').split('*')[0];
  let w = bankWords(P);
  if (/^ADYEN/.test(P)) { const v = bankWords(r.purpose); if (v.length) w = v; }
  return w.slice(0, 2).join(' ') || P.trim() || String(r.text || '').toUpperCase();
}
function bankPartyLabel(r) {
  const P = String(r.party || '').replace(/^VISA\s+/i, '').split('*')[0].trim();
  if (/^adyen/i.test(P) && r.purpose) return r.purpose.split('/')[0].trim().slice(0, 40);
  return P || r.text || 'Unbekannt';
}
// Stichwort-Vorschläge für die ERSTE Zuordnung (danach lernt der Import aus den eigenen Entscheidungen).
// Drogerie zählt bei uns als Lebensmittel (Nutzerangabe 10.11.2026).
const BANK_HINTS = [
  [/DROGERIE|ROSSMANN|\bDM\b|MUELLER DROG|REWE|EDEKA|ALDI|LIDL|PENNY|NETTO|KAUFLAND|TEGUT|KONZUM|BINGO/, 'Lebensmittel'],
  [/LUFTHANSA|EUROWINGS|RYANAIR|CONDOR|WIZZ|EASYJET/, 'Flug'],
  [/APOTHEKE|ZAHN|PRAXIS|ARZT|KLINIK/, 'Gesundheit'],
  [/MCDONALD|BURGER KING|KFC|RESTAURANT|PIZZ/, 'Essen & Trinken'],
  [/H\+M|ZARA|SHEIN|LIMANGO|DEICHMANN|SHOE4YOU|DECATHLON|PRIMARK|ESCHUHE|SPORTDEAL/, 'Kleidung'],
  [/ARAL|SHELL|ESSO|\bJET\b|TOTALENERGIES/, 'Tanken'],
  [/FRISEUR/, 'Friseur'],
];

// Monatsstände einer Anlage chronologisch (nicht als Text: "01.2027" < "12.2026" wäre falsch).
// Überall gilt „letzter Eintrag = aktueller Stand" — das hält nur, wenn diese Sortierung immer gilt:
// beim Laden, bei addSnapshot und beim Sync-Merge.
function sortSnapshots(snaps) {
  if (Array.isArray(snaps)) snaps.sort((a, b) => recMonthNum(a && a.date) - recMonthNum(b && b.date));
  return snaps;
}

function recurringSeriesKey(r) { return (r.name || '') + '\u0001' + (r.objectId || ''); }
function recurringCovers(r, n) {
  const from = recMonthNum(r.validFrom);
  if (!from || n < from) return false;
  return !r.validUntil || n <= recMonthNum(r.validUntil);
}
function _recPriority(a, b) {   // < 0 → a hat Vorrang
  const fa = recMonthNum(a.validFrom), fb = recMonthNum(b.validFrom);
  if (fa !== fb) return fb - fa;
  const ua = a.validUntil ? recMonthNum(a.validUntil) : Infinity;
  const ub = b.validUntil ? recMonthNum(b.validUntil) : Infinity;
  if (ua !== ub) return ub > ua ? 1 : -1;
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}
// Liefert owner(rec, monatsNum) → die geltende Vorlage der Serie von rec in diesem Monat (oder null)
function recurringOwnerIndex(list) {
  const bySeries = {};
  (list || []).forEach(r => { const k = recurringSeriesKey(r); (bySeries[k] = bySeries[k] || []).push(r); });
  Object.values(bySeries).forEach(arr => arr.sort(_recPriority));
  return function owner(rec, n) {
    const arr = bySeries[recurringSeriesKey(rec)] || [];
    for (const r of arr) if (recurringCovers(r, n)) return r;
    return null;
  };
}

// ── „Kündbar bis“ (18.12.2026) ───────────────────────────────────────────────
// Die Frist gehört zum VERTRAG (= Serie), nicht zu einer Fassung. Gespeichert als zwei freiwillige Felder an
// den Vorlagen: cancelBy ('JJJJ-MM-TT' oder null = entfernt) + cancelByAt (Zeitpunkt der Änderung). Es gilt immer
// der jüngste Eintrag der Serie — egal, welche Fassung ihn trägt. Deshalb übersteht die Frist ↕, ein 🗑 einer
// Fassung und ein ↕ auf einem Gerät mit alter App. Fehlt das Feld: keine Frist → keine Migration, STORE_VERSION
// bleibt 6 (bei 7 könnte eine alte App nicht mehr laden, ihr Konfliktdialog ließe nur „Lokal“ = Überschreiben zu).
function validDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m || +m[1] < 2000 || +m[1] > 2099) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
function _deadlineTs(r) { return (r && Date.parse(r.cancelByAt)) || 0; }
// Geltende Frist der Serie von rec: { date: 'JJJJ-MM-TT'|null, at: ISO|null }
function recurringDeadline(list, rec) {
  const key = recurringSeriesKey(rec);
  let best = null;
  (list || []).forEach(r => {
    if (recurringSeriesKey(r) === key && _deadlineTs(r) > _deadlineTs(best)) best = r;
  });
  return best ? { date: validDay(best.cancelBy) ? best.cancelBy : null, at: best.cancelByAt } : { date: null, at: null };
}
// Sync-Merge je Vorlage: die jüngere Änderung gewinnt — auch „entfernt“ (cancelBy null)
function mergeDeadline(target, other) {
  if (target && other && _deadlineTs(other) > _deadlineTs(target)) {
    target.cancelBy = other.cancelBy || null;
    target.cancelByAt = other.cancelByAt;
  }
  return target;
}

// ── Ruhestandsplan (29.12.2026) ─────────────────────────────────────────────
// Freiwillige Angaben zur Rente in retirement.plan = { werte:{feld:wert}, at:{feld:ISO-Zeit} }. Jedes Feld hat seine
// eigene Änderungszeit; beim Zusammenführen gewinnt je Feld die jüngere. mergePlan hängt nur vom Inhalt ab, nicht davon,
// welche Seite „Server“ ist (a,b = b,a; mehrfach = einmal) — verloren geht eine Änderung nur durch eine spätere am
// SELBEN Feld. Entfernt = null mit Zeit, nie ein fehlendes Feld. Fehlt der Plan: Verhalten wie ohne → keine Migration,
// STORE_VERSION bleibt 6 (Begründung wie bei „Kündbar bis“). Lesen nur über Retirement.value(), schreiben nur über
// Retirement.updatePlan().
//   kind1Geb…kind3Geb    'MM.JJJJ'  Geburtsmonat (ersetzt settings.kinder.kindNAlter, das nicht mitwächst)
//   depotAus:<Anlage-id> true       Anlage zählt nicht für die Rente (z. B. Kinderdepot)
//   p1Stop, p2Stop / p1Rente, p2Rente   Alter: Arbeitsende / Beginn der gesetzlichen Rente (unabhängig vom alten Regler)
//   p1Versichert, p2Versichert 'MM.JJJJ' · sparenJahr € · sparenTagesgeld % · umschichtung € · p2Netto €/Monat · krise %
//   ausgaben €/Monat (Haushalt, ersetzt die Werte je Person) · rendite, inflation %   (rendite = Aktien über der Inflation)
//   auto {betrag,alle,ab,bis} · erbe {betrag,jahr} · job {netto,bis}   je EIN Feld, damit nie ein halbes Auto entsteht
function planValid(key, v) {
  if (/^kind[1-3]Geb$/.test(key)) {
    const m = /^(0[1-9]|1[0-2])\.(\d{4})$/.exec(String(v || ''));
    return !!m && +m[2] >= 1950 && +m[2] <= new Date().getFullYear();
  }
  if (/^depotAus:.+/.test(key)) return v === true;
  const zahl = (x, von, bis) => typeof x === 'number' && isFinite(x) && x >= von && x <= bis;
  const jahr = x => zahl(x, 2020, 2120) && Number.isInteger(x);
  const nur = felder => !!v && typeof v === 'object' && Object.keys(v).join() === felder;   // feste Reihenfolge: Vergleich über JSON-Text
  switch (key) {
    case 'p1Stop': case 'p2Stop':             return zahl(v, 40, 75) && v * 2 === Math.round(v * 2);
    case 'p1Rente': case 'p2Rente':           return zahl(v, 63, 72) && v * 2 === Math.round(v * 2);
    case 'p1Versichert': case 'p2Versichert': { const m = /^(0[1-9]|1[0-2])\.(\d{4})$/.exec(String(v || '')); return !!m && +m[2] >= 1950 && +m[2] <= new Date().getFullYear(); }
    case 'sparenJahr': case 'umschichtung':   return zahl(v, 0, 1e7);
    case 'sparenTagesgeld':                   return zahl(v, 0, 100);
    case 'p2Netto':                           return zahl(v, 0, 1e5);
    case 'krise':                             return zahl(v, 0, 50);
    case 'ausgaben':                          return zahl(v, 100, 1e5);
    case 'rendite':                           return zahl(v, -5, 12);
    case 'inflation':                         return zahl(v, 0, 10);
    case 'auto': return nur('betrag,alle,ab,bis') && zahl(v.betrag, 1, 1e6) && zahl(v.alle, 1, 40) && Number.isInteger(v.alle) && jahr(v.ab) && jahr(v.bis) && v.bis >= v.ab;
    case 'erbe': return nur('betrag,jahr') && zahl(v.betrag, 1, 1e8) && jahr(v.jahr);
    case 'job':  return nur('netto,bis') && zahl(v.netto, 1, 1e5) && zahl(v.bis, 40, 75);
  }
  return false;
}
function _planTs(p, key) { return (p && p.at && Date.parse(p.at[key])) || 0; }
function mergePlan(a, b) {
  const out = { werte: {}, at: {} };
  const val = (p, k) => (p.werte && p.werte[k] !== undefined) ? p.werte[k] : null;
  [a, b].forEach(p => {
    if (!p || !p.at || typeof p.at !== 'object') return;
    Object.keys(p.at).forEach(k => {
      const d = _planTs(p, k) - _planTs(out, k);
      // gleiche Zeit: größerer JSON-Text — nur damit beide Geräte dasselbe Ergebnis bekommen
      if (!(k in out.at) || d > 0 || (d === 0 && JSON.stringify(val(p, k)) > JSON.stringify(val(out, k)))) {
        out.werte[k] = val(p, k);
        out.at[k] = p.at[k];
      }
    });
  });
  return out;
}

function monthRange(from, to) {
  const start = parseDate(from);
  const end   = to ? parseDate(to) : new Date();
  if (!start) return [];
  const months = [];
  const cur = new Date(start);
  while (cur <= end) {
    months.push(
      String(cur.getMonth() + 1).padStart(2, '0') + '.' + cur.getFullYear()
    );
    cur.setMonth(cur.getMonth() + 1);
  }
  return months;
}

/** Runde auf 2 Dezimalstellen */
function r2(n) { return Math.round((n || 0) * 100) / 100; }
// Wechselkurse brauchen 4 Stellen: 1,0707 auf 1,07 gerundet verschiebt Dollar-Werte um bis zu 0,5 %
function r4(n) { return Math.round((n || 0) * 10000) / 10000; }

// ═══════════════════════════════════════════════════════════════
// MIGRATION
// ═══════════════════════════════════════════════════════════════

// Bekannte Währungen für Dropdown-Auswahl (code, name, symbol)
const KNOWN_CURRENCIES = [
  { code:'AED', name:'Dirham (VAE)',          symbol:'د.إ' },
  { code:'AFN', name:'Afghan. Afghani',       symbol:'؋'   },
  { code:'ALL', name:'Alban. Lek',            symbol:'L'   },
  { code:'AMD', name:'Armen. Dram',           symbol:'֏'   },
  { code:'ANG', name:'Niederl.-Ant. Gulden',  symbol:'ƒ'   },
  { code:'AOA', name:'Angola. Kwanza',        symbol:'Kz'  },
  { code:'ARS', name:'Argent. Peso',          symbol:'$'   },
  { code:'AUD', name:'Austral. Dollar',       symbol:'A$'  },
  { code:'AWG', name:'Arub. Florin',          symbol:'ƒ'   },
  { code:'AZN', name:'Aserbaidsch. Manat',    symbol:'₼'   },
  { code:'BAM', name:'Bosnisch. Mark',        symbol:'KM'  },
  { code:'BBD', name:'Barbados-Dollar',       symbol:'Bds$'},
  { code:'BDT', name:'Banglade. Taka',        symbol:'৳'   },
  { code:'BGN', name:'Bulgar. Lew',           symbol:'лв'  },
  { code:'BHD', name:'Bahrain. Dinar',        symbol:'BD'  },
  { code:'BIF', name:'Burund. Franc',         symbol:'Fr'  },
  { code:'BMD', name:'Bermuda-Dollar',        symbol:'$'   },
  { code:'BND', name:'Brunei-Dollar',         symbol:'B$'  },
  { code:'BOB', name:'Boliv. Boliviano',      symbol:'Bs.' },
  { code:'BRL', name:'Brasil. Real',          symbol:'R$'  },
  { code:'BSD', name:'Bahama-Dollar',         symbol:'B$'  },
  { code:'BTN', name:'Bhutan. Ngultrum',      symbol:'Nu'  },
  { code:'BWP', name:'Botswana-Pula',         symbol:'P'   },
  { code:'BYN', name:'Weißruss. Rubel',       symbol:'Br'  },
  { code:'BZD', name:'Belize-Dollar',         symbol:'BZ$' },
  { code:'CAD', name:'Kanad. Dollar',         symbol:'C$'  },
  { code:'CDF', name:'Kongoles. Franc',       symbol:'Fr'  },
  { code:'CHF', name:'Schweizer Franken',     symbol:'Fr.' },
  { code:'CLP', name:'Chile. Peso',           symbol:'$'   },
  { code:'CNY', name:'Chines. Yuan',          symbol:'¥'   },
  { code:'COP', name:'Kolumb. Peso',          symbol:'$'   },
  { code:'CRC', name:'Costaric. Colón',       symbol:'₡'   },
  { code:'CUP', name:'Kubani. Peso',          symbol:'$'   },
  { code:'CVE', name:'Kap-Verdisch. Escudo',  symbol:'Esc' },
  { code:'CZK', name:'Tschech. Krone',        symbol:'Kč'  },
  { code:'DJF', name:'Dschibut. Franc',       symbol:'Fr'  },
  { code:'DKK', name:'Dän. Krone',            symbol:'kr'  },
  { code:'DOP', name:'Domin. Peso',           symbol:'RD$' },
  { code:'DZD', name:'Alger. Dinar',          symbol:'DA'  },
  { code:'EGP', name:'Ägypt. Pfund',          symbol:'£'   },
  { code:'ERN', name:'Eritre. Nakfa',         symbol:'Nfk' },
  { code:'ETB', name:'Äthiop. Birr',          symbol:'Br'  },
  { code:'FJD', name:'Fidschi-Dollar',        symbol:'FJ$' },
  { code:'FKP', name:'Falkland-Pfund',        symbol:'£'   },
  { code:'GBP', name:'Brit. Pfund',           symbol:'£'   },
  { code:'GEL', name:'Georg. Lari',           symbol:'₾'   },
  { code:'GHS', name:'Ghana-Cedi',            symbol:'₵'   },
  { code:'GIP', name:'Gibral. Pfund',         symbol:'£'   },
  { code:'GMD', name:'Gamb. Dalasi',          symbol:'D'   },
  { code:'GNF', name:'Guinea. Franc',         symbol:'Fr'  },
  { code:'GTQ', name:'Guatemal. Quetzal',     symbol:'Q'   },
  { code:'GYD', name:'Guyana-Dollar',         symbol:'G$'  },
  { code:'HKD', name:'Hongkong-Dollar',       symbol:'HK$' },
  { code:'HNL', name:'Hondur. Lempira',       symbol:'L'   },
  { code:'HRK', name:'Kroat. Kuna',           symbol:'kn'  },
  { code:'HTG', name:'Haiti. Gourde',         symbol:'G'   },
  { code:'HUF', name:'Ungar. Forint',         symbol:'Ft'  },
  { code:'IDR', name:'Indones. Rupiah',       symbol:'Rp'  },
  { code:'ILS', name:'Israel. Schekel',       symbol:'₪'   },
  { code:'INR', name:'Ind. Rupie',            symbol:'₹'   },
  { code:'IQD', name:'Irak. Dinar',           symbol:'ع.د' },
  { code:'IRR', name:'Iran. Rial',            symbol:'﷼'   },
  { code:'ISK', name:'Island. Krone',         symbol:'kr'  },
  { code:'JMD', name:'Jamaikal. Dollar',      symbol:'J$'  },
  { code:'JOD', name:'Jordan. Dinar',         symbol:'JD'  },
  { code:'JPY', name:'Japan. Yen',            symbol:'¥'   },
  { code:'KES', name:'Kenian. Schilling',     symbol:'KSh' },
  { code:'KGS', name:'Kirg. Som',             symbol:'с'   },
  { code:'KHR', name:'Kambodsch. Riel',       symbol:'៛'   },
  { code:'KMF', name:'Komorian. Franc',       symbol:'Fr'  },
  { code:'KRW', name:'Südkore. Won',          symbol:'₩'   },
  { code:'KWD', name:'Kuwaitisch. Dinar',     symbol:'KD'  },
  { code:'KYD', name:'Cayman-Dollar',         symbol:'CI$' },
  { code:'KZT', name:'Kasachst. Tenge',       symbol:'₸'   },
  { code:'LAK', name:'Laotisch. Kip',         symbol:'₭'   },
  { code:'LBP', name:'Libanesisch. Pfund',    symbol:'L£'  },
  { code:'LKR', name:'Sri-Lanka-Rupie',       symbol:'Rs'  },
  { code:'LRD', name:'Liberian. Dollar',      symbol:'L$'  },
  { code:'LSL', name:'Lesoth. Loti',          symbol:'L'   },
  { code:'LYD', name:'Libyscher Dinar',       symbol:'LD'  },
  { code:'MAD', name:'Marokkan. Dirham',      symbol:'MAD' },
  { code:'MDL', name:'Moldau. Leu',           symbol:'L'   },
  { code:'MGA', name:'Madagass. Ariary',      symbol:'Ar'  },
  { code:'MKD', name:'Mazed. Denar',          symbol:'den' },
  { code:'MMK', name:'Myanmar-Kyat',          symbol:'K'   },
  { code:'MNT', name:'Mongol. Tögrög',        symbol:'₮'   },
  { code:'MOP', name:'Macao. Pataca',         symbol:'P'   },
  { code:'MRU', name:'Mauretan. Ouguiya',     symbol:'UM'  },
  { code:'MUR', name:'Mauritius-Rupie',       symbol:'Rs'  },
  { code:'MVR', name:'Mald. Rufiyaa',         symbol:'Rf'  },
  { code:'MWK', name:'Malawi-Kwacha',         symbol:'MK'  },
  { code:'MXN', name:'Mexik. Peso',           symbol:'$'   },
  { code:'MYR', name:'Malays. Ringgit',       symbol:'RM'  },
  { code:'MZN', name:'Mosambik. Metical',     symbol:'MT'  },
  { code:'NAD', name:'Namibia-Dollar',        symbol:'N$'  },
  { code:'NGN', name:'Nigeria. Naira',        symbol:'₦'   },
  { code:'NIO', name:'Nicarag. Córdoba',      symbol:'C$'  },
  { code:'NOK', name:'Norw. Krone',           symbol:'kr'  },
  { code:'NPR', name:'Nepal. Rupie',          symbol:'Rs'  },
  { code:'NZD', name:'Neuseel. Dollar',       symbol:'NZ$' },
  { code:'OMR', name:'Oman. Rial',            symbol:'ر.ع.'},
  { code:'PAB', name:'Panama. Balboa',        symbol:'B/.' },
  { code:'PEN', name:'Peruanisch. Sol',       symbol:'S/.' },
  { code:'PGK', name:'Papua-Neuguinea-Kina',  symbol:'K'   },
  { code:'PHP', name:'Philipp. Peso',         symbol:'₱'   },
  { code:'PKR', name:'Pakist. Rupie',         symbol:'Rs'  },
  { code:'PLN', name:'Poln. Zloty',           symbol:'zł'  },
  { code:'PYG', name:'Paragua. Guaraní',      symbol:'₲'   },
  { code:'QAR', name:'Katar. Riyal',          symbol:'ر.ق' },
  { code:'RON', name:'Rumän. Leu',            symbol:'lei' },
  { code:'RSD', name:'Serb. Dinar',           symbol:'din' },
  { code:'RUB', name:'Russ. Rubel',           symbol:'₽'   },
  { code:'RWF', name:'Ruand. Franc',          symbol:'Fr'  },
  { code:'SAR', name:'Saudi. Riyal',          symbol:'ر.س' },
  { code:'SBD', name:'Salomon. Dollar',       symbol:'SI$' },
  { code:'SCR', name:'Seychell. Rupie',       symbol:'Rs'  },
  { code:'SDG', name:'Sudan. Pfund',          symbol:'£'   },
  { code:'SEK', name:'Schwed. Krone',         symbol:'kr'  },
  { code:'SGD', name:'Singap. Dollar',        symbol:'S$'  },
  { code:'SHP', name:'St.-Helena-Pfund',      symbol:'£'   },
  { code:'SLL', name:'Sierra-Leon. Leone',    symbol:'Le'  },
  { code:'SOS', name:'Somalia. Schilling',    symbol:'Sh'  },
  { code:'SRD', name:'Surinam. Dollar',       symbol:'$'   },
  { code:'STN', name:'São-tom. Dobra',        symbol:'Db'  },
  { code:'SVC', name:'El-Salvador. Colón',    symbol:'¢'   },
  { code:'SYP', name:'Syrisch. Pfund',        symbol:'£'   },
  { code:'SZL', name:'Swasil. Lilangeni',     symbol:'L'   },
  { code:'THB', name:'Thail. Baht',           symbol:'฿'   },
  { code:'TJS', name:'Tadschik. Somoni',      symbol:'SM'  },
  { code:'TMT', name:'Turkmenis. Manat',      symbol:'T'   },
  { code:'TND', name:'Tunesisch. Dinar',      symbol:'DT'  },
  { code:'TOP', name:'Tonga. Paʻanga',        symbol:'T$'  },
  { code:'TRY', name:'Türkische Lira',        symbol:'₺'   },
  { code:'TTD', name:'Trinid. Dollar',        symbol:'TT$' },
  { code:'TWD', name:'Taiwan-Dollar',         symbol:'NT$' },
  { code:'TZS', name:'Tansania. Schilling',   symbol:'Sh'  },
  { code:'UAH', name:'Ukrain. Hrywnja',       symbol:'₴'   },
  { code:'UGX', name:'Uganda. Schilling',     symbol:'Sh'  },
  { code:'USD', name:'US-Dollar',             symbol:'$'   },
  { code:'UYU', name:'Uruguay. Peso',         symbol:'$U'  },
  { code:'UZS', name:'Usbek. Sum',            symbol:'лв'  },
  { code:'VES', name:'Venezuel. Bolívar',     symbol:'Bs.S'},
  { code:'VND', name:'Vietnam. Dong',         symbol:'₫'   },
  { code:'VUV', name:'Vanuatu. Vatu',         symbol:'Vt'  },
  { code:'WST', name:'Samoa. Tala',           symbol:'T'   },
  { code:'XAF', name:'CFA-Franc (Zentral)',   symbol:'Fr'  },
  { code:'XCD', name:'Ostkarib. Dollar',      symbol:'EC$' },
  { code:'XOF', name:'CFA-Franc (West)',      symbol:'Fr'  },
  { code:'XPF', name:'CFP-Franc (Pazifik)',   symbol:'Fr'  },
  { code:'YER', name:'Jemen. Rial',           symbol:'﷼'   },
  { code:'ZAR', name:'Südafrik. Rand',        symbol:'R'   },
  { code:'ZMW', name:'Samb. Kwacha',          symbol:'ZK'  },
  { code:'ZWL', name:'Simbab. Dollar',        symbol:'Z$'  },
];

const DEFAULT_CURRENCIES = [
  { code:'USD', name:'US-Dollar',        symbol:'$',   rate:1.08,  active:true  },
  { code:'GBP', name:'Brit. Pfund',      symbol:'£',   rate:0.86,  active:true  },
  { code:'CHF', name:'Schweizer Franken',symbol:'Fr.', rate:0.94,  active:true  },
  { code:'JPY', name:'Japan. Yen',       symbol:'¥',   rate:160.0, active:false },
  { code:'TRY', name:'Türkische Lira',   symbol:'₺',   rate:38.5,  active:false },
  { code:'PLN', name:'Poln. Zloty',      symbol:'zł',  rate:4.25,  active:false },
  { code:'SEK', name:'Schwed. Krone',    symbol:'kr',  rate:11.5,  active:false },
  { code:'NOK', name:'Norw. Krone',      symbol:'kr',  rate:11.8,  active:false },
  { code:'DKK', name:'Dän. Krone',       symbol:'kr',  rate:7.46,  active:false },
  { code:'CAD', name:'Kanad. Dollar',    symbol:'C$',  rate:1.48,  active:false },
  { code:'AUD', name:'Austral. Dollar',  symbol:'A$',  rate:1.65,  active:false },
  { code:'AED', name:'Dirham (VAE)',      symbol:'د.إ', rate:3.97,  active:false },
  { code:'HUF', name:'Ungar. Forint',    symbol:'Ft',  rate:405.0, active:false },
  { code:'CZK', name:'Tschech. Krone',   symbol:'Kč',  rate:25.3,  active:false },
];

const MIGRATIONS = {
  // v1 → v2: Gesetzliche Renten-Stammwerte auf Stand 2026 anheben. Diese Werte sind
  // gesetzlich vorgegeben (keine Nutzer-Präferenzen) und wurden in Altständen veraltet
  // gespeichert. kvZusatzbeitrag ist im UI editierbar → nur anheben, wenn noch auf dem
  // alten Default (2.99) steht, damit eine bewusste Nutzer-Eingabe nicht überschrieben wird.
  1: (data) => {
    const a = data.retirement && data.retirement.assumptions;
    if (a) {
      if (a.durchschnittsentgelt === 45538)       a.durchschnittsentgelt = 51944;  // § 69 SGB VI, 2026
      if (a.bbgRvJahr === 96600)                  a.bbgRvJahr = 101400;            // BBG RV 2026
      if (a.familienversicherungGrenze === 505)   a.familienversicherungGrenze = 565;   // § 10 SGB V, 2026
      if (a.gkvMindestBmg === 1131.67)            a.gkvMindestBmg = 1318.33;       // § 240 SGB V, 2026
      if (a.kvZusatzbeitrag === 2.99)             a.kvZusatzbeitrag = 2.9;         // Ø-Zusatzbeitrag 2026
    }
    return data;
  },
  // v2 → v3 (Paket 3): Vorlagen auf die gemeinsame Regel bringen.
  // (a) Ungültiger Typ (z. B. "" nach dem alten ✏️-Formular) → Typ der neuesten gültigen Version
  //     derselben Serie, sonst 'fixed'. (b) Vorlagen, die nach der Regel in KEINEM Monat ihres
  //     Zeitraums gelten, wirken nicht mehr → in den Papierkorb (30 Tage wiederherstellbar).
  //     Idempotent: ein zweiter Lauf findet nichts mehr.
  2: (data) => {
    const recs = Array.isArray(data.recurring) ? data.recurring : [];
    recs.forEach(r => {
      if (RECURRING_TYPES.includes(r.type)) return;
      const sib = recs.filter(o => o !== r && recurringSeriesKey(o) === recurringSeriesKey(r) && RECURRING_TYPES.includes(o.type))
                      .sort((a, b) => recMonthNum(b.validFrom) - recMonthNum(a.validFrom))[0];
      r.type = sib ? sib.type : 'fixed';
    });
    const owner = recurringOwnerIndex(recs);
    const nowNum = recMonthNum(currentMonthStr());
    const dead = recs.filter(r => {
      const from = recMonthNum(r.validFrom);
      if (!from) return false;
      const to = r.validUntil ? recMonthNum(r.validUntil) : Math.max(from, nowNum);
      for (let n = from; n <= to; n++) if (owner(r, n) === r) return false;
      return true;
    });
    if (dead.length) {
      if (!Array.isArray(data.trash)) data.trash = [];
      const at = new Date().toISOString();
      dead.forEach(r => data.trash.push({ id: generateId('tr'), type: 'recurring', item: JSON.parse(JSON.stringify(r)), deletedAt: at }));
      data.recurring = recs.filter(r => !dead.includes(r));
      // Ihre Buchungen sind nach der Regel Doppel (die geltende Vorlage bucht denselben Monat) —
      // entfernen, sonst würde der Abgleich sie als Waisen zu manuellen Buchungen machen
      const deadIds = new Set(dead.map(r => r.id));
      if (Array.isArray(data.transactions)) {
        data.transactions = data.transactions.filter(tx => !(tx.source === 'recurring' && deadIds.has(tx.recurringId)));
      }
    }
    return data;
  },
  // v3 → v4: Leere eingebaute Unterkategorien, die der Nutzer unter derselben Oberkategorie mit gleichem
  // Namen selbst angelegt hat (z. B. Versicherungen → Haftpflicht, Hausrat), stehen doppelt in der Liste.
  // Entfernen wie Categories.delete: Papierkorb + deletedSystemCats (damit _patchSystemCategories sie nicht
  // zurückholt). Nur ohne Buchungen, ohne Vorlagen, ohne Unterkategorien und ohne Budget. Idempotent.
  3: (data) => {
    const cats = Array.isArray(data.categories) ? data.categories : [];
    const used = new Set();
    (data.transactions || []).forEach(t => { used.add(t.categoryId); if (t.subcategoryId) used.add(t.subcategoryId); });
    (data.recurring || []).forEach(r => used.add(r.categoryId));
    Object.keys(data.categoryBudgets || {}).forEach(k => used.add(k));
    const norm = s => String(s || '').trim().toLowerCase();
    const dupes = cats.filter(c => c.source === 'system' && !used.has(c.id) &&
      !cats.some(x => x.parentId === c.id) &&
      cats.some(x => x !== c && x.source !== 'system' && !x.hidden && norm(x.name) === norm(c.name) && (x.parentId || null) === (c.parentId || null)));
    if (!dupes.length) return data;
    if (!data.settings) data.settings = {};
    if (!Array.isArray(data.settings.deletedSystemCats)) data.settings.deletedSystemCats = [];
    if (!Array.isArray(data.trash)) data.trash = [];
    const at = new Date().toISOString();
    dupes.forEach(c => {
      if (!data.settings.deletedSystemCats.includes(c.id)) data.settings.deletedSystemCats.push(c.id);
      data.trash.push({ id: generateId('tr'), type: 'category', item: JSON.parse(JSON.stringify(c)), deletedAt: at });
    });
    data.categories = cats.filter(c => !dupes.includes(c));
    return data;
  },
  // v4 → v5: Liste „Weitere Einnahmen“ anlegen. Bestehende Daten bleiben unberührt. Idempotent.
  4: (data) => {
    if (!Array.isArray(data.incomes)) data.incomes = [];
    return data;
  },
  // v5 → v6: Jede Buchung gehört einer Person. Alle bisherigen Buchungen = Person 1 (Nutzerangabe 08.11.2026:
  // „alles meine Buchungen, die Fixkosten zahle ich“). Import-Protokoll anlegen. Idempotent.
  5: (data) => {
    (data.transactions || []).forEach(t => { if (!TX_PERSONS.includes(t.personId)) t.personId = 'person_1'; });
    if (!Array.isArray(data.importLog)) data.importLog = [];
    return data;
  },
};

function migrateStore(data) {
  // M7: meta sicherstellen und Version normalisieren — fehlende/korrupte Version = v1
  // (erste Version). Final immer setzen, damit kein Store ohne meta.version zurückbleibt.
  if (!data.meta || typeof data.meta !== 'object') data.meta = {};
  let v = parseInt(data.meta.version, 10);
  if (!Number.isInteger(v) || v < 1) v = 1;
  while (v < STORE_VERSION) {
    const fn = MIGRATIONS[v];
    if (fn) data = fn(data);
    v++;
  }
  data.meta.version = Math.max(v, STORE_VERSION);
  return data;
}

// ═══════════════════════════════════════════════════════════════
// VALIDIERUNG
// ═══════════════════════════════════════════════════════════════

function validateStore(data) {
  const errors = [];
  if (!data || typeof data !== 'object')   { errors.push('Store ist kein Objekt'); return errors; }
  if (!data.meta?.version)                  errors.push('meta.version fehlt');
  if (!Array.isArray(data.transactions))    errors.push('transactions ist kein Array');
  if (!Array.isArray(data.categories))      errors.push('categories ist kein Array');
  if (!Array.isArray(data.recurring))       errors.push('recurring ist kein Array');
  if (!Array.isArray(data.assets))          errors.push('assets ist kein Array');
  if (!Array.isArray(data.objects))         errors.push('objects ist kein Array');
  if (typeof data.salary !== 'object')      errors.push('salary ist kein Objekt');
  // load() setzt beides voraus — ohne sie bricht der nächste Start ab
  if (!data.settings || typeof data.settings !== 'object') errors.push('settings fehlt');
  if (!Array.isArray(data.persons))         errors.push('persons ist kein Array');

  // Transaktionen validieren
  (data.transactions || []).forEach((tx, i) => {
    if (!tx.id)         errors.push(`tx[${i}]: id fehlt`);
    if (!tx.date)       errors.push(`tx[${i}]: date fehlt`);
    if (!tx.categoryId) errors.push(`tx[${i}]: categoryId fehlt`);
    if (typeof tx.amount !== 'number' || !isFinite(tx.amount)) errors.push(`tx[${i}]: amount kein gültiger Number (NaN/Infinity)`);
  });

  return errors;
}

// Farben landen in style-Attributen (innerHTML). Nur #hex oder var(--token) ist erlaubt,
// alles andere wird zur Standardfarbe — geprüft in load(), replaceState() und _save(),
// also auf jedem Weg, auf dem Daten in den Store kommen (Paket 4, 25.10.2026).
const DEFAULT_COLOR = '#6B7280';
function safeColor(c) {
  return (typeof c === 'string' && (/^#[0-9a-f]{3,8}$/i.test(c) || /^var\(--[a-z0-9-]+\)$/i.test(c))) ? c : DEFAULT_COLOR;
}
function sanitizeColors(state) {
  ['categories', 'objects', 'assets'].forEach(k => {
    (Array.isArray(state?.[k]) ? state[k] : []).forEach(x => {
      if (x && x.color != null && safeColor(x.color) !== x.color) x.color = DEFAULT_COLOR;
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// STORE — LESEN & SCHREIBEN
// ═══════════════════════════════════════════════════════════════

const Store = (() => {
  let _state = null;
  let _suppressTouch = false;
  // Schreibsperre (Paket 1, 18.10.2026). _state ist die einzige Wahrheit, _save() der einzige
  // Schreiber auf LS_KEY. Wer den Stand ersetzt (Import, Wiederherstellen, Pull), geht über
  // replaceState() — danach ist der Store bis zum nächsten load() versiegelt, damit kein
  // späterer _save() (appLog, Eingabe, Render) den alten Stand zurückschreiben kann.
  //   null          → normal
  //   'replaced'    → Stand ersetzt bzw. gelöscht, Neuladen steht bevor: nichts mehr schreiben
  //   'load-failed' → gespeicherte Daten unlesbar: Rohdaten unangetastet lassen, nur
  //                   replaceState() (Wiederherstellung) darf schreiben
  let _writeLock = null;
  let _loadError = null;

  function _touch() {
    if (_state?.meta) _state.meta.lastModified = new Date().toISOString();
  }

  // DOM-freie Meldung an die UI (app.js hört auf 'fp:store')
  function _notify(type, detail) {
    if (typeof window === 'undefined' || !window.dispatchEvent) return;
    try { window.dispatchEvent(new CustomEvent('fp:store', { detail: Object.assign({ type }, detail || {}) })); } catch(e) {}
  }

  function _isQuota(e) {
    return !!e && (e.name === 'QuotaExceededError' || e.code === 22 || String(e).includes('QuotaExceeded'));
  }

  // Hauptdaten schreiben. Bei vollem Speicher haben sie Vorrang vor den Auto-Sicherungen:
  // älteste Sicherung verwerfen, erneut versuchen — bis es passt oder keine mehr übrig ist.
  function _writeMain(json) {
    for (;;) {
      try { localStorage.setItem(LS_KEY, json); return true; }
      catch(e) {
        if (!_isQuota(e)) { console.error('[Store] Fehler beim Speichern:', e); return false; }
        let backups = [];
        try { backups = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]'); } catch(e2) {}
        if (!Array.isArray(backups) || backups.length === 0) {
          try { localStorage.removeItem(BACKUP_KEY); } catch(e2) {}
          console.error('[Store] Speicher voll, keine Auto-Sicherung mehr zum Verwerfen');
          return false;
        }
        backups.pop();
        // erst entfernen, dann kleiner schreiben — passt immer, weil es vorher größer passte
        try { localStorage.removeItem(BACKUP_KEY); } catch(e2) {}
        if (backups.length) try { localStorage.setItem(BACKUP_KEY, JSON.stringify(backups)); } catch(e2) {}
        console.warn('[Store] Speicher voll — älteste Auto-Sicherung verworfen, noch ' + backups.length);
      }
    }
  }

  function _save() {
    if (_writeLock) {
      if (_writeLock === 'load-failed') _notify('save-blocked');
      return false;
    }
    if (!_suppressTouch) _touch();
    sanitizeColors(_state);
    if (!_writeMain(JSON.stringify(_state))) {
      _notify('save-failed');
      return false;
    }
    // Nur bei echten User-Änderungen pushen — System-Saves (suppressTouch) nicht markieren
    if (!_suppressTouch && window.AzureSync) try { AzureSync.schedulePush(); } catch(e) {}
    return true;
  }

  // Ganzen Stand ersetzen (Import, Auto-Sicherung, Pull). Einziger Weg neben _save() auf LS_KEY.
  // Schlägt das Schreiben fehl, bleibt alles beim Alten (Speicher und Arbeitsstand).
  function replaceState(next, logMsg) {
    if (_writeLock === 'replaced') throw new Error('Daten wurden bereits ersetzt — bitte App neu laden.');
    if (logMsg) {
      if (!Array.isArray(next.log)) next.log = [];
      next.log.unshift(_logEntry(logMsg[0], logMsg[1]));
      if (next.log.length > 500) next.log.length = 500;
    }
    sanitizeColors(next);
    if (!_writeMain(JSON.stringify(next))) {
      throw new Error('Speicher voll — Daten konnten nicht übernommen werden. Bitte Browserdaten aufräumen und erneut versuchen.');
    }
    _state = next;
    _writeLock = 'replaced';
    _loadError = null;
    return true;
  }

  // Alles löschen (Zurücksetzen). Versiegelt, damit kein späterer _save() die Daten zurückholt.
  function wipe() {
    _writeLock = 'replaced';
    try { localStorage.removeItem(LS_KEY); } catch(e) {}
  }

  function writeLock() { return _writeLock; }
  function loadError() { return _loadError; }
  // Unveränderte Rohdaten zum Herunterladen, wenn das Laden gescheitert ist
  function rawData() { try { return localStorage.getItem(LS_KEY); } catch(e) { return null; } }

  function _patchSystemCategories() {
    const defaults = createDefaultStore().categories;
    const deleted = _state.settings?.deletedSystemCats || [];
    let patched = false;
    defaults.forEach(def => {
      if (deleted.includes(def.id)) return; // bewusst gelöscht — nicht wieder hinzufügen
      const exists = _state.categories.find(c => c.id === def.id);
      if (!exists) {
        _state.categories.push(def);
        patched = true;
      } else if (exists.parentId !== def.parentId) {
        // parentId nachpatchen falls Hierarchie geändert wurde
        exists.parentId = def.parentId;
        patched = true;
      }
    });
    if (patched) _save();
  }

  function load() {
    _writeLock = null;
    _loadError = null;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) {
        _state = createDefaultStore();
        _save();
        return { ok: true, fresh: true };
      }
      const parsed = JSON.parse(raw);
      _state = migrateStore(parsed);
      sanitizeColors(_state);
      if (!_state.trash) _state.trash = [];
      if (!_state.categoryBudgets) _state.categoryBudgets = {};
      _suppressTouch = true;
      try {
        _patchSystemCategories(); // fehlende/geänderte System-Kategorien ergänzen
        (_state.assets || []).forEach(a => sortSnapshots(a.snapshots)); // chronologisch (idempotent)
        Trash.purgeOld();         // Papierkorb-Einträge älter als 30 Tage entfernen
        // Migration githubSync → azureSync
        if (!_state.settings.azureSync) {
          _state.settings.azureSync = { enabled: false, autoSync: true, blobUrl: null, lastSync: null, lastETag: null };
        }
        if (_state.settings.githubSync) delete _state.settings.githubSync;
        // N3: Alt-Reste der GitHub/OneDrive-Sync-Ära aufräumen
        if (_state.settings.oneDrive) delete _state.settings.oneDrive;
        try { localStorage.removeItem('fp_gh_token'); } catch(e) {}
      } finally {
        _suppressTouch = false;
      }
      const errors = validateStore(_state);
      if (errors.length > 0) {
        console.warn('[Store] Validierungsfehler:', errors);
      }
      // _suppressTouch: lastModified darf beim Laden nicht auf "jetzt" gesetzt werden —
      // nur echte User-Änderungen sollen den Timestamp setzen (Grundlage für SHA-Konflikt-Auflösung)
      _suppressTouch = true;
      try { _save(); } finally { _suppressTouch = false; }
      return { ok: true, fresh: false, warnings: errors };
    } catch(e) {
      console.error('[Store] Ladefehler:', e);
      // Nicht mit einem leeren Store weiterschreiben: die Rohdaten bleiben unangetastet,
      // bis der Nutzer sie sichert oder eine Auto-Sicherung wiederherstellt.
      _state = createDefaultStore();
      _writeLock = 'load-failed';
      _loadError = e.message;
      return { ok: false, error: e.message };
    }
  }

  function get() {
    if (!_state) load();
    if (!_state.espp) {
      _state.espp = { settings:{ticker:'',rabatt:15,eurUsdKurs:1.10,aktuellerKursUsd:null,grenzsteuersatz:42,rabattFreibetrag:2000}, zyklen:[] };
      _suppressTouch = true;
      _save();
      _suppressTouch = false;
    }
    return _state;
  }

  function reset() {
    _state = createDefaultStore();
    _save();
  }

  // ── App-Log (max 200 Einträge) ──
  function _logEntry(level, msg) {
    var _n=new Date(); var ts=_n.getFullYear()+'-'+String(_n.getMonth()+1).padStart(2,'0')+'-'+String(_n.getDate()).padStart(2,'0')+' '+String(_n.getHours()).padStart(2,'0')+':'+String(_n.getMinutes()).padStart(2,'0')+':'+String(_n.getSeconds()).padStart(2,'0');
    return { ts, level, msg: msg || '' };
  }

  function appLog(level, msg) {
    if (!_state) return;
    if (!Array.isArray(_state.log)) _state.log = [];
    _state.log.unshift(_logEntry(level, msg));
    if (_state.log.length > 500) _state.log.length = 500;
    var _prev = _suppressTouch;
    _suppressTouch = true;
    try { _save(); } finally { _suppressTouch = _prev; }
  }

  // MM.YYYY → Vormonat als MM.YYYY (für saubere validUntil-Grenzen)
  function _prevMonthStr(mmyyyy) {
    const p = (mmyyyy || currentMonthStr()).split('.');
    let m = parseInt(p[0]), y = parseInt(p[1]);
    m--; if (m < 1) { m = 12; y--; }
    return String(m).padStart(2, '0') + '.' + y;
  }

  // MM.YYYY → numerischer Vergleichswert (Jahr*12+Monat)
  function _mmyyyyToNum(mmyyyy) {
    if (!mmyyyy) return 0;
    const [mm, yyyy] = mmyyyy.split('.');
    return parseInt(yyyy) * 12 + parseInt(mm);
  }

  // ── Vorlagen-Abgleich (Paket 3) ──
  // Bringt die gebuchten Fixkosten in Übereinstimmung mit der Vorlagen-Regel (recurringOwnerIndex):
  // pro Vorlage und Monat höchstens eine Buchung, nur wenn die Vorlage dort gilt und den Monat nicht
  // überspringt (skipMonths). Ersetzt die frühere Trennung Bereinigung/Generierung, die mit
  // verschiedenen Schlüsseln arbeiteten und sich bei jedem Start gegenseitig aufhoben.
  // Speichert NICHT — Aufrufer schreiben Vorlage und Buchungen in EINEM _save().
  // Rücklagen (type:'savings') werden nicht automatisch gebucht.
  function _reconcileRecurring() {
    const recs = _state.recurring || [];
    const recMap = {};
    recs.forEach(r => { recMap[r.id] = r; });
    const owner = recurringOwnerIndex(recs);
    const skips = r => r.skipMonths || [];

    // H9/3d: Waisen (Vorlage gelöscht) werden manuell, behalten aber ihre Herkunft —
    // Trash.restore bindet sie darüber wieder an, statt die Historie doppelt zu buchen.
    let orphans = 0;
    _state.transactions.forEach(tx => {
      if (tx.source === 'recurring' && tx.recurringId && !recMap[tx.recurringId]) {
        tx.source = 'manual';
        tx.origRecurringId = tx.recurringId;
        tx.recurringId = null;
        orphans++;
      }
    });

    const seen = new Set();
    let removed = 0;
    const keep = _state.transactions.filter(tx => {
      if (tx.source !== 'recurring') return true;
      const rec = recMap[tx.recurringId];
      if (!rec) return true;
      const k = rec.id + '_' + tx.date;
      if (owner(rec, recMonthNum(tx.date)) !== rec || skips(rec).includes(tx.date) || seen.has(k)) {
        removed++;
        return false;
      }
      seen.add(k);
      return true;
    });
    if (removed) _state.transactions = keep;

    const toAdd = [];
    recs.forEach(rec => {
      if (rec.type === 'savings') return;
      monthRange(rec.validFrom, rec.validUntil).forEach(month => {
        const k = rec.id + '_' + month;
        if (seen.has(k) || skips(rec).includes(month)) return;
        if (owner(rec, recMonthNum(month)) !== rec) return;
        seen.add(k);
        toAdd.push({
          id:          generateId('tx'),
          date:        month,
          categoryId:  rec.categoryId,
          objectId:    rec.objectId  || null,
          amount:      rec.amount,
          rawName:     rec.name,
          note:        '',
          source:      'recurring',
          recurringId: rec.id,
          createdAt:   new Date().toISOString(),
        });
      });
    });
    if (toAdd.length) _state.transactions.push(...toAdd);
    return { removed, added: toAdd.length, orphans };
  }

  // Abgleich mit eigenem Speichern (Start, Fixkosten-Tab). silent (Start): lastModified NICHT
  // bumpen und keinen Push auslösen — sonst gilt jedes Gerät beim Start als „neuer" (K2).
  function _runReconcile(opts) {
    if (!_state) return { removed: 0, added: 0, orphans: 0 };
    if (!_state.recurring) _state.recurring = [];
    const res = _reconcileRecurring();
    if (res.removed || res.added || res.orphans) {
      const _prevSuppress = _suppressTouch;
      if (opts && opts.silent === true) _suppressTouch = true;
      try {
        _save();
        appLog('recurring_sync', res.removed + ' entfernt, ' + res.added + ' gebucht' +
          (res.orphans ? ', ' + res.orphans + ' Waisen→manuell' : ''));
      } finally {
        _suppressTouch = _prevSuppress;
      }
    }
    return res;
  }

  // Alte Namen bleiben als Einstieg erhalten — beide führen denselben Abgleich aus
  function cleanupRecurringDuplicates(opts = {}) { return _runReconcile(opts).removed; }
  function generateRecurringTransactions(options = {}) { return _runReconcile(options).added; }

  // Rückwärtskompatibilität
  function generateFixcostTransactions(options = {}) {
    return generateRecurringTransactions(options);
  }

  // ── Transaktionen ──
  const Transactions = {
    add(tx) {
      const full = {
        id:            generateId('tx'),
        date:          tx.date || currentMonthStr(),
        dateISO:       tx.dateISO || null,
        categoryId:    tx.categoryId,
        subcategoryId: tx.subcategoryId || null,
        objectId:      tx.objectId     || null,
        amount:        r2(tx.amount),
        rawName:       tx.rawName      || '',
        note:          tx.note         || '',
        source:        tx.source       || 'manual',
        sourceRef:     tx.sourceRef    || null,
        personId:      TX_PERSONS.includes(tx.personId) ? tx.personId : 'person_1',
        createdAt:     new Date().toISOString(),
      };
      _state.transactions.push(full);
      _save();
      return full;
    },

    update(id, changes) {
      const idx = _state.transactions.findIndex(tx => tx.id === id);
      if (idx < 0) return null;
      if (changes.amount !== undefined) changes.amount = r2(changes.amount);
      _state.transactions[idx] = { ..._state.transactions[idx], ...changes };
      _save();
      return _state.transactions[idx];
    },

    // Bearbeiten durch den Nutzer (Dialog). Ändert er Betrag, Monat, Kategorie oder Objekt einer
    // automatisch gebuchten Fixkosten-Buchung, wird sie von der Vorlage gelöst (manuell, Herkunft
    // in detachedFrom) und die Vorlage überspringt den ursprünglichen Monat — sonst bucht der
    // Abgleich ihn neu bzw. löscht die verschobene Buchung (3e). Nur Notiz ändern löst nichts.
    edit(id, changes) {
      const tx = _state.transactions.find(t => t.id === id);
      if (!tx) return null;
      changes = { ...changes };
      if (changes.amount !== undefined) changes.amount = r2(changes.amount);
      if (tx.source === 'recurring' && tx.recurringId) {
        const binding = ['amount', 'date', 'categoryId', 'objectId'].some(k =>
          changes[k] !== undefined && (changes[k] || null) !== (tx[k] || null));
        if (binding) {
          const rec = (_state.recurring || []).find(r => r.id === tx.recurringId);
          if (rec) rec.skipMonths = Array.from(new Set([...(rec.skipMonths || []), tx.date]));
          Object.assign(changes, { source: 'manual', detachedFrom: tx.recurringId, recurringId: null });
        } else {
          delete changes.rawName;   // bleibt an der Vorlage → behält deren Namen
        }
      }
      return Transactions.update(id, changes);
    },

    // Verschiebt in den Papierkorb — Liste und Papierkorb ändern sich in EINEM _save().
    // Eine gelöschte Fixkosten-Buchung bleibt gelöscht: die Vorlage überspringt den Monat.
    delete(id) {
      const tx = _state.transactions.find(t => t.id === id);
      if (!tx) return false;
      Trash._add('transaction', tx);
      if (tx.source === 'recurring' && tx.recurringId) {
        const rec = (_state.recurring || []).find(r => r.id === tx.recurringId);
        if (rec) rec.skipMonths = Array.from(new Set([...(rec.skipMonths || []), tx.date]));
      }
      _state.transactions = _state.transactions.filter(t => t.id !== id);
      _save();
      return true;
    },

    /** Bulk-Zuordnung: objectId auf gefilterte Transaktionen setzen */
    getAll()                { return _state.transactions; },
    getById(id)             { return _state.transactions.find(tx => tx.id === id); },
  };

  // ── Kategorien ──
  const Categories = {
    getAll()          { return _state.categories; },
    getVisible()      { return _state.categories.filter(c => !c.hidden); },
    getMain()         { return _state.categories.filter(c => !c.parentId && !c.hidden); },
    getSubs(parentId) { return _state.categories.filter(c => c.parentId === parentId && !c.hidden); },

    add(cat) {
      const full = {
        id:          generateId('cat'),
        name:        cat.name,
        parentId:    cat.parentId    || null,
        group:       cat.group       || 'freizeit',
        color:       cat.color       || '#6B7280',
        hidden:      false,
        sortOrder:   _state.categories.length + 1,
        source:      cat.source      || 'user',
        showInInput: cat.showInInput !== false,
      };
      _state.categories.push(full);
      _save();
      appLog('KATEGORIE', 'Neu: ' + full.name + (full.parentId ? ' (Unterkategorie)' : ''));
      return full;
    },

    hide(id) {
      const cat = _state.categories.find(c => c.id === id);
      if (cat) { cat.hidden = true; _save(); appLog('KATEGORIE', 'Ausgeblendet: ' + cat.name); }
    },

    show(id) {
      const cat = _state.categories.find(c => c.id === id);
      if (cat) { cat.hidden = false; _save(); appLog('KATEGORIE', 'Eingeblendet: ' + cat.name); }
    },

    update(id, changes) {
      const cat = _state.categories.find(c => c.id === id);
      if (!cat) return null;
      Object.assign(cat, changes);
      _save();
      appLog('KATEGORIE', 'Geändert: ' + cat.name);
      return cat;
    },

    delete(id) {
      const cat = _state.categories.find(c => c.id === id);
      if (!cat) return;
      if (cat.source === 'system') {
        if (!_state.settings.deletedSystemCats) _state.settings.deletedSystemCats = [];
        if (!_state.settings.deletedSystemCats.includes(id)) _state.settings.deletedSystemCats.push(id);
        _state.categories.filter(c => c.parentId === id).forEach(sub => {
          if (!_state.settings.deletedSystemCats.includes(sub.id)) _state.settings.deletedSystemCats.push(sub.id);
        });
      }
      // Papierkorb: erst Unterkategorien, dann Hauptkategorie
      _state.categories.filter(c => c.parentId === id).forEach(sub => Trash._add('category', sub));
      Trash._add('category', cat);
      _state.categories = _state.categories.filter(c => c.id !== id && c.parentId !== id);
      _save();
      appLog('KATEGORIE', 'Gelöscht: ' + cat.name);
    },

    /** Findet oder erstellt Kategorie anhand des Namens (für Import) */
    findOrCreate(name, parentName) {
      if (!name) return null;
      const nameLower = name.trim().toLowerCase();
      let cat = _state.categories.find(c => c.name.toLowerCase() === nameLower);
      if (!cat) {
        let parentId = null;
        if (parentName) {
          const parent = _state.categories.find(c =>
            c.name.toLowerCase() === parentName.trim().toLowerCase() && !c.parentId
          );
          if (parent) parentId = parent.id;
        }
        cat = Categories.add({ name: name.trim(), parentId });
      }
      return cat;
    },
  };

  // ── Objekte ──
  const Objects = {
    getAll()          { return _state.objects; },
    getActive()       { return _state.objects.filter(o => o.status === 'aktiv'); },
    getInputVisible() { return _state.objects.filter(o => o.status === 'aktiv' && !o.hideFromInput); },
    getArchived()     { return _state.objects.filter(o => o.status === 'archiviert'); },
    getById(id)       { return _state.objects.find(o => o.id === id); },

    add(obj) {
      const full = {
        id:          generateId('obj'),
        name:        obj.name,
        type:        obj.type        || 'sonstiges',
        description: obj.description || '',
        startDate:   obj.startDate   || currentMonthStr(),
        endDate:     obj.endDate     || null,
        icon:        obj.icon        || '📁',
        color:       obj.color       || '#6B7280',
        status:      'aktiv',
      };
      _state.objects.push(full);
      _save();
      return full;
    },

    // Vorlagen des Objekts, die nach dem Monat noch buchen würden (offen oder späteres Ende)
    openRecurring(id, month) {
      const m = _mmyyyyToNum(month || currentMonthStr());
      return (_state.recurring || []).filter(r => r.objectId === id && (!r.validUntil || _mmyyyyToNum(r.validUntil) > m));
    },

    // endRecurring: Vorlagen zum laufenden Monat beenden (Nutzer bestätigt in der UI). Vorlagen, die erst
    // später beginnen würden, wandern in den Papierkorb. Alles in EINEM _save inkl. Abgleich der Buchungen.
    archive(id, endRecurring) {
      const obj = _state.objects.find(o => o.id === id);
      if (!obj) return;
      obj.status  = 'archiviert';
      obj.endDate = obj.endDate || currentMonthStr();
      if (endRecurring) {
        const cur = currentMonthStr(), m = _mmyyyyToNum(cur);
        Objects.openRecurring(id, cur).forEach(r => {
          if (_mmyyyyToNum(r.validFrom) > m) {
            Trash._add('recurring', r);
            _state.recurring = _state.recurring.filter(x => x.id !== r.id);
          } else r.validUntil = cur;
        });
        _reconcileRecurring();
      }
      _save();
    },

    update(id, changes) {
      const obj = _state.objects.find(o => o.id === id);
      if (!obj) return null;
      Object.assign(obj, changes);
      _save();
      return obj;
    },

    delete(id) {
      const obj = _state.objects.find(o => o.id === id);
      if (!obj) return;
      Trash._add('object', obj);
      _state.objects = _state.objects.filter(o => o.id !== id);
      _save();
    },
  };

  // ── Gehalt ──
  const Salary = {
    set(personId, month, data) {
      if (!_state.salary[personId]) _state.salary[personId] = {};
      _state.salary[personId][month] = {
        grossSalary: r2(data.grossSalary || 0),
        netSalary:   r2(data.netSalary   || 0),
        grossBonus:  r2(data.grossBonus  || 0),
        netBonus:    r2(data.netBonus    || 0),
        note:        data.note           || '',
      };
      _save();
    },

    get(personId, month) {
      return _state.salary[personId]?.[month] || null;
    },

    /** Kopiert einen Monat auf alle anderen Monate des gleichen Jahres */
    copyToYear(personId, sourceMonth) {
      const year = sourceMonth.split('.')[1];
      const src  = _state.salary[personId]?.[sourceMonth];
      if (!src || !year) return 0;
      let count = 0;
      MONATE_KURZ.forEach((_, i) => {
        const m = String(i + 1).padStart(2, '0') + '.' + year;
        if (m !== sourceMonth) {
          Salary.set(personId, m, { ...src, grossBonus:0, netBonus:0 });
          count++;
        }
      });
      return count;
    },

    getYear(personId, year) {
      const all = _state.salary[personId] || {};
      const result = {};
      Object.entries(all).forEach(([month, data]) => {
        if (month.endsWith('.' + year)) result[month] = data;
      });
      return result;
    },
  };

  // ── Assets ──
  const Assets = {
    getAll()          { return _state.assets; },
    getActive()       { return _state.assets.filter(a => a.status === 'aktiv'); },
    getById(id)       { return _state.assets.find(a => a.id === id); },

    addSnapshot(assetId, date, value, shares) {
      const asset = _state.assets.find(a => a.id === assetId);
      if (!asset) return null;
      // Überschreibe falls gleicher Monat vorhanden
      const idx = asset.snapshots.findIndex(s => s.date === date);
      const snap = { date, value: r2(value), shares: shares || null };
      if (idx >= 0) asset.snapshots[idx] = snap;
      else          asset.snapshots.push(snap);
      sortSnapshots(asset.snapshots);
      _save();
      return snap;
    },

    getLatestSnapshot(assetId) {
      const asset = _state.assets.find(a => a.id === assetId);
      if (!asset?.snapshots?.length) return null;
      return asset.snapshots[asset.snapshots.length - 1];
    },

    add(asset) {
      const full = {
        id:         generateId('asset'),
        name:       asset.name,
        type:       asset.type       || 'sonstiges',
        ownerId:    asset.ownerId    || 'person_1',
        wkn:        asset.wkn        || '',
        isin:       asset.isin       || '',
        currency:   asset.currency   || 'EUR',
        snapshots:  [],
        meta:       asset.meta       || {},
        dataSource: 'manual',
        apiConfig:  asset.apiConfig  || null,
        status:     'aktiv',
      };
      _state.assets.push(full);
      _save();
      return full;
    },

    update(id, changes) {
      const asset = _state.assets.find(a => a.id === id);
      if (!asset) return null;
      Object.assign(asset, changes);
      _save();
      return asset;
    },

    delete(id) {
      const asset = _state.assets.find(a => a.id === id);
      if (!asset) return;
      Trash._add('asset', asset);   // mit allen Wertständen, 30 Tage wiederherstellbar
      _state.assets = _state.assets.filter(a => a.id !== id);
      _save();
    },
  };

  // ── Freistellungsaufträge ──
  const Freistellung = {
    getAll()   { return _state.freistellungsauftraege; },
    getById(id){ return _state.freistellungsauftraege.find(f => f.id === id); },

    add(fsa) {
      const full = {
        id:          generateId('fsa'),
        institution: fsa.institution || '',
        betrag:      r2(fsa.betrag   || 0),
        personId:    fsa.personId    || 'person_1',
        validFrom:   fsa.validFrom   || currentMonthStr(),
        validUntil:  fsa.validUntil  || null,
        note:        fsa.note        || '',
      };
      _state.freistellungsauftraege.push(full);
      _save();
      return full;
    },

    update(id, changes) {
      const fsa = _state.freistellungsauftraege.find(f => f.id === id);
      if (!fsa) return null;
      if (changes.betrag !== undefined) changes.betrag = r2(changes.betrag);
      Object.assign(fsa, changes);
      _save();
      return fsa;
    },

    delete(id) {
      const fsa = _state.freistellungsauftraege.find(f => f.id === id);
      if (!fsa) return;
      Trash._add('fsa', fsa);
      _state.freistellungsauftraege = _state.freistellungsauftraege.filter(f => f.id !== id);
      _save();
    },
  };

  // ── Weitere Einnahmen (v5) ──
  // Eigene Liste mit fester id je Eintrag → Sync führt per id zusammen, Löschen geht über den Papierkorb.
  // Betrag ab Monat ändern = alter Eintrag endet im Vormonat, neuer Eintrag ab dem Monat (wie ↕ bei Vorlagen).
  const Incomes = {
    getAll()   { return _state.incomes || []; },
    getById(id){ return (_state.incomes || []).find(e => e.id === id); },
    inMonth(mmyyyy) { const n = recMonthNum(mmyyyy); return (_state.incomes || []).filter(e => incomeActiveIn(e, n)); },
    inYear(year) {
      const a = +year * 12 + 1;
      return (_state.incomes || []).filter(e => { for (let n = a; n < a + 12; n++) if (incomeActiveIn(e, n)) return true; return false; });
    },
    // Summe eines Eintrags im Jahr (Anzahl Monate × Betrag)
    sumInYear(e, year) {
      const a = +year * 12 + 1;
      let k = 0; for (let n = a; n < a + 12; n++) if (incomeActiveIn(e, n)) k++;
      return r2(k * (Number(e.amount) || 0));
    },
    // Wirft bei ungültigem Eintrag — die UI zeigt die Meldung
    _check(e) {
      if (!String(e.name || '').trim()) throw new Error('Bitte einen Namen eingeben.');
      if (!(Number.isFinite(e.amount) && e.amount > 0)) throw new Error('Bitte einen Betrag über 0 eingeben.');
      if (!INCOME_KINDS.includes(e.kind)) throw new Error('Unbekannte Art: ' + e.kind);
      if (!INCOME_PERSONS.includes(e.personId)) throw new Error('Unbekannte Person: ' + e.personId);
      if (!recMonthNum(e.validFrom)) throw new Error('Bitte einen gültigen Monat eingeben (MM.JJJJ).');
      if (e.validUntil && !recMonthNum(e.validUntil)) throw new Error('Bitte einen gültigen Bis-Monat eingeben (MM.JJJJ).');
      if (e.validUntil && recMonthNum(e.validUntil) < recMonthNum(e.validFrom)) throw new Error('Der Bis-Monat liegt vor dem Start.');
    },
    _norm(e) {
      e.name = String(e.name || '').trim();
      e.amount = r2(Number(e.amount));
      e.note = String(e.note || '');
      if (e.kind === 'einmalig') e.validUntil = e.validFrom;
      if (!e.validUntil) e.validUntil = null;
      return e;
    },
    add(data) {
      const e = Incomes._norm({
        id: generateId('inc'), name: data.name, amount: data.amount, personId: data.personId || 'gemeinsam',
        kind: data.kind || 'monatlich', validFrom: data.validFrom, validUntil: data.validUntil || null,
        note: data.note, createdAt: new Date().toISOString(),
      });
      Incomes._check(e);
      if (!Array.isArray(_state.incomes)) _state.incomes = [];
      _state.incomes.push(e);
      _save();
      return e;
    },
    // Korrektur für den ganzen Zeitraum
    update(id, changes) {
      const e = Incomes.getById(id);
      if (!e) return null;
      const next = Incomes._norm(Object.assign({}, e, changes, { id: e.id, createdAt: e.createdAt }));
      Incomes._check(next);
      Object.assign(e, next);
      _save();
      return e;
    },
    // Neuer Betrag ab Monat (nur monatlich). Ab dem Startmonat = einfache Korrektur.
    changeFrom(id, mmyyyy, amount) {
      const e = Incomes.getById(id);
      if (!e) return null;
      if (e.kind !== 'monatlich') throw new Error('Nur bei monatlichen Einnahmen möglich.');
      const n = recMonthNum(mmyyyy), from = recMonthNum(e.validFrom);
      if (!n) throw new Error('Bitte einen gültigen Monat eingeben (MM.JJJJ).');
      if (n < from) throw new Error('Der Monat liegt vor dem Start dieser Einnahme.');
      if (e.validUntil && n > recMonthNum(e.validUntil)) throw new Error('Der Monat liegt nach dem Ende dieser Einnahme.');
      if (n === from) return Incomes.update(id, { amount });
      const neu = Incomes._norm({
        id: generateId('inc'), name: e.name, amount, personId: e.personId, kind: 'monatlich',
        validFrom: monthStrFromNum(n), validUntil: e.validUntil, note: e.note, createdAt: new Date().toISOString(),
      });
      Incomes._check(neu);
      e.validUntil = monthStrFromNum(n - 1);
      _state.incomes.push(neu);
      _save();
      return neu;
    },
    // Letzter Monat, in dem die Einnahme fließt (null = wieder offen)
    end(id, lastMonth) { return Incomes.update(id, { validUntil: lastMonth || null }); },
    delete(id) {
      const e = Incomes.getById(id);
      if (!e) return;
      Trash._add('income', e);
      _state.incomes = _state.incomes.filter(x => x.id !== id);
      _save();
    },
  };

  // ── Kontoauszug-Import (v6) ──
  // Strukturelle Garantie gegen Doppelungen: Buchungs-id = 'tx_' + Fingerabdruck der Bankzeile (+ '_k' nach k-mal
  // rückgängig). Dieselbe Zeile aus einem zweiten Export oder von einem zweiten Gerät ergibt dieselbe id → der Sync führt
  // per id zusammen, commit() legt sie nie ein zweites Mal an.
  // Drei Zustände je Bankzeile: übernommen (importLog 'taken' + Buchung), ausgelassen (importLog 'skipped'),
  // OFFEN (kein Eintrag — kommt beim nächsten Hochladen derselben Datei wieder). Jede Übernahme ist ein Lauf (batch).
  // Rückgängig = Buchungen des Laufs in den Papierkorb + Lauf in importUndone (Liste, Merge per id = Vereinigung).
  // Einträge eines rückgängig gemachten Laufs zählen nirgends mehr — kein Löschen im Log, das ein anderes Gerät
  // per Merge wiederbeleben könnte.
  const Imports = {
    log() { return _state.importLog || []; },
    _undoneSet() { return new Set((_state.importUndone || []).map(u => u && u.id)); },
    _active() { const u = Imports._undoneSet(); return (_state.importLog || []).filter(e => e && !(e.batch && u.has(e.batch))); },
    // Wie oft wurde diese Zeile schon rückgängig gemacht? → Suffix der Buchungs-id (alte id liegt im Papierkorb = Löschvermerk)
    _txIdFor(fp) {
      let k = 0;
      (_state.importUndone || []).forEach(u => { if (u && Array.isArray(u.fps) && u.fps.includes(fp)) k++; });
      return 'tx_' + fp + (k ? '_' + k : '');
    },
    _liveRefs() { return new Set((_state.transactions || []).filter(t => t.source === 'import' && t.sourceRef).map(t => t.sourceRef)); },
    // Gelernte Entscheidung je Empfänger: letzte Prüfung zählt (taken, wenn dort mind. eine Zeile übernommen wurde)
    _learned() {
      const by = {}, act = Imports._active();
      act.forEach(e => {
        if (!e.key) return;
        const cur = by[e.key];
        if (!cur || e.at > cur.at) by[e.key] = { at: e.at, taken: e.status === 'taken' };
        else if (e.at === cur.at && e.status === 'taken') cur.taken = true;
      });
      // Kategorie: letzte übernommene Zuordnung, auch wenn die letzte Prüfung ausgelassen hat
      act.slice().sort((a, b) => (a.at < b.at ? -1 : 1)).forEach(e => {
        if (e.key && e.status === 'taken' && e.categoryId && by[e.key]) by[e.key].lastCat = e.categoryId;
      });
      return by;
    },
    // CSV-Text → Prüfliste. Speichert NICHTS.
    prepare(text) {
      const parsed = parseIngCsv(text);
      const catOk = id => (_state.categories || []).some(c => c.id === id && !c.hidden);
      const catByName = n => (_state.categories || []).find(c => !c.hidden && c.name.toLowerCase() === n.toLowerCase());
      const learned = Imports._learned();
      const logged = new Set(Imports._active().map(e => e.id));
      const live = Imports._liveRefs();
      const names = (_state.persons || []).map(p => String(p.name || '').trim().split(/\s+/)[0].toUpperCase())
        .filter(n => n.length >= 3 && !/^PERSON$/.test(n));
      const isPartner = r => { const P = ' ' + String(r.party || '').toUpperCase() + ' ';
        return names.some(n => new RegExp('[^A-ZÄÖÜ]' + n + '[^A-ZÄÖÜ]').test(P)); };
      const expenseKeys = new Set();
      parsed.rows.forEach(r => { if (r.amount < 0 && r.text !== 'Wertpapierkauf') expenseKeys.add(bankPartyKey(r)); });
      let known = 0;
      const items = [];
      parsed.rows.forEach(r => {
        if (logged.has(r.fp) || live.has(r.fp)) { known++; return; }
        const key = bankPartyKey(r);
        const L = learned[key];
        let kind = 'other', reason = '';
        if (r.amount < 0) {
          if (r.text === 'Wertpapierkauf') reason = 'Wertpapierkauf (Sparen)';
          else if (isPartner(r)) reason = 'Umbuchung zwischen euch';
          else kind = 'expense';
        } else if (r.amount > 0) {
          if (/Zins|Dividende/i.test(r.text)) reason = 'Dividende';
          else if (/Gehalt|Rente/i.test(r.text)) reason = 'Gehalt';
          else if (/Bareinzahlung/i.test(r.text)) reason = 'Bareinzahlung';
          else if (/FAMILIENKASSE/i.test(r.party)) reason = 'Kindergeld → Gehalt › Weitere Einnahmen';
          else if (isPartner(r)) reason = 'Umbuchung zwischen euch';
          else if (expenseKeys.has(key) || (L && L.lastCat)) kind = 'refund';
          else reason = 'Geldeingang';
        } else reason = 'Betrag 0';
        let categoryId = null, hint = null;
        if (kind !== 'other') {
          if (L && L.lastCat && catOk(L.lastCat)) { categoryId = L.lastCat; hint = 'gelernt'; }
          else {
            const hay = (key + ' ' + String(r.party || '') + ' ' + String(r.purpose || '')).toUpperCase();
            const h = BANK_HINTS.find(x => x[0].test(hay));
            const c = h && catByName(h[1]);
            if (c) { categoryId = c.id; hint = 'Stichwort'; }
          }
        }
        const take = kind !== 'other' && !(L && !L.taken);
        items.push({ fp: r.fp, key, label: bankPartyLabel(r), kind, reason: kind === 'other' ? reason : (L && !L.taken ? 'Beim letzten Import ausgelassen' : ''),
                     take, categoryId, hint, date: r.date, amount: r.amount, purpose: r.purpose, text: r.text });
      });
      return { account: parsed.account, gaps: parsed.gaps, total: parsed.rows.length, known, items };
    },
    // Prüfliste übernehmen. Angehakt + Kategorie → Buchung; abgewählt → ausgelassen; angehakt ohne Kategorie → bleibt
    // OFFEN (nichts gespeichert, kommt beim nächsten Hochladen wieder). EIN _save(), ein Lauf.
    commit(items, personId) {
      const pid = TX_PERSONS.includes(personId) ? personId : 'person_2';
      const catOk = id => (_state.categories || []).some(c => c.id === id);
      (items || []).forEach(it => {
        if (!it || !/^ing[0-9a-f]{16}$/.test(it.fp)) throw new Error('Ungültige Importzeile.');
        if (it.take && it.categoryId && !catOk(it.categoryId)) throw new Error('Unbekannte Kategorie bei „' + it.label + '“.');
        if (it.take && !(Number.isFinite(it.amount) && it.amount !== 0)) throw new Error('Ungültiger Betrag bei „' + it.label + '“.');
      });
      if (!Array.isArray(_state.importLog)) _state.importLog = [];
      const logged = new Set(Imports._active().map(e => e.id));
      const live = Imports._liveRefs();
      const txIds = new Set(_state.transactions.map(t => t.id));
      const at = new Date().toISOString();
      const batch = generateId('imp');
      let taken = 0, skipped = 0, open = 0, sum = 0;
      (items || []).forEach(it => {
        if (logged.has(it.fp) || live.has(it.fp)) return;
        if (it.take && !it.categoryId) { open++; return; }
        const d = String(it.date || '');
        const my = d.slice(5, 7) + '.' + d.slice(0, 4);
        if (it.take) {
          const id = Imports._txIdFor(it.fp);
          if (!txIds.has(id)) {
            _state.transactions.push({
              id, date: my, dateISO: d, categoryId: it.categoryId, subcategoryId: null, objectId: null,
              amount: r2(-it.amount), rawName: String(it.label || '').slice(0, 80), note: String(it.purpose || '').slice(0, 200),
              source: 'import', sourceRef: it.fp, importId: batch, personId: pid, createdAt: at,
            });
            txIds.add(id);
            sum = r2(sum - it.amount);
          }
          taken++;
        } else skipped++;
        _state.importLog.push({ id: it.fp, key: it.key, status: it.take ? 'taken' : 'skipped', categoryId: it.take ? it.categoryId : null, at, date: my, batch });
        logged.add(it.fp);
      });
      if (taken || skipped) {
        _save();
        appLog('IMPORT', taken + ' übernommen, ' + skipped + ' ausgelassen, ' + open + ' offen, ' + sum + ' €');
      }
      return { taken, skipped, open, sum, batch: (taken || skipped) ? batch : null };
    },
    // Bisherige Läufe, neueste zuerst (ohne rückgängig gemachte)
    batches() {
      const u = Imports._undoneSet(), by = {};
      (_state.importLog || []).forEach(e => {
        if (!e || !e.batch || u.has(e.batch)) return;
        const b = by[e.batch] || (by[e.batch] = { id: e.batch, at: e.at, taken: 0, skipped: 0, sum: 0, live: 0 });
        if (e.status === 'taken') b.taken++; else b.skipped++;
      });
      (_state.transactions || []).forEach(t => {
        const b = t.importId && by[t.importId];
        if (b) { b.live++; b.sum = r2(b.sum + (Number(t.amount) || 0)); }
      });
      return Object.values(by).sort((a, b) => (a.at < b.at ? 1 : -1));
    },
    // Lauf rückgängig: seine Buchungen in den Papierkorb, seine Zeilen sind wieder offen. EIN _save().
    undo(batchId) {
      if (!batchId || Imports._undoneSet().has(batchId)) return { removed: 0 };
      const fps = (_state.importLog || []).filter(e => e && e.batch === batchId).map(e => e.id);
      if (!fps.length) return { removed: 0 };
      const txs = (_state.transactions || []).filter(t => t.importId === batchId);
      txs.forEach(t => Trash._add('transaction', t));
      const ids = new Set(txs.map(t => t.id));
      _state.transactions = _state.transactions.filter(t => !ids.has(t.id));
      if (!Array.isArray(_state.importUndone)) _state.importUndone = [];
      _state.importUndone.push({ id: batchId, at: new Date().toISOString(), fps });
      _save();
      appLog('IMPORT', 'Rückgängig: ' + txs.length + ' Buchungen in den Papierkorb, ' + fps.length + ' Zeilen wieder offen');
      return { removed: txs.length, reopened: fps.length };
    },
  };

  // ── Wiederkehrende Ausgaben (v2.0) ──
  // Ersetzt fixedCosts. Kein autoGenerate-Flag mehr.
  // type: 'fixed' | 'variable' | 'savings'
  const Recurring = {
    getAll()    { return _state.recurring || []; },
    getActive() { return (_state.recurring || []).filter(r => !r.validUntil); },

    // Die Vorlagen, die in diesem Monat gelten — eine je Serie (gleiche Regel wie die Buchung)
    ownersInMonth(mmyyyy) {
      const recs = _state.recurring || [];
      const owner = recurringOwnerIndex(recs);
      const n = recMonthNum(mmyyyy);
      return recs.filter(r => owner(r, n) === r);
    },
    // Gilt diese Vorlage in irgendeinem Monat des Jahres?
    ownsInYear(rec, year) {
      const owner = recurringOwnerIndex(_state.recurring || []);
      for (let m = 1; m <= 12; m++) if (owner(rec, year * 12 + m) === rec) return true;
      return false;
    },

    // Invarianten — jede Vorlage im Store erfüllt sie, sonst wird die Änderung abgelehnt
    _check(r) {
      if (!String(r.name || '').trim())                 throw new Error('Name fehlt');
      if (typeof r.amount !== 'number' || !isFinite(r.amount) || r.amount === 0) throw new Error('Betrag ungültig');
      if (!RECURRING_TYPES.includes(r.type))            throw new Error('Typ ungültig: ' + r.type);
      if (!recMonthNum(r.validFrom))                    throw new Error('Startmonat ungültig (MM.JJJJ): ' + r.validFrom);
      if (r.validUntil) {
        if (!recMonthNum(r.validUntil))                 throw new Error('Endmonat ungültig (MM.JJJJ): ' + r.validUntil);
        if (recMonthNum(r.validUntil) < recMonthNum(r.validFrom)) throw new Error('Ende (' + r.validUntil + ') liegt vor dem Start (' + r.validFrom + ')');
      }
    },

    // Frist für den ganzen Vertrag setzen/entfernen: alle Fassungen der Serie bekommen denselben Eintrag.
    // Der Zeitpunkt ist immer jünger als jeder vorhandene — auch wenn die Uhr eines anderen Geräts vorgeht.
    // Speichert NICHT (Aufrufer: add/update in EINEM _save()).
    _setDeadline(rec, date) {
      const key = recurringSeriesKey(rec);
      const last = _state.recurring.reduce((m, r) => recurringSeriesKey(r) === key ? Math.max(m, _deadlineTs(r)) : m, 0);
      const at = new Date(Math.max(Date.now(), last + 1)).toISOString();
      _state.recurring = _state.recurring.map(r => recurringSeriesKey(r) === key ? { ...r, cancelBy: date, cancelByAt: at } : r);
    },
    _checkDeadline(date) {
      if (date && !validDay(date)) throw new Error('Frist ungültig — bitte ein Datum wählen');
    },

    // „Kündbar bis“ des Vertrags, zu dem diese Vorlage gehört ('JJJJ-MM-TT' oder null)
    deadlineOf(id) {
      const recs = _state.recurring || [], r = recs.find(x => x.id === id);
      return r ? recurringDeadline(recs, r).date : null;
    },

    // „Nächste Fristen“: je laufendem Vertrag höchstens ein Eintrag. Kommende zuerst (früheste oben), danach
    // vergangene (jüngste oben). Beendete Verträge fehlen; endet einer erst später, steht der Monat in endsIn.
    // id = die Fassung, die gerade gilt (sonst die neueste). today optional ('JJJJ-MM-TT', für Tests).
    deadlines(today) {
      const d = new Date();
      const now = today || d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const curN = parseInt(now.slice(0, 4)) * 12 + parseInt(now.slice(5, 7));
      const day = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000;
      const recs = _state.recurring || [], owner = recurringOwnerIndex(recs), series = {};
      recs.forEach(r => { const k = recurringSeriesKey(r); (series[k] = series[k] || []).push(r); });
      const endN = r => r.validUntil ? recMonthNum(r.validUntil) : Infinity;
      return Object.values(series).map(list => {
        const date = recurringDeadline(list, list[0]).date;
        const last = list.reduce((a, b) => endN(b) > endN(a) ? b : a);
        if (!date || endN(last) < curN) return null;
        const newest = list.reduce((a, b) => recMonthNum(b.validFrom) > recMonthNum(a.validFrom) ? b : a);
        const cur = list.find(r => owner(r, curN) === r) || newest;
        return { id: cur.id, name: cur.name, objectId: cur.objectId || null, date, days: day(date) - day(now), endsIn: last.validUntil || null };
      }).filter(Boolean).sort((a, b) => {
        if ((a.days < 0) !== (b.days < 0)) return a.days < 0 ? 1 : -1;
        return (a.days < 0 ? b.days - a.days : a.days - b.days) || String(a.name).localeCompare(String(b.name), 'de', { sensitivity: 'base' });
      });
    },

    // cancelBy (optional) gilt für die ganze Serie; leer lässt eine vorhandene Frist der Serie unberührt
    add(rec) {
      if (!_state.recurring) _state.recurring = [];
      Recurring._checkDeadline(rec.cancelBy);
      const full = {
        id:          generateId('rec'),
        name:        String(rec.name || '').trim(),
        amount:      r2(rec.amount     || 0),
        type:        rec.type          || 'fixed',
        categoryId:  rec.categoryId    || 'cat_sonstiges',
        objectId:    rec.objectId      || null,
        personId:    rec.personId      || 'person_1',
        validFrom:   rec.validFrom     || currentMonthStr(),
        validUntil:  rec.validUntil    || null,
      };
      Recurring._check(full);
      _state.recurring.push(full);
      if (rec.cancelBy) Recurring._setDeadline(full, rec.cancelBy);
      _reconcileRecurring();
      _save();
      appLog('recurring_add', full.name);
      return _state.recurring.find(r => r.id === full.id);
    },

    // ✏️ = Korrektur dieser Vorlage für ihren ganzen Zeitraum (Nutzer-Entscheid 18.10.2026).
    // Geänderte Felder gehen auch in ihre bereits gebuchten Buchungen. Eine Preisänderung ab
    // einem Monat ist split(). Die Vorlage wird als neues Objekt ersetzt — wer eine alte
    // Referenz hält, liest nie einen halb geänderten Stand (Ursache des ↕-Fehlers).
    update(id, changes) {
      if (!_state.recurring) _state.recurring = [];
      const idx = _state.recurring.findIndex(r => r.id === id);
      if (idx < 0) return null;
      const cur = _state.recurring[idx];
      // Frist ist keine Eigenschaft dieser Fassung, sondern des Vertrags → getrennt behandeln
      const { cancelBy, cancelByAt, ...own } = changes || {};
      const hadDeadline = recurringDeadline(_state.recurring, cur);
      const newDeadline = cancelBy === undefined ? hadDeadline.date : (cancelBy || null);
      Recurring._checkDeadline(newDeadline);
      const next = { ...cur, ...own, id };
      next.amount = r2(next.amount);
      if (typeof next.name === 'string') next.name = next.name.trim();
      if (!next.validUntil) next.validUntil = null;
      if (!next.objectId) next.objectId = null;
      Recurring._check(next);
      // Umbenannt/anderes Objekt = andere Serie: die Frist geht mit, auch wenn nur eine ältere Fassung sie trug
      if (recurringSeriesKey(next) !== recurringSeriesKey(cur)) mergeDeadline(next, { cancelBy: hadDeadline.date, cancelByAt: hadDeadline.at });
      _state.recurring[idx] = next;
      if (newDeadline !== hadDeadline.date) Recurring._setDeadline(next, newDeadline);
      const sync = {};
      if (next.amount !== cur.amount)                         sync.amount = next.amount;
      if (next.categoryId !== cur.categoryId)                 sync.categoryId = next.categoryId;
      if ((next.objectId || null) !== (cur.objectId || null)) sync.objectId = next.objectId;
      // M2: Namen mitziehen, damit Anzeige und Suche die Buchungen der Vorlage zuordnen
      if (next.name !== cur.name)                             sync.rawName = next.name;
      if (Object.keys(sync).length) {
        _state.transactions.forEach(tx => {
          if (tx.source === 'recurring' && tx.recurringId === id) Object.assign(tx, sync);
        });
      }
      _reconcileRecurring();
      _save();
      if (sync.amount !== undefined) appLog('recurring_update', next.name + ' korrigiert auf ' + next.amount);
      if (newDeadline !== hadDeadline.date) appLog('recurring_deadline', next.name + (newDeadline ? ' kündbar bis ' + newDeadline : ' Frist entfernt'));
      return _state.recurring.find(r => r.id === id);
    },

    // ⏹ Beenden: lastMonth = letzter Monat mit Zahlung. Spätere Buchungen der Vorlage gehen — auch
    // rückwirkend —, frühere bleiben; die Vorlage bleibt für die Historie der Jahre, in denen sie lief.
    // Über update(): gleiche Prüfungen (_check: Ende nicht vor Start), Abgleich im selben _save.
    end(id, lastMonth) {
      if (!recMonthNum(lastMonth)) throw new Error('Monat ungültig (MM.JJJJ)');
      const r = Recurring.update(id, { validUntil: lastMonth });
      if (r) appLog('recurring_end', r.name + ' beendet zum ' + lastMonth);
      return r;
    },

    // ↺ Ende aufheben — nur für wirklich beendete Vorlagen (eine ↕-Vorversion hat einen Nachfolger)
    resume(id) {
      if (Recurring.successorOf(id)) throw new Error('Für diese Vorlage gibt es schon eine neuere Version');
      const r = Recurring.update(id, { validUntil: null });
      if (r) appLog('recurring_resume', r.name + ' läuft wieder');
      return r;
    },

    // Neuere Version derselben Serie (Name + Objekt), die nach dem Ende beginnt → dann war es eine
    // Betragsänderung (↕), kein Vertragsende
    successorOf(id) {
      const recs = _state.recurring || [];
      const r = recs.find(x => x.id === id);
      if (!r || !r.validUntil) return null;
      const end = recMonthNum(r.validUntil), key = recurringSeriesKey(r);
      return recs.find(o => o.id !== r.id && recurringSeriesKey(o) === key && recMonthNum(o.validFrom) > end) || null;
    },

    // Beendet im Jahr: Ende liegt in diesem Jahr und vor dem laufenden Monat, ohne Nachfolger
    endedInYear(rec, year) {
      if (!rec || !rec.validUntil) return false;
      const end = recMonthNum(rec.validUntil);
      return Math.floor((end - 1) / 12) === year && end < recMonthNum(currentMonthStr()) && !Recurring.successorOf(rec.id);
    },

    // Reihenfolge für die Fixkosten-Liste: Fassungen einer Serie (Name + Objekt) stehen immer
    // zusammen, die ältere oben. sortBy: 'default' (Position der ersten Fassung), 'name' (A–Z),
    // 'amount' (teuerste zuerst — Betrag der Fassung, die in refMonth gilt, sonst der neuesten).
    // dir 'asc'/'desc' kehrt die Richtung um (ohne Angabe: Name A–Z, Betrag teuerste zuerst)
    sortForList(list, sortBy, refMonth, dir) {
      const owner = recurringOwnerIndex(_state.recurring || []);
      const refN = recMonthNum(refMonth || currentMonthStr());
      const groups = [], byKey = {};
      (list || []).forEach((r, i) => {
        const k = recurringSeriesKey(r);
        if (!byKey[k]) { byKey[k] = { first: i, items: [] }; groups.push(byKey[k]); }
        byKey[k].items.push(r);
      });
      groups.forEach(g => {
        g.items.sort((a, b) => recMonthNum(a.validFrom) - recMonthNum(b.validFrom));
        const cur = g.items.find(r => owner(r, refN) === r) || g.items[g.items.length - 1];
        g.name = String(cur.name || ''); g.amount = Math.abs(cur.amount || 0);
      });
      const byName = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }) || a.first - b.first;
      if (sortBy === 'name')        groups.sort((a, b) => (dir === 'desc' ? -1 : 1) * byName(a, b));
      else if (sortBy === 'amount') groups.sort((a, b) => (dir === 'asc' ? 1 : -1) * (a.amount - b.amount) || byName(a, b));
      else                          groups.sort((a, b) => a.first - b.first);
      return groups.reduce((out, g) => out.concat(g.items), []);
    },

    // ↕ Betrag ab Monat: alte Version endet im Vormonat, neue übernimmt deren ursprüngliches Ende.
    // Beide Versionen und die Buchungen gehen in EINEM _save().
    split(id, fromMonth, amount) {
      const old = (_state.recurring || []).find(r => r.id === id);
      if (!old) throw new Error('Eintrag nicht gefunden');
      const fromNum = recMonthNum(fromMonth);
      if (!fromNum) throw new Error('Monat ungültig (MM.JJJJ)');
      if (fromNum <= recMonthNum(old.validFrom)) throw new Error('Datum muss nach dem Start-Monat des Eintrags liegen');
      if (old.validUntil && fromNum > recMonthNum(old.validUntil)) throw new Error('Datum liegt nach Ende des Eintrags (' + old.validUntil + ')');
      const newRec = {
        id:         generateId('rec'),
        name:       old.name,
        amount:     r2(amount),
        type:       old.type,
        categoryId: old.categoryId,
        objectId:   old.objectId || null,
        personId:   old.personId || 'person_1',
        validFrom:  fromMonth,
        validUntil: old.validUntil || null,
      };
      const skips = (old.skipMonths || []);
      if (skips.length) newRec.skipMonths = skips.filter(m => recMonthNum(m) >= fromNum);
      const dl = recurringDeadline(_state.recurring, old);   // neue Fassung trägt die Frist des Vertrags mit
      if (dl.at) { newRec.cancelBy = dl.date; newRec.cancelByAt = dl.at; }
      Recurring._check(newRec);
      const oldNext = { ...old, validUntil: _prevMonthStr(fromMonth) };
      if (skips.length) oldNext.skipMonths = skips.filter(m => recMonthNum(m) < fromNum);
      Recurring._check(oldNext);
      _state.recurring = _state.recurring.map(r => r.id === id ? oldNext : r);
      _state.recurring.push(newRec);
      _reconcileRecurring();
      _save();
      appLog('recurring_update', old.name + ' ab ' + fromMonth + ': ' + newRec.amount);
      return newRec;
    },

    delete(id) {
      if (!_state.recurring) return;
      const rec = _state.recurring.find(r => r.id === id);
      if (!rec) return;
      Trash._add('recurring', rec);
      _state.recurring = _state.recurring.filter(r => r.id !== id);
      // Automatisch gebuchte Transaktionen dieses Templates ab aktuellem Monat löschen
      // (historische Daten vor dem Löschen bleiben erhalten — der Abgleich macht sie manuell
      // und merkt sich die Herkunft für Trash.restore)
      const currentNum = _mmyyyyToNum(currentMonthStr());
      const removed = _state.transactions.filter(tx =>
        tx.source === 'recurring' && tx.recurringId === id && _mmyyyyToNum(tx.date) >= currentNum
      ).length;
      _state.transactions = _state.transactions.filter(tx =>
        !(tx.source === 'recurring' && tx.recurringId === id && _mmyyyyToNum(tx.date) >= currentNum)
      );
      _reconcileRecurring();
      _save();
      appLog('recurring_delete', rec.name + (removed ? ' (' + removed + ' Buchungen entfernt)' : ''));
    },
  };

  // Rückwärtskompatibilität: FixedCosts zeigt auf Recurring
  const FixedCosts = Recurring;

  // ── Papierkorb ──
  const TRASH_TTL_DAYS = 30;
  const Trash = {
    _add(type, item) {
      if (!_state.trash) _state.trash = [];
      _state.trash.push({ id: generateId('tr'), type, item: JSON.parse(JSON.stringify(item)), deletedAt: new Date().toISOString() });
    },
    getAll()  { return _state.trash || []; },
    purgeOld() {
      if (!_state.trash?.length) return;
      const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - TRASH_TTL_DAYS);
      const before = _state.trash.length;
      _state.trash = _state.trash.filter(e => { var d = new Date(e.deletedAt); return !isNaN(d) && d > cutoff; });
      if (_state.trash.length < before) _save();
    },
    restore(trashId) {
      if (!_state.trash) return;
      const entry = _state.trash.find(e => e.id === trashId);
      if (!entry) return;
      // Einfache Typen: zurücklegen, sofern die id nicht schon wieder da ist (Sync-Merge)
      const LIST = { category: 'categories', object: 'objects', asset: 'assets', fsa: 'freistellungsauftraege', income: 'incomes' };
      const key = LIST[entry.type];
      if (key) {
        if (!Array.isArray(_state[key])) _state[key] = [];
        if (!_state[key].some(x => x.id === entry.item.id)) _state[key].push(entry.item);
      }
      if (entry.type === 'recurring') {
        const rec = entry.item;
        if (!_state.recurring.some(r => r.id === rec.id)) _state.recurring.push(rec);
        // 3d: alte Buchungen wieder anbinden statt die Historie doppelt neu zu buchen
        _state.transactions.forEach(tx => {
          if (tx.source === 'manual' && tx.origRecurringId === rec.id) {
            tx.source = 'recurring';
            tx.recurringId = rec.id;
            delete tx.origRecurringId;
          }
        });
      }
      if (entry.type === 'transaction') {
        const t = entry.item;
        // Gelöschte Fixkosten-Buchung: Monat wieder freigeben, der Abgleich bucht ihn neu
        const rec = t.source === 'recurring' && t.recurringId
          ? (_state.recurring || []).find(r => r.id === t.recurringId) : null;
        if (rec && (rec.skipMonths || []).includes(t.date)) {
          rec.skipMonths = rec.skipMonths.filter(m => m !== t.date);
          if (!rec.skipMonths.length) delete rec.skipMonths;
        } else {
          // Nur zurückholen, wenn sie nicht schon wieder da ist (Sync-Merge / Fixkosten-Generator)
          const dup = _state.transactions.some(x => x.id === t.id
            || (t.source === 'recurring' && t.recurringId && x.source === 'recurring'
                && x.recurringId === t.recurringId && x.date === t.date)
            // Import: dieselbe Bankzeile ist nach „Rückgängig“ evtl. neu übernommen (andere id) → nicht doppelt
            || (t.source === 'import' && t.sourceRef && x.source === 'import' && x.sourceRef === t.sourceRef));
          if (!dup) _state.transactions.push(t);
        }
      }
      if (entry.type === 'recurring' || entry.type === 'transaction') _reconcileRecurring();
      // Aus deletedSystemCats entfernen falls vorhanden
      if (entry.type === 'category' && _state.settings.deletedSystemCats) {
        _state.settings.deletedSystemCats = _state.settings.deletedSystemCats.filter(id => id !== entry.item.id);
      }
      _state.trash = _state.trash.filter(e => e.id !== trashId);
      _save();
      appLog('PAPIERKORB', 'Wiederhergestellt: ' + (entry.item.name || entry.item.rawName || entry.item.institution || trashId));
    },
    permanentDelete(trashId) {
      if (!_state.trash) return;
      _state.trash = _state.trash.filter(e => e.id !== trashId);
      _save();
    },
    clear() { _state.trash = []; _save(); },
  };

  // ── Currencies ──
  const Currencies = {
    getAll()    { return _state.currencies || []; },
    getActive() { return ((_state.currencies)||[]).filter(c => c.active); },

    toggle(code) {
      const c = (_state.currencies||[]).find(c => c.code === code);
      if (c) { c.active = !c.active; _save(); }
    },

    updateRate(code, rate) {
      const c = (_state.currencies||[]).find(c => c.code === code);
      if (!c) return;
      c.rate = r4(rate); c.updatedAt = new Date().toISOString();
      // ESPP rechnet mit eurUsdKurs — im selben _save() mitziehen, sonst zeigen Gesamtwert und Start den alten Dollarkurs
      if (code === 'USD' && _state.espp && _state.espp.settings) _state.espp.settings.eurUsdKurs = c.rate;
      _save();
    },

    add(cur) {
      if (!_state.currencies) _state.currencies = [];
      if (_state.currencies.find(c => c.code === cur.code)) return false;
      _state.currencies.push({ code:cur.code, name:cur.name, symbol:cur.symbol||cur.code, rate:r4(cur.rate||1), active:true });
      _save(); return true;
    },

    remove(code) {
      if (!_state.currencies) return;
      _state.currencies = _state.currencies.filter(c => c.code !== code);
      _save();
    },

    // Fremdwährungsbetrag → EUR
    toEUR(amount, code) {
      if (!code || code === 'EUR') return r2(amount);
      const c = (_state.currencies||[]).find(c => c.code === code);
      return c ? r2(amount / c.rate) : r2(amount);
    },

    getSymbol(code) {
      if (!code || code === 'EUR') return '€';
      const c = (_state.currencies||[]).find(c => c.code === code);
      return c ? c.symbol : code;
    },
  };

  // ── Settings ──
  const Settings = {
    get()           { return _state.settings; },
    getBudget()     { return _state.budget; },
    getInflation()  { return _state.inflation; },
    getRetirement() { return _state.retirement; },

    setBudget(fix, frei, spar) {
      if (Math.round(fix + frei + spar) !== 100) throw new Error('Budget muss 100% ergeben');
      _state.budget = { fixPct:fix, freiPct:frei, sparPct:spar };
      _save();
    },

    getCategoryBudgets() { return _state.categoryBudgets || {}; },
    setCategoryBudget(catId, amount) {
      if (!_state.categoryBudgets) _state.categoryBudgets = {};
      _state.categoryBudgets[catId] = Math.max(0, amount);
      _save();
    },
    removeCategoryBudget(catId) {
      if (_state.categoryBudgets) delete _state.categoryBudgets[catId];
      _save();
    },

    setInflation(year, rate) {
      _state.inflation[year] = rate;
      _save();
    },

    deleteInflation(year) {
      delete _state.inflation[year];
      _save();
    },

    getApiKey(service) { return (_state.settings.apiKeys||{})[service]||''; },
    setApiKey(service, key) {
      if(!_state.settings.apiKeys) _state.settings.apiKeys={};
      _state.settings.apiKeys[service]=key;
      _save();
    },

    setAzureSync(config) {
      if (!_state.settings.azureSync) _state.settings.azureSync = {};
      Object.assign(_state.settings.azureSync, config);
      var _prev = _suppressTouch; _suppressTouch = true;
      try { _save(); } finally { _suppressTouch = _prev; }
    },

    updateRetirementProfile(personId, changes) {
      if (!_state.retirement.profiles[personId]) return;
      deepMerge(_state.retirement.profiles[personId], changes);
      _save();
    },

    addRetirementScenario(scenario) {
      const full = {
        id:        generateId('sz'),
        name:      scenario.name,
        createdAt: new Date().toISOString(),
        overrides: scenario.overrides || {},
        isPinned:  false,
      };
      _state.retirement.scenarios.push(full);
      _save();
      return full;
    },

    updateScenarioClassReturns(scenarioId, classReturns) {
      const idx = _state.retirement.scenarios.findIndex(s => s.id === scenarioId);
      if (idx < 0) return;
      if (!_state.retirement.scenarios[idx].classReturns) _state.retirement.scenarios[idx].classReturns = {};
      Object.assign(_state.retirement.scenarios[idx].classReturns, classReturns);
      _save();
    },

    updateScenarioInflationRate(scenarioId, rate) {
      const idx = _state.retirement.scenarios.findIndex(s => s.id === scenarioId);
      if (idx < 0) return;
      if (!_state.retirement.scenarios[idx].overrides) _state.retirement.scenarios[idx].overrides = {};
      _state.retirement.scenarios[idx].overrides.inflationRate = rate;
      _save();
    },
  };

  // ── Ruhestandsplan — Regeln siehe mergePlan ──
  const Retirement = {
    // Geltender Wert oder null (fehlt, entfernt oder ungültig)
    value(key) {
      const p = _state.retirement && _state.retirement.plan;
      const v = p && p.werte ? p.werte[key] : null;
      if (!planValid(key, v)) return null;
      return typeof v === 'object' ? Object.assign({}, v) : v;   // Kopie: Aufrufer ändern den Stand nie nebenbei
    },
    // changes: { feld: wert | null }. Nur echte Änderungen bekommen eine neue Zeit, ungültige Werte werden abgelehnt.
    // Liefert true, wenn etwas geändert wurde.
    updatePlan(changes) {
      const neu = Object.keys(changes || {}).filter(k => {
        if (changes[k] !== null && !planValid(k, changes[k])) throw new Error('Ungültiger Wert für ' + k);
        return JSON.stringify(changes[k]) !== JSON.stringify(Retirement.value(k));
      });
      if (!neu.length) return false;
      const ret = _state.retirement;
      if (!ret.plan || typeof ret.plan !== 'object') ret.plan = {};
      const p = ret.plan;
      if (!p.werte || typeof p.werte !== 'object') p.werte = {};
      if (!p.at || typeof p.at !== 'object') p.at = {};
      neu.forEach(k => {
        // immer jünger als der Stand, der hier zu sehen war — auch wenn die Uhr dieses Geräts nachgeht
        const t = Math.max(Date.now(), _planTs(p, k) + 1);
        p.werte[k] = changes[k];
        p.at[k] = new Date(t).toISOString();
      });
      _save();
      return true;
    },
  };

  return {
    load, get, reset, save: _save,
    replaceState, wipe, writeLock, loadError, rawData,
    appLog,
    Transactions,
    Categories,
    Objects,
    Salary,
    Assets,
    Freistellung,
    Retirement,
    Incomes,
    Imports,
    Recurring,
    FixedCosts,   // backward compat alias
    Settings,
    Currencies,
    Trash,
    generateRecurringTransactions,
    generateFixcostTransactions,  // backward compat alias
    cleanupRecurringDuplicates,
  };
})();

// ═══════════════════════════════════════════════════════════════
// BACKUP-MANAGER
// ═══════════════════════════════════════════════════════════════

const BackupManager = {
  /** Erstellt einen vollständigen Snapshot */
  create(label) {
    const store = Store.get();
    const backup = {
      _backup: {
        format:        'fpbackup',
        formatVersion: 1,
        exportedAt:    new Date().toLocaleString('de-DE'),
        appVersion:    FP_VERSION,
        storeVersion:  STORE_VERSION,
        label:         label || 'Manuell',
      },
      store,
    };
    return backup;
  },

  /** Download als .fpbackup Datei — DOM-Trigger über fp:download-Event (app.js) */
  download(label) {
    const backup   = BackupManager.create(label);
    // Auto-Sicherungs-Historie mit exportieren (Datensicherheit): liegt sonst nur im
    // localStorage dieses Geräts und ist bei "Website-Daten löschen" verloren. Beim
    // Import wird sie wiederhergestellt (mergeAutoBackups). Nur hier anhängen — NICHT in
    // create(), sonst würden Auto-Backup/Azure-Push die Historie endlos selbst verschachteln.
    backup.autoBackups = BackupManager.getAutoBackups();
    const json     = JSON.stringify(backup, null, 2);
    const date     = new Date().toLocaleDateString('de-DE').replace(/\./g, '-');
    const time     = new Date().toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit', second:'2-digit'}).replace(/:/g, '-');
    const filename = `Finanzplaner_Backup_${date}_${time}.fpbackup`;
    BackupManager._saveAutoBackup(backup);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('fp:download', { detail: { json, filename } }));
    }
  },

  /** Azure-Sync-Einstellungen dieses Geräts — gehören nie zum importierten Inhalt */
  _deviceAzureSync() {
    try {
      if (Store.writeLock() === 'load-failed') {
        return JSON.parse(Store.rawData() || '{}')?.settings?.azureSync || null;
      }
      return Store.get().settings?.azureSync || null;
    } catch(e) { return null; }
  },

  /** Übernimmt einen geprüften Stand: Gerätesync behalten (bzw. opts.azureSync), dann ersetzen.
   *  1e: lastETag bleibt erhalten — die UI markiert danach „lokal geändert", damit der Sync den
   *  übernommenen Stand hochlädt bzw. bei fremden Änderungen fragt, statt ihn still zu überschreiben. */
  _apply(migrated, opts) {
    const cur = BackupManager._deviceAzureSync();
    if (migrated.settings) {
      if (cur) migrated.settings.azureSync = Object.assign({}, cur);
      if (opts.azureSync) migrated.settings.azureSync = Object.assign({}, migrated.settings.azureSync || {}, opts.azureSync);
    }
    Store.replaceState(migrated, opts.log || null);
  },

  /** Import aus .fpbackup Datei.
   *  opts.azureSync — Sync-Felder, die nach dem Import gelten (Pull: neuer ETag usw.)
   *  opts.log       — [level, msg] Log-Eintrag, der mit dem neuen Stand gespeichert wird */
  import(file, opts) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        let raw;
        try { raw = JSON.parse(e.target.result); }
        catch(err) { return reject(new Error('Datei konnte nicht gelesen werden: ' + err.message)); }
        try { resolve(BackupManager.importData(raw, opts)); }
        catch(err) { reject(err); }
      };
      // M5: Lesefehler abfangen — sonst hängt das Promise (und bei Sync-Pull _busy=true) für immer
      reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden (Lesefehler).'));
      reader.readAsText(file);
    });
  },

  /** Übernimmt einen bereits geparsten .fpbackup-Inhalt SYNCHRON (Paket 2). Der Sync prüft
   *  „lokal nichts offen" und ersetzt im selben Takt — dazwischen kann keine Eingabe landen.
   *  Wirft bei ungültigem Inhalt; der übergebene Inhalt wird nicht verändert. */
  importData(raw, opts) {
    opts = opts || {};
    if (!raw || raw._backup?.format !== 'fpbackup') {
      throw new Error('Ungültiges Format — nur .fpbackup-Dateien werden akzeptiert.');
    }
    const backupStoreVersion = raw._backup?.storeVersion;
    if (backupStoreVersion && backupStoreVersion > STORE_VERSION) {
      throw new Error(
        `Backup zu neu (Version ${backupStoreVersion}), diese App kennt nur Version ${STORE_VERSION}. ` +
        `Bitte die aktuelle App-Version verwenden.`
      );
    }
    const data = JSON.parse(JSON.stringify(raw.store || raw));
    // Grundstruktur prüfen bevor Migration
    if (!Array.isArray(data.transactions) || !Array.isArray(data.categories) || !Array.isArray(data.persons)) {
      throw new Error('Backup-Datei beschädigt oder unvollständig — Grundstruktur fehlt.');
    }
    const migrated = migrateStore(data);
    const errors = validateStore(migrated);
    if (errors.length > 0) throw new Error('Validierungsfehler: ' + errors.join(', '));
    // Backup vor dem Import (bei unlesbaren Daten gibt es keinen sinnvollen „Vorher"-Stand)
    if (!Store.writeLock()) BackupManager._saveAutoBackup(BackupManager.create('Vor Import'));
    // H7: wirft bei vollem Speicher mit klarer Meldung; dann bleibt alles beim Alten
    BackupManager._apply(migrated, opts);
    // Auto-Sicherungs-Historie aus dem Backup wiederherstellen/mergen (Datensicherheit):
    // nach Geräteverlust/„Website-Daten löschen" ist die Historie sonst weg. Best-effort —
    // ein Fehler hier darf den erfolgreichen Daten-Import nicht scheitern lassen.
    try { BackupManager.mergeAutoBackups(raw.autoBackups); } catch(e) {}
    return {
      ok: true,
      transactions: migrated.transactions?.length || 0,
      categories:   migrated.categories?.length   || 0,
      warnings:     errors,
    };
  },

  /** Eine Auto-Sicherung enthält nur {_backup, store} — nie die Liste anderer Sicherungen
   *  (download() hängt autoBackups an; früher landete das verschachtelt in der Historie). */
  _slim(entry) {
    if (!entry || typeof entry !== 'object') return entry;
    const d = entry.data;
    if (!d || typeof d !== 'object' || !d.store) return entry; // Altformat: data = Store selbst
    return { timestamp: entry.timestamp, label: entry.label, data: { _backup: d._backup, store: d.store } };
  },

  /** Auto-Backup in LocalStorage (max 5) */
  _saveAutoBackup(backup) {
    // Bei Ladefehler/ersetztem Stand nichts sichern — sonst verdrängt ein leerer Stand gute Sicherungen
    if (Store.writeLock()) return;
    let backups = [];
    try { backups = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]'); } catch(e) {}
    if (!Array.isArray(backups)) backups = [];
    backups = backups.map(BackupManager._slim);
    backups.unshift(BackupManager._slim({
      timestamp: new Date().toISOString(),
      label:     backup._backup?.label || 'Auto',
      data:      backup,
    }));
    // M13: bei vollem Speicher schrittweise ältere Auto-Backups verwerfen, statt still
    // zu scheitern (sonst denkt der Nutzer, er sei gesichert).
    for (let keep = MAX_AUTO_BACKUPS; keep >= 1; keep--) {
      try {
        localStorage.setItem(BACKUP_KEY, JSON.stringify(backups.slice(0, keep)));
        return;
      } catch(e) { /* Quota — mit weniger Backups erneut versuchen */ }
    }
    console.warn('[Backup] Auto-Backup fehlgeschlagen: Speicher voll');
    if (typeof window !== 'undefined' && window.toast) toast('⚠ Auto-Backup fehlgeschlagen — Speicher voll');
  },

  getAutoBackups() {
    try {
      return JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
    } catch { return []; }
  },

  /** Beim Import mitgelieferte Auto-Sicherungs-Historie mit der lokalen zusammenführen.
   *  Dedupe nach timestamp, neueste zuerst, auf MAX_AUTO_BACKUPS begrenzt — quota-sicher
   *  (gleiche schrittweise Schreiblogik wie _saveAutoBackup). */
  mergeAutoBackups(incoming) {
    if (!Array.isArray(incoming) || incoming.length === 0) return;
    let merged = BackupManager.getAutoBackups().map(BackupManager._slim);
    const seen = new Set(merged.map(b => b && b.timestamp));
    incoming.forEach(b => {
      if (b && b.timestamp && !seen.has(b.timestamp)) { merged.push(BackupManager._slim(b)); seen.add(b.timestamp); }
    });
    merged.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
    for (let keep = MAX_AUTO_BACKUPS; keep >= 1; keep--) {
      try { localStorage.setItem(BACKUP_KEY, JSON.stringify(merged.slice(0, keep))); return; } catch(e) {}
    }
  },

  restoreAutoBackup(index, opts) {
    const backups = BackupManager.getAutoBackups();
    if (!backups[index]) throw new Error('Backup nicht gefunden');
    // Kopie: der Eintrag bleibt unverändert in der Historie, auch wenn migrateStore patcht
    const data = JSON.parse(JSON.stringify(backups[index].data?.store || backups[index].data));
    // H8: vor dem Schreiben validieren — sonst wird ein korruptes Backup zum Hauptstore
    const migrated = migrateStore(data);
    const errors = validateStore(migrated);
    if (errors.length > 0) throw new Error('Backup beschädigt: ' + errors.join(', '));
    BackupManager._apply(migrated, opts || {});
    return { ok: true };
  },
};

// H5: ExcelImporter (source:'excel') entfernt — war toter Code, nie aufgerufen.
// Der aktive Import läuft über stImportAusgaben() in app.js (source:'import').

// ═══════════════════════════════════════════════════════════════
// CALCULATOR — Alle Berechnungen (kein UI-Code)
// ═══════════════════════════════════════════════════════════════

// ── Steuertarif, Besteuerungs-/Ertragsanteil und Beitragssätze stehen in ruhestand.js (wird vorher geladen) ──
// Eine Wahrheit für Seite und Web Worker, hier keine Kopie. Der Zugriff passiert bewusst erst beim Rechnen: Lädt ein Gerät
// kurz nach einem Update noch das alte index.html, fehlt ruhestand.js — dann fällt nur der Rente-Tab aus, nicht die App.
function rpCalcIncomeTax(zvE, isSplit)   { return FPRuhestand.einkommensteuer(zvE, isSplit); }
function besteuerungsanteil(jahr)        { return FPRuhestand.besteuerungsanteil(jahr); }
function ertragsanteil(alter)            { return FPRuhestand.ertragsanteil(alter); }
function pvSatzNachKindern(kinderAnzahl) { return FPRuhestand.pvSatzNachKindern(kinderAnzahl); }
const SV_SAETZE = typeof FPRuhestand === 'undefined' ? {} : FPRuhestand.SV_SAETZE;

// ── Netto-Berechnung aller Rentenquellen (GKV, aktuelles Recht 2026) ─────────
// type: 'gesetzlich' | 'betriebsrente' | 'ruerup' | 'bav' | 'privat'
// Quellen:
//   - Gesetzl. Rente: halber KV (DRV trägt andere Hälfte), voller PV, Kohortenversteuerung
//   - Betriebsrente/bAV: voller KV oberhalb Freibetrag (§229 SGB V), voller PV, 100% steuerpflichtig
//   - Rürup (Basis-Rente): KEINE KV/PV (kein Versorgungsbezug nach §229 SGB V), Kohortenversteuerung
//   - Private RV: KEINE KV/PV, Ertragsanteilbesteuerung nach §22 Nr.1 Satz 3 EStG
function rpCalcNetAmounts(retirementYear, amounts, opts) {
  const isSplit       = opts && opts.steuerVeranlagung === 'gemeinsam';
  const kinderAnzahl  = (opts && opts.kinderAnzahl != null) ? opts.kinderAnzahl : (opts && opts.hatKinder ? 1 : 0);

  const bA = besteuerungsanteil(retirementYear);

  // Sozialversicherungssätze 2026 — zentral aus SV_SAETZE (R13)
  const kvZusatz   = (opts && opts.kvZusatzbeitrag != null) ? opts.kvZusatzbeitrag : 2.9;
  const kvHalb     = (SV_SAETZE.kvAllgemein + kvZusatz) / 2 / 100;  // Gesetzl. Rente: Rentner zahlt Hälfte
  const kvVoll     = (SV_SAETZE.kvAllgemein + kvZusatz) / 100;  // bAV/Versorgungsbezug: voller Satz (kein DRV-Zuschuss), folgt dem Zusatzbeitrag
  const kvFreibetr = SV_SAETZE.kvFreibetragBav;   // 1/20 Bezugsgröße, §226 SGB V
  const pvSatz     = pvSatzNachKindern(kinderAnzahl);  // gestaffelt nach Kinderzahl, §55 SGB XI

  const g = amounts.gesetzlich || 0;
  const d = amounts.direkt     || 0;
  const ru = amounts.ruerup    || 0;

  // Weitere aufgeteilt: bAV-Typ (wie Betriebsrente) vs. Privat (keine KV/PV)
  const weitereArr  = amounts.weitere || [];
  const wBavTotal   = weitereArr.filter(w => w.type === 'bav').reduce((s, w) => s + (w.brutto||0), 0);
  const wPrivTotal  = weitereArr.filter(w => w.type !== 'bav').reduce((s, w) => s + (w.brutto||0), 0);
  // Ertragsanteil §22 Nr.1 Satz 3 EStG — gewichtet nach Startalter
  const privArr   = weitereArr.filter(w => w.type !== 'bav');
  const eaAnteil = wPrivTotal > 0
    ? privArr.reduce((s, w) => s + (w.brutto||0) * ertragsanteil(w.startAge||67) / 100, 0) / wPrivTotal
    : 0.18;

  // ── KV/PV ──
  const gKV  = g * kvHalb;
  const gPV  = g * pvSatz;

  // Aggregierter bAV-Freibetrag gilt für d + wBavTotal zusammen (§226 SGB V Abs.1 S.1)
  const gesamtBav   = d + wBavTotal;
  const kvBavBasis  = Math.max(0, gesamtBav - kvFreibetr);
  const dKV  = gesamtBav > 0 ? (d / gesamtBav) * kvBavBasis * kvVoll : 0;
  const dPV  = d * pvSatz;
  const wBKV = gesamtBav > 0 ? (wBavTotal / gesamtBav) * kvBavBasis * kvVoll : 0;
  const wBPV = wBavTotal * pvSatz;
  // Rürup & privat: keine KV/PV

  // ── Einkommensteuer ──

  // zvE = steuerpflichtige Renteneinkünfte abzgl. Werbungskostenpauschale (§9a EStG).
  // WICHTIG: Grundfreibetrag hier NICHT abziehen — er ist bereits im Tarif rpCalcIncomeTax
  // enthalten (Tarifzone beginnt über 12.348 €). Ein zusätzlicher Abzug würde den
  // Grundfreibetrag doppelt anrechnen und die Steuer massiv unterschätzen.
  // Steuer wird PRO PERSON als Einzelveranlagung gerechnet (isSplit=false); der
  // Splittingvorteil bei gemeinsamer Veranlagung wird EINMAL zentral in rpRenderMain() angewandt.
  const stpflichtigJahr = Math.max(0,
    (g + ru) * bA * 12          // Gesetzl. + Rürup: Kohortenversteuerung
    + (d + wBavTotal) * 12      // bAV: 100% steuerpflichtig
    + wPrivTotal * eaAnteil * 12  // Private RV: Ertragsanteil
    - SV_SAETZE.werbungskostenPauschale  // §9a Abs. 1 Nr. 3 EStG (pro Person)
  );
  const estJahr  = rpCalcIncomeTax(stpflichtigJahr, false);
  const estMonat = estJahr / 12;
  // Grenzsteuersatz für Günstigerprüfung §32d Abs. 6 EStG
  const marginalRate = stpflichtigJahr > 0
    ? (rpCalcIncomeTax(stpflichtigJahr + 1000, false) - estJahr) / 1000
    : 0;

  // Steuer proportional auf Quellen verteilen
  const gesamtB = g + d + ru + wBavTotal + wPrivTotal;
  const t = x => gesamtB > 0 ? estMonat * x / gesamtB : 0;

  const gesNetto  = r2(Math.max(0, g - gKV - gPV - t(g)));
  const dirNetto  = r2(Math.max(0, d - dKV - dPV - t(d)));
  const ruNetto   = r2(Math.max(0, ru - t(ru)));
  const wBNetto   = r2(Math.max(0, wBavTotal - wBKV - wBPV - t(wBavTotal)));
  const wPNetto   = r2(Math.max(0, wPrivTotal - t(wPrivTotal)));

  // Per-Eintrag
  const weitereNettoArr = weitereArr.map(w => {
    const brutto = w.brutto || 0;
    const isBav  = w.type === 'bav';
    const pool   = isBav ? wBavTotal : wPrivTotal;
    const poolN  = isBav ? wBNetto   : wPNetto;
    return Object.assign({}, w, { netto: pool > 0 ? r2(poolN * brutto / pool) : 0 });
  });

  return {
    gesNetto, dirNetto, ruNetto,
    weitereNetto: r2(wBNetto + wPNetto),
    weitereNettoArr,
    gesamtNetto: r2(gesNetto + dirNetto + ruNetto + wBNetto + wPNetto),
    besteuerungsanteil: r2(bA * 100),
    estMonat: r2(estMonat),
    kvFreibetr,
    gKV: r2(gKV), gPV: r2(gPV),
    dKV: r2(dKV), dPV: r2(dPV),
    gesamtBrutto: r2(gesamtB),
    marginalRate: r2(marginalRate * 100) / 100,
    stpflichtigJahr,
  };
}

// ── Depot-Entnahme-Simulation (R10): EINE monatliche Engine als einzige Wahrheit ──
// Früher rechneten Haltbarkeit + Worst-Case monatlich, der Verlaufs-Chart aber jährlich
// → angezeigte Haltbarkeit ≠ Chart-Verlauf. Jetzt nutzen alle drei diese Funktion:
// monatliche Verzinsung + monatliche (reale) Entnahme, optional Guardrails (−10 % unter
// 80 %-Schwelle, zurück ab 95 %) und Post-Renten-Bonusse. Liefert die Haltbarkeit in
// Monaten UND – bei collectPlan – Jahres-Snapshots für den Chart (konsistent getaktet).
function _simDepot(opts) {
  const start            = opts.start;
  const entnahmeNetto    = opts.entnahmeNetto;
  const monthlyReturn    = opts.monthlyReturn;
  const effectiveTaxRate = opts.effectiveTaxRate;
  const guardrailsAktiv  = !!opts.guardrailsAktiv;
  const bonusMonate      = opts.bonusMonate || [];
  const targetAge        = opts.targetAge;
  const maxMonate        = opts.maxMonate || 720;
  const collectPlan      = !!opts.collectPlan;

  let d = start;
  let monate = 0;
  let entnahmeAktNetto = entnahmeNetto;
  let grAktiv = false;
  const grFloor = start * 0.80;
  const grCeil  = start * 0.95;
  const plan = [];
  let jahrEntnahmeNetto = 0, jahrRendite = 0;
  // Startpunkt = Rentenbeginn mit vollem Depot (noch keine Entnahme). Damit beginnt der
  // Chart korrekt bei targetAge und die UI-Highlight-Zeile (alter === targetAge) existiert.
  if (collectPlan) {
    plan.push({ alter: targetAge, depot: Math.max(0, Math.round(d)),
                entnahme: 0, rendite: 0, guardrailAktiv: false });
  }

  while (d > 0 && monate < maxMonate) {
    bonusMonate.forEach(b => { if (monate === b.monat) d += b.wert; });
    if (guardrailsAktiv) {
      if (!grAktiv && d < grFloor)     { entnahmeAktNetto = r2(entnahmeNetto * 0.90); grAktiv = true; }
      else if (grAktiv && d >= grCeil) { entnahmeAktNetto = entnahmeNetto; grAktiv = false; }
    }
    const bruttoM = entnahmeAktNetto > 0 ? r2(entnahmeAktNetto / (1 - effectiveTaxRate)) : 0;
    jahrRendite       += d * monthlyReturn;
    jahrEntnahmeNetto += entnahmeAktNetto;
    d = d * (1 + monthlyReturn) - bruttoM;  // R9: real → Entnahme in heutiger Kaufkraft konstant
    monate++;
    if (collectPlan && monate % 12 === 0) {
      plan.push({ alter: targetAge + monate / 12, depot: Math.max(0, Math.round(d)),
                  entnahme: Math.round(jahrEntnahmeNetto), rendite: Math.round(jahrRendite),
                  guardrailAktiv: grAktiv });
      jahrEntnahmeNetto = 0; jahrRendite = 0;
    }
  }
  // angebrochenes letztes Jahr für den Chart abschließen (Depot bis zum Aufbrauchen sichtbar)
  if (collectPlan && monate % 12 !== 0) {
    plan.push({ alter: targetAge + Math.ceil(monate / 12), depot: Math.max(0, Math.round(d)),
                entnahme: Math.round(jahrEntnahmeNetto), rendite: Math.round(jahrRendite),
                guardrailAktiv: grAktiv });
  }
  return { monate, plan };
}

const Calculator = {

  // ── Monatszusammenfassung ──
  // Haushalts-Netto eines Monats (MM.JJJJ) — EINE Regel für Home, Budget, Sparquote, Cashflow:
  // Person 1 + Person 2, sobald der Partner aktiv ist (Paket 5, 25.10.2026)
  // Einnahmen des Haushalts im Monat = Netto-Gehalt + weitere Einnahmen. Die eine Stelle, aus der Home,
  // Übersicht (Sparquote), Cashflow und Budget-Soll rechnen. Weitere Einnahmen zählen immer mit, auch
  // die von Person 2 bei ausgeschaltetem Partner — ein eingetragener Betrag fällt nie still heraus.
  householdNetIncome(dateStr) {
    return r2(Calculator.householdSalary(dateStr) + Calculator.otherIncome(dateStr));
  },
  householdSalary(dateStr) {
    const store = Store.get();
    const ids = store.settings?.partnerEnabled ? ['person_1', 'person_2'] : ['person_1'];
    return r2(ids.reduce((s, pid) => s + (store.salary?.[pid]?.[dateStr]?.netSalary || 0), 0));
  },
  otherIncome(dateStr) {
    const n = recMonthNum(dateStr);
    return r2((Store.get().incomes || []).reduce((s, e) => s + (incomeActiveIn(e, n) ? Number(e.amount) || 0 : 0), 0));
  },

  getMonthSummary(month, year) {
    const dateStr = String(month).padStart(2, '0') + '.' + year;
    const store   = Store.get();

    // M4: Buchungen archivierter Objekte überall aus den Ausgaben-Übersichten ausschließen
    const archObj = new Set((store.objects || []).filter(o => o.status === 'archiviert').map(o => o.id));
    const txs = store.transactions.filter(tx => tx.date === dateStr && !(tx.objectId && archObj.has(tx.objectId)));

    let fixTotal = 0, freiTotal = 0;
    const byCat = {};

    const catMap = {};
    store.categories.forEach(c => catMap[c.id] = c);

    txs.forEach(tx => {
      const cat   = catMap[tx.categoryId];
      const group = cat?.group || 'freizeit';
      if (group === 'fixkosten') fixTotal += tx.amount;
      else                       freiTotal += tx.amount;
      if (!byCat[tx.categoryId]) byCat[tx.categoryId] = { name: cat?.name || '?', group, total: 0, count: 0 };
      byCat[tx.categoryId].total += tx.amount;
      byCat[tx.categoryId].count++;
    });

    // Netto-Gehalt für diesen Monat
    const netSalary = Calculator.householdNetIncome(dateStr);
    const budget   = store.budget;
    const sollFix  = r2(netSalary * budget.fixPct  / 100);
    const sollFrei = r2(netSalary * budget.freiPct / 100);
    const sollSpar = r2(netSalary * budget.sparPct / 100);

    return {
      dateStr,
      month,
      year,
      totalAusgaben: r2(fixTotal + freiTotal),
      fixTotal:      r2(fixTotal),
      freiTotal:     r2(freiTotal),
      netSalary,
      sollFix,
      sollFrei,
      sollSpar,
      byCat,
      txCount: txs.length,
    };
  },

  // ── Jahresübersicht ──
  getYearSummary(year) {
    const months = {};
    let yearTotal = 0;
    for (let m = 1; m <= 12; m++) {
      const sum = Calculator.getMonthSummary(m, year);
      months[m] = sum;
      yearTotal += sum.totalAusgaben;
    }
    const nonZero = Object.values(months).filter(m => m.totalAusgaben > 0);
    return {
      year,
      months,
      yearTotal:    r2(yearTotal),
      monthlyAvg:   nonZero.length ? r2(yearTotal / nonZero.length) : 0,
    };
  },

  // ── Kategorien-Vergleich über Zeit ──
  getCategoryTrend(categoryId, fromYear, toYear) {
    const store  = Store.get();
    const points = [];
    // M4: Buchungen archivierter Objekte ausschließen (konsistent mit getMonthSummary)
    const archObj = new Set((store.objects || []).filter(o => o.status === 'archiviert').map(o => o.id));
    for (let yr = fromYear; yr <= toYear; yr++) {
      for (let m = 1; m <= 12; m++) {
        const dateStr = String(m).padStart(2, '0') + '.' + yr;
        const total = store.transactions
          .filter(tx => tx.date === dateStr && tx.categoryId === categoryId && !(tx.objectId && archObj.has(tx.objectId)))
          .reduce((s, tx) => s + tx.amount, 0);
        // N5: auch Monate mit Netto ≤ 0 (erstattungslastig) behalten — sonst verzerren
        // sie Durchschnitt/Jahressumme. Nur echte Null-Monate (keine Buchung) weglassen.
        if (total !== 0) points.push({ date: dateStr, month: m, year: yr, total: r2(total) });
      }
    }
    return points;
  },

  // ── Objekt-Auswertung ──
  getObjectSummary(objectId) {
    const store  = Store.get();
    const obj    = store.objects.find(o => o.id === objectId);
    if (!obj) return null;

    const txs = store.transactions.filter(tx => tx.objectId === objectId);

    const byCat    = {};
    const byYear   = {};
    const byMonth  = {};
    const catMap   = {};
    store.categories.forEach(c => catMap[c.id] = c);

    let total = 0;
    txs.forEach(tx => {
      total += tx.amount;

      // Nach Kategorie
      const catName = catMap[tx.categoryId]?.name || 'Unbekannt';
      if (!byCat[catName]) byCat[catName] = { total:0, count:0, color: catMap[tx.categoryId]?.color };
      byCat[catName].total += tx.amount;
      byCat[catName].count++;

      // Nach Jahr
      const yr = tx.date.split('.')[1];
      if (!byYear[yr]) byYear[yr] = 0;
      byYear[yr] += tx.amount;

      // Nach Monat
      if (!byMonth[tx.date]) byMonth[tx.date] = 0;
      byMonth[tx.date] += tx.amount;
    });

    // Runden
    Object.values(byCat).forEach(c  => { c.total  = r2(c.total);  });
    Object.keys(byYear).forEach(y   => { byYear[y] = r2(byYear[y]); });
    Object.keys(byMonth).forEach(m  => { byMonth[m]= r2(byMonth[m])});

    return {
      object:   obj,
      total:    r2(total),
      txCount:  txs.length,
      byCat,
      byYear,
      byMonth,
      txs,
    };
  },

  // ── Vermögens-Übersicht ──
  // include (optional): Auswahl im Vermögen-Tab, include({id, ownerId}) → true/false. ESPP gilt als
  // {id:'__espp__', ownerId:'person_1'}. Ohne include: alles (Rente, Home usw. unverändert).
  // Einstand/Gewinn nur über Anlagen MIT Einstand — sonst zählen Konten ohne Einstand komplett als Gewinn.
  getAssetSummary(include) {
    const store  = Store.get();
    const inc    = include || (() => true);
    let total    = 0;
    const byType = {};
    const items  = [];
    let invested = 0, investedValue = 0, nInvested = 0;

    store.assets.filter(a => a.status === 'aktiv' && inc(a)).forEach(asset => {
      const snap = asset.snapshots?.[asset.snapshots.length - 1];
      const val  = snap?.value || 0;
      total += val;
      if (asset.costBasis > 0) { invested += asset.costBasis; investedValue += val; nInvested++; }

      if (!byType[asset.type]) byType[asset.type] = 0;
      byType[asset.type] += val;

      items.push({
        id:       asset.id,
        name:     asset.name,
        type:     asset.type,
        ownerId:  asset.ownerId,
        value:    val,
        date:     snap?.date || null,
        currency: asset.currency,
      });
    });

    // ESPP-Depot (gehaltene Zyklen) in Gesamtvermögen einbeziehen
    const espp = store.espp;
    if (espp?.zyklen?.length && espp.settings) {
      const s = espp.settings;
      let esppVal = 0;
      espp.zyklen.forEach(z => {
        if (!z.kaufkursUsd || z.verkaufskursUsd > 0) return;
        const anzahl = z.anzahlAktienOverride;
        if (!anzahl) return;
        const bewKurs = s.aktuellerKursUsd || z.kaufkursUsd;
        esppVal += r2(anzahl * bewKurs / s.eurUsdKurs);
      });
      if (esppVal > 0 && inc({ id: '__espp__', ownerId: 'person_1' })) {
        total += esppVal;
        byType['espp'] = (byType['espp'] || 0) + esppVal;
      }
    }

    const gain = nInvested ? r2(investedValue - invested) : null;
    return { total: r2(total), byType, items,
             invested: r2(invested), nInvested, gain, gainPct: invested > 0 ? (investedValue - invested) / invested * 100 : null };
  },

  // ── Vermögens-Historie: Anlagen × Monate eines Jahres (wie die frühere Excel-Tabelle) ──
  // Zelle = Monatsstand der Anlage { v, own:true } oder — wenn in dem Monat nichts eingetragen
  // wurde — der letzte frühere Stand { v, own:false } (fortgeschrieben, in der UI grau).
  // Verkaufte/archivierte Anlagen werden nicht über ihren letzten Stand hinaus fortgeschrieben.
  // ESPP hat keine Monatsstände → nur im laufenden Monat, mit demselben Wert wie getAssetSummary.
  // Δ-Zeilen vergleichen nur Anlagen, die in BEIDEN Monaten einen Wert haben (sonst würde z. B.
  // das erstmals erscheinende ESPP als Zuwachs zählen). Summe im laufenden Monat = Gesamtvermögen.
  // include (optional, wie getAssetSummary): ausgeblendete Zeilen bleiben sichtbar (included:false),
  // zählen aber nicht in Summe und Δ.
  getAssetHistory(year, include) {
    const store  = Store.get();
    const inc    = include || (() => true);
    const cur    = currentMonthStr();
    const curNum = recMonthNum(cur);
    const curYear = parseInt(cur.split('.')[1], 10);
    const mkey = (y, m) => String(m).padStart(2, '0') + '.' + y;

    function cellsFor(asset, y) {
      const snaps = (asset.snapshots || []).filter(s => s && recMonthNum(s.date) && typeof s.value === 'number');
      const lastNum = snaps.length ? recMonthNum(snaps[snaps.length - 1].date) : 0;
      const out = [];
      for (let m = 1; m <= 12; m++) {
        const n = y * 12 + m;
        if (n > curNum) { out.push(null); continue; }
        let hit = null;
        for (const s of snaps) { const sn = recMonthNum(s.date); if (sn <= n) hit = s; else break; }
        if (!hit) { out.push(null); continue; }
        const own = recMonthNum(hit.date) === n;
        if (!own && asset.status !== 'aktiv' && n > lastNum) { out.push(null); continue; }
        out.push({ v: hit.value, own });
      }
      return out;
    }

    function build(y) {
      const rows = (store.assets || []).map(a => ({ id: a.id, name: a.name, type: a.type, ownerId: a.ownerId || null, included: !!inc(a), cells: cellsFor(a, y) }))
        .filter(r => r.cells.some(c => c));
      if (y === curYear) {
        const espp = Calculator.getAssetSummary().byType['espp'] || 0;
        if (espp > 0) {
          const cells = Array(12).fill(null);
          cells[parseInt(cur.split('.')[0], 10) - 1] = { v: espp, own: true };
          const e = { id: '__espp__', ownerId: 'person_1' };
          rows.push({ id: '__espp__', name: 'ESPP (Fidelity)', type: 'espp', ownerId: 'person_1', included: !!inc(e), cells });
        }
      }
      return rows;
    }

    const rows = build(year);
    const prevRows = build(year - 1);
    const lastIdx = year < curYear ? 11 : (year === curYear ? parseInt(cur.split('.')[0], 10) - 1 : -1);
    const sortIdx = Math.max(lastIdx, 0);
    rows.sort((a, b) => ((b.cells[sortIdx] || {}).v || 0) - ((a.cells[sortIdx] || {}).v || 0));

    const months = [], sums = [], dPrev = [], dYoY = [];
    const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const cellOf = (rs, id, i) => { const r = rs.find(x => x.id === id); return r ? r.cells[i] : null; };
    function delta(rsA, iA, rsB, iB) {   // A = aktueller Monat, B = Vergleichsmonat; nur gemeinsame Anlagen
      let a = 0, b = 0, n = 0;
      rsA.forEach(r => {
        if (!r.included) return;
        const ca = r.cells[iA], cb = cellOf(rsB, r.id, iB);
        if (ca && cb) { a += ca.v; b += cb.v; n++; }
      });
      if (!n || !b) return null;
      return { abs: r2(a - b), pct: (a - b) / b * 100 };
    }
    for (let i = 0; i <= lastIdx; i++) {
      months.push({ key: mkey(year, i + 1), label: MON[i] });
      const present = rows.filter(r => r.included && r.cells[i]);
      sums.push(present.length ? r2(present.reduce((s, r) => s + r.cells[i].v, 0)) : null);
      dPrev.push(i > 0 ? delta(rows, i, rows, i - 1) : delta(rows, 0, prevRows, 11));
      dYoY.push(delta(rows, i, prevRows, i));
    }
    rows.forEach(r => { r.cells = r.cells.slice(0, lastIdx + 1); });

    let firstYear = curYear;
    (store.assets || []).forEach(a => (a.snapshots || []).forEach(s => {
      const n = recMonthNum(s && s.date); if (n) firstYear = Math.min(firstYear, Math.floor((n - 1) / 12));
    }));
    const years = [];
    for (let y = firstYear; y <= curYear; y++) years.push(y);
    return { year, months, rows, sums, dPrev, dYoY, years };
  },

  // ── Freistellungsauftrag-Übersicht ──
  getFreistellungSummary() {
    const store = Store.get();
    const isGemeinsam = store.settings.steuerlicheVeranlagung === 'gemeinsam';
    const freibetrag  = isGemeinsam ? FREIBETRAG_GEMEINSAM : FREIBETRAG_EINZEL;

    let sumPerson1 = 0, sumPerson2 = 0, sumJoint = 0;

    store.freistellungsauftraege.forEach(fsa => {
      if (fsa.personId === 'person_1')  sumPerson1 += fsa.betrag;
      else if (fsa.personId === 'person_2') sumPerson2 += fsa.betrag;
      else if (fsa.personId === 'joint')    sumJoint   += fsa.betrag;
    });

    const gesamt    = r2(sumPerson1 + sumPerson2 + sumJoint);
    const verfuegbar = r2(Math.max(0, freibetrag - gesamt));

    return {
      freibetrag,
      sumPerson1:  r2(sumPerson1),
      sumPerson2:  r2(sumPerson2),
      sumJoint:    r2(sumJoint),
      gesamt,
      verfuegbar,
      ausgeschoepft: gesamt >= freibetrag,
      items: store.freistellungsauftraege,
    };
  },

  // ── Gehalt-Auswertung ──
  getSalaryYear(personId, year) {
    const byMonth  = Store.Salary.getYear(personId, year);
    let grossTotal = 0, netTotal = 0, bonusGross = 0, bonusNet = 0;
    Object.values(byMonth).forEach(m => {
      grossTotal += m.grossSalary;
      netTotal   += m.netSalary;
      bonusGross += m.grossBonus;
      bonusNet   += m.netBonus;
    });
    return {
      year,
      byMonth,
      grossTotal:   r2(grossTotal),
      netTotal:     r2(netTotal),
      bonusGross:   r2(bonusGross),
      bonusNet:     r2(bonusNet),
      monthlyNet:   r2(netTotal / 12),
    };
  },

  // ── Reallohn vs. Inflation ──
  getRealWageHistory(personId) {
    const store     = Store.get();
    const salaryData = store.salary[personId] || {};
    const inflation  = store.inflation || {};

    // Jahres-Nettowerte ermitteln
    const yearData = {};
    Object.entries(salaryData).forEach(([month, data]) => {
      const yr = month.split('.')[1];
      if (!yearData[yr]) yearData[yr] = { netTotal:0, months:0 };
      yearData[yr].netTotal += data.netSalary;
      yearData[yr].months++;
    });

    const years = Object.keys(yearData).sort();
    if (years.length < 2) return [];

    const baseYear   = years[0];
    const baseNet    = yearData[baseYear].netTotal / (yearData[baseYear].months || 12);
    let cumulativeInfl = 1.0;

    return years.map(yr => {
      if (yr > baseYear) {
        cumulativeInfl *= (1 + (inflation[parseInt(yr)] || 0) / 100);
      }
      const monthlyNet = yearData[yr].netTotal / (yearData[yr].months || 12);
      const nominal    = baseNet > 0 ? (monthlyNet - baseNet) / baseNet * 100 : 0;
      const real       = baseNet > 0 ? (monthlyNet / (baseNet * cumulativeInfl) - 1) * 100 : 0;
      return {
        year:           parseInt(yr),
        monthlyNet:     r2(monthlyNet),
        nominalChange:  r2(nominal),
        realChange:     r2(real),
        inflCumulative: r2((cumulativeInfl - 1) * 100),
      };
    });
  },

  // ── Rentenplanung ──
  // Anlagen, die für die Rente zählen (29.12.2026) — die EINE Regel für calcRente, Rürup-Rechner und Rente-Ansicht:
  // ohne Immobilien/Sonstiges, ohne abgewählte (Retirement 'depotAus:<id>'). Mit personId: eigene ganz, gemeinsame halb.
  // opts.alle: auch die abgewählten (für die Auswahlliste).
  vorsorgeItems(personId, opts) {
    const alle = !!(opts && opts.alle);
    return Calculator.getAssetSummary().items
      .filter(i => i.type !== 'immobilie' && i.type !== 'sonstiges')
      .filter(i => alle || !Store.Retirement.value('depotAus:' + i.id))
      .filter(i => !personId || (i.ownerId || 'person_1') === personId || i.ownerId === 'joint')
      .map(i => personId && i.ownerId === 'joint' ? Object.assign({}, i, { value: r2(i.value * 0.5) }) : i);
  },
  // Monatliche Sparrate einer Person: Sparpläne + Sparrate an den Anlagen (gemeinsame halb), ohne abgewählte Anlagen
  vorsorgeSparrate(personId) {
    const store = Store.get(), now = new Date();
    return (store.savingsPlans || [])
        .filter(sp => (sp.personId || 'person_1') === personId)
        .filter(sp => !sp.validUntil || new Date(sp.validUntil) > now)
        .reduce((s, sp) => s + sp.monthlyAmount, 0)
      + (store.assets || [])
        .filter(a => a.status === 'aktiv' && a.monthlyPlan > 0 && !Store.Retirement.value('depotAus:' + a.id))
        .filter(a => (a.ownerId || 'person_1') === personId || a.ownerId === 'joint')
        .reduce((s, a) => s + a.monthlyPlan * (a.ownerId === 'joint' ? 0.5 : 1), 0);
  },
  // Kinder mit heutigem Alter in Jahren (mit Monatsanteil). Geburtsmonat aus dem Ruhestandsplan, sonst das früher
  // eingetragene Alter — das wächst nicht mit, deshalb geb:null → die UI bittet um den Geburtsmonat.
  kinder() {
    const k = Store.get().settings?.kinder || {}, now = new Date();
    return [1, 2, 3].slice(0, Math.max(0, k.anzahl || 0)).map(nr => {
      const geb = Store.Retirement.value('kind' + nr + 'Geb');
      const alter = geb
        ? Math.max(0, now.getFullYear() - +geb.slice(3) + (now.getMonth() + 1 - +geb.slice(0, 2)) / 12)
        : (k['kind' + nr + 'Alter'] || 0);
      return { nr, geb, alter };
    });
  },

  // Geburtsdatum TT.MM.JJJJ → Jahr/Monat. Ungültig oder fehlend: 1988/Jahresmitte, valid=false
  // (eine Regel für Rente und Rürup-Rechner; die UI zeigt dann einen Hinweis)
  birthInfo(person) {
    const parts = person?.birthDate ? String(person.birthDate).trim().split('.') : [];
    const y = parts.length ? parseInt(parts[parts.length - 1]) : NaN;
    const m = parts.length === 3 ? parseInt(parts[1]) : NaN;
    const valid = parts.length === 3 && y >= 1900 && y <= new Date().getFullYear() && m >= 1 && m <= 12;
    return { year: (y >= 1900 && y <= new Date().getFullYear()) ? y : 1988, month: (m >= 1 && m <= 12) ? m : 6, valid };
  },

  // Neue Entgeltpunkte je Jahr — eine Regel für calcRente und ruhestandInput
  epProJahr(personId) {
    const store = Store.get(), profile = store.retirement.profiles[personId];
    const rente = profile.gesetzlicheRente, baseAssumptions = store.retirement.assumptions;
    const epMode = profile.epPerYearMode || 'auto';
    let epPerYear = rente?.estimatedNewPointsPerYear ?? 1.8;
    if (epMode === 'auto') {
      const a2 = baseAssumptions || {};
      const durchschnitt = a2.durchschnittsentgelt || 51944;
      const bbg = a2.bbgRvJahr || 101400;
      const salData = (store.salary && store.salary[personId]) || {};
      const salKeys = Object.keys(salData).sort((a,b)=>{
        const [ma,ya]=[parseInt(a.split('.')[0]),parseInt(a.split('.')[1])];
        const [mb,yb]=[parseInt(b.split('.')[0]),parseInt(b.split('.')[1])];
        return (ya*100+ma)-(yb*100+mb);
      });
      const last12 = salKeys.slice(-12);
      const totalGross = last12.reduce((s,k)=>s+(salData[k].grossSalary||0),0);
      if (totalGross > 0) {
        const annualGross = totalGross * (12 / last12.length);
        epPerYear = Math.round(Math.min(annualGross, bbg) / durchschnitt * 100) / 100;
      }
    }
    return epPerYear;
  },

  // Ausgaben im Monat im Ruhestand: Override > eingestellter Wert > Durchschnitt letzte 12 Monate > 4.000 € (nur person_1)
  ausgabenRuhestand(personId) {
    const p = Store.get().retirement.profiles[personId] || {};
    if (p.ausgabenOverride != null) return p.ausgabenOverride;
    if (p.monthlyExpenseInRetirement != null) return p.monthlyExpenseInRetirement;
    return Calculator.getAusgabenAvg() || (personId === 'person_1' ? 4000 : 0);
  },

  // Rechenauftrag im Hauptprogramm — nur wenn der Hintergrund-Rechner nicht startet (sonst rechnet er dieselbe Funktion)
  ruhestandRechnen(auftrag) { return FPRuhestand.auftrag(auftrag); },

  // Eingabe für FPRuhestand aus dem Store. NUR hier wird übersetzt. Liefert { eingabe | null, fehlt, hinweise, ist };
  // eingabe ist null, solange Pflichtangaben fehlen (Texte in fehlt). Namen in den Texten sind nicht maskiert → UI: esc().
  // probe: { p1Stop, ausgaben } rechnet mit anderen Werten, ohne den Plan zu ändern. Rendite und Inflation stehen im Plan,
  // nicht im Szenario der alten Ansicht; Vorgabe wie im Bericht: Aktien 3,5 % über und Tagesgeld 0,5 % unter der Inflation von 2 %.
  // renten: je Person { beginn, wunsch, abschlag (Anteil), grv, monat, ab35 } — ab35 = Aufhör-Alter, ab dem 35 Jahre erreicht sind.
  ruhestandInput(probe) {
    const R = FPRuhestand, st = Store.get(), pr = probe || {}, W = k => pr[k] != null ? pr[k] : Store.Retirement.value(k), ret = st.retirement, fehlt = [], hinweise = [];
    const partner = !!(st.settings && st.settings.partnerEnabled) && !!ret.profiles.person_2;
    const ids = partner ? ['person_1', 'person_2'] : ['person_1'];
    const now = new Date(), start = R.monat(now.getFullYear(), now.getMonth() + 1);
    const mon = t => R.monat(+t.slice(3), +t.slice(0, 2));                       // 'MM.JJJJ' → Monat
    const name = id => (st.persons.find(p => p.id === id) || {}).name || (id === 'person_1' ? 'Person 1' : 'Partner');
    const zahl = (k, ersatz) => { const v = W(k); return v === null ? ersatz : v; };

    // Vermögen: Aktienartiges = Depot, alles andere = Tagesgeld
    const depotTypen = ['etf', 'aktie', 'fonds', 'espp', 'rsu'];
    const items = Calculator.vorsorgeItems();
    let depot = 0, tagesgeld = 0, einstand = 0, ich = 0;
    items.forEach(i => {
      ich += i.ownerId === 'joint' ? i.value / 2 : (i.ownerId || 'person_1') === 'person_1' ? i.value : 0;
      if (!depotTypen.includes(i.type)) { tagesgeld += i.value; return; }
      depot += i.value;
      const kauf = (st.assets.find(a => a.id === i.id) || {}).costBasis;
      if (kauf > 0) einstand += kauf;
      else if (i.value > 0) hinweise.push('Kaufpreis fehlt bei „' + i.name + '“: Der ganze Wert zählt als Gewinn, die Steuer ist eher zu hoch.');
    });
    const kinder = Calculator.kinder();
    if (kinder.some(k => !k.geb)) hinweise.push('Geburtsmonat eines Kindes fehlt (Einstellungen).');
    const p1 = ret.profiles.person_1, kSet = st.settings.kinder || {};
    const studium = { kosten: p1.kinderKostenOverride ?? kSet.ausbildungKosten ?? 800, jahre: p1.kinderDauerOverride ?? kSet.ausbildungDauer ?? 4 };
    const ausgaben = W('ausgaben') !== null ? W('ausgaben') : ids.reduce((s, id) => s + Calculator.ausgabenRuhestand(id), 0);
    const rendite = zahl('rendite', 3.5), inflation = zahl('inflation', 2);
    const ist = { depot: r2(depot), tagesgeld: r2(tagesgeld), ausgaben, rendite, inflation, studium, kinder: kinder.map(k => k.geb) };

    ids.forEach((id, i) => {
      const n = 'p' + (i + 1);
      if (!Calculator.birthInfo(st.persons.find(p => p.id === id)).valid) fehlt.push('Geburtsdatum ' + name(id));
      if (W(n + 'Stop') === null)  fehlt.push('Aufhören mit (' + name(id) + ')');
      if (W(n + 'Rente') === null) fehlt.push('Gesetzliche Rente ab (' + name(id) + ')');
    });
    if (W('sparenJahr') === null) fehlt.push('Sparen im Jahr');
    if (partner && W('p2Netto') === null) fehlt.push('Nettolohn ' + name('person_2'));
    if (fehlt.length) return { eingabe: null, fehlt, hinweise, ist };

    const kindGeb = kinder.filter(k => k.geb).map(k => mon(k.geb));
    const personen = ids.map((id, i) => {
      const n = 'p' + (i + 1), prof = ret.profiles[id], g = prof.gesetzlicheRente || {}, person = st.persons.find(p => p.id === id);
      const b = Calculator.birthInfo(person);
      const geburt = R.monat(b.year, b.month) - (parseInt(person.birthDate) === 1 ? 1 : 0);   // am Ersten geboren: Alter gilt am Vortag als erreicht
      const stop = W(n + 'Stop'), beginn = Math.max(W(n + 'Rente'), stop), seit = W(n + 'Versichert');
      const abAlter = a => geburt + Math.round(a * 12) + 1;
      const rente = {
        punkte: g.currentEntgeltpunkte || 0, stand: /^\d{1,2}\.\d{4}$/.test(g.dataDate || '') ? mon(g.dataDate.padStart(7, '0')) + 1 : start,
        punkteJahr: Calculator.epProJahr(id), rentenwert: g.rentenwertWest || 0, beginn, regelalter: prof.regularRetirementAge || 67,
        versichertSeit: seit ? mon(seit) : null,
        // Kinderzeiten bis zum 10. Geburtstag zählen für die 35 Jahre bei einem Elternteil (§ 57 SGB VI) — Annahme: Person 2
        kinderzeitBis: i === 1 && kindGeb.length ? Math.max(...kindGeb) + 120 : 0,
      };
      // 45 Jahre: ab 65 ohne Abschlag (§ 38 SGB VI). Reichen die Arbeitsjahre nicht, zahlt Person 1 bis zur Rente freiwillige
      // Mindestbeiträge (zählen mit, § 51 Abs. 3a SGB VI); für den Partner rechnet das Modell keine freiwilligen Beiträge.
      if (beginn >= 65 && beginn < rente.regelalter) {
        const j45 = m => !!seit && m - mon(seit) >= 45 * 12, gearbeitet = j45(Math.min(abAlter(stop), abAlter(beginn)));
        rente.freiwillig = i === 0 && !gearbeitet && stop < beginn && (!seit || j45(abAlter(beginn)));
        rente.abschlagsfrei = gearbeitet || rente.freiwillig;
        if (i === 0 && !seit) hinweise.push('Gesetzliche Rente ab ' + beginn + ' ohne Abzug: ' + name(id) + ' braucht dafür 45 Versicherungsjahre. Das ist hier angenommen, nicht geprüft.');
        else if (!rente.abschlagsfrei) hinweise.push(name(id) + ' kommt bis ' + beginn + ' nicht auf 45 Versicherungsjahre: Die gesetzliche Rente wird gekürzt.');
        if (rente.freiwillig) hinweise.push('Eingerechnet sind freiwillige Rentenbeiträge für ' + name(id) + ' vom Aufhören bis zur Rente (Mindestbeitrag).');
      }
      if (!seit && beginn < (i === 0 ? 65 : rente.regelalter)) hinweise.push('„Versichert seit“ fehlt bei ' + name(id) + ': Ob die 35 Jahre für die frühe Rente reichen, ist nicht geprüft.');
      const vertraege = [], d = prof.direktzusage || {}, ru = prof.ruerupRente || {};
      if (d.monthlyAmountAtStart > 0) vertraege.push({ art: 'pension', betrag: d.monthlyAmountAtStart, ab: abAlter(d.startAge || beginn), dynamik: (d.dynamicPct || 0) / 100 });
      if (ru.monthlyAmountAtStart > 0) vertraege.push({ art: 'ruerup', betrag: ru.monthlyAmountAtStart, ab: abAlter(ru.linkedAge !== false ? beginn : (ru.startAge || 67)) });
      (prof.weitereRentenversicherungen || []).forEach(w => {
        if ((w.modus || 'monatlich') !== 'monatlich') { hinweise.push('Einmalzahlung „' + w.name + '“ zählt noch nicht mit.'); return; }
        const alter = w.linkedRetAge !== false ? beginn : (w.startAge || 67);
        if (w.monthlyAmountAtStart > 0) vertraege.push({ art: w.type === 'bav' ? 'bav' : 'privat', betrag: w.monthlyAmountAtStart, ab: abAlter(alter), alterBeginn: alter });
      });
      if (prof.erbimmobilie && prof.erbimmobilie.enabled) hinweise.push('Die Erbimmobilie zählt hier nicht mit, dafür gibt es das Feld „Erbe“.');
      const netto = i === 1 ? W('p2Netto') : 0;
      return { geburt, arbeitsende: stop, netto, zvE: R.zvEAusNetto(netto), rente, vertraege };
    });

    const um = Math.min(zahl('umschichtung', 0), tagesgeld), job = W('job'), gesamt = depot + tagesgeld;
    const eingabe = {
      start, personen, splitting: partner && st.settings.steuerlicheVeranlagung === 'gemeinsam', kinder: kindGeb, studium, ausgaben,
      sparen: { jahr: W('sparenJahr'), anteilTagesgeld: zahl('sparenTagesgeld', 0) / 100 },
      vermoegen: { tagesgeld: tagesgeld - um, depot: depot + um, einstand: einstand + um }, anteilIch: gesamt > 0 ? ich / gesamt : 1,
      auto: W('auto'), erbe: W('erbe'), nebenjob: job ? Object.assign({ bis: job.bis, netto: job.netto }, R.jobAusNetto(job.netto)) : null,
      krise: zahl('krise', 0) / 100, zusatzbeitrag: ret.assumptions.kvZusatzbeitrag ?? 2.9,
      annahmen: { aktienReal: rendite / 100, aktienVol: 0.17, cashReal: -0.005, inflation: inflation / 100 },
    };
    const renten = R.vorbereiten(eingabe).personen.map((p, i) => {
      const x = personen[i], seit = x.rente.versichertSeit;
      let ab35 = null;
      if (seit !== null) for (let a = 40; ab35 === null && a <= x.rente.regelalter; a++) if (Math.max(x.geburt + a * 12 + 1, x.rente.kinderzeitBis) - seit >= 35 * 12) ab35 = a;
      if (p.beginnAlter > personen[i].rente.beginn) hinweise.push(name(ids[i]) + ' kommt nicht auf 35 Versicherungsjahre: Die gesetzliche Rente beginnt erst mit ' + p.beginnAlter + '.');
      return { beginn: p.beginnAlter, wunsch: x.rente.beginn, abschlag: 1 - p.faktor, grv: p.grv, monat: p.beginn, ab35 };
    });
    return { eingabe, fehlt, hinweise, ist, renten };
  },

  calcRente(personId, scenarioId) {
    const store    = Store.get();
    const profile  = store.retirement.profiles[personId];
    if (!profile) return null;

    const baseAssumptions = store.retirement.assumptions;
    const scenario = store.retirement.scenarios.find(s => s.id === scenarioId)
                  || store.retirement.scenarios.find(s => s.isPinned)
                  || { overrides: {} };

    // Merge: profile always wins (targetRetirementAge etc. from sidebar, not scenario)
    const p = {
      ...baseAssumptions,
      ...scenario.overrides,
      ...profile,
    };

    const person       = store.persons.find(pe => pe.id === personId);
    // R11: Geburtsmonat einbeziehen; Regel und Ersatzwerte in birthInfo
    const _birth     = Calculator.birthInfo(person);
    const birthYear  = _birth.year;
    const birthMonth = _birth.month;
    // Eingaben prüfen statt still mit 0 zu rechnen (r2 macht NaN zu 0) — Liste für die UI
    const warnings = [];
    if (!_birth.valid) warnings.push('Geburtsdatum fehlt oder ist kein TT.MM.JJJJ — gerechnet mit ' + birthYear);
    const _now         = new Date();
    const currentYear  = _now.getFullYear();
    const currentAge   = currentYear - birthYear;  // ganzzahlig — für Anzeige-Labels
    // Exaktes Alter inkl. Monat als Basis der Restlaufzeit bis zur Rente (R11).
    const currentAgeExact = currentAge + (_now.getMonth() + 1 - birthMonth) / 12;
    const yearsToRetire = p.targetRetirementAge - currentAgeExact;

    // Gesetzliche Rente berechnen
    const rente    = profile.gesetzlicheRente;
    if (!(p.targetRetirementAge >= 50 && p.targetRetirementAge <= 75)) warnings.push('Renteneintrittsalter ' + p.targetRetirementAge + ' ist unplausibel (50–75)');
    if (!isFinite(rente?.currentEntgeltpunkte)) warnings.push('Entgeltpunkte fehlen oder sind keine Zahl');
    if (!(rente?.rentenwertWest > 0)) warnings.push('Rentenwert fehlt oder ist 0');

    const epPerYear = Calculator.epProJahr(personId);

    // Hochrechnung ab dataDate (nicht ab heute) — vermeidet Doppelzählung bereits akkumulierter Punkte
    let yearsForPoints = yearsToRetire;
    if (rente.dataDate) {
      const m = rente.dataDate.match(/^(\d{1,2})\.(\d{4})$/);
      if (m) {
        const dataYear  = parseInt(m[2]);
        const dataMonth = parseInt(m[1]);
        const now       = new Date();
        const sinceData = (now.getFullYear() - dataYear) + (now.getMonth() + 1 - dataMonth) / 12;
        yearsForPoints  = yearsToRetire + Math.max(0, sinceData);
      }
    }
    const punkteBeiRente = rente.currentEntgeltpunkte
                         + (epPerYear * Math.max(0, yearsForPoints));
    const regularRetirementAge = p.regularRetirementAge || 67;
    const abstandMonate = (regularRetirementAge - p.targetRetirementAge) * 12;
    let zugangsfaktor;
    // != null: auch ein fehlendes Feld (undefined, z. B. aus Import/Sync) ist KEIN Override
    if (rente.zugangsfaktorOverride != null && isFinite(rente.zugangsfaktorOverride)) {
      zugangsfaktor = rente.zugangsfaktorOverride;
    } else if (abstandMonate > 0) {
      // 0,3% Abschlag pro Monat vor Regelrentenalter (§ 77 SGB VI)
      zugangsfaktor = Math.max(0.5, 1.0 - abstandMonate * 0.003);
    } else {
      // 0,5% Zuschlag pro Monat nach Regelrentenalter (§ 77 Abs. 2 SGB VI)
      zugangsfaktor = 1.0 + Math.abs(abstandMonate) * 0.005;
    }

    const gesetzlicheMonatsrenteBrutto = r2(
      punkteBeiRente * zugangsfaktor * rente.rentenwertWest
    );

    const retirementYear = currentYear + Math.max(0, yearsToRetire);

    // Depot-Projektion: Immobilien + Sonstiges ausgeschlossen; Rendite pro Asset-Klasse aus Szenario
    const CR_DEFAULTS = { etf:7, aktie:7, fonds:7, geldmarkt:2.5, tagesgeld:2, girokonto:0, espp:7, rsu:7 };
    const classReturns = Object.assign({}, CR_DEFAULTS, scenario.classReturns || {});
    const depotItems  = Calculator.vorsorgeItems(personId);
    const depotStart  = r2(depotItems.reduce((s, i) => s + i.value, 0));
    const totalWeight = depotStart || 1;
    const weightedReturn = depotItems.reduce((s, item) => {
      const rate = classReturns[item.type] !== undefined ? classReturns[item.type] : (classReturns.etf || 7);
      return s + (item.value / totalWeight) * rate;
    }, 0);
    // R9: Intern wird in HEUTIGER KAUFKRAFT (real) gerechnet. weightedReturn bleibt die
    // NOMINALE Renditeerwartung (Anzeige/Einstellung); für die Projektion die reale Rendite nutzen.
    const weightedRealReturn = ((1 + weightedReturn / 100) / (1 + (p.inflationRate||2.3) / 100) - 1) * 100;
    const monthlyReturn = Math.pow(1 + weightedRealReturn / 100, 1/12) - 1;  // real, monatlich

    const monthlySavings = Calculator.vorsorgeSparrate(personId);

    const gehaltsSteigerung = profile.gehaltsSteigerung != null ? profile.gehaltsSteigerung : 2.0;

    // Kinder-Daten aus Settings
    const kSet = store.settings?.kinder || {};
    const kinderAnzahl = kSet.anzahl || 0;
    const kinderAlter  = Calculator.kinder().map(k => k.alter);
    const kKosten  = profile.kinderKostenOverride != null ? profile.kinderKostenOverride : (kSet.ausbildungKosten || 800);
    const kDauer   = profile.kinderDauerOverride  != null ? profile.kinderDauerOverride  : (kSet.ausbildungDauer  || 4);

    // Ausbildungszeiten auf der Altersachse der Person (für das Band im Verlauf)
    const ausbildungPhasen = kinderAlter
      .map(a => ({ start: r2(currentAge + 18 - a), end: r2(currentAge + 18 - a + kDauer) }))
      .filter(ph => ph.end > currentAge);

    // Erbimmobilie aus Profil
    const erb = profile.erbimmobilie || {};

    const targetAge = p.targetRetirementAge;
    // Vertragsbeträge (Betriebsrente, Rürup, weitere Renten, Einmalzahlungen) stehen im Vertrag in Euro des
    // Auszahlungsjahres. Gerechnet wird in heutiger Kaufkraft (R9) → Inflation bis dahin herausrechnen. Läuft eine Rente
    // schon vor Rentenbeginn, zählt ihr Wert bei Rentenbeginn (der Betrag steigt vorsichtshalber nicht).
    // Vereinfachung: danach gilt der Wert als konstant — der weitere Kaufkraftverlust steckt nicht drin.
    const inHeutigenEuro = (betrag, alter) =>
      r2((betrag || 0) * Math.pow(1 + (p.inflationRate || 2.3) / 100, -Math.max(0, alter - currentAgeExact)));
    // Einmalige RV-Auszahlungen vorab berechnen (werden in Akkumulation + Rente injiziert)
    const weitereEinmalig = (profile.weitereRentenversicherungen || [])
      .filter(rv => rv.modus === 'einmalig')
      .map(rv => {
        const _einmalAlter = rv.startAge || 67;
        const einmal = inHeutigenEuro(rv.einmalbetrag, _einmalAlter);
        const ertrag = Math.max(0, einmal - inHeutigenEuro(rv.eigenbeitraege, _einmalAlter));
        let steuer = 0;
        if (rv.type === 'bav') {
          // R12: bAV-Kapitalauszahlung (§22 Nr.5 EStG, voller Betrag steuerpflichtig) mit
          // Fünftelregelung §34 EStG (Progressionsglättung) statt pauschalem Spitzensatz.
          // Annahme: zusammengeballte Auszahlung als isolierte Einkunft (zvE-Basis 0) →
          // Steuer = 5 × ESt(Betrag/5). Berücksichtigt Grundfreibetrag + Tarifzonen und ist
          // bei großen Summen deutlich realistischer als pauschal 42 % auf den Vollbetrag.
          steuer = 5 * rpCalcIncomeTax(einmal / 5, false);
        } else if (rv.steuermodell === 'halbeinkuenfte') {
          // R15: Halbeinkünfteverfahren (halber Satz) nur ab Alter 62 (§20 Abs.1 Nr.6 EStG).
          // Bei früherer Auszahlung voller Ertrag steuerpflichtig. (Die zusätzliche 12-Jahre-
          // Vertragsdauer ist mangels Vertragsbeginn-Daten nicht prüfbar — bewusst offen.)
          const _halbFaktor = _einmalAlter >= 62 ? 0.5 : 1.0;
          steuer = ertrag * _halbFaktor * ((rv.persSteuersatz||25)/100);
        } else if (rv.steuermodell === 'abgeltung') {
          steuer = ertrag * 0.26375;
        }
        return {
          name: rv.name || 'Einmalig', startAge: rv.startAge || 67,
          nettoEinmalig: r2(Math.max(0, einmal - steuer)),
          vorRente: (rv.startAge || 67) <= targetAge,
        };
      });

    let depotAtRetire = depotStart;
    let kinderGesamtkosten = 0;
    const monthsToRetire = Math.max(0, yearsToRetire * 12);
    const verlaufAnspar = [{ alter: currentAge, depot: Math.round(depotStart) }];
    for (let i = 0; i < monthsToRetire; i++) {
      const yearFromNow = i / 12;
      // Kinder: Ausbildungskosten während 18–(18+kDauer), inflationsbereinigt
      let kinderAbzug = 0;
      // R9: real gerechnet → Kinder-Ausbildungskosten in heutiger Kaufkraft konstant
      kinderAlter.forEach(alter => {
        const ageNow = alter + yearFromNow;
        if (ageNow >= 18 && ageNow < 18 + kDauer) kinderAbzug += kKosten;
      });
      kinderGesamtkosten += kinderAbzug;
      // Erbimmobilie: Verkauf einmalig in Jahr erbInJahren; Miete laufend ab erbInJahren
      let erbBonus = 0;
      if (erb.enabled) {
        const erbJahr = erb.inJahren || 15;
        if (erb.modus === 'verkauf') {
          if (i >= erbJahr * 12 && i < erbJahr * 12 + 1) erbBonus = erb.wert || 0;
        } else if (erb.modus === 'miete' && i >= erbJahr * 12) {
          erbBonus = erb.miete || 0;
        }
      }
      // Einmalige RV-Auszahlungen, die vor Rentenbeginn anfallen
      let einmaligBonus = 0;
      weitereEinmalig.filter(rv => rv.vorRente).forEach(rv => {
        const rvMo = Math.round((rv.startAge - currentAge) * 12);
        if (i >= rvMo && i < rvMo + 1) einmaligBonus += rv.nettoEinmalig;
      });
      const savingsThisMonth = monthlySavings;  // R9: Sparrate real konstant (steigt nominal mit der Inflation mit)
      depotAtRetire = depotAtRetire * (1 + monthlyReturn) + savingsThisMonth - kinderAbzug + erbBonus + einmaligBonus;
      if ((i + 1) % 12 === 0) verlaufAnspar.push({ alter: currentAge + Math.round((i + 1) / 12), depot: Math.round(Math.max(0, depotAtRetire)) });
    }
    depotAtRetire = r2(Math.max(0, depotAtRetire));
    // Einmalige Auszahlungen genau bei Rentenbeginn (rvMo == monthsToRetire, daher im Loop nicht erfasst)
    weitereEinmalig.filter(rv => rv.vorRente).forEach(rv => {
      if (Math.round((rv.startAge - currentAge) * 12) >= monthsToRetire) depotAtRetire += rv.nettoEinmalig;
    });
    depotAtRetire = r2(Math.max(0, depotAtRetire));

    // Einnahmen — mit startAge-Bewusstsein
    const direktzusageStartAge = profile.direktzusage?.startAge || targetAge;
    const direktzusageBrutto   = inHeutigenEuro(profile.direktzusage?.monthlyAmountAtStart, Math.max(direktzusageStartAge, targetAge));
    const direktzusageAktiv    = direktzusageStartAge <= targetAge;

    const ruerupStartAge = profile.ruerupRente?.startAge || 67;
    const ruerupBrutto   = inHeutigenEuro(profile.ruerupRente?.monthlyAmountAtStart, Math.max(ruerupStartAge, targetAge));
    const ruerupAktiv    = ruerupStartAge <= targetAge;

    // Weitere Rentenversicherungen — monatlich: laufendes Einkommen; einmalig: Kapitalabfindung
    const weitereQuellen = (profile.weitereRentenversicherungen || [])
      .filter(rv => (rv.modus || 'monatlich') === 'monatlich')
      .map(rv => ({
        name:     rv.name || 'Weitere',
        brutto:   inHeutigenEuro(rv.monthlyAmountAtStart, Math.max(rv.startAge || 67, targetAge)),
        startAge: rv.startAge || 67,
        type:     rv.type || 'privat',
        aktiv:    (rv.startAge || 67) <= targetAge,
      }));
    const weitereBrutto = weitereQuellen.reduce((s, rv) => s + rv.brutto, 0);

    // Bonusse nach Rentenbeginn: Erbimmobilie-Verkauf + einmalige RV-Auszahlungen nach Rente
    const postRetBonusMonate = [];
    if (erb.enabled && erb.modus === 'verkauf') {
      const erbRenteMo = Math.round((erb.inJahren||15)*12 - monthsToRetire);
      if (erbRenteMo >= 0) postRetBonusMonate.push({ monat: erbRenteMo, wert: erb.wert||0 });
    }
    weitereEinmalig.filter(rv => !rv.vorRente).forEach(rv =>
      postRetBonusMonate.push({ monat: Math.round((rv.startAge - targetAge)*12), wert: rv.nettoEinmalig })
    );

    // ── Netto-Berechnung via rpCalcNetAmounts (GKV, aktuelles Recht 2026) ──
    const netResult = rpCalcNetAmounts(retirementYear, {
      gesetzlich: gesetzlicheMonatsrenteBrutto,
      direkt:     direktzusageBrutto,
      ruerup:     ruerupBrutto,
      weitere:    weitereQuellen.map(rv => ({ brutto: rv.brutto, type: rv.type, startAge: rv.startAge })),
    }, {
      kinderAnzahl:      kinderAnzahl,
      steuerVeranlagung: store.settings.steuerlicheVeranlagung || 'einzeln',
      kvZusatzbeitrag:   store.retirement?.assumptions?.kvZusatzbeitrag ?? 2.9,
    });
    // Manuelle Overrides (nur wenn Nutzer explizit Netto-Faktor gesetzt hat)
    const gesetzlicheMonatsrente = p.netFactorGesetzlich != null
      ? r2(gesetzlicheMonatsrenteBrutto * p.netFactorGesetzlich / 100)
      : netResult.gesNetto;
    const direktzusageMonatlich  = p.netFactorBetriebsrente != null
      ? r2(direktzusageBrutto * p.netFactorBetriebsrente / 100)
      : netResult.dirNetto;
    const ruerupMonatlich        = p.netFactorRuerup != null
      ? r2(ruerupBrutto * p.netFactorRuerup / 100)
      : netResult.ruNetto;
    const weitereQuellennetto    = weitereQuellen.map((rv, i) => {
      const wn = netResult.weitereNettoArr[i];
      const calcNetto = wn ? wn.netto : 0;
      return Object.assign({}, rv, { netto: p.netFactorBetriebsrente != null
        ? r2(rv.brutto * p.netFactorBetriebsrente / 100)
        : calcNetto });
    });
    const weitereMonatlich = weitereQuellennetto.reduce((s, rv) => s + rv.netto, 0);

    // Sofort-Einkommen (nur Quellen, die ab targetAge aktiv sind)
    const gesamtEinkommen = r2(
      gesetzlicheMonatsrente
      + (direktzusageAktiv ? direktzusageMonatlich : 0)
      + (ruerupAktiv ? ruerupMonatlich : 0)
      + weitereQuellennetto.filter(rv => rv.aktiv).reduce((s, rv) => s + rv.netto, 0)
    );

    // Volleinkommen (alle Quellen aktiv — spätestens ab höchstem startAge)
    const gesamtEinkommenVoll = r2(
      gesetzlicheMonatsrente + direktzusageMonatlich + ruerupMonatlich + weitereMonatlich
    );

    const gesamtBrutto = r2(
      gesetzlicheMonatsrenteBrutto + direktzusageBrutto + ruerupBrutto + weitereBrutto
    );

    // Aufgeschobene Quellen für UI-Anzeige
    const deferredSources = [];
    if (!direktzusageAktiv && direktzusageBrutto > 0)
      deferredSources.push({ name:'Betriebsrente', startAge:direktzusageStartAge, netto:direktzusageMonatlich });
    if (!ruerupAktiv && ruerupBrutto > 0)
      deferredSources.push({ name:'Rürup-Rente', startAge:ruerupStartAge, netto:ruerupMonatlich });
    weitereQuellennetto.filter(rv => !rv.aktiv).forEach(rv =>
      deferredSources.push({ name:rv.name, startAge:rv.startAge, netto:rv.netto }));

    // Ausgaben: manueller Override > Auto-Durchschnitt letzte 12 Monate > Profil-Default (nur person_1 fällt auf 4000 zurück)
    const ausgaben = Calculator.ausgabenRuhestand(personId);

    // Erbimmobilie Miete: nach Rente als monatliches Einkommen
    const erbMieteMonatlich = (erb.enabled && erb.modus === 'miete') ? (erb.miete || 0) : 0;

    // Rentenlücke — auf Sofort-Einkommen (ungünstigster Fall)
    const ausgabenEffektiv = ausgaben;
    const luecke       = r2(Math.max(0, ausgabenEffektiv - gesamtEinkommen - erbMieteMonatlich));
    const lueckeVoll   = r2(Math.max(0, ausgaben - gesamtEinkommenVoll - erbMieteMonatlich));

    // R10: Die frühere luecke-Vorab-Schleife entfällt — ihr depotMonate-Ergebnis wurde
    // ohnehin sofort von der strategiebasierten Haltbarkeit überschrieben (toter Doppel-Lauf).

    // Entnahme-Strategie aus Profil
    const entnahmeStrat  = profile.entnahmeStrategie || 'luecke';
    const swrRate        = profile.swrRate != null ? profile.swrRate : (p.safeWithdrawalRate || 3.5);
    const entnahmeFest   = profile.entnahmeFest || 0;
    const guardrails     = !!(profile.guardrails);
    const swr            = r2(depotAtRetire * swrRate / 100 / 12);

    // Steuer-Schätzung auf Depot-Entnahme (Aktien-ETF, 30% Teilfreistellung)
    // R9: reale Sparrate konstant → Summe der (realen) Einzahlungen
    const totalContributions = depotStart + monthlySavings * monthsToRetire;
    const estimatedGains   = Math.max(0, depotAtRetire - totalContributions);
    const gainRatio        = depotAtRetire > 0 ? estimatedGains / depotAtRetire : 0;
    // Freistellungsauftrag (§ 20 Abs. 9 EStG): 1000 € / 2000 € gemeinsam je Jahr
    const freistellungMonat = (store.settings.steuerlicheVeranlagung === 'gemeinsam') ? 2000/12 : 1000/12;
    const taxableGainFraction = swr > 0 ? Math.max(0, gainRatio * 0.70 - freistellungMonat / swr) : gainRatio * 0.70;
    // Günstigerprüfung §32d Abs. 6 EStG (R7): Tarif statt Abgeltung nur, wenn der
    // persönliche ESt-Grenzsatz < 25 % liegt. Vergleichsschwelle ist die reine
    // Kapitalertragsteuer (25 %, OHNE Soli) — denn marginalRate stammt aus rpCalcIncomeTax
    // und enthält ebenfalls keinen Soli; für Rentner fällt auf den Tarif i.d.R. kein Soli
    // an. Gewinnt die Abgeltung, gilt dagegen der volle Satz inkl. Soli (26,375 %).
    const abgeltungSatz = 0.26375;          // 25 % KapESt + 5,5 % Soli (Soli bei Abgeltung immer)
    const kapestSchwelle = 0.25;            // reine KapESt ohne Soli — Schwelle für Günstigerprüfung
    const grenzSatz = netResult.marginalRate || abgeltungSatz;
    const effectiveTaxRate = taxableGainFraction * (grenzSatz < kapestSchwelle ? grenzSatz : abgeltungSatz);
    const swrNetto         = r2(swr * (1 - effectiveTaxRate));

    // Entnahmebetrag je Strategie
    let entnahmeMonatlich;
    if (entnahmeStrat === 'swr')        entnahmeMonatlich = swrNetto;
    else if (entnahmeStrat === 'fest')  entnahmeMonatlich = entnahmeFest;
    else                                entnahmeMonatlich = luecke; // 'luecke'

    // R10: Haltbarkeit UND Verlaufs-Chart aus EINER monatlichen Simulation (siehe _simDepot),
    // damit angezeigte Haltbarkeit und Chart-Verlauf konsistent sind.
    const _guardrailsAktiv = guardrails && entnahmeStrat === 'swr';
    let depotMonate = 0;
    let entnahmePlan = [];
    if (entnahmeMonatlich > 0 && depotAtRetire > 0) {
      const _sim = _simDepot({
        start: depotAtRetire, entnahmeNetto: entnahmeMonatlich, monthlyReturn,
        effectiveTaxRate, guardrailsAktiv: _guardrailsAktiv, bonusMonate: postRetBonusMonate,
        targetAge: p.targetRetirementAge, maxMonate: 720, collectPlan: true,
      });
      depotMonate  = _sim.monate;
      entnahmePlan = _sim.plan.slice(0, 41);   // Chart auf max. ~40 Jahre begrenzen
    } else if (depotAtRetire > 0) {
      // Kein Entnahmebedarf (keine Lücke / Strategiebetrag 0): Depot wächst nur an. Verlauf
      // trotzdem zeigen (40 Jahre); Haltbarkeit bleibt 0 (= „kein Verzehr nötig").
      const _sim = _simDepot({
        start: depotAtRetire, entnahmeNetto: 0, monthlyReturn,
        effectiveTaxRate, guardrailsAktiv: false, bonusMonate: postRetBonusMonate,
        targetAge: p.targetRetirementAge, maxMonate: 480, collectPlan: true,
      });
      entnahmePlan = _sim.plan.slice(0, 41);
    }

    // Worst-Case: −30% Depot-Schock zum Rentenbeginn (Sequence-of-Returns). R10: ebenfalls
    // über _simDepot (monatlich) — Haltbarkeit (wcDepotMonate) und Verlauf (wcVerlauf) sind
    // konsistent. Bewusst ohne Guardrails/Bonus = pessimistisches Vergleichsszenario (wie zuvor).
    let wcDepotMonate = 0;
    let wcVerlauf = [];
    const wcDepotStart = r2(depotAtRetire * 0.70);
    if (entnahmeMonatlich > 0 && wcDepotStart > 0) {
      const _simWc = _simDepot({
        start: wcDepotStart, entnahmeNetto: entnahmeMonatlich, monthlyReturn,
        effectiveTaxRate, guardrailsAktiv: false, bonusMonate: [],
        targetAge: p.targetRetirementAge, maxMonate: 720, collectPlan: true,
      });
      wcDepotMonate = _simWc.monate;
      wcVerlauf = _simWc.plan.slice(0, 41).map(s => ({ alter: s.alter, depot: s.depot }));
    }

    // Kaufkraft: Renteneinkommen in heutiger Kaufkraft; benötigte Summe nominal
    const inflationRate = p.inflationRate || 2.3;
    // R9: Es wird intern in heutiger Kaufkraft gerechnet → gesamtEinkommen IST bereits der heutige
    // Wert (keine erneute Abzinsung). Für die nominale Anzeige dient inflationFactorAtRetire.
    const inflationFactorAtRetire = yearsToRetire > 0 ? Math.pow(1 + inflationRate / 100, yearsToRetire) : 1;
    const kaufkraftHeute  = gesamtEinkommen;
    const ausgabenNominal = r2(ausgaben * inflationFactorAtRetire);

    // ── KV-Lücke: Frühverrentung vor Regelrentenalter ──────────────────────────
    // ANNAHME (Design-Entscheidung 06.06.2026, R8): Die gesetzliche Rente wird AB
    // targetRetirementAge BEZOGEN → ab da ist man KVdR-pflichtiger Rentner
    // (§5 Abs.1 Nr.11 SGB V, Vorversicherungszeit vorausgesetzt): die DRV trägt die
    // halbe KV auf die gesetzliche Rente (§106 SGB VI, in rpCalcNetAmounts abgebildet)
    // und Depot-Entnahmen/Kapitalerträge sind beitragsFREI. Es gibt daher KEINE
    // Übergangs-KV-Lücke zwischen targetRetirementAge und Regelrentenalter.
    // → kvLueckeJahre = 0. Der Block unten bleibt (deaktiviert) erhalten, falls künftig
    //   ein vom Eintrittsalter abweichender, SPÄTERER Rentenbeginn modelliert wird
    //   (Privatier, der mit 63 aufhört, die Rente aber erst z.B. mit 67 nimmt).
    const kvStatus     = profile.kvStatus || 'gkv';
    const kvLueckeJahre = 0;  // war: Math.max(0, regularRetirementAge - p.targetRetirementAge)
    const assumptions  = store.retirement && store.retirement.assumptions || {};
    const fvGrenze     = assumptions.familienversicherungGrenze || 565;   // § 10 Abs. 1 Nr. 5 SGB V
    const gkvMindestBmg = assumptions.gkvMindestBmg || 1318.33;           // § 240 Abs. 4 SGB V

    let kvLueckeStatus  = 'kein';        // 'kein' | 'familienversicherung' | 'freiwillig'
    let kvFreiwilligKosten = 0;          // €/Monat freiwillige GKV (wenn nötig)
    let kvGainMonatlich = 0;            // geschätzter Gewinnanteil der Depot-Entnahme

    if (kvLueckeJahre > 0 && kvStatus === 'gkv') {
      // Geschätzter Gewinnanteil der Entnahme (gainRatio aus Depot-Berechnung oben)
      kvGainMonatlich = r2(entnahmeMonatlich * gainRatio);

      // Familienversicherung: möglich wenn Gewinnanteil < fvGrenze
      // (setzt voraus dass Partner GKV-versichert ist — wird in rpRenderMain geprüft)
      if (kvGainMonatlich <= fvGrenze) {
        kvLueckeStatus = 'familienversicherung';
      } else {
        kvLueckeStatus = 'freiwillig';
        // Freiwillige GKV: Beitrag auf max(tatsächliches Einkommen, Mindest-BMG)
        const bemessungsgrundlage = Math.max(gkvMindestBmg, Math.min(kvGainMonatlich, SV_SAETZE.kvBbgMonat));
        const kvZusatzFreiw = assumptions.kvZusatzbeitrag != null ? assumptions.kvZusatzbeitrag : 2.9;
        const kinderAnzahl  = store.settings && store.settings.kinder ? (store.settings.kinder.anzahl||0) : 0;
        const pvSatzFreiw   = pvSatzNachKindern(kinderAnzahl);  // zentral, §55 SGB XI (R13)
        kvFreiwilligKosten  = r2(bemessungsgrundlage * ((SV_SAETZE.kvAllgemein + kvZusatzFreiw) / 100 + pvSatzFreiw));
      }
    } else if (kvStatus === 'pkv') {
      kvLueckeStatus = 'pkv'; // PKV-Beitrag muss der Nutzer manuell in Ausgaben erfassen
    }

    return {
      personId,
      warnings,
      scenario:              scenario.name || 'Basis',
      currentAge,
      yearsToRetire,
      regularRetirementAge,
      targetRetirementAge:   p.targetRetirementAge,
      zugangsfaktor:         r2(zugangsfaktor),
      abschlagPct:           r2((1 - zugangsfaktor) * 100),
      punkteBeiRente:        r2(punkteBeiRente),
      gesetzlicheMonatsrenteBrutto,
      gesetzlicheMonatsrente,
      direktzusageBrutto,
      direktzusageMonatlich,
      direktzusageAktiv,
      direktzusageStartAge,
      ruerupBrutto,
      ruerupMonatlich,
      ruerupAktiv,
      ruerupStartAge,
      weitereBrutto,
      weitereMonatlich,
      weitereQuellennetto,
      gesamtBrutto,
      gesamtEinkommen,
      gesamtEinkommenVoll,
      deferredSources,
      netResult,
      besteuerungsanteil: netResult.besteuerungsanteil,
      estMonat:           netResult.estMonat,
      ausgaben,
      ausgabenEffektiv,
      luecke,
      lueckeVoll,
      erbMieteMonatlich,
      depotStart:            r2(depotStart),
      weightedReturn:        r2(weightedReturn),
      monthlySavings,
      depotAtRetire,
      kinderGesamtkosten:    r2(kinderGesamtkosten),
      ausbildungPhasen,
      depotHaltbarkeit:      depotMonate,
      depotJahre:            r2(depotMonate / 12),
      safeWithdrawal:        swr,
      swrNetto,
      swrRate,
      guardrails,
      swrEffectiveTaxPct:    r2(effectiveTaxRate * 100),
      entnahmeStrat,
      entnahmeMonatlich,
      entnahmePlan,
      verlaufData:           verlaufAnspar.concat((entnahmePlan||[]).slice(1).map(e=>({alter:e.alter,depot:e.depot}))),
      wcDepotMonate,
      wcDepotJahre:          r2(wcDepotMonate / 12),
      wcVerlauf,
      retirementAge:         p.targetRetirementAge,
      hatLuecke:             luecke > 0,
      hatLueckeVoll:         lueckeVoll > 0,
      kaufkraftHeute,
      ausgabenNominal,
      inflationRate,
      inflationFactorAtRetire,
      yearsToRetire,
      gehaltsSteigerung,
      kvStatus,
      kvLueckeJahre,
      kvLueckeStatus,
      kvGainMonatlich,
      kvFreiwilligKosten,
    };
  },

  // ── Rollierender 12-Monats-Zeitstrahl ──
  getRollingMonths(endMonth, endYear, count) {
    const result = [];
    let m = endMonth, y = endYear;
    for (let i = 0; i < count; i++) {
      result.unshift({ month: m, year: y, dateStr: String(m).padStart(2,'0') + '.' + y });
      m--;
      if (m < 1) { m = 12; y--; }
    }
    return result;
  },

  // ── Alle verfügbaren Jahre aus Transaktionen ──
  getAvailableYears() {
    const store = Store.get();
    const years = new Set(
      store.transactions.map(tx => parseInt(tx.date.split('.')[1]))
    );
    return Array.from(years).filter(Boolean).sort();
  },

  getAusgabenAvg() {
    const store = Store.get();
    // M4: Buchungen archivierter Objekte ausschließen (z. B. verkauftes Auto) — konsistent
    // mit getMonthSummary/getCategoryTrend/Cashflow/Reports. Sonst blähen weggefallene
    // Kosten die Renten-Ausgaben-Notfallschätzung auf.
    const archObj = new Set((store.objects || []).filter(o => o.status === 'archiviert').map(o => o.id));
    const now = new Date();
    let total = 0, months = 0;
    for (let mi = 0; mi < 12; mi++) {
      const d  = new Date(now.getFullYear(), now.getMonth() - mi, 1);
      const ds = String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
      let monthTotal = 0;
      store.transactions.forEach(tx => {
        if (tx.date === ds && !(tx.objectId && archObj.has(tx.objectId))) monthTotal += tx.amount;
      });
      if (monthTotal !== 0) { total += monthTotal; months++; }
    }
    return months > 0 ? Math.round(Math.max(0, total) / months) : 0;
  },
};

// ═══════════════════════════════════════════════════════════════
// HILFSFUNKTION: Deep Merge
// ═══════════════════════════════════════════════════════════════

function deepMerge(target, source) {
  Object.keys(source || {}).forEach(key => {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  });
  return target;
}

// ═══════════════════════════════════════════════════════════════
// EXPORT (für Single-HTML-Datei: globale Variablen)
// ═══════════════════════════════════════════════════════════════

if (typeof window !== 'undefined') {
  window.FP = {
    Store,
    Trash: Store.Trash,
    Calculator,
    BackupManager,
    MONATE_KURZ,
    MONATE_LANG,
    generateId,
    currentMonthStr,
    r2,
    monthNum: recMonthNum,
    sortSnapshots,
    mergeDeadline,
    mergePlan,
    besteuerungsanteil,
    ertragsanteil,
    txPerson,
    bankDecode,
    parseIngCsv,
  };
}


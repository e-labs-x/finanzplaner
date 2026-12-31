# Finanzplaner — Claude Code Session Guide

**Aktuelle Version:** v12.2 (`FP_VERSION = '12.2.0'`, `STORE_VERSION = 6`) | **Cache-Stand:** `?v=20261230c`
**Letzter Stand:** 18.10.2026 (Audit-Pakete 1, 3, 2: ein Schreibweg, eine Vorlagen-Regel, Sync-Garantien) — gepflegte Aufgabenliste ist `TODO.md`, nicht dieser Guide

---

## Arbeitsweise — Pflichtregeln

**Best Practices sind Standard, keine Option.**
Weiche nur ab, wenn es einen konkreten Grund gibt — und erkläre diesen Grund unaufgefordert, bevor Code geschrieben wird.

**Lesen vor Schreiben.**
Vor jeder Implementierung die relevanten Codeabschnitte lesen und verstehen:
- Datenformate klären (z.B. wie Datum, Betrag, Kategorie-IDs gespeichert sind)
- Vorhandene Funktionen und Konventionen suchen, bevor neue geschrieben werden
- Store-APIs und bestehende Patterns prüfen, bevor sie genutzt werden

**Fragen ist Pflicht — Raten ist verboten.**
Bei Unklarheiten nachfragen, nicht schätzen. Jede vermeidbare Korrektur-Runde kostet Zeit.

Typische Pflicht-Fragen vor dem Start:
- Unbekanntes Datenformat oder unklare Datenstruktur → fragen
- Anforderung ist mehrdeutig oder unvollständig → klären
- Verhalten einer bestehenden Funktion nicht eindeutig aus dem Code ersichtlich → lesen oder fragen

---

## Design- und UX-Aufgaben — Pflichtprozess (niemals überspringen)

### Das Problem, das es zu verhindern gilt
Vage Anforderungen ("mach es wie X", "näher an Y") führen zu Stunden Aufwand
für Ergebnisse, die der Erwartung nicht entsprechen. Dieser Prozess ist
Pflicht — kein optionaler Schritt.

### Schritt 1 — Scope definieren, bevor Code geschrieben wird
Bei jeder Anfrage mit visuellem oder UX-Bezug:

1. **Was genau soll anders aussehen?**
   Konkrete Elemente nennen: Karten, Navigation, Farben, Abstände, Schrift.
   Nicht akzeptabel: "wie Monarch", "moderner", "schöner".

2. **Was bleibt unverändert?**
   Explizit abgrenzen, damit der Scope klar ist.

3. **Ist das in einer Session machbar?**
   Wenn nicht: Session aufteilen und Teilziel definieren.
   Niemals eine Mammutaufgabe beginnen ohne Meilenstein.

4. **Schriftliche Zusammenfassung zeigen und Freigabe einholen:**
   > "Ich werde folgendes ändern: [Liste]. Das wird so aussehen: [Beschreibung].
   > Ist das was du meinst? Soll ich anfangen?"
   Erst nach explizitem Ja weitermachen.

### Schritt 2 — Nach erstem Deploy: Sichtkontrolle Pflicht
Nach dem ersten Deploy einer Design-Änderung immer fragen:
> "Bitte schau es dir live an. Entspricht es dem was du dir vorgestellt hast?"
Erst wenn Bestätigung kommt, weiter mit dem nächsten Schritt.
Niemals mehrere Design-Schritte hintereinander ohne Zwischenfeedback.

### Schritt 3 — Aufwands-Ehrlichkeit
Wenn eine Anfrage nicht in einer Session umsetzbar ist, das sofort sagen:
> "Das was du beschreibst ist eine vollständige visuelle Umgestaltung.
> Das bedeutet X Stunden Arbeit und braucht eine eigene Session mit klarem Plan.
> Willst du das so angehen, oder soll ich einen kleineren Teilschritt vorschlagen?"
Niemals klein anfangen und hoffen dass es reicht.

---

## Dateistruktur (seit v12.0 — getrennte Dateien)

| Datei | Inhalt |
|---|---|
| `index.html` | Nur HTML-Gerüst, keine Logik |
| `style.css` | Gesamtes Design-System + alle CSS-Tokens |
| `ruhestand.js` | Ruhestandsrechner (reine Funktionen) + Steuertarif und Beitragssätze — wird **vor** `store.js` geladen |
| `store.js` | FP.Store + FP.Calculator — **kein UI-Code** |
| `app.js` | Gesamte UI-Logik (Tab-Renderer, Event-Handler) + `AzureSync` (Cloud-Sync) |
| `sw.js` | Service Worker — `CACHE_NAME` muss bei **jedem** Deploy mit `?v=` übereinstimmen |
| `tests.html` | Selbsttests (laufen in `_tests\pruefen.ps1` mit) |
| `_tests/` | Prüfungen mit echten Daten + Git-Hook — **vor jedem Deploy**, siehe `_tests/README.md` |
| `vendor/` | Fremdbibliotheken selbst gehostet (SheetJS 0.20.3, Chart.js 4.6.1 + Lizenzen), Einbindung mit SRI |
| `TODO.md` | Gepflegte Aufgabenliste + Befund-Dokumentation (z. B. iOS-Rotationsfix) |

**Repo:** `C:\Users\enesc\finanzplaner-repo\`
**Live-URL:** https://e-labs-x.github.io/finanzplaner/
**Jährliche Prüfliste:** `C:\Users\enesc\OneDrive\Dokumente\07 Projekte\Claude\Finanzen\Finanzen App\jaehrliche_pruefung.md`

### Sicherheitsregeln (Paket 4, 25.10.2026 — niemals brechen)
- **Jeder Nutzertext in `innerHTML` geht durch `esc()`** — Namen, Notizen, Banktexte (`rawName`), ISIN, Personen,
  Suchbegriff. `_tests/lib/sicherheit.js` vergiftet echte Daten und klickt 77 Ansichten durch; neue Ansichten dort eintragen.
- **Farben** prüft der Store (`safeColor`: nur `#hex` / `var(--token)`) — nie am Store vorbei in `style` schreiben.
- **CSP** steht als Meta-Tag in `index.html`. Neue Fremdadresse (API, CDN) = dort in `connect-src` bzw. `script-src`
  eintragen, sonst blockiert der Browser sie still. Kein JSONP, kein `<script src>` von fremden Servern.
- **Service Worker** cacht nur eigene Dateien + Google Fonts (Allowlist in `sw.js`).

### Trennungsregel (niemals brechen)
- `store.js` enthält **kein** `document.`, **kein** `getElementById`, **kein** DOM-Zugriff
- `app.js` ruft nur `FP.Store.*` und `FP.Calculator.*` auf — greift nie auf interne Store-Felder direkt zu
- `style.css` ist unabhängig — Änderungen dort können niemals Berechnungen brechen

---

## Deploy-Workflow

**Backup vor jeder Session:**
```
Alle 6 Deploy-Dateien (index.html, style.css, ruhestand.js, store.js, app.js, sw.js) mit Datum
in den files-Ordner kopieren:
C:\Users\enesc\OneDrive\Dokumente\07 Projekte\Claude\Finanzen\Finanzen App\files\
```

**Prüfen vor jedem Deploy (Pflicht, seit 18.10.2026):**
```
pwsh -File _tests\pruefen.ps1
```
Prüft mit **echten Daten** (frisch aus Azure, nur in `%TEMP%`, danach gelöscht): tests.html, Vorlagen-Regel (Node),
Rundgang durch alle Tabs, 9 Sync-Szenarien gegen eine Azure-Attrappe. ~30 s. Der `pre-push`-Hook führt es automatisch aus
und bricht den Push bei ROT ab (einrichten: `pwsh -File _tests\hook-installieren.ps1`). Nie mit `--no-verify` umgehen,
außer der Nutzer sagt es ausdrücklich. **Jede Korrektur bekommt eine Prüfung, die am alten Code scheitert**
(Gegenprobe per `git worktree`, siehe `_tests/README.md`). Repo ist öffentlich → in `_tests/` nie Daten oder Tokens.

**Nach Änderungen deployen:**
```
cd C:\Users\enesc\finanzplaner-repo
git add index.html style.css ruhestand.js store.js app.js sw.js tests.html TODO.md vendor/
git commit -m "Deploy: Finanzplaner vX.Y — Beschreibung"
git push
```
Nach ~1 Min ist die Live-URL aktualisiert.

**WICHTIG — Cache-Busting:** Bei jedem Deploy das Datum in den Script/CSS-Tags in `index.html` aktualisieren:
```html
<link rel="stylesheet" href="style.css?v=YYYYMMDD">
<script src="ruhestand.js?v=YYYYMMDD"></script>
<script src="store.js?v=YYYYMMDD"></script>
<script src="app.js?v=YYYYMMDD"></script>
```
Ohne das können Browser alte Versionen der JS/CSS-Dateien cachen und Fixes greifen nicht.

**WICHTIG — Service Worker:** Bei jedem Deploy auch `CACHE_NAME` in `sw.js` auf die neue Version setzen:
```js
const CACHE_NAME = 'fp-YYYYMMDD';  // muss mit ?v=YYYYMMDD übereinstimmen
```
Ohne das serviert der SW alte gecachte Dateien, auch wenn Browser schon neu lädt.

**Version bumpen** (bei neuen Meilensteinen): `<title>`, `FP_VERSION` in store.js, `<div class="sb-ver">` in index.html.

---

## Session starten

1. Relevante Datei(en) einlesen — je nach Aufgabe `store.js` (Logik) oder `app.js` (UI)
2. Nur **ein Feature oder 1–2 Bugs** pro Session
3. Backup nicht vergessen

---

## Navigation — alt und neu nebeneinander (seit 22.11.2026, Schritt 3a)
- Schalter „Neue Navigation testen“ = `localStorage('fp_newnav')`, nur pro Gerät, **kein Store-Feld**. `NN_ON` wird einmal beim Laden gelesen.
- **Aus darf nichts verändern:** alle neuen Elemente (`.bn-items-nn`, `.sb-grp-nn`, `.nn-gear`, `[data-a]`) entstehen nur in `nnApply()` bei `NN_ON`.
- Bereiche/Reiter stehen nur in `NN_AREAS` (app.js). Neue Seite = `p-<id>` + Eintrag dort + `navigation.js` erweitern. Seiten wechseln weiter nur über `nav(id)`.
- Import (`.imp-start`, `#imp-file`, `#imp-hist`) und Freistellungsaufträge (`.vm-fsa-card`) werden bei `NN_ON` in `p-import`/`p-steuern`
  **verschoben** (gleiche ids) — Code, der sie sucht, nie auf `#p-eingabe`/`#p-vermoegen` einschränken.

---

## Architektur

**Schlüsselfunktionen (store.js):**
- `calcRente(personId, scenarioId)` → großes result-Objekt, alles in einem Pass
- `window.FP = { Store, Calculator, ... }` → Export am Ende von store.js

**Schlüsselfunktionen (app.js):**
- `rpRenderMain()` → ruft calcRente P1+P2, delegiert an KPI + Tabs
- `rpQuickSave()` → liest DOM → schreibt Store → ruft rpRenderMain()
- `rpFillForm()` → liest Store → befüllt DOM
- `setSyncStatus(state, label)` → Sync-Indikator Sidebar + Bottom-Nav
- `AzureSync.push() / AzureSync.pull()` → Cloud-Sync via Azure Blob (ETag/If-Match, 412 bei Konflikt; IIFE ganz oben in app.js)

**Store-Schlüssel:** `localStorage('finanzplaner_v3')` — `LS_KEY_STORE`

**Fixkosten-Vorlagen — eine Regel (seit 18.10.2026, niemals umgehen):**
- Welche Vorlage in Monat M gilt, entscheidet **nur** `recurringOwnerIndex` (store.js): Serie = Vorlagenname + Objekt,
  Vorrang späterer Start > längere Laufzeit > höhere id. Generierung, Bereinigung (`_reconcileRecurring`),
  Fixkosten-Liste (`Recurring.ownsInYear`) und Kacheln (`Recurring.ownersInMonth`) fragen alle diese Funktion.
  Nie wieder eigene „neuere Version"-Logik in der UI oder Gruppierung nach Buchungs-`rawName`.
- Jede Vorlagenänderung (`add`/`update`/`split`/`delete`, `Trash.restore`) gleicht die Buchungen im **selben**
  `_save()` ab — nicht erst beim nächsten Start. `Recurring._check` lehnt Ende vor Start und unbekannten Typ ab.
- ✏️ (`update`) = Korrektur für den ganzen Zeitraum (geänderte Felder gehen in die gebuchten Buchungen);
  ↕ (`split`) = Betrag ab Monat. Kein stilles Versionieren in `update`.
- ⏹ (`Recurring.end(id, letzterMonat)`) = Vertrag endet: spätere Buchungen gehen (auch rückwirkend), frühere bleiben,
  die Vorlage bleibt für die Historie; ↺ `resume` hebt das Ende auf. „Beendet“ = Ende vorbei und kein Nachfolger in
  der Serie (`successorOf`, `endedInYear`) — eine ↕-Vorversion ist nie „beendet“. Liste: eigener zugeklappter Bereich
  „Beendet in JJJJ“. 🗑 nur für Fehleingaben (Historie geht nach 30 Tagen Papierkorb verloren).
- `skipMonths` an der Vorlage: Monat wird nicht gebucht (gesetzt von `Transactions.edit`, wenn der Nutzer eine
  Fixkosten-Buchung in Betrag/Monat/Kategorie/Objekt ändert — sie wird dann `manual` mit `detachedFrom` —
  und von `Transactions.delete`). Waisen behalten `origRecurringId`, `Trash.restore` bindet sie wieder an.

**Fristen „Kündbar bis“ (seit 18.12.2026, Store weiter v6):** gehört zum **Vertrag** (Serie), nicht zur Fassung. Felder `cancelBy`
(`JJJJ-MM-TT` | null = entfernt) + `cancelByAt` an den Vorlagen; es gilt der jüngste Eintrag der Serie. Lesen **nur** über
`Recurring.deadlineOf(id)` / `Recurring.deadlines()`, nie direkt `r.cancelBy`; schreiben nur über `add`/`update({cancelBy})` (setzt alle
Fassungen im selben `_save()`). Merge: `FP.mergeDeadline` (jüngere Änderung gewinnt, auch Entfernen). **Bewusst keine Migration:** Fehlen =
keine Frist. Bei höherer `STORE_VERSION` kann eine alte App nicht mehr laden; in ihrem Konfliktdialog bliebe nur „Lokal“ (überschreibt den Server).
Die App zeigt nur an — erinnert wird über den Microsoft-Kalender.

**Wechselkurse (seit 22.12.2026):** Kurse nur über `Currencies.updateRate` schreiben (4 Stellen) — setzt bei USD `espp.settings.eurUsdKurs` im
selben `_save()` mit. „↻ Kurse aktualisieren“ im Vermögen ruft zuerst `stUpdateRates(null, onDone)`; jede Quelle füllt nur fehlende Währungen.

**Ruhestandsplan (seit 29.12.2026, Store weiter v6):** freiwillige Rentenangaben in `retirement.plan = {werte, at}`, je Feld eigene Änderungszeit.
Lesen nur über `Store.Retirement.value(feld)`, schreiben nur über `Retirement.updatePlan({feld: wert|null})`, zusammenführen nur über `FP.mergePlan`
(jüngere Änderung je Feld gewinnt, Reihenfolge egal). Neues Feld = Regel in `planValid`. Übriges `retirement` kommt beim Zusammenführen weiter vom Server.
- **Rente-Seite** (`ru…` in app.js, `#ru`, seit 31.12.2026): neue Navigation zeigt nur diese eine Seite, die alte Navigation nur die alte Ansicht (`.rp-layout`). Nie wieder eine zweite
  Ansicht oder Eingabestelle danebenstellen (Nutzer: „zu unübersichtlich“) — ersetzen, nicht ergänzen. Regler speichern beim Loslassen (`ruLos`), Planfelder über `rxIn`/`rxSave`, Rentenprofil über `ruRente`.
- Zusammengehörende Angaben (`auto`, `erbe`, `job`) sind je **ein** Feld, nie halb speichern. Übersetzung Store → Rechner nur in `Calculator.ruhestandInput(probe)` (liefert `eingabe` oder `fehlt`,
  dazu `renten` mit Beginn/Abschlag). Rendite über Inflation und Inflation kommen aus dem Plan (Vorgabe 3,5 % / 2 %), nicht mehr aus den Szenarien. Punkte je Jahr nur `Calculator.epProJahr`.
- Rente ab 65 rechnet für Person 1 ohne Abzug und mit freiwilligen Mindestbeiträgen; 45 Jahre sind ohne „Versichert seit“ angenommen (Hinweis auf der Seite).
- Gerechnet wird nur über `FPRuhestand.auftrag` — normal in `ruhestand.js` als Web Worker (dieselbe Datei, `?v=` aus dem script-Tag), sonst `Calculator.ruhestandRechnen`. Ergebnisse je Eingabe gemerkt (`ruErg`), überholte Rechnung wird abgebrochen.
- Welche Anlagen für die Rente zählen: nur `Calculator.vorsorgeItems(personId)` / `vorsorgeSparrate(personId)`. Alter der Kinder: nur `Calculator.kinder()`.
- Vertragsbeträge (Betriebsrente, Rürup, weitere, Einmalzahlungen) sind Euro des Auszahlungsjahres → `calcRente` rechnet sie in heutige Kaufkraft um.
- **`ruhestand.js`:** Eingabe-Objekt rein, Ergebnis-Objekt raus — kein DOM, kein Store, keine privaten Zahlen, Zeit nur in ganzen Monaten. Einstieg:
  `FPRuhestand.verlauf(e)`, `.simulieren(e, n, startwert)`, `.sichereAusgaben(e, n, startwert, ziel)`. `store.js` greift erst beim Rechnen darauf zu
  (fehlt die Datei, fällt nur der Rente-Tab aus). Abgleich mit dem Bericht: `Ruhestand\rechnungen\abgleich_app.js` (OneDrive, privat) — nach jeder Änderung am Rechenweg laufen lassen.
- Tarif/Besteuerungsanteil/Ertragsanteil/Beitragssätze je **eine** Stelle in ruhestand.js; bei der Jahresprüfung alle Tarifzahlen tauschen, nicht nur den Grundfreibetrag.

**Weitere Einnahmen (seit 08.11.2026, Store v5):** Liste `incomes`, API `FP.Store.Incomes`. Einnahmen des Haushalts
kommen **nur** aus `Calculator.householdNetIncome` (= `householdSalary` + `otherIncome`) — nie eigene Summen in der UI.
Gehalts-Kennzahlen/Reallohn nutzen bewusst nur das Gehalt. Merge per id, Löschen über Papierkorb (`income`).
**Kontoauszug-Import (seit 10.11.2026, Store v6):** Jede Buchung hat `personId` (`person_1`|`person_2`); fehlt es, gilt
**immer** `FP.txPerson(tx)` = person_1 — nie direkt `tx.personId` auswerten. Import nur über `FP.Store.Imports.prepare(text)`
(speichert nichts) und `commit(items, personId)` (ein `_save()`). **Doppel-Schutz:** Buchungs-id = `tx_` + Fingerabdruck
(Konto-Hash + Buchungsdatum + Betrag + Saldo + Zählung) — nie eine zufällige id für Importzeilen vergeben, sonst entstehen
bei zwei Geräten Doppel. `importLog` (Merge per id) merkt jede geprüfte Zeile; angehakt ohne Kategorie bleibt **offen** (kein Eintrag). Rückgängig je Lauf über `importUndone` (Tombstone-Liste) — nie Log-Einträge löschen, ein anderes Gerät würde sie per Merge zurückbringen. Die CSV-Datei des Nutzers nie ins Repo;
Tests nutzen erfundene Bankzeilen.

---

## Design-System (niemals brechen)

- **Niemals Hex hardcoden** — immer `var(--token)` verwenden
- **Schrift (seit 22.11.2026):** Systemschrift (`--font`, kein Google Fonts, CSP ohne Google). Größen nur 12 · 14 · 16 · 20 · 28 px
  (Ausnahme Eingabebetrag 38), nie unter 12. Stärken nur 400 · 600 · 700 (700 nur für Hauptzahlen). Ecken nur `--r-sm/--r/--r-lg/--r-xl`
  (≤4 px und Pillen ausgenommen). **Keine Emoji** als Symbole — `ic(name, größe)` in app.js (Linien-Symbole, `IC_PATHS`).
- **OKLCH-Tokens:** `--blue`, `--green`, `--red`, `--amber`, `--purple`, `--cat-*`
- **Flächen:** `--surf`, `--surf2`, `--brd`, `--tx`, `--tx2`, `--tx3`
- **Schatten:** `--sh`, `--sh-md`, `--sh-modal`, `--sh-toast`, `--sh-popup`
- **Radii:** `--r` 14px, `--r-sm` 9px, `--r-lg` 18px, `--r-xl` 26px
- **Dark Mode:** automatisch via `@media (prefers-color-scheme: dark)` — kein manueller Schalter
- **Rente-Tab unter 960 px:** eine Spalte (Umschalter → Ergebnisse → Einstellungen, Nutzer-Freigabe 25.10.2026);
  `.rp-sidebar` ist dort `display:contents`. Darüber zwei Spalten wie gehabt. `_tests/lib/layout.js` misst 390/820 px.
- **Diagramme (seit 22.11.2026, Schritt 2):** neue Diagramme über den Baustein in app.js — `fpChartLib(cb)` lädt Chart.js 4.6.1
  (vendor, SRI), `fpChartBase()` = gemeinsame Achsen/Antippen/Legende, `fpChart(canvas,cfg)` ersetzt ein altes Diagramm, `fpTokRgba(token)`
  löst Farben auf (Chart.js kennt kein oklch). Canvas liegt in einem Bereich mit fester Höhe (`.fp-chart-box`/`.cf-canvas-wrap`) —
  Chart.js misst den Bereich, die px-Regel unten gilt für die alten Eigenbauten. Umgestellt: Cashflow, Gehalt, Vermögensverlauf, Rente (Verlauf, Stichtag; Markierungen über `fpMarkers`).
  Noch Eigenbau: Vermögens-Ring, Home-Linie, tote Reiter `rpRenderTabEntnahme/Depot` (nicht erreichbar).
- **Farbregel (seit 22.11.2026, `_tests/lib/farben.js`):** Farbe nur mit Bedeutung — **Grün = Gewinn/Einnahme/gut** (`--green` ist echtes Grün,
  vorher Lila), **Rot = Verlust/Ausgabe**, **Blau = Vermögen/Netto**. Beträge sonst neutral (`--tx`). Anlage-Arten nur als Punkt/Ring über
  Tokens `--vm-<typ>` → `vmTypeColor(typ)` (liefert rgba, geht auch im Canvas). Nie wieder Typfarbe auf Beträgen oder rot/grün-Wertung im Mini-Verlauf.
- **Canvas/Donut:** Farben über `vmTypeColor()` / `fpTokRgba()` aufgelöst — kein `var(--...)` direkt in der Canvas-API
- **Canvas-Breite niemals auf px fixieren:** `canvas.style.width='100%'` **vor** der Messung setzen,
  danach nur `style.height` — ein `style.width = W+'px'` lässt die nächste Messung den alten Wert
  liefern, dann reagieren Charts nie auf iPhone-Drehung. Gilt für alle Chart-Funktionen (`ghDrawChart`,
  `ghDrawLineChart`, `rpDraw*Chart`, `cfDrawChart`, `vmDrawTrendRight`); Ausnahmen mit fester Größe: Donut
  (misst die Spalte) und Home-Sparkline (180 px). **Jeder Tab mit Chart gehört in `_redrawActiveCharts`** — die
  läuft bei Drehung UND beim Hell/Dunkel-Wechsel (ein `matchMedia`-Listener).

---

## Cloud-Sync (Azure Blob) — Wichtige Regeln

Sync läuft über **Azure Blob Storage** (ersetzt seit 05.06.2026 die alte GitHub-API).
Code: `AzureSync`-IIFE in `app.js`. **Hosting bleibt GitHub Pages** — nur die *Daten* liegen in Azure.

- **Speicher:** Account `finanzplanersync` · Container `sync` · Blob `sync.fpbackup`
  (`https://finanzplanersync.blob.core.windows.net/sync/sync.fpbackup`)
- **SAS-Token:** in `localStorage('fp_azure_sas')` — NICHT im Store-JSON / Backup. Eingabefeld `type=password`.
- **Settings:** `settings.azureSync = { enabled, blobUrl, lastETag, lastSync, autoSync }`
- **Atomare Writes:** PUT mit `If-Match: <lastETag>` → `412` bei Konflikt → Konflikt-Dialog (`AzureSync.conflictChoose`), kein stilles Überschreiben.
  Ohne `lastETag` geht der PUT mit `If-None-Match: *` (nur anlegen, nie blind überschreiben).
- **Zwei Sync-Garantien (Paket 2, 18.10.2026) — niemals umgehen:**
  1. Hochgeladen wird **nur der lokale Stand** über `push()`. Konflikt „Lokal" = `lastETag:=remoteETag` + `push()`;
     „Zusammenführen" = Ergebnis per `importData` lokal übernehmen (versiegelt), dirty markieren, Neuladen → Start-Push.
     Kein eigener PUT-Weg im Konfliktcode.
  2. Der lokale Stand wird **nur ersetzt, wenn `fp_dirty` 0 ist** — geprüft in `pull()` im selben Takt wie
     `BackupManager.importData` (synchron, kein FileReader). Sonst Konfliktdialog. Ausnahme: Nutzer wählt „Server".
- **`fp_dirty` ist ein Zähler** (jede Änderung +1). `push()` merkt sich den Stand, `_clearDirtyIf(gen)` löscht nur bei
  Gleichstand, sonst wird nachgeschoben. `clearPending()` (Auto-Sync aus) löscht ihn NICHT.
- **Wiederholen:** fehlgeschlagener Push → 30 s / 2 min / 5 min; `_checkRemote` (Poll, online, Vordergrund) ruft bei
  unverändertem Server `flush()`. `_kickPush()` stößt an, ohne den Zähler zu erhöhen.
- **Merge** (`_mergeBackups`): Listen per id (+ Freistellungsaufträge, Sparpläne, ESPP-Zyklen, weitere Einnahmen, Import-Protokoll), Gehalt pro Monat,
  Budgets, Anlagen-Wertstände pro Monat, `skipMonths` vereinigt; **Papierkorb beider Seiten = Löschvermerk**.
- **Ein Schreibweg (seit 18.10.2026):** Nur `Store._save()` und `Store.replaceState()` schreiben `finanzplaner_v3`.
  Import, Auto-Sicherung, Pull und „Server-Daten laden" gehen über `BackupManager.import(file, {azureSync, log})` /
  `restoreAutoBackup(i, {log})` → `replaceState()`; danach ist der Store bis zum Neuladen **versiegelt**
  (`writeLock()==='replaced'`, jedes `_save()` ist wirkungslos). Nie wieder `localStorage.setItem` auf den Store-Schlüssel
  am Store vorbei — genau das ließ Import/Wiederherstellen wirkungslos werden (Audit 18.10.).
- **Ladefehler:** `writeLock()==='load-failed'` → nichts wird geschrieben, kein Push, kein Tagesbackup; Dialog
  `showStoreProblem`. Nur `replaceState` (Wiederherstellen/Import/Pull) hebt die Sperre auf.
- **Speicher voll:** `_writeMain` verwirft älteste Auto-Sicherungen, bis der Hauptstand passt; sonst Event
  `fp:store` `save-failed` → stehender Dialog.
- **Nach Import/Wiederherstellen:** `lastETag` bleibt, UI ruft `AzureSync.markDirty()` → Neustart lädt hoch
  (Server unverändert) oder zeigt den Konfliktdialog (Server geändert). Pull setzt die Sync-Felder über `opts.azureSync`.
- **Push-Loop:** `_justPushed=true` für 12s nach Push blockiert `schedulePush()`
- **Startup-Lock:** 15s nach App-Start kein Auto-Push (`_pendingPush=true` wird danach nachgeholt)
- **Polling:** HEAD alle 3 Min (ETag-Vergleich)
- **Token-Fehler:** 401/403 → `_authFailed()` zeigt „Token abgelaufen" + Toast (einmalig)
- **Dirty-Zähler:** `fp_dirty` in **localStorage** (`DIRTY_KEY`) — überlebt App-Neustart, schützt offline gemachte Änderungen vor stillem Überschreiben beim Auto-Pull (Konflikt statt Pull, wenn > 0).
- **SAS-Ablauf-Erinnerung:** `AzureSync.sasExpiry()`/`sasDaysLeft()` lesen `se=` aus dem Token; `updateSasReminder()` steuert das globale Banner `#sas-bar` (gelb ≤14 T., rot abgelaufen) + „Zugang gültig bis"-Zeile in den Einstellungen (`st-az-expiry`).
- **Das Token muss ein Konto-SAS sein**, kein Container-SAS: `connect()` baut die Blob-URL aus dem Teil vor `?`, braucht also das Format `…blob.core.windows.net/?sv=…`. Ein Container-SAS (`…/sync?sv=…`) führt zu `/sync/sync/…`. Rechte **`racwl`** (kein Löschen), nur Blob, Container+Objekt, Nur-HTTPS.
- **Azure-Konfiguration:** Container privat, CORS nur `e-labs-x.github.io`, HTTPS-only, Soft Delete 30 T. (Blobs + Container)
- **Altlast:** `localStorage('fp_gh_token')` wird bei `load()` automatisch entfernt (Migration githubSync→azureSync)

---

## Feature-Backlog

### Abgeschlossen
Vollständige Chronik steht in `TODO.md` — hier nur die Meilensteine:
- ~~GHSync-Umbau~~ (24.05.2026) · ~~Best-Practices-Audit 33/33~~ (24.05.2026) ·
  ~~Fixkosten-Jahresansicht~~ (26.05.2026)
- ~~Azure-Blob-Sync statt GitHub-API~~ (05.06.2026)
- ~~SAS-Härtung komplett~~ (16.06.2026: Konto-SAS `racwl`, Ablauf-Erinnerung, Dirty-Flag)
- ~~Renten-Audit R1–R15~~ (Stammwerte 2026, GFB, Migration v1→v2, Fünftelregelung u. a.)
- ~~iOS-Rotationsfix~~ (16.08.2026, `?v=20260816d`) — vom Nutzer am 18.10.2026 bestätigt, Befund in `TODO.md`
- ~~Audit-Paket 1 „ein Schreibweg"~~ (18.10.2026, `?v=20261018a`) — weitere Pakete in `TODO.md`
- ~~Audit-Paket 3 „eine Vorlagen-Regel"~~ (18.10.2026, `?v=20261018b`, Migration v2→v3)
- ~~Audit-Paket 2 „Sync-Garantien"~~ (18.10.2026, `?v=20261018c`)

### Offen (Reihenfolge)

| #  | Feature                  | Beschreibung                                               |
|----|--------------------------|------------------------------------------------------------|
| —  | Kategorien/Fixkosten     | UX-Überarbeitung (Eingabe-Flow vereinfachen)               |
| F  | Themes                   | Slate+Indigo, Warm Sand, Mono + Akzentfarbe + Dichte-Modus |
| B  | Cashflow-Forecast        | Kalender-Grid, Liquiditätslinie                            |
| C  | Ziel-Tracking / Goals    | CRUD, Fortschrittsbalken                                   |
| —  | Auszahlplan              | Entnahmeplanung Rente (eigene Session nötig)               |
| A  | Insights                 | Anomalie-Pillen, Monatsbriefing                            |
| E  | Visualisierungs-Upgrades | Sankey, Heatmap, Waterfall                                 |
| G  | Reports & Export         | PDF, Steuer-Helfer                                         |
| H  | Smart-Input              | Natural-Language, Autovervollständigung                    |
| I  | Bank-Integration         | Enable Banking + Azure Function                            |
| —  | Google Fonts lokal       | Inter lokal hosten oder System Fonts — IP-Übermittlung an Google vermeiden |
| —  | GitHub Data-Repo löschen | e-labs-x/finanzplaner-data (alt, GitHub Sync) — Repo löschen nach Übergangszeit |

---

## Bekannte offene Punkte

- Rentenwert-Wachstum nach Rentenantritt (Rentenanpassung) — diskutiert, nicht implementiert
- `expectedReturn`, `sonstigeEinkommen` — tote Store-Felder, harmlos, bewusst übersprungen
- Durchschnittsentgelt + BBG-RV nicht in Sidebar editierbar → in `jaehrliche_pruefung.md` dokumentiert
- Auszahlplan-Strategie noch nicht final definiert (Glidepath-Variante, Eimer-Strategie)

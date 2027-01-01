# Finanzplaner — To-Do Liste

Letzte Aktualisierung: 2026-11-27 — iPad-Linie oben (`?v=20261127e`), Randstreifen 2 + Leiste unten 12 px/24 px (`?v=20261127d`), Schrift Leiste unten 11 px (`?v=20261127c`), iOS-26-Randstreifen (`?v=20261127b`), Leisten deckend + Liste unter Auswertung (`?v=20261127a`), Vermögen-Kopf neu (`?v=20261122k`), Vermögen-Historie volle Breite (`?v=20261122j`), Farbregel echtes Grün + Vermögen-Kacheln (`?v=20261122i`), Schritt 3a Navigation hinter Schalter (`?v=20261122h`), Schritt 2 Teil B Rente-Diagramme (`?v=20261122g`), Teil A (`?v=20261122f`), Schritt 1 Design-Grundlage (`?v=20261122e`), davor Schritt 0 (`?v=20261122a`–`d`)

---

## 📅 Gesetzliche Werte 2027 (01.01.2027, `?v=20270101a`)
- Rechengrößen, Minijob-Grenze, Mindestbeitrag und Kinderlosenzuschlag in `SV_SAETZE` (`ruhestand.js`); neu: Pflege-Zuschlag 0,52 % für mitversicherte Partner ab 2028.
- **Ursache behoben:** Vier gesetzliche Werte lagen zusätzlich in den Nutzerdaten und wären jedes Jahr veraltet. Sie werden nicht mehr gelesen.
  Familiengrenze und Mindestgrundlage sind in der alten Rente-Ansicht jetzt Anzeige statt Eingabe.
- Prüfungen jahreswechselfest: Vier scheiterten am 1. Januar, weil das laufende Jahr noch leer war (App selbst richtig).
- [x] Freigabe zum Veröffentlichen, live seit 01.01.2027
- [ ] **Januar/Februar 2027: Basiszins der Vorabpauschale** (ETF-Steuer) prüfen: amtlicher Wert aus dem BMF-Schreiben gegen die Annahme 3,2 % (`BASISZINS` in `ruhestand.js`)
- [ ] **Ab Ende Januar 2027: Steuerreform 2027** – am 01.01.2027 noch nicht beschlossen. Nach der Verkündung ganze Tarifformel und Arbeitnehmer-Pauschbetrag tauschen
- [ ] **Juli 2027: neuer Rentenwert** (jetzt 42,52 €) – Vorgabe im Code (`SV_SAETZE.rentenwert`) und Eingabe beider Personen in der App

---

## 👀 Schritt 3b Teil 1: Buchungsliste mit Filtern + Personen-Umschalter (29.12.2026, `?v=20261229b`) — nur neue Navigation
- Seite `p-liste` unter Auswertung, letzter Reiter (`bl*` in app.js): Suche (Text/Betrag/Kategorie/Objekt), Zeitraum mit ‹ ›, Kategorie (mehrere), Objekt, Person;
  Summe/Anzahl/Ø (Regel wie Auswertung), Monate auf-/zuklappbar, Zeile antippen = bearbeiten, Excel mit Person + Bezeichnung.
- Alte Reports (`p-reports`) unverändert, nur noch in der alten Navigation erreichbar.
- Personen-Umschalter Alle | Person 1 | Person 2 (`pf*`) gilt für Liste und Auswertung › Kategorien, **nicht für die ganze App**
  (Nutzer-OK 29.12.: Gehalt/Fixkosten gehören dem Haushalt). Bei einer Person keine Sparquote. Negative Sparquote jetzt rot.
- Prüfung `liste.js` (390 px, Summen unabhängig aus Rohdaten). `einnahmen`/`import.test.js`: Attrappe kannte `mergePlan` nicht —
  rot, sobald echte Daten einen Ruhestandsplan enthielten (App selbst war richtig).
- [x] Platz der Liste: Nutzer-Entscheid 29.12. = Auswertung (wie schon am 27.11.), nicht Buchungen wie im Konzept.
- [x] Freigabe zum Veröffentlichen (29.12.2026).
- [x] Sichtkontrolle: Nutzer „passt“ (29.12.2026).
- [x] Teil 2: Objekte-Karten gebaut (`?v=20261229c`, `obRenderCards` in app.js, nur neue Navigation): Summe, Ø/Monat (Reisen: Zeitraum), drei größte
  Kategorien + Übrige, „Gesamt“ oder ein Jahr, Sortierung (Standard: zuletzt gebucht), ohne Buchungen/archiviert als kurze Liste; Buchungen in der
  Einzelansicht antippbar. Prüfung in `liste.js` gegen Rohdaten. Rückweg: Zeile `if(NN_ON){obRenderCards();return;}` in `obRenderGrid` entfernen.
- [x] Teil 2: Freigabe zum Veröffentlichen (29.12.2026).
- [x] Nutzer-Befund: „Übrige“ mit Balken wirkte falsch sortiert → fünf größte Kategorien, Rest als graue Zeile ohne Balken (`?v=20261229d`).
- [ ] Teil 2: Sichtkontrolle auf dem iPhone.

---

## Rente-Seite am PC (31.12.2026, `?v=20261231b`)
- Alte Ansicht stand am PC unter der neuen Seite: Regel `html:not(.ios) #p-rente.active …` war stärker als das Ausblenden → gilt jetzt nur noch mit `:not(.ru-an)`.
- Aufgeklappte Bereiche mehrspaltig, Jahrestabelle passt ganz in die Breite. `reiter.js?ohne=1` prüft jetzt in PC-Breite (1500 px).

## Rente: eine einfache Seite (31.12.2026, `?v=20261231a`)
- Neue Navigation: Reiter, Kacheln, Szenarien und linke Spalte ersetzt durch eine Seite (Regler, 5 Kennzahlen, 2 Diagramme untereinander, Rest zugeklappt). Alte Navigation unverändert.
- Plan um Ausgaben, Rendite, Inflation erweitert; Rechenzeilen um Betriebsrente und freiwillige Beiträge.
- Prüfungen: `plan.js` (Eingaben), `reiter.js` (Ergebnis, Geld rein = Geld raus je Jahr, Diagrammhöhe bleibt beim Antippen).
- Offen: Eindruck und Rechenzeit auf dem iPhone, danach alten Rente-Code entfernen.

## Ruhestandsrechner Schritt 3 (30.12.2026, `?v=20261230c`)
- Reiter „Ruhestand“ (nur neue Navigation): Regler zum Ausprobieren, X von 100, sichere Ausgaben, Verlauf, Geld rein/raus je Jahr, Vergleich 55/58/60/63, Hinweise.
- Rechnet im Hintergrund (Web Worker). Rechenzeit steht unten im Reiter; am PC rund 1 s, auf dem iPhone noch ungemessen.
- Prüfungen: `reiter.js` mit und ohne Worker, Auftrag von Hand nachgerechnet in `ruhestand.test.js`.
- Ersetzt am 31.12.2026 durch die einfache Rente-Seite.

## Ruhestandsrechner Schritt 2 (30.12.2026, `?v=20261230b`)
- Karte „Ruhestandsplan“ oben in den Rente-Einstellungen (nur neue Navigation), neue Planfelder, `Calculator.ruhestandInput()`. Noch ohne Ergebnis-Anzeige (Schritt 3).
- Fehler behoben: Das Rente-Formular las „Neue Punkte/Jahr“ aus dem falschen Feld und setzte einen eigenen Wert beim nächsten Speichern zurück; Personenwechsel verwarf eine wartende Eingabe.
- Prüfungen: `plan.js` (Karte, 390 px), Übersetzung in `ruhestand.test.js`, Rundreise Formular in `rundgang.js`.
- Offen: Erbimmobilie und Einmalzahlungen zählen im neuen Rechner noch nicht mit.

## 🆕 Ruhestandsrechner Schritt 1: Rechenteil (29.12.2026, `?v=20261229e`) — live, unsichtbar
- Neue Datei `ruhestand.js` (reine Funktionen, ohne private Zahlen): Verlauf je Monat, Erfolgsquote mit Band, sichere Ausgaben.
- Steuertarif, Besteuerungs-/Ertragsanteil und Beitragssätze dorthin verschoben; `store.js` ruft sie auf. `calcRente` vorher/nachher identisch.
- Nebenbei: Beitragsbemessungsgrenze Krankenkasse war noch 2025 (5.512,50 → 5.812,50 €), Hinweistexte nannten 505 statt 565 €.
- Prüfung `ruhestand.test.js` (erfundener Haushalt, Datenschutz, App läuft auch ohne die Datei). Abgleich mit dem Bericht privat in OneDrive: 13 Fälle centgenau.
- Bekannte Vereinfachungen: Spar-Betrag bis zum Aufhören gilt fest, auch wenn der Partner vorher aufhört; Studienkosten zählen erst nach dem Aufhören;
  Steuer auf die Vorabpauschale wird nicht jährlich abgezogen; Tarif wächst mit der Inflation.
- [x] Freigabe zum Veröffentlichen (29.12.2026).
- [x] Schritt 2: neue Felder im Ruhestandsplan + `Calculator.ruhestandInput()` (30.12.2026).
- [x] Werte 2027 eingetragen (01.01.2027), siehe Abschnitt oben.

---

## 🆕 Rente-Tab: Rechenfehler behoben (29.12.2026, `?v=20261229a`) — Schritt 0 des Ruhestandsrechners
- Betriebsrente, Rürup, weitere Renten und Einmalzahlungen: Vertragsbetrag gilt in Euro des Auszahlungsjahres → Umrechnung in heutige Kaufkraft.
- Steuertarif 2026 (vorher 2025), Ertragsanteil-Tabelle vollständig, Rürup-Hinweis nutzt dieselbe Funktion wie die Rechnung.
- „Zählt für die Rente“: Anlagen je Person abwählbar (z. B. Kinderdepots). Geburtsmonat statt Alter bei den Kindern.
- Neuer Speicher `retirement.plan` mit Zeit je Feld, Datenversion bleibt 6 (Regeln in `CLAUDE.md`).
- Prüfungen: `rente.test.js` (17, am alten Code 15 rot), Sync „merge“ mit Ruhestandsplan, Layout aufgeklappt. `konsistenz.js`: Test drückte den
  ↺-Knopf des falschen Vertrags, sobald ein zweiter beendeter Vertrag in den Daten stand (war auch am alten Code rot).
- [x] Nutzer-Freigabe zum Veröffentlichen (29.12.2026).
- [ ] Sichtkontrolle auf dem iPhone (Feld „geboren“).
- [x] Eingetragen: Geburtsmonate, abgewählte Kinderdepots, Neue Punkte/Jahr des Partners.
- Bekannte Vereinfachung: Nach Rentenbeginn gilt die Betriebsrente als konstant in Kaufkraft (kommt mit dem Rechenteil in Schritt 1).

---

## 🆕 Währungen beim Kursabruf mitladen (22.12.2026, `?v=20261222a`)
- Nutzer-Wunsch: „Kurse aktualisieren“ im Vermögen lädt zuerst die Währungen (ESPP-Wert stimmte wegen altem Dollarkurs nicht).
- Dazu behoben: Kurse mit 4 statt 2 Stellen; Gesamtwert rechnete bis zum nächsten Zeichnen mit dem alten Dollarkurs; gab die schnellste
  Quelle nur einen Teil der Währungen her (RSD, BAM), blieben die anderen still alt; Meldung behauptete „inkl. ESPP“ auch bei Fehler.
- Prüfung `kurse.js`.
- [ ] Sichtkontrolle durch den Nutzer.

---

## 🆕 „Kündbar bis“ + „Nächste Fristen“ (18.12.2026, `?v=20261218a`) — veröffentlicht, Sichtkontrolle auf dem iPhone offen
- Nutzer-OK für Variante (a): eigener kleiner Schritt vor Umbau-Schritt 4, Liste oben auf der Seite Fixkosten. Nur Anzeige, keine Erinnerung.
- **Feld** im Formular (Stift und „+ Hinzufügen“), „Frist entfernen“. **Liste** zwischen Kacheln und Jahresleiste: früheste oben, vergangene
  grau darunter, höchstens 5 + „Alle anzeigen“, Antippen öffnet das Formular. Beendete Verträge fehlen.
- **Datenmodell:** `cancelBy` + `cancelByAt` an den Vorlagen, gilt für die Serie, jüngster Eintrag gewinnt (auch beim Zusammenführen).
  Keine Migration, `STORE_VERSION` bleibt 6 — Begründung in `CLAUDE.md`.
- Prüfungen: `fristen.test.js` (24, am alten Code rot), `fristen.js` (Bedienung), dazu Gift-Einträge und iPhone-Breite.
- [x] Nutzer-Freigabe zum Veröffentlichen (18.12.2026).
- [ ] Sichtkontrolle auf dem iPhone, vor allem das Datumsfeld.
- [ ] Nutzer trägt seine Fristen selbst ein.

---

## 📝 Werte aktualisieren + kleine Korrekturen (16.12.2026) — offen
- [ ] Nutzer: persönliche Werte in der App aktualisieren — Liste liegt **privat** (nicht in diesem öffentlichen Repo):
      OneDrive, Ordner `Finanzen App`, Datei `TODO_App-Daten.md`.
  - [x] Geburtsdatum von Person 1 korrigieren (Einstellungen → Stammdaten & Partner) — richtiges Datum: private Liste, Punkt 1.
- [ ] Gehalt-Tab (`ghRenderStats`): „Ø/Monat“ durch die Zahl der erfassten Monate teilen statt immer durch 12 — im laufenden Jahr
      ist der Durchschnitt sonst zu niedrig. Leere Monate (Brutto und Netto 0) nicht mitzählen.
- [ ] Gehalt-Tab, Karte „Netto inkl. Bonus“: „Ø …/Monat regulär“ enthält den Bonus, wenn er im Netto-Gehalt statt im Feld für das
      Bonus-Netto erfasst ist. Text oder Berechnung korrigieren.
- [ ] Rentenwert-Standard 40,79 € → 42,52 € (gilt seit 01.07.2026): `store.js` (`rentenwertWest`, beide Profile), Ersatzwerte in
      `app.js`, Platzhalter in `index.html`, dazu die Jahres-Prüfliste `jaehrliche_pruefung.md`.

---

## ✅ iPad: Linie unter der Statusleiste (27.11.2026, `?v=20261127e`) — vom Nutzer abgenommen („passt“)
- Nutzer zu 1127d: „sieht gut aus, noch eine Kleinigkeit: auf dem iPad fehlt oben die Abgrenzung zum Rand, beim iPhone ist sie da“.
  Ab 768 px gibt es keine Kopfleiste → Statusleiste ging ohne Kante in Seitenleiste/Reiter über.
- `#ios-edge` ab 768 px mit `border-bottom` (`--sidebar-border`), iPhone unverändert. Prüfung in `layout.js` (Rahmen 390 + 820 px,
  das Prüf-Fenster von navigation.js ist nur ~760 px breit), Gegenprobe gegen `vor-ipad-linie`: rot.

---

## 🧪 Randstreifen 2. Versuch + Leiste unten neu (27.11.2026, `?v=20261127d`) — vom Nutzer auf beiden Geräten für gut befunden
- Nutzer nach 1127c: oben weiter unscharf; Schrift 11 px zu klein, „Planung“ ragt fast noch raus.
- iPhone-Screenshot 1127c: Kopfleiste + Reiter wirkten schärfer (nur Statusleisten-Bereich weich), ABER der iOS-Home-Balken lag auf
  den Beschriftungen unten — ohne `viewport-fit=cover` meldet iOS `safe-area-inset-bottom` = 0. Jetzt in der Home-Bildschirm-App
  `#bot-nav` mind. 18 px Luft unten (+ `#pages` entsprechend). Prüfung in `navigation.js`, Gegenprobe b2d366c: rot.
- Randstreifen jetzt echtes Element `#ios-edge` (index.html), treffbar. Annahme: das System findet den Streifen per Treffer-Abfrage
  am Rand — Gegenprobe 1127c bestätigt in Chrome: Treffer oben war BODY (Pseudo-Element mit pointer-events:none wird übersprungen).
- Einstellungen → Navigation zeigt „Home-Bildschirm-App: erkannt/nicht erkannt · Randstreifen oben: aktiv/nicht getroffen“ (Diagnose am Gerät).
- Leiste unten: Schrift zurück auf 12 px (11-px-Ausnahme gestrichen), Seitenabstand 24 px, Einträge nach Textbreite verteilt
  (`space-between`) statt gleich breiter Fächer — sonst rückten Buchungen/Auswertung/Vermögen zu eng zusammen. Gilt alt + neu.
- Prüfung in `navigation.js` (Streifen getroffen, 12 px, 24 px), Gegenprobe gegen 1127c: rot.
- [ ] Falls weiter unscharf: Diagnose-Zeile vom Nutzer erfragen; dann Kopfleiste `position: fixed` (größerer Umbau), Sicherung `vor-randstreifen2`.
- [ ] Wackelige Prüfung „Layout Vermögen iPhone“: 2× `abgeschnitten {"CANVAS.":1}` (einmal Worktree, einmal aktueller Stand), danach
      4 Läufe grün → Zeitproblem beim Diagramm-Aufbau. `layout.js` schreibt jetzt id + Maße mit — beim nächsten Auftreten ansehen.

---

## 👀 Schrift Leiste unten 11 px (27.11.2026, `?v=20261127c`) — durch 1127d ersetzt (wieder 12 px)

---

## 🧪 iOS 26: Weichzeichner am oberen Rand (27.11.2026, `?v=20261127b`) — Versuch, nur auf dem Gerät prüfbar
Befund nach 1127a (Nutzer-Screenshots iPhone + iPad): oben weiter unscharf → nicht unser Milchglas, sondern der „scroll edge“-
Weichzeichner, den iOS/iPadOS 26 in Home-Bildschirm-Apps über den oberen Rand legt (kein offizieller Schalter; Statusleiste ist
schon `default`). Laut Entwickler-Berichten (GitHub, NICHT auf Gerät bestätigt) lässt das System den Effekt weg, wenn ein fester,
deckender Streifen ganz oben liegt. Umsetzung: `html.standalone` (navigator.standalone / display-mode, Inline-Skript in index.html),
`body::before` 10 px fest in `--surf`, `#app` rückt 10 px nach unten. Browser/PC unberührt. Prüfung in `navigation.js`, Gegenprobe 1127a: rot.
- [ ] Nutzer: auf iPhone + iPad (App ganz schließen, neu öffnen) prüfen, ob die Unschärfe weg ist. Falls nicht: Streifen höher
      oder Kopfleiste `position: fixed` (größerer Umbau) — Sicherung `vor-randstreifen`.

---

## 👀 Leisten deckend, Leiste unten kompakter, Liste unter Auswertung (27.11.2026, `?v=20261127a`) — Abnahme offen
Anlass: iPhone-Screenshot des Nutzers — Kopfbereich „unscharf“, Leiste unten „passt grade so drauf“, Liste soll zu Auswertung.
Sicherung: Tag `vor-leisten`, `files\*_2026-11-27_vor-leisten.*`, Daten `files\sync_2026-11-27_vor-leisten.fpbackup` (2.544 Buchungen).
- `#mob-hdr`, `#bot-nav`, `#nn-sub`: deckend `--surf` statt `--nav` (94 %) + `backdrop-filter` (Milchglas ließ Text/Leiste auf iOS weich wirken).
- Leiste unten: Seitenabstand 12 px (runde Display-Ecken), Symbole 18 statt 20 px, weniger Innenabstand, Seitenende 56 statt 64 px.
  Schrift bleibt 12 px (Untergrenze). Gilt für alte und neue Navigation.
- `NN_AREAS`: Liste (Reports) von Buchungen nach Auswertung (letzter Reiter).
- Prüfung in `navigation.js` (Liste unter Auswertung, kein Milchglas, deckend, Seitenabstand), Gegenprobe gegen `vor-leisten`: rot.
- Unschärfe nur auf dem iPhone sichtbar → Abnahme dort nötig (Desktop-Chrome zeigte sie nicht).

---

## 👀 Vermögen-Kopf neu (22.11.2026, `?v=20261122k`) — Abnahme offen
Anlass: Nutzer-Screenshot (breiter PC) — Ring/Legende in schmaler Spalte mit winziger Schrift, Diagramm sehr breit und halb leer,
„Auswahl“ unerklärt, Balkenliste zeigte ausgeblendete Anlagen wie mitgezählt. Sicherung: Tag `vor-vermoegen-kopf`.
- **Balkenliste „Anlagen im Überblick“ BLEIBT** (Nutzer-Entscheidung, zweimal: Okt. + 22.11.; Entfernung 877abc1 vor Veröffentlichung
  per cebe97e zurückgenommen). Ausgeblendete Anlagen dort blass + durchgestrichen (`vm-bar-off`) wie in der Historie.
- Kopf: eine Hauptzahl (28 px) = Summe der Auswahl + Zeile „+X € Gewinn (+Y %) auf Z € eingezahlt“; bei Auswahl
  „Auswahl · N Anlagen ausgeblendet / Enes + …“ mit „alle zeigen“ (= Taste „Alle“). Ring nur Aufteilung (Mitte „Aufteilung · N Arten“,
  beim Zeigen das Stück), Legende daneben in 14 px. Verlauf-Titel mit Veränderung im Zeitraum (enthält auch neu angelegte Konten).
- `.vm-wrap` Höchstbreite 1.200 px mittig; Layout-CSS aus JS (`_vm-layout-css`) nach style.css verschoben.
- Prüfung in `farben.js` (Kopf, Auswahl, Titel, Höchstbreite, Balkenliste blass), Gegenprobe gegen `vor-vermoegen-kopf`: rot.
- Noch offen aus dem Konzept: `vmDrawTrend` (alter Eigenbau ohne Aufrufer) aufräumen.

---

## 👀 Vermögen-Historie an die Seite angepasst (22.11.2026, `?v=20261122j`) — Abnahme offen
Anlass: Nutzer-Screenshot (PC) — Tabelle endete mitten in der Karte (`width:auto`, nur 7 Monate ab Mai 2026). Sicherung: Tag `vor-historie`.
- Tabelle volle Kartenbreite; am PC (≥ 768 px) Namensspalte nur so breit wie der längste Name, Monate teilen den Rest. iPhone unverändert (wischbar).
- Zeile „Änderung Vorjahr“ nur, wenn ein Monat einen Vorjahreswert hat (2026 = erstes Jahr). Farbpunkte rund.
- Prüfung in `farben.js` (Breite bei 2000 px, Vorjahr-Zeile, Punkt rund), Gegenprobe gegen `vor-historie`: rot.

---

## 👀 Farbregel: echtes Grün + Vermögen-Kacheln (22.11.2026, `?v=20261122i`) — Abnahme offen
Anlass: Nutzer verstand die Farben im Vermögen-Tab nicht (blau/grün/lila „von allem ein wenig“, Verläufe „flach“). Befund: 4 Regeln
übereinander — Betrag in Typfarbe (feste Hex), Gewinn in `--green` (war seit der Dateiaufteilung **Lila**, Ton 295, ohne dokumentierten
Grund), Mini-Verlauf rot/lila nach „letzter < erster Punkt“ (ACWI rot trotz +80 %), 28 px hoch, Schilder blau/lila ohne Bedeutung.
Sicherung vorher: Tag `vor-farben`.
- `--green`/`-dk`/`-lt`/`-mid` echtes Grün (hell + dunkel) → wirkt app-weit (Einnahmen Cashflow, Netto-Schilder, Rente „Kein Defizit“, Gewinne).
- Typfarben als Tokens `--vm-<typ>` + `vmTypeColor()` (ersetzt Hex-Tabelle `VM_TYPE_COLOR`, Ring/Legende/Balken/Suche).
- Kachel: Betrag neutral, graues Typ-Schild mit Farbpunkt, eine Zeile „Stand · Person · Sparplan“, Gewinn grün/Verlust rot,
  Verlauf blau 48 px. ✎/✕/„+ Wert eintragen“ bleiben bis Schritt 5.
- Prüfung `farben.js`, Gegenprobe gegen `vor-farben`: rot; neu 23/23 grün. Dunkelmodus nur über Tokens, nicht gerendert geprüft.

---

## 👀 Schritt 3a Umbau: neue Navigation hinter Schalter (22.11.2026, `?v=20261122h`) — Abnahme auf dem iPhone offen
Sicherung vorher: Tag `vor-navigation-schritt3`, `files\*_2026-11-22_vor-navigation.*`, Daten `files\sync_2026-11-22_vor-navigation.fpbackup` (2.530 Buchungen).
- Einstellungen → Ansicht → Navigation: „Neue Navigation testen“ (`localStorage fp_newnav`, nur dieses Gerät, kein Store-Feld; App lädt neu).
- Aus = **nichts** wird angefasst (keine neuen Elemente, `#nn-sub` ausgeblendet). An = `body.nn`, 5 Bereiche `NN_AREAS` (app.js):
  Start · Buchungen [Eingabe · Import · Fixkosten] · Auswertung [Kategorien (= Übersicht) · Objekte · Jahr (= Cashflow) · Liste (= Reports, seit 27.11.)] ·
  Vermögen · Planung [Gehalt · Rente · Steuern]. Zahnrad oben rechts (iPhone) bzw. unten in der Seitenleiste (PC), mit Sync-Punkt.
- Gleiche Seiten und Renderer wie bisher, nur anders gruppiert: `nav(id)` ruft `nnSync(id)`; Import-Knopf/-Verlauf und Freistellungsaufträge
  werden beim Start in die neuen Seiten `p-import`/`p-steuern` verschoben (gleiche ids). Budget und „Mehr“ in der neuen Navigation nicht erreichbar,
  Budget-Aufteilung im Einstellungsmenü ausgeblendet (Werte bleiben gespeichert).
- Prüfung `navigation.js` (2 Läufe, alt/neu), Gegenprobe gegen `vor-navigation-schritt3`: rot; neu: 22/22 grün.
- **Offen Teil 3b:** globaler Umschalter Alle | Enes | Ehli (Rechenfunktionen nach Person), Buchungsliste mit Filtern statt Reports,
  Objekte-Karten (Summe, Ø/Monat, Gesamt | Zeitraum), Budget-Code entfernen wenn neue Navigation Standard wird.

---

## ✅ Schritt 2 Umbau Teil B: Rente-Diagramme auf Chart.js (22.11.2026, `?v=20261122g`) — vom Nutzer auf dem iPhone abgenommen („passt so“)
- Verlauf: Anspar/Entnahme/Worst-Case, Rentenbeginn als Linie (gleiches Alter beider = „63 · beide“), Ausbildung als Band (überlappende zusammengefasst),
  Plugin `fpMarkers`. Antippen: Depot, Worst-Case, Entnahme/Monat. Stichtag: Balken mit runder Achse. Alte Maus-Ereignisse entfernt.
- Verlauf-Tabelle: Rentenbeginn + jedes 5. Jahr + letztes, „Alle anzeigen“, ganze Euro. „Depot bei Rente“: oben „Enes + Ehli, gesamt“, im Verlauf „· Name“.
- Aufräumen später: `rpRenderTabEntnahme`, `rpRenderTabDepot`, `rpDrawEntnahmeChart` sind nicht erreichbar (kein Reiter).

---

## ✅ Schritt 2 Umbau Teil A: Diagramme auf Chart.js (22.11.2026, `?v=20261122f`) — vom Nutzer auf dem iPhone abgenommen („passt so“)
- Chart.js 4.6.1 (MIT, npm-Prüfsumme sha512 geprüft) unter `vendor/`, SRI, im SW-Precache. Baustein `fpChartLib/fpChartBase/fpChart/fpTokRgba/fpEurAxis/fpEur0`.
- Cashflow: Achse Tsd. €, laufender Monat grau ohne Netto-Punkt, Antippen. Gehalt: Reallohn (Balken/Linie) ohne überlappende Jahre, Token `--chart-real` statt Hex;
  Jahrestabelle letzte 5 Jahre + „Alle anzeigen“, ganze Euro. Vermögensverlauf: Achse ab 0, Antippen mit größten Anlagen. Home: Betrag eigene Zeile (Linie überdeckte ihn).
- Offen Teil B: drei Rente-Diagramme + Rente-Tabelle (jedes 5. Jahr, „Depot bei Rente“ einmal). Dunkelmodus nur über Token-Lesen, nicht gerendert geprüft.

---

## ✅ Schritt 1 Umbau: Design-Grundlage (22.11.2026, `?v=20261122e`) — vom Nutzer auf dem iPhone abgenommen („passt so“)
Sicherung vorher: Tag `vor-design-schritt1`, `files\*_2026-11-22_vor-design.*`. Umbau per Skript (gleiche Regel überall):
- Systemschrift statt Inter/Google Fonts (index.html, CSP `style-src`/`font-src` ohne Google, sw.js nur noch eigene Dateien, Canvas/SVG-Schrift).
- Schriftgrößen auf 12 · 14 · 16 · 20 · 28 px (396 Stellen in CSS/Code), Stärken 300/500→400, 700→600, 800→700 (173), Ecken 5–30 px → Tokens (111).
- Emoji → Linien-Symbole über `ic()` (Fixkosten-Knöpfe, Rente-Reiter, Einstellungen, Eingabe, Warnungen); Text-Glyphen ↩ ↕ ↺ ✓ bleiben.
- Gemessen: 390 px und 820 px nichts über dem Rand; Prüfungen 20/20. Diagramm-Beschriftungen (Canvas-Größen) bleiben für Schritt 2.

---

## ✅ Schritt 0 Umbau: iPhone-Tabellen + Kategorien-Dialog (22.11.2026, `?v=20261122a`–`d`) — auf dem iPhone abgenommen
Gesamtplan (Umbau in 5 Bereiche, Design, Diagramme, Fixkosten, Vermögen) steht außerhalb des Repos im
Konzept `Finanzen App\konzept_umbau_2026-11-22.md` (Repo ist öffentlich).
- **Abgeschnitten bei 390 px (gemessen):** Cashflow-Kacheln (Netto über dem Rand), Cashflow-Tabelle (Karte
  `overflow:hidden`), Reallohn-Tabelle Gehalt (8 Spalten, nur 3 sichtbar, nicht wischbar). Rente- und ESPP-Tabelle
  waren wischbar, aber ohne Hinweis. → Neue Klasse `.tbl-scroll` (style.css): wischen, erste Spalte bleibt stehen,
  Schatten am rechten Rand (Token `--tbl-shade`, verschwindet am Ende). Cashflow-Kacheln unter 560 px: Netto eigene Zeile.
- **Nachtrag `b`:** Cashflow-Netto stand linksbündig unter rechtsbündiger Überschrift (am PC sichtbar verschoben) → rechtsbündig, Pfeil-Spalte schmal.
- **Nachtrag `c`:** Zeilenlinien fehlten unter der feststehenden ersten Spalte (iPhone-Screenshot Nutzer) → `.tbl-scroll table` mit `border-collapse:separate`.
- **Nachtrag `d`:** Beim Schieben verschwanden Ziffern unter der feststehenden Spalte (88.333,83 sah aus wie 8.333,83) → Trennkante + Schatten an der ersten Spalte.
- **Kategorien:** „+ Neu“ in den Einstellungen legte an, aber die Liste lud nicht neu (`saveKat` ohne `stRenderCats`).
  „+ Neu“ in der Eingabe (`openKatModal`) setzte `mc-edit-id` nicht zurück → nach einem Bearbeiten wurde die zuletzt
  bearbeitete Kategorie überschrieben (Gegenprobe: „Lebensmittel“ umbenannt). Jetzt ein Weg: `openKatModal` = `stNewKat`.
- **Prüfungen:** `layout.js` misst Cashflow/Gehalt/Vermögen/Rente bei 390 px (nichts außerhalb eines Wischbereichs),
  `rundgang.js` prüft den Kategorien-Dialog. Gegenprobe gegen `sitzung-2026-11-21`: beide rot, neuer Stand 20/20 grün.

---

## 👀 Weitere Einnahmen (08.11.2026, `?v=20261108a`, v12.1, STORE_VERSION 5) — Sichtkontrolle offen
Anlass: Nutzer fragte, wo Kindergeld/Steuererstattungen hingehören — es gab keinen Platz (nur Netto-Gehalt zählte).
- [x] Store `incomes` (Migration v4→v5 legt leere Liste an): `{id, name, amount, personId: gemeinsam|person_1|person_2,
      kind: monatlich|einmalig, validFrom, validUntil|null, note}`; API `FP.Store.Incomes` (add/update/changeFrom/end/delete,
      inMonth/inYear/sumInYear), Papierkorb-Typ `income`
- [x] `Calculator.householdNetIncome` = `householdSalary` + `otherIncome` → Home, Übersicht-Sparquote, Cashflow, Budget-Soll
      rechnen automatisch mit. Einnahmen von Person 2 zählen auch bei ausgeschaltetem Partner (Nutzer-Entwurf).
      Gehalts-Kennzahlen und Reallohn bleiben reines Gehalt.
- [x] Sync-Merge per id (`mergeById('incomes')`) + Löschvermerk über Papierkorb; altes Gerät lehnt v5-Backup ab
- [x] UI: Gehalt-Tab Karte „Weitere Einnahmen“ (alle Personen mit Schild, Jahressumme, + Einnahme), Dialog mit Art/Person/
      Ab/Bis/Notiz, „Betrag ab Monat“ (alter Eintrag endet im Vormonat), Löschen fragt; Excel-Blatt „Einnahmen“
- [x] Prüfungen: `einnahmen.test.js` (25, scheitert am alten Code), Sicherheit (Gift in Name/Notiz, 4 Ansichten),
      Rundgang (Excel-Blatt Zeilen/Summe)
- [ ] Nutzer: auf jedem Gerät build 1108a öffnen, dann Kindergeld/Erstattung eintragen und Optik abnehmen

---

## 👀 Kontoauszug-Import ING-CSV, Schritt 1 (10.11.2026, `?v=20261110a`/`b`, `20261115a`, v12.2, STORE_VERSION 6) — Abnahme offen
Anlass: Person 2 nutzt die App nicht; ihre Ausgaben kommen regelmäßig per CSV-Export ihres ING-Girokontos rein,
**mit Prüfliste, nie automatisch übernommen**. Ziel: getrennt sehen, wer was ausgibt.
- [x] Echte Datei geprüft (nur lokal, nie im Repo): Windows-1252, `;`, 13 Kopfzeilen, Spalten Buchung/Wertstellung/Auftraggeber/
      Buchungstext/Verwendungszweck/Referenz/Saldo/Währung/Betrag/Währung, neueste zuerst. Export reichte bis 01.01. zurück
      (die „180 Tage“ der Sekundärquelle stimmen nicht).
- [x] Store v6: `personId` an jeder Buchung (Migration: alle bisherigen → `person_1`; fehlt das Feld → `FP.txPerson` = person_1),
      Liste `importLog` (id = Fingerabdruck, key, status taken|skipped, categoryId, at). API `FP.Store.Imports.prepare/commit`,
      `FP.bankDecode`, `FP.parseIngCsv`.
- [x] **Doppel-Schutz strukturell:** Fingerabdruck = Konto + Buchungsdatum + Betrag + Saldo danach (+ Zählung); Buchungs-id
      = `tx_` + Fingerabdruck → gleicher Umsatz = gleiche id auf jedem Gerät, Sync führt per id zusammen. Geprüfte Zeilen (auch
      ausgelassene, auch gelöschte Buchungen im Papierkorb) erscheinen nie wieder. Kontostand-Kette meldet fehlende Zeilen.
- [x] Prüfliste (Eingabe → „Kontoauszug importieren“): Gruppen je Empfänger, eine Kategorie je Gruppe, „einzeln“ aufklappbar,
      ohne Kategorie gelb, „＋ Neue Kategorie …“ inline. Erstattungen desselben Händlers verrechnet. Nicht übernommen:
      Wertpapierkauf, Dividende, Gehalt, Bareinzahlung, Kindergeld, Umbuchung zwischen den Partnern (Vorname), sonstige
      Geldeingänge. Vorschläge: zuerst wie letztes Mal (gelernt), sonst Stichwort (Drogerie = Lebensmittel, Nutzerangabe).
      Person im Bearbeiten-Dialog, Schild an Buchungen von Person 2 (Eingabe-Liste, Übersicht-Detail); Bankname bleibt beim Bearbeiten.
- [x] Prüfungen: `import.test.js` (35, erfundene Bankzeilen, scheitert am alten Code), Sicherheit (Gift in Kopf/Empfänger/Zweck,
      6 Ansichten — fand echten Fehler: Kontoname war nicht maskiert), Einnahmen-Test auf v5+.
- Bewusst NICHT gebaut: Abgleich mit Fixkosten — die Fixkosten laufen alle über das Konto von Person 1, Doppelungen sind daher
  nicht zu erwarten. Bei Bedarf nachrüsten.
- [x] Nachtrag `?v=20261110b` (Nutzerwunsch „pausieren und morgen weitermachen“ + „zurück, falls etwas schiefgeht“):
      **Offen lassen** — angehakt ohne Kategorie wird nicht gespeichert und kommt beim nächsten Hochladen derselben Datei wieder
      (vorher: Pflicht, alles in einem Zug; abgewählt hätte „ausgelassen für immer“ bedeutet). Jede Übernahme = Lauf (`importId`
      an Buchung, `batch` im Log). **Rückgängig** je Lauf (Verlauf unter dem Import-Knopf, fragt vorher): Buchungen in den
      Papierkorb, Lauf in `importUndone` (Merge per id = Vereinigung, nie wiederbelebt), Zeilen wieder offen; neue Übernahme
      bekommt id-Suffix `_k`; `Trash.restore` holt keine Import-Buchung zurück, deren Bankzeile schon wieder gebucht ist.
      Prüfungen: import 47 (scheitert am alten Code), Sicherheit +2 Ansichten (Verlauf, Rückgängig fragt).
- [x] Nutzer hat am 10.–15.11. importiert: 45 Buchungen (Vodafone → neue Hauptkategorie „Mobilfunk“).
- [x] `?v=20261115a`: Import-Buchungen stehen auch unter „Letzte Einträge“ (mit Schild, Bankname als Unterzeile) — Nutzer fand sie
      nur über die Suche („Letzte Einträge“ zeigte bewusst nur Handbuchungen, Übersicht startet im aktuellen Monat).
      Prüfung: Sicherheit „Letzte Eintraege zeigen Import mit Schild“ (scheitert am alten Code). `import.test.js` nimmt echte
      Import-Buchungen vorher heraus (sonst zählten seit dem echten Import 45 fremde mit).
- [ ] Nutzer: Abnahme Import + „Letzte Einträge“.
- [ ] Schritt 2: Umschalter Alle | Person 1 | Person 2 in Übersicht und Reports, Person im Excel-Export.
- Automatischer CSV-Versand per Mail: **bei der ING nicht belegt** (Recherche 08.11.2026, Export nur manuell im Web-Banking).
  Echte Automatisierung = Backlog **I** (PSD2/Enable Banking + Azure Function), nutzt dann dieselbe Prüfliste.
---

## ✅ Fixkosten-Liste sortieren (01.11.2026, `?v=20261101a`–`c`) — vom Nutzer abgenommen („passt so, sieht gut aus“)
Anlass: Nach ↕ (Rechtsschutz ab 03.2026 20,60 €) stand die neue Fassung ganz unten in der Liste, die alte
„bis 02.2026“ an alter Stelle → sah aus wie „Änderung nicht übernommen“. Daten waren korrekt.
- [x] Fassungen einer Serie (Name + Objekt) stehen immer zusammen, ältere oben — `Recurring.sortForList` (store.js)
- [x] Auswahl Reihenfolge / Name A–Z / Kosten ↓ (Betrag der im Bezugsmonat geltenden Fassung), je Gerät in
      `localStorage('fp_fk_sort')`, nicht im Sync; gilt auch für „Beendet in JJJJ“
- [x] Prüfungen in `vorlagen.test.js` (Gegenprobe: scheitert am alten Code)
- [x] `?v=20261101b`: build-Anzeige war beim ersten Deploy auf „1025k“ stehen geblieben → neue Prüfung in
      `robust.test.js`: ?v=, CACHE_NAME und „build“ müssen übereinstimmen
- [x] `?v=20261101c` (Nutzer-Wunsch): Auswahlmenü ersetzt durch klickbare Kopfzeile **Name | Betrag** je Gruppe wie
      in der Übersicht (`av-tbl-h`); zweiter Klick dreht die Richtung, kein dritter Klick (Nutzer-Entscheid). Ohne Wahl:
      Betrag, teuerste zuerst. Gespeichert als `fp_fk_sort` = `name|amount:asc|desc`
- [x] Nutzer hat live abgenommen (01.11.2026)

---

## 👀 Sichtkontrolle offen — Einstellungen Schritt 1 (18.10.2026, `?v=20261018h`)
- [x] Menü mit Statuszeilen (5 Gruppen, 12 Bereiche) + Unterseiten; iPhone: Menü → Bereich mit „‹ Einstellungen";
      PC (≥900 px): links Menü, rechts Bereich. Karten unverändert (data-st), `stOpen(k)`, `stGo(k)` für Sprünge
      (SAS-Banner → Sync, Ladefehler-Dialog → Auto-Sicherungen). Erweitert-Schalter entfällt.
- [x] Rundgang prüft jeden Bereich (genau die passende Karte sichtbar).
- [x] Feedback (`?v=20261018i`): PC-Menü blieb nicht im Bild (936 px Menü vs. 748 px Sichtfeld) → kompakter, max. Bildschirmhöhe mit eigenem Scroll, Auswahl beginnt oben.
- [x] Nutzer: Schritt 1 passt (18.10.2026).
- [x] **Schritt 2** (`?v=20261018j`): Kategorien kompakt — Unterkategorien zugeklappt (▸/▾), Buchungszahl je Zeile,
      Aktionen hinter „⋯" (Dialog: Bearbeiten · Aus-/Einblenden · Löschen) statt 3 Dauer-Knöpfen, Namen über esc().
      Migration v3→v4 (Nutzer-OK): leere eingebaute Unterkategorien neben gleichnamiger eigener → Papierkorb +
      deletedSystemCats; betraf fk_haftpflicht, fk_hausrat (0 Buchungen, 0 Vorlagen). `_tests/lib/kategorien.test.js`.
- [x] Nutzer: Schritt 2 „sieht gut aus"; Aufklapp-Pfeil vergrößert (`?v=20261018k`). **Einstellungen-Umbau abgeschlossen.**

## (Plan) Einstellungen neu ordnen (18.10.2026, freigegeben: Gliederung „passt")
Befund: Einstellungen = eine Seite, ~5.100 px am PC, 12 Karten; Kategorien ~⅓ davon mit 3 Dauer-Knöpfen je Zeile
(44 Zeilen); Sync/Backup/Papierkorb ganz unten. „Mehr" selbst ist ok.
Vorschlag (Nutzer entscheidet): Menü mit Statuszeilen + Unterseiten (iPhone: Zurück-Pfeil; PC: links Menü,
rechts Bereich). Gruppen: Daten & Sicherheit (Sync, Backup & Import, Auto-Sicherungen, Papierkorb) · Haushalt
(Personen & Steuer, Budget) · Ordnung (Kategorien, Objekte, Währungen) · Rechengrundlagen (Inflation, Kursabruf) ·
Technik (Log, Version). Schritt 2 getrennt: Kategorien kompakt (Unterkategorien zugeklappt, Aktionen per Antippen).
Nur Neuordnung, keine Änderung am Speichern. Nebenbefund: Haftpflicht + Hausrat je doppelt unter Versicherungen.

## ✅ Vermögen-Tab (18.10.2026, `?v=20261018d`–`g`) — vom Nutzer abgenommen („sieht gut aus")
- [x] Neue Karte „Historie · Stand je Monat": Anlagen × Monate wie die frühere Excel, ‹ Jahr ›, Summe, Δ Vormonat,
      Δ Vorjahr (nur Anlagen mit Wert in beiden Monaten), grau = fortgeschrieben, Zelle antippen = Wert für den Monat
      (vergangener Monat → Betragsfeld statt Kursabruf). Daten: `Calculator.getAssetHistory(year)`; Summe aktueller
      Monat = Gesamtvermögen (geprüft, `_tests/lib/vermoegen.test.js`).
- [x] Verlaufs-Chart: eine Gesamtlinie + Einstand statt 11 gestapelter Flächen; ESPP im laufenden Monat mitgezählt;
      Canvas-Regel eingehalten; matchMedia-Neuzeichnen bei Hell/Dunkel.
- [x] **Fehler behoben:** Monatsstände wurden als Text sortiert → ab 01.2027 hätte der Dezember-Wert als „aktuell"
      gegolten (Gesamtvermögen, Rente). Jetzt `sortSnapshots` (chronologisch) beim Laden, addSnapshot, Merge.
- [x] Nutzer-Feedback 1 umgesetzt (`?v=20261018e`): Tabelle am PC kompakt (width:auto); Auswahl oben
      „Alle · Enes · Ehli · Gemeinsam" + Name antippen = Anlage ausblenden — **Ring, Verlauf und Historie folgen**
      (Karten/Überblick bleiben vollständig), Auswahl je Gerät in localStorage `fp_vm_sel`; Budget-Symbol € statt $.
- [x] **Fehler behoben:** „Gewinn" unter dem Ring war Gesamt − Einstand → Konten ohne Einstand zählten voll als
      Gewinn (+496 T€ statt +303 T€). Jetzt nur Anlagen mit Einstand (`getAssetSummary().gain`), klar beschriftet.
      Einstand-Linie im Verlauf entfernt (gleicher Denkfehler: Einstand von 7 Anlagen gegen Wert aller).
- [x] Feedback 2 (`?v=20261018f`): Anlagennamen nie abgeschnitten (PC volle Länge, iPhone Umbruch), Änderungszeilen
      links je Zeile beschriftet („Änderung Vormonat €/%"), Trennlinie an der festen Spalte.
- [x] Feedback 3 (`?v=20261018g`): Namen in „Anlagen im Überblick" nicht mehr abgeschnitten (PC 280 px, iPhone
      Umbruch); Reihenfolge jetzt Auswahl · Ring/Verlauf · Anlagen im Überblick · Historie · Anlagen-Karten.
- [x] Nutzer: „sieht gut aus" (18.10.2026). Altwerte aus Excel: Nutzer will keinen Import.

## ⏭️ Nächste Sitzung — Reparatur nach Voll-Audit vom 18.10.2026

Ergebnis: `Finanzen App/audit_ergebnis_2026-10-18.md` (OneDrive) — 32 Punkte in 5 Paketen, Summen-Abgleich
aller Ansichten auf den Cent **ok**. Reihenfolge (Nutzer-Freigabe pro Paket nötig):
1. ~~**Paket 1 — ein Schreibweg für den Store**~~ ✅ 18.10.2026 `?v=20261018a`: `replaceState` + Siegel, Nur-Lesen
   bei Ladefehler, Hauptstand verdrängt Auto-Sicherungen bei vollem Speicher, keine Verschachtelung, 1e (Import behält
   ETag + markDirty). tests.html 24/24 (7 neu, scheitern alle am alten Code); E2E mit echten Daten + Sync-Attrappe:
   Import überlebt Neustart und wird mit If-Match hochgeladen bzw. Konfliktdialog. Offen daraus: Punkt 5 (Pull belegt
   Backup-Plätze), Punkt 6 (16 direkte Store-Zugriffe aus app.js). **iPhone hatte < 5 Auto-Sicherungen = Speicher am Limit.**
2. ~~**Paket 3 — Vorlagen-Regel**~~ ✅ 18.10.2026 `?v=20261018b`: `recurringOwnerIndex` als einzige Regel,
   Abgleich bei jeder Vorlagenänderung, `Recurring.split`, ✏️ = Korrektur (Nutzer-Entscheid), Invarianten,
   Typ „variabel" im Formular, Papierkorb bindet Buchungen wieder an, bearbeitete/gelöschte Fixkosten-Buchung
   → `skipMonths`. Migration v2→v3: BU-Typ → variable, 4 tote Einzelmonats-Vorlagen in den Papierkorb samt
   ihrer 4 Doppelbuchungen (2022 −173,81 €, 2023 −284,78 €; Nutzer: neuere Beträge gelten). Belege: tests.html
   29/29, Echtdaten-Test 27/27 (beide Blob-Stände), alle Tabs ohne Fehler, Fixkosten-Liste 10/2026 = gebucht
   (1.707,06 €). Sicherung: Tag `vor-paket3`, `files/sync_2026-10-18_vor-paket3.fpbackup`.
   **Offen aus Paket 3 (MITTEL):** archivierte Objekte buchen weiter; „Ins Folgejahr kopieren" holt beendete
   Vorlagen zurück; XLSX-Import-Dialog verspricht „ersetzen", addiert; Vorlage löschen ohne Rückfrage.
3. ~~**Paket 2 — Sync-Garantie**~~ ✅ 18.10.2026 `?v=20261018c`: Hochgeladen wird nur der lokale Stand (Konflikt
   „Lokal"/„Zusammenführen" über normalen push, Merge erst lokal übernehmen); lokaler Stand wird nur bei `fp_dirty`=0
   ersetzt (Prüfung in pull() synchron mit `importData`); `fp_dirty` als Zähler; `If-None-Match: *` ohne ETag;
   Wiederholen 30 s/2 min/5 min + flush bei Poll/online/Vordergrund; Startsperre nach connect gelöst; Auto-Sync aus
   löscht Zähler nicht; esppRender speichert nur bei Kursänderung; Merge vollständig + Papierkorb als Löschvermerk.
   Belege: 9 Szenarien mit Azure-Attrappe + echten Daten bestanden, Gegenprobe am alten Code zeigt jeden Fehler;
   tests.html 30/30; alle Tabs fehlerfrei. Hinweis: „↓ Laden" fragt jetzt bei offenen lokalen Änderungen nach.
4. **Paket 4 — Sicherheitshärtung** (HOCH): Details nur in der Audit-Datei auf OneDrive (Repo ist öffentlich).
   **Schritt 1 ✅ 25.10.2026 `?v=20261025a`:** Maskierung an allen Anzeigestellen mit Nutzertext (`esc()` jetzt auch
   für `'` und 0), Farben nur `#hex`/`var(--token)` — geprüft im Store bei load/replaceState/_save (`safeColor`),
   Kursabruf ohne JSONP über fremde Proxys (nur noch fetch; iOS-PWA darf jetzt auch). Neue Prüfung
   `_tests/lib/sicherheit.js`: ~900 Gift-Einträge in echten Daten, 75 Ansichten — am alten Code 18 Felder + 3 fremde
   Scripte, jetzt 0.
   **Schritt 2 ✅ 25.10.2026 `?v=20261025b`:** CSP als Meta-Tag (`connect-src` nur Blob-Konto, Alpha Vantage, jsdelivr,
   frankfurter.dev, open.er-api; neue Fremdadresse = dort eintragen), SW cacht nur noch eigene Dateien + Google Fonts
   (Allowlist), SheetJS 0.20.3 selbst gehostet in `vendor/` mit SRI (Quelle cdn.sheetjs.com, 25.10.2026), Frankfurter
   auf neue Adresse `api.frankfurter.dev/v1` (alte leitet um), SAS-Feld `autocomplete=off` + nach Verbinden geleert.
   Prüfung belegt: CSP sperrt fremden Server, XLSX lädt als 0.20.3; Echtnetz-Test über lokalen Webserver ohne Verstoß.
   Alpha-Vantage-Key bleibt im Sync/Backup (Nutzer-Entscheid 25.10.2026: kostenloser Key, ein Mal für alle Geräte).
   **Damit Paket 4 abgeschlossen.**
   Danach 25.10.2026: Excel-Export `?v=20261025c` Sparplaene aus den Anlagen, `?v=20261025d` Text-Spalte (rawName),
   Vorlagen mit Objekt + Person, ESPP-Zeile im Vermoegen (Summe = App), neue Blaetter Gehalt + ESPP (`esppZyklen`
   = eine Berechnung fuer Tabelle und Export). Rundgang zaehlt jedes Blatt gegen die Daten (Gegenprobe rot).
5. **Paket 5 — Einzelfehler** (MITTEL), vier Schritte. Nutzer-Entscheide 25.10.2026: Ø/Monat = durch alle Monate des
   Zeitraums mit Buchung (wie Kacheln/Detail); Objekt archivieren fragt „Vorlagen beenden?“; Budget auf Oberkategorie
   zählt Unterkategorien; Excel-Import alter Ausgaben wird ENTFERNT.
   **Schritt 1 ✅ `?v=20261025e` Robustheit:** Suche/Reports mit Buchung ohne Kategorie („Ohne Kategorie“, „Alle“ =
   kein Filter), Papierkorb für Anlagen + Freistellungsaufträge (auch als Sync-Löschvermerk), Wiederherstellen ohne
   Doppel, Rückfrage bei Vorlage/FSA löschen, `calcRente.warnings` + Hinweis im Rente-Tab, `zugangsfaktorOverride
   != null` (fehlend = 0 € Rente!), eine Geburtsdatum-Regel `Calculator.birthInfo`, SW 3 s Zeitlimit, Schrift
   blockiert nicht. Prüfungen: `robust.test.js` (Node), Waise/Rückfragen in `sicherheit.js`, Merge-Szenario mit
   gelöschter Anlage — alter Code jeweils rot.
   **Schritt 2 ✅ `?v=20261025f` Zahlen-Konsistenz:** Reports-Ø teilt durch alle Monate des Zeitraums mit Buchung
   (`rp2CountMonths(range)`, = Detail/Kacheln); `Calculator.householdNetIncome` = P1 + P2 bei aktivem Partner für
   Home/Budget/Sparquote/Cashflow (Cashflow zählte P2 auch ohne Partner); Budget auf Oberkategorie zählt Kinder,
   Gesamt ohne Doppel; Reports-Liste Ausgabe „−“, Erstattung „+“ grün. Prüfung `lib/konsistenz.js` (alter Code 6/7 rot).
   Beobachten: 1 Prüflauf von 6 hing (331 s, ROT), danach 4× grün — tritt es wieder auf, Seite mit „keine Ausgabe“ suchen.
   **Schritt 3 ✅ `?v=20261025g` Fixkosten + Import:** Objekt archivieren fragt (`Objects.openRecurring`;
   „Archivieren + beenden“ setzt `validUntil` = laufender Monat, spätere Vorlagen → Papierkorb, ein `_save`; dritte Wahl
   „weiterlaufen lassen“; Abbrechen = nichts). „Ins Folgejahr“ kopiert nur Vorlagen mit Ende 12.Y und behält `personId`
   (vorher still person_1). Excel-Import alter Ausgaben entfernt. `confirmDialog` setzt Abbrechen-Handler zurück.
   **Schritt 4a ✅ `?v=20261025h` Diagramme:** `cfDrawChart` nach Canvas-Regel, Cashflow/Vermögen/Home in
   `_redrawActiveCharts`, ein `matchMedia`-Listener für Hell/Dunkel → alle Charts, Home-Sparkline aus `--blue`.
   Prüfung: konsistenz.js (alter Code: 900 px Diagramm in 420 px Bereich), robust.test.js.
   **Schritt 4b ✅ `?v=20261025i` Rente-Tab iPhone/iPad hochkant** (Nutzer-Freigabe: Ergebnisse oben): unter 960 px eine
   Spalte — Personen-Umschalter → Ergebnisse → Einstellungen (`.rp-sidebar{display:contents}` + `order`), Tabellen
   `rp-dt` wischbar, Dreier-Kacheln `auto-fit`. PC unverändert (Bildvergleich). Gemessen: iPhone 254 → 0, iPad 99 → 0
   Elemente über dem Rand. Dauerprüfung `lib/layout.js` (iframes 390/820 px).
   Azure-Versionen: so lassen (Nutzer-Entscheid), Erinnerung in `jaehrliche_pruefung.md`.
   **Nachbesserung `?v=20261025j`** (Nutzer-Befund iPhone): ‹ blendete auch den Personen-Umschalter aus (ältere Regel
   `.rp-collapsed .rp-sidebar{display:none}` gewann) → behoben; unter 960 px springt ‹ beim Aufklappen zu den
   Einstellungen, beim Zuklappen nach oben. Nutzer: Einstellungen unten ist auf dem iPhone besser. layout.js prüft den Knopf.
   **Damit Paket 5 abgeschlossen.** Beobachtung (nicht im Auftrag): ‹-Knopf liegt auf dem iPhone über der Kachel
   „Depot reicht“ — gab es vorher auch.
Alle KRITISCH-Pakete erledigt (1018a–c). **Seit 18.10. dauerhafte Prüfung** `_tests\pruefen.ps1` (12 Prüfungen mit
echten Daten, ~30 s, `pre-push`-Hook bricht bei ROT ab; Gegenprobe gegen Stand `sitzung-2026-10-18`: 10 von 12 rot).
Offen als Idee: Gesundheitscheck in der App (Doppelbuchungen, Liste ≠ gebucht, Waisen) mit Hinweis. Pakete 1–5 erledigt (Stand 25.10.2026);
Reste aus Paket 3 in Paket 5 erledigt. **Noch offen aus Paket 1 (NIEDRIG):** Punkt 5 (Pull belegt Auto-Sicherungsplätze),
Punkt 6 (16 direkte Store-Zugriffe aus app.js, Trennungsregel).
**Fixkosten ⏹ Beenden ✅ `?v=20261025k`** (Nutzer-Wunsch + Freigabe 25.10.2026): letzter Monat mit Zahlung, spätere Buchungen
weg (auch rückwirkend), Vorlage bleibt in der Historie; Bereich „Beendet in JJJJ“ zugeklappt unten mit ↺. Prüfungen in
robust.test.js + konsistenz.js (alter Code rot). Kleinkram: ‹-Knopf überdeckt auf dem iPhone die Kachel „Depot reicht“.

## (erledigt 18.10.) App-Check — Entscheidung: B voller Audit

Anlass: am 17.10.2026 mehrere Fehler gefunden, fast alle **Widersprüche zwischen Ansichten**
(Übersicht rechnete Einkommen mit, Gruppen ergaben aufgeklappt nicht ihre Summe, Detail ignorierte
den Zeitraum, Lücken nach Umschalten, Betragssuche verglich „14.5" mit „14,50"). Nutzer wählt noch:
- **A — Zahlen-Abgleich mit echten Daten** (empfohlen, ca. 1 h, ohne Agenten): jede Summe, die an
  mehreren Stellen steht, nachrechnen — Home, Übersicht, Reports, Budget, Cashflow, Objekte, Fixkosten,
  Suche — plus die zwei XLSX-Import-Wege (`source:excel` store.js vs `source:import` app.js, offen seit Juni).
- **B — Voller Audit** nach `Finanzen App/audit_prompt_komplett.md` (OneDrive, 11 Blöcke, mehrere Agenten,
  deutlich teurer — braucht ausdrückliche Agenten-Freigabe).
- **C — erst A, dann B** in eigener Sitzung.
Ergebnis jeweils als Befundliste; nichts ändern ohne OK.

### Erledigt am 17.10.2026
- [x] Betragssuche (`amountMatches`): „14,50" / „14.50" / „14" in globaler Suche, Fixkosten, Buchungsliste
- [x] tests.html: 2 veraltete Tests korrigiert, 2 Papierkorb-Tests neu → 17/17
- [x] Papierkorb für Buchungen (30 T., Wiederherstellen ohne Doppelung)
- [x] Übersicht: 3 Kacheln (Ausgaben, Ø/Monat, Sparquote) statt Töpfe/Diagramm/6er-Leiste — auf den Cent wie Reports
- [x] Übersicht: Gruppen als Start + erster Reiter, jede Gruppe klappt auf (inkl. „· direkt"), Liste ohne eigenen Scrollbereich
- [x] Kategorie-Detail: folgt dem Zeitraum, eigener Container, Buchung antippen = bearbeiten, Tag sichtbar, Verlauf entfernt, Vorjahresvergleich
- [x] Sichtkontrolle Übersicht + Detail durch Nutzer — „sieht gut aus" (17.10.); Rückweg: Tags `vor-uebersicht-umbau`, `vor-detail-umbau`
- [x] iOS-Rotationsfix: Nutzer bestätigt am 18.10.2026 „alles gut" (Drehen ok, kein Pull-to-Refresh auf iPhone + iPad) → abgeschlossen

---

## ✅ Abgeschlossen 18.10.2026 — iOS-Rotationsfix (seit 16.08.2026, `?v=20260816d`, Commit `a0db27d`)

_Läuft ab `?v=20260816e` unter dieser Nummer weiter (0816e = nur Objekt-Sortierung, am Fix nichts geändert)._

**Symptom:** iPhone (Pro Max, installierte PWA). App im Hochformat geöffnet, dann ins Querformat gedreht →
Einträge der Seitenleiste reagieren nicht oder man trifft daneben. Quer geöffnet: alles korrekt.
Neuladen im Querformat behebt es. **iPad nie betroffen.**

**Ursache:** Nach einer Drehung erneuert iOS die Hit-Test-Regionen einer fest positionierten Ebene nicht —
gezeichnet wird das neue Layout, für Berührungen gilt die alte Geometrie. Die Ebene war `body { position: fixed }`,
seit Juni der Schutz gegen Apples Pull-to-Refresh.

**Was NICHT geholfen hat** (beides auf dem Gerät verifiziert, nicht nochmal probieren):
- `0816a` — `width/height:100%` vom body entfernt (Box war überbestimmt), `#app` von `100dvh` auf `100%`,
  Sidebar unter 768px ohne `display:none` (kein Struktur-Wechsel mehr beim Drehen). Sachlich richtig, **wirkungslos**.
- `0816b` / `0816c` — erzwungener Layout-Neuaufbau nach `orientationchange`, erst synchron, dann über zwei
  `requestAnimationFrame` mit tatsächlich gezeichnetem Zwischenbild. Per Diagnose-Abzeichen auf dem iPhone
  bestätigt: **Event kommt an, Neuaufbau läuft, Problem bleibt.** Ein Reflow reicht iOS nicht.

**Was jetzt drin ist (`0816d`):** `body` ist nicht mehr `position: fixed`, sondern `height: 100%`.
Pull-to-Refresh-Schutz ohne fixed: `overflow: hidden` auf html+body (kein Dokument-Scroll),
`overscroll-behavior: none` dort, `overscroll-behavior: contain` auf `.page`.
Verifiziert: Layout in vier Größen pixelgleich zum Stand `c76031c`; kein Dokument-/body-Scroll; Seiten scrollen intern.

**Offen — auf dem Gerät zu beobachten:** Kommt Apples Pull-to-Refresh / das Überscrollen zurück?
Besonders auf dem **iPad** gegenprüfen, dort war es ursprünglich das Ärgernis.

**Rückweg, falls es stört** (setzt nur den body-Teil zurück, behält die 0816a-Korrekturen, holt das
Diagnose-Abzeichen NICHT zurück):
```
cd C:\Users\enesc\finanzplaner-repo
git checkout f36a179 -- style.css
```
Danach `?v=` in index.html + `CACHE_NAME` in sw.js + `sb-ver` bumpen, committen, pushen.
Wiederherstellungspunkte: Tag `vor-rotationsfix` (Stand vor der Sitzung) und `rotationsfix-0816d`.
Dateikopien: `…\Finanzen App\files\*_2026-08-16.*` (vorher) und `*_2026-08-16_nach-rotationsfix.*` (nachher).

**Rückfall-Plan, falls das Drehen weiterhin kaputt ist:** automatisches Neuladen nach der Drehung —
nur auf iOS, nur wenn die 768px-Grenze überschritten wird (iPad also nie), Tab + Scrollposition über
`sessionStorage` wiederherstellen, kein Neuladen bei offener Eingabe (`amt` / `np-note`), Schleifenschutz
über eine Sperrzeit nach dem Start.

---

## ✅ Erledigt

- [x] **B1** — Chart Toggle (Monat / Quartal / Jahr) mit Drill-down
- [x] **B2** — iOS Kalender-Picker im Auswertungs-Tab (native input overlay)
- [x] **B3** — Sidebar-Farbe (hell auf PC/iPad, korrekte Darstellung)
- [x] **B4 Farben** — Apple HIG Farbsystem + CSS Custom Properties
- [x] **B4 Dark Mode** — `prefers-color-scheme: dark` vollständig umgesetzt
- [x] **Gestapeltes Diagramm** — Fixkosten / Freizeit / Sparen als Stacked Bars
- [x] **v2.0 Architektur** — `recurring` ersetzt `fixedCosts`, `appLog`, Partner aktiv, Geburtsjahrgang 1976
- [x] **v2.0 Tab-Umbenennung** — "Fixkosten" → "Vorlagen" (🔁) überall konsistent
- [x] **v2.0 Kategorie-Hierarchie** — Auto & Mobilität / Streaming & Abo als Gruppen im Eingabe-Tab
- [x] **Design v7.0** — Slate+Indigo, OKLCH-Tokens, Lucide-Icons, Sidebar-Toggle, kuratierte Kategorien-Palette, Schatten-Tokens
- [x] **v8.0 Schriftart** — Inter durchgehend (kein Consolas mehr), offene Null, tabular-nums global
- [x] **v9.0 Feature D** — Home-Dashboard auf Desktop, Eingabe bleibt Startseite auf iPhone

---

## 📋 Offen — Feature Backlog

### F — Theme-Variationen _(schnell, ~1–2h)_
- [ ] Settings-Bereich „Erscheinungsbild" mit Theme-Auswahl
- [ ] Theme „Slate+Indigo" (aktuell), „Warm Sand" (warme Erdtöne), „Mono" (neutral)
- [ ] Akzentfarbe-Picker: Indigo, Teal, Forest, Plum, Crimson (5 Swatches)
- [ ] Dichte-Modus: „Komfortabel" (default) / „Kompakt" (−25 % Padding/Gap)
- [ ] Persistenz in `store.settings.theme`, `.accent`, `.density`
- [ ] Wechsel ohne Reload, 200ms Transition, Dark Mode in jedem Theme korrekt

### B — Cashflow-Kalender / Kurzfrist-Forecast _(~3–4h)_
- [ ] Neuer Tab „Forecast" in Übersicht (neben bestehenden Modi)
- [ ] Kalender-Grid (Monatsansicht, Pfeil-Navigation): Tage mit fälligen Fixkosten als farbige Punkte
- [ ] Hover/Tap auf Tag → Liste der fälligen Posten
- [ ] Liquiditäts-Linie unter dem Kalender: Startwert = manuell eingebbarer Konto-Stand
- [ ] Tiefpunkt rot markieren, Warnung wenn < 0
- [ ] „Kann ich mir X leisten?"-Widget: Betrag + Datum → Ausgabe „Puffer fällt von X auf Y"
- [ ] Neue Store-Felder: `store.settings.liquidStartBalance`, `store.settings.liquidStartDate`
- [ ] Mobil: Kalender wird zur Listen-Ansicht ab < 600 px

### C — Ziel-Tracking / Goals _(~3–4h)_
- [ ] Neue Sidebar-Sektion „Ziele" (zwischen Vermögen und Rente)
- [ ] CRUD für Goals: Name, Zielbetrag, Zieldatum, Emoji-Icon, Farbe, verknüpfte Vermögenstöpfe
- [ ] Goal-Karte: Fortschrittsbalken, Zeitfortschritt, Pace-Anzeige (Im Plan / Hinterher + X €/Mo)
- [ ] Warnung wenn ein Vermögenstopf doppelt zugeordnet wird
- [ ] „Nächstes Ziel"-Widget auf dem Home-Dashboard einblenden (wenn Goals vorhanden)
- [ ] Store-Schema: `store.goals = [{ id, name, targetAmount, targetDate, startDate, icon, color, linkedAssetIds }]`

### A — Insights / Anomalie-Erkennung _(~2–3h)_
- [ ] **A2 (offline)** — Anomalie-Pillen auf Kategorie-Liste in Übersicht: amber Pille mit „+47 %" wenn aktueller Monat > 2σ über 12-Monats-Median (nur wenn ≥ 6 Monate Historie)
- [ ] **A1 (KI)** — Monatsbriefing-Karte auf Übersicht: Button „Briefing generieren", cached in `store.insights[YYYY-MM]`, Fehler-Toast wenn nicht verfügbar
- [ ] **A3 (KI)** — „Frag deine Daten" im Such-Overlay: anonymisierte Kategorien-Aggregate, keine Einzelbuchungen/PII
- [ ] Hinweis: A1 + A3 funktionieren nur innerhalb von Claude.ai (benötigen `window.claude.complete`)

### ESPP — Einzahlung + effektiver Gewinn _(~1–2h)_
- [ ] Beitragsprozentsatz als Einstellung pro Zyklus oder global speichern
- [ ] Einzahlung automatisch aus Gehaltsdaten berechnen: `esppGetEinzahlung(hj, jahr, pct)` bereits vorhanden
- [ ] Neue Spalte „Einzahlung" in der Zyklen-Tabelle
- [ ] Neue Spalte „Gewinn" = Netto-Erlös minus Einzahlung (effektiver Ertrag)

### ESPP — Vorabpauschale automatisch berechnen _(~1–2h)_
- [ ] Vorabpauschale für thesaurierende ETFs aus Vermögensdaten berechnen (ETF-Positionen × Basiszins × 0,7 × Teilfreistellung 30%)
- [ ] Basiszins als jährlich aktualisierbares Feld in den Einstellungen
- [ ] Berechneten Vorabpauschale-Betrag automatisch vom Sparerpauschbetrag abziehen → verbleibenden Betrag für ESPP-Berechnung nutzen
- [ ] Hinweis: Vorabpauschale fällt nur an wenn ETF-Rendite > 0 und Basisertrag > 0

### E — Visualisierungs-Upgrades _(je ~1–2h, einzeln einschiebbar)_
- [ ] **E1** — Sankey-Diagramm in Übersicht (Modus „Sankey"): Einkommen → Sparen/Ausgaben → Top-Kategorien, eigene SVG-Logik
- [ ] **E2** — Calendar-Heatmap in Übersicht (Modus „Heatmap"): 365 Quadrate, Intensität = Tagesausgaben, Hover-Detail
- [ ] **E3** — Net-Worth-Waterfall in Vermögen (Modus „Waterfall"): Start → +Einzahlungen → +Rendite → −Verluste → End, Zeitraum wählbar
- [ ] **E4** — Asset-Allocation-Drift in Vermögen (Modus „Allocation"): Soll vs. Ist, Diff-Bars, Umschicht-Empfehlung

### G — Reports & Export _(~2–3h)_
- [ ] Jahresbericht-PDF: Multi-page HTML mit `@media print`, Cover, Top-Kategorien, Sparquoten-Verlauf, Fun Facts
- [ ] Monats-PDF: Eine Seite, alle Buchungen als Tabelle, Summen, Top-Kategorien
- [ ] Steuer-Helfer-Sheet: Anlage R / AV / Vorsorgeaufwand, Werte aus Salary + Versicherungen vorausgefüllt
- [ ] Dark Mode wird im Print zu Light umgeschaltet

### ~~Auszahlplan — Entnahmeplanung Rente~~ ✅ ersetzt durch die Rente-Seite (31.12.2026)
Abgleich mit dem alten Konzept am 31.12.2026: Arbeitsende ≠ Rentenbeginn je Person, gemeinsames Vermögen auf einem Zeitstrahl,
Einnahmen/Ausgaben/Steuer/Krankenkasse je Jahr, Partner in der Lücke mitversichert, Tagesgeld-Puffer von zwei Jahresbedarfen,
weniger Ausgaben in der Krise, Erbe und „reicht in X von 100 Fällen“ sind in `ruhestand.js` umgesetzt.
**Rest:**
- [ ] **Anleihen und sinkender Aktienanteil gemeinsam ansehen** (Nutzerwunsch 31.12.2026): Der Rechner kennt nur Aktien und Tagesgeld.
  Vorher klären: (1) fester Anleihen-Anteil, mit dem Alter sinkender Aktienanteil oder beides, (2) welche Annahmen (Rendite, Schwankung,
  Zusammenhang mit Aktien; in `ruhestand.js` ist der vierte Zufallswert dafür frei), (3) ein Regler auf der bestehenden Seite, keine
  zweite Ansicht. Der Bericht hat Aufteilungen schon verglichen (Kapitel 7, privat in OneDrive) → damit abgleichen. Erst Muster zeigen, dann bauen.
- [ ] Eindruck und Rechenzeit der Rente-Seite auf dem iPhone
- [ ] Kaufpreis beim ETF von Person 2 eintragen (sonst zählt der ganze Wert als Gewinn, Steuer eher zu hoch)
- [ ] Danach alten Rente-Code entfernen (alte Ansicht, `rpRenderTabEntnahme/Depot`)
- [x] Gesetzliche Werte 2027 (01.01.2027)

### H — Smart-Input _(~3–4h, optional)_
- [ ] Natural-Language-Input: Button im Numpad, Textfeld „45€ rewe gestern", Betrag/Datum/Beschreibung-Parser (offline)
- [ ] Autovervollständigung auf Beschreibungsfeld: Datalist aus den letzten 50 Beschreibungen
- [ ] Smart-Kategorie-Vorschlag: Pille mit vorgeschlagener Kategorie beim Tippen, lernt aus Historie

### I — Bank-Integration _(mehrere Sessions, Detailplan unten)_
- [ ] Enable Banking (PSD2/OAuth) + Azure Functions: Kontostände/Wertpapiere automatisch abrufen
- [ ] **Hosting-Konsolidierung evaluieren** — Wenn für die Bank-Integration ohnehin Azure Functions aufgebaut werden: prüfen, ob das App-Hosting von **GitHub Pages → Azure Static Web Apps** ziehen sinnvoll ist (dann alles bei einem Anbieter, evtl. engere Integration mit Functions + Sync).
  - Kontext (06.06.2026): Heute bewusst NICHT umgestellt. Aktuell: Code auf GitHub Pages (`e-labs-x.github.io`), Daten-Sync auf Azure Blob — saubere, funktionierende Trennung. Eine Migration brächte **keinen funktionalen Mehrwert**, aber Risiko/Aufwand: URL-Wechsel (App auf allen Geräten neu installieren), Service-Worker-/Cache-Neuaufbau, CORS + Azure-Sync neu konfigurieren. GitHub Pages + Azure Functions können auch problemlos koexistieren → nur konsolidieren, wenn man einen klaren Grund hat.

#### Detailplan Bank-Integration _(am 05.10.2026 aus `CLAUDE.md` hierher verschoben — unverändert)_

**Ziel:** Kontostände + Wertpapierpositionen automatisch aus Banken abrufen.
**Anzeige:** Vermögens-Tab + Fixkosten-Tab (Kontostand-Kontext).
**Kosten:** 0 € (Enable Banking kostenlos persönlich, Azure Functions Free Tier).

**Banken:** ING, 1822direkt, BMW Bank, Finanzen.net Zero → Enable Banking (PSD2/OAuth)
**Fidelity ESPP:** CSV-Import aus NetBenefits (kein EU-API-Zugang möglich)

**Architektur:**
- Kontostände werden als Asset-Snapshots gespeichert (benutzt `Assets.addSnapshot()` erneut)
- Azure Function hält Enable Banking Client-Secret sicher (gleicher Azure Account wie Sync)
- Tokens in `localStorage('fp_bank_tokens')` — getrennt vom Store-JSON

**Voraussetzungen (vor Session 1 anlegen):**
- Enable Banking Developer-Account: enablebanking.com (kostenlos, ~5 Min)
- Azure Account: bereits vorhanden (`finanzplanersync`)

- [ ] **Session 1 — Azure Function + OAuth** (~2 h): Function mit Enable-Banking-OAuth-Flow +
      Saldo-Endpunkt, erster Test mit ING
- [ ] **Session 2 — Store-Integration** (~2 h): `store.js` neues Feld `bankConnections`;
      `BankSync.pull()` holt Salden → schreibt `Assets.addSnapshot()`
- [ ] **Session 3 — Vermögens-Tab UI** (~2 h): Bereich „Verknüpfte Konten" + Sync-Knopf +
      letzter Sync-Zeitstempel; OAuth-Connect-Flow (Bank-Login in neuem Tab)
- [ ] **Session 4 — Fidelity CSV + Fixkosten** (~1 h): CSV-Import-Dialog für Fidelity
      NetBenefits (Drag & Drop); ING-Kontostand als Kontext-Indikator im Fixkosten-Tab

### Rente — Audit-Nacharbeiten _(Stand 06.06.2026)_
_Voller Bericht: `…\Finanzen App\audit_rente_2026-06-06.md`. R1–R6 + Grundfreibetrag-Doppelabzug bereits erledigt & deployed (`?v=20260606v`)._
- [x] **R7** — ✅ ERLEDIGT 07.06. (`?v=20260607a`): Günstigerprüfung §32d Soli-Schwelle auf 25 % korrigiert. Persönlicher ESt-Grenzsatz (ohne Soli) wird gegen reine KapESt 25 % verglichen; gewinnt die Abgeltung, gilt voller Satz inkl. Soli (26,375 %). Tarif-Option nicht mehr fälschlich fast immer „günstiger".
- [x] **R8** — ✅ ERLEDIGT 06.06. (`?v=20260606w`, Commit 4af8946): KV-Lücke entfällt, da Rente ab Eintrittsalter bezogen wird → ab da KVdR-pflichtiger Rentner (DRV zahlt halbe KV, Depot-Entnahmen beitragsfrei). `kvLueckeJahre=0`; Berechnungsblock bleibt deaktiviert für evtl. späteren Rentenbeginn (Option B). Verifiziert: kvLueckeStatus=kein, Rente/Lücke unverändert.
- [x] **R9** — ✅ ERLEDIGT 06.06. (`?v=20260606y`): Projektion durchgängig in heutiger Kaufkraft (reale Renditen, reale konstante Entnahme) → behob zu optimistische Depot-Haltbarkeit (Nutzer: 37→26 J.). Umschalter „heutiges/zukünftiges Geld" im Renten-Tab (zentrale rpToNominal-Transform; eine Wahrheit, zwei Anzeigen).
- [x] **R10** — ✅ ERLEDIGT 07.06. (`?v=20260607c`): EINE monatliche Engine `_simDepot` als einzige Wahrheit für Haltbarkeit + Verlaufs-Chart + Worst-Case (vorher Chart jährlich, Haltbarkeit monatlich). Verlauf startet jetzt korrekt mit vollem Depot bei Rentenbeginn (vorher Depot nach 1 Jahr). Redundante luecke-Vorab-Schleife entfernt. Verifiziert headless (alt vs. neu): Haltbarkeit unverändert (keine Regression), Chart endet konsistent mit Haltbarkeit. Reine Taktungsdifferenz war in der Praxis klein (<0,4 J. bei 10–30 J.); strukturelle Garantie verhindert künftiges Auseinanderlaufen.
- [x] **R11** — ✅ ERLEDIGT 07.06. (`?v=20260607a`): Geburtsmonat fließt in die Restlaufzeit ein (`currentAgeExact`), nicht mehr nur das Jahr → bis ±1 Jahr genauer bei EP-Akkumulation & Depot-Projektion. `currentAge` bleibt ganzzahlig für Anzeige-Labels (kein Ripple). Verifiziert: yearsToRetire 12,58 statt 13.
- [x] **R12** — ✅ ERLEDIGT 07.06. (`?v=20260607c`): bAV-Einmalauszahlung mit Fünftelregelung §34 EStG (`5 × ESt(Betrag/5)` via rpCalcIncomeTax) statt pauschal 42 %. Annahme: zusammengeballte Auszahlung als isolierte Einkunft (zvE-Basis 0) — berücksichtigt Grundfreibetrag + Progressionszonen, bei großen Summen deutlich realistischer.
- [x] **R13** — ✅ ERLEDIGT 07.06. (`?v=20260607a`): SV-Sätze zentralisiert in `SV_SAETZE` + `pvSatzNachKindern()` (Modul-Konstanten, Entscheidung: gesetzliche Fixwerte gehören in den Code, nicht in den Store). KV-Basissatz (war 3×), PV-Staffel (war 2× dupliziert), bAV-Freibetrag, Werbungskostenpauschale jetzt an EINER Stelle. Jahres-Update nur noch dort.
- [x] **R14** — ✅ ERLEDIGT 07.06. (`?v=20260607c`): totes `person.isActive`-Feld aus beiden Personen-Defaults entfernt (nirgends gelesen). Partner wird allein über `settings.partnerEnabled` aktiviert → keine Verwirrung mehr.
- [x] **R15** — ✅ ERLEDIGT 07.06. (`?v=20260607c`): Halbeinkünfteverfahren (halber Satz) nur noch ab Alter 62 (§20 Abs.1 Nr.6 EStG); bei früherer Auszahlung voller Ertrag besteuert. Die 12-Jahre-Vertragsdauer bleibt mangels Vertragsbeginn-Daten ungeprüft (im Code vermerkt).

### Sicherheit / Sync _(aus Audit 05.06.2026, offen-optional)_
- [x] **Backup-Verhalten prüfen & absichern** — ✅ ERLEDIGT 07.06. (`?v=20260607b`):
  - (a) ✅ Cloud-Schutz vorhanden: Azure **Soft Delete für Blobs + Container** aktiv, **30 Tage** (Portal verifiziert 07.06., umfasst auch ÜBERSCHRIEBENE Blobs → guter Stand bleibt 30 T. wiederherstellbar, falls korrupter Stand `sync.fpbackup` überschreibt).
  - (b) ✅ Auto-Sicherungs-Historie wird jetzt ins Download-`.fpbackup` mit-exportiert (`download()` hängt `autoBackups` an; `import()` → `mergeAutoBackups()` stellt sie wieder her, dedupe nach timestamp, quota-sicher, abwärtskompatibel). Bewusst NUR im Download, nicht in `create()` (sonst Verschachtelung bei Auto-Backup/Azure-Push). Verifiziert headless (Export→Löschen→Import-Roundtrip).
  - (c) ✅ war bereits erledigt (M8): tägliches Backup läuft pro Kalendertag beim Start (`AzureSync.maybeDailyBackup()` in app.js init), unabhängig vom Sync.
  - Ziel erreicht: aktueller Stand cloud-gesichert (Azure+Soft Delete), Historie über `.fpbackup` wiederherstellbar.
- [x] Azure: HTTPS-only ✅ aktiviert (07.06., „Sichere Übertragung erforderlich" im Portal).
- [x] Azure: Soft Delete für Blobs + Container ✅ aktiviert (30 Tage, 07.06.) — deckt auch Überschreibungen ab. Versioning nicht zusätzlich nötig (Soft Delete genügt für den Use-Case).
- [x] `sw.js`: SHELL-Marker ✅ wartungsfrei gemacht (07.06., `?v=20260607d`) — `?v` aus SHELL entfernt; Network-First für JS/CSS sorgt für Frische, muss nicht mehr pro Deploy gepflegt werden.
- [x] Rente-Ausgabenbasis `getAusgabenAvg` ✅ entschieden (07.06.): archivierte Objekte ausgeschlossen — konsistent mit allen anderen Übersichten (M4).

### SAS-Härtung — eigene Session _(Sicherheit, aus Inventar-App-Vergleich 15.06.2026)_
_Kontext: Die Inventar-App nutzt dieselbe Azure-SAS-Technik und hat diese drei Punkte am 15.06.2026 bereits umgesetzt — der Finanzplaner noch nicht. Das Juni-Audit hat nur die Umgebung gehärtet (Container privat, CORS, HTTPS, Soft Delete), nicht die SAS selbst. Wegen sensibler Finanzdaten in EIGENER, fokussierter Session umsetzen + headless verifizieren._
- [x] **Engere SAS (Least Privilege)** ✅ umgesetzt (16.06.2026) — neuer Konto-SAS-Token erzeugt: nur Dienst **Blob**, Ressourcentypen **Container+Objekt**, Berechtigungen **`racwl`** (Lesen/Schreiben/Liste/Hinzufügen/Erstellen — KEIN Löschen `d`), **Nur HTTPS**, Ablauf 12 Monate. Auf allen Geräten neu eingefügt. **Wichtig fürs nächste Mal:** Die App-`connect()` baut die Blob-URL aus dem Teil VOR `?` → braucht eine **Konto-SAS** (Format `…blob.core.windows.net/?sv=…`), KEINE Container-SAS (`…/sync?sv=…` würde zu `/sync/sync/...` doppeln). Hinweis: alte SAS bleibt bis Ablauf parallel gültig — echtes Widerrufen nur via Stored Access Policy oder Key-Rotation.
- [x] **Ablauf-Erinnerung** ✅ umgesetzt (16.06.2026) — `_sasExpiry()`/`_sasDaysLeft()` lesen `se=` aus dem Token; globales Warnbanner `#sas-bar` (gelb ab ≤14 T., rot wenn abgelaufen) via `updateSasReminder()` + „Zugang gültig bis"-Zeile in den Einstellungen. Headless verifiziert (warn + danger). Vorbild: Inventar-App.
- [x] **Dirty-Flag `fp_dirty` sessionStorage → localStorage** ✅ umgesetzt (16.06.2026) — überlebt App-Neustart, schützt offline gemachte Änderungen vor stillem Überschreiben beim Auto-Pull (`DIRTY_KEY` in `AzureSync`).
- [x] `CLAUDE.md` (Abschnitt „Cloud-Sync") final nachgezogen (16.06.2026). **SAS-Härtung damit komplett (alle 3 Punkte).**

### Wartung / Sonstiges _(aus CLAUDE.md-Backlog)_
- [ ] **Kategorien / Fixkosten** — UX-Überarbeitung des Eingabe-Flows (vereinfachen)
- [x] **Google Fonts lokal hosten** — entfällt, seit 22.11.2026 Systemschrift ohne Google
- [x] **Altes Daten-Repo gelöscht** (01.01.2027) — alter GitHub-Sync; Sicherung mit ganzem Verlauf privat in OneDrive

---

## Vor jeder neuen Version prüfen

- [ ] `?v=`, `CACHE_NAME` und Build in `<div class="sb-ver">` bumpen; bei Meilensteinen auch `<title>` und `FP_VERSION`
- [ ] Light + Dark Mode visuell testen
- [ ] Mobile-Breakpoints testen (< 480, < 768, < 1100 px)
- [ ] Sidebar collapse/expand testen
- [ ] localStorage-Migration: neue Felder mit Default-Werten absichern
- [ ] Console: 0 Errors, 0 Warnings

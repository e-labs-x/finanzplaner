# Prüfungen — Finanzplaner

Ein Befehl prüft die App mit **echten Daten**, bevor etwas live geht:

```
pwsh -File _tests\pruefen.ps1
```

Ergebnis nach ca. 30 s: `ALLES GRUEN` oder `ROT` mit der fehlgeschlagenen Prüfung.
**Läuft automatisch vor jedem `git push`**, sobald App- oder Testdateien im Push stecken
(Hook einrichten: `pwsh -File _tests\hook-installieren.ps1`, einmal pro Rechner). Ist die Prüfung rot,
wird der Push abgebrochen.

## Woher die Daten kommen — und wohin sie NICHT kommen

- Frisch aus Azure (`az`, Kontoschlüssel), sonst die neueste `files\sync_*.fpbackup` aus OneDrive
  (Ordner per `FP_BACKUP_DIR` änderbar), oder ausdrücklich: `-Daten pfad.fpbackup`.
- Die Kopie liegt nur in `%TEMP%\fp_pruefung_*` und wird am Ende gelöscht.
- **Dieses Repo ist öffentlich: hier dürfen nie Daten, Schlüssel oder Tokens landen.**
  Die Sync-Tests benutzen eine Azure-Attrappe und ein Schein-Token.

## Was geprüft wird

| Prüfung | Datei | Was sie belegt |
|---|---|---|
| Selbsttests | `../tests.html` | Store-Funktionen auf einem isolierten Standard-Datensatz |
| Vorlagen-Regel | `lib/vorlagen.test.js` (Node) | Kein Hin und Her beim Start, keine Doppelbuchung, Fixkosten-Liste = gebucht, ↕ / ✏️ / Löschen / Papierkorb / Verschieben mit echten Daten, Migration wiederholbar |
| Buchungsliste | `lib/liste.js` | Neue Navigation, 390 px: Summe/Anzahl je Zeitraum, Person, Kategorie, Objekt gegen Rohdaten; Suche; Antippen → bearbeiten; Excel; Person in der Auswertung, Farbe der Sparquote |
| Fristen | `lib/fristen.test.js` (Node) + `lib/fristen.js` | „Kündbar bis“: alte Daten unverändert, Datenversion bleibt 6, eintragen/ändern/entfernen, Frist übersteht ↕ (auch in alter App), Löschen einer Fassung und Umbenennen, Zusammenführen = jüngere Änderung gewinnt; „Nächste Fristen“ richtig sortiert, ohne beendete Verträge; Bedienung über das Formular |
| Robustheit | `lib/robust.test.js` (Node) | Papierkorb für Anlagen/Freistellungsaufträge, Wiederherstellen ohne Doppel, Rentenrechnung meldet fehlende Eingaben statt 0, Service Worker nimmt bei hängendem Netz nach 3 s den Cache |
| Rente | `lib/rente.test.js` (Node) | Steuertarif 2026 an den Zonengrenzen, Ertragsanteil, Vertragsbeträge in heutiger Kaufkraft, abgewählte Anlagen zählen nicht (Vermögen gleich), Alter der Kinder wächst mit, Ruhestandsplan: Prüfung der Werte, jüngere Änderung je Feld gewinnt, Reihenfolge egal, Datenversion bleibt 6 |
| Rundgang | `lib/rundgang.js` | Alle 13 Tabs öffnen sich mit echten Daten ohne Fehler; Kategorien-Dialog: „+ Neu“ legt neu an (überschreibt nichts) und erscheint sofort in der Liste |
| Sicherheit | `lib/sicherheit.js` | Gift-Einträge (Namen, Notizen, Farben, Suchbegriff …) in allen Ansichten führen keinen Code aus; „Kurse aktualisieren“ lädt kein Script von fremden Servern; CSP sperrt Abruf an fremden Server; Excel-Bibliothek lädt als 0.20.3 mit Prüfsumme |
| Konsistenz | `lib/konsistenz.js` | Ø/Monat Reports = Kategorie-Detail, Einnahmen Home = Budget = Cashflow (mit Partner), Budget auf Oberkategorie = Gruppensumme, Vorzeichen der Reports-Liste |
| Kurse | `lib/kurse.js` | „Kurse aktualisieren“ im Vermögen lädt zuerst die Währungen, Dollarkurs mit 4 Stellen, ESPP und Gesamtwert folgen sofort, fehlende Währung kommt aus der nächsten Quelle, ohne Netz bleibt der alte Kurs und die Aktienkurse laufen trotzdem (Attrappe) |
| Farbregel | `lib/farben.js` | `--green` ist wirklich grün; Vermögen-Kacheln: Betrag neutral, Gewinn grün / Verlust rot, Mini-Verlauf immer blau, keine festen Hex-Farben, Typfarben über `vmTypeColor()`; Historie-Tabelle füllt die Kartenbreite, keine leere Vorjahr-Zeile, runde Punkte; Kopf: Hauptzahl = Summe der Auswahl, „Auswahl · N ausgeblendet“ + „alle zeigen“, Veränderung im Verlauf-Titel, Höchstbreite 1.200 px, Balkenliste vollständig mit Ausgeblendeten blass |
| Navigation | `lib/navigation.js` (2 Läufe) | Schalter aus: alte Navigation unverändert (12 Tabs, Leiste unten, Titel, Import/Freistellung am alten Platz, Budget-Aufteilung im Menü). Schalter an: jeder der 5 Bereiche und jeder Reiter öffnet die richtige Seite mit Inhalt, nur ein Bereich markiert, Reiter gemerkt, Zahnrad = Einstellungen, alle 13 Ansichten erreichbar (Budget/Mehr entfallen), Sync-Punkt am Zahnrad |
| Layout | `lib/layout.js` + `lib/layout-app.js` | Rente-Tab bei 390 px (iPhone) und 820 px (iPad hochkant): nichts ragt sichtbar über den Rand; Cashflow, Gehalt, Vermögen, Rente bei 390 px: breite Tabellen und Kacheln liegen in einem Wischbereich, nichts abgeschnitten |
| Sync (9 Szenarien) | `lib/sync-harness.js` + `lib/sync-szenarien.js` | Zusammenführen, Server-Daten, Neu verbinden, Buchung während Download/Upload, Wiederholen, If-None-Match, Vermögen-Tab, Auto-Sync aus |

## Regel für neue Korrekturen

Jede Korrektur bekommt eine Prüfung, die **am alten Code scheitert** (Gegenprobe), und kommt hier dazu.
Gegenprobe gegen einen alten Stand:

```
git worktree add --detach %TEMP%\fp_alt <tag-oder-commit>
xcopy /E /I _tests %TEMP%\fp_alt\_tests
pwsh -File %TEMP%\fp_alt\_tests\pruefen.ps1      # muss ROT sein
git worktree remove --force %TEMP%\fp_alt
```

`.ps1`-Dateien hier sind ASCII-rein (Windows PowerShell 5.1 liest UTF-8 ohne BOM als ANSI).

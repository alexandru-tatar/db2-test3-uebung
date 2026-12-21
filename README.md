# DB2 Test 3 – XML-Lernumgebung

Lokale Web-App zum Lernen und Üben für Test 3 (XML, DTD, XPath, XQuery, XQuery Update, SQLX, XMLType).

## Starten

```bash
./lernen.sh          # öffnet http://localhost:8765 im Browser
```

Voraussetzungen: `brew install basex` (XPath/XQuery), `xmllint` (bei macOS dabei), Python 3.

## Was drin ist

| Bereich | Inhalt |
|---|---|
| **Lernen** | 7 Kapitel nach den Vorlesungsfolien, jedes Beispiel per „Ausprobieren“ in der Spielwiese |
| **Spickzettel** | alles auf einer Seite (druckbar) |
| **Aufgaben** | 77 Aufgaben: alle aus den 6 Probetests + Übungen. Prüfen gegen getestete Musterlösungen, gestufte Hinweise, Erklärung |
| **Probetests** | die 6 alten Tests unter Zeit, ohne Ausführen, Auswertung nach Abgabe |
| **Quiz** | 41 Wissensfragen (wohlgeformt/gültig, DTD vs. Schema, Achsen, …) |
| **Spielwiese** | freies Ausprobieren; XPath mit Live-Markierung im Datenbaum |

Fortschritt liegt im Browser (localStorage). Deine Lösungen werden zusätzlich in `uebungen/` gespeichert und lassen sich auch in VS Code bearbeiten und mit `./pruefe.sh uebungen/<datei>` ausführen.

## SQLX / Oracle (optional)

```bash
./oracle.sh start    # Docker-Container gvenzl/oracle-free (~1,5 GB beim 1. Mal) + Übungstabellen
./oracle.sh stop
```

Ohne Oracle zeigen SQLX-Aufgaben die Musterlösung zum Selbstvergleich.

## Struktur

- `daten/` – XML-Dokumente (Probetest-Anhänge, ergänzt; Zoo/Länder/Städte aus der Vorlesung; Mondial)
- `app/server.py` – lokaler Server (nur 127.0.0.1, Token-geschützt, da BaseX Shell-Befehle ausführen kann)
- `app/tools/build_aufgaben.py` – Aufgabenquelle; erzeugt `app/static/content/aufgaben.json` und testet alle Musterlösungen
- `app/static/` – Frontend (HKA-Design nach hka-awp/portal/kit)

## Hinweis

Die Vorlesungsfolien und Original-Probetests (PDF) sind aus urheberrechtlichen Gründen nicht im Repo. Die Aufgaben sind in der App enthalten; die Folien gibt es im ILIAS-Kurs.

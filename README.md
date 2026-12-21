<div align="center">

# Datenbanken II · Test 3

**Interaktive Lernumgebung für XML, DTD, XPath, XQuery, XQuery Update und SQLX**

Theorie lesen · Aufgaben lösen und automatisch prüfen lassen · alte Probetests unter Zeit schreiben

<br>

![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![BaseX](https://img.shields.io/badge/BaseX-XQuery_3.1-d72305?style=for-the-badge)
![libxml2](https://img.shields.io/badge/xmllint-DTD-555555?style=for-the-badge)
![Oracle](https://img.shields.io/badge/Oracle_Free-optional-F80000?style=for-the-badge&logo=oracle&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

![Aufgaben](https://img.shields.io/badge/Aufgaben-77-990b24?style=flat-square)
![Probetests](https://img.shields.io/badge/Probetests-6-990b24?style=flat-square)
![Quiz](https://img.shields.io/badge/Quizfragen-41-990b24?style=flat-square)
![Kapitel](https://img.shields.io/badge/Kapitel-7-990b24?style=flat-square)
![Build](https://img.shields.io/badge/npm-nicht_nötig-1e4696?style=flat-square)

[**Schnellstart**](#-schnellstart) · [**Funktionen**](#-funktionen) · [**Technologien**](#-technologien) · [**Lernplan**](#-lernplan) · [**Hilfe**](#-hilfe-bei-problemen)

<br>

<img src="docs/screenshots/aufgabe.png" alt="Aufgabe mit Live-Markierung im XML-Baum und automatischer Prüfung" width="900">

</div>

---

## 🚀 Schnellstart

> [!TIP]
> Wähle dein Betriebssystem. Die Einrichtung dauert etwa 5 Minuten, danach reicht ein Befehl.

<details open>
<summary><b>🍎 macOS</b></summary>

<br>

**1. Voraussetzungen** (einmalig, mit [Homebrew](https://brew.sh))

```bash
brew install basex
```

`python3` und `xmllint` sind auf macOS schon dabei.

**2. Holen und starten**

```bash
git clone https://github.com/alexandru-tatar/db2-test3-uebung.git
cd db2-test3-uebung
./lernen.sh
```

Der Browser öffnet sich automatisch auf **http://localhost:8765**. Beenden mit <kbd>Ctrl</kbd>+<kbd>C</kbd>.

</details>

<details>
<summary><b>🪟 Windows</b></summary>

<br>

**1. Voraussetzungen** in der **PowerShell** installieren (einmalig)

```powershell
winget install Python.Python.3.12
winget install EclipseAdoptium.Temurin.21.JRE
winget install Git.Git
```

Danach die PowerShell **schließen und neu öffnen**, damit die Programme gefunden werden.

**2. BaseX installieren**

1. Auf [basex.org/download](https://basex.org/download/) den **Windows Installer** laden.
2. Installieren, Standardpfad `C:\Program Files\BaseX` beibehalten.

<details>
<summary>Ich habe die ZIP-Version genommen bzw. einen anderen Ordner</summary>

Dann der Lernumgebung sagen, wo BaseX liegt (der Ordner, in dem `BaseX.jar` liegt):

```powershell
setx BASEX_HOME "C:\Pfad\zu\BaseX"
```

PowerShell danach neu öffnen.
</details>

**3. Holen und starten**

```powershell
git clone https://github.com/alexandru-tatar/db2-test3-uebung.git
cd db2-test3-uebung
.\lernen.bat
```

Oder im Explorer einfach **Doppelklick auf `lernen.bat`**. Der Browser öffnet sich auf **http://localhost:8765**.

> [!NOTE]
> Unter Windows gibt es kein `xmllint`. Die DTD-Prüfung läuft dann automatisch über BaseX. Die Fehlermeldungen sehen etwas anders aus, das Ergebnis ist dasselbe.

</details>

<details>
<summary><b>🐧 Linux</b></summary>

<br>

```bash
sudo apt install python3 libxml2-utils default-jre   # Debian/Ubuntu
```

BaseX als ZIP von [basex.org/download](https://basex.org/download/) laden, entpacken und `basex/bin` in den `PATH` aufnehmen. Dann:

```bash
git clone https://github.com/alexandru-tatar/db2-test3-uebung.git
cd db2-test3-uebung
./lernen.sh
```

</details>

<details>
<summary><b>🗄️ Optional: Oracle für SQLX und XMLType</b></summary>

<br>

12 Aufgaben (SQLX, XMLType) brauchen eine Oracle-Datenbank. Ohne Oracle vergleichst du deine Lösung selbst mit der Musterlösung. Mit Oracle werden sie echt ausgeführt und geprüft.

Voraussetzung: [Docker Desktop](https://www.docker.com/products/docker-desktop/). Beim ersten Start werden ca. **1,5 GB** geladen.

| | macOS / Linux | Windows (PowerShell) |
|---|---|---|
| Starten + Tabellen anlegen | `./oracle.sh start` | `.\oracle.ps1 start` |
| Tabellen zurücksetzen | `./oracle.sh reset` | `.\oracle.ps1 reset` |
| Anhalten | `./oracle.sh stop` | `.\oracle.ps1 stop` |

Danach die Lernumgebung neu starten. Oben rechts wird **ORACLE** grün.

Falls PowerShell das Skript blockiert: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

</details>

---

## ✨ Funktionen

<table>
<tr>
<td width="50%" valign="top">

### 📖 Lernen
7 Kapitel nach den Vorlesungsfolien: XML-Grundlagen, DTD, XPath, XQuery, XQuery Update, SQLX, XMLType. Mit **Stolperfallen**, Tipps und „So kommt es im Test". Jedes Beispiel lässt sich per Klick ausprobieren.

</td>
<td width="50%" valign="top">

### ✅ Aufgaben mit automatischer Prüfung
**77 Aufgaben**, darunter alle aus den 6 Probetests. Die Prüfung zeigt genau, was nicht stimmt (`Zu viel: M-Bau, R-Bau`), gibt **gestufte Hinweise** und erklärt die Musterlösung.

</td>
</tr>
<tr>
<td valign="top">

### ⏱️ Probetests
Die alten Tests (WS13, SS14, SS16) mit **Timer** und ohne Ausführen, wie im echten Test. Die Auswertung kommt erst nach der Abgabe.

</td>
<td valign="top">

### 🔦 Live-XPath
Schon beim Tippen werden die Treffer im XML-Baum **gelb markiert**. So siehst du sofort, was dein Ausdruck auswählt.

</td>
</tr>
<tr>
<td valign="top">

### 🧠 Quiz
41 Wissensfragen: wohlgeformt vs. gültig, DTD vs. XML Schema, Achsen, `#IMPLIED` vs. `#REQUIRED` …

</td>
<td valign="top">

### 🧪 Spielwiese
XPath, XQuery, Updates, DTDs und SQL frei ausprobieren, mit allen Übungsdateien. Updates laufen immer auf einer Kopie.

</td>
</tr>
</table>

Außerdem: **Spickzettel** zum Ausdrucken · deutsche Erklärungen zu BaseX-Fehlercodes · Fortschritt wird im Browser gespeichert · Lösungen landen zusätzlich als Dateien in `uebungen/`

### Screenshots

<details open>
<summary><b>Startseite</b></summary>
<br>
<img src="docs/screenshots/start.png" alt="Startseite mit Fortschritt" width="900">
</details>

<details>
<summary><b>Theorie mit Ausprobieren</b></summary>
<br>
<img src="docs/screenshots/lernen.png" alt="Theoriekapitel XPath" width="900">
</details>

<details>
<summary><b>Spielwiese mit Live-Markierung</b></summary>
<br>
<img src="docs/screenshots/spielwiese.png" alt="Spielwiese" width="900">
</details>

<details>
<summary><b>Probetest unter Zeit</b></summary>
<br>
<img src="docs/screenshots/probetest.png" alt="Probetest mit Timer" width="900">
</details>

<details>
<summary><b>Quiz</b></summary>
<br>
<img src="docs/screenshots/quiz.png" alt="Quiz" width="900">
</details>

<details>
<summary><b>Handy</b></summary>
<br>
<img src="docs/screenshots/mobil.png" alt="Mobile Ansicht" width="300">
</details>

---

## 🛠 Technologien

| Bereich | Technologie | Wofür |
|---|---|---|
| **Abfragen** | [BaseX](https://basex.org) | führt XPath 3.1, XQuery 3.1 und XQuery Update aus |
| **DTD** | [xmllint](https://gitlab.gnome.org/GNOME/libxml2) (libxml2) | prüft DTDs gegen gültige und ungültige Beispieldokumente; ohne xmllint übernimmt BaseX |
| **SQLX** | [Oracle Database Free](https://hub.docker.com/r/gvenzl/oracle-free) in Docker · [python-oracledb](https://python-oracledb.readthedocs.io) | `XMLElement`, `XMLAgg`, `XMLType`, `XMLTable` … (optional) |
| **Server** | Python 3, nur Standardbibliothek (`http.server`) | verbindet Browser und Werkzeuge, vergleicht Ergebnisse mit den Musterlösungen |
| **Frontend** | Vanilla JavaScript (ES-Module), HTML, CSS | kein Framework, kein npm, kein Build-Schritt |
| **Live-XPath** | Browser-API `document.evaluate` | markiert Treffer im XML-Baum, schon beim Tippen |
| **Design** | HKA-Designsystem, [IBM Plex](https://github.com/IBM/plex) | Farben und Komponenten nach dem HKA-Kit, Schrift lokal eingebunden |
| **Speicher** | `localStorage` + Dateien in `uebungen/` | Fortschritt bleibt erhalten, Lösungen auch in VS Code bearbeitbar |

### So hängt alles zusammen

```mermaid
flowchart LR
    B["🖥️ Browser<br/>Vanilla JS"] -- "fetch + Token" --> S["🐍 Python-Server<br/>127.0.0.1:8765"]
    S --> X["BaseX<br/>XPath · XQuery · Update"]
    S --> L["xmllint<br/>DTD-Validierung"]
    S -. optional .-> O[("Oracle Free<br/>Docker")]
    S --> U["📁 uebungen/<br/>deine Lösungen"]
    X --> D["📁 daten/<br/>XML-Dokumente"]
```

<details>
<summary><b>Wie funktioniert die Prüfung?</b></summary>

<br>

| Aufgabentyp | Prüfung |
|---|---|
| **XPath** | Deine Ergebnisliste wird mit der Musterlösung verglichen, Element für Element. Stimmen nur die Werte (z. B. `<titel>` statt `text()`), gibt es einen Hinweis auf die Ausgabeform. |
| **XQuery** | Das erzeugte XML wird normalisiert (Leerzeichen, Einrückung) und verglichen. Bei Abweichungen wird die Stelle angezeigt. |
| **XQuery Update** | Das Update läuft auf einer Kopie der Daten. Danach prüft eine Kontrollabfrage, ob das Dokument richtig verändert wurde. |
| **DTD** | Deine DTD muss alle gültigen Beispiele **akzeptieren** und alle Gegenbeispiele **ablehnen**. |
| **SQLX** | Wird mit Oracle ausgeführt und mit der Musterlösung verglichen. Ohne Oracle: Selbstvergleich. |

Alle 77 Musterlösungen werden mit `python3 app/tools/build_aufgaben.py` gegen die echten Werkzeuge getestet.

</details>

<details>
<summary><b>Sicherheit</b></summary>

<br>

BaseX kann über `proc:system` Programme starten. Deshalb ist der Server abgesichert:

- lauscht nur auf `127.0.0.1`, ist also von außen nicht erreichbar
- jede Anfrage braucht ein zufälliges Token, das bei jedem Start neu erzeugt wird
- der `Host`-Header wird geprüft (Schutz gegen DNS-Rebinding)
- Updates laufen nur auf temporären Kopien, die Dateien in `daten/` bleiben unverändert

</details>

---

## 🎯 Lernplan

```mermaid
flowchart LR
    A["📖 Lernen<br/>Kapitel lesen,<br/>Beispiele ändern"] --> B["✅ Üben<br/>erst ohne Hilfe,<br/>dann Hinweise"]
    B --> C["🔁 Wiederholen<br/>falsche Aufgaben<br/>Tage später"]
    C --> D["⏱️ Simulieren<br/>Probetest unter Zeit,<br/>ohne Ausführen"]
```

1. **Lernen:** Kapitel lesen und die Beispiele mit „Ausprobieren" verändern.
2. **Üben:** Aufgabe erst **ohne Hilfe** lösen, dann *Prüfen*. Bei Fehlern zuerst die Hinweise öffnen, erst danach die Lösung ansehen.
3. **Wiederholen:** Falsch gelöste Aufgaben ein paar Tage später noch einmal ohne Hilfe lösen. Die Aufgabenliste lässt sich danach filtern.
4. **Simulieren:** 1–2 Tage vor dem Test einen Probetest unter Zeit schreiben, am besten zuerst auf Papier.

---

## 📂 Projektstruktur

<details>
<summary>Ordner anzeigen</summary>

```
db2-test3-uebung/
├── lernen.sh / lernen.bat     Start (macOS/Linux bzw. Windows)
├── oracle.sh / oracle.ps1     optionale Oracle-Datenbank
├── pruefe.sh                  eine Lösung aus uebungen/ im Terminal ausführen
├── daten/                     XML-Dokumente: Probetest-Anhänge, Zoo, Länder, Städte, Mondial
├── uebungen/                  deine Lösungen als Dateien (.xpath, .xq, .dtd, .sql)
├── app/
│   ├── server.py              lokaler Server, Ausführung und Prüfung
│   ├── tools/
│   │   ├── build_aufgaben.py  alle Aufgaben + Musterlösungen, testet sie und erzeugt aufgaben.json
│   │   └── oracle_init.py     Tabellen und Daten für SQLX
│   └── static/                Frontend (HTML, CSS, JS, Schriften)
└── docs/screenshots/
```

</details>

<details>
<summary><b>Eigene Aufgabe hinzufügen</b></summary>

<br>

Aufgaben stehen in `app/tools/build_aufgaben.py`. Neue Aufgabe eintragen und das Skript ausführen:

```bash
python3 app/tools/build_aufgaben.py
```

Das Skript führt jede Musterlösung aus und meldet Fehler. Danach ist die Aufgabe im Browser sichtbar (Seite neu laden).

</details>

<details>
<summary><b>Ohne Browser arbeiten (VS Code + Terminal)</b></summary>

<br>

Jede Aufgabe hat eine Datei in `uebungen/`. Du kannst sie in VS Code bearbeiten und im Terminal ausführen (macOS/Linux):

```bash
./pruefe.sh uebungen/ss14a-1-a.xpath
```

Was du im Browser schreibst, landet ebenfalls in diesen Dateien.

</details>

---

## 🆘 Hilfe bei Problemen

<details>
<summary><b>„BaseX fehlt“ bzw. „BaseX oder Java nicht gefunden“</b></summary>

<br>

- **macOS:** `brew install basex`
- **Windows:** Java (`winget install EclipseAdoptium.Temurin.21.JRE`) **und** BaseX installieren. Falls BaseX nicht unter `C:\Program Files\BaseX` liegt: `setx BASEX_HOME "C:\Pfad\zu\BaseX"`, danach die PowerShell neu öffnen.
- Prüfen: `java -version` muss Version 17 oder neuer zeigen.

</details>

<details>
<summary><b>Port 8765 ist belegt</b></summary>

<br>

Wahrscheinlich läuft die Lernumgebung schon. Sonst einen anderen Port wählen:

```bash
PORT=8800 ./lernen.sh            # macOS/Linux
```
```powershell
$env:PORT=8800; .\lernen.bat     # Windows
```

</details>

<details>
<summary><b>„python“ wird unter Windows nicht gefunden</b></summary>

<br>

`winget install Python.Python.3.12` ausführen und die PowerShell neu öffnen. Falls sich stattdessen der Microsoft Store öffnet: *Einstellungen → Apps → Erweiterte App-Einstellungen → App-Ausführungsaliase* und die Einträge für `python.exe` ausschalten.

</details>

<details>
<summary><b>Seite zeigt „Fehler“ oder lädt nicht</b></summary>

<br>

Das Terminal mit dem Server muss offen bleiben. Neu starten mit `./lernen.sh` bzw. `lernen.bat` und die Seite neu laden. Wichtig: immer über die Adresse öffnen, die der Server ausgibt (`http://localhost:8765`), weil das Token bei jedem Start neu ist.

</details>

<details>
<summary><b>Fortschritt zurücksetzen</b></summary>

<br>

Der Fortschritt liegt im `localStorage` des Browsers. In den Entwicklertools (<kbd>F12</kbd>) unter *Application → Local Storage → localhost:8765* den Eintrag `db2-test3-v1` löschen.

</details>

Problem nicht dabei? [Issue erstellen](https://github.com/alexandru-tatar/db2-test3-uebung/issues/new).

---

<div align="center">
<sub>
Lernmaterial von Studierenden für Studierende · Hochschule Karlsruhe · Datenbanken und Informationssysteme II<br>
Die Vorlesungsfolien und Original-Probetests (PDF) sind aus urheberrechtlichen Gründen nicht enthalten. Sie liegen im Kurs der Vorlesung.<br>
Mondial-Daten: <a href="https://www.dbis.informatik.uni-goettingen.de/Mondial/">Mondial-Datenbank</a> (Wolfgang May, Uni Göttingen) · Schrift: IBM Plex (SIL Open Font License)
</sub>
</div>

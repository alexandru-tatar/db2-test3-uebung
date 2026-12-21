#!/usr/bin/env python3
"""DB2 Test 3 Lernumgebung - lokaler Server.

Fuehrt XPath/XQuery (BaseX), DTD-Validierung (xmllint) und optional SQLX
(Oracle in Docker, python-oracledb) aus und vergleicht Loesungen mit der
Musterloesung.

Sicherheit: BaseX kann ueber proc:system Programme starten. Der Server lauscht
deshalb nur auf 127.0.0.1, prueft den Host-Header (gegen DNS-Rebinding) und
verlangt fuer jede API-Anfrage ein zufaelliges Token, das nur in die eigene
Seite eingebettet wird (gegen Anfragen fremder Webseiten).
"""

import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

APP = Path(__file__).resolve().parent
ROOT = APP.parent
STATIC = APP / "static"
DATEN = ROOT / "daten"
UEBUNGEN = ROOT / "uebungen"
AUFGABEN_DATEI = STATIC / "content" / "aufgaben.json"

PORT = int(os.environ.get("PORT", "8765"))
TOKEN = secrets.token_hex(16)
TIMEOUT = 20
WINDOWS = os.name == "nt"


def basex_jar():
    """BaseX.jar suchen (Windows: basex.bat nicht mit Code-Argumenten aufrufen, cmd.exe zerlegt < > | \")."""
    kandidaten = []
    if os.environ.get("BASEX_HOME"):
        kandidaten.append(Path(os.environ["BASEX_HOME"]))
    bat = shutil.which("basex")
    if bat:
        kandidaten.append(Path(bat).resolve().parent.parent)
    for basis in (os.environ.get("ProgramFiles"), os.environ.get("ProgramFiles(x86)"), os.environ.get("LOCALAPPDATA")):
        if basis:
            kandidaten.append(Path(basis) / "BaseX")
    for k in kandidaten:
        for d in (k, k / "libexec"):
            if (d / "BaseX.jar").exists():
                return d
    return None


def java_bin():
    if os.environ.get("JAVA_HOME"):
        j = Path(os.environ["JAVA_HOME"]) / "bin" / ("java.exe" if WINDOWS else "java")
        if j.exists():
            return str(j)
    return shutil.which("java")


def basex_befehl():
    """Kommando-Präfix für BaseX. Windows (oder DB2_BASEX_JAVA=1): direkt über Java."""
    if WINDOWS or os.environ.get("DB2_BASEX_JAVA"):
        home, java = basex_jar(), java_bin()
        if home and java:
            cp = os.pathsep.join([str(home / "BaseX.jar"), str(home / "lib" / "*")])
            return [java, "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8",
                    "-cp", cp, "org.basex.BaseX"]
        return None
    exe = shutil.which("basex") or "/opt/homebrew/bin/basex"
    return [exe] if Path(exe).exists() else None


BASEX_CMD = basex_befehl()
XMLLINT = None if os.environ.get("DB2_OHNE_XMLLINT") else shutil.which("xmllint")

ORACLE = {
    "user": os.environ.get("ORA_USER", "db2"),
    "password": os.environ.get("ORA_PASSWORD", "db2"),
    "dsn": os.environ.get("ORA_DSN", "localhost:1521/FREEPDB1"),
}

ENDUNG = {"xpath": "xpath", "xquery": "xq", "update": "xq", "dtd": "dtd", "sqlx": "sql"}
MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".woff2": "font/woff2",
    ".svg": "image/svg+xml",
}


def lade_aufgaben():
    return {a["id"]: a for a in json.loads(AUFGABEN_DATEI.read_text("utf-8"))["aufgaben"]}


# ---------------------------------------------------------------- BaseX

FEHLER_TIPPS = {
    "XPST0003": "Syntaxfehler: Prüfe Klammern, Anführungszeichen, Kommas und Schlüsselwörter (for … in … return).",
    "XPST0008": "Unbekannte Variable oder unbekannter Name: Tippfehler bei $variable? Ist sie mit for/let gebunden?",
    "XPST0017": "Unbekannte Funktion oder falsche Anzahl Argumente: Schreibweise prüfen (z. B. distinct-values, string-join). Eigene Funktionen brauchen das Präfix local:.",
    "FORG0001": "Ein Text lässt sich nicht in eine Zahl umwandeln. Vergleichst du ein Element mit Text-Inhalt mit einer Zahl? Für die Anzahl brauchst du count(…).",
    "XPTY0004": "Typfehler: Eine Funktion oder ein Vergleich bekommt den falschen Typ, oft eine Sequenz mit mehreren Werten, wo nur einer erlaubt ist.",
    "XPTY0019": "Ein Pfadschritt wird auf einen Wert statt auf einen Knoten angewendet, z. B. $v/name, nachdem distinct-values() Strings geliefert hat.",
    "XPTY0020": "Im Pfad steht kein Knoten im Kontext, z. B. nach text() oder data() noch ein weiterer Schritt.",
    "FODC0002": "Dokument nicht gefunden: Dateiname in doc(\"…\") prüfen. Verfügbar sind die Dateien aus daten/.",
    "XUST0001": "Update-Ausdrücke (insert/delete/replace/rename) dürfen nicht mit normaler Ausgabe gemischt werden. Nutze copy/modify/return.",
    "XUDY0027": "Das Ziel des Updates ist leer: Der Pfad hinter into/after/… findet keinen Knoten.",
    "XQDY0025": "Ein Element hat zweimal dasselbe Attribut.",
    "XQST0118": "Start- und End-Tag passen nicht zusammen.",
}


def fehler_text(stderr: str) -> str:
    """BaseX-Fehler lesbar machen: Pfad weg, Zeile/Spalte auf Deutsch, Tipp zum Fehlercode."""
    t = stderr.strip()
    t = re.sub(r"Stopped at [^,]*, (\d+)/(\d+):", r"Zeile \1, Spalte \2:", t)
    t = re.sub(r"Stopped at [^,]*:", "", t)
    t = t.replace(str(DATEN) + "/", "").replace(str(ROOT) + "/", "")
    m = re.search(r"\[(\w+\d+)\]", t)
    if m and m.group(1) in FEHLER_TIPPS:
        t += "\n\nTipp: " + FEHLER_TIPPS[m.group(1)]
    return t.strip()


def basex(args, cwd=None):
    t0 = time.time()
    try:
        p = subprocess.run(
            [*BASEX_CMD, *args], cwd=cwd or DATEN, capture_output=True,
            text=True, encoding="utf-8", errors="replace", timeout=TIMEOUT
        )
    except subprocess.TimeoutExpired:
        return {"ok": False, "ausgabe": "", "fehler": f"Abbruch nach {TIMEOUT} s (Endlosschleife?)", "ms": TIMEOUT * 1000}
    ms = int((time.time() - t0) * 1000)
    if p.returncode != 0:
        return {"ok": False, "ausgabe": p.stdout, "fehler": fehler_text(p.stderr or p.stdout), "ms": ms}
    return {"ok": True, "ausgabe": p.stdout, "fehler": "", "ms": ms}


def daten_pfad(name):
    p = (DATEN / (name or "")).resolve()
    if p.parent != DATEN or not p.is_file():
        raise ValueError(f"Unbekannte Datendatei: {name}")
    return p


def run_xpath(code, daten):
    return basex(["-sindent=yes", "-i", str(daten_pfad(daten)), "-q", code])


def run_xquery(code, cwd=None):
    return basex(["-sindent=yes", "-q", code], cwd=cwd)


ITEM = (
    "for $i in ({code}\n) return "
    "if ($i instance of attribute()) then concat(name($i), '=\"', string($i), '\"') "
    "else if ($i instance of node()) then serialize($i, map{{'indent': false()}}) "
    "else string($i)"
)


def xpath_items(code, daten, nur_werte=False):
    """Liefert die Ergebnis-Items einzeln (je Item eine Zeile)."""
    if nur_werte:
        q = f"for $i in ({code}\n) return normalize-space(string($i))"
    else:
        q = ITEM.format(code=code)
    q = f"string-join(({q}) ! replace(., '\\n', ' '), '&#10;')"
    r = basex(["-i", str(daten_pfad(daten)), "-q", q])
    if not r["ok"]:
        return None, r
    out = r["ausgabe"]
    if out.endswith("\n"):
        out = out[:-1]
    return ([] if out == "" else out.split("\n")), r


def norm_xml(s: str) -> str:
    s = s.replace("\r", "")
    s = re.sub(r">\s+<", "><", s)
    s = "\n".join(line.strip() for line in s.strip().split("\n"))
    return re.sub(r"\n+", "\n", s)


def zahl_gleich(a, b):
    try:
        return abs(float(a) - float(b)) < 1e-9
    except ValueError:
        return False


def listen_gleich(a, b, ungeordnet):
    if len(a) != len(b):
        return False
    if ungeordnet:
        a, b = sorted(a), sorted(b)
    return all(x == y or zahl_gleich(x, y) for x, y in zip(a, b))


def pflicht_pruefen(aufgabe, code):
    meldungen = []
    for p in aufgabe.get("pflicht", []):
        if p not in code:
            meldungen.append(f"Die Aufgabe verlangt, dass du „{p}“ verwendest.")
    for v in aufgabe.get("verboten", []):
        if v in code:
            meldungen.append(f"„{v}“ ist in dieser Aufgabe nicht erlaubt.")
    return meldungen


def pruefe_xpath(a, code):
    anzeige = run_xpath(code, a["daten"])
    if not anzeige["ok"]:
        return {"status": "fehler", "ausgabe": "", "meldung": anzeige["fehler"]}
    erwartet = run_xpath(a["loesung"], a["daten"])
    un = a.get("ungeordnet", False)
    u_knoten, _ = xpath_items(code, a["daten"])
    m_knoten, _ = xpath_items(a["loesung"], a["daten"])
    u_werte, _ = xpath_items(code, a["daten"], True)
    m_werte, _ = xpath_items(a["loesung"], a["daten"], True)
    res = {"ausgabe": anzeige["ausgabe"], "erwartet": erwartet["ausgabe"]}
    regeln = pflicht_pruefen(a, code)
    if u_knoten is not None and listen_gleich(u_knoten, m_knoten, un):
        status, meldung = "richtig", "Ergebnis stimmt exakt."
    elif u_werte is not None and listen_gleich(u_werte, m_werte, un):
        status = "richtig"
        meldung = ("Die Werte stimmen. Die Form ist anders als in der Musterlösung "
                   "(z. B. Element statt Text oder Attribut statt Wert). Lies die Frage genau: "
                   "Was genau soll ausgegeben werden?")
    else:
        status = "falsch"
        n_u, n_m = len(u_werte or []), len(m_werte or [])
        if n_u != n_m:
            meldung = f"Dein Ergebnis hat {n_u} Item(s), erwartet sind {n_m}."
        else:
            meldung = "Anzahl stimmt, aber die Werte sind anders."
        if u_werte and m_werte:
            zu_viel = [w for w in u_werte if w not in m_werte]
            fehlt = [w for w in m_werte if w not in u_werte]
            if zu_viel:
                meldung += " Zu viel: " + ", ".join(zu_viel[:5]) + "."
            if fehlt:
                meldung += " Fehlt: " + ", ".join(fehlt[:5]) + "."
    if regeln and status == "richtig":
        status = "teilweise"
        meldung = "Ergebnis stimmt, aber: " + " ".join(regeln)
    elif regeln:
        meldung += " " + " ".join(regeln)
    res.update(status=status, meldung=meldung)
    return res


def pruefe_xquery(a, code):
    u = run_xquery(code)
    if not u["ok"]:
        return {"status": "fehler", "ausgabe": u["ausgabe"], "meldung": u["fehler"]}
    m = run_xquery(a["loesung"])
    gleich = norm_xml(u["ausgabe"]) == norm_xml(m["ausgabe"])
    res = {"ausgabe": u["ausgabe"], "erwartet": m["ausgabe"]}
    regeln = pflicht_pruefen(a, code)
    if gleich and not regeln:
        res.update(status="richtig", meldung="Ausgabe stimmt mit der Musterlösung überein.")
    elif gleich:
        res.update(status="teilweise", meldung="Ausgabe stimmt, aber: " + " ".join(regeln))
    else:
        res.update(status="falsch", meldung=diff_hinweis(norm_xml(u["ausgabe"]), norm_xml(m["ausgabe"])))
    return res


def diff_hinweis(u, m):
    ul, ml = u.split("\n"), m.split("\n")
    for i, (x, y) in enumerate(zip(ul, ml)):
        if x != y:
            k = 0
            while k < min(len(x), len(y)) and x[k] == y[k]:
                k += 1
            a = max(0, k - 50)
            pre = "…" if a else ""
            return (f"Ausgabe weicht ab (Zeile {i + 1}, Zeichen {k + 1}):\n"
                    f"Du:       {pre}{x[a:k + 70]}{'…' if len(x) > k + 70 else ''}\n"
                    f"Erwartet: {pre}{y[a:k + 70]}{'…' if len(y) > k + 70 else ''}")
    if len(ul) != len(ml):
        return f"Ausgabe hat {len(ul)} Zeilen, erwartet sind {len(ml)}."
    return "Ausgabe weicht ab."


def update_ausfuehren(code, check):
    tmp = Path(tempfile.mkdtemp(prefix="db2-upd-"))
    try:
        for f in DATEN.glob("*.xml"):
            shutil.copy(f, tmp / f.name)
        r = basex(["-u", "-sindent=yes", "-q", code], cwd=tmp)
        if not r["ok"]:
            return r, None
        c = run_xquery(check, cwd=tmp)
        return r, c
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def pruefe_update(a, code):
    r, c = update_ausfuehren(code, a["pruefung"])
    if not r["ok"]:
        return {"status": "fehler", "ausgabe": "", "meldung": r["fehler"]}
    _, m = update_ausfuehren(a["loesung"], a["pruefung"])
    ausgabe = (r["ausgabe"].strip() + "\n\n" if r["ausgabe"].strip() else "") + \
        f"(: Dokument danach, geprüft mit: {a['pruefung']} :)\n" + c["ausgabe"]
    erwartet = f"(: Dokument danach, geprüft mit: {a['pruefung']} :)\n" + m["ausgabe"]
    if not c["ok"]:
        return {"status": "fehler", "ausgabe": ausgabe, "meldung": c["fehler"]}
    if norm_xml(c["ausgabe"]) == norm_xml(m["ausgabe"]):
        return {"status": "richtig", "ausgabe": ausgabe, "erwartet": erwartet,
                "meldung": "Das Dokument sieht nach deinem Update genau so aus wie erwartet."}
    return {"status": "falsch", "ausgabe": ausgabe, "erwartet": erwartet,
            "meldung": diff_hinweis(norm_xml(c["ausgabe"]), norm_xml(m["ausgabe"]))}


# ---------------------------------------------------------------- DTD

DTD_QUERY = (
    "declare variable $d external; declare variable $x external; "
    "string-join(validate:dtd-info($x, $d), '&#10;')"
)


def dtd_validieren(dtd, xml):
    with tempfile.TemporaryDirectory(prefix="db2-dtd-") as tmp:
        d, x = Path(tmp) / "loesung.dtd", Path(tmp) / "dokument.xml"
        d.write_text(dtd, "utf-8")
        x.write_text(xml, "utf-8")
        if XMLLINT:
            p = subprocess.run([XMLLINT, "--noout", "--dtdvalid", str(d), str(x)],
                               capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=TIMEOUT)
            msg = p.stderr.replace(str(d), "DTD").replace(str(x), "Dokument").strip()
            return p.returncode == 0, msg
        # Ohne xmllint (Windows): BaseX validiert mit dem Java-Parser.
        r = basex(["-bd=" + str(d), "-bx=" + str(x), "-q", DTD_QUERY], cwd=tmp)
        msg = (r["ausgabe"] if r["ok"] else r["fehler"]).strip()
        msg = msg.replace(d.as_uri(), "DTD").replace(x.as_uri(), "Dokument").replace(str(d), "DTD").replace(str(x), "Dokument")
        msg = re.sub(r"\bDTD, (\d+):(\d+):", r"DTD Zeile \1, Spalte \2:", msg)
        msg = re.sub(r"file:\S*?, \d+:\d+:", "Dokument:", msg)
        msg = "\n".join(dict.fromkeys(z for z in msg.splitlines() if z.strip()))
        return r["ok"] and msg == "", msg


def dtd_syntax_ok(dtd):
    ok, msg = dtd_validieren(dtd, "<__x__/>")
    # Eine syntaktisch korrekte DTD fuehrt hier nur zu "No declaration for element __x__"
    # (xmllint) bzw. 'Element type "__x__" must be declared' (BaseX/Xerces).
    if XMLLINT:
        if "Could not parse DTD" in msg or "parser error" in msg:
            return False, msg
        return True, ""
    rest = [z for z in msg.splitlines() if z.strip() and "__x__" not in z]
    if rest:
        return False, "\n".join(rest)
    return True, ""


def pruefe_dtd(a, code):
    ok, msg = dtd_syntax_ok(code)
    if not ok:
        return {"status": "fehler", "ausgabe": "", "meldung": "DTD ist syntaktisch fehlerhaft:\n" + msg}
    zeilen, fehler = [], 0
    for i, doc in enumerate(a["positiv"], 1):
        valid, m = dtd_validieren(code, doc)
        zeilen.append(f"{'✓' if valid else '✗'} Beispiel {i} (muss gültig sein): {'gültig' if valid else 'UNGÜLTIG'}")
        if not valid:
            fehler += 1
            zeilen.append("   " + m.replace("\n", "\n   "))
    for i, neg in enumerate(a.get("negativ", []), 1):
        valid, _ = dtd_validieren(code, neg["xml"])
        zeilen.append(f"{'✓' if not valid else '✗'} Gegenbeispiel {i} ({neg['grund']}): {'abgelehnt' if not valid else 'wurde AKZEPTIERT'}")
        if valid:
            fehler += 1
    status = "richtig" if fehler == 0 else "falsch"
    meldung = ("Deine DTD akzeptiert alle gültigen Dokumente und lehnt alle Gegenbeispiele ab."
               if fehler == 0 else f"{fehler} Prüfung(en) fehlgeschlagen. Details in der Ausgabe.")
    return {"status": status, "ausgabe": "\n".join(zeilen), "erwartet": a["loesung"], "meldung": meldung}


# ---------------------------------------------------------------- Oracle (optional)

def oracle_verbindung():
    try:
        import oracledb  # noqa: WPS433
    except ImportError:
        return None, "python-oracledb ist nicht installiert (./oracle.sh start bzw. .\\oracle.ps1 start richtet alles ein)."
    try:
        return oracledb.connect(**ORACLE, tcp_connect_timeout=3), ""
    except Exception as e:  # noqa: BLE001
        return None, f"Keine Verbindung zu Oracle ({ORACLE['dsn']}): {e}"


def wert_text(v):
    if v is None:
        return ""
    if hasattr(v, "read"):
        v = v.read()
    return str(v)


def run_sql(code):
    con, err = oracle_verbindung()
    if not con:
        return {"ok": False, "ausgabe": "", "fehler": err, "oracle": False}
    sql = code.strip().rstrip(";").rstrip("/").strip()
    t0 = time.time()
    try:
        with con:
            cur = con.cursor()
            cur.execute(sql)
            if cur.description is None:
                con.commit()
                return {"ok": True, "ausgabe": f"OK ({cur.rowcount} Zeile(n) betroffen)", "fehler": "",
                        "ms": int((time.time() - t0) * 1000), "oracle": True}
            spalten = [d[0] for d in cur.description]
            zeilen = [[wert_text(v) for v in row] for row in cur.fetchmany(200)]
    except Exception as e:  # noqa: BLE001
        return {"ok": False, "ausgabe": "", "fehler": str(e), "oracle": True}
    ms = int((time.time() - t0) * 1000)
    if len(spalten) == 1:
        text = "\n".join(z[0] for z in zeilen)
    else:
        text = "\n".join(" | ".join(z) for z in [spalten] + zeilen)
    return {"ok": True, "ausgabe": text, "fehler": "", "ms": ms, "oracle": True, "zeilen": zeilen}


def xml_huebsch(s):
    """Oracle liefert XML in einer Zeile - fuer die Anzeige einruecken."""
    if not s.strip().startswith("<"):
        return s
    r = basex(["-sindent=yes", "-bx=" + s, "-q", "declare variable $x external; parse-xml-fragment($x)"])
    return r["ausgabe"] if r["ok"] else s


def pruefe_sqlx(a, code):
    u = run_sql(code)
    if not u.get("oracle"):
        return {"status": "ohne-oracle", "ausgabe": "", "erwartet": a.get("erwartet", ""),
                "meldung": u["fehler"] + "\nVergleiche deine Lösung selbst mit der Musterlösung."}
    if not u["ok"]:
        return {"status": "fehler", "ausgabe": "", "meldung": u["fehler"]}
    m = run_sql(a["loesung"])
    uz = [norm_xml(" ".join(z)) for z in u.get("zeilen", [])]
    mz = [norm_xml(" ".join(z)) for z in m.get("zeilen", [])]
    gleich = sorted(uz) == sorted(mz) if a.get("ungeordnet") else uz == mz
    res = {"ausgabe": xml_huebsch(u["ausgabe"]), "erwartet": xml_huebsch(m["ausgabe"])}
    if gleich:
        res.update(status="richtig", meldung="Ergebnis stimmt mit der Musterlösung überein.")
    else:
        res.update(status="falsch", meldung=diff_hinweis("\n".join(uz), "\n".join(mz)))
    return res


# ---------------------------------------------------------------- Loesungsdateien (uebungen/)

def kopfzeilen(a):
    if a["sprache"] == "xpath":
        return f"(: daten: {a['daten']} :)\n(: {a['titel']} :)\n\n"
    if a["sprache"] in ("xquery", "update"):
        return f"(: {a['titel']} :)\n\n"
    if a["sprache"] == "dtd":
        pos = a.get("vscode_daten")
        k = f"<!-- pruefe: {pos} -->\n" if pos else ""
        return k + f"<!-- {a['titel']} -->\n\n"
    return f"-- {a['titel']}\n\n"


def kopf_entfernen(text, sprache):
    t = text.lstrip()
    while True:
        if sprache in ("xpath", "xquery", "update") and t.startswith("(:"):
            ende = t.find(":)")
            if ende < 0:
                break
            t = t[ende + 2:].lstrip()
        elif sprache == "dtd" and t.startswith("<!--"):
            ende = t.find("-->")
            if ende < 0:
                break
            t = t[ende + 3:].lstrip()
        elif sprache == "sqlx" and t.startswith("--"):
            nl = t.find("\n")
            t = "" if nl < 0 else t[nl + 1:].lstrip()
        else:
            break
    return t


def loesung_datei(a):
    return UEBUNGEN / f"{a['id']}.{ENDUNG[a['sprache']]}"


# ---------------------------------------------------------------- HTTP

class Handler(BaseHTTPRequestHandler):
    server_version = "db2-lernen"

    def log_message(self, fmt, *args):
        if os.environ.get("DEBUG"):
            super().log_message(fmt, *args)

    def host_ok(self):
        return self.headers.get("Host", "") in (f"127.0.0.1:{PORT}", f"localhost:{PORT}")

    def senden(self, code, body, typ="application/json; charset=utf-8"):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False)
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", typ)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.host_ok():
            return self.senden(403, {"fehler": "Host nicht erlaubt"})
        pfad = unquote(urlparse(self.path).path)
        if pfad.startswith("/api/"):
            if self.headers.get("X-Token") != TOKEN:
                return self.senden(403, {"fehler": "Token fehlt"})
            return self.api_get(pfad)
        if pfad.startswith("/daten/"):
            try:
                p = daten_pfad(pfad[len("/daten/"):])
            except ValueError:
                return self.senden(404, {"fehler": "nicht gefunden"})
            return self.senden(200, p.read_bytes(), MIME[".xml"])
        if pfad in ("", "/"):
            pfad = "/index.html"
        p = (STATIC / pfad.lstrip("/")).resolve()
        if STATIC not in p.parents or not p.is_file():
            p = STATIC / "index.html"
        body = p.read_bytes()
        if p.name == "index.html":
            body = body.replace(b"__TOKEN__", TOKEN.encode())
        return self.senden(200, body, MIME.get(p.suffix, "application/octet-stream"))

    def api_get(self, pfad):
        if pfad == "/api/status":
            con, err = oracle_verbindung()
            if con:
                con.close()
            return self.senden(200, {"basex": BASEX_CMD is not None,
                                     "oracle": bool(con), "oracle_info": err})
        if pfad.startswith("/api/loesung/"):
            a = lade_aufgaben().get(pfad.rsplit("/", 1)[1])
            if not a:
                return self.senden(404, {"fehler": "Aufgabe unbekannt"})
            f = loesung_datei(a)
            code = kopf_entfernen(f.read_text("utf-8"), a["sprache"]) if f.exists() else ""
            return self.senden(200, {"code": code})
        return self.senden(404, {"fehler": "unbekannt"})

    def do_POST(self):
        if not self.host_ok() or self.headers.get("X-Token") != TOKEN:
            return self.senden(403, {"fehler": "nicht erlaubt"})
        if not self.headers.get("Content-Type", "").startswith("application/json"):
            return self.senden(415, {"fehler": "JSON erwartet"})
        n = int(self.headers.get("Content-Length", "0"))
        if n > 1_000_000:
            return self.senden(413, {"fehler": "zu gross"})
        try:
            req = json.loads(self.rfile.read(n) or b"{}")
        except json.JSONDecodeError:
            return self.senden(400, {"fehler": "kaputtes JSON"})
        pfad = urlparse(self.path).path
        try:
            if pfad == "/api/ausfuehren":
                return self.senden(200, self.ausfuehren(req))
            if pfad == "/api/pruefen":
                return self.senden(200, self.pruefen(req))
            if pfad == "/api/speichern":
                return self.senden(200, self.speichern(req))
        except ValueError as e:
            return self.senden(400, {"fehler": str(e)})
        return self.senden(404, {"fehler": "unbekannt"})

    def ausfuehren(self, req):
        sprache, code = req.get("sprache"), req.get("code", "")
        if not code.strip():
            return {"ok": False, "ausgabe": "", "fehler": "Noch kein Code eingegeben."}
        if sprache == "xpath":
            return run_xpath(code, req.get("daten"))
        if sprache == "xquery":
            return run_xquery(code)
        if sprache == "update":
            r, c = update_ausfuehren(code, req.get("pruefung") or "()")
            if r["ok"] and c:
                r["ausgabe"] = (r["ausgabe"] or "") + (
                    f"\n(: Dokument danach, geprüft mit: {req.get('pruefung')} :)\n" + c["ausgabe"]
                    if req.get("pruefung") else "Update ausgeführt (auf einer Kopie, Originaldaten bleiben unverändert).")
            return r
        if sprache == "dtd":
            ok, msg = dtd_syntax_ok(code)
            if not ok:
                return {"ok": False, "ausgabe": "", "fehler": msg}
            if req.get("xml"):
                valid, m = dtd_validieren(code, req["xml"])
                return {"ok": True, "ausgabe": "Dokument ist GÜLTIG." if valid else "Dokument ist UNGÜLTIG:\n" + m, "fehler": ""}
            return {"ok": True, "ausgabe": "DTD ist syntaktisch korrekt.", "fehler": ""}
        if sprache == "sqlx":
            r = run_sql(code)
            if r["ok"]:
                r["ausgabe"] = xml_huebsch(r["ausgabe"])
            return r
        raise ValueError(f"Unbekannte Sprache: {sprache}")

    def pruefen(self, req):
        a = lade_aufgaben().get(req.get("id"))
        if not a:
            raise ValueError("Aufgabe unbekannt")
        code = req.get("code", "")
        if not code.strip():
            return {"status": "fehler", "meldung": "Noch kein Code eingegeben.", "ausgabe": ""}
        self.speichern({"id": a["id"], "code": code})
        fn = {"xpath": pruefe_xpath, "xquery": pruefe_xquery, "update": pruefe_update,
              "dtd": pruefe_dtd, "sqlx": pruefe_sqlx}[a["sprache"]]
        return fn(a, code)

    def speichern(self, req):
        a = lade_aufgaben().get(req.get("id"))
        if not a:
            raise ValueError("Aufgabe unbekannt")
        UEBUNGEN.mkdir(exist_ok=True)
        loesung_datei(a).write_text(kopfzeilen(a) + req.get("code", "").rstrip() + "\n", "utf-8")
        return {"ok": True, "datei": str(loesung_datei(a).relative_to(ROOT))}


def main():
    if BASEX_CMD is None:
        if WINDOWS:
            sys.exit("BaseX oder Java nicht gefunden. Siehe README: Java (Temurin 21) und BaseX installieren,\n"
                     "oder BASEX_HOME auf den BaseX-Ordner setzen (der Ordner mit BaseX.jar).")
        sys.exit("BaseX fehlt: brew install basex")
    if not XMLLINT:
        print("Hinweis: xmllint nicht gefunden, DTD-Prüfung läuft über BaseX.")
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    url = f"http://localhost:{PORT}/"
    print(f"DB2 Lernumgebung läuft: {url}  (Strg+C beendet)")
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nBeendet.")


if __name__ == "__main__":
    main()

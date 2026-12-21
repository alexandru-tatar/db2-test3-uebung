#!/usr/bin/env python3
"""Legt die Uebungstabellen in Oracle an (Schema db2) - Daten aus daten/*.xml.

Wird von ./oracle.sh start aufgerufen; kann jederzeit erneut laufen (setzt alles zurueck).
"""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import oracledb

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import DATEN, ORACLE  # noqa: E402

TABELLEN = ["buch_autor", "buch", "autor", "verlag", "raum", "raumtyp", "geschoss", "gebaeude", "flughafen_xml"]

DDL = [
    "create table verlag (id number primary key, name varchar2(40) not null)",
    """create table buch (isbn number primary key, titel varchar2(80) not null,
         verlag_fk number references verlag(id) on delete set null not null)""",
    "create table autor (id number primary key, geburtsdatum date not null, name varchar2(40) not null)",
    "create table buch_autor (buch_fk number references buch(isbn), autor_fk number references autor(id), position number)",
    """create table gebaeude (id number primary key, bezeichnung varchar2(10),
         strasse varchar2(40) not null, hausnummer number not null)""",
    """create table geschoss (id number primary key, stockwerk number check(stockwerk > 0 and stockwerk < 10),
         gebaeude_fk number not null references gebaeude(id) on delete cascade)""",
    "create table raumtyp (id number primary key, bezeichnung varchar2(16) not null unique)",
    """create table raum (id number primary key, nummer number, quadratmeter number, arbeitsplaetze number,
         typ number not null references raumtyp(id),
         geschoss_fk number not null references geschoss(id) on delete cascade)""",
    "create table flughafen_xml (iata char(3) primary key, content xmltype)",
]

# Die 4 Buecher aus WS13 Anhang C (ISBNs von dort)
BUECHER = [
    (13455522, "Datenbanken und XML", "Hanser"),
    (24325662, "Datenbanken - Konzepte und Sprachen", "mitp"),
    (33523662, "Sieben Wochen, sieben Datenbanken", "O'Reilly"),
    (463477333, "Grundkurs Programmieren in Java", "Hanser"),
]


def main():
    con = oracledb.connect(**ORACLE)
    cur = con.cursor()
    for t in TABELLEN:
        try:
            cur.execute(f"drop table {t} cascade constraints purge")
        except oracledb.DatabaseError:
            pass
    for d in DDL:
        cur.execute(d)

    # Bibliothek
    bib = ET.parse(DATEN / "bibliothek.xml").getroot()
    titel_zu_buch = {b.findtext("titel"): b for b in bib.iter("buch")}
    verlage = {}
    for _, _, v in BUECHER:
        verlage.setdefault(v, len(verlage) + 1)
    cur.executemany("insert into verlag values (:1, :2)", [(i, n) for n, i in verlage.items()])
    cur.executemany("insert into buch values (:1, :2, :3)", [(i, t, verlage[v]) for i, t, v in BUECHER])
    autoren = {}
    for isbn, t, _ in BUECHER:
        for pos, a in enumerate(titel_zu_buch[t].iter("autor"), 1):
            aid = autoren.setdefault(a.text, len(autoren) + 1)
            cur.execute("insert into buch_autor values (:1, :2, :3)", (isbn, aid, pos))
    cur.executemany("insert into autor values (:1, date '1970-01-01' + :1 * 400, :2)",
                    [(i, n) for n, i in autoren.items()])

    # Gebaeude
    hs = ET.parse(DATEN / "hochschule.xml").getroot()
    typen = sorted({r.findtext("typ") for r in hs.iter("raum")})
    typ_id = {t: i for i, t in enumerate(typen, 1)}
    cur.executemany("insert into raumtyp values (:1, :2)", [(i, t) for t, i in typ_id.items()])
    sid = rid = 0
    for gid, g in enumerate(hs.iter("gebaeude"), 1):
        strasse, nr = g.findtext("adresse").rsplit(" ", 1)
        cur.execute("insert into gebaeude values (:1, :2, :3, :4)", (gid, g.findtext("bezeichnung"), strasse, int(nr)))
        for s in g.iter("geschoss"):
            sid += 1
            cur.execute("insert into geschoss values (:1, :2, :3)", (sid, int(s.get("stockwerk")), gid))
            for n, r in enumerate(s.iter("raum"), 1):
                rid += 1
                ap = r.findtext("arbeitsplaetze")
                cur.execute("insert into raum values (:1, :2, :3, :4, :5, :6)",
                            (rid, int(s.get("stockwerk")) * 100 + n, int(r.findtext("quadratmeter")),
                             int(ap) if ap else None, typ_id[r.findtext("typ")], sid))

    # Flughaefen als XMLType (je Zeile ein <flughafen>)
    fp = ET.parse(DATEN / "flughaefen.xml").getroot()
    for f in fp.iter("flughafen"):
        ET.indent(f, "  ")
        xml = ET.tostring(f, encoding="unicode").strip()
        cur.execute("insert into flughafen_xml values (:1, XMLType(:2))", (f.get("iata-code"), xml))

    con.commit()
    print(f"Oracle-Übungsdaten angelegt: {len(BUECHER)} Bücher, {len(autoren)} Autoren, "
          f"{gid} Gebäude, {rid} Räume, Flughäfen als XMLType.")


if __name__ == "__main__":
    main()

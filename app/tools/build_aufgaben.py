#!/usr/bin/env python3
"""Erzeugt app/static/content/aufgaben.json und prueft jede Musterloesung.

    python3 app/tools/build_aufgaben.py          # bauen + pruefen
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server  # noqa: E402

A = []


def xpath(id, kapitel, titel, daten, aufgabe, loesung, erklaerung, hinweise=(), quelle="Übung", **kw):
    A.append(dict(id=id, kapitel=kapitel, sprache="xpath", titel=titel, daten=daten, aufgabe=aufgabe,
                  loesung=loesung.strip(), erklaerung=erklaerung, hinweise=list(hinweise), quelle=quelle, **kw))


def xquery(id, kapitel, titel, daten, aufgabe, loesung, erklaerung, hinweise=(), quelle="Übung", **kw):
    A.append(dict(id=id, kapitel=kapitel, sprache="xquery", titel=titel, daten=daten, aufgabe=aufgabe,
                  loesung=loesung.strip(), erklaerung=erklaerung, hinweise=list(hinweise), quelle=quelle, **kw))


def update(id, titel, aufgabe, loesung, pruefung, erklaerung, hinweise=(), daten="laender.xml", **kw):
    A.append(dict(id=id, kapitel="update", sprache="update", titel=titel, daten=daten, aufgabe=aufgabe,
                  loesung=loesung.strip(), pruefung=pruefung, erklaerung=erklaerung,
                  hinweise=list(hinweise), quelle="Übung", **kw))


def dtd(id, titel, aufgabe, positiv, negativ, loesung, erklaerung, hinweise=(), quelle="Übung", **kw):
    A.append(dict(id=id, kapitel="dtd", sprache="dtd", titel=titel, aufgabe=aufgabe, positiv=positiv,
                  negativ=negativ, loesung=loesung.strip(), erklaerung=erklaerung, hinweise=list(hinweise),
                  quelle=quelle, **kw))


def sqlx(id, kapitel, titel, aufgabe, loesung, erwartet, erklaerung, hinweise=(), quelle="Übung", tabellen="", **kw):
    A.append(dict(id=id, kapitel=kapitel, sprache="sqlx", titel=titel, aufgabe=aufgabe, loesung=loesung.strip(),
                  erwartet=erwartet.strip(), erklaerung=erklaerung, hinweise=list(hinweise), quelle=quelle,
                  tabellen=tabellen.strip(), **kw))


# =====================================================================
# XPath - Grundlagen am Zoo-Beispiel der Vorlesung
# =====================================================================
Z = "zoo.xml"
xpath("zoo-1", "xpath", "Alle Pfleger", Z,
      "Gib die Namen aller Pfleger aus (als Text).",
      "//Pfleger/text()",
      "<code>//Pfleger</code> findet alle Pfleger-Elemente egal wo. <code>/text()</code> liefert nur den Textknoten, "
      "also den Namen ohne Tags. Bei <i>Susi Sorglos</i> hängt noch ein <code>&lt;Frei/&gt;</code>-Element dran, "
      "das wird durch <code>text()</code> weggelassen.",
      ["<code>//</code> sucht in allen Ebenen.", "Mit <code>text()</code> bekommst du nur den Text."])
xpath("zoo-2", "xpath", "Orte mit Gehege", Z,
      "Gib alle Orte aus, die in einem <u>Gehege</u> liegen (nicht im Aquarium).",
      "//Gehege/Ort/text()",
      "Erst alle <code>Gehege</code>, dann deren Kind <code>Ort</code>. Das Aquarium hat auch einen Ort, "
      "der fällt so automatisch raus.")
xpath("zoo-3", "xpath", "Donnerstags frei", Z,
      "Welche Pfleger haben am <u>Do</u> frei? (Name als Text)",
      "//Pfleger[Frei/@tag='Do']/text()",
      "Prädikat auf dem Pfleger: <code>[Frei/@tag='Do']</code> heißt „hat ein Kind Frei mit Attribut tag = Do“. "
      "Alternative aus der Vorlesung: <code>//Frei[@tag='Do']/../text()</code> (erst Frei suchen, dann mit "
      "<code>..</code> zum Elternknoten).",
      ["Attribute sprichst du mit <code>@</code> an.", "Du kannst im Prädikat einen Pfad verwenden: <code>[Kind/@attr='x']</code>"])
xpath("zoo-4", "xpath", "Gewicht zwischen 50 und 400", Z,
      "Gib die Art aller Tiere aus, die zwischen <u>50</u> und <u>400</u> kg wiegen.",
      "//Tier[@gewicht >= 50 and @gewicht <= 400]/@art",
      "Zwei Bedingungen verknüpfst du mit <code>and</code>. Beim Vergleich mit einer Zahl wird der Attributwert "
      "automatisch als Zahl behandelt.")
xpath("zoo-5", "xpath", "Das vorletzte Tier", Z,
      "Gib die Art des vorletzten Tiers im Zoo aus.",
      "//Tier[last() - 1]/@art",
      "<code>last()</code> ist die Position des letzten Elements, <code>last()-1</code> die des vorletzten. "
      "Eine Zahl im Prädikat bedeutet immer <i>Position</i>. Die Zählung beginnt bei 1!")
xpath("zoo-6", "xpath", "Mehr als ein Pfleger", Z,
      "Gib die Art aller Tiere aus, die <u>mehr als einen</u> Pfleger haben.",
      "//Tier[count(Pfleger) > 1]/@art",
      "<code>count()</code> zählt die Knoten im Prädikat. Ein häufiger Fehler ist <code>//Tier[Pfleger > 1]</code>. "
      "Das vergleicht den <i>Text</i> der Pfleger mit 1, nicht ihre Anzahl.")
xpath("zoo-7", "xpath", "Wie viele Tiere?", Z,
      "Wie viele Tiere gibt es im Zoo?",
      "count(//Tier)",
      "<code>count()</code> um den ganzen Pfad liefert eine Zahl.")
xpath("zoo-8", "xpath", "Delphin in Pfund", Z,
      "Wie viel <u>Pfund</u> wiegt der Delphin? (1 kg = 2 Pfund)",
      "//Tier[@art='Delphin']/@gewicht * 2",
      "XPath kann rechnen: <code>+ - * div mod</code>. Achtung: Dividieren heißt <code>div</code>, nicht <code>/</code>, "
      "denn <code>/</code> ist der Pfadtrenner.")
xpath("zoo-9", "xpath", "Kein freier Tag", Z,
      "Welche Pfleger haben <u>keinen</u> freien Tag? (Name als Text)",
      "//Pfleger[not(Frei)]/text()",
      "<code>not(Frei)</code> ist wahr, wenn es kein Kind-Element <code>Frei</code> gibt. "
      "Ein leerer Knoten gilt als <i>falsch</i>, ein vorhandener als <i>wahr</i>.")
xpath("zoo-10", "xpath", "Ungerade Positionen", Z,
      "Gib die Art der Tiere an ungerader Position aus (1., 3., 5., …).",
      "//Tier[position() mod 2 = 1]/@art",
      "<code>position()</code> ist die Position im aktuellen Kontext, <code>mod</code> der Rest einer Division.")
xpath("zoo-11", "xpath", "Achsen: following-sibling", Z,
      "Gib die freien Tage (Attribut <code>tag</code>) der Pfleger aus, die ein Tier im <u>Aquarium</u> betreuen. "
      "Navigiere dafür vom <code>Aquarium</code> aus über die Achse <code>following-sibling</code>.",
      "//Aquarium/following-sibling::Pfleger/Frei/@tag",
      "<code>following-sibling::Pfleger</code> sind alle Geschwister nach dem Aquarium, die Pfleger heißen. "
      "Das Beispiel stammt aus der Vorlesung (Folie 9).",
      ["Syntax eines Schritts: <code>Achse::Knotentest[Prädikat]</code>"],
      pflicht=["following-sibling::"])
xpath("zoo-12", "xpath", "Langform schreiben", Z,
      "Schreibe <code>//Tier[*/Ort/text()='Aquahouse']/@art</code> in der <b>ausführlichen Schreibweise</b> "
      "(mit <code>descendant::</code>, <code>child::</code>, <code>attribute::</code>, also ohne <code>//</code>, <code>@</code> und ohne abgekürzte Kindschritte).",
      "/descendant::Tier[child::*/child::Ort/child::text()='Aquahouse']/attribute::art",
      "Die Abkürzungen: <code>//x</code> entspricht ungefähr <code>/descendant::x</code>, <code>x</code> = <code>child::x</code>, "
      "<code>@x</code> = <code>attribute::x</code>, <code>..</code> = <code>parent::node()</code>, <code>.</code> = <code>self::node()</code>.",
      pflicht=["descendant::", "child::", "attribute::"], verboten=["//", "@"])
xpath("zoo-13", "xpath", "Achsen: parent", Z,
      "Gib die Namen aller Elemente aus, die <u>direkt oberhalb</u> von <code>Ort</code> stehen. Verwende die Funktion <code>name()</code>.",
      "//Ort/parent::*/name()",
      "<code>parent::*</code> ist der Elternknoten, egal wie er heißt. <code>name()</code> als letzter Schritt "
      "(erlaubt ab XPath 2.0) liefert den Elementnamen.",
      ungeordnet=True)

# =====================================================================
# XPath - Probetests
# =====================================================================
B, H, F = "bibliothek.xml", "hochschule.xml", "flughaefen.xml"
xpath("ws13a-1-1", "xpath", "Bücher von Peter Lockemann", B,
      "Wie viele Bücher hat Herr <u>Peter Lockemann</u> geschrieben?",
      "count(//buch[autoren/autor='Peter Lockemann'])",
      "Das Prädikat <code>[autoren/autor='Peter Lockemann']</code> ist wahr, wenn <i>irgendein</i> Autor so heißt. "
      "Ein Vergleich mit einer Knotenmenge ist <b>existenziell</b>.",
      quelle="WS13 Gruppe a, A1.1")
xpath("ws13a-1-2", "xpath", "Mehr als 2 Autoren", B,
      "Welche Bücher haben mehr als <u>2</u> Autoren? (Ausgabe: Titel der Bücher)",
      "//buch[count(autoren/autor) > 2]/titel/text()",
      "Zählen im Prädikat mit <code>count()</code>, dann zum Titel navigieren.",
      quelle="WS13 Gruppe a, A1.2")
xpath("ws13a-1-3", "xpath", "XML-Bücher vor 2000", B,
      "Welche Bücher mit <u>XML</u> im Titel sind vor 2000 erschienen? (Ausgabe: Titel der Bücher)",
      "//buch[contains(titel, 'XML') and erscheinungsjahr < 2000]/titel/text()",
      "<code>contains(str1, str2)</code> prüft, ob str2 in str1 vorkommt. Achte auf die Reihenfolge der Argumente: "
      "erst der Text, in dem gesucht wird, dann der Suchbegriff.",
      ["Hinweis aus dem Test: <code>contains(str1, str2)</code> prüft, ob str2 in str1 vorkommt."],
      quelle="WS13 Gruppe a, A1.3")
xpath("ws13b-1-1", "xpath", "Autoren eines Buchs", B,
      "Wer ist Autor des Buchs <u>Datenbanken - Konzepte und Sprachen</u>? (Ausgabe: Name der Autoren)",
      "//buch[titel='Datenbanken - Konzepte und Sprachen']/autoren/autor/text()",
      "Buch über den Titel auswählen, dann nach unten zu den Autoren.",
      quelle="WS13 Gruppe b, A1.1")
xpath("ws13b-1-2", "xpath", "Erster Autor nach 1999", B,
      "Gib den jeweils <u>ersten</u> Autor aller <u>nach 1999</u> erschienenen Bücher aus. (Ausgabe: Name des Autors)",
      "//buch[erscheinungsjahr > 1999]/autoren/autor[1]/text()",
      "<code>autor[1]</code> ist der erste Autor <i>innerhalb jedes</i> <code>autoren</code>-Elements. "
      "Vorsicht: <code>(//buch[…]/autoren/autor)[1]</code> mit Klammern wäre nur der allererste Autor insgesamt.",
      quelle="WS13 Gruppe b, A1.2")
xpath("ws13b-1-3", "xpath", "Verlage mit XML-Büchern", B,
      "Welche Verlage haben Bücher mit <u>XML</u> im Titel im Programm? (Ausgabe: Name des Verlags)",
      "//buch[contains(titel, 'XML')]/verlag/text()",
      "Mit XPath 1.0 lassen sich Duplikate nicht entfernen. Das ginge erst in XPath 2.0/XQuery mit "
      "<code>distinct-values(…)</code>.",
      quelle="WS13 Gruppe b, A1.3")
xpath("ss14a-1-a", "xpath", "Räume im M-Bau", H,
      "Wie viele Räume hat das Gebäude mit der Bezeichnung <u>M-Bau</u>?",
      "count(//gebaeude[bezeichnung='M-Bau']//raum)",
      "Räume hängen unter <code>geschoss</code>, deshalb <code>//raum</code> unterhalb des Gebäudes "
      "(oder ausgeschrieben <code>/geschoss/raum</code>).",
      quelle="SS14 Gruppe a, A1a")
xpath("ss14a-1-b", "xpath", "Poolraum-Arbeitsplätze", H,
      "Wie viele <u>Poolraumarbeitsplätze</u> gibt es an der Hochschule?",
      "sum(//raum[typ='Poolraum']/arbeitsplaetze)",
      "<code>sum()</code> addiert die Zahlenwerte aller ausgewählten Knoten.",
      quelle="SS14 Gruppe a, A1b")
xpath("ss14a-1-c", "xpath", "Gebäude mit mind. 10 Räumen", H,
      "In welchen Gebäuden gibt es mindestens <u>10</u> Räume?",
      "//gebaeude[count(.//raum) >= 10]/bezeichnung/text()",
      "Wichtig ist der Punkt in <code>.//raum</code>: Er zählt nur die Räume <i>dieses</i> Gebäudes. "
      "Ohne Punkt würde <code>//raum</code> wieder bei der Wurzel anfangen und alle Räume der Hochschule zählen!",
      ["Im Prädikat ist der Kontext das aktuelle Gebäude.", "<code>//raum</code> im Prädikat startet trotzdem bei der Dokumentwurzel."],
      quelle="SS14 Gruppe a, A1c")
xpath("ss14b-1-a", "xpath", "Toiletten im R-Bau", H,
      "In welchen Stockwerken befinden sich die <u>Toiletten</u> im <u>R-Bau</u>?",
      "//gebaeude[bezeichnung='R-Bau']/geschoss[raum/typ='Toilette']/@stockwerk",
      "Zwei Prädikate auf zwei Ebenen: zuerst das Gebäude wählen, dann die Geschosse, die eine Toilette haben.",
      quelle="SS14 Gruppe b, A1a")
xpath("ss14b-1-b", "xpath", "Räume im 2. Stock des M-Baus", H,
      "Gib alle Räume im <u>2. Stockwerk</u> des <u>M-Baus</u> aus.",
      "//gebaeude[bezeichnung='M-Bau']/geschoss[@stockwerk=2]/raum",
      "Hier sind ganze <code>raum</code>-Elemente gefragt.",
      quelle="SS14 Gruppe b, A1b")
xpath("ss14b-1-c", "xpath", "Quadratmeter Büro", H,
      "Wie viel Quadratmeter <u>Büro</u> stehen in der Hochschule zur Verfügung? (nur Büros)",
      "sum(//raum[typ='Buero']/quadratmeter)",
      "Achtung auf die Schreibweise im Dokument: <code>Buero</code>, nicht <code>Büro</code>. Ein Stringvergleich muss exakt passen.",
      quelle="SS14 Gruppe b, A1c")
xpath("ss14c-1-a", "xpath", "Sekretariate im E-Bau", H,
      "Wie viel Quadratmeter haben die <u>Sekretariate</u> im <u>E-Bau</u>? (Summe)",
      "sum(//gebaeude[bezeichnung='E-Bau']//raum[typ='Sekretariat']/quadratmeter)",
      "Ohne <code>sum()</code> bekommst du die einzelnen Werte. Im Test wird beides meist akzeptiert, aber die Summe ist die genaue Antwort.",
      quelle="SS14 Gruppe c, A1a")
xpath("ss14c-1-b", "xpath", "Gebäude an der Moltkestraße", H,
      "Welche Gebäude stehen an der <u>Moltkestraße</u>?",
      "//gebaeude[contains(adresse, 'Moltkestrasse')]/bezeichnung/text()",
      "Die Adresse enthält noch die Hausnummer, deshalb <code>contains</code> statt <code>=</code>. Im Dokument steht übrigens "
      "<code>Moltkestrasse</code> mit ss.",
      ["Tipp: <code>contains(str1, str2)</code>"],
      quelle="SS14 Gruppe c, A1b")
xpath("ss14c-1-c", "xpath", "Große Vorlesungssäle", H,
      "In welchen Gebäuden befinden sich <u>Vorlesungssäle</u> mit mindestens <u>100</u> Quadratmeter?",
      "//gebaeude[.//raum[typ='Vorlesungssaal' and quadratmeter >= 100]]/bezeichnung/text()",
      "Beide Bedingungen müssen für <b>denselben</b> Raum gelten, deshalb stehen sie im selben Prädikat. "
      "<code>//gebaeude[.//raum/typ='Vorlesungssaal' and .//raum/quadratmeter >= 100]</code> wäre falsch: "
      "Da könnten ein kleiner Vorlesungssaal und ein großes Büro zusammen passen.",
      quelle="SS14 Gruppe c, A1c")
xpath("ss16a-1-a", "xpath", "Höhe Frankfurt/Main", F,
      "Wie hoch liegt der Flughafen <u>Frankfurt/Main</u>?",
      "//flughafen[name='Frankfurt/Main']/position/@hoehe",
      "Die Höhe ist ein Attribut von <code>position</code>.",
      quelle="SS16 Gruppe A, A1a")
xpath("ss16a-1-b", "xpath", "Terminals in Paris", F,
      "Über wie viele Terminals verfügt die Stadt <u>Paris</u>?",
      "sum(//flughafen[stadt='Paris']/terminals)",
      "Paris hat zwei Flughäfen. Gefragt ist die Summe der Terminals beider Flughäfen.",
      quelle="SS16 Gruppe A, A1b")
xpath("ss16a-1-c", "xpath", "Mehr als 20 km entfernt", F,
      "Gib die Namen aller Flughäfen aus, die mehr als <u>20</u> Kilometer von der zugehörigen Stadt entfernt sind.",
      "//flughafen[stadt/@entfernung > 20]/name/text()",
      "Kleine Falle im Originaldokument: Bei Orly heißt das Attribut <code>enternung</code> (Tippfehler). "
      "Orly taucht deshalb nicht auf, ist aber mit 9 km ohnehin nicht betroffen.",
      quelle="SS16 Gruppe A, A1c")

# =====================================================================
# XPath - Mondial / Laender (Vorlesungsbeispiele)
# =====================================================================
M = "mondial.xml"
xpath("mon-1", "xpath", "Spanische Millionenstädte", M,
      "Gib die Namen aller Städte in <u>Spain</u> mit mehr als <u>1.000.000</u> Einwohnern aus (Beispiel aus der Vorlesung).",
      "//country[name='Spain']//city[population > 1000000]/name/text()",
      "Eine Stadt hat mehrere <code>population</code>-Elemente (verschiedene Jahre). <code>population &gt; 1000000</code> "
      "ist wahr, wenn <i>mindestens eines</i> davon größer ist. Städte liegen in Mondial oft unter <code>province</code>, "
      "deshalb <code>//city</code>.", ungeordnet=True)
xpath("mon-2", "xpath", "Hauptstadt per ID", M,
      "Gib den Namen der Hauptstadt von <u>Germany</u> aus. Das Land speichert im Attribut <code>capital</code> "
      "nur die <code>id</code> der Stadt.",
      "//city[@id = //country[name='Germany']/@capital]/name/text()",
      "Ein „Join“ in XPath: Im Prädikat steht ein zweiter, absoluter Pfad. Das ist ID/IDREF-Navigation von Hand.")
xpath("mon-3", "xpath", "Nachbarländer zählen", M,
      "Wie viele Nachbarländer hat das Land mit dem <code>car_code</code> <u>D</u>?",
      "count(//country[@car_code='D']/border)",
      "Jede Grenze ist ein <code>border</code>-Element.")
xpath("mon-4", "xpath", "Mehrheitlich muslimisch", M,
      "Gib die Namen aller Länder aus, in denen mehr als <u>50</u> % der Bevölkerung der Religion <u>Muslim</u> angehören.",
      "//country[religion[. = 'Muslim' and @percentage > 50]]/name/text()",
      "Verschachteltes Prädikat: Beide Bedingungen gelten für <b>dasselbe</b> <code>religion</code>-Element. "
      "<code>.</code> ist der Textinhalt des aktuellen Elements.", ungeordnet=True)
xpath("mon-5", "xpath", "Länder an der Donau", M,
      "Durch welche Länder fließt die <u>Donau</u>? Gib die Ländernamen aus. Der Fluss verweist über "
      "<code>located/@country</code> auf den <code>car_code</code> der Länder.",
      "//country[@car_code = //river[name='Donau']/located/@country]/name/text()",
      "Der Vergleich <code>@car_code = (Menge)</code> ist wahr, wenn der car_code in der Menge vorkommt.", ungeordnet=True)
xpath("mon-6", "xpath", "Größte Stadt Frankreichs (staedte.xml)", "staedte.xml",
      "In <code>staedte.xml</code>: Gib den Namen der Stadt mit dem Ländercode <u>F</u> aus, die die meisten Einwohner hat.",
      "//Stadt[@laendercode='F'][Einwohner = max(//Stadt[@laendercode='F']/Einwohner)]/Name/text()",
      "<code>max()</code> gibt es ab XPath 2.0. Das Prädikat vergleicht jede Stadt mit dem Maximum.")

# =====================================================================
# XQuery
# =====================================================================
xquery("ws13a-3", "xquery", "Alle Autoren sortiert", B,
       "Erstelle ein XQuery-Statement, das aus <code>bibliothek.xml</code> alle Autoren extrahiert und "
       "<u>alphabetisch sortiert ohne Duplikate</u> in folgendem Format zurückliefert:"
       "<pre>&lt;Autoren&gt;\n  &lt;Autor&gt;Andreas Heuer&lt;/Autor&gt;\n  &lt;Autor&gt;Andreas P. Schmidt&lt;/Autor&gt;\n  ...\n&lt;/Autoren&gt;</pre>",
       """<Autoren>{
  for $a in distinct-values(doc("bibliothek.xml")//autor)
  order by $a
  return <Autor>{$a}</Autor>
}</Autoren>""",
       "<code>distinct-values</code> entfernt Duplikate und liefert die <b>Werte</b> (Strings), keine Elemente. "
       "Deshalb baust du das <code>&lt;Autor&gt;</code>-Element mit <code>{$a}</code> selbst neu. Das äußere Element "
       "steht <i>außerhalb</i> der Schleife, die geschweiften Klammern wechseln von XML zurück zu XQuery.",
       ["Für Duplikate gibt es <code>distinct-values(…)</code>.", "Sortieren mit <code>order by</code> vor dem <code>return</code>.",
        "Das Wurzelelement muss um die ganze FLWOR-Schleife herum stehen: <code>&lt;Autoren&gt;{ … }&lt;/Autoren&gt;</code>"],
       quelle="WS13 Gruppe a, A3")
xquery("ws13b-2", "xquery", "Alle Verlage sortiert", B,
       "Erstelle ein XQuery-Statement, das aus <code>bibliothek.xml</code> alle Verlage extrahiert und "
       "<u>alphabetisch sortiert ohne Duplikate</u> zurückliefert:"
       "<pre>&lt;Verlage&gt;\n  &lt;Verlag&gt;Hanser&lt;/Verlag&gt;\n  &lt;Verlag&gt;O'Reilly&lt;/Verlag&gt;\n  &lt;Verlag&gt;mitp&lt;/Verlag&gt;\n&lt;/Verlage&gt;</pre>",
       """<Verlage>{
  for $v in distinct-values(doc("bibliothek.xml")//verlag)
  order by $v
  return <Verlag>{$v}</Verlag>
}</Verlage>""",
       "Im Original steht <i>mitp</i> hinter <i>O'Reilly</i>. Das liegt daran, dass Großbuchstaben bei der Sortierung "
       "vor Kleinbuchstaben kommen (Unicode-Reihenfolge).",
       quelle="WS13 Gruppe b, A2")
xquery("ss14c-2", "xquery", "Gebäudeübersicht", H,
       "Erstelle ein XQuery-Statement, das aus dem Gebäude-Dokument (im Test <code>hochschulmanagement.xml</code>, "
       "hier <code>hochschule.xml</code>) diese Ausgabe erzeugt:"
       "<pre>&lt;gebaeude-uebersicht&gt;\n  &lt;gebaeude name=\"M-Bau\" stockwerke=\"3\"/&gt;\n  &lt;gebaeude name=\"E-Bau\" stockwerke=\"3\"/&gt;\n  ...\n&lt;/gebaeude-uebersicht&gt;</pre>",
       """<gebaeude-uebersicht>{
  for $g in doc("hochschule.xml")//gebaeude
  return <gebaeude name="{$g/bezeichnung}" stockwerke="{count($g/geschoss)}"/>
}</gebaeude-uebersicht>""",
       "Attributwerte berechnest du mit <code>attr=\"{ausdruck}\"</code>. Ein Element wie <code>$g/bezeichnung</code> wird im "
       "Attribut automatisch zu seinem Text.",
       ["Hinweis aus dem Test: <code>count(…)</code> zählt die Knoten einer Sequenz."],
       quelle="SS14 Gruppe c, A2")
xquery("ss16a-2", "xquery", "Flughäfen auf der Nordhalbkugel", F,
       "Erstelle ein XQuery-Statement, das alle Flughäfen auf der <u>Nordhalbkugel</u> (positiver Breitengrad) so ausgibt:"
       "<pre>&lt;flughaefen&gt;\n  &lt;stadt name=\"Frankfurt am Main\" flughafen=\"Frankfurt/Main\"/&gt;\n  &lt;stadt name=\"Paris\" flughafen=\"Orly\"/&gt;\n  ...\n&lt;/flughaefen&gt;</pre>",
       """<flughaefen>{
  for $f in doc("flughaefen.xml")//flughafen
  where xs:float($f/position/@breite) > 0
  return <stadt name="{$f/stadt}" flughafen="{$f/name}"/>
}</flughaefen>""",
       "<code>xs:float(…)</code> wandelt den Attributtext in eine Zahl um. Ohne Umwandlung würde ein Textvergleich gemacht.",
       ["Hinweis aus dem Test: Die Umwandlung in eine Gleitpunktzahl erfolgt mit <code>xs:float(…)</code>."],
       quelle="SS16 Gruppe A, A2")
xquery("xq-1", "xquery", "Bevölkerungsreiche Länder", "laender.xml",
       "Gib aus <code>laender.xml</code> alle Länder mit mehr als <u>50.000.000</u> Einwohnern aus, "
       "<u>absteigend</u> nach Einwohnern sortiert:"
       "<pre>&lt;country id=\"R\"&gt;\n  &lt;population&gt;148178487&lt;/population&gt;\n  &lt;name&gt;Russia&lt;/name&gt;\n&lt;/country&gt;\n...</pre>",
       """for $c in doc("laender.xml")/Laender/Land
let $name := $c/Name/text()
let $einwohner := xs:integer($c/Einwohner/text())
where $einwohner > 50000000
order by $einwohner descending
return <country id="{$c/@id}">
  <population>{$einwohner}</population>
  <name>{$name}</name>
</country>""",
       "Das ist das FLWOR-Beispiel aus der Vorlesung (Folie 17). Ohne <code>xs:integer</code> würde <code>order by</code> "
       "als <b>Text</b> sortieren, dann käme z. B. 9 nach 10.")
xquery("xq-2", "xquery", "Stadtbewohner Frankreichs", "staedte.xml",
       "Wie viele Menschen leben in den Städten mit dem Ländercode <u>F</u>? Ausgabe: <code>&lt;stadtbewohner&gt;…&lt;/stadtbewohner&gt;</code>",
       """let $staedte := doc("staedte.xml")//Stadt[@laendercode="F"]
let $anzahl := sum(for $s in $staedte return xs:integer($s/Einwohner/text()))
return <stadtbewohner>{$anzahl}</stadtbewohner>""",
       "Aggregation mit <code>sum()</code> wie in der Vorlesung (Folie 27). <b>Falle:</b> <code>sum($staedte/Einwohner)</code> "
       "ohne Umwandlung rechnet mit <code>xs:double</code> und gibt <code>9.771608E6</code> aus. Deshalb jeden Wert vorher mit "
       "<code>xs:integer(…)</code> umwandeln.",
       ["Wandle jeden Wert mit <code>xs:integer</code> um, bevor du summierst."])
xquery("xq-3", "xquery", "Join: Stadt und Land", "staedte.xml",
       "Gib alle Städte mit mehr als <u>2.000.000</u> Einwohnern zusammen mit dem Namen ihres Landes aus "
       "(<code>staedte.xml</code> + <code>laender.xml</code>), nach Stadtname sortiert:"
       "<pre>&lt;city name=\"Berlin\" country=\"Germany\"/&gt;\n...</pre>",
       """for $s in doc("staedte.xml")//Stadt
let $land := doc("laender.xml")//Land[@id = $s/@laendercode]
where xs:integer($s/Einwohner) > 2000000
order by $s/Name
return <city name="{$s/Name}" country="{$land/Name}"/>""",
       "Ein Join über zwei Dokumente: Im <code>let</code> wird das passende Land über die ID gesucht (Vorlesung Folie 28).")
xquery("xq-4", "xquery", "Bücher pro Verlag (Gruppierung)", B,
       "Gib für jeden Verlag (alphabetisch) die Anzahl seiner Bücher aus:"
       "<pre>&lt;verlage&gt;\n  &lt;verlag name=\"Hanser\" anzahl=\"2\"/&gt;\n  ...\n&lt;/verlage&gt;</pre>",
       """<verlage>{
  for $v in distinct-values(doc("bibliothek.xml")//verlag)
  order by $v
  return <verlag name="{$v}" anzahl="{count(doc("bibliothek.xml")//buch[verlag = $v])}"/>
}</verlage>""",
       "Klassisches Gruppierungsmuster: erst mit <code>distinct-values</code> die Gruppen bilden, dann pro Gruppe die "
       "passenden Elemente noch einmal suchen und zählen.",
       ["Gruppen bilden: <code>distinct-values</code>", "Pro Gruppe: <code>count(…//buch[verlag = $v])</code>"])
xquery("xq-5", "xquery", "Quadratmeter pro Gebäude", H,
       "Gib für jedes Gebäude die Gesamtfläche aller Räume aus, <u>absteigend</u> nach Fläche sortiert:"
       "<pre>&lt;flaechen&gt;\n  &lt;gebaeude name=\"E-Bau\" qm=\"…\"/&gt;\n  ...\n&lt;/flaechen&gt;</pre>",
       """<flaechen>{
  for $g in doc("hochschule.xml")//gebaeude
  let $qm := sum($g//raum/quadratmeter)
  order by $qm descending
  return <gebaeude name="{$g/bezeichnung}" qm="{$qm}"/>
}</flaechen>""",
       "<code>let</code> speichert die Summe, damit du sie in <code>order by</code> und <code>return</code> verwenden kannst.")
xquery("xq-6", "xquery", "Bücher mit Autorenliste", B,
       "Gib alle Bücher nach Erscheinungsjahr sortiert aus (älteste zuerst). Die Autoren sollen mit <code>, </code> verbunden in einem Element stehen:"
       "<pre>&lt;buch jahr=\"1987\"&gt;\n  &lt;titel&gt;Datenbankhandbuch&lt;/titel&gt;\n  &lt;autoren&gt;Peter Lockemann, Joachim W. Schmidt&lt;/autoren&gt;\n&lt;/buch&gt;\n...</pre>",
       """for $b in doc("bibliothek.xml")//buch
order by xs:integer($b/erscheinungsjahr)
return <buch jahr="{$b/erscheinungsjahr}">
  <titel>{$b/titel/text()}</titel>
  <autoren>{string-join($b/autoren/autor, ", ")}</autoren>
</buch>""",
       "<code>string-join(sequenz, trenner)</code> verbindet mehrere Strings. Hinweis: <code>{$b/titel}</code> würde das ganze "
       "<code>&lt;titel&gt;</code>-Element einfügen. Hier geht das zufällig auch, weil das neue Element genauso heißt.")
xquery("xq-7", "xquery", "if-then-else", F,
       "Gib alle Flughäfen aus und kennzeichne sie als <code>gross</code> (mind. 3 Terminals) oder <code>klein</code>:"
       "<pre>&lt;flughafen code=\"FRA\" kategorie=\"gross\"/&gt;\n...</pre>",
       """for $f in doc("flughaefen.xml")//flughafen
return <flughafen code="{$f/@iata-code}"
                  kategorie="{if (xs:integer($f/terminals) >= 3) then 'gross' else 'klein'}"/>""",
       "In XQuery ist <code>if (…) then … else …</code> ein Ausdruck. Der <code>else</code>-Teil ist <b>Pflicht</b>.")
xquery("xq-8", "xquery", "Flüge mit Flughafennamen", F,
       "Gib alle Flüge mit den <u>Namen</u> von Start- und Zielflughafen aus. Wenn ein Flughafen im Dokument fehlt, bleibt das Attribut leer:"
       "<pre>&lt;flug nr=\"LH123\" von=\"Frankfurt/Main\" nach=\"Orly\"/&gt;\n...</pre>",
       """let $d := doc("flughaefen.xml")
for $fl in $d//flug
return <flug nr="{$fl/@flugnummer}"
             von="{$d//flughafen[@iata-code = $fl/@von]/name}"
             nach="{$d//flughafen[@iata-code = $fl/@nach]/name}"/>""",
       "Join innerhalb eines Dokuments: <code>@von</code> enthält den IATA-Code, über den der Flughafen gesucht wird.")
xquery("xq-9", "xquery", "Eigene Funktion", "laender.xml",
       "Schreibe eine Funktion <code>local:mio($n)</code>, die eine Einwohnerzahl in Millionen umrechnet (auf eine Nachkommastelle gerundet). "
       "Gib damit alle Länder mit mehr als 40 Mio. Einwohnern aus (in Dokumentreihenfolge):"
       "<pre>&lt;land name=\"France\" mio=\"58.3\"/&gt;\n...</pre>",
       """declare function local:mio($n as xs:integer) as xs:decimal {
  round-half-to-even($n div 1000000, 1)
};
for $l in doc("laender.xml")//Land
where xs:integer($l/Einwohner) > 40000000
return <land name="{$l/Name}" mio="{local:mio(xs:integer($l/Einwohner))}"/>""",
       "Funktionen deklarierst du mit <code>declare function local:name(…) { … };</code>. Achte auf das <b>Semikolon</b> am Ende "
       "und auf das Präfix <code>local:</code>.",
       pflicht=["declare function local:mio"])
xquery("xq-10", "xquery", "Länder mit vielen Städten", "laender.xml",
       "Gib alle Länder aus, zu denen es in <code>staedte.xml</code> mindestens <u>40</u> Städte gibt, absteigend nach Anzahl sortiert:"
       "<pre>&lt;land name=\"Germany\" staedte=\"…\"/&gt;\n...</pre>",
       """for $l in doc("laender.xml")//Land
let $n := count(doc("staedte.xml")//Stadt[@laendercode = $l/@id])
where $n >= 40
order by $n descending
return <land name="{$l/Name}" staedte="{$n}"/>""",
       "Join + Aggregation + Filter auf dem Aggregat. Das entspricht in SQL <code>GROUP BY … HAVING</code>.")
xquery("xq-11", "xquery", "Verschachtelte Ausgabe", H,
       "Gib für jedes Gebäude seine Geschosse mit der Anzahl der Räume aus:"
       "<pre>&lt;gebaeude name=\"M-Bau\"&gt;\n  &lt;geschoss nr=\"1\" raeume=\"3\"/&gt;\n  ...\n&lt;/gebaeude&gt;\n...</pre>",
       """for $g in doc("hochschule.xml")//gebaeude
return <gebaeude name="{$g/bezeichnung}">{
  for $s in $g/geschoss
  return <geschoss nr="{$s/@stockwerk}" raeume="{count($s/raum)}"/>
}</gebaeude>""",
       "XQuery-Ausdrücke lassen sich schachteln. Die innere <code>for</code>-Schleife steht in <code>{ }</code> innerhalb des Elementkonstruktors.")

# =====================================================================
# XQuery Update
# =====================================================================
update("upd-1", "Land einfügen",
       "Füge in <code>laender.xml</code> <u>nach</u> dem Land mit der id <code>AL</code> ein neues Land ein:"
       "<pre>&lt;Land id=\"KF\"&gt;\n  &lt;Name&gt;Konfuzien&lt;/Name&gt;\n  &lt;Hauptstadt&gt;Konfusion City&lt;/Hauptstadt&gt;\n  &lt;Einwohner&gt;7&lt;/Einwohner&gt;\n&lt;/Land&gt;</pre>",
       """insert node <Land id="KF">
  <Name>Konfuzien</Name>
  <Hauptstadt>Konfusion City</Hauptstadt>
  <Einwohner>7</Einwohner>
</Land> after doc("laender.xml")//Land[@id="AL"]""",
       'doc("laender.xml")/Laender/Land[position() <= 3]',
       "Positionen beim Einfügen: <code>into</code>, <code>as first into</code>, <code>as last into</code>, <code>before</code>, <code>after</code>.")
update("upd-2", "Wert ändern",
       "Setze die Einwohnerzahl von <u>Andorra</u> (id <code>AND</code>) auf <code>80000</code>. Ändere nur den <b>Wert</b>, nicht das Element.",
       """replace value of node doc("laender.xml")//Land[@id="AND"]/Einwohner with 80000""",
       'doc("laender.xml")//Land[@id="AND"]',
       "<code>replace value of node</code> ändert nur den Inhalt. <code>replace node … with &lt;Einwohner&gt;…&lt;/Einwohner&gt;</code> würde das ganze Element ersetzen. Das Ergebnis ist hier gleich.")
update("upd-3", "Knoten löschen",
       "Lösche das Land <u>Vatican City</u> (id <code>V</code>) aus <code>laender.xml</code>.",
       """delete node doc("laender.xml")//Land[@id="V"]""",
       'count(doc("laender.xml")//Land), doc("laender.xml")//Land[@id="V"]',
       "<code>delete node</code> bzw. <code>delete nodes</code> für mehrere.")
update("upd-4", "Attribut einfügen",
       "Füge dem Land <code>AL</code> das Attribut <code>established=\"1912\"</code> hinzu.",
       """insert node attribute established {"1912"} into doc("laender.xml")//Land[@id="AL"]""",
       'doc("laender.xml")//Land[@id="AL"]',
       "Attribute erzeugst du mit dem berechneten Konstruktor <code>attribute name {wert}</code> und fügst sie mit <code>into</code> ein.")
update("upd-5", "Umbenennen",
       "Benenne alle <code>Land</code>-Elemente in <code>Staat</code> um.",
       """for $l in doc("laender.xml")//Land
return rename node $l as "Staat\"""",
       'distinct-values(doc("laender.xml")/Laender/*/name()), count(doc("laender.xml")//Staat)',
       "<code>rename node</code> benennt immer nur <b>einen</b> Knoten um, deshalb die <code>for</code>-Schleife.")
A.append(dict(id="upd-6", kapitel="update", sprache="xquery", titel="copy / modify / return", daten=None,
              aufgabe="Verändere das folgende Element mit <code>copy/modify/return</code>, ohne ein Dokument zu verändern: "
                      "<code>Title</code> löschen, stattdessen <code>&lt;Titel&gt;DB II&lt;/Titel&gt;</code> <u>vor</u> dem Dozenten "
                      "einfügen, den Dozenten in <code>Andreas Schmidt</code> umbenennen und <code>&lt;SWS&gt;4&lt;/SWS&gt;</code> anhängen."
                      "<pre>&lt;Kurs&gt;\n  &lt;Title&gt;Datenbanken I&lt;/Title&gt;\n  &lt;Dozent&gt;Robert Senger&lt;/Dozent&gt;\n&lt;/Kurs&gt;</pre>",
              loesung="""copy $c := <Kurs>
  <Title>Datenbanken I</Title>
  <Dozent>Robert Senger</Dozent>
</Kurs>
modify (
  delete node $c/Title,
  insert node <Titel>DB II</Titel> before $c/Dozent,
  replace value of node $c/Dozent with 'Andreas Schmidt',
  insert node <SWS>4</SWS> into $c
)
return $c""",
              erklaerung="Mit <code>copy … modify … return</code> veränderst du eine <b>Kopie</b>. Mehrere Update-Operationen "
                         "trennst du im <code>modify</code> mit Kommas (Vorlesung Folie 35).",
              hinweise=["Mehrere Updates: <code>modify ( op1, op2, op3 )</code>"], quelle="Übung"))

# =====================================================================
# DTD
# =====================================================================
GEB_POS = """<hochschule-karlsruhe>
  <gebaeude>
    <bezeichnung>M-Bau</bezeichnung>
    <adresse>Moltkestrasse 30</adresse>
  </gebaeude>
  <gebaeude>
    <bezeichnung>I-Bau</bezeichnung>
    <adresse>Amalienstrasse 12</adresse>
  </gebaeude>
</hochschule-karlsruhe>"""
dtd("ss14a-2", "DTD für Gebäudeliste",
    "Erstelle für dieses Dokument eine DTD:<pre>" + GEB_POS.replace("<", "&lt;") + "</pre>",
    [GEB_POS],
    [dict(grund="Gebäude ohne Adresse", xml="<hochschule-karlsruhe><gebaeude><bezeichnung>X</bezeichnung></gebaeude></hochschule-karlsruhe>"),
     dict(grund="Adresse vor Bezeichnung", xml="<hochschule-karlsruhe><gebaeude><adresse>a</adresse><bezeichnung>X</bezeichnung></gebaeude></hochschule-karlsruhe>"),
     dict(grund="unbekanntes Element", xml="<hochschule-karlsruhe><raum/></hochschule-karlsruhe>")],
    """<!ELEMENT hochschule-karlsruhe (gebaeude*)>
<!ELEMENT gebaeude (bezeichnung, adresse)>
<!ELEMENT bezeichnung (#PCDATA)>
<!ELEMENT adresse (#PCDATA)>""",
    "Jedes Element braucht genau eine <code>&lt;!ELEMENT …&gt;</code>-Deklaration. Bei Kindern bestimmt das Komma die Reihenfolge. "
    "<code>gebaeude*</code> oder <code>gebaeude+</code>: Beides ist hier vertretbar.",
    ["Sequenz: <code>(a, b)</code>, Text: <code>(#PCDATA)</code>", "Wiederholung: <code>?</code> 0–1, <code>*</code> 0–n, <code>+</code> 1–n"],
    quelle="SS14 Gruppe a, A2", vscode_daten="dtd-gebaeude.xml")
RAEUME_POS = """<raeume>
  <raum>
    <quadratmeter>24</quadratmeter>
    <typ>Buero</typ>
    <arbeitsplaetze>2</arbeitsplaetze>
  </raum>
  <raum>
    <quadratmeter>44</quadratmeter>
    <typ>Buero</typ>
    <arbeitsplaetze>2</arbeitsplaetze>
  </raum>
</raeume>"""
dtd("ss14b-2", "DTD für Raumliste",
    "Erstelle für dieses Dokument eine DTD:<pre>" + RAEUME_POS.replace("<", "&lt;") + "</pre>",
    [RAEUME_POS, "<raeume><raum><quadratmeter>22</quadratmeter><typ>Konferenzraum</typ><arbeitsplaetze/></raum></raeume>"],
    [dict(grund="Raum ohne Typ", xml="<raeume><raum><quadratmeter>1</quadratmeter><arbeitsplaetze>2</arbeitsplaetze></raum></raeume>"),
     dict(grund="Typ doppelt", xml="<raeume><raum><quadratmeter>1</quadratmeter><typ>a</typ><typ>b</typ><arbeitsplaetze/></raum></raeume>")],
    """<!ELEMENT raeume (raum*)>
<!ELEMENT raum (quadratmeter, typ, arbeitsplaetze)>
<!ELEMENT quadratmeter (#PCDATA)>
<!ELEMENT typ (#PCDATA)>
<!ELEMENT arbeitsplaetze (#PCDATA)>""",
    "<code>(#PCDATA)</code> erlaubt auch ein leeres Element wie <code>&lt;arbeitsplaetze/&gt;</code>. Das zweite Beispiel "
    "(Konferenzraum aus Anhang A) ist deshalb auch gültig.",
    quelle="SS14 Gruppe b, A2", vscode_daten="dtd-raeume.xml")
UEB_POS = """<gebaeude-uebersicht>
  <gebaeude name="M-Bau" stockwerke="3"/>
  <gebaeude name="R-Bau" stockwerke="2"/>
  <gebaeude name="E-Bau" stockwerke="3"/>
</gebaeude-uebersicht>"""
dtd("ss14c-3", "DTD mit Attributen",
    "Erstelle für dieses Dokument (Ausgabe von Aufgabe 2) eine DTD:<pre>" + UEB_POS.replace("<", "&lt;") + "</pre>",
    [UEB_POS],
    [dict(grund="gebaeude mit Inhalt statt leer", xml='<gebaeude-uebersicht><gebaeude name="X" stockwerke="1">Text</gebaeude></gebaeude-uebersicht>'),
     dict(grund="unbekanntes Attribut", xml='<gebaeude-uebersicht><gebaeude name="X" stockwerke="1" farbe="rot"/></gebaeude-uebersicht>')],
    """<!ELEMENT gebaeude-uebersicht (gebaeude*)>
<!ELEMENT gebaeude EMPTY>
<!ATTLIST gebaeude
    name       CDATA #REQUIRED
    stockwerke CDATA #REQUIRED>""",
    "Ein Element ohne Inhalt ist <code>EMPTY</code>. Attribute deklarierst du mit <code>&lt;!ATTLIST element name TYP VORGABE&gt;</code>. "
    "Für Zahlen gibt es in DTDs keinen Typ, deshalb <code>CDATA</code>. Das ist ein Unterschied zu XML-Schema!",
    ["Leeres Element: <code>EMPTY</code>", "<code>&lt;!ATTLIST gebaeude name CDATA #REQUIRED …&gt;</code>"],
    quelle="SS14 Gruppe c, A3", vscode_daten="dtd-uebersicht.xml")
BIB_POS = (server.DATEN / "bibliothek.xml").read_text("utf-8")
dtd("dtd-bib", "DTD für die Bibliothek",
    "Erstelle eine DTD für <code>bibliothek.xml</code> (siehe Daten). Jedes Buch hat genau einen Titel, Verlag und "
    "Erscheinungsjahr und <u>mindestens einen</u> Autor. Die Bibliothek hat ein Pflicht-Attribut <code>name</code>.",
    [BIB_POS],
    [dict(grund="Buch ohne Titel", xml='<bibliothek name="x"><buch><verlag>v</verlag><erscheinungsjahr>1</erscheinungsjahr><autoren><autor>a</autor></autoren></buch></bibliothek>'),
     dict(grund="leere Autorenliste", xml='<bibliothek name="x"><buch><titel>t</titel><verlag>v</verlag><erscheinungsjahr>1</erscheinungsjahr><autoren/></buch></bibliothek>'),
     dict(grund="Bibliothek ohne name-Attribut", xml='<bibliothek><buch><titel>t</titel><verlag>v</verlag><erscheinungsjahr>1</erscheinungsjahr><autoren><autor>a</autor></autoren></buch></bibliothek>')],
    """<!ELEMENT bibliothek (buch*)>
<!ATTLIST bibliothek name CDATA #REQUIRED>
<!ELEMENT buch (titel, verlag, erscheinungsjahr, autoren)>
<!ELEMENT titel (#PCDATA)>
<!ELEMENT verlag (#PCDATA)>
<!ELEMENT erscheinungsjahr (#PCDATA)>
<!ELEMENT autoren (autor+)>
<!ELEMENT autor (#PCDATA)>""",
    "„Mindestens einer“ heißt <code>+</code>. <code>#REQUIRED</code> macht das Attribut zur Pflicht, <code>#IMPLIED</code> wäre optional.")
ZOO_POS = (server.DATEN / "zoo.xml").read_text("utf-8")
dtd("dtd-zoo", "DTD mit Alternative und Mixed Content",
    "Erstelle eine DTD für <code>zoo.xml</code>. Ein Tier lebt <u>entweder</u> in einem Gehege <u>oder</u> in einem Aquarium und hat "
    "<u>mindestens einen</u> Pfleger. Ein Pfleger enthält seinen Namen als Text und darf ein <code>Frei</code>-Element enthalten (gemischter Inhalt). "
    "<code>art</code> ist Pflicht, <code>gewicht</code> optional.",
    [ZOO_POS],
    [dict(grund="Tier mit Gehege UND Aquarium", xml='<Zoo><Tier art="x"><Gehege><Ort>a</Ort></Gehege><Aquarium><Ort>b</Ort></Aquarium><Pfleger>p</Pfleger></Tier></Zoo>'),
     dict(grund="Tier ohne Pfleger", xml='<Zoo><Tier art="x"><Gehege><Ort>a</Ort></Gehege></Tier></Zoo>'),
     dict(grund="Tier ohne art", xml='<Zoo><Tier><Gehege><Ort>a</Ort></Gehege><Pfleger>p</Pfleger></Tier></Zoo>'),
     dict(grund="Frei ohne tag", xml='<Zoo><Tier art="x"><Gehege><Ort>a</Ort></Gehege><Pfleger>p<Frei/></Pfleger></Tier></Zoo>')],
    """<!ELEMENT Zoo (Tier*)>
<!ELEMENT Tier ((Gehege | Aquarium), Pfleger+)>
<!ATTLIST Tier
    art     CDATA #REQUIRED
    gewicht CDATA #IMPLIED>
<!ELEMENT Gehege (Ort)>
<!ELEMENT Aquarium (Ort)>
<!ELEMENT Ort (#PCDATA)>
<!ELEMENT Pfleger (#PCDATA | Frei)*>
<!ELEMENT Frei EMPTY>
<!ATTLIST Frei tag CDATA #REQUIRED>""",
    "Alternative mit <code>|</code>. Bei gemischtem Inhalt gilt immer: <code>(#PCDATA | a | b)*</code>. "
    "<code>#PCDATA</code> steht zuerst, die Teile sind nur mit <code>|</code> verbunden, und am Ende steht <code>*</code>.",
    ["Mixed Content: <code>(#PCDATA | Frei)*</code>", "Für <code>tag</code> ginge auch eine Aufzählung: <code>(Mo|Di|Mi|Do|Fr|Sa|So)</code>"])
MOD_POS = """<module>
  <dozent doz_id="R_S">R. Senger</dozent>
  <dozent doz_id="A_S">A. Schmidt</dozent>
  <modul verantwortlicher="R_S">Datenbanken u. Informationssysteme I</modul>
  <modul verantwortlicher="A_S">Datenbanken u. Informationssysteme II</modul>
</module>"""
dtd("dtd-idref", "ID / IDREF",
    "Erstelle eine DTD, in der <code>doz_id</code> eine eindeutige <b>ID</b> ist und <code>verantwortlicher</code> auf "
    "einen existierenden Dozenten <b>verweisen</b> muss (Vorlesung Folie 20):<pre>" + MOD_POS.replace("<", "&lt;") + "</pre>",
    [MOD_POS],
    [dict(grund="Verweis auf nicht existierende ID S_R", xml='<module><dozent doz_id="R_S">R</dozent><modul verantwortlicher="S_R">Marketing</modul></module>'),
     dict(grund="doppelte ID", xml='<module><dozent doz_id="R_S">R</dozent><dozent doz_id="R_S">X</dozent></module>')],
    """<!ELEMENT module (dozent*, modul*)>
<!ELEMENT dozent (#PCDATA)>
<!ATTLIST dozent doz_id ID #REQUIRED>
<!ELEMENT modul (#PCDATA)>
<!ATTLIST modul verantwortlicher IDREF #REQUIRED>""",
    "<code>ID</code>-Werte müssen im ganzen Dokument eindeutig sein und mit einem Buchstaben beginnen. "
    "<code>IDREF</code> muss auf eine vorhandene ID zeigen, <code>IDREFS</code> auf mehrere (durch Leerzeichen getrennt).")
dtd("dtd-enum", "Aufzählung und #FIXED",
    "Erstelle eine DTD für Vorlesungstermine. <code>tag</code> darf nur <code>Mo</code> bis <code>Fr</code> sein, <code>raum</code> ist optional, "
    "und <code>hochschule</code> hat den festen Wert <code>HKA</code>:"
    "<pre>&lt;termine&gt;\n  &lt;termin tag=\"Mo\" raum=\"E-201\" hochschule=\"HKA\"&gt;DB2&lt;/termin&gt;\n  &lt;termin tag=\"Do\"&gt;Mathe&lt;/termin&gt;\n&lt;/termine&gt;</pre>",
    ['<termine><termin tag="Mo" raum="E-201" hochschule="HKA">DB2</termin><termin tag="Do">Mathe</termin></termine>'],
    [dict(grund="tag Sa nicht erlaubt", xml='<termine><termin tag="Sa">X</termin></termine>'),
     dict(grund="hochschule mit anderem Wert", xml='<termine><termin tag="Mo" hochschule="KIT">X</termin></termine>'),
     dict(grund="tag fehlt", xml='<termine><termin>X</termin></termine>')],
    """<!ELEMENT termine (termin*)>
<!ELEMENT termin (#PCDATA)>
<!ATTLIST termin
    tag        (Mo|Di|Mi|Do|Fr) #REQUIRED
    raum       CDATA            #IMPLIED
    hochschule CDATA            #FIXED "HKA">""",
    "Aufzählung: <code>(a|b|c)</code> als Typ. <code>#FIXED \"wert\"</code>: Das Attribut darf fehlen, aber wenn es da ist, muss es genau diesen Wert haben.")

# =====================================================================
# SQLX (Oracle) - relational -> XML
# =====================================================================
T_BUCH = """create table verlag (id number primary key, name varchar2(40) not null);
create table buch (
    isbn number primary key,
    titel varchar2(80) not null,
    verlag_fk number references verlag(id) on delete set null not null
);
create table autor (
    id number primary key,
    geburtsdatum date not null,
    name varchar2(40) not null
);
create table buch_autor (buch_fk number references buch(isbn), autor_fk number references autor(id), position number);"""
T_GEB = """create table gebaeude (id number primary key, bezeichnung varchar2(10),
                       strasse varchar2(40) not null, hausnummer number not null);
create table geschoss (id number primary key, stockwerk number,
                       gebaeude_fk number not null references gebaeude(id));
create table raumtyp (id number primary key, bezeichnung varchar2(16) not null unique);
create table raum (id number primary key, nummer number, quadratmeter number, arbeitsplaetze number,
                   typ number not null references raumtyp(id),
                   geschoss_fk number not null references geschoss(id));"""
T_FLUG = """create table flughafen_xml (
    iata char(3) primary key,
    content xmltype
);  -- je Zeile ein <flughafen>-Element wie in flughaefen.xml"""

sqlx("ws13a-2", "sqlx", "Bücher als XML", "Erstelle ein SQLX-Statement, das aus der Tabelle <code>buch</code> folgende Ausgabe erzeugt (sortiert nach ISBN):"
     "<pre>&lt;buecher&gt;\n  &lt;buch isbn=\"13455522\"&gt;\n    &lt;title&gt;Datenbanken und XML&lt;/title&gt;\n  &lt;/buch&gt;\n  ...\n&lt;/buecher&gt;</pre>",
     """select XMLElement("buecher",
         XMLAgg(
           XMLElement("buch",
             XMLAttributes(b.isbn as "isbn"),
             XMLElement("title", b.titel))
           order by b.isbn))
from buch b""",
     """<buecher>
  <buch isbn="13455522"><title>Datenbanken und XML</title></buch>
  <buch isbn="24325662"><title>Datenbanken - Konzepte und Sprachen</title></buch>
  <buch isbn="33523662"><title>Sieben Wochen, sieben Datenbanken</title></buch>
  <buch isbn="463477333"><title>Grundkurs Programmieren in Java</title></buch>
</buecher>""",
     "<code>XMLAgg</code> fasst die <code>buch</code>-Elemente aller Zeilen zu <b>einem</b> Wert zusammen. Ohne XMLAgg bekämst du eine "
     "Zeile pro Buch und jede hätte ihr eigenes <code>&lt;buecher&gt;</code>. Elementnamen in doppelten Anführungszeichen behalten die Kleinschreibung.",
     ["Bausteine: <code>XMLElement(\"name\", inhalt…)</code>, <code>XMLAttributes(spalte as \"name\")</code>, <code>XMLAgg(…)</code>"],
     quelle="WS13 Gruppe a, A2", tabellen=T_BUCH)
sqlx("ws13b-3", "sqlx", "Autoren als XML", "Erstelle ein SQLX-Statement, das aus der Tabelle <code>autor</code> folgende Ausgabe erzeugt:"
     "<pre>&lt;autoren&gt;\n  &lt;autor&gt;Peter Tomczyk&lt;/autor&gt;\n  &lt;autor&gt;Andreas P. Schmidt&lt;/autor&gt;\n  ...\n&lt;/autoren&gt;</pre>",
     """select XMLElement("autoren",
         XMLAgg(XMLElement("autor", a.name) order by a.id))
from autor a""",
     """<autoren>
  <autor>Peter Tomczyk</autor>
  <autor>Wassilios Kazakos</autor>
  <autor>Andreas P. Schmidt</autor>
  ...
</autoren>""",
     "Das gleiche Muster wie bei den Büchern: Wurzelelement + XMLAgg über die Zeilen. Die Reihenfolge ist im Test nicht vorgegeben, "
     "die Musterlösung sortiert nach id.",
     quelle="WS13 Gruppe b, A3", tabellen=T_BUCH, ungeordnet=False)
sqlx("sqlx-1", "sqlx", "XMLForest mit Join", "Gib für jedes Buch (eine Zeile pro Buch, sortiert nach Titel) aus:"
     "<pre>&lt;buch&gt;&lt;titel&gt;…&lt;/titel&gt;&lt;verlag&gt;Hanser&lt;/verlag&gt;&lt;/buch&gt;</pre>",
     """select XMLElement("buch",
         XMLForest(b.titel as "titel", v.name as "verlag"))
from buch b join verlag v on b.verlag_fk = v.id
order by b.titel""",
     """<buch><titel>Datenbanken - Konzepte und Sprachen</titel><verlag>mitp</verlag></buch>
<buch><titel>Datenbanken und XML</titel><verlag>Hanser</verlag></buch>
...""",
     "<code>XMLForest</code> erzeugt aus mehreren Spalten jeweils ein Element. Das ist kürzer als mehrere XMLElement. "
     "Spalten mit NULL werden dabei weggelassen.", tabellen=T_BUCH)
sqlx("sqlx-2", "sqlx", "Gruppieren mit XMLAgg", "Erzeuge pro Verlag ein Element mit allen Buchtiteln (Verlage alphabetisch, Titel alphabetisch):"
     "<pre>&lt;verlag name=\"Hanser\"&gt;\n  &lt;titel&gt;Datenbanken und XML&lt;/titel&gt;\n  &lt;titel&gt;Grundkurs Programmieren in Java&lt;/titel&gt;\n&lt;/verlag&gt;\n...</pre>",
     """select XMLElement("verlag",
         XMLAttributes(v.name as "name"),
         XMLAgg(XMLElement("titel", b.titel) order by b.titel))
from verlag v join buch b on b.verlag_fk = v.id
group by v.name
order by v.name""",
     """<verlag name="Hanser"><titel>Datenbanken und XML</titel><titel>Grundkurs Programmieren in Java</titel></verlag>
<verlag name="O'Reilly"><titel>Sieben Wochen, sieben Datenbanken</titel></verlag>
<verlag name="mitp"><titel>Datenbanken - Konzepte und Sprachen</titel></verlag>""",
     "<code>XMLAgg</code> ist eine Aggregatfunktion wie <code>count</code> oder <code>sum</code>. Mit <code>group by</code> entsteht "
     "eine Zeile pro Gruppe. Alles außerhalb von XMLAgg muss in der group by-Klausel stehen.", tabellen=T_BUCH)
sqlx("sqlx-3", "sqlx", "Alles in einem Dokument", "Wie sqlx-2, aber alles in <b>einem</b> Wurzelelement <code>&lt;verlage&gt;</code> (eine Ergebniszeile).",
     """select XMLElement("verlage",
         XMLAgg(
           XMLElement("verlag",
             XMLAttributes(v.name as "name"),
             (select XMLAgg(XMLElement("titel", b.titel) order by b.titel)
              from buch b where b.verlag_fk = v.id))
           order by v.name))
from verlag v""",
     """<verlage>
  <verlag name="Hanser"><titel>…</titel><titel>…</titel></verlag>
  ...
</verlage>""",
     "Zwei Aggregationsebenen gehen nicht in einem einfachen group by. Die Lösung: eine <b>Unterabfrage</b> im XMLElement, "
     "die die Titel des aktuellen Verlags aggregiert. Die äußere XMLAgg sammelt dann die Verlage.", tabellen=T_BUCH)
sqlx("sqlx-4", "sqlx", "Gebäudeübersicht relational", "Gleiche Aufgabe wie <i>ss14c-2</i>, diesmal aus den Tabellen: "
     "<pre>&lt;gebaeude-uebersicht&gt;\n  &lt;gebaeude name=\"E-Bau\" stockwerke=\"3\"/&gt;\n  ...\n&lt;/gebaeude-uebersicht&gt;</pre> (Gebäude alphabetisch)",
     """select XMLElement("gebaeude-uebersicht",
         XMLAgg(XMLElement("gebaeude",
                  XMLAttributes(g.bezeichnung as "name",
                                (select count(*) from geschoss s where s.gebaeude_fk = g.id) as "stockwerke"))
                order by g.bezeichnung))
from gebaeude g""",
     """<gebaeude-uebersicht>
  <gebaeude name="E-Bau" stockwerke="3"/>
  <gebaeude name="I-Bau" stockwerke="1"/>
  <gebaeude name="M-Bau" stockwerke="3"/>
  <gebaeude name="R-Bau" stockwerke="2"/>
</gebaeude-uebersicht>""",
     "Eine skalare Unterabfrage mit <code>count(*)</code> liefert die Anzahl. Alternative: <code>join … group by</code> mit "
     "<code>count(s.id)</code> in einer inneren Abfrage.", tabellen=T_GEB)
sqlx("sqlx-5", "sqlx", "XMLConcat und XMLRoot", "Erzeuge ein XML-Dokument mit Prolog <code>&lt;?xml version=\"1.0\"?&gt;</code>, "
     "das alle Raumtypen (alphabetisch) enthält:<pre>&lt;?xml version=\"1.0\"?&gt;\n&lt;raumtypen&gt;\n  &lt;typ id=\"2\"&gt;Buero&lt;/typ&gt;\n  ...\n&lt;/raumtypen&gt;</pre>",
     """select XMLRoot(
         XMLElement("raumtypen",
           XMLAgg(XMLElement("typ", XMLAttributes(t.id as "id"), t.bezeichnung)
                  order by t.bezeichnung)),
         version '1.0')
from raumtyp t""",
     """<?xml version="1.0"?>
<raumtypen>
  <typ id="2">Buero</typ>
  ...
</raumtypen>""",
     "<code>XMLRoot(xml, version '1.0')</code> fügt den XML-Prolog hinzu. <code>XMLConcat(a, b)</code> hängt XML-Werte "
     "<i>einer Zeile</i> hintereinander. <code>XMLAgg</code> dagegen fasst Werte <i>über mehrere Zeilen</i> zusammen.", tabellen=T_GEB)

# =====================================================================
# XMLType / XQuery in Oracle
# =====================================================================
sqlx("ora-1", "xmltype", "extractValue", "Tabelle <code>flughafen_xml</code> (Anhang C, SS16): Gib die <u>Höhe</u> des Flughafens <u>FRA</u> aus.",
     """select extractValue(f.content, '/flughafen/position/@hoehe') as hoehe
from flughafen_xml f
where f.iata = 'FRA'""",
     "100",
     "<code>extractValue(xmltype, xpath)</code> liefert einen <b>skalaren</b> Wert (Text). <code>extract(…)</code> würde ein XML-Fragment liefern. "
     "Beide sind in neueren Oracle-Versionen veraltet, kommen aber in alten Klausuren vor. Moderne Alternative: "
     "<code>XMLCast(XMLQuery('/flughafen/position/@hoehe' passing f.content returning content) as number)</code>.",
     tabellen=T_FLUG)
sqlx("ora-2", "xmltype", "existsNode / XMLExists", "Gib die IATA-Codes aller Flughäfen aus, die <u>mindestens 3</u> Terminals haben (sortiert).",
     """select f.iata
from flughafen_xml f
where XMLExists('/flughafen[terminals >= 3]' passing f.content)
order by f.iata""",
     "CDG\nFRA\nJFK\nSYD",
     "<code>XMLExists(xpath passing xml)</code> ist wahr, wenn der Pfad etwas findet. Die ältere Variante lautet "
     "<code>existsNode(f.content, '/flughafen[terminals &gt;= 3]') = 1</code>.", tabellen=T_FLUG)
sqlx("ora-3", "xmltype", "XMLTable", "Zerlege die XML-Spalte in relationale Spalten: <code>iata, name, stadt, terminals</code> für alle Flughäfen (sortiert nach iata).",
     """select f.iata, x.name, x.stadt, x.terminals
from flughafen_xml f,
     XMLTable('/flughafen' passing f.content
              columns name      varchar2(40) path 'name',
                      stadt     varchar2(40) path 'stadt',
                      terminals number       path 'terminals') x
order by f.iata""",
     """CDG | Charles de Gaulle | Paris | 3
FRA | Frankfurt/Main | Frankfurt am Main | 3
...""",
     "<code>XMLTable</code> ist der Weg XML → relational, also die Gegenrichtung zu SQLX. Mit jedem <code>path</code> wird relativ "
     "zur Zeile ausgewertet.", tabellen=T_FLUG)
sqlx("ora-4", "xmltype", "XMLQuery", "Gib für <u>FRA</u> alle <code>passagiere</code>-Elemente aus, die nach 2014 gezählt wurden, mit XQuery in Oracle.",
     """select XMLQuery('for $p in /flughafen/passagiere
                  where $p/@jahr > 2014
                  return $p'
                passing f.content returning content)
from flughafen_xml f
where f.iata = 'FRA'""",
     '<passagiere jahr="2015">61317404</passagiere>',
     "<code>XMLQuery('xquery' passing spalte returning content)</code> führt XQuery auf einer XMLType-Spalte aus. Der übergebene Wert ist "
     "dabei der Kontextknoten, deshalb beginnt der Pfad mit <code>/flughafen</code>.", tabellen=T_FLUG)
sqlx("ora-5", "xmltype", "XMLType einfügen", "Füge den Flughafen <u>STR</u> (Stuttgart, 2 Terminals) in <code>flughafen_xml</code> ein. "
     "(Prüfen funktioniert hier nur mit laufendem Oracle. Die Änderung wird gespeichert.)",
     """insert into flughafen_xml values ('STR', XMLType(
  '<flughafen iata-code="STR">
     <name>Stuttgart</name>
     <stadt entfernung="13">Stuttgart</stadt>
     <terminals>2</terminals>
     <position laenge="9.221944" breite="48.689878" hoehe="389"/>
   </flughafen>'))""",
     "OK (1 Zeile(n) betroffen)",
     "<code>XMLType('…')</code> wandelt einen String in den Datentyp XMLType um. Beim Einfügen wird geprüft, ob das XML wohlgeformt ist.",
     tabellen=T_FLUG, nur_selbstkontrolle=True)

# =====================================================================
PROBETESTS = [
    dict(id="ws13a", titel="WS 2013/14 · Gruppe a", datum="7.1.2014",
         aufgaben=["ws13a-1-1", "ws13a-1-2", "ws13a-1-3", "ws13a-2", "ws13a-3"]),
    dict(id="ws13b", titel="WS 2013/14 · Gruppe b", datum="7.1.2014",
         aufgaben=["ws13b-1-1", "ws13b-1-2", "ws13b-1-3", "ws13b-2", "ws13b-3"]),
    dict(id="ss14a", titel="SS 2014 · Gruppe a", datum="5.6.2014",
         aufgaben=["ss14a-1-a", "ss14a-1-b", "ss14a-1-c", "ss14a-2"]),
    dict(id="ss14b", titel="SS 2014 · Gruppe b", datum="5.6.2014",
         aufgaben=["ss14b-1-a", "ss14b-1-b", "ss14b-1-c", "ss14b-2"]),
    dict(id="ss14c", titel="SS 2014 · Gruppe c", datum="6.6.2014",
         aufgaben=["ss14c-1-a", "ss14c-1-b", "ss14c-1-c", "ss14c-2", "ss14c-3"]),
    dict(id="ss16a", titel="SS 2016 · Gruppe A", datum="9.6.2016",
         aufgaben=["ss16a-1-a", "ss16a-1-b", "ss16a-1-c", "ss16a-2", "ora-1"]),
]

KAPITEL = [
    dict(id="xpath", titel="XPath"), dict(id="xquery", titel="XQuery"), dict(id="update", titel="XQuery Update"),
    dict(id="dtd", titel="DTD"), dict(id="sqlx", titel="SQLX"), dict(id="xmltype", titel="XMLType in Oracle"),
]


def pruefen():
    fehler = 0
    for a in A:
        s = a["sprache"]
        if s == "xpath":
            r = server.run_xpath(a["loesung"], a["daten"])
        elif s == "xquery":
            r = server.run_xquery(a["loesung"])
        elif s == "update":
            r, c = server.update_ausfuehren(a["loesung"], a["pruefung"])
            if r["ok"]:
                r = c
        elif s == "dtd":
            r = server.pruefe_dtd(a, a["loesung"])
            r = {"ok": r["status"] == "richtig", "fehler": r["ausgabe"], "ausgabe": r["ausgabe"]}
        else:
            continue
        leer = s in ("xpath", "xquery") and not r.get("ausgabe", "").strip()
        if not r["ok"] or leer:
            fehler += 1
            print(f"FEHLER {a['id']}: {r.get('fehler') or 'leeres Ergebnis'}")
        else:
            kurz = r["ausgabe"].strip().replace("\n", " ⏎ ")
            print(f"ok     {a['id']:<10} {kurz[:110]}")
    ids = {a["id"] for a in A}
    assert len(ids) == len(A), "doppelte IDs"
    for t in PROBETESTS:
        for i in t["aufgaben"]:
            assert i in ids, f"Probetest {t['id']}: {i} fehlt"
    return fehler


if __name__ == "__main__":
    f = pruefen()
    out = server.AUFGABEN_DATEI
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"kapitel": KAPITEL, "probetests": PROBETESTS, "aufgaben": A},
                              ensure_ascii=False, indent=1), "utf-8")
    print(f"\n{len(A)} Aufgaben geschrieben nach {out.relative_to(server.ROOT)}; {f} Fehler")
    sys.exit(1 if f else 0)

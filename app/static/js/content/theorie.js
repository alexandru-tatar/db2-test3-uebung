// Lerninhalte. Aufbau nach den Vorlesungsfolien v31 (XML-Intro) und v32 (XPath/XQuery),
// ergaenzt um SQLX und XMLType (laut Inhaltsfolie v31 ebenfalls Stoff).
import { esc } from '../lib.js';

// Codeblock; mit daten -> Button "Ausprobieren" in der Spielwiese
const code = (lang, daten, src, { aus = true } = {}) =>
  `<pre class="code" data-lang="${lang}"${daten ? ` data-daten="${daten}"` : ''}${aus ? ' data-try' : ''}>${esc(src.replace(/^\n/, ''))}</pre>`;
const falle = (t) => `<div class="trap"><span class="trap__label">Stolperfalle</span>${t}</div>`;
const tipp = (t) => `<div class="tip"><span class="tip__label">Merke</span>${t}</div>`;
const klausur = (t) => `<div class="exam"><span class="tip__label">So kommt es im Test</span>${t}</div>`;
const ueben = (ids) => `<p class="row"><strong>Passende Aufgaben:</strong> ${ids.map((i) => `<a href="#/aufgabe/${i}">${i}</a>`).join(' · ')}</p>`;

export const KAPITEL = [
  // ───────────────────────────────────────────────────────────────
  {
    id: 'grundlagen', nr: 1, titel: 'XML-Grundlagen', kurz: 'Aufbau, wohlgeformt vs. gültig, Entitäten, CDATA',
    html: `
<p class="lead">XML ist eine <b>Metasprache</b>: Mit ihr definiert man eigene Dokumenttypen (z. B. SVG, XHTML, MathML). XML-Dokumente sind <b>selbstbeschreibend</b>, sie enthalten die Daten und Informationen über die Daten (die Tags).</p>

<h2>Aufbau eines Dokuments</h2>
${code('xml', null, `
<?xml version="1.0" encoding="UTF-8"?>      <!-- Prolog / Vorspann -->
<Person ID="242">                            <!-- genau EIN Wurzelelement -->
  <Vorname>Sebbl</Vorname>                   <!-- Element mit Text -->
  <Geburtsdatum tag="9.9.1984"/>             <!-- leeres Element mit Attribut -->
  <Adresse>                                  <!-- Element mit Unterelementen -->
    <Strasse>An der Mole</Strasse>
    <Ort>Salzhausen</Ort>
  </Adresse>
  <Bemerkungen>Text mit <em>gemischtem</em> Inhalt</Bemerkungen>
  <!-- Kommentar -->
</Person>`, { aus: false })}
<ul>
  <li>Ein Element wird durch <b>Start- und End-Tag</b> begrenzt. Ohne Inhalt fallen sie zusammen: <code>&lt;ledig/&gt;</code>.</li>
  <li>Attribute stehen im Start-Tag, ihre Werte <b>immer in Anführungszeichen</b>.</li>
  <li>Elemente können Text, Unterelemente oder beides (<b>gemischter Inhalt</b>, „mixed content“) enthalten.</li>
  <li>Groß- und Kleinschreibung zählt: <code>&lt;Name&gt;</code> ≠ <code>&lt;name&gt;</code>.</li>
</ul>

<h2>Wohlgeformt vs. gültig</h2>
<table>
  <thead><tr><th>wohlgeformt</th><th>gültig (valide)</th></tr></thead>
  <tbody><tr>
    <td>Hält die XML-Syntaxregeln ein:<br>• genau <b>ein</b> Wurzelelement<br>• zu jedem Start-Tag ein passendes End-Tag<br>• korrekt verschachtelt: Kinder werden vor dem Elternelement geschlossen<br>• Attributwerte in Anführungszeichen</td>
    <td>Ist wohlgeformt <b>und</b> hält sich an eine Grammatik (DTD oder XML-Schema): Welche Elemente und Attribute dürfen wo und wie oft vorkommen?</td>
  </tr></tbody>
</table>
${tipp('Jedes gültige Dokument ist wohlgeformt, aber nicht jedes wohlgeformte Dokument ist gültig.')}
${falle(`Falsch verschachtelt, also <b>nicht</b> wohlgeformt: <code>&lt;fett&gt;XML als &lt;italic&gt;Metasprache&lt;/fett&gt;&lt;/italic&gt;</code>`)}

<h2>Dokumenttypen</h2>
<ul>
  <li><b>Datenzentriert</b>: regelmäßige Struktur, wie Tabellendaten (z. B. Bibliothek, Flugplan)</li>
  <li><b>Dokumentzentriert</b>: Fließtext mit Auszeichnungen (z. B. <code>&lt;em&gt;</code>, <code>&lt;link&gt;</code>)</li>
  <li><b>Semistrukturiert</b>: Mischung aus beidem (z. B. Wiki-Seite mit Metadaten und Text)</li>
</ul>

<h2>Entitäten</h2>
<p>Reservierte Zeichen musst du im Text als Entität schreiben:</p>
<table>
  <thead><tr><th>Entität</th><th>Zeichen</th></tr></thead>
  <tbody>
    <tr><td><code>&amp;lt;</code></td><td>&lt;</td></tr>
    <tr><td><code>&amp;gt;</code></td><td>&gt;</td></tr>
    <tr><td><code>&amp;amp;</code></td><td>&amp;</td></tr>
    <tr><td><code>&amp;apos;</code></td><td>' (z. B. <code>O&amp;apos;Reilly</code> in bibliothek.xml)</td></tr>
    <tr><td><code>&amp;quot;</code></td><td>"</td></tr>
  </tbody>
</table>
<p>Eigene Entitäten werden in der Dokumenttyp-Deklaration definiert. Sie beginnen mit <code>&amp;</code> und enden mit <code>;</code>:</p>
${code('dtd', null, `
<!DOCTYPE Zoo [
  <!ENTITY hska  "Hochschule Karlsruhe">            <!-- Text-Ersetzung -->
  <!ENTITY biber SYSTEM "biber.xml">               <!-- Inhalt einer Datei -->
  <!ENTITY szlig "&#223;">                         <!-- Zeichen per Code -->
]>
... Die &hska; ist gro&szlig; ... &biber; ...`, { aus: false })}

<h2>CDATA-Abschnitte</h2>
<p>Der Text in <code>&lt;![CDATA[ … ]]&gt;</code> wird vom Parser nicht interpretiert. Dort darf alles stehen außer der Endmarke <code>]]&gt;</code>:</p>
${code('xml', null, `
<script><![CDATA[
  if (a < b && b > c) { ... }
]]></script>`, { aus: false })}

<h2>DTD vs. XML-Schema</h2>
<p>Beide beschreiben den Aufbau einer Klasse von Dokumenten. <b>Für die Klausur reicht es, die Unterschiede zu kennen.</b> Die Sprache XML-Schema selbst ist laut Folie nicht klausurrelevant.</p>
<table>
  <thead><tr><th></th><th>DTD</th><th>XML-Schema</th></tr></thead>
  <tbody>
    <tr><td>Syntax</td><td>eigene Syntax (<code>&lt;!ELEMENT …&gt;</code>)</td><td>ist selbst ein XML-Dokument</td></tr>
    <tr><td>Datentypen</td><td>praktisch keine, nur Text (<code>#PCDATA</code>, <code>CDATA</code>)</td><td>viele: <code>xs:integer</code>, <code>xs:date</code>, <code>xs:boolean</code>, …</td></tr>
    <tr><td>Wertebereiche</td><td>nur Aufzählungen bei Attributen</td><td>min/max, Muster (Regex), Aufzählungen, Längen</td></tr>
    <tr><td>Häufigkeit</td><td><code>? * +</code></td><td>beliebig (<code>minOccurs</code>/<code>maxOccurs</code>)</td></tr>
    <tr><td>Typsystem</td><td>–</td><td>einfache und komplexe Typen, Ableitung (<code>extension</code>, <code>restriction</code>)</td></tr>
    <tr><td>Namensräume</td><td>kaum unterstützt</td><td>voll unterstützt</td></tr>
    <tr><td>Entitäten</td><td>ja</td><td>nein</td></tr>
  </tbody>
</table>
${klausur('Typische Wissensfragen: „Was ist der Unterschied zwischen wohlgeformt und gültig?“, „Nenne zwei Vorteile von XML-Schema gegenüber DTDs.“ Teste dich dazu im <a href="#/quiz">Quiz</a>.')}
`,
  },
  // ───────────────────────────────────────────────────────────────
  {
    id: 'dtd', nr: 2, titel: 'DTD', kurz: 'ELEMENT, ATTLIST, Häufigkeiten, ID/IDREF',
    html: `
<p class="lead">Eine <b>Document Type Definition</b> legt fest, welche Elemente es gibt, wie sie verschachtelt sind und welche Attribute sie haben dürfen oder müssen. Ein Parser kann dann prüfen, ob ein Dokument <b>gültig</b> ist.</p>

<h2>Elemente: <code>&lt;!ELEMENT name inhalt&gt;</code></h2>
<table>
  <thead><tr><th>Inhaltsmodell</th><th>Bedeutung</th></tr></thead>
  <tbody>
    <tr><td><code>(#PCDATA)</code></td><td>nur Text (auch leer erlaubt)</td></tr>
    <tr><td><code>(a, b, c)</code></td><td><b>Sequenz</b>: a, b, c in genau dieser Reihenfolge</td></tr>
    <tr><td><code>(a | b)</code></td><td><b>Alternative</b>: entweder a oder b</td></tr>
    <tr><td><code>a?</code></td><td>0 oder 1 Mal</td></tr>
    <tr><td><code>a*</code></td><td>0 bis n Mal</td></tr>
    <tr><td><code>a+</code></td><td>1 bis n Mal</td></tr>
    <tr><td><code>(#PCDATA | a | b)*</code></td><td><b>gemischter Inhalt</b>: #PCDATA immer zuerst, nur mit <code>|</code> verbunden, Stern am Ende</td></tr>
    <tr><td><code>EMPTY</code></td><td>kein Inhalt, z. B. <code>&lt;familienstand typ="ledig"/&gt;</code></td></tr>
    <tr><td><code>ANY</code></td><td>beliebiger Inhalt (im Test vermeiden!)</td></tr>
  </tbody>
</table>
${code('dtd', null, `
<!ELEMENT adresse (plz, ort, ((strasse, nummer?) | postfach))>
<!ELEMENT plz      (#PCDATA)>
<!ELEMENT ort      (#PCDATA)>
<!ELEMENT strasse  (#PCDATA)>
<!ELEMENT nummer   (#PCDATA)>
<!ELEMENT postfach (#PCDATA)>`, { aus: false })}
<p>Gültig sind damit: <i>plz, ort, strasse, nummer</i> · <i>plz, ort, strasse</i> · <i>plz, ort, postfach</i>.</p>
${falle('Bei gemischtem Inhalt kann man die Reihenfolge und Anzahl der Kindelemente <b>nicht</b> festlegen. <code>(#PCDATA, fett)</code> ist ungültig, erlaubt ist nur <code>(#PCDATA | fett)*</code>.')}

<h2>Attribute: <code>&lt;!ATTLIST element name typ vorgabe&gt;</code></h2>
${code('dtd', null, `
<!ATTLIST buch
    titel CDATA #REQUIRED
    isbn  ID    #REQUIRED
    preis CDATA #IMPLIED
    waehrung (EUR|USD) "EUR"
    verlag CDATA #FIXED "Hanser">`, { aus: false })}
<table>
  <thead><tr><th>Vorgabe</th><th>Bedeutung</th></tr></thead>
  <tbody>
    <tr><td><code>#REQUIRED</code></td><td>Pflicht</td></tr>
    <tr><td><code>#IMPLIED</code></td><td>optional</td></tr>
    <tr><td><code>#FIXED "wert"</code></td><td>konstant: darf fehlen, sonst genau dieser Wert</td></tr>
    <tr><td><code>"wert"</code></td><td>Default-Wert, wenn das Attribut fehlt</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>Typ</th><th>Bedeutung</th><th>Beispiel</th></tr></thead>
  <tbody>
    <tr><td><code>CDATA</code></td><td>beliebiger Text</td><td><code>titel="Fahrenheit 911"</code></td></tr>
    <tr><td><code>NMTOKEN</code></td><td>ein Namens-Token: Buchstaben, Ziffern, <code>_ - . :</code>, <b>keine Leerzeichen</b></td><td><code>datei="build.xml"</code></td></tr>
    <tr><td><code>NMTOKENS</code></td><td>Liste von NMTOKEN, durch Leerzeichen getrennt</td><td><code>farben="rot gruen"</code></td></tr>
    <tr><td><code>ID</code></td><td>im <b>ganzen Dokument</b> eindeutig, beginnt mit einem Buchstaben</td><td><code>isbn="isbn-1-56592"</code></td></tr>
    <tr><td><code>IDREF</code></td><td>verweist auf eine vorhandene ID</td><td><code>verantwortlicher="A_S"</code></td></tr>
    <tr><td><code>IDREFS</code></td><td>mehrere Verweise, durch Leerzeichen getrennt</td><td><code>autoren="a1 a2"</code></td></tr>
    <tr><td><code>(a|b|c)</code></td><td>Aufzählung</td><td><code>tag (Mo|Di|Mi)</code></td></tr>
    <tr><td><code>ENTITY</code></td><td>Name einer Entität</td><td></td></tr>
  </tbody>
</table>
${falle('Eine ID darf nicht mit einer Ziffer beginnen. <code>isbn="3446..."</code> wäre als ID ungültig. Außerdem gibt es in DTDs keine Zahlentypen: Auch <code>stockwerke="3"</code> ist einfach <code>CDATA</code>.')}

<h2>ID / IDREF</h2>
${code('dtd', null, `
<!ELEMENT module (dozent*, modul*)>
<!ELEMENT dozent (#PCDATA)>
<!ATTLIST dozent doz_id ID #REQUIRED>
<!ELEMENT modul (#PCDATA)>
<!ATTLIST modul verantwortlicher IDREF #REQUIRED>`, { aus: false })}
<p>Ein <code>&lt;modul verantwortlicher="S_R"&gt;</code> ist ungültig, wenn es keine ID mit dem Wert <code>S_R</code> gibt.</p>

<h2>DTD einbinden</h2>
${code('xml', null, `
<!-- intern -->
<?xml version="1.0"?>
<!DOCTYPE dozent [
  <!ELEMENT dozent (name, vorname)>
  <!ELEMENT name (#PCDATA)>
  <!ELEMENT vorname (#PCDATA)>
]>
<dozent><name>Weiß</name><vorname>Uli</vorname></dozent>

<!-- extern -->
<!DOCTYPE dozent SYSTEM "dozent.dtd">`, { aus: false })}
${tipp('Der Name hinter <code>DOCTYPE</code> ist der Name des Wurzelelements.')}

<h2>Vorgehen im Test</h2>
<ol>
  <li>Gehe das Dokument von oben nach unten durch. Schreibe für <b>jedes</b> Element genau eine <code>&lt;!ELEMENT&gt;</code>-Zeile.</li>
  <li>Elemente mit Kindern: Reihenfolge mit <code>,</code> festlegen, Häufigkeit mit <code>? * +</code>. Bei „…“ im Beispiel ist das Element wiederholbar, also <code>*</code> oder <code>+</code>.</li>
  <li>Blätter mit Text: <code>(#PCDATA)</code>. Ohne Inhalt: <code>EMPTY</code>.</li>
  <li>Für jedes Element mit Attributen eine <code>&lt;!ATTLIST&gt;</code>-Zeile, meist <code>CDATA #REQUIRED</code>.</li>
</ol>
${code('dtd', null, `
<!ELEMENT gebaeude-uebersicht (gebaeude*)>
<!ELEMENT gebaeude EMPTY>
<!ATTLIST gebaeude
    name       CDATA #REQUIRED
    stockwerke CDATA #REQUIRED>`, { aus: false })}
${ueben(['ss14a-2', 'ss14b-2', 'ss14c-3', 'dtd-bib', 'dtd-zoo', 'dtd-idref', 'dtd-enum'])}
`,
  },
  // ───────────────────────────────────────────────────────────────
  {
    id: 'xpath', nr: 3, titel: 'XPath', kurz: 'Pfade, Achsen, Prädikate, Funktionen',
    html: `
<p class="lead">Jedes XML-Dokument ist ein <b>Baum</b>. XPath adressiert Teile davon: Es wählt Knotenmengen aus und schränkt sie mit Bedingungen ein. XPath ist auch die Grundlage für XQuery und XSLT.</p>
${tipp('In der Spielwiese und in jeder XPath-Aufgabe gibt es eine <b>Live-Vorschau</b>: Während du tippst, werden die Treffer im Datenbaum gelb markiert.')}

<h2>Aufbau eines Pfadausdrucks</h2>
<p>Ein Pfad ist eine Folge von Schritten: <code>/Schritt1/Schritt2/…/SchrittN</code>. Jeder Schritt hat die Form</p>
<pre><code><b>Achse</b>::<b>Knotentest</b>[<b>Prädikat</b>]</code></pre>
<p>Abarbeitung: Start ist der Wurzelknoten. Jeder Schritt geht vom aktuellen Kontext über die Achse, filtert nach dem Knotentest und optional nach dem Prädikat. Die entstehende Knotenmenge ist der Kontext für den nächsten Schritt.</p>

<h2>Achsen</h2>
<ul class="axes">
  <li><code>child::</code> direkte Kinder (Standard)</li>
  <li><code>descendant::</code> alle Nachfahren</li>
  <li><code>descendant-or-self::</code> Nachfahren + selbst</li>
  <li><code>parent::</code> Elternknoten</li>
  <li><code>ancestor::</code> alle Vorfahren</li>
  <li><code>ancestor-or-self::</code> Vorfahren + selbst</li>
  <li><code>following-sibling::</code> Geschwister danach</li>
  <li><code>preceding-sibling::</code> Geschwister davor</li>
  <li><code>following::</code> alles danach (ohne Nachfahren)</li>
  <li><code>preceding::</code> alles davor (ohne Vorfahren)</li>
  <li><code>attribute::</code> Attribute</li>
  <li><code>self::</code> der Knoten selbst</li>
</ul>

<h2>Knotentests</h2>
<table>
  <tbody>
    <tr><td><code>Tier</code></td><td>Elemente mit genau diesem Namen (Groß/Klein beachten!)</td></tr>
    <tr><td><code>*</code></td><td>alle Elementknoten</td></tr>
    <tr><td><code>text()</code></td><td>Textknoten</td></tr>
    <tr><td><code>node()</code></td><td>alle Knoten (Elemente + Text)</td></tr>
  </tbody>
</table>

<h2>Abkürzungen</h2>
<table>
  <thead><tr><th>kurz</th><th>lang</th><th>Bedeutung</th></tr></thead>
  <tbody>
    <tr><td><code>Tier</code></td><td><code>child::Tier</code></td><td>Kinder namens Tier</td></tr>
    <tr><td><code>.</code></td><td><code>self::node()</code></td><td>aktueller Knoten</td></tr>
    <tr><td><code>..</code></td><td><code>parent::node()</code></td><td>Elternknoten</td></tr>
    <tr><td><code>@art</code></td><td><code>attribute::art</code></td><td>Attribut art</td></tr>
    <tr><td><code>@*</code></td><td><code>attribute::*</code></td><td>alle Attribute</td></tr>
    <tr><td><code>//</code></td><td><code>/descendant-or-self::node()/</code></td><td>beliebig tief</td></tr>
  </tbody>
</table>

<h2>Beispiele am Zoo</h2>
<div class="example">
${code('xpath', 'zoo.xml', `/descendant::Pfleger`)}
${code('xpath', 'zoo.xml', `//Gehege/Ort`)}
${code('xpath', 'zoo.xml', `//Tier/*`)}
${code('xpath', 'zoo.xml', `//Ort/parent::*`)}
${code('xpath', 'zoo.xml', `//Frei/parent::Pfleger`)}
${code('xpath', 'zoo.xml', `//Aquarium/following-sibling::Pfleger/Frei/@tag`)}
</div>

<h2>Prädikate <code>[…]</code></h2>
<p>Prädikate schränken die Knotenmenge eines Schritts ein. Im Prädikat ist der <b>aktuelle Knoten der Kontext</b>.</p>
${code('xpath', 'zoo.xml', `//Frei[@tag='Do']/..`)}
${code('xpath', 'zoo.xml', `//Tier[*/Ort/text()='Aquahouse']`)}
${code('xpath', 'zoo.xml', `//Tier[@gewicht >= 50 and @gewicht <= 400]`)}
${code('xpath', 'zoo.xml', `//Tier/Pfleger[1]`)}
<p>Eine <b>Zahl</b> im Prädikat bedeutet Position. Die Zählung beginnt bei <b>1</b>! <code>[1]</code> ist dasselbe wie <code>[position()=1]</code>.</p>
${falle('<code>//Tier/Pfleger[1]</code> liefert den ersten Pfleger <i>jedes</i> Tiers. <code>(//Tier/Pfleger)[1]</code> mit Klammern liefert nur den allerersten Pfleger insgesamt.')}

<h3>Vergleiche mit Knotenmengen sind existenziell</h3>
<p><code>//buch[autoren/autor='Peter Lockemann']</code> ist wahr, wenn <b>mindestens ein</b> Autor so heißt. Deshalb ist auch <code>//country[@car_code = //river[name='Donau']/located/@country]</code> ein „Join“: Der car_code muss in der Menge vorkommen.</p>
${code('xpath', 'bibliothek.xml', `//buch[autoren/autor='Peter Lockemann']/titel`)}

<h3>Mehrere Bedingungen für <i>dasselbe</i> Element</h3>
${code('xpath', 'hochschule.xml', `//gebaeude[.//raum[typ='Vorlesungssaal' and quadratmeter >= 100]]/bezeichnung`)}
${falle('<code>//gebaeude[.//raum/typ=\'Vorlesungssaal\' and .//raum/quadratmeter &gt;= 100]</code> ist <b>falsch</b>. Die beiden Bedingungen dürfen dann von <i>verschiedenen</i> Räumen erfüllt werden.')}

<h3>Relativ vs. absolut im Prädikat</h3>
${code('xpath', 'hochschule.xml', `//gebaeude[count(.//raum) >= 10]/bezeichnung`)}
${falle('<code>count(//raum)</code> im Prädikat zählt <b>alle</b> Räume des Dokuments, weil <code>//</code> wieder bei der Wurzel beginnt. Für „unterhalb des aktuellen Knotens“ brauchst du <code>.//raum</code>.')}

<h2>Funktionen und Operatoren</h2>
<table>
  <thead><tr><th>Funktion</th><th>Bedeutung</th></tr></thead>
  <tbody>
    <tr><td><code>count(menge)</code></td><td>Anzahl der Knoten</td></tr>
    <tr><td><code>sum(menge)</code></td><td>Summe der Zahlenwerte</td></tr>
    <tr><td><code>last()</code></td><td>Position des letzten Elements</td></tr>
    <tr><td><code>position()</code></td><td>Position im Kontext</td></tr>
    <tr><td><code>name()</code></td><td>Name des Knotens</td></tr>
    <tr><td><code>not(x)</code></td><td>Negation (<code>not(Frei)</code> = „hat kein Frei-Kind“)</td></tr>
    <tr><td><code>contains(s1, s2)</code></td><td>kommt s2 in s1 vor?</td></tr>
    <tr><td><code>starts-with(s1, s2)</code></td><td>beginnt s1 mit s2?</td></tr>
    <tr><td><code>round(x)</code></td><td>runden</td></tr>
    <tr><td><code>+ - * div mod</code></td><td>Rechnen: geteilt heißt <code>div</code>!</td></tr>
    <tr><td><code>= != &lt; &lt;= &gt; &gt;=</code>, <code>and</code>, <code>or</code></td><td>Vergleiche und Logik</td></tr>
  </tbody>
</table>
${code('xpath', 'zoo.xml', `//Tier[last() - 1]/@art`)}
${code('xpath', 'zoo.xml', `//Tier[position() mod 2 = 1]/@art`)}
${code('xpath', 'zoo.xml', `//Tier[count(Pfleger) > 1]/@art`)}
${code('xpath', 'zoo.xml', `count(//Tier)`)}
${code('xpath', 'zoo.xml', `//Tier[@art='Delphin']/@gewicht * 2`)}
${code('xpath', 'zoo.xml', `//Pfleger[not(Frei)]/text()`)}
${code('xpath', 'hochschule.xml', `sum(//raum[typ='Poolraum']/arbeitsplaetze)`)}

<h2>Was soll ausgegeben werden?</h2>
<table>
  <thead><tr><th>Ausdruck</th><th>Ergebnis</th></tr></thead>
  <tbody>
    <tr><td><code>//buch/titel</code></td><td>Elemente: <code>&lt;titel&gt;…&lt;/titel&gt;</code></td></tr>
    <tr><td><code>//buch/titel/text()</code></td><td>nur der Text</td></tr>
    <tr><td><code>//flughafen/@iata-code</code></td><td>Attributknoten <code>iata-code="FRA"</code></td></tr>
    <tr><td><code>count(…)</code>, <code>sum(…)</code></td><td>eine Zahl</td></tr>
  </tbody>
</table>
${klausur('Die Fragen sagen dir, was ausgegeben werden soll: „Ausgabe: Titel der Bücher“ heißt <code>…/titel/text()</code> oder <code>…/titel</code>. „Wie viele…?“ heißt <code>count()</code>, „Wie viel insgesamt…?“ heißt <code>sum()</code>. Der Input der Frage ist <u>unterstrichen</u>, genau diese Werte kommen in dein Prädikat.')}
${falle('Stringvergleiche müssen exakt passen. Im Dokument steht <code>Buero</code>, nicht <code>Büro</code>, und <code>Moltkestrasse 30</code> statt <code>Moltkestraße</code>. Bei Teilstrings hilft <code>contains()</code>.')}
${ueben(['zoo-1', 'zoo-6', 'zoo-11', 'ws13a-1-1', 'ss14a-1-c', 'ss14c-1-c', 'ss16a-1-b', 'mon-2'])}
`,
  },
  // ───────────────────────────────────────────────────────────────
  {
    id: 'xquery', nr: 4, titel: 'XQuery', kurz: 'FLWOR, Konstruktoren, distinct-values, Joins, Aggregation',
    html: `
<p class="lead">XQuery ist der W3C-Standard für Abfragen auf XML: <b>Input XML, Output XML</b>. Es baut auf XPath auf und kann außerdem mehrere Dokumente verbinden (Joins), gruppieren, aggregieren, sortieren und rechnen.</p>

<h2>FLWOR</h2>
<table>
  <tbody>
    <tr><td><code><b>F</b>or $x in …</code></td><td>iteriert über eine Sequenz (mehrfach möglich: verschachtelte Schleife)</td></tr>
    <tr><td><code><b>L</b>et $y := …</code></td><td>Zuweisung, <b>keine</b> Schleife</td></tr>
    <tr><td><code><b>W</b>here …</code></td><td>Filter</td></tr>
    <tr><td><code><b>O</b>rder by … [descending]</code></td><td>Sortierung</td></tr>
    <tr><td><code><b>R</b>eturn …</code></td><td>Ergebnis pro Durchlauf</td></tr>
  </tbody>
</table>
${code('xquery', null, `
for $c in doc("laender.xml")/Laender/Land
let $name := $c/Name/text()
let $einwohner := xs:integer($c/Einwohner/text())
where $einwohner > 100000000
order by $einwohner descending
return <country id="{$c/@id}">
         <population>{$einwohner}</population>
         <name>{$name}</name>
       </country>`)}
${tipp('Mit <code>doc("datei.xml")</code> öffnest du ein Dokument. In dieser Lernumgebung findet <code>doc()</code> alle Dateien aus <code>daten/</code>: bibliothek.xml, flughaefen.xml, hochschule.xml, zoo.xml, laender.xml, staedte.xml, mondial.xml.')}

<h2>Elementkonstruktoren und <code>{ }</code></h2>
<p>Im XML-Teil schreibst du Tags direkt. Geschweifte Klammern <code>{ … }</code> wechseln zurück zu XQuery.</p>
${code('xquery', null, `
<Autoren>{
  for $a in distinct-values(doc("bibliothek.xml")//autor)
  order by $a
  return <Autor>{$a}</Autor>
}</Autoren>`)}
<ul>
  <li><b>Wurzelelement außen:</b> <code>&lt;Autoren&gt;{ for … }&lt;/Autoren&gt;</code> ergibt ein Wurzelelement mit vielen Kindern.</li>
  <li><b>Attribut berechnen:</b> <code>&lt;gebaeude name="{$g/bezeichnung}"/&gt;</code>. Ein Element im Attribut wird automatisch zu seinem Text.</li>
  <li><code>{$b/titel}</code> fügt das <i>Element</i> ein, <code>{$b/titel/text()}</code> bzw. <code>{data($b/titel)}</code> nur den Text.</li>
</ul>
${falle('<code>&lt;Autor&gt;$a&lt;/Autor&gt;</code> ohne geschweifte Klammern gibt wörtlich „$a“ aus.')}
${falle('Ein Attributknoten im Elementinhalt wird zum Attribut des neuen Elements. <code>&lt;x&gt;{$f/@iata-code}&lt;/x&gt;</code> ergibt <code>&lt;x iata-code="FRA"/&gt;</code>. Für den Wert brauchst du <code>{data($f/@iata-code)}</code> oder <code>{string($f/@iata-code)}</code>.')}

<h2>Duplikate entfernen</h2>
${code('xquery', null, `
for $c in distinct-values((1, 1, 2, 3, 3))
return <x>{$c}</x>`)}
${falle('<code>distinct-values</code> liefert <b>atomare Werte</b> (Strings/Zahlen), keine Knoten. <code>$v/name</code> o. ä. geht danach nicht mehr. Für Gruppierungen suchst du die Knoten zu jedem Wert erneut: <code>//buch[verlag = $v]</code>.')}

<h2>Sortieren und Typen</h2>
<p>Werte aus dem Dokument sind zunächst <b>Text</b>. Für numerische Vergleiche und Sortierungen wandelst du sie um:</p>
${code('xquery', null, `
for $f in doc("flughaefen.xml")//flughafen
where xs:float($f/position/@breite) > 0
order by xs:integer($f/terminals) descending, $f/name
return <f name="{$f/name}" terminals="{$f/terminals}"/>`)}
<table>
  <tbody>
    <tr><td><code>xs:integer(…)</code>, <code>xs:float(…)</code>, <code>xs:double(…)</code>, <code>xs:decimal(…)</code></td><td>Zahlen</td></tr>
    <tr><td><code>xs:string(…)</code>, <code>string(…)</code>, <code>data(…)</code></td><td>Text bzw. Wert</td></tr>
    <tr><td><code>xs:date("2024-01-31")</code></td><td>Datum</td></tr>
  </tbody>
</table>
${falle('Ohne Umwandlung sortiert <code>order by</code> als Text: "10" kommt vor "9". Und <code>sum()</code> über Text rechnet mit <code>xs:double</code> und gibt dann z. B. <code>9.771608E6</code> aus.')}

<h2>Verschachtelte Schleifen</h2>
${code('xquery', null, `
for $c in ("a", "b")
for $d in (1, 2)
return <x>{$c}/{$d}</x>`)}
${code('xquery', null, `
for $g in doc("hochschule.xml")//gebaeude
return <gebaeude name="{$g/bezeichnung}">{
  for $s in $g/geschoss
  return <geschoss nr="{$s/@stockwerk}" raeume="{count($s/raum)}"/>
}</gebaeude>`)}

<h2>Aggregation</h2>
${code('xquery', null, `
let $staedte := doc("staedte.xml")//Stadt[@laendercode = "F"]
let $anzahl := sum(for $s in $staedte return xs:integer($s/Einwohner/text()))
return <stadtbewohner>{$anzahl}</stadtbewohner>`)}
<p><code>count()</code>, <code>sum()</code>, <code>avg()</code>, <code>min()</code>, <code>max()</code> arbeiten auf Sequenzen.</p>

<h2>Gruppieren (Muster)</h2>
${code('xquery', null, `
<verlage>{
  for $v in distinct-values(doc("bibliothek.xml")//verlag)
  let $buecher := doc("bibliothek.xml")//buch[verlag = $v]
  order by $v
  return <verlag name="{$v}" anzahl="{count($buecher)}"/>
}</verlage>`)}

<h2>Joins über mehrere Dokumente</h2>
${code('xquery', null, `
for $s in doc("staedte.xml")//Stadt
let $land := doc("laender.xml")//Land[@id = $s/@laendercode]
where xs:integer($s/Einwohner) > 2000000
return <city name="{$s/Name}" country="{$land/Name}"/>`)}

<h2>if-then-else</h2>
${code('xquery', null, `
for $f in doc("flughaefen.xml")//flughafen
return <flughafen code="{$f/@iata-code}"
         kategorie="{if (xs:integer($f/terminals) >= 3) then 'gross' else 'klein'}"/>`)}
${falle('Das <code>else</code> ist Pflicht. Wenn nichts zurückkommen soll: <code>else ()</code>.')}

<h2>Wichtige Funktionen</h2>
<table>
  <tbody>
    <tr><td>Zahlen</td><td><code>abs round ceiling floor</code></td></tr>
    <tr><td>Strings</td><td><code>concat contains starts-with upper-case lower-case substring substring-before substring-after replace tokenize string-join string-length normalize-space compare</code></td></tr>
    <tr><td>Aggregate</td><td><code>count sum avg min max</code></td></tr>
    <tr><td>Sonstige</td><td><code>distinct-values exists empty doc data string not</code></td></tr>
  </tbody>
</table>
${code('xquery', null, `
for $b in doc("bibliothek.xml")//buch
order by xs:integer($b/erscheinungsjahr)
return <buch jahr="{$b/erscheinungsjahr}" autoren="{string-join($b/autoren/autor, ', ')}"/>`)}

<h2>Eigene Funktionen</h2>
${code('xquery', null, `
(: das hier ist ein XQuery-Kommentar :)
declare function local:square($a as xs:integer) as xs:integer {
  let $c := $a * $a
  return $c
};
for $i in (1 to 5)
return <x input="{$i}" square="{local:square($i)}"/>`)}
${falle('Präfix <code>local:</code> und das <b>Semikolon</b> nach der schließenden Klammer nicht vergessen. Deklarationen stehen vor der eigentlichen Abfrage.')}
${klausur('Typisch ist: „Erstelle ein XQuery-Statement, das aus dem Dokument in Anhang A eine Ausgabe wie in Anhang B erzeugt.“ Vorgehen: (1) Wurzelelement der Ausgabe außen hinschreiben. (2) Überlegen, worüber iteriert wird: Ein Ausgabe-Element entspricht einem <code>for</code>-Durchlauf. (3) Filter in <code>where</code>, Sortierung in <code>order by</code>. (4) <code>return</code>-Element genau wie im Anhang nachbauen, Attribute mit <code>"{…}"</code>.')}
${ueben(['ws13a-3', 'ws13b-2', 'ss14c-2', 'ss16a-2', 'xq-4', 'xq-3', 'xq-9'])}
`,
  },
  // ───────────────────────────────────────────────────────────────
  {
    id: 'update', nr: 5, titel: 'XQuery Update', kurz: 'insert, replace, delete, rename, copy/modify',
    html: `
<p class="lead">Mit der <b>XQuery Update Facility (XQUF)</b> änderst du XML-Dokumente. In dieser Lernumgebung wirken Updates immer auf eine <b>Kopie</b>. Die Daten bleiben unverändert, und du siehst danach, wie das Dokument aussehen würde.</p>

<h2>Einfügen</h2>
${code('update', 'laender.xml', `
insert node <Land id="KF">
              <Name>Konfuzien</Name>
              <Hauptstadt>Konfusion City</Hauptstadt>
              <Einwohner>-7</Einwohner>
            </Land>
after doc("laender.xml")//Land[@id="AL"]`)}
<p>Positionen: <code>into</code> · <code>as first into</code> · <code>as last into</code> · <code>before</code> · <code>after</code></p>
${code('update', 'laender.xml', `insert node attribute established {"2020"} into doc("laender.xml")//Land[@id="AL"]`)}

<h2>Ersetzen</h2>
${code('update', 'laender.xml', `
replace node doc("laender.xml")//Land[@id="AND"]/Einwohner
with <Einwohner>66</Einwohner>`)}
${code('update', 'laender.xml', `replace value of node doc("laender.xml")//Land[@id="AND"]/Einwohner with 67`)}
<p><code>replace node</code> tauscht den ganzen Knoten aus. <code>replace value of node</code> ändert nur den Inhalt, das funktioniert auch bei Attributen: <code>…/@established</code>.</p>

<h2>Löschen und Umbenennen</h2>
${code('update', 'laender.xml', `delete node doc("laender.xml")//Land[@id="V"]`)}
${code('update', 'laender.xml', `
for $co in doc("laender.xml")//Land
return rename node $co as "Staat"`)}
${falle('<code>rename node</code> nimmt immer nur <b>einen</b> Knoten. Für mehrere brauchst du die <code>for</code>-Schleife.')}

<h2>copy / modify / return</h2>
<p>So veränderst du eine Kopie und gibst sie zurück, das Original bleibt unberührt. Mehrere Operationen trennst du mit Kommas.</p>
${code('xquery', null, `
copy $c := <Kurs>
             <Title>Datenbanken I</Title>
             <Dozent>Robert Senger</Dozent>
           </Kurs>
modify (
  delete node $c/Title,
  insert node <Titel>DB II</Titel> before $c/Dozent,
  replace value of node $c/Dozent with 'Andreas Schmidt',
  insert node <SWS>4</SWS> into $c
)
return $c`)}
${tipp('In Oxygen muss XQuery Update erst aktiviert werden (Anleitung in der Folie). BaseX kann es von Haus aus.')}
${ueben(['upd-1', 'upd-2', 'upd-3', 'upd-4', 'upd-5', 'upd-6'])}
`,
  },
  // ───────────────────────────────────────────────────────────────
  {
    id: 'sqlx', nr: 6, titel: 'SQLX (SQL/XML)', kurz: 'XMLElement, XMLAttributes, XMLForest, XMLAgg',
    html: `
<p class="lead"><b>SQLX</b> (SQL/XML) erzeugt XML aus <b>relationalen</b> Daten, also Tabellen → XML. Die Funktionen werden direkt in der SELECT-Liste verwendet.</p>
${tipp('SQLX läuft nur mit Oracle. Startest du die Datenbank mit <code>./oracle.sh start</code> (Windows: <code>.\\oracle.ps1 start</code>), führt die Lernumgebung SQLX aus und prüft es. Ohne Oracle vergleichst du deine Lösung selbst mit der Musterlösung.')}

<h2>Die Bausteine</h2>
<table>
  <thead><tr><th>Funktion</th><th>macht</th></tr></thead>
  <tbody>
    <tr><td><code>XMLElement("name", inhalt, …)</code></td><td>ein Element. Inhalt: Spalten, Texte, weitere XMLElements</td></tr>
    <tr><td><code>XMLAttributes(spalte as "name", …)</code></td><td>Attribute. Steht als <b>erstes</b> Argument im XMLElement</td></tr>
    <tr><td><code>XMLForest(sp1 as "a", sp2 as "b")</code></td><td>pro Spalte ein Element (NULL-Spalten fallen weg)</td></tr>
    <tr><td><code>XMLAgg(xml [order by …])</code></td><td><b>Aggregatfunktion</b>: fasst XML aus vielen Zeilen zusammen</td></tr>
    <tr><td><code>XMLConcat(xml1, xml2)</code></td><td>hängt XML-Werte <i>einer</i> Zeile hintereinander</td></tr>
    <tr><td><code>XMLRoot(xml, version '1.0')</code></td><td>XML-Prolog <code>&lt;?xml version="1.0"?&gt;</code></td></tr>
  </tbody>
</table>
${falle('Elementnamen in <b>doppelte</b> Anführungszeichen setzen: <code>"buch"</code>. Ohne Anführungszeichen macht Oracle daraus <code>BUCH</code>. Einfache Anführungszeichen sind in SQL String-Literale, also Textinhalt.')}

<h2>Eine Zeile pro Datensatz</h2>
${code('sqlx', null, `
select XMLElement("buch",
         XMLAttributes(b.isbn as "isbn"),
         XMLElement("title", b.titel))
from buch b`)}
<pre><code>&lt;buch isbn="13455522"&gt;&lt;title&gt;Datenbanken und XML&lt;/title&gt;&lt;/buch&gt;     ← Zeile 1
&lt;buch isbn="24325662"&gt;&lt;title&gt;Datenbanken - Konzepte …&lt;/title&gt;&lt;/buch&gt; ← Zeile 2 …</code></pre>

<h2>Alles in einem Wurzelelement: XMLAgg</h2>
${code('sqlx', null, `
select XMLElement("buecher",
         XMLAgg(
           XMLElement("buch",
             XMLAttributes(b.isbn as "isbn"),
             XMLElement("title", b.titel))
           order by b.isbn))
from buch b`)}
${tipp('Das Muster für die Klausur: <code>XMLElement("wurzel", XMLAgg(XMLElement("zeile", …)))</code>. Ohne XMLAgg bekommst du eine Wurzel pro Zeile.')}

<h2>XMLForest</h2>
${code('sqlx', null, `
select XMLElement("buch",
         XMLForest(b.titel as "titel", v.name as "verlag"))
from buch b join verlag v on b.verlag_fk = v.id`)}

<h2>Gruppieren</h2>
${code('sqlx', null, `
select XMLElement("verlag",
         XMLAttributes(v.name as "name"),
         XMLAgg(XMLElement("titel", b.titel) order by b.titel))
from verlag v join buch b on b.verlag_fk = v.id
group by v.name`)}
<p>Mit <code>group by</code> entsteht eine Zeile pro Verlag. XMLAgg sammelt dabei die Titel der Gruppe.</p>

<h2>Zwei Ebenen: Unterabfrage</h2>
${code('sqlx', null, `
select XMLElement("verlage",
         XMLAgg(
           XMLElement("verlag",
             XMLAttributes(v.name as "name"),
             (select XMLAgg(XMLElement("titel", b.titel))
              from buch b where b.verlag_fk = v.id))))
from verlag v`)}
${klausur('„Erstelle ein SQLX-Statement, das auf Basis der Tabelle in Anhang B die Ausgabe aus Anhang C erzeugt.“ Vorgehen: Wurzel = äußeres XMLElement + XMLAgg. Wiederholtes Element = inneres XMLElement. Attribute = XMLAttributes mit <code>as "name"</code>. Kindelemente = weitere XMLElement oder XMLForest.')}
${ueben(['ws13a-2', 'ws13b-3', 'sqlx-1', 'sqlx-2', 'sqlx-3', 'sqlx-4', 'sqlx-5'])}
`,
  },
  // ───────────────────────────────────────────────────────────────
  {
    id: 'oracle', nr: 7, titel: 'XMLType & XQuery in Oracle', kurz: 'XML in der DB speichern und abfragen',
    html: `
<p class="lead">Oracle kann XML in Spalten vom Typ <b>XMLType</b> speichern und mit XPath/XQuery abfragen. Das ist die Gegenrichtung zu SQLX: <b>XML in der Datenbank</b>.</p>

<h2>Tabelle und Einfügen</h2>
${code('sqlx', null, `
create table flughafen_xml (
  iata    char(3) primary key,
  content xmltype
);

insert into flughafen_xml values ('STR', XMLType(
  '<flughafen iata-code="STR"><name>Stuttgart</name><terminals>2</terminals></flughafen>'));`, { aus: false })}

<h2>Abfragen: klassische Funktionen</h2>
<table>
  <thead><tr><th>Funktion</th><th>liefert</th></tr></thead>
  <tbody>
    <tr><td><code>extract(xml, 'xpath')</code></td><td>XML-Fragment (XMLType)</td></tr>
    <tr><td><code>extractValue(xml, 'xpath')</code></td><td>skalaren Wert (Text/Zahl). Der Pfad muss genau <b>einen</b> Knoten treffen</td></tr>
    <tr><td><code>existsNode(xml, 'xpath')</code></td><td>1, wenn der Pfad etwas findet, sonst 0</td></tr>
  </tbody>
</table>
${code('sqlx', null, `
select extractValue(f.content, '/flughafen/position/@hoehe') as hoehe
from flughafen_xml f
where f.iata = 'FRA'`)}
${code('sqlx', null, `
select f.iata
from flughafen_xml f
where existsNode(f.content, '/flughafen[terminals >= 3]') = 1`)}

<h2>Abfragen: SQL/XML-Standard</h2>
<table>
  <tbody>
    <tr><td><code>XMLQuery('xquery' passing spalte returning content)</code></td><td>XQuery auf einer Spalte ausführen</td></tr>
    <tr><td><code>XMLExists('xpath' passing spalte)</code></td><td>Bedingung im WHERE</td></tr>
    <tr><td><code>XMLTable('pfad' passing spalte columns …)</code></td><td>XML → relationale Zeilen und Spalten</td></tr>
    <tr><td><code>XMLCast(xml as typ)</code></td><td>XML-Wert in SQL-Typ umwandeln</td></tr>
  </tbody>
</table>
${code('sqlx', null, `
select XMLQuery('for $p in /flughafen/passagiere
                 where $p/@jahr > 2014
                 return $p'
                passing f.content returning content)
from flughafen_xml f
where f.iata = 'FRA'`)}
${code('sqlx', null, `
select f.iata, x.name, x.terminals
from flughafen_xml f,
     XMLTable('/flughafen' passing f.content
              columns name      varchar2(40) path 'name',
                      terminals number       path 'terminals') x`)}
${tipp('Der Wert hinter <code>passing</code> ist der Kontextknoten. Der Pfad beginnt also beim Wurzelelement der gespeicherten Zeile, hier <code>/flughafen</code>.')}
${ueben(['ora-1', 'ora-2', 'ora-3', 'ora-4', 'ora-5'])}
`,
  },
];

// ───────────────────────────────────────────────────────────────
export const SPICKZETTEL = `
<div class="cheat">
<section><h2>XPath – Schritte</h2>
<pre>/Achse::Knotentest[Prädikat]/…</pre>
<table>
<tr><td><code>x</code></td><td>child::x</td></tr>
<tr><td><code>//x</code></td><td>beliebig tief</td></tr>
<tr><td><code>.</code> / <code>..</code></td><td>self / parent</td></tr>
<tr><td><code>@a</code>, <code>@*</code></td><td>Attribut(e)</td></tr>
<tr><td><code>*</code>, <code>text()</code>, <code>node()</code></td><td>Knotentests</td></tr>
<tr><td><code>[1]</code>, <code>[last()]</code></td><td>Position (ab 1!)</td></tr>
<tr><td><code>[a='x' and b&gt;3]</code></td><td>Bedingungen</td></tr>
<tr><td><code>[not(x)]</code></td><td>hat kein x</td></tr>
<tr><td><code>[count(.//x) &gt;= 10]</code></td><td>Punkt = relativ!</td></tr>
</table>
<p class="small">Achsen: child, descendant(-or-self), parent, ancestor(-or-self), following(-sibling), preceding(-sibling), attribute, self</p>
</section>
<section><h2>XPath – Funktionen</h2>
<table>
<tr><td><code>count() sum()</code></td><td>Anzahl, Summe</td></tr>
<tr><td><code>contains(s1, s2)</code></td><td>s2 in s1?</td></tr>
<tr><td><code>starts-with(s1, s2)</code></td><td>Präfix</td></tr>
<tr><td><code>position() last()</code></td><td>Positionen</td></tr>
<tr><td><code>name()</code></td><td>Knotenname</td></tr>
<tr><td><code>+ - * div mod</code></td><td>Rechnen</td></tr>
</table>
<p class="small">Vergleich mit Knotenmenge = „mindestens einer“.</p>
</section>
<section><h2>XQuery – FLWOR</h2>
<pre>&lt;wurzel&gt;{
  for $x in doc("d.xml")//elem
  let $n := count($x/kind)
  where xs:integer($x/zahl) &gt; 5
  order by $x/name descending
  return &lt;e a="{$x/@id}"&gt;{data($x/name)}&lt;/e&gt;
}&lt;/wurzel&gt;</pre>
<table>
<tr><td><code>distinct-values(…)</code></td><td>Duplikate weg → Werte!</td></tr>
<tr><td><code>xs:integer xs:float</code></td><td>vor Vergleich/Sort/sum</td></tr>
<tr><td><code>string-join(seq, ", ")</code></td><td>verbinden</td></tr>
<tr><td><code>if (…) then … else …</code></td><td>else Pflicht</td></tr>
</table>
</section>
<section><h2>XQuery – Muster</h2>
<pre>(: Gruppieren :)
for $v in distinct-values(//buch/verlag)
return &lt;v n="{$v}" c="{count(//buch[verlag=$v])}"/&gt;

(: Join :)
for $s in doc("staedte.xml")//Stadt
let $l := doc("laender.xml")//Land[@id=$s/@laendercode]
return &lt;c s="{$s/Name}" l="{$l/Name}"/&gt;

(: Funktion :)
declare function local:f($a as xs:integer) as xs:integer {
  $a * 2
};</pre>
</section>
<section><h2>XQuery Update</h2>
<pre>insert node &lt;x/&gt; into|as first into|as last into|before|after ziel
insert node attribute a {"v"} into ziel
replace node ziel with &lt;neu/&gt;
replace value of node ziel with "wert"
delete node ziel
rename node ziel as "neu"
copy $c := … modify ( op, op ) return $c</pre>
</section>
<section><h2>DTD</h2>
<pre>&lt;!ELEMENT a (b, c?, (d | e)*, f+)&gt;
&lt;!ELEMENT b (#PCDATA)&gt;
&lt;!ELEMENT m (#PCDATA | i | f)*&gt;
&lt;!ELEMENT leer EMPTY&gt;
&lt;!ATTLIST a
   id   ID      #REQUIRED
   ref  IDREF   #IMPLIED
   tag  (Mo|Di) "Mo"
   hs   CDATA   #FIXED "HKA"&gt;</pre>
<table>
<tr><td><code>? * +</code></td><td>0–1, 0–n, 1–n</td></tr>
<tr><td><code>, |</code></td><td>Sequenz, Alternative</td></tr>
<tr><td>Typen</td><td>CDATA NMTOKEN(S) ID IDREF(S) ENTITY (a|b)</td></tr>
</table>
</section>
<section><h2>SQLX</h2>
<pre>select XMLElement("wurzel",
         XMLAgg(
           XMLElement("zeile",
             XMLAttributes(t.id as "id"),
             XMLElement("name", t.name),
             XMLForest(t.a as "a", t.b as "b"))
           order by t.name))
from tabelle t</pre>
<p class="small">XMLAgg = Aggregat (über Zeilen) · XMLConcat = innerhalb einer Zeile · XMLRoot(x, version '1.0') = Prolog · Namen in "doppelten" Anführungszeichen.</p>
</section>
<section><h2>Oracle XMLType</h2>
<pre>extractValue(spalte, '/a/b/@c')
extract(spalte, '/a/b')
existsNode(spalte, '/a[b&gt;3]') = 1
XMLQuery('…' passing spalte returning content)
XMLExists('/a[b&gt;3]' passing spalte)
XMLTable('/a' passing spalte
  columns x varchar2(20) path 'b')</pre>
</section>
<section><h2>Grundlagen</h2>
<table>
<tr><td>wohlgeformt</td><td>1 Wurzel, Tags passend geschlossen und verschachtelt, Attribute in "…"</td></tr>
<tr><td>gültig</td><td>wohlgeformt + entspricht DTD/Schema</td></tr>
<tr><td>Entitäten</td><td>&amp;lt; &amp;gt; &amp;amp; &amp;apos; &amp;quot;</td></tr>
<tr><td>CDATA</td><td>&lt;![CDATA[ … ]]&gt; wird nicht geparst</td></tr>
<tr><td>Schema vs DTD</td><td>XML-Syntax, Datentypen, Wertebereiche, Namensräume, Typableitung</td></tr>
</table>
</section>
</div>`;

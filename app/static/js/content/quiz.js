// Quizfragen: { thema, frage, optionen: [..], richtig: index, erklaerung }
export const QUIZ = [
  // Grundlagen
  { thema: 'grundlagen', frage: 'Wann ist ein XML-Dokument <b>wohlgeformt</b>?', optionen: [
    'Wenn es zu einer DTD passt',
    'Wenn es genau ein Wurzelelement hat, alle Tags korrekt geschlossen und verschachtelt sind und Attributwerte in Anführungszeichen stehen',
    'Wenn es eine XML-Deklaration <code>&lt;?xml …?&gt;</code> hat',
    'Wenn es keine Attribute enthält'], richtig: 1,
    erklaerung: 'Wohlgeformtheit betrifft nur die Syntax. Die Prüfung gegen eine DTD/ein Schema heißt <i>gültig</i>.' },
  { thema: 'grundlagen', frage: 'Welche Aussage stimmt?', optionen: [
    'Jedes wohlgeformte Dokument ist gültig',
    'Jedes gültige Dokument ist wohlgeformt',
    'Gültig und wohlgeformt bedeuten dasselbe',
    'Ein gültiges Dokument braucht keine Wurzel'], richtig: 1,
    erklaerung: 'Gültig = wohlgeformt <b>und</b> konform zur Grammatik.' },
  { thema: 'grundlagen', frage: 'Ist <code>&lt;a&gt;&lt;b&gt;x&lt;/a&gt;&lt;/b&gt;</code> wohlgeformt?', optionen: [
    'Ja', 'Nein, die Tags sind falsch verschachtelt', 'Nein, weil a kein Attribut hat', 'Nur mit DTD'], richtig: 1,
    erklaerung: 'Das innere Element b muss vor a geschlossen werden.' },
  { thema: 'grundlagen', frage: 'Wie schreibt man das Zeichen <code>&lt;</code> im Textinhalt eines Elements?', optionen: [
    '<code>\\&lt;</code>', '<code>&amp;lt;</code>', '<code>&amp;less;</code>', 'Es ist im Text erlaubt'], richtig: 1,
    erklaerung: 'Vordefinierte Entitäten: &amp;lt; &amp;gt; &amp;amp; &amp;apos; &amp;quot;' },
  { thema: 'grundlagen', frage: 'Was gilt für einen <code>&lt;![CDATA[ … ]]&gt;</code>-Abschnitt?', optionen: [
    'Er wird vom Parser nicht interpretiert, nur <code>]]&gt;</code> ist verboten',
    'Er enthält die DTD',
    'Er ist ein Kommentar und wird entfernt',
    'Er darf nur Zahlen enthalten'], richtig: 0, erklaerung: 'Ideal für Code mit &lt; und &amp;.' },
  { thema: 'grundlagen', frage: 'Welcher ist <b>kein</b> Vorteil von XML-Schema gegenüber DTDs?', optionen: [
    'Echte Datentypen wie xs:integer, xs:date',
    'Ist selbst ein XML-Dokument',
    'Wertebereiche einschränkbar (min/max, Muster)',
    'Kann Entitäten definieren'], richtig: 3,
    erklaerung: 'Entitäten gibt es nur in DTDs. XML-Schema bietet Datentypen, XML-Syntax, Wertebereiche, Namensräume und Typableitung.' },
  { thema: 'grundlagen', frage: 'Ein Wiki-Artikel mit Metadaten-Block und Fließtext mit <code>&lt;em&gt;</code> und <code>&lt;link&gt;</code> ist …', optionen: [
    'datenzentriert', 'dokumentzentriert', 'semistrukturiert', 'relational'], richtig: 2,
    erklaerung: 'Mischung aus strukturierten Daten (Meta) und Text = semistrukturiert.' },
  // DTD
  { thema: 'dtd', frage: 'Was bedeutet <code>&lt;!ELEMENT a (b, c+, d?)&gt;</code>?', optionen: [
    'b, c, d in beliebiger Reihenfolge',
    'genau ein b, dann mindestens ein c, dann optional ein d',
    'b oder c oder d',
    'beliebig viele b, c und d'], richtig: 1, erklaerung: 'Komma = Reihenfolge, + = 1..n, ? = 0..1.' },
  { thema: 'dtd', frage: 'Welche Deklaration für gemischten Inhalt ist korrekt?', optionen: [
    '<code>(#PCDATA, fett, italic)</code>', '<code>(fett | italic | #PCDATA)*</code>',
    '<code>(#PCDATA | fett | italic)*</code>', '<code>(#PCDATA | fett | italic)+</code>'], richtig: 2,
    erklaerung: '#PCDATA zuerst, nur |, und am Ende *.' },
  { thema: 'dtd', frage: 'Was bedeutet <code>#IMPLIED</code>?', optionen: [
    'Das Attribut ist Pflicht', 'Das Attribut ist optional', 'Das Attribut hat einen festen Wert', 'Das Attribut ist eine ID'], richtig: 1,
    erklaerung: '#REQUIRED = Pflicht, #IMPLIED = optional, #FIXED "w" = konstant.' },
  { thema: 'dtd', frage: 'Welcher Wert ist als Attribut vom Typ <code>ID</code> <b>ungültig</b>?', optionen: [
    '<code>kap-1</code>', '<code>A_S</code>', '<code>4711</code>', '<code>isbn-3-446</code>'], richtig: 2,
    erklaerung: 'IDs müssen mit einem Buchstaben (oder _ / :) beginnen und im Dokument eindeutig sein.' },
  { thema: 'dtd', frage: 'Ein Attribut vom Typ <code>IDREF</code> …', optionen: [
    'muss den Wert einer im Dokument vorhandenen ID haben',
    'darf mehrere Werte enthalten',
    'muss eindeutig sein',
    'verweist auf eine externe Datei'], richtig: 0, erklaerung: 'Für mehrere Verweise gibt es IDREFS.' },
  { thema: 'dtd', frage: 'Welcher Attributtyp erlaubt <code>farben="rot gruen gelb"</code>, aber keine Sonderzeichen wie <code>!</code>?', optionen: [
    'CDATA', 'NMTOKEN', 'NMTOKENS', 'ID'], richtig: 2, erklaerung: 'NMTOKENS = Liste von Namens-Tokens, getrennt durch Leerzeichen.' },
  { thema: 'dtd', frage: 'Wie deklariert man ein Element <b>ohne Inhalt</b>?', optionen: [
    '<code>&lt;!ELEMENT x ()&gt;</code>', '<code>&lt;!ELEMENT x EMPTY&gt;</code>', '<code>&lt;!ELEMENT x (#PCDATA)&gt;</code>', '<code>&lt;!ELEMENT x NONE&gt;</code>'], richtig: 1,
    erklaerung: 'EMPTY. Achtung: (#PCDATA) erlaubt Text (und auch leer), EMPTY verbietet Inhalt.' },
  { thema: 'dtd', frage: 'Was steht hinter <code>&lt;!DOCTYPE … [</code>?', optionen: [
    'Der Dateiname der DTD', 'Der Name des Wurzelelements', 'Die XML-Version', 'Der Zeichensatz'], richtig: 1,
    erklaerung: '<code>&lt;!DOCTYPE dozent [ … ]&gt;</code> bzw. <code>&lt;!DOCTYPE dozent SYSTEM "dozent.dtd"&gt;</code>' },
  // XPath
  { thema: 'xpath', frage: 'Wie ist ein XPath-Schritt aufgebaut?', optionen: [
    '<code>Knotentest::Achse[Prädikat]</code>', '<code>Achse::Knotentest[Prädikat]</code>', '<code>[Prädikat]Achse::Knotentest</code>', '<code>Achse/Knotentest/Prädikat</code>'], richtig: 1,
    erklaerung: 'z. B. <code>child::Pfleger[1]</code>' },
  { thema: 'xpath', frage: 'Was liefert <code>//Tier/Pfleger[1]</code> im Zoo?', optionen: [
    'Nur den allerersten Pfleger im Dokument', 'Den ersten Pfleger jedes Tiers', 'Alle Pfleger mit dem Attribut 1', 'Einen Fehler'], richtig: 1,
    erklaerung: 'Das Prädikat bezieht sich auf die Kinder jedes einzelnen Tiers. Für den allerersten: <code>(//Tier/Pfleger)[1]</code>.' },
  { thema: 'xpath', frage: 'Welche Langform entspricht <code>..</code>?', optionen: [
    '<code>self::node()</code>', '<code>parent::node()</code>', '<code>ancestor::*</code>', '<code>preceding::node()</code>'], richtig: 1,
    erklaerung: '<code>.</code> = self::node(), <code>..</code> = parent::node()' },
  { thema: 'xpath', frage: 'Welche Achse liefert die Geschwister <b>nach</b> dem aktuellen Knoten?', optionen: [
    'following', 'following-sibling', 'descendant', 'next-sibling'], richtig: 1,
    erklaerung: '<code>following</code> wären alle Knoten danach im Dokument (ohne Nachfahren). Eine Achse <code>next-sibling</code> gibt es nicht.' },
  { thema: 'xpath', frage: 'Wie teilt man in XPath durch 2?', optionen: ['<code>x / 2</code>', '<code>x div 2</code>', '<code>x : 2</code>', '<code>div(x, 2)</code>'], richtig: 1,
    erklaerung: '<code>/</code> ist der Pfadoperator, deshalb heißt die Division <code>div</code>.' },
  { thema: 'xpath', frage: 'Was bedeutet <code>//buch[autor = \'Müller\']</code>, wenn ein Buch mehrere Autoren hat?', optionen: [
    'Alle Autoren müssen Müller heißen', 'Mindestens ein Autor heißt Müller', 'Nur der erste Autor wird verglichen', 'Ergibt einen Fehler'], richtig: 1,
    erklaerung: 'Vergleiche mit Knotenmengen sind existenziell.' },
  { thema: 'xpath', frage: 'Was ist der Unterschied zwischen <code>//gebaeude[count(//raum) &gt; 5]</code> und <code>//gebaeude[count(.//raum) &gt; 5]</code>?', optionen: [
    'Keiner', 'Die erste zählt alle Räume im Dokument, die zweite nur die des jeweiligen Gebäudes', 'Die erste ist ungültig', 'Die zweite zählt nur direkte Kinder'], richtig: 1,
    erklaerung: '<code>//</code> am Anfang ist absolut (ab Wurzel), <code>.//</code> relativ zum aktuellen Knoten.' },
  { thema: 'xpath', frage: 'Welcher Ausdruck findet Pfleger <b>ohne</b> freien Tag?', optionen: [
    '<code>//Pfleger[Frei = false]</code>', '<code>//Pfleger[!Frei]</code>', '<code>//Pfleger[not(Frei)]</code>', '<code>//Pfleger[Frei = \'\']</code>'], richtig: 2,
    erklaerung: 'not() negiert. Eine leere Knotenmenge ist falsch.' },
  { thema: 'xpath', frage: 'Was liefert <code>contains(\'Datenbanken und XML\', \'XML\')</code>?', optionen: ['true', 'false', '17', '\'XML\''], richtig: 0,
    erklaerung: 'contains(str1, str2): kommt str2 in str1 vor?' },
  { thema: 'xpath', frage: 'Welcher Knotentest wählt <b>alle Elementknoten</b> aus?', optionen: ['<code>node()</code>', '<code>*</code>', '<code>text()</code>', '<code>@*</code>'], richtig: 1,
    erklaerung: 'node() sind alle Knoten inkl. Text, @* alle Attribute.' },
  // XQuery
  { thema: 'xquery', frage: 'Wofür steht FLWOR?', optionen: [
    'For, Let, Where, Order by, Return', 'Find, List, Where, Output, Result', 'For, Loop, While, Or, Return', 'From, Let, Where, Order, Rows'], richtig: 0,
    erklaerung: 'Gesprochen wie „flower“.' },
  { thema: 'xquery', frage: 'Was ist der Unterschied zwischen <code>for</code> und <code>let</code>?', optionen: [
    'Keiner', '<code>for</code> iteriert über jedes Element, <code>let</code> bindet die ganze Sequenz einmal', '<code>let</code> ist nur für Zahlen', '<code>for</code> kann nicht verschachtelt werden'], richtig: 1,
    erklaerung: '<code>let $x := (1,2,3) return count($x)</code> → 3, <code>for $x in (1,2,3) return count($x)</code> → 1 1 1' },
  { thema: 'xquery', frage: 'Was liefert <code>distinct-values(//autor)</code>?', optionen: [
    'Die autor-Elemente ohne Duplikate', 'Die Textwerte (Strings) ohne Duplikate', 'Die Anzahl der Autoren', 'Den ersten Autor'], richtig: 1,
    erklaerung: 'Atomare Werte, keine Knoten. Deshalb baut man danach mit <code>&lt;Autor&gt;{$a}&lt;/Autor&gt;</code> neue Elemente.' },
  { thema: 'xquery', frage: 'Was gibt <code>&lt;x&gt;$a&lt;/x&gt;</code> aus (ohne geschweifte Klammern)?', optionen: [
    'Den Wert von $a', 'Den Text „$a“', 'Einen Fehler', 'Ein leeres Element'], richtig: 1,
    erklaerung: 'Erst <code>{$a}</code> wechselt in den XQuery-Modus.' },
  { thema: 'xquery', frage: 'Warum <code>order by xs:integer($x/einwohner)</code> statt <code>order by $x/einwohner</code>?', optionen: [
    'Wegen der Geschwindigkeit', 'Ohne Umwandlung wird als Text sortiert ("10" vor "9")', 'xs:integer ist Pflicht in order by', 'Es gibt keinen Unterschied'], richtig: 1,
    erklaerung: 'Werte aus Dokumenten ohne Schema sind untypisiert und werden beim Sortieren als String verglichen.' },
  { thema: 'xquery', frage: 'Wie erzeugt man ein Attribut mit berechnetem Wert?', optionen: [
    '<code>&lt;e name=$n/&gt;</code>', '<code>&lt;e name="{$n}"/&gt;</code>', '<code>&lt;e name="$n"/&gt;</code>', '<code>&lt;e {name=$n}/&gt;</code>'], richtig: 1, erklaerung: 'Geschweifte Klammern im Attributwert.' },
  { thema: 'xquery', frage: 'Welches Präfix haben eigene Funktionen in einer Hauptabfrage?', optionen: ['<code>my:</code>', '<code>fn:</code>', '<code>local:</code>', '<code>xs:</code>'], richtig: 2,
    erklaerung: '<code>declare function local:name(…) { … };</code> mit Semikolon am Ende.' },
  { thema: 'xquery', frage: 'Was ist bei <code>if (…) then … else …</code> in XQuery Pflicht?', optionen: [
    'Nur then', 'then und else', 'Geschweifte Klammern', 'Ein return'], richtig: 1, erklaerung: 'Wenn nichts zurückkommen soll: <code>else ()</code>.' },
  // Update
  { thema: 'update', frage: 'Welche Operation ändert nur den <b>Inhalt</b> eines Knotens?', optionen: [
    '<code>replace node</code>', '<code>replace value of node</code>', '<code>rename node</code>', '<code>insert node</code>'], richtig: 1,
    erklaerung: 'replace node ersetzt den ganzen Knoten.' },
  { thema: 'update', frage: 'Wie viele Knoten kann <code>rename node … as "neu"</code> auf einmal umbenennen?', optionen: ['beliebig viele', 'genau einen', 'nur Attribute', 'nur Wurzeln'], richtig: 1,
    erklaerung: 'Für mehrere: <code>for $x in … return rename node $x as "neu"</code>.' },
  { thema: 'update', frage: 'Was macht <code>copy $c := … modify (…) return $c</code>?', optionen: [
    'Verändert das Originaldokument', 'Verändert eine Kopie und gibt sie zurück', 'Kopiert eine Datei', 'Erzeugt eine neue Datenbank'], richtig: 1, erklaerung: 'Das Original bleibt unverändert.' },
  // SQLX
  { thema: 'sqlx', frage: 'Wozu dient <code>XMLAgg</code>?', optionen: [
    'Fasst XML-Werte aus mehreren Zeilen zu einem zusammen', 'Erzeugt Attribute', 'Hängt XML innerhalb einer Zeile aneinander', 'Prüft XML auf Gültigkeit'], richtig: 0,
    erklaerung: 'XMLAgg ist eine Aggregatfunktion (wie sum). XMLConcat arbeitet innerhalb einer Zeile.' },
  { thema: 'sqlx', frage: 'Wo steht <code>XMLAttributes</code> im <code>XMLElement</code>?', optionen: [
    'Als letztes Argument', 'Als erstes Argument nach dem Namen', 'In einer eigenen SELECT-Spalte', 'Im WHERE-Teil'], richtig: 1,
    erklaerung: '<code>XMLElement("buch", XMLAttributes(b.isbn as "isbn"), …)</code>' },
  { thema: 'sqlx', frage: 'Was erzeugt <code>XMLForest(b.titel as "titel", b.jahr as "jahr")</code>?', optionen: [
    'Ein Element forest', 'Zwei Geschwister-Elemente titel und jahr', 'Zwei Attribute', 'Eine Tabelle'], richtig: 1,
    erklaerung: 'Pro Spalte ein Element. NULL-Werte werden weggelassen.' },
  { thema: 'sqlx', frage: 'Warum <code>XMLElement("buch", …)</code> mit doppelten Anführungszeichen?', optionen: [
    'Damit der Name in Kleinbuchstaben bleibt (sonst BUCH)', 'Weil einfache Anführungszeichen verboten sind', 'Wegen der XML-Deklaration', 'Ist egal'], richtig: 0,
    erklaerung: 'In Oracle werden Bezeichner ohne Anführungszeichen großgeschrieben. \'…\' wäre ein String-Literal.' },
  { thema: 'sqlx', frage: 'Was liefert <code>extractValue(content, \'/flughafen/name\')</code>?', optionen: [
    'Ein XML-Fragment', 'Den Textwert als skalaren Wert', 'Die Anzahl der Treffer', '1 oder 0'], richtig: 1,
    erklaerung: 'extract → XML, extractValue → Wert, existsNode → 1/0.' },
];

#!/bin/bash
# Fuehrt eine Uebungsloesung aus.
#   ./pruefe.sh uebungen/ws13a-1-1.xpath   -> XPath gegen die Datei aus der Kopfzeile "(: daten: xyz.xml :)"
#   ./pruefe.sh uebungen/ws13a-3.xq        -> XQuery, doc("bibliothek.xml") funktioniert direkt
#   ./pruefe.sh uebungen/ss14a-2.dtd       -> validiert die XML-Datei aus der Kopfzeile "<!-- pruefe: xyz.xml -->"

set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
DATEN="$ROOT/daten"
DATEI="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"

if [ ! -f "$DATEI" ]; then echo "Datei nicht gefunden: $1"; exit 1; fi

case "$DATEI" in
  *.xpath)
    XML=$(grep -o '(: *daten: *[^ ]*' "$DATEI" | head -1 | sed 's/.*daten: *//')
    if [ -z "$XML" ]; then echo 'Kopfzeile fehlt: (: daten: datei.xml :)'; exit 1; fi
    # Kommentare entfernen, Rest ist der XPath-Ausdruck
    EXPR=$(sed 's/(:.*:)//g' "$DATEI" | grep -v '^[[:space:]]*$' || true)
    if [ -z "$EXPR" ]; then echo "Noch keine Loesung in $1"; exit 1; fi
    echo "== XPath auf $XML"
    echo "   $EXPR"
    echo "--"
    basex -sindent=yes -i "$DATEN/$XML" "$EXPR"
    echo
    ;;
  *.xq)
    echo "== XQuery"
    echo "--"
    cd "$DATEN" && basex -sindent=yes "$(cat "$DATEI")"
    echo
    ;;
  *.dtd)
    XML=$(grep -o '<!-- *pruefe: *[^ ]*' "$DATEI" | head -1 | sed 's/.*pruefe: *//')
    if [ -z "$XML" ]; then echo 'Kopfzeile fehlt: <!-- pruefe: datei.xml -->'; exit 1; fi
    echo "== DTD-Validierung von $XML"
    echo "--"
    xmllint --noout --dtdvalid "$DATEI" "$DATEN/$XML" && echo "GUELTIG"
    ;;
  *)
    echo "Unbekannte Endung (erlaubt: .xpath .xq .dtd)"; exit 1 ;;
esac

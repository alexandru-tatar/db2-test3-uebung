// Kleiner Syntax-Highlighter fuer XPath/XQuery, SQL, DTD und XML.
import { esc } from './lib.js';

const KW_XQ = 'for|let|where|order|by|return|in|if|then|else|and|or|div|idiv|mod|declare|function|as|ascending|descending|some|every|satisfies|insert|delete|replace|value|of|nodes?|with|into|after|before|first|last|rename|copy|modify|to|at|external|variable|instance|eq|ne|lt|le|gt|ge|group|count|empty|greatest|least';
const AXES = 'ancestor-or-self|ancestor|attribute|child|descendant-or-self|descendant|following-sibling|following|parent|preceding-sibling|preceding|self|namespace';

const RULES = {
  xquery: [
    [/\(:[\s\S]*?(?::\)|$)/y, 'com'],
    [/"[^"]*"?|'[^']*'?/y, 'str'],
    [/<\/?[A-Za-z_][\w.:-]*|\/?>/y, 'tag'],
    [/\$[\w.-]+/y, 'var'],
    [new RegExp(`(?:${AXES})::`, 'y'), 'ax'],
    [/@[\w.-]+|@\*/y, 'attr'],
    [/[\w.-]+(?==\s*["'])/y, 'attr'],
    [/(?:xs|fn|local|math|db|file):[\w-]+|[A-Za-z_][\w.-]*(?=\s*\()/y, 'fn'],
    [new RegExp(`\\b(?:${KW_XQ})\\b(?![\\w.-]*\\s*\\()(?![-.:])`, 'y'), 'kw'],
    [/\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/y, 'num'],
  ],
  sql: [
    [/--[^\n]*/y, 'com'],
    [/'(?:[^']|'')*'?/y, 'str'],
    [/"[^"]*"?/y, 'attr'],
    [/\bXML[A-Za-z]+(?=\s*\()|\b(?:extractValue|extract|existsNode|count|sum|max|min|avg)(?=\s*\()/iy, 'fn'],
    [/\b(?:select|from|where|join|inner|left|outer|on|group|by|order|having|as|and|or|not|null|is|in|insert|into|values|update|set|delete|create|table|primary|key|references|number|varchar2|char|date|xmltype|passing|returning|content|columns|path|version|distinct|asc|desc|cascade|unique|check|default)\b/iy, 'kw'],
    [/\b\d+(?:\.\d+)?\b/y, 'num'],
  ],
  dtd: [
    [/<!--[\s\S]*?(?:-->|$)/y, 'com'],
    [/<!(?:ELEMENT|ATTLIST|ENTITY|DOCTYPE)\b|>/y, 'tag'],
    [/#(?:PCDATA|REQUIRED|IMPLIED|FIXED)\b|\b(?:EMPTY|ANY|CDATA|IDREFS|IDREF|ID|NMTOKENS|NMTOKEN|ENTITY|ENTITIES|SYSTEM|PUBLIC)\b/y, 'kw'],
    [/"[^"]*"?|'[^']*'?/y, 'str'],
    [/[?*+|,()]/y, 'num'],
  ],
  xml: [
    [/<!--[\s\S]*?(?:-->|$)/y, 'com'],
    [/<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<!DOCTYPE[^>]*>/y, 'com'],
    [/<\/?[A-Za-z_][\w.:-]*|\/?>/y, 'tag'],
    [/[\w.:-]+(?==)/y, 'attr'],
    [/"[^"]*"|'[^']*'/y, 'str'],
  ],
};
RULES.xpath = RULES.xquery;
RULES.update = RULES.xquery;
RULES.sqlx = RULES.sql;

export function highlight(code, lang) {
  const rules = RULES[lang] || RULES.xquery;
  let out = '';
  let i = 0;
  let plain = '';
  // in XML-Text (xml) nur innerhalb von Tags Attribute/Strings faerben
  let inTag = false;
  outer: while (i < code.length) {
    for (const [re, cls] of rules) {
      if (lang === 'xml' && (cls === 'attr' || cls === 'str') && !inTag) continue;
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length) {
        if (plain) { out += esc(plain); plain = ''; }
        if (lang === 'xml' && cls === 'tag') inTag = !m[0].endsWith('>');
        out += `<span class="tok-${cls}">${esc(m[0])}</span>`;
        i += m[0].length;
        continue outer;
      }
    }
    // Wortgrenzen ueberspringen, damit z.B. "format" kein "for" enthaelt
    const w = /[A-Za-z_][\w.-]*/y;
    w.lastIndex = i;
    const m = w.exec(code);
    if (m) { plain += m[0]; i += m[0].length; } else { plain += code[i]; i += 1; }
  }
  return out + esc(plain);
}

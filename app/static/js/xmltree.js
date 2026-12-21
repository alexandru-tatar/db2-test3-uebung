// XML-Datenansicht: aufklappbarer Baum + Quelltext, Live-XPath-Vorschau (Browser-XPath 1.0).
import { el, esc, ladeXml } from './lib.js';
import { highlight } from './highlight.js';

const GROSS = 200_000; // ab dieser Groesse nur 1 Ebene aufklappen

export async function createXmlView(host, datei, { live = true, hoch = false } = {}) {
  const text = await ladeXml(datei);
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const tiefe = text.length > GROSS ? 1 : 3;
  const knotenZeile = new Map(); // DOM-Knoten -> Element im Baum
  const geoeffnet = new WeakSet();

  const bar = el('div', { class: 'xmlview__bar' });
  const body = el('div', { class: 'xmlview__body' + (hoch ? ' xmlview__body--tall' : '') });
  const view = el('div', { class: 'xmlview' });
  const tabs = el('div', { class: 'tabs', role: 'tablist' });
  const tBaum = el('button', { class: 'tab', role: 'tab', 'aria-selected': 'true', type: 'button' }, 'Baum');
  const tText = el('button', { class: 'tab', role: 'tab', 'aria-selected': 'false', type: 'button' }, 'Quelltext');
  tabs.append(tBaum, tText);
  const info = el('span', { class: 'muted' }, `<code>${esc(datei)}</code> · ${(text.length / 1024).toFixed(text.length > 10240 ? 0 : 1)} KB`);
  const liveInfo = el('span', { class: 'live live--err', 'aria-live': 'polite' });
  const alleZu = el('button', { class: 'btn btn--link btn--small', type: 'button' }, 'alles einklappen');
  bar.append(info, liveInfo, el('span', { class: 'grow' }), alleZu);
  if (!live) liveInfo.hidden = true;
  view.append(bar, body);
  host.replaceChildren(tabs, view);

  const baum = el('ul', { class: 'xt' });
  const quelle = el('pre', { class: 'xt-src', style: 'margin:0;background:none;border:0;padding:0' });
  let quelleFertig = false;

  function kinder(n) {
    return [...n.childNodes].filter((c) => c.nodeType === 1 || c.nodeType === 8 || (c.nodeType === 3 && c.nodeValue.trim()));
  }
  function nurText(n) {
    const k = kinder(n);
    return k.length === 0 || (k.length === 1 && k[0].nodeType === 3);
  }
  function startTag(n, schliessen) {
    const attrs = [...n.attributes].map((a) =>
      ` <span class="xt__attr" data-a="${esc(a.name)}"><span class="tok-attr">${esc(a.name)}</span>=<span class="tok-str">"${esc(a.value)}"</span></span>`).join('');
    return `<span class="tok-tag">&lt;${esc(n.nodeName)}</span>${attrs}<span class="tok-tag">${schliessen ? '/&gt;' : '&gt;'}</span>`;
  }

  function zeile(n) {
    const li = el('li');
    const row = el('div', { class: 'xt__row' });
    if (n.nodeType === 3) {
      const s = el('span', { class: 'xt__node xt__text' }, esc(n.nodeValue.trim()));
      knotenZeile.set(n, s);
      row.append(el('span', { class: 'xt__tog xt__tog--none' }), s);
      li.append(row);
      return li;
    }
    if (n.nodeType === 8) {
      row.append(el('span', { class: 'xt__tog xt__tog--none' }), el('span', { class: 'xt__com' }, `&lt;!--${esc(n.nodeValue)}--&gt;`));
      li.append(row);
      return li;
    }
    const k = kinder(n);
    const node = el('span', { class: 'xt__node' });
    knotenZeile.set(n, node);
    if (k.length === 0) {
      node.innerHTML = startTag(n, true);
      row.append(el('span', { class: 'xt__tog xt__tog--none' }), node);
    } else if (nurText(n)) {
      const t = k[0];
      node.innerHTML = `${startTag(n)}<span class="xt__text">${esc(t.nodeValue.trim())}</span><span class="tok-tag">&lt;/${esc(n.nodeName)}&gt;</span>`;
      knotenZeile.set(t, node.querySelector('.xt__text'));
      row.append(el('span', { class: 'xt__tog xt__tog--none' }), node);
    } else {
      const tog = el('button', { class: 'xt__tog', type: 'button', 'aria-expanded': 'false', 'aria-label': `${n.nodeName} aufklappen` }, '▸');
      node.innerHTML = startTag(n) + `<span class="muted xt__dots"> … ${k.filter((c) => c.nodeType === 1).length} Kinder</span>`;
      row.append(tog, node);
      tog.addEventListener('click', () => umschalten(n, li, tog));
    }
    li.append(row);
    li._n = n;
    return li;
  }

  function oeffnen(n, li, tog) {
    if (geoeffnet.has(n)) return;
    geoeffnet.add(n);
    const ul = el('ul', { class: 'xt' });
    for (const c of kinder(n)) ul.append(zeile(c));
    const ende = el('li', {}, `<div class="xt__row"><span class="xt__tog xt__tog--none"></span><span class="tok-tag">&lt;/${esc(n.nodeName)}&gt;</span></div>`);
    ul.append(ende);
    li.append(ul);
    tog.textContent = '▾';
    tog.setAttribute('aria-expanded', 'true');
    tog.setAttribute('aria-label', `${n.nodeName} einklappen`);
    li.querySelector(':scope > .xt__row .xt__dots')?.setAttribute('hidden', '');
  }
  function schliessen(n, li, tog) {
    geoeffnet.delete(n);
    li.querySelector(':scope > ul')?.remove();
    // Zuordnungen der Nachfahren verwerfen
    for (const [k] of knotenZeile) if (k !== n && n.contains(k)) knotenZeile.delete(k);
    tog.textContent = '▸';
    tog.setAttribute('aria-expanded', 'false');
    tog.setAttribute('aria-label', `${n.nodeName} aufklappen`);
    li.querySelector(':scope > .xt__row .xt__dots')?.removeAttribute('hidden');
  }
  function umschalten(n, li, tog) {
    if (geoeffnet.has(n)) schliessen(n, li, tog); else oeffnen(n, li, tog);
  }
  function liVon(n) {
    const z = knotenZeile.get(n);
    return z?.closest('li');
  }
  function aufklappenBis(n, max = Infinity, ebene = 0) {
    if (ebene >= max) return;
    const li = liVon(n);
    const tog = li?.querySelector(':scope > .xt__row > button.xt__tog');
    if (tog) oeffnen(n, li, tog);
    for (const c of kinder(n)) if (c.nodeType === 1) aufklappenBis(c, max, ebene + 1);
  }
  function sichtbarMachen(n) {
    const kette = [];
    for (let p = n.parentNode; p && p.nodeType === 1; p = p.parentNode) kette.unshift(p);
    for (const p of kette) {
      const li = liVon(p);
      const tog = li?.querySelector(':scope > .xt__row > button.xt__tog');
      if (tog) oeffnen(p, li, tog);
    }
  }

  function baumNeu() {
    knotenZeile.clear();
    baum.replaceChildren();
    const fehler = doc.querySelector('parsererror');
    if (fehler) { baum.innerHTML = `<li class="muted">XML nicht lesbar: ${esc(fehler.textContent)}</li>`; return; }
    baum.append(zeile(doc.documentElement));
    aufklappenBis(doc.documentElement, tiefe);
  }
  baumNeu();
  body.append(baum);
  alleZu.addEventListener('click', () => { for (const n of [...knotenZeile.keys()]) geoeffnet.delete(n); baumNeu(); });

  function zeigeTab(baumTab) {
    tBaum.setAttribute('aria-selected', String(baumTab));
    tText.setAttribute('aria-selected', String(!baumTab));
    if (baumTab) { body.replaceChildren(baum); alleZu.hidden = false; } else {
      if (!quelleFertig) { quelle.innerHTML = highlight(text, 'xml'); quelleFertig = true; }
      body.replaceChildren(quelle); alleZu.hidden = true;
    }
  }
  tBaum.addEventListener('click', () => zeigeTab(true));
  tText.addEventListener('click', () => zeigeTab(false));

  // ── Live-XPath ──────────────────────────────────────────
  let treffer = [];
  function markierungWeg() {
    for (const t of treffer) t.classList.remove('is-hit');
    treffer = [];
  }
  function xpath(expr) {
    markierungWeg();
    if (!live) return;
    expr = (expr || '').replace(/\(:[\s\S]*?:\)/g, '').trim();
    if (!expr) { liveInfo.className = 'live live--err'; liveInfo.textContent = 'Live-Vorschau: tippe einen XPath-Ausdruck'; return; }
    let r;
    try {
      r = doc.evaluate(expr, doc, null, XPathResult.ANY_TYPE, null);
    } catch {
      liveInfo.className = 'live live--err';
      liveInfo.textContent = 'Live-Vorschau: unvollständig oder kein XPath 1.0. Mit „Ausführen“ prüft BaseX (XPath 3.1).';
      return;
    }
    if (r.resultType === XPathResult.NUMBER_TYPE || r.resultType === XPathResult.STRING_TYPE || r.resultType === XPathResult.BOOLEAN_TYPE) {
      const v = r.resultType === XPathResult.NUMBER_TYPE ? r.numberValue : r.resultType === XPathResult.STRING_TYPE ? r.stringValue : r.booleanValue;
      liveInfo.className = 'live live--hit';
      liveInfo.innerHTML = `Live: Wert <span class="live__val">${esc(String(v))}</span>`;
      return;
    }
    const knoten = [];
    for (let n = r.iterateNext(); n; n = r.iterateNext()) knoten.push(n);
    zeigeTab(true);
    let erstes = null;
    for (const n of knoten.slice(0, 500)) {
      let ziel;
      if (n.nodeType === 2) {
        sichtbarMachen(n.ownerElement);
        ziel = knotenZeile.get(n.ownerElement)?.querySelector(`.xt__attr[data-a="${CSS.escape(n.name)}"]`);
      } else {
        sichtbarMachen(n);
        ziel = knotenZeile.get(n);
      }
      if (ziel) { ziel.classList.add('is-hit'); treffer.push(ziel); erstes ??= ziel; }
    }
    liveInfo.className = knoten.length ? 'live live--hit' : 'live live--err';
    liveInfo.textContent = knoten.length ? `Live: ${knoten.length} Treffer markiert` : 'Live: 0 Treffer';
    if (erstes) {
      const top = erstes.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 40;
      body.scrollTo({ top, behavior: 'smooth' });
    }
  }

  return { xpath, doc };
}

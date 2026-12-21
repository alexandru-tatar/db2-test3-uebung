// Alle Seiten der Lernumgebung.
import { api, inhalt, store, $, $$, esc, html, roh, el, bestaetigen, toast, ICON, SPRACHE, badge, STATUS_TEXT } from './lib.js';
import { createEditor, kuerzelHinweis, MOD } from './editor.js';
import { createXmlView } from './xmltree.js';
import { highlight } from './highlight.js';
import { KAPITEL, SPICKZETTEL } from './content/theorie.js';
import { QUIZ } from './content/quiz.js';

export const DATEIEN = ['bibliothek.xml', 'hochschule.xml', 'flughaefen.xml', 'zoo.xml', 'laender.xml', 'staedte.xml', 'mondial.xml'];
const KAP_NAME = { xpath: 'XPath', xquery: 'XQuery', update: 'XQuery Update', dtd: 'DTD', sqlx: 'SQLX', xmltype: 'XMLType' };
const istProbe = (a) => a.quelle !== 'Übung';

function codeBlock(code, lang) {
  return `<pre class="code"><code>${highlight(code, lang)}</code></pre>`;
}

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

function ergebnisHtml(r, { titel, erwartetOffen = false } = {}) {
  const st = r.status;
  const kopf = { richtig: 'Richtig!', teilweise: 'Fast richtig', falsch: 'Noch nicht richtig', fehler: 'Fehler', 'ohne-oracle': 'Selbst prüfen' }[st] || titel || 'Ausgabe';
  const cls = st ? `result result--${st}` : 'result';
  const ms = r.ms ? `<span class="result__meta">${r.ms} ms</span>` : '';
  const hatErw = r.erwartet != null && r.erwartet !== '' && st !== 'richtig';
  return `<section class="${cls}" aria-live="polite">
    <div class="result__head"><strong>${esc(kopf)}</strong>${ms}</div>
    ${r.meldung ? `<p class="result__msg">${esc(r.meldung)}</p>` : ''}
    ${r.fehler ? `<pre class="result__out result__out--err">${esc(r.fehler)}</pre>` : ''}
    <div class="result__cols ${hatErw && erwartetOffen ? 'result__cols--2' : ''}">
      ${r.ausgabe != null && r.ausgabe !== '' ? `<div><h4>Deine Ausgabe</h4><pre class="result__out">${highlight(r.ausgabe, 'xml')}</pre></div>` :
        (!r.fehler && !r.meldung ? '<div><pre class="result__out muted">(leere Ausgabe)</pre></div>' : '')}
      ${hatErw ? (erwartetOffen ? `<div><h4>Erwartet</h4><pre class="result__out">${highlight(r.erwartet, 'xml')}</pre></div>`
        : `<div><details class="more" style="padding:var(--s-2) var(--s-4)"><summary>Erwartete Ausgabe ansehen</summary><pre class="result__out" style="padding:0">${highlight(r.erwartet, 'xml')}</pre></details></div>`) : ''}
    </div>
  </section>`;
}

// ══════════════════════════════════════════════════════════════════
// Start
// ══════════════════════════════════════════════════════════════════
export async function seiteStart(main) {
  const I = await inhalt();
  const s = store.get();
  const st = (id) => s.aufgaben[id]?.status || 'offen';
  const geloest = I.aufgaben.filter((a) => st(a.id) === 'richtig').length;
  const probe = Object.keys(s.probetests).length;
  const quizBeantwortet = Object.values(s.quiz);
  const quizRichtig = quizBeantwortet.filter((x) => x === true).length;
  const naechste = I.aufgaben.find((a) => st(a.id) !== 'richtig' && a.sprache !== 'sqlx') || I.aufgaben.find((a) => st(a.id) !== 'richtig');
  const gelesen = KAPITEL.filter((k) => s.gelesen[k.id]).length;

  const kapitelKacheln = I.kapitel.map((k) => {
    const as = I.aufgaben.filter((a) => a.kapitel === k.id);
    const ok = as.filter((a) => st(a.id) === 'richtig').length;
    const teil = as.filter((a) => st(a.id) === 'teilweise').length;
    return `<li><a class="tile" href="#/aufgaben?k=${k.id}">
      <span class="tile__name">${esc(k.titel)}</span>
      <span class="tile__meta">${ok} von ${as.length} gelöst</span>
      <span class="bar" aria-hidden="true"><span style="width:${(100 * ok) / as.length}%"></span><span class="bar__teil" style="left:${(100 * ok) / as.length}%;width:${(100 * teil) / as.length}%"></span></span>
      <span class="tile__cta cta">Üben</span></a></li>`;
  }).join('');

  main.innerHTML = `
  <h1>Vorbereitung auf Test 3</h1>
  <p class="lead">Lernen, üben, unter Zeit testen. Alles läuft lokal: XPath und XQuery mit BaseX, DTDs mit xmllint, SQLX optional mit Oracle.</p>
  <ul class="kpis">
    <li class="kpi kpi--ok"><span class="kpi__value">${geloest}<span class="kpi__unit"> / ${I.aufgaben.length}</span></span><span class="kpi__label">Aufgaben gelöst</span></li>
    <li class="kpi kpi--accent"><span class="kpi__value">${gelesen}<span class="kpi__unit"> / ${KAPITEL.length}</span></span><span class="kpi__label">Kapitel gelesen</span></li>
    <li class="kpi"><span class="kpi__value">${probe}<span class="kpi__unit"> / ${I.probetests.length}</span></span><span class="kpi__label">Probetests geschrieben</span></li>
    <li class="kpi kpi--warn"><span class="kpi__value">${quizBeantwortet.length ? Math.round((100 * quizRichtig) / quizBeantwortet.length) : 0}<span class="kpi__unit"> %</span></span><span class="kpi__label">Quiz richtig (${quizBeantwortet.length} / ${QUIZ.length})</span></li>
  </ul>
  ${naechste ? `<div class="notice"><h3>Weiter mit</h3><p><a class="cta" href="#/aufgabe/${naechste.id}">${esc(naechste.id)}: ${esc(naechste.titel)}</a></p></div>` : '<div class="notice notice--ok"><p><b>Alle Aufgaben gelöst.</b> Schreib jetzt die Probetests unter Zeit.</p></div>'}

  <h2>So lernst du am besten</h2>
  <ol class="prose">
    <li><b>Lernen:</b> Kapitel lesen und die Beispiele mit „Ausprobieren“ in der Spielwiese verändern.</li>
    <li><b>Üben:</b> Aufgabe erst <b>ohne Hilfe</b> lösen, dann <i>Prüfen</i>. Bei Fehlern erst die Hinweise öffnen, erst danach die Lösung ansehen.</li>
    <li><b>Wiederholen:</b> Falsch gelöste Aufgaben ein paar Tage später noch einmal ohne Hilfe.</li>
    <li><b>Simulieren:</b> 1–2 Tage vor dem Test einen <a href="#/probetests">Probetest</a> unter Zeit schreiben, ohne Ausführen. So ist es auch im Test.</li>
  </ol>

  <h2>1 · Lernen</h2>
  <ul class="tiles">
    ${KAPITEL.map((k) => `<li><a class="tile" href="#/lernen/${k.id}">${ICON.buch}<span class="tile__name">${k.nr}. ${esc(k.titel)}</span><span class="tile__meta">${esc(k.kurz)}</span><span class="tile__cta cta">${s.gelesen[k.id] ? 'Nochmal lesen' : 'Lesen'}</span></a></li>`).join('')}
    <li><a class="tile" href="#/spick">${ICON.zettel}<span class="tile__name">Spickzettel</span><span class="tile__meta">Alles Wichtige auf einer Seite</span><span class="tile__cta cta">Ansehen</span></a></li>
  </ul>
  <h2>2 · Üben</h2>
  <ul class="tiles">${kapitelKacheln}
    <li><a class="tile" href="#/quiz">${ICON.frage}<span class="tile__name">Quiz</span><span class="tile__meta">${QUIZ.length} Wissensfragen mit Erklärung</span><span class="tile__cta cta">Starten</span></a></li>
    <li><a class="tile" href="#/spielwiese">${ICON.spiel}<span class="tile__name">Spielwiese</span><span class="tile__meta">Freies Ausprobieren mit Live-XPath</span><span class="tile__cta cta">Öffnen</span></a></li>
  </ul>
  <h2>3 · Unter Zeit testen</h2>
  <ul class="tiles">
    ${I.probetests.map((t) => {
      const r = s.probetests[t.id];
      return `<li><a class="tile" href="#/probetest/${t.id}">${ICON.uhr}<span class="tile__name">${esc(t.titel)}</span><span class="tile__meta">${t.aufgaben.length} Aufgaben · ${esc(t.datum)}${r ? ` · zuletzt ${r.richtig}/${r.gesamt} richtig` : ''}</span><span class="tile__cta cta">${r ? 'Nochmal' : 'Schreiben'}</span></a></li>`;
    }).join('')}
  </ul>`;
}

// ══════════════════════════════════════════════════════════════════
// Lernen (Theorie)
// ══════════════════════════════════════════════════════════════════
export function aktiviereCodeBloecke(root) {
  for (const pre of $$('pre.code[data-lang]', root)) {
    const lang = pre.dataset.lang;
    const src = pre.textContent;
    pre.innerHTML = `<code>${highlight(src, lang === 'xml' ? 'xml' : lang)}</code>`;
    if (pre.hasAttribute('data-try')) {
      const bar = el('div', { class: 'code-actions' });
      const b = el('button', { class: 'btn btn--small btn--ghost', type: 'button' }, `${ICON.play} Ausprobieren`);
      b.addEventListener('click', () => {
        sessionStorage.setItem('spielwiese-neu', JSON.stringify({ lang, daten: pre.dataset.daten || null, code: src }));
        location.hash = '#/spielwiese';
      });
      bar.append(b);
      pre.after(bar);
    }
  }
}

export function seiteLernen(main, id) {
  const i = KAPITEL.findIndex((k) => k.id === id);
  const k = KAPITEL[i] || KAPITEL[0];
  store.set((s) => { s.gelesen[k.id] = true; });
  const vor = KAPITEL[i - 1];
  const nach = KAPITEL[i + 1];
  main.innerHTML = `<article class="theory">
    <p class="crumbs"><a href="#/">Start</a> › Lernen › Kapitel ${k.nr}</p>
    <h1>${k.nr}. ${esc(k.titel)}</h1>
    <nav class="toc" aria-label="Inhalt dieses Kapitels"><h4>Inhalt</h4><ol></ol></nav>
    ${k.html}
    <nav class="pager" aria-label="Kapitel">
      ${vor ? `<a class="cta" href="#/lernen/${vor.id}">← ${esc(vor.titel)}</a>` : '<span></span>'}
      ${nach ? `<a class="cta" href="#/lernen/${nach.id}">${esc(nach.titel)}</a>` : '<a class="cta" href="#/spick">Spickzettel</a>'}
    </nav>
  </article>`;
  const toc = $('.toc ol', main);
  $$('h2', main).forEach((h, n) => {
    h.id = `${k.id}-${n}`;
    const li = el('li');
    const a = el('a', { href: `#/lernen/${k.id}` }, h.innerHTML);
    a.addEventListener('click', (e) => { e.preventDefault(); h.scrollIntoView({ behavior: 'smooth' }); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); });
    li.append(a);
    toc.append(li);
  });
  aktiviereCodeBloecke(main);
}

export function seiteSpick(main) {
  main.innerHTML = `<p class="crumbs"><a href="#/">Start</a> › Spickzettel</p><h1>Spickzettel</h1>
  <p class="lead">Alles Wichtige auf einer Seite. Zum Wiederholen kurz vor dem Test, oder zum Ausdrucken (<kbd>${MOD}</kbd>+<kbd>P</kbd>).</p>${SPICKZETTEL}`;
}

// ══════════════════════════════════════════════════════════════════
// Aufgabenliste
// ══════════════════════════════════════════════════════════════════
export async function seiteAufgaben(main, params) {
  const I = await inhalt();
  const f = { k: params.get('k') || 'alle', q: params.get('q') || 'alle', s: params.get('s') || 'alle' };
  const seg = (name, wert, label) => `<button type="button" class="seg__item" data-f="${name}" data-v="${wert}" aria-pressed="${f[name] === wert}">${label}</button>`;
  function zeichnen() {
    const s = store.get();
    const st = (id) => s.aufgaben[id]?.status || 'offen';
    const liste = I.aufgaben.filter((a) =>
      (f.k === 'alle' || a.kapitel === f.k) &&
      (f.q === 'alle' || (f.q === 'probe') === istProbe(a)) &&
      (f.s === 'alle' || (f.s === 'offen' ? st(a.id) !== 'richtig' : st(a.id) === 'richtig')));
    main.innerHTML = `<p class="crumbs"><a href="#/">Start</a> › Üben</p>
    <h1>Aufgaben</h1>
    <p class="lead">${I.aufgaben.length} Aufgaben: alle aus den 6 Probetests, dazu Übungen zu jedem Thema. Jede Musterlösung wurde mit BaseX getestet.</p>
    <div class="toolbar" role="group" aria-label="Filter">
      <div class="seg" role="group" aria-label="Thema">${seg('k', 'alle', 'Alle')}${I.kapitel.map((k) => seg('k', k.id, esc(k.titel))).join('')}</div>
      <div class="seg" role="group" aria-label="Quelle">${seg('q', 'alle', 'Alle')}${seg('q', 'probe', 'Probetests')}${seg('q', 'uebung', 'Übungen')}</div>
      <div class="seg" role="group" aria-label="Status">${seg('s', 'alle', 'Alle')}${seg('s', 'offen', 'Offen')}${seg('s', 'geloest', 'Gelöst')}</div>
    </div>
    ${liste.length ? `<div class="table-wrap"><table class="table">
      <thead><tr><th>Status</th><th>Aufgabe</th><th>Thema</th><th>Quelle</th><th>Daten</th></tr></thead>
      <tbody>${liste.map((a) => `<tr>
        <td>${badge(st(a.id))}</td>
        <td><a href="#/aufgabe/${a.id}">${esc(a.titel)}</a><br><span class="muted small mono">${esc(a.id)}</span></td>
        <td>${esc(KAP_NAME[a.kapitel])}</td>
        <td>${istProbe(a) ? `<span class="chip chip--probe">${esc(a.quelle)}</span>` : '<span class="chip">Übung</span>'}</td>
        <td class="small">${a.daten ? `<code>${esc(a.daten)}</code>` : a.sprache === 'sqlx' ? 'Oracle' : '–'}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="empty">Keine Aufgaben für diesen Filter.</p>'}`;
    $$('.seg__item', main).forEach((b) => b.addEventListener('click', () => {
      f[b.dataset.f] = b.dataset.v;
      const p = new URLSearchParams(Object.entries(f).filter(([, v]) => v !== 'alle'));
      history.replaceState(null, '', `#/aufgaben${p.toString() ? '?' + p : ''}`);
      zeichnen();
      $(`.seg__item[data-f="${b.dataset.f}"][data-v="${b.dataset.v}"]`, main)?.focus();
    }));
  }
  zeichnen();
}

// ══════════════════════════════════════════════════════════════════
// Einzelne Aufgabe
// ══════════════════════════════════════════════════════════════════
export async function seiteAufgabe(main, id, status) {
  const I = await inhalt();
  const a = I.byId[id];
  if (!a) { main.innerHTML = '<h1>Aufgabe nicht gefunden</h1><p><a class="cta" href="#/aufgaben">Zur Liste</a></p>'; return; }
  const gleiche = I.aufgaben.filter((x) => x.kapitel === a.kapitel);
  const idx = gleiche.indexOf(a);
  const vor = gleiche[idx - 1];
  const nach = gleiche[idx + 1];
  const zustand = store.aufgabe(a.id);
  const lang = a.sprache;
  const ohneOracle = lang === 'sqlx' && !status.oracle;

  main.innerHTML = `
  <p class="crumbs"><a href="#/">Start</a> › <a href="#/aufgaben?k=${a.kapitel}">${esc(KAP_NAME[a.kapitel])}</a> › ${esc(a.id)}</p>
  <div class="task-head">
    <h1>${esc(a.titel)}</h1>
    ${istProbe(a) ? `<span class="chip chip--probe">${esc(a.quelle)}</span>` : '<span class="chip">Übung</span>'}
    <span class="chip">${SPRACHE[lang]}</span>
    <span id="st">${badge(zustand.status)}</span>
  </div>
  <div class="workspace">
    <div class="panel">
      <div class="card task-text">${a.aufgabe}
        ${a.daten && lang !== 'xquery' && lang !== 'update' ? `<p class="small muted">Dokument: <code>${esc(a.daten)}</code></p>` : ''}
        ${lang === 'xquery' && a.daten ? `<p class="small muted">Öffne das Dokument mit <code>doc("${esc(a.daten)}")</code>.</p>` : ''}
        ${lang === 'update' ? `<p class="small muted">Das Update läuft auf einer Kopie. Danach wird geprüft mit <code>${esc(a.pruefung)}</code>.</p>` : ''}
      </div>
      <div class="hints" id="hints"></div>
      ${a.daten ? '<h4>Daten</h4><div id="daten"></div>' : ''}
      ${a.tabellen ? `<h4>Tabellen</h4>${codeBlock(a.tabellen, 'sql')}` : ''}
      ${ohneOracle ? `<div class="notice notice--warn"><p><b>Oracle läuft nicht.</b> Du kannst die Lösung schreiben und dann mit der Musterlösung vergleichen. Zum Ausführen: <code>./oracle.sh start</code> (Windows: <code>.\\oracle.ps1 start</code>) im Projektordner, danach die Lernumgebung neu starten.</p></div>` : ''}
    </div>
    <div class="panel">
      <h4><label for="ed-ta">Deine Lösung</label></h4>
      <div id="ed"></div>
      <div class="run-bar">
        <button class="btn btn--ghost" id="run" type="button" ${ohneOracle ? 'disabled' : ''}>${ICON.play} Ausführen</button>
        <button class="btn btn--primary" id="check" type="button">${ICON.check} ${ohneOracle ? 'Mit Lösung vergleichen' : 'Prüfen'}</button>
        <span class="spacer"></span>
        <button class="btn btn--link" id="hint" type="button"></button>
        <button class="btn btn--link" id="sol" type="button">Lösung zeigen</button>
      </div>
      <p>${kuerzelHinweis()}</p>
      <div id="out"></div>
      <div id="loesung"></div>
    </div>
  </div>
  <nav class="nextprev" aria-label="Aufgaben">
    ${vor ? `<a class="cta" href="#/aufgabe/${vor.id}">← ${esc(vor.titel)}</a>` : '<span></span>'}
    ${nach ? `<a class="cta" href="#/aufgabe/${nach.id}">${esc(nach.titel)}</a>` : `<a class="cta" href="#/aufgaben?k=${a.kapitel}">Zur Übersicht</a>`}
  </nav>`;

  // Hinweise stufenweise
  let hinweiseOffen = zustand.hinweise || 0;
  const hintBtn = $('#hint', main);
  function hinweiseZeichnen() {
    $('#hints', main).innerHTML = a.hinweise.slice(0, hinweiseOffen)
      .map((h, i) => `<div class="hint"><span class="hint__label">Hinweis ${i + 1}</span>${h}</div>`).join('');
    hintBtn.hidden = hinweiseOffen >= a.hinweise.length;
    hintBtn.textContent = `Hinweis (${hinweiseOffen + 1}/${a.hinweise.length})`;
  }
  hintBtn.addEventListener('click', () => { hinweiseOffen++; store.setAufgabe(a.id, { hinweise: hinweiseOffen }); hinweiseZeichnen(); });
  hinweiseZeichnen();

  // Daten + Live-XPath
  let view = null;
  if (a.daten) view = await createXmlView($('#daten', main), a.daten, { live: lang === 'xpath' });

  // Editor
  let code = zustand.code;
  if (code == null) {
    try { code = (await api(`/api/loesung/${a.id}`)).code; } catch { code = ''; }
  }
  const platzhalter = { xpath: '//...', xquery: 'for $x in doc("…")//…\nreturn …', update: 'insert node … into doc("…")//…', dtd: '<!ELEMENT … >', sqlx: 'select XMLElement("…", …)\nfrom …' }[lang];
  const live = debounce((v) => view?.xpath(v), 250);
  const merken = debounce((v) => store.setAufgabe(a.id, { code: v }), 400);
  const ed = createEditor($('#ed', main), {
    lang, value: code, placeholder: platzhalter, label: 'Deine Lösung',
    onRun: () => ausfuehren(), onCheck: () => pruefen(),
    onChange: (v) => { merken(v); if (lang === 'xpath') live(v); },
  });
  ed.textarea.id = 'ed-ta';
  if (lang === 'xpath' && code) view?.xpath(code);

  const out = $('#out', main);
  const runBtn = $('#run', main);
  const checkBtn = $('#check', main);

  async function ausfuehren() {
    if (ohneOracle) return;
    runBtn.classList.add('is-busy');
    try {
      const r = await api('/api/ausfuehren', { sprache: lang, code: ed.value, daten: a.daten, pruefung: a.pruefung,
        xml: lang === 'dtd' ? a.positiv?.[0] : undefined });
      out.innerHTML = ergebnisHtml({ ...r, status: r.ok ? undefined : 'fehler' }, { titel: 'Ausgabe' });
      api('/api/speichern', { id: a.id, code: ed.value }).catch(() => {});
    } catch (e) { out.innerHTML = ergebnisHtml({ status: 'fehler', fehler: e.message }); }
    runBtn.classList.remove('is-busy');
  }

  async function pruefen() {
    checkBtn.classList.add('is-busy');
    try {
      const r = await api('/api/pruefen', { id: a.id, code: ed.value });
      const versuche = (store.aufgabe(a.id).versuche || 0) + 1;
      if (r.status === 'ohne-oracle') {
        out.innerHTML = ergebnisHtml({ ...r, erwartet: null });
        zeigeLoesung(true);
      } else {
        store.setAufgabe(a.id, { status: r.status === 'fehler' ? 'falsch' : r.status, versuche, code: ed.value });
        out.innerHTML = ergebnisHtml(r);
        $('#st', main).innerHTML = badge(store.aufgabe(a.id).status);
        if (r.status === 'richtig') zeigeLoesung(false, true);
      }
    } catch (e) { out.innerHTML = ergebnisHtml({ status: 'fehler', fehler: e.message }); }
    checkBtn.classList.remove('is-busy');
  }

  function zeigeLoesung(selbst = false, geloest = false) {
    store.setAufgabe(a.id, { loesungGesehen: true });
    $('#sol', main).hidden = true;
    $('#loesung', main).innerHTML = `<section class="solution">
      <div class="solution__box">
        <h3 style="margin-top:0">${geloest ? 'Musterlösung zum Vergleich' : 'Musterlösung'}</h3>
        ${codeBlock(a.loesung, lang)}
        ${a.erwartet && lang === 'sqlx' ? `<h4>Erwartete Ausgabe</h4><pre class="result__out" style="background:var(--bg)">${highlight(a.erwartet, 'xml')}</pre>` : ''}
        <p>${a.erklaerung}</p>
        ${selbst ? `<p><b>Wie war deine Lösung?</b></p><div class="actions">
          <button class="btn btn--small" data-selbst="richtig" type="button">Hatte ich richtig</button>
          <button class="btn btn--small btn--ghost" data-selbst="falsch" type="button">Hatte Fehler</button></div>` : ''}
      </div></section>`;
    $$('[data-selbst]', main).forEach((b) => b.addEventListener('click', () => {
      store.setAufgabe(a.id, { status: b.dataset.selbst, code: ed.value });
      $('#st', main).innerHTML = badge(store.aufgabe(a.id).status);
      toast('Gespeichert.');
    }));
  }
  $('#sol', main).addEventListener('click', async () => {
    const z = store.aufgabe(a.id);
    if (!z.versuche && !z.loesungGesehen) {
      const ok = await bestaetigen({ titel: 'Lösung jetzt ansehen?', text: 'Du hast es noch nicht selbst probiert. Du lernst mehr, wenn du es vorher versuchst, auch wenn es falsch ist. Hinweise gibt es auch.', ja: 'Lösung zeigen', nein: 'Erst selbst versuchen' });
      if (!ok) { ed.focus(); return; }
    }
    zeigeLoesung(lang === 'sqlx' && ohneOracle);
  });
  runBtn.addEventListener('click', ausfuehren);
  checkBtn.addEventListener('click', pruefen);
  if (zustand.loesungGesehen && zustand.status === 'richtig') zeigeLoesung(false, true);
}

// ══════════════════════════════════════════════════════════════════
// Probetests
// ══════════════════════════════════════════════════════════════════
export async function seiteProbetests(main) {
  const I = await inhalt();
  const s = store.get();
  main.innerHTML = `<p class="crumbs"><a href="#/">Start</a> › Probetests</p>
  <h1>Probetests</h1>
  <p class="lead">Die echten Tests aus früheren Semestern. Wie im Test: <b>Zeitlimit, kein Ausführen, keine Live-Vorschau.</b> Erst nach der Abgabe wird alles geprüft.</p>
  <div class="notice notice--info"><p>Zum Test 3 gehören je nach Semester XPath, XQuery, DTD und SQLX. Plane etwa <b>5–8 Minuten pro Aufgabe</b> ein.</p></div>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Test</th><th>Aufgaben</th><th>Themen</th><th>Letztes Ergebnis</th><th></th></tr></thead>
    <tbody>${I.probetests.map((t) => {
      const r = s.probetests[t.id];
      const themen = [...new Set(t.aufgaben.map((i) => SPRACHE[I.byId[i].sprache]))].join(', ');
      return `<tr><td><a href="#/probetest/${t.id}">${esc(t.titel)}</a><br><span class="small muted">${esc(t.datum)}</span></td>
        <td class="num">${t.aufgaben.length}</td><td>${esc(themen)}</td>
        <td>${r ? `<b>${r.richtig}/${r.gesamt}</b> <span class="small muted">am ${new Date(r.datum).toLocaleDateString('de-DE')}</span>` : '<span class="muted">–</span>'}</td>
        <td><a class="btn btn--small" href="#/probetest/${t.id}">${r ? 'Nochmal' : 'Starten'}</a></td></tr>`;
    }).join('')}</tbody></table></div>`;
}

export async function seiteProbetest(main, id, status, setCleanup) {
  const I = await inhalt();
  const t = I.probetests.find((x) => x.id === id);
  if (!t) { main.innerHTML = '<h1>Probetest nicht gefunden</h1>'; return; }
  const KEY = `probetest-${t.id}`;
  const laden = () => JSON.parse(sessionStorage.getItem(KEY) || 'null');
  const sichern = (x) => sessionStorage.setItem(KEY, JSON.stringify(x));
  let z = laden();
  const aufgaben = t.aufgaben.map((i) => I.byId[i]);

  if (!z || z.phase === 'intro') {
    main.innerHTML = `<p class="crumbs"><a href="#/">Start</a> › <a href="#/probetests">Probetests</a> › ${esc(t.titel)}</p>
      <h1>${esc(t.titel)}</h1>
      <p class="lead">${aufgaben.length} Aufgaben: ${aufgaben.map((a) => esc(a.titel)).join(' · ')}</p>
      <div class="notice"><h3>Regeln wie im Test</h3><ul>
        <li>Kein Ausführen, keine Live-Vorschau, keine Hinweise.</li>
        <li>Die Daten (Anhänge) kannst du ansehen.</li>
        <li>Nach Ablauf der Zeit wird automatisch abgegeben.</li>
        <li>Du kannst die Seite verlassen und zurückkommen, die Zeit läuft weiter.</li></ul></div>
      <p class="row"><label class="field-inline" for="dauer">Zeit</label>
        <select class="select" id="dauer"><option value="20">20 Minuten</option><option value="30" selected>30 Minuten</option><option value="45">45 Minuten</option><option value="0">ohne Zeitlimit</option></select>
        <button class="btn btn--primary" id="los" type="button">${ICON.uhr} Test starten</button></p>`;
    $('#los', main).addEventListener('click', () => {
      sichern({ phase: 'laeuft', start: Date.now(), dauer: Number($('#dauer', main).value), codes: {} });
      seiteProbetest(main, id, status, setCleanup);
    });
    return;
  }

  if (z.phase === 'fertig') return probetestErgebnis(main, t, aufgaben, z, () => { sessionStorage.removeItem(KEY); seiteProbetest(main, id, status, setCleanup); });

  // ── läuft
  main.innerHTML = `<div class="exambar" role="region" aria-label="Probetest">
      <span class="exambar__title">${esc(t.titel)}</span>
      <span class="exambar__timer" id="timer" role="timer" aria-live="off"></span>
      <span class="spacer"></span>
      <button class="btn btn--primary" id="abgabe" type="button">Abgeben</button>
    </div>
    <h1 class="visually-hidden">${esc(t.titel)}</h1>
    <div id="tasks"></div>`;
  const tasks = $('#tasks', main);
  for (const [n, a] of aufgaben.entries()) {
    const sec = el('section', { class: 'exam-task', 'aria-labelledby': `t${n}` });
    sec.innerHTML = `<div class="exam-task__head"><h2 id="t${n}">Aufgabe ${n + 1}</h2><span class="chip">${SPRACHE[a.sprache]}</span><span class="muted small">${esc(a.quelle)}</span></div>
      <div class="workspace" style="margin-top:var(--s-4)">
        <div class="panel"><div class="card task-text">${a.aufgabe}${a.sprache === 'xquery' && a.daten ? `<p class="small muted">Datei: <code>${esc(a.daten)}</code></p>` : ''}</div>
          ${a.daten ? `<details class="more"><summary>Anhang: ${esc(a.daten)}</summary><div data-daten></div></details>` : ''}
          ${a.tabellen ? `<details class="more"><summary>Anhang: Tabellen</summary>${codeBlock(a.tabellen, 'sql')}</details>` : ''}
        </div>
        <div class="panel"><h4>Lösung</h4><div data-ed></div></div>
      </div>`;
    tasks.append(sec);
    if (a.daten) {
      const d = $('details', sec);
      d.addEventListener('toggle', () => { if (d.open && !d._v) { d._v = true; createXmlView($('[data-daten]', sec), a.daten, { live: false }); } });
    }
    createEditor($('[data-ed]', sec), {
      lang: a.sprache, value: z.codes[a.id] || '', label: `Lösung Aufgabe ${n + 1}`, minRows: 5,
      onRun: () => toast('Im Probetest wird nicht ausgeführt, wie im echten Test.'),
      onCheck: () => toast('Geprüft wird bei der Abgabe.'),
      onChange: (v) => { z = laden(); z.codes[a.id] = v; sichern(z); },
    });
  }
  const timer = $('#timer', main);
  let abgegeben = false;
  async function abgeben(automatisch = false) {
    if (abgegeben) return;
    if (!automatisch) {
      const leer = aufgaben.filter((a) => !(laden().codes[a.id] || '').trim()).length;
      const ok = await bestaetigen({ titel: 'Test abgeben?', text: leer ? `${leer} Aufgabe(n) sind noch leer.` : 'Danach werden alle Lösungen geprüft.', ja: 'Abgeben', nein: 'Weiter schreiben' });
      if (!ok) return;
    }
    abgegeben = true;
    clearInterval(iv);
    main.innerHTML = '<h1>Wird geprüft …</h1><p class="muted">BaseX prüft deine Lösungen.</p>';
    z = laden();
    const erg = {};
    for (const a of aufgaben) {
      const code = z.codes[a.id] || '';
      try { erg[a.id] = code.trim() ? await api('/api/pruefen', { id: a.id, code }) : { status: 'falsch', meldung: 'Nicht bearbeitet.' }; } catch (e) { erg[a.id] = { status: 'fehler', meldung: e.message }; }
      if (erg[a.id].status !== 'ohne-oracle') store.setAufgabe(a.id, { status: erg[a.id].status === 'fehler' ? 'falsch' : erg[a.id].status, code, versuche: (store.aufgabe(a.id).versuche || 0) + 1 });
    }
    z = { ...z, phase: 'fertig', ende: Date.now(), erg };
    sichern(z);
    const gewertet = aufgaben.filter((a) => erg[a.id].status !== 'ohne-oracle');
    store.set((s) => { s.probetests[t.id] = { datum: Date.now(), richtig: gewertet.filter((a) => erg[a.id].status === 'richtig').length, gesamt: gewertet.length }; });
    probetestErgebnis(main, t, aufgaben, z, () => { sessionStorage.removeItem(KEY); seiteProbetest(main, id, status, setCleanup); });
  }
  function tick() {
    const vergangen = Math.floor((Date.now() - z.start) / 1000);
    if (!z.dauer) { timer.textContent = `${Math.floor(vergangen / 60)}:${String(vergangen % 60).padStart(2, '0')}`; return; }
    const rest = z.dauer * 60 - vergangen;
    if (rest <= 0) { timer.textContent = '0:00'; abgeben(true); return; }
    timer.textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
    timer.classList.toggle('is-low', rest <= 300);
    if (rest === 300) toast('Noch 5 Minuten.');
  }
  const iv = setInterval(tick, 1000);
  tick();
  setCleanup(() => clearInterval(iv));
  $('#abgabe', main).addEventListener('click', () => abgeben(false));
}

function probetestErgebnis(main, t, aufgaben, z, neu) {
  const erg = z.erg;
  const gewertet = aufgaben.filter((a) => erg[a.id].status !== 'ohne-oracle');
  const richtig = gewertet.filter((a) => erg[a.id].status === 'richtig').length;
  const min = Math.round((z.ende - z.start) / 60000);
  main.innerHTML = `<p class="crumbs"><a href="#/">Start</a> › <a href="#/probetests">Probetests</a> › ${esc(t.titel)}</p>
    <h1>Ergebnis: ${esc(t.titel)}</h1>
    <div class="row" style="margin-bottom:var(--s-6)"><span class="score">${richtig}/${gewertet.length}</span>
      <span class="muted">richtig · ${min} Minuten${aufgaben.length !== gewertet.length ? ` · ${aufgaben.length - gewertet.length} SQLX-Aufgabe(n) selbst prüfen` : ''}</span>
      <span class="grow"></span><button class="btn" id="neu" type="button">Nochmal schreiben</button></div>
    ${aufgaben.map((a, n) => {
      const r = erg[a.id];
      return `<section class="exam-task"><div class="exam-task__head"><h2>Aufgabe ${n + 1}: ${esc(a.titel)}</h2>${badge(r.status)}</div>
        <div class="workspace" style="margin-top:var(--s-4)">
          <div class="panel"><h4>Deine Lösung</h4>${codeBlock(z.codes[a.id] || '(leer)', a.sprache)}
            ${r.status === 'ohne-oracle' ? '' : ergebnisHtml(r, { erwartetOffen: true })}</div>
          <div class="panel"><div class="solution__box"><h4>Musterlösung</h4>${codeBlock(a.loesung, a.sprache)}<p>${a.erklaerung}</p>
            <a class="cta" href="#/aufgabe/${a.id}">Aufgabe einzeln üben</a></div></div>
        </div></section>`;
    }).join('')}`;
  $('#neu', main).addEventListener('click', neu);
}

// ══════════════════════════════════════════════════════════════════
// Quiz
// ══════════════════════════════════════════════════════════════════
const THEMEN = { alle: 'Alle', grundlagen: 'Grundlagen', dtd: 'DTD', xpath: 'XPath', xquery: 'XQuery', update: 'Update', sqlx: 'SQLX' };
export function seiteQuiz(main, params) {
  const thema = params.get('t') || 'alle';
  let fragen = QUIZ.map((q, i) => ({ ...q, i })).filter((q) => thema === 'alle' || q.thema === thema);
  if (params.get('falsch')) {
    const s = store.get();
    fragen = fragen.filter((q) => s.quiz[q.i] === false);
  }
  let pos = 0;
  let punkte = 0;
  function zeichnen() {
    const s = store.get();
    const falsche = QUIZ.filter((_, i) => s.quiz[i] === false).length;
    const kopf = `<p class="crumbs"><a href="#/">Start</a> › Quiz</p><h1>Quiz</h1>
      <div class="toolbar"><div class="seg" role="group" aria-label="Thema">${Object.entries(THEMEN).map(([k, v]) =>
        `<a class="seg__item" href="#/quiz${k === 'alle' ? '' : '?t=' + k}" aria-pressed="${k === thema && !params.get('falsch')}">${v}</a>`).join('')}</div>
        ${falsche ? `<a class="seg__item" href="#/quiz?falsch=1" aria-pressed="${!!params.get('falsch')}">Nur falsch beantwortete (${falsche})</a>` : ''}</div>`;
    if (!fragen.length) { main.innerHTML = kopf + '<p class="empty">Keine Fragen in dieser Auswahl.</p>'; return; }
    if (pos >= fragen.length) {
      main.innerHTML = kopf + `<div class="quiz"><p class="score">${punkte}/${fragen.length}</p><p class="lead">richtig beantwortet.</p>
        <div class="actions"><button class="btn btn--primary" id="wdh" type="button">Nochmal</button>
        ${falsche ? '<a class="btn" href="#/quiz?falsch=1">Falsche wiederholen</a>' : ''}</div></div>`;
      $('#wdh', main).addEventListener('click', () => { pos = 0; punkte = 0; zeichnen(); });
      return;
    }
    const q = fragen[pos];
    main.innerHTML = kopf + `<div class="quiz">
      <div class="quiz__progress"><span class="small muted">Frage ${pos + 1} von ${fragen.length} · ${THEMEN[q.thema]}</span><span class="bar"><span style="width:${(100 * pos) / fragen.length}%"></span></span></div>
      <p class="quiz__q" id="frage">${q.frage}</p>
      <ul class="quiz__opts" role="group" aria-labelledby="frage">${q.optionen.map((o, i) =>
        `<li><button class="quiz__opt" type="button" data-i="${i}"><span class="quiz__key">${i + 1}</span><span>${o}</span></button></li>`).join('')}</ul>
      <div id="fb" aria-live="polite"></div></div>`;
    const btns = $$('.quiz__opt', main);
    btns[0].focus();
    function waehle(i) {
      if (btns[0].disabled) return;
      const ok = i === q.richtig;
      if (ok) punkte++;
      store.set((s) => { s.quiz[q.i] = ok; });
      btns.forEach((b, j) => { b.disabled = true; if (j === q.richtig) b.classList.add('is-right'); else if (j === i) b.classList.add('is-wrong'); });
      $('#fb', main).innerHTML = `<div class="notice ${ok ? 'notice--ok' : 'notice--warn'}"><p><b>${ok ? 'Richtig.' : 'Leider falsch.'}</b> ${q.erklaerung}</p></div>
        <button class="btn btn--primary" id="weiter" type="button">${pos + 1 < fragen.length ? 'Nächste Frage' : 'Auswertung'}</button>`;
      $('#weiter', main).addEventListener('click', () => { pos++; zeichnen(); });
      $('#weiter', main).focus();
    }
    btns.forEach((b) => b.addEventListener('click', () => waehle(Number(b.dataset.i))));
    main.onkeydown = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= btns.length) waehle(n - 1);
    };
  }
  zeichnen();
}

// ══════════════════════════════════════════════════════════════════
// Spielwiese
// ══════════════════════════════════════════════════════════════════
const BEISPIEL = {
  xpath: { daten: 'zoo.xml', code: "//Tier[@gewicht > 100]/@art" },
  xquery: { daten: 'bibliothek.xml', code: 'for $b in doc("bibliothek.xml")//buch\nwhere xs:integer($b/erscheinungsjahr) > 2000\norder by $b/titel\nreturn <buch>{$b/titel/text()}</buch>' },
  update: { daten: 'laender.xml', code: 'delete node doc("laender.xml")//Land[@id="V"]' },
  dtd: { daten: null, code: '<!ELEMENT zoo (tier+)>\n<!ELEMENT tier (#PCDATA)>\n<!ATTLIST tier art CDATA #REQUIRED>' },
  sqlx: { daten: null, code: 'select XMLElement("autoren",\n         XMLAgg(XMLElement("autor", a.name)))\nfrom autor a' },
};
export async function seiteSpielwiese(main, status) {
  const neu = JSON.parse(sessionStorage.getItem('spielwiese-neu') || 'null');
  sessionStorage.removeItem('spielwiese-neu');
  const gespeichert = JSON.parse(localStorage.getItem('db2-spielwiese') || 'null');
  const zs = gespeichert || { lang: 'xpath', ...BEISPIEL.xpath };
  zs.codes ??= {};
  if (neu) { zs.lang = neu.lang; zs.code = neu.code; if (neu.daten) zs.daten = neu.daten; }
  zs.lang = zs.lang === 'xml' ? 'xquery' : zs.lang;
  zs.codes[zs.lang] = zs.code;
  if (!zs.daten && (zs.lang === 'xpath' || zs.lang === 'update')) zs.daten = BEISPIEL[zs.lang].daten;
  zs.xml ??= '<zoo>\n  <tier art="Biber">Benno</tier>\n</zoo>';
  const merken = () => localStorage.setItem('db2-spielwiese', JSON.stringify(zs));

  main.innerHTML = `<p class="crumbs"><a href="#/">Start</a> › Spielwiese</p><h1>Spielwiese</h1>
    <div class="toolbar">
      <div class="seg" role="group" aria-label="Sprache">${Object.entries(SPRACHE).map(([k, v]) => `<button class="seg__item" type="button" data-lang="${k}" aria-pressed="${k === zs.lang}">${v}</button>`).join('')}</div>
      <label class="field-inline" id="datenwahl">Daten <select class="select" id="daten">${DATEIEN.map((d) => `<option ${d === zs.daten ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
      <button class="btn btn--small btn--ghost" id="bsp" type="button">Beispiel laden</button>
    </div>
    <div class="workspace">
      <div class="panel">
        <h4><label for="sw-ta">Code</label></h4><div id="ed"></div>
        <div id="dtdxml"></div>
        <div class="run-bar"><button class="btn btn--primary" id="run" type="button">${ICON.play} Ausführen</button><span class="spacer"></span>${kuerzelHinweis(false)}</div>
        <div id="info"></div>
        <div id="out"></div>
      </div>
      <div class="panel" id="rechts"></div>
    </div>`;
  let view = null;
  const live = debounce((v) => view?.xpath(v), 250);
  const ed = createEditor($('#ed', main), {
    lang: zs.lang, value: zs.code, label: 'Code',
    onRun: () => run(),
    onChange: (v) => { zs.code = v; zs.codes[zs.lang] = v; merken(); if (zs.lang === 'xpath') live(v); },
  });
  ed.textarea.id = 'sw-ta';
  let xmlEd = null;

  async function rechtsNeu() {
    const r = $('#rechts', main);
    $('#datenwahl', main).hidden = !['xpath', 'xquery', 'update'].includes(zs.lang);
    $('#dtdxml', main).innerHTML = '';
    xmlEd = null;
    $('#info', main).innerHTML = {
      xpath: '<p class="small muted">Der Ausdruck läuft auf der gewählten Datei. Treffer werden rechts live markiert (Browser-XPath 1.0). „Ausführen“ nutzt BaseX mit XPath 3.1.</p>',
      xquery: '<p class="small muted">Öffne Dokumente mit <code>doc("datei.xml")</code>. Rechts siehst du die gewählte Datei.</p>',
      update: '<p class="small muted">Das Update läuft auf einer Kopie. Danach wird die gewählte Datei angezeigt.</p>',
      dtd: '<p class="small muted">Die DTD wird gegen das XML-Dokument geprüft.</p>',
      sqlx: status.oracle ? '<p class="small muted">Läuft gegen Oracle (Schema db2).</p>' : '<div class="notice notice--warn"><p>Oracle läuft nicht. Starte es mit <code>./oracle.sh start</code> (Windows: <code>.\\oracle.ps1 start</code>).</p></div>',
    }[zs.lang];
    if (zs.lang === 'dtd') {
      $('#dtdxml', main).innerHTML = '<h4 style="margin-top:var(--s-4)"><label for="sw-xml">XML-Dokument zum Prüfen</label></h4><div id="xmled"></div>';
      xmlEd = createEditor($('#xmled', main), { lang: 'xml', value: zs.xml, label: 'XML-Dokument', minRows: 5, onRun: () => run(), onChange: (v) => { zs.xml = v; merken(); } });
      xmlEd.textarea.id = 'sw-xml';
      r.innerHTML = '';
      return;
    }
    if (zs.lang === 'sqlx') { r.innerHTML = `<h4>Tabellen (Schema db2)</h4>${codeBlock(`verlag(id, name)
buch(isbn, titel, verlag_fk)
autor(id, geburtsdatum, name)
buch_autor(buch_fk, autor_fk, position)
gebaeude(id, bezeichnung, strasse, hausnummer)
geschoss(id, stockwerk, gebaeude_fk)
raumtyp(id, bezeichnung)
raum(id, nummer, quadratmeter, arbeitsplaetze, typ, geschoss_fk)
flughafen_xml(iata, content XMLTYPE)`, 'sql')}`; return; }
    r.innerHTML = '<h4>Daten</h4><div id="xv"></div>';
    view = await createXmlView($('#xv', r), zs.daten, { live: zs.lang === 'xpath', hoch: true });
    if (zs.lang === 'xpath') view.xpath(ed.value);
  }
  $$('.seg__item', main).forEach((b) => b.addEventListener('click', () => {
    zs.lang = b.dataset.lang;
    $$('.seg__item', main).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    ed.setLang(zs.lang);
    ed.value = zs.codes[zs.lang] ?? BEISPIEL[zs.lang].code;
    zs.code = ed.value; zs.codes[zs.lang] = ed.value;
    merken();
    $('#out', main).innerHTML = '';
    rechtsNeu();
  }));
  $('#daten', main).addEventListener('change', (e) => { zs.daten = e.target.value; merken(); rechtsNeu(); });
  $('#bsp', main).addEventListener('click', () => {
    const b = BEISPIEL[zs.lang];
    ed.value = b.code; zs.code = b.code; zs.codes[zs.lang] = b.code;
    if (b.daten) { zs.daten = b.daten; $('#daten', main).value = b.daten; }
    merken(); rechtsNeu();
  });
  async function run() {
    const btn = $('#run', main);
    btn.classList.add('is-busy');
    try {
      const r = await api('/api/ausfuehren', { sprache: zs.lang, code: ed.value, daten: zs.daten, xml: xmlEd?.value,
        pruefung: zs.lang === 'update' ? `doc("${zs.daten}")` : undefined });
      $('#out', main).innerHTML = ergebnisHtml({ ...r, status: r.ok ? undefined : 'fehler' }, { titel: 'Ausgabe' });
    } catch (e) { $('#out', main).innerHTML = ergebnisHtml({ status: 'fehler', fehler: e.message }); }
    btn.classList.remove('is-busy');
  }
  $('#run', main).addEventListener('click', run);
  await rechtsNeu();
}

export { STATUS_TEXT };

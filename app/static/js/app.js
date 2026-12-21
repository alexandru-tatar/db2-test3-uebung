// Router, Navigation, Kopfzeile.
import { api, inhalt, store, $, $$, esc } from './lib.js';
import { KAPITEL } from './content/theorie.js';
import {
  seiteStart, seiteLernen, seiteSpick, seiteAufgaben, seiteAufgabe, seiteProbetests, seiteProbetest, seiteQuiz, seiteSpielwiese,
} from './pages.js';

const main = $('#main');
let status = { basex: true, oracle: false };
let cleanup = null;

async function nav() {
  const I = await inhalt();
  const s = store.get();
  const geloest = (k) => I.aufgaben.filter((a) => a.kapitel === k && s.aufgaben[a.id]?.status === 'richtig').length;
  const gesamt = (k) => I.aufgaben.filter((a) => a.kapitel === k).length;
  const link = (href, text, extra = '') => `<li><a href="${href}">${text}${extra}</a></li>`;
  const markup = `
    <p class="nav__group">Start</p>
    <ul class="nav__list">${link('#/', 'Übersicht')}</ul>
    <p class="nav__group">Lernen</p>
    <ul class="nav__list">
      ${KAPITEL.map((k) => link(`#/lernen/${k.id}`, `${k.nr}. ${esc(k.titel)}`, s.gelesen[k.id] ? '<span class="nav__count" aria-label="gelesen">✓</span>' : '')).join('')}
      ${link('#/spick', 'Spickzettel')}
    </ul>
    <p class="nav__group">Üben</p>
    <ul class="nav__list">
      ${link('#/aufgaben', 'Alle Aufgaben', `<span class="nav__count">${I.aufgaben.filter((a) => s.aufgaben[a.id]?.status === 'richtig').length}/${I.aufgaben.length}</span>`)}
      ${I.kapitel.map((k) => link(`#/aufgaben?k=${k.id}`, esc(k.titel), `<span class="nav__count">${geloest(k.id)}/${gesamt(k.id)}</span>`)).join('')}
      ${link('#/quiz', 'Quiz')}
      ${link('#/spielwiese', 'Spielwiese')}
    </ul>
    <p class="nav__group">Testen</p>
    <ul class="nav__list">${link('#/probetests', 'Probetests', `<span class="nav__count">${Object.keys(s.probetests).length}/${I.probetests.length}</span>`)}</ul>`;
  $$('[data-nav]').forEach((n) => { n.innerHTML = markup; });
  markiereNav();
}

function markiereNav() {
  const h = location.hash || '#/';
  $$('[data-nav] a').forEach((a) => {
    const href = a.getAttribute('href');
    const aktiv = href === h || (href !== '#/' && !href.includes('?') && h.startsWith(href + '/')) ||
      (href === '#/aufgaben' && h.startsWith('#/aufgabe/')) || (href === '#/probetests' && h.startsWith('#/probetest/'));
    if (aktiv) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function meta() {
  $('#meta').innerHTML = `
    <span class="status-dot status-dot--${status.basex ? 'on' : 'off'}" title="XPath/XQuery-Prozessor">BaseX</span>
    <span class="status-dot status-dot--${status.oracle ? 'on' : 'off'}" title="${status.oracle ? 'Oracle verbunden' : 'Oracle aus: ./oracle.sh start bzw. .\\oracle.ps1 start'}">Oracle</span>`;
}

async function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  main.onkeydown = null;
  const [pfad, query = ''] = (location.hash.slice(1) || '/').split('?');
  const params = new URLSearchParams(query);
  const teile = pfad.split('/').filter(Boolean);
  const setCleanup = (fn) => { cleanup = fn; };
  markiereNav();
  try {
    switch (teile[0]) {
      case undefined: await seiteStart(main); document.title = 'DB2 Test 3 · XML lernen'; break;
      case 'lernen': seiteLernen(main, teile[1]); document.title = 'Lernen · DB2 Test 3'; break;
      case 'spick': seiteSpick(main); document.title = 'Spickzettel · DB2 Test 3'; break;
      case 'aufgaben': await seiteAufgaben(main, params); document.title = 'Aufgaben · DB2 Test 3'; break;
      case 'aufgabe': await seiteAufgabe(main, teile[1], status); document.title = `${teile[1]} · DB2 Test 3`; break;
      case 'probetests': await seiteProbetests(main); document.title = 'Probetests · DB2 Test 3'; break;
      case 'probetest': await seiteProbetest(main, teile[1], status, setCleanup); document.title = 'Probetest · DB2 Test 3'; break;
      case 'quiz': seiteQuiz(main, params); document.title = 'Quiz · DB2 Test 3'; break;
      case 'spielwiese': await seiteSpielwiese(main, status); document.title = 'Spielwiese · DB2 Test 3'; break;
      default: main.innerHTML = '<h1>Seite nicht gefunden</h1><p><a class="cta" href="#/">Zur Übersicht</a></p>';
    }
  } catch (e) {
    console.error(e);
    main.innerHTML = `<h1>Fehler</h1><div class="notice notice--warn"><p>${esc(e.message)}</p><p>Läuft der Server noch? Starte ihn mit <code>./lernen.sh</code> (Windows: <code>lernen.bat</code>).</p></div>`;
  }
  $$('details.nav-narrow').forEach((d) => { d.open = false; });
  if (!location.hash.includes('#/lernen') || !history.state) window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

window.addEventListener('hashchange', route);
window.addEventListener('fortschritt', () => nav());

(async () => {
  try { status = await api('/api/status'); } catch { status = { basex: false, oracle: false }; }
  meta();
  await nav();
  await route();
})();

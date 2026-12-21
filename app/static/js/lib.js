// Gemeinsame Helfer: API, Fortschritt, DOM, Dialoge.

const TOKEN = document.querySelector('meta[name="token"]').content;

export async function api(pfad, daten) {
  const opt = { headers: { 'X-Token': TOKEN } };
  if (daten !== undefined) {
    opt.method = 'POST';
    opt.headers['Content-Type'] = 'application/json';
    opt.body = JSON.stringify(daten);
  }
  const r = await fetch(pfad, opt);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.fehler || `HTTP ${r.status}`);
  return j;
}

let _inhalt;
export async function inhalt() {
  if (!_inhalt) {
    _inhalt = fetch('/content/aufgaben.json').then((r) => r.json()).then((j) => {
      j.byId = Object.fromEntries(j.aufgaben.map((a) => [a.id, a]));
      return j;
    });
  }
  return _inhalt;
}

const _xml = new Map();
export function ladeXml(name) {
  if (!_xml.has(name)) _xml.set(name, fetch('/daten/' + encodeURIComponent(name)).then((r) => r.text()));
  return _xml.get(name);
}

// ── Fortschritt (localStorage) ─────────────────────────────────────
const KEY = 'db2-test3-v1';
function lesen() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
export const store = {
  get() { const s = lesen(); s.aufgaben ??= {}; s.quiz ??= {}; s.probetests ??= {}; s.gelesen ??= {}; return s; },
  set(fn) { const s = this.get(); fn(s); localStorage.setItem(KEY, JSON.stringify(s)); window.dispatchEvent(new Event('fortschritt')); },
  aufgabe(id) { return this.get().aufgaben[id] || { status: 'offen' }; },
  setAufgabe(id, patch) {
    this.set((s) => {
      const alt = s.aufgaben[id] || { status: 'offen', versuche: 0 };
      // "richtig" wird nie durch schlechteren Status ueberschrieben
      if (patch.status && alt.status === 'richtig' && patch.status !== 'richtig') delete patch.status;
      s.aufgaben[id] = { ...alt, ...patch, zeit: Date.now() };
    });
  },
};

// ── DOM ────────────────────────────────────────────────────────────
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function html(strings, ...werte) {
  return strings.reduce((acc, s, i) => acc + s + (i < werte.length ? (werte[i]?.__html ?? esc(werte[i])) : ''), '');
}
export const roh = (s) => ({ __html: s });
export function el(tag, attrs = {}, inner = '') {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  if (inner) e.innerHTML = inner;
  return e;
}

export const ICON = {
  buch: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/></svg>',
  stift: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
  uhr: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  frage: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/></svg>',
  spiel: '<svg class="icon" viewBox="0 0 24 24"><path d="M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16"/></svg>',
  zettel: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>',
  start: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};

// ── Dialog: genau zwei Buttons ──────────────────────────────────────
export function bestaetigen({ titel, text, ja = 'Ja', nein = 'Abbrechen' }) {
  const d = $('#dialog');
  d.innerHTML = html`<h2>${titel}</h2><p>${roh(text)}</p>
    <div class="dialog__actions"><button class="btn" value="nein">${nein}</button><button class="btn btn--primary" value="ja">${ja}</button></div>`;
  return new Promise((resolve) => {
    d.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { d.close(b.value); }));
    d.addEventListener('close', () => resolve(d.returnValue === 'ja'), { once: true });
    d.returnValue = '';
    d.showModal();
    d.querySelector('[value="nein"]').focus();
  });
}

let toastTimer;
export function toast(text) {
  let t = $('.toast');
  if (!t) { t = el('div', { class: 'toast', role: 'status' }); document.body.append(t); }
  t.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 3500);
}

export const SPRACHE = { xpath: 'XPath', xquery: 'XQuery', update: 'XQuery Update', dtd: 'DTD', sqlx: 'SQL' };
export const STATUS_TEXT = { richtig: 'gelöst', teilweise: 'fast', falsch: 'falsch', offen: 'offen', fehler: 'Fehler', 'ohne-oracle': 'selbst prüfen' };
export function badge(status) {
  const s = status === 'fehler' ? 'falsch' : status === 'ohne-oracle' ? 'offen' : (status || 'offen');
  return `<span class="badge badge--${s}">${STATUS_TEXT[status] || 'offen'}</span>`;
}

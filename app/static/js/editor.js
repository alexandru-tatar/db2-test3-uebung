// Code-Editor: Textarea mit Syntax-Overlay, Zeilennummern, Tastenkuerzeln.
import { highlight } from './highlight.js';
import { el } from './lib.js';

export const MOD = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Strg';

export function createEditor(host, { lang = 'xquery', value = '', placeholder = '', label = 'Code', onRun, onCheck, onChange, minRows = 6 } = {}) {
  const wrap = el('div', { class: 'editor' });
  const lines = el('pre', { class: 'editor__lines', 'aria-hidden': 'true' });
  const area = el('div', { class: 'editor__area' });
  const hl = el('pre', { class: 'editor__hl', 'aria-hidden': 'true' });
  const ta = el('textarea', {
    class: 'editor__ta', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off',
    'aria-label': label, placeholder,
  });
  area.append(hl, ta);
  wrap.append(lines, area);
  host.replaceChildren(wrap);

  let sprache = lang;
  let escGedrueckt = false;

  function render() {
    const v = ta.value;
    hl.innerHTML = highlight(v, sprache) + '\n';
    const n = Math.max(v.split('\n').length, minRows);
    lines.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
    ta.rows = n;
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
  }

  function einfuegen(text) {
    ta.focus();
    if (!document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
    }
    render();
    onChange?.(ta.value);
  }

  ta.addEventListener('input', () => { render(); onChange?.(ta.value); });
  ta.addEventListener('scroll', () => { hl.style.transform = `translateX(${-ta.scrollLeft}px)`; });
  ta.addEventListener('keydown', (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === 'Enter') {
      e.preventDefault();
      (e.shiftKey ? onCheck : onRun)?.();
      return;
    }
    if (e.key === 'Escape') { escGedrueckt = true; return; }
    if (e.key === 'Tab' && !escGedrueckt && !e.shiftKey) {
      e.preventDefault();
      einfuegen('  ');
      return;
    }
    escGedrueckt = false;
    if (e.key === 'Enter' && !mod && !e.shiftKey && !e.altKey) {
      const vor = ta.value.slice(0, ta.selectionStart);
      const zeile = vor.slice(vor.lastIndexOf('\n') + 1);
      let indent = zeile.match(/^\s*/)[0];
      if (/[{(\[>]\s*$/.test(zeile) && !/^\s*<\//.test(zeile) && !/\/>\s*$/.test(zeile)) indent += '  ';
      e.preventDefault();
      einfuegen('\n' + indent);
    }
  });

  ta.value = value;
  render();

  return {
    textarea: ta,
    get value() { return ta.value; },
    set value(v) { ta.value = v; render(); },
    setLang(l) { sprache = l; render(); },
    focus() { ta.focus(); },
    insert: einfuegen,
  };
}

export function kuerzelHinweis(mitPruefen = true) {
  return `<span class="kbd-hint"><kbd>${MOD}</kbd>+<kbd>Enter</kbd> ausführen${mitPruefen ? ` · <kbd>${MOD}</kbd>+<kbd>⇧</kbd>+<kbd>Enter</kbd> prüfen` : ''} · <kbd>Esc</kbd> dann <kbd>Tab</kbd> verlässt den Editor</span>`;
}

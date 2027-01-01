export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false));
  return el;
}
// For our own drawings only, never for anything a person typed.
export function svg(markup, cls = '') {
  const el = h('span', { class: `art ${cls}` });
  el.innerHTML = markup;
  return el;
}
export const rich = s => s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map(p =>
  p[0] === '`' ? h('code', {}, p.slice(1, -1)) : p.startsWith('**') ? h('strong', {}, p.slice(2, -2)) : p);

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Code on an X-ray film.
const PAINT = {
  js: /("[^"]*")|(\/\/.*)|\b(let|const|if|else|for|of|function|return|true|false)\b|(\b\d+(?:\.\d+)?\b)/g,
  html: /("[^"]*")|(<!--.*?-->)|(<\/?[a-z]+[1-6]?|>)|(\u0000)/g,
  css: /("[^"]*")|(\/\*.*?\*\/)|(^[^{}:]+(?={))|(#[0-9a-f]{3,6}\b|\b\d+px\b)/gm,
};
function paint(line, lang) {
  const pattern = PAINT[lang];
  if (!pattern) return [line];
  const out = [];
  let last = 0;
  for (const m of line.matchAll(pattern)) {
    out.push(line.slice(last, m.index), h('span', { class: ['', 'str', 'com', 'key', 'num'][m.slice(1).findIndex(Boolean) + 1] }, m[0]));
    last = m.index + m[0].length;
  }
  return [...out, line.slice(last)];
}
export function film(code, lang = 'js', numbered = false) {
  return h('div', { class: `film ${lang}${numbered ? ' numbered' : ''}` },
    h('pre', {}, code.split('\n').map(l => h('span', { class: 'line' }, ...paint(l, lang), '\n'))));
}

// Renders learner HTML/CSS with scripts off and no access to the game.
export function previewFrame() {
  const frame = h('iframe', { sandbox: '', title: 'Így látszik a böngészőben' });
  const el = h('div', { class: 'browser' }, h('span', {}, 'Böngésző'), frame);
  el.show = html => {
    frame.srcdoc = `<!DOCTYPE html><meta charset="utf-8"><base href="about:blank"><style>body{font:17px/1.4 sans-serif;margin:12px;color:#1d3330;background:#fff}img{min-width:60px;min-height:40px}</style>${html}`;
  };
  return el;
}

import data from '../data/quotes.json';

/** Tutte le gocce, con ID permanente (id), autore (a), slug autore (as), fonte (f), testo (t), slug testo (s). */
export const quotes = data;

export const quoteUrl = (q) => `/goccia/${q.as}/${q.s}-${q.id}/`;
export const authorUrl = (slug) => `/goccia/${slug}/`;

export function authors() {
  const map = new Map();
  for (const q of quotes) {
    if (!map.has(q.as)) map.set(q.as, { slug: q.as, name: q.a, quotes: [] });
    map.get(q.as).quotes.push(q);
  }
  // i "titoli" tra virgolette (es. le sigle dei cartoni) vanno in fondo, dopo gli autori veri
  const titled = (n) => /^[“"«]/.test(n);
  return [...map.values()].sort((x, y) => titled(x.name) - titled(y.name) || x.name.localeCompare(y.name, 'it'));
}

export const excerpt = (t, n = 155) => {
  const s = t.replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;
};

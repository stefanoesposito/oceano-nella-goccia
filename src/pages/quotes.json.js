import { quotes, quoteUrl } from '../lib/quotes.js';
// Dati per il client: id, autore, fonte, testo, url
export function GET() {
  const out = quotes.map((q) => ({ id: q.id, a: q.a, f: q.f || undefined, t: q.t, u: quoteUrl(q) }));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}

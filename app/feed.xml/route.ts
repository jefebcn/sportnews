/** Il feed RSS delle notizie (per lettori di feed, aggregatori e Google News). */
import { articoli } from '@/lib/contenuti/articoli';
import { SITO } from '@/lib/sito';

export const revalidate = 600;

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const voci = articoli()
    .slice(0, 30)
    .map((a) => {
      const url = `${SITO.url}/notizie/${a.slug}`;
      return `    <item>
      <title>${xml(a.titolo)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${xml(a.sommario)}</description>
      <pubDate>${a.data.toUTCString()}</pubDate>
      <dc:creator>${xml(a.autore)}</dc:creator>${a.sport ? `\n      <category>${xml(a.sport)}</category>` : ''}
    </item>`;
    })
    .join('\n');
  const corpo = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(SITO.nome)}</title>
    <link>${SITO.url}</link>
    <description>${xml(SITO.descrizione)}</description>
    <language>it</language>
    <atom:link href="${SITO.url}/feed.xml" rel="self" type="application/rss+xml" />
${voci}
  </channel>
</rss>
`;
  return new Response(corpo, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=600' } });
}

import { describe, expect, it } from 'vitest';
// @ts-expect-error: modulo .mjs senza tipi
import { FONTI, leggiFsgc, leggiRss, pulisci } from '../scripts/fonti.mjs';

describe('lettore delle fonti', () => {
  it('pulisce CDATA, tag ed entità', () => {
    expect(pulisci('<![CDATA[Calcio, l&#8217;Academy &amp; <b>il</b> Cailungo]]>')).toBe('Calcio, l’Academy & il Cailungo');
  });

  it('legge un feed RSS', () => {
    const xml = `<rss><channel><item><title>Casadei, nuovo record</title><link>https://www.sanmarinortv.sm/sport/x-a1</link>
      <pubDate>Fri, 04 Dec 2026 12:45:00 +0100</pubDate><description>Nei 200 rana.</description><category>Sport samm.</category></item></channel></rss>`;
    const [v] = leggiRss(xml);
    expect(v).toMatchObject({ titolo: 'Casadei, nuovo record', url: 'https://www.sanmarinortv.sm/sport/x-a1', sommario: 'Nei 200 rana.', categorie: ['Sport samm.'] });
    expect(v.data).toBe('2026-12-04T11:45:00.000Z');
  });

  it('tiene solo lo sport di San Marino', () => {
    const smrtv = FONTI.find((f: { id: string }) => f.id === 'smrtv');
    expect(smrtv.tieni({ categorie: ['Calcio Samm.'] })).toBe(true);
    expect(smrtv.tieni({ categorie: ['Calcio'] })).toBe(false);
    expect(smrtv.tieni({ categorie: ['Motori'] })).toBe(false);
  });

  it('legge le schede della federazione', () => {
    const html = `<div class="col-md-6 mb-4 news-block"><div class="card">
      <a href="https://www.fsgc.sm/it/news/x/9">Categoria</a> - <span class="card-date">04 Dicembre 2026</span>
      <a href="https://www.fsgc.sm/it/notizia/futsal-moretti/2517"><h2 class="card-title  my-4">Futsal: Moretti al 59’</h2>
      <p class="card-text">Il Fiorentino...</p></a></div></div>`;
    expect(leggiFsgc(html)).toEqual([
      { titolo: 'Futsal: Moretti al 59’', url: 'https://www.fsgc.sm/it/notizia/futsal-moretti/2517', data: '2026-12-04T12:00:00.000Z', sommario: 'Il Fiorentino...', categorie: [] },
    ]);
  });
});

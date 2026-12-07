import { describe, expect, it } from 'vitest';
// @ts-expect-error: modulo .mjs senza tipi
import { FONTI, leggiFip, leggiFsgc, leggiRss, pulisci } from '../scripts/fonti.mjs';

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

  it('legge i risultati ufficiali FIP del Basket 2000, senza dati personali', () => {
    const fip = FONTI.find((f: { id: string }) => f.id === 'fip-basket2000');
    const base = { ora_partita: '21:15', campo_gioco: 'PALESTRA', citta_campo_gioco: 'VERUCCHIO', giornata: 9, codice_andata_ritorno: 1, cognome_primo_arbitro: 'ROSSI' };
    const json = {
      giornata: 9,
      partite: [
        { ...base, numero_gara: '002865', data_partita: '2026-12-04', casa: 'VILLANOVA BASKET TIGERS VERUCC', ospite: 'BASKET 2000 SAN MARINO', punti_casa: 68, punti_ospite: 66, punti_casa_uff: -1, punti_ospite_uff: -1 },
        { ...base, numero_gara: '002866', data_partita: '2026-12-04', casa: 'TIGERS BK 2014', ospite: 'LIVIO NERI CESENA', punti_casa: 70, punti_ospite: 60, punti_casa_uff: -1, punti_ospite_uff: -1 },
        { ...base, numero_gara: '002870', data_partita: '2026-12-11', casa: 'BASKET 2000 SAN MARINO', ospite: 'SPORTING CLUB CATTOLICA', punti_casa: -1, punti_ospite: -1, punti_casa_uff: -1, punti_ospite_uff: -1 },
      ],
    };
    const classifica = [{ nome_squadra: 'BASKET 2000 SAN MARINO', posizione: 5, punti_classifica: 10, vinte: 5, perse: 3, squadra_dirigente: 'NOME COGNOME' }];
    const voci = leggiFip(json, fip, classifica);
    expect(voci).toHaveLength(1);
    expect(voci[0].titolo).toBe('Villanova Basket Tigers Verucc – Basket 2000 San Marino 68-66 (DR2 girone F, 9ª giornata)');
    expect(voci[0].sommario).toContain('non ancora omologato');
    expect(voci[0].sommario).toContain('5° con 10 punti');
    expect(voci[0].url).toBe('https://fip.it/risultati/?group=campionati-regionali&regione_codice=EM&comitato_codice=REM&sesso=M&codice_campionato=PM&codice_fase=1&codice_girone=85838&codice_ar=1&giornata=9');
    expect(voci[0].data).toBe('2026-12-04T20:15:00.000Z');
    expect(JSON.stringify(voci)).not.toMatch(/ROSSI|COGNOME/i);
  });
});

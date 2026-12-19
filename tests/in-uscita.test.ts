import { describe, expect, it } from 'vitest';
// @ts-expect-error script .mjs senza tipi
import { credito, elencoInUscita, testoInUscita } from '../scripts/in-uscita.mjs';

const art = (slug: string, data: string, extra: Record<string, unknown> = {}) => ({ slug, dati: { titolo: slug, data, sport: 'calcio', ...extra } });
const ora = new Date('2026-12-08T08:00:00+01:00');

describe('elenco dei post in uscita', () => {
  it('tiene da oggi ai prossimi giorni, in ordine, senza bozze', () => {
    const e = elencoInUscita(
      [art('domani', '2026-12-09T09:00:00+01:00'), art('ieri', '2026-12-07T13:00:00+01:00'), art('oggi', '2026-12-08T13:00:00+01:00'), art('bozza', '2026-12-08T09:00:00+01:00', { bozza: true }), art('lontano', '2026-12-20T09:00:00+01:00')],
      ora,
      7,
    );
    expect(e.map((x: { slug: string }) => x.slug)).toEqual(['oggi', 'domani']);
  });

  it('scrive il credito giusto e la copertina quando manca la foto', () => {
    expect(credito({ file: '/foto/a.jpg', fotografo: 'Montanari' })).toBe('© FSGC / Montanari');
    expect(credito({ file: '/foto/r.jpg', fotografo: 'Rossi', fonte: 'FSRS' })).toBe('© FSRS / Rossi');
    expect(credito({ file: '/foto/m.jpg', fonte: 'FAMS' })).toBe('© FAMS');
    expect(credito({ file: '/foto/c.jpg', fonte: 'FSC' })).toBe('© FSC');
    expect(credito({ file: '/foto/s.jpg', fonte: 'FSSS', fotografo: 'Rossi' })).toBe('© FSSS / Rossi');
    expect(credito({ file: '/foto/a.jpg', fonte: 'FSAL' })).toBe('© FSAL');
    expect(credito({ file: '/foto/b.jpg', fotografo: 'Cs-wolves', fonte: 'Wikimedia Commons', licenza: 'CC BY-SA 4.0', link: 'https://commons.wikimedia.org/wiki/File:X.jpg' })).toBe(
      'Foto: Cs-wolves / Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:X.jpg)',
    );
    const t = testoInUscita(elencoInUscita([art('nuoto-x', '2026-12-08T13:00:00+01:00', { sport: 'nuoto' })], ora), ora);
    expect(t).toContain('### 13:00 · nuoto-x');
    expect(t).toContain('https://titanpulse.site/notizie/nuoto-x');
    expect(t).toContain('copertina https://titanpulse.site/copertine/nuoto.jpg');
  });
});

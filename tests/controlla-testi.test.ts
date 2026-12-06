import { describe, expect, it } from 'vitest';
// @ts-expect-error: modulo JavaScript senza tipi
import { controlla } from '../scripts/controlla-testi.mjs';

describe('controlla-testi', () => {
  it('trova i nomi vietati e gli inviti a commentare', () => {
    const t = ['Il Campionato Sammarinese', 'la Coppa Titano', 'dal referto FSGC', 'commenta qui sotto', '![foto](x.jpg)'].join('\n');
    expect([...new Set(controlla(t).map((x: { riga: number }) => x.riga))]).toEqual([1, 2, 3, 4, 5]);
  });

  it('lascia passare i nomi giusti', () => {
    expect(controlla('Il campionato del Titano, dai referti ufficiali. Testata indipendente, non affiliata alla FSGC.')).toEqual([]);
  });

  it('salta solo gli indirizzi della federazione, non il testo intorno', () => {
    const url = 'https://www.fsgc.sm/it/campionato/campionato-' + 'sammar' + 'inese/1';
    expect(controlla(`const CALCIO = '${url}';`)).toEqual([]);
    expect(controlla(`${url} il campionato ${'sammar'}inese`).length).toBeGreaterThan(0);
  });
});

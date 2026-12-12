import { describe, expect, it } from 'vitest';
import { schemaFoto } from '@/lib/contenuti/schema';
// @ts-expect-error script .mjs senza tipi
import { bloccoFrontmatter, controlla, leggiCatalogo, problemiScheda } from '../scripts/archivio-foto.mjs';

type Scheda = Record<string, unknown> & { file: string };
const CAMPI_FOTO = ['file', 'fotografo', 'fonte', 'licenza', 'link', 'ritrae', 'alt', 'didascalia', 'centro'];

describe('archivio foto', () => {
  const catalogo: Scheda[] = leggiCatalogo();

  it('ogni scheda è una foto valida per gli articoli', () => {
    for (const s of catalogo) {
      const foto = Object.fromEntries(Object.entries(s).filter(([k]) => CAMPI_FOTO.includes(k)));
      const esito = schemaFoto.safeParse(foto);
      expect(esito.success, `${s.file}: ${esito.success ? '' : esito.error.message}`).toBe(true);
    }
  });

  it('le foto Commons non hanno descrizione, al massimo «Foto d\'archivio» o «ritagliata» (Andrea, 12/12)', () => {
    for (const s of catalogo.filter((x) => x.fonte === 'Wikimedia Commons')) {
      expect([undefined, "Foto d'archivio", 'Foto ritagliata', "Foto d'archivio (ritagliata)"], s.file).toContain(s.didascalia);
    }
  });

  it('cartelle, file e schede vanno d\'accordo', () => {
    expect(controlla(catalogo)).toEqual([]);
  });

  it('rifiuta le foto fuori posto', () => {
    const base = { sport: 'motori', fonte: 'FAMS', ritrae: 'ambiente', alt: 'Prova', origine: 'FAMS, comunicato n. 1' };
    expect(problemiScheda({ ...base, file: '/foto/archivio/motori/prova.jpg' })).toEqual([]);
    expect(problemiScheda({ ...base, file: '/foto/archivio/calcio/prova.jpg', sport: 'calcio' })).toHaveLength(1); // FAMS non va per il calcio
    expect(problemiScheda({ ...base, file: '/foto/archivio/motori/prova.jpg', sport: 'altro' })).toHaveLength(1);
    expect(problemiScheda({ ...base, file: '/foto/2026/prova.jpg' })).toHaveLength(1);
    const fsc = { sport: 'ciclismo', fonte: 'FSC', ritrae: 'ambiente', alt: 'Prova', origine: 'FSC, galleria su fsc.sm' };
    expect(problemiScheda({ ...fsc, file: '/foto/archivio/ciclismo/prova.jpg' })).toEqual([]);
    expect(problemiScheda({ ...fsc, file: '/foto/archivio/motori/prova.jpg', sport: 'motori' })).toHaveLength(1); // FSC solo per il ciclismo
    expect(problemiScheda({ ...base, file: '/foto/archivio/motori/prova.jpg', origine: undefined })).toHaveLength(1);
  });

  it('prepara il blocco foto per il frontmatter', () => {
    expect(bloccoFrontmatter({ file: '/foto/archivio/motori/a.jpg', fonte: 'FAMS', ritrae: 'ambiente', alt: 'Auto', persone: ['X'] })).toBe(
      'foto:\n  file: /foto/archivio/motori/a.jpg\n  fonte: FAMS\n  ritrae: ambiente\n  alt: Auto',
    );
  });
});

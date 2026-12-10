import { describe, expect, it } from 'vitest';
import { accessoAdmin } from '@/lib/admin/accesso';
import { avvisi, contaParole } from '@/lib/admin/controlli';

const basic = (u: string, p: string) => `Basic ${btoa(`${u}:${p}`)}`;

describe('accesso admin', () => {
  it('senza password la sezione è spenta', () => {
    expect(accessoAdmin(basic('admin', 'x'), undefined)).toBe('spento');
    expect(accessoAdmin(null, '')).toBe('spento');
  });
  it('entra solo con utente e password giusti', () => {
    expect(accessoAdmin(basic('admin', 'segreta'), 'segreta')).toBe('ok');
    expect(accessoAdmin(basic('admin', 'sbagliata'), 'segreta')).toBe('negato');
    expect(accessoAdmin(basic('altro', 'segreta'), 'segreta')).toBe('negato');
    expect(accessoAdmin(basic('alex', 'segreta'), 'segreta', 'alex')).toBe('ok');
  });
  it('rifiuta intestazioni mancanti o rovinate', () => {
    expect(accessoAdmin(null, 'segreta')).toBe('negato');
    expect(accessoAdmin('Bearer abc', 'segreta')).toBe('negato');
    expect(accessoAdmin('Basic %%%', 'segreta')).toBe('negato');
    expect(accessoAdmin(`Basic ${btoa('senza-due-punti')}`, 'segreta')).toBe('negato');
  });
  it('accetta password con due punti e lettere accentate', () => {
    const p = 'già:città';
    const h = `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(`admin:${p}`)))}`;
    expect(accessoAdmin(h, p)).toBe('ok');
  });
});

describe('controlli di redazione', () => {
  const testo = (n: number) => Array.from({ length: n }, () => 'parola').join(' ');
  it('conta le parole senza componenti e formattazione', () => {
    expect(contaParole('## Titolo\n\n**Uno** due [tre](https://x.sm) <Foto file="/a.jpg" alt="molte parole qui" />')).toBe(4);
  });
  it('segnala lunghezza e foto fuori posto', () => {
    expect(avvisi({ slug: 'a', sport: 'calcio', corpo: testo(200), fonti: [] })).toEqual([]);
    expect(avvisi({ slug: 'a', sport: 'calcio', corpo: testo(100), fonti: [] })[0]).toMatch(/corto/);
    expect(avvisi({ slug: 'a', sport: 'calcio', corpo: testo(400), fonti: [] })[0]).toMatch(/lungo/);
    expect(avvisi({ slug: 'a', sport: 'basket', corpo: testo(200), fonti: [], foto: { fotografo: 'X', ritrae: 'ambiente' } })).toHaveLength(1);
    expect(avvisi({ slug: 'a', sport: 'basket', corpo: testo(200), fonti: [], foto: { fotografo: 'X', ritrae: 'ambiente', fonte: 'FSGC' } })).toHaveLength(1);
    expect(avvisi({ slug: 'a', sport: 'ciclismo', corpo: testo(200), fonti: [], foto: { fotografo: 'X', ritrae: 'ambiente', fonte: 'Wikimedia Commons' } })).toEqual([]);
    expect(avvisi({ slug: 'a', sport: 'altro', corpo: testo(200), fonti: [], foto: { fotografo: 'X', ritrae: 'ambiente', fonte: 'FSRS' } })).toEqual([]);
    expect(avvisi({ slug: 'a', sport: 'motori', corpo: testo(200), fonti: [{ nome: 'FAMS, comunicato n. 10' }], foto: { ritrae: 'ambiente', fonte: 'FAMS' } })).toEqual([]);
    expect(avvisi({ slug: 'a', sport: 'ciclismo', corpo: testo(200) + ' <Foto file="/a.jpg" fotografo="X" fonte="Wikimedia Commons" />', fonti: [] })).toEqual([]);
    expect(avvisi({ slug: 'a', sport: 'ciclismo', corpo: testo(200) + ' <Foto file="/a.jpg" fotografo="X" />', fonti: [] })).toHaveLength(1);
  });
});

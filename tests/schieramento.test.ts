import { describe, expect, it } from 'vitest';
import type { Giocatore, RigaCronaca } from '@/lib/dati/fsgc-partita';
import { lineeDa, moduloVicino, segniDa, segnoDi, testoSu } from '@/lib/dati/schieramento';

const g = (nome: string, ruolo: string | null): Giocatore => ({ numero: null, nome, ruolo, capitano: false, slug: null });
const squadra = (d: number, c: number, a: number) => [
  g('P', 'Portiere'),
  ...Array.from({ length: d }, (_, i) => g(`D${i}`, 'Difensore')),
  ...Array.from({ length: c }, (_, i) => g(`C${i}`, 'Centrocampista')),
  ...Array.from({ length: a }, (_, i) => g(`A${i}`, 'Attaccante')),
];

describe('schieramento per ruoli', () => {
  it('conta le linee dai ruoli', () => {
    const l = lineeDa(squadra(3, 4, 3));
    expect(l.modulo).toBe('3-4-3');
    expect(l.portieri).toHaveLength(1);
    expect(l.linee.map((x) => x.length)).toEqual([3, 4, 3]);
  });
  it('un modulo che non esiste diventa il modulo reale più vicino', () => {
    const m = (d: number, c: number, a: number) => moduloVicino(d, c, a).linee.join('-');
    expect(m(4, 6, 0)).toBe('4-2-3-1');
    expect(m(4, 5, 1)).toBe('4-2-3-1');
    expect(m(4, 2, 4)).toBe('4-2-3-1'); // trequartisti registrati come attaccanti
    expect(m(2, 6, 2)).toBe('3-5-2');
    expect(m(3, 6, 1)).toBe('3-4-2-1');
    expect(m(3, 2, 5)).toBe('3-2-4-1');
    expect(m(4, 1, 5)).toBe('4-1-4-1');
    expect(m(6, 3, 1)).toBe('5-4-1');
    expect(m(5, 3, 2)).toBe('5-3-2');
    expect(m(4, 4, 2)).toBe('4-4-2');
    expect(m(4, 3, 3)).toBe('4-3-3');
  });
  it('divide il centrocampo in linee: i numeri offensivi davanti', () => {
    const numeri = ['4', '8', '6', '10', '14', '21'];
    const t = squadra(4, 6, 0).map((x, i) => (x.ruolo === 'Centrocampista' ? { ...x, numero: numeri[i - 5] } : x));
    const l = lineeDa(t);
    expect(l.modulo).toBe('4-2-3-1');
    expect(l.linee.map((x) => x.length)).toEqual([4, 2, 3, 1]);
    expect(l.linee[1].map((x) => x.numero)).toEqual(['4', '6']); // i mediani
    expect(l.linee[3].map((x) => x.numero)).toEqual(['10']); // la punta
    expect(l.linee.flat()).toHaveLength(10);
  });
  it('senza tutti i ruoli niente numeri, ma i giocatori restano in campo', () => {
    const t = squadra(4, 3, 2);
    t.push(g('X', null));
    const l = lineeDa(t);
    expect(l.modulo).toBeNull();
    expect(l.linee.flat()).toHaveLength(10);
    expect(lineeDa(squadra(4, 4, 1)).modulo).toBeNull(); // 10 giocatori: formazione incompleta
  });
});

describe('segni dalla cronaca', () => {
  const c: RigaCronaca[] = [
    { genere: 'eventi', minuto: "70'", casa: [{ tipo: 'Cambio', giocatore: 'B. Entra', esce: 'A. Esce' }], ospite: [] },
    { genere: 'eventi', minuto: "50'", casa: [{ tipo: 'Gol', giocatore: 'A. Esce' }, { tipo: 'Assist', giocatore: 'C. Uno' }], ospite: [{ tipo: 'Ammonizione', giocatore: 'D. Due' }] },
    { genere: 'eventi', minuto: "33'", casa: [{ tipo: 'Autogol', giocatore: 'E. Ospite' }], ospite: [] },
    { genere: 'fase', testo: 'Inizio Primo Tempo', minuto: "0'" },
  ];
  it('assegna gol, cambi e cartellini alla squadra giusta', () => {
    const casa = segniDa(c, 'casa');
    expect(casa.get('A. Esce')).toMatchObject({ gol: 1, uscito: "70'" });
    expect(casa.get('B. Entra')).toMatchObject({ entrato: "70'" });
    expect(casa.has('D. Due')).toBe(false);
    const ospite = segniDa(c, 'ospite');
    expect(ospite.get('D. Due')).toMatchObject({ giallo: true });
    expect(ospite.get('E. Ospite')).toMatchObject({ autogol: 1 }); // autogol scritto dalla parte di chi ne beneficia
  });
  it('distingue due giocatori con lo stesso nome abbreviato (i fratelli Garcia Rufer)', () => {
    const fratelli: RigaCronaca[] = [
      { genere: 'eventi', minuto: "31'", casa: [{ tipo: 'Gol', giocatore: 'A. Garcia Rufer', slug: 'garcia-rufer-azael' }], ospite: [] },
      { genere: 'eventi', minuto: "24'", casa: [{ tipo: 'Gol', giocatore: 'A. Garcia Rufer', slug: 'garcia-rufer-augusto' }], ospite: [] },
      { genere: 'eventi', minuto: "79'", casa: [{ tipo: 'Cambio', giocatore: 'B. Entra', slug: 'entra-b', esce: 'A. Garcia Rufer', esceSlug: 'garcia-rufer-augusto' }], ospite: [] },
    ];
    const s = segniDa(fratelli, 'casa');
    expect(segnoDi(s, { nome: 'A. Garcia Rufer', slug: 'garcia-rufer-augusto' })).toMatchObject({ gol: 1, uscito: "79'" });
    expect(segnoDi(s, { nome: 'A. Garcia Rufer', slug: 'garcia-rufer-azael' })).toMatchObject({ gol: 1, uscito: null });
    // senza slug si torna al nome, come prima
    expect(segnoDi(segniDa(c, 'casa'), { nome: 'A. Esce', slug: null })).toMatchObject({ gol: 1 });
  });
  it('sceglie il testo leggibile sul colore', () => {
    expect(testoSu('#FBE032')).toBe('#0a1430');
    expect(testoSu('#17640C')).toBe('#ffffff');
  });
});

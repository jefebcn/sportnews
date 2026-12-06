import { describe, expect, it } from 'vitest';
import type { Giocatore, RigaCronaca } from '@/lib/dati/fsgc-partita';
import { lineeDa, segniDa, testoSu } from '@/lib/dati/schieramento';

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
  it('sceglie il testo leggibile sul colore', () => {
    expect(testoSu('#FBE032')).toBe('#0a1430');
    expect(testoSu('#17640C')).toBe('#ffffff');
  });
});

import { describe, expect, it } from 'vitest';
import {
  classifica,
  giocatoriCalcioDa,
  giornataAttuale,
  golDellaPartita,
  marcatori,
  partiteDa,
  partiteDiOggi,
  refertiDa,
} from '@/lib/dati/modello';

const CAL = [
  [1, 'folgore', 'murata', '2026-08-28T21:15:00+02:00', 'Stadio di Acquaviva', 5, 0],
  [1, 'cailungo', 'domagnano', '2026-08-28T21:15:00+02:00', 'Stadio di Montecchio', 1, 2],
  [2, 'murata', 'cailungo', '2026-09-04T21:15:00+02:00', 'Stadio di Dogana', 1, 1],
  [2, 'domagnano', 'folgore', '2026-09-05T15:00:00+02:00', 'Stadio di Fiorentino', 0, 3],
  [3, 'folgore', 'cailungo', '2026-12-06T15:00:00+01:00', 'Stadio di Acquaviva', null, null],
  [3, 'murata', 'domagnano', null, null, null, null],
  ['x', 'riga', 'storta'],
];

describe('partite e classifica', () => {
  const partite = partiteDa(CAL);

  it('scarta le righe storte e tiene le partite da giocare', () => {
    expect(partite).toHaveLength(6);
    expect(partite[5]).toMatchObject({ giornata: 3, inizio: null, golCasa: null });
  });

  it('calcola punti, gol, differenza e forma', () => {
    const t = classifica(partite);
    expect(t.map((r) => [r.club, r.punti, r.diff])).toEqual([
      ['folgore', 6, 8],
      ['domagnano', 3, -2],
      ['cailungo', 1, -1],
      ['murata', 1, -5],
    ]);
    expect(t[0]).toMatchObject({ giocate: 2, vinte: 2, golFatti: 8, golSubiti: 0, forma: ['V', 'V'] });
  });

  it('a parità di punti ordina per differenza reti', () => {
    const t = classifica(partite);
    expect(t.findIndex((r) => r.club === 'cailungo')).toBeLessThan(t.findIndex((r) => r.club === 'murata'));
  });

  it('i risultati provvisori si mostrano ma non contano in classifica', () => {
    const p = partiteDa(CAL, { '3:folgore:cailungo': [2, 0] });
    expect(p.find((x) => x.giornata === 3 && x.casa === 'folgore')).toMatchObject({ golCasa: 2, provvisorio: true });
    expect(classifica(p)[0].punti).toBe(6);
  });

  it('giornata attuale = ultima con almeno un risultato', () => {
    expect(giornataAttuale(partite)).toBe(2);
  });

  it('partite di oggi sul fuso di San Marino', () => {
    // 23:30 UTC del 5/12 = 00:30 del 6/12 a San Marino
    expect(partiteDiOggi(partite, new Date('2026-12-05T23:30:00Z')).map((p) => p.casa)).toEqual(['folgore']);
    expect(partiteDiOggi(partite, new Date('2026-12-05T12:00:00Z'))).toEqual([]);
  });
});

describe('giocatori e marcatori', () => {
  const lis = [
    ['folgore', 'Mario', 'Rossi', 'A', 10, 25],
    ['folgore', 'Marco', 'Rossi', 'D', 5, 22],
    ['folgore', 'Civetta', 'Finta', 'A', 1, 20, true],
    ['murata', 'Luca', 'Bianchi', 'C', 8, 30],
  ];
  const extra = [['folgore', 'Paolo', 'Verdi', 'C']];
  const g = giocatoriCalcioDa(lis, extra);

  it('numera gli id come FantaTitano (civette escluse, extra in coda)', () => {
    expect(g.map((x) => x.id)).toEqual(['folgore_1', 'folgore_2', 'murata_1', 'folgore_3']);
  });

  it('allunga il nome breve degli omonimi della stessa squadra', () => {
    expect(g.slice(0, 2).map((x) => x.breve)).toEqual(['Rossi Mari.', 'Rossi Marc.']);
  });

  it('marcatori e gol della partita, autogol all’altra squadra', () => {
    const [r] = refertiDa([{ g: 1, casa: 'folgore', ospite: 'murata', eventi: [['folgore_1', 10, 'goal'], ['murata_1', 30, 'own_goal'], ['folgore_1', 50, 'goal'], ['murata_1', 60, 'yellow']] }]);
    const club = (id: string) => g.find((x) => x.id === id)?.club;
    expect(marcatori([r], club)).toEqual([{ giocatore: 'folgore_1', club: 'folgore', gol: 2 }]);
    expect(golDellaPartita(r, club).map((x) => [x.minuto, x.perCasa, x.autogol])).toEqual([
      [10, true, false],
      [30, true, true],
      [50, true, false],
    ]);
  });
});

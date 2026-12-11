import { describe, expect, it } from 'vitest';
import {
  andamento,
  applicaEsiti,
  casaFuori,
  precedenti,
  prossimaDi,
  rosaDi,
  classifica,
  conOrdineUfficiale,
  giocatoriCalcioDa,
  giornataAttuale,
  giornataInCorso,
  golDellaPartita,
  marcatori,
  partiteDa,
  partiteDiOggi,
  refertiDa,
  type Partita,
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

  it('nei giorni di gara il riquadro passa subito alla giornata di oggi, anche prima del primo risultato', () => {
    const p = (giornata: number, inizio: string, gol: number | null) =>
      ({ giornata, casa: `c${giornata}${inizio.slice(8, 10)}`, ospite: 'o', inizio, golCasa: gol, golOspite: gol }) as never;
    const turno = [p(12, '2026-12-06T14:00:00Z', 1), p(13, '2026-12-11T20:15:00Z', null), p(13, '2026-12-12T14:00:00Z', null), p(10, '2026-12-16T19:00:00Z', null)];
    expect(giornataAttuale(turno)).toBe(12);
    expect(giornataInCorso(turno, new Date('2026-12-10T12:00:00Z'))).toBe(12); // giovedì: ancora la 12ª
    expect(giornataInCorso(turno, new Date('2026-12-11T20:30:00Z'))).toBe(13); // venerdì sera, anticipo in corso
    expect(giornataInCorso(turno, new Date('2026-12-16T18:00:00Z'))).toBe(12); // un recupero non fa tornare indietro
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

describe('esiti speciali e ordine ufficiale', () => {
  const base = (over: Partial<Partita> = {}): Partita => ({ giornata: 1, casa: 'aa', ospite: 'bb', inizio: null, luogo: null, golCasa: null, golOspite: null, ...over });

  it('rinviata senza risultato: resta senza, con stato e nota', () => {
    const [p] = applicaEsiti([base()], [{ giornata: 1, casa: 'aa', ospite: 'bb', stato: 'rinviata', nota: 'Rimandato' }]);
    expect(p).toMatchObject({ stato: 'rinviata', nota: 'Rimandato', golCasa: null });
  });

  it('recupero già giocato: il risultato resta e lo stato «rinviata» no', () => {
    const [p] = applicaEsiti([base({ golCasa: 2, golOspite: 1 })], [{ giornata: 1, casa: 'aa', ospite: 'bb', stato: 'rinviata' }]);
    expect(p.stato).toBeUndefined();
    expect(p.golCasa).toBe(2);
  });

  it('tavolino: vale il risultato assegnato e conta in classifica; la redazione vince sulla federazione', () => {
    const partite = applicaEsiti(
      [base()],
      [{ giornata: 1, casa: 'aa', ospite: 'bb', stato: 'sospesa' }],
      [{ giornata: 1, casa: 'aa', ospite: 'bb', stato: 'tavolino', golCasa: 0, golOspite: 3 }],
    );
    expect(partite[0]).toMatchObject({ stato: 'tavolino', golCasa: 0, golOspite: 3 });
    expect(classifica(partite)[0]).toMatchObject({ club: 'bb', punti: 3 });
  });

  it('ordine ufficiale solo se i punti coincidono', () => {
    const righe = classifica([base({ golCasa: 1, golOspite: 1 })]); // aa e bb a 1 punto
    expect(conOrdineUfficiale(righe, [{ posizione: 1, club: 'bb', punti: 1 }, { posizione: 2, club: 'aa', punti: 1 }]))
      .toMatchObject({ ufficiale: true, righe: [{ club: 'bb' }, { club: 'aa' }] });
    expect(conOrdineUfficiale(righe, [{ posizione: 1, club: 'bb', punti: 3 }, { posizione: 2, club: 'aa', punti: 1 }]).ufficiale).toBe(false);
  });
});

describe('pagina squadra', () => {
  const partite = partiteDa(CAL);
  it('casa e trasferta', () => {
    const { casa, fuori } = casaFuori(partite, 'folgore');
    expect(casa).toMatchObject({ giocate: 1, vinte: 1, golFatti: 5, golSubiti: 0, punti: 3 });
    expect(fuori).toMatchObject({ giocate: 1, vinte: 1, golFatti: 3, golSubiti: 0, punti: 3 });
  });
  it('prossima partita e precedenti', () => {
    expect(prossimaDi(partite, 'folgore')).toMatchObject({ giornata: 3, casa: 'folgore', ospite: 'cailungo' });
    const andata = partite.find((p) => p.giornata === 3 && p.casa === 'folgore')!;
    expect(precedenti([...partite, { ...andata, giornata: 9, casa: 'cailungo', ospite: 'folgore' }], andata).map((p) => p.giornata)).toEqual([9]);
    expect(precedenti(partite, andata)).toEqual([]);
  });
  it('rosa dai referti: titolari, entrati dalla panchina, gol, assist e cartellini', () => {
    const [r] = refertiDa([
      {
        g: 1,
        casa: 'folgore',
        ospite: 'murata',
        titolari: [['folgore_1', 'folgore_2'], ['murata_1']],
        cambi: [['folgore_3', 'folgore_2', 60], ['murata_2', 'murata_1', 70]],
        eventi: [['folgore_3', 80, 'goal'], ['folgore_1', 80, 'assist'], ['folgore_2', 30, 'yellow'], ['murata_1', 50, 'red_direct']],
      },
    ]);
    const club = (id: string) => id.replace(/_\d+$/, '');
    const rosa = rosaDi([r], 'folgore', club);
    expect(rosa.map((v) => v.giocatore)).toEqual(['folgore_1', 'folgore_2', 'folgore_3']);
    expect(rosa.find((v) => v.giocatore === 'folgore_3')).toMatchObject({ presenze: 1, titolare: 0, gol: 1 });
    expect(rosa.find((v) => v.giocatore === 'folgore_1')).toMatchObject({ presenze: 1, titolare: 1, assist: 1 });
    expect(rosaDi([r], 'murata', club).find((v) => v.giocatore === 'murata_1')).toMatchObject({ rossi: 1 });
    const [f] = refertiDa([{ g: 1, casa: 'folgore', ospite: 'murata', distinte: [['f1', 'f2'], ['f3']], eventi: [['f1', 3, 'goal']] }]);
    const futsal = rosaDi([f], 'folgore', (id) => (id === 'f3' ? 'murata' : 'folgore'));
    expect(futsal).toHaveLength(2);
    expect(futsal[0]).toMatchObject({ giocatore: 'f1', presenze: 1, gol: 1 });
  });
});

describe('andamento in classifica', () => {
  it('posizione dopo ogni giornata giocata', () => {
    const partite = partiteDa(CAL);
    expect(andamento(partite, 'folgore')).toEqual([
      { giornata: 1, posizione: 1 },
      { giornata: 2, posizione: 1 },
    ]);
    expect(andamento(partite, 'cailungo').map((x) => x.posizione)).toEqual([3, 3]);
    expect(andamento(partite, 'cailungo', 2).at(-1)).toEqual({ giornata: 2, posizione: 2 });
  });
});

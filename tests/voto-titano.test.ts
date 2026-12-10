import { describe, expect, it } from 'vitest';
import type { Giocatore, RigaCronaca, SchedaPartita, VoceCronaca } from '@/lib/dati/fsgc-partita';
import { marcatori, top11, votiGiornata, type PartitaGiornata, type Voto } from '@/lib/social/voto-titano';

const g = (nome: string, ruolo: string, slug: string | null = null): Giocatore => ({ numero: null, nome, ruolo, capitano: false, slug });
const undici = (pre: string) => [
  g(`${pre} P`, 'Portiere'),
  ...[1, 2, 3, 4].map((i) => g(`${pre} D${i}`, 'Difensore')),
  ...[1, 2, 3, 4].map((i) => g(`${pre} C${i}`, 'Centrocampista')),
  g(`${pre} A1`, 'Attaccante'),
  g(`${pre} A2`, 'Attaccante'),
];
const ev = (minuto: string, casa: VoceCronaca[], ospite: VoceCronaca[] = []): RigaCronaca => ({ genere: 'eventi', minuto, casa, ospite });
const partita = (gc: number, go: number, cronaca: RigaCronaca[], extra: { casa?: Giocatore[]; panchinaCasa?: Giocatore[] } = {}): PartitaGiornata => {
  const scheda: SchedaPartita = {
    stato: 'finita',
    gc,
    go,
    luogo: null,
    // come sulla pagina della federazione: dall'ultimo minuto al primo
    cronaca: [...cronaca].reverse(),
    ufficiali: [],
    statistiche: [],
    formazioni: {
      allenatori: { casa: null, ospite: null },
      titolari: { casa: extra.casa ?? undici('Casa'), ospite: undici('Osp') },
      panchina: { casa: extra.panchinaCasa ?? [], ospite: [] },
    },
  };
  return { casa: 'folgore', ospite: 'cosmos', scheda };
};
const di = (voti: Voto[], nome: string) => voti.find((v) => v.nome === nome);

describe('Voto Titano', () => {
  it('vittoria, gol, assist e porta inviolata', () => {
    const v = votiGiornata([partita(1, 0, [ev("10'", [{ tipo: 'Gol', giocatore: 'Casa A1' }, { tipo: 'Assist', giocatore: 'Casa C1' }])])]);
    expect(di(v, 'Casa A1')?.voto).toBe(9.5); // 6 + 0,5 + 3
    expect(di(v, 'Casa C1')?.voto).toBe(7.5); // 6 + 0,5 + 1
    expect(di(v, 'Casa D1')?.voto).toBe(8); // 6 + 0,5 + 1,5 inviolata
    expect(di(v, 'Casa P')?.voto).toBe(9.5); // 6 + 0,5 + 3 inviolata
    expect(di(v, 'Osp P')?.voto).toBe(4.5); // 6 − 0,5 − 1 gol subito
  });

  it("l'autogol è scritto dalla parte di chi ne approfitta ma pesa su chi l'ha fatto", () => {
    const v = votiGiornata([partita(1, 0, [ev("30'", [{ tipo: 'Autogol', giocatore: 'Osp D1' }])])]);
    expect(di(v, 'Osp D1')?.voto).toBe(3.5); // 6 − 0,5 − 2
    expect(di(v, 'Osp P')?.voto).toBe(4.5);
    expect(di(v, 'Casa A1')?.gol).toBe(0);
  });

  it('due giocatori con lo stesso nome breve si distinguono dal link', () => {
    const casa = [...undici('Casa').slice(0, 9), g('A. Garcia Rufer', 'Attaccante', 'garcia-rufer-augusto'), g('A. Garcia Rufer', 'Centrocampista', 'garcia-rufer-azael')];
    const v = votiGiornata([
      partita(2, 0, [ev("24'", [{ tipo: 'Gol', giocatore: 'A. Garcia Rufer', slug: 'garcia-rufer-augusto' }]), ev("31'", [{ tipo: 'Gol', giocatore: 'A. Garcia Rufer', slug: 'garcia-rufer-azael' }])], { casa }),
    ]);
    const fratelli = v.filter((x) => x.nome === 'A. Garcia Rufer');
    expect(fratelli.map((x) => [x.slug, x.gol, x.voto]).sort()).toEqual([
      ['garcia-rufer-augusto', 1, 9.5],
      ['garcia-rufer-azael', 1, 10],
    ]);
  });

  it('chi entra tardi senza eventi non ha voto; il cambio conta i minuti', () => {
    const v = votiGiornata([
      partita(0, 0, [ev("80'", [{ tipo: 'Cambio', giocatore: 'Casa R1', esce: 'Casa A2' }])], { panchinaCasa: [g('Casa R1', 'Attaccante')] }),
    ]);
    expect(di(v, 'Casa R1')).toBeUndefined();
    expect(di(v, 'Casa A2')?.minuti).toBe(80);
  });

  it('la Top 11 sceglie il modulo con il totale più alto', () => {
    const v = votiGiornata([partita(3, 0, [ev("10'", [{ tipo: 'Gol', giocatore: 'Casa A1' }]), ev("20'", [{ tipo: 'Gol', giocatore: 'Casa A2' }]), ev("30'", [{ tipo: 'Gol', giocatore: 'Casa C1' }])])]);
    const t = top11(v);
    expect(t?.portiere.nome).toBe('Casa P');
    expect([t?.difensori.length, t?.centrocampisti.length, t?.attaccanti.length].reduce((a, b) => (a ?? 0) + (b ?? 0), 0)).toBe(10);
    expect(t?.attaccanti.map((x) => x.nome)).toEqual(expect.arrayContaining(['Casa A1', 'Casa A2']));
  });
});

describe('marcatori', () => {
  it('a pari gol prima chi ha più assist; gli autogol non contano', () => {
    const m = marcatori([
      partita(3, 0, [
        ev("10'", [{ tipo: 'Gol', giocatore: 'Casa A1' }, { tipo: 'Assist', giocatore: 'Casa C1' }]),
        ev("20'", [{ tipo: 'Gol', giocatore: 'Casa A2' }, { tipo: 'Assist', giocatore: 'Casa A1' }]),
        ev("30'", [{ tipo: 'Autogol', giocatore: 'Osp D1' }]),
      ]),
    ]);
    expect(m.map((x) => [x.nome, x.gol, x.assist])).toEqual([
      ['Casa A1', 1, 1],
      ['Casa A2', 1, 0],
    ]);
  });
});

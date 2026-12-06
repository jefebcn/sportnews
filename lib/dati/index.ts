/**
 * I dati di calcio e futsal pronti per le pagine (lato server).
 * Fonte: i file generati da FantaTitano a partire dai referti ufficiali.
 */
import 'server-only';
import { cache } from 'react';
import { leggiFile } from './fonte';
import {
  chiavePartita,
  clubDa,
  giocatoriCalcioDa,
  giocatoriFutsalDa,
  partiteDa,
  refertiDa,
  type Club,
  type Giocatore,
  type Partita,
  type Referto,
  type SportDati,
} from './modello';

export type DatiSport = {
  sport: SportDati;
  partite: Partita[];
  referti: Map<string, Referto>;
  club: Map<string, Club>;
  giocatori: Map<string, Giocatore>;
};

const clubCalcio = cache(async () => {
  const data = await leggiFile('src/data.js');
  return clubDa(data.CLUBS);
});

export const datiCalcio = cache(async (): Promise<DatiSport> => {
  const [cal, ev, lis, ext, club] = await Promise.all([
    leggiFile('src/calendario-dati.js'),
    leggiFile('src/eventi-dati.js'),
    leggiFile('src/listone-dati.js'),
    leggiFile('src/listone-extra.js'),
    clubCalcio(),
  ]);
  const giocatori = giocatoriCalcioDa(lis.LISTONE, ext.LISTONE_EXTRA);
  return {
    sport: 'calcio',
    partite: partiteDa(cal.CALENDARIO),
    referti: new Map(refertiDa(ev.REFERTI).map((r) => [chiavePartita(r), r])),
    club: new Map(club.map((c) => [c.id, c])),
    giocatori: new Map(giocatori.map((g) => [g.id, g])),
  };
});

export const datiFutsal = cache(async (): Promise<DatiSport> => {
  const [f, club] = await Promise.all([leggiFile('src/futsal-dati.js'), clubCalcio()]);
  const giocatori = giocatoriFutsalDa(f.GIOCATORI);
  // Le società del futsal sono le stesse del calcio: nome e colore si prendono da lì.
  return {
    sport: 'futsal',
    partite: partiteDa(f.CALENDARIO, f.PROVVISORI),
    referti: new Map(refertiDa(f.REFERTI).map((r) => [chiavePartita(r), r])),
    club: new Map(club.map((c) => [c.id, c])),
    giocatori: new Map(giocatori.map((g) => [g.id, g])),
  };
});

export const datiDi = (sport: SportDati) => (sport === 'calcio' ? datiCalcio() : datiFutsal());

export function nomeClub(d: DatiSport, id: string): string {
  return d.club.get(id)?.nome ?? id;
}

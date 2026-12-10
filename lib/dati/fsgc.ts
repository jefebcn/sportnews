/**
 * Le pagine pubbliche della federazione, lette lato server con la stessa cache dei dati
 * di FantaTitano. Se il sito non risponde o cambia forma, si restituisce un elenco vuoto:
 * le pagine restano in piedi con i soli dati di FantaTitano.
 */
import 'server-only';
import { cache } from 'react';
import { AGGIORNA_OGNI } from './fonte';
import { calendarioFsgc, classificaUfficiale, partiteLiveFsgc, type LiveFsgc, type RigaUfficiale } from './fsgc-lettura';
import { schedaPartitaDa, type SchedaPartita } from './fsgc-partita';
import { alboDoro, costruisciCoppa, marcatoriCoppa, stagioneMostrata, supercoppa, tabelloneCoppa, type Coppa, type Supercoppa } from './coppa-lettura';
import { SORTEGGI_COPPA } from './coppa-sorteggi';
import type { Esito, SportDati } from './modello';

const PAGINE: Record<SportDati, string> = {
  calcio: 'https://www.fsgc.sm/it/campionato/campionato-sammarinese/1',
  futsal: 'https://www.fsgc.sm/it/campionato/campionato-sammarinese-di-futsal/4',
};
const LIVE = 'https://www.fsgc.sm/it/live';
const SUPERCOPPA: Record<SportDati, string> = {
  calcio: 'https://www.fsgc.sm/it/campionato/supercoppa-sammarinese/3',
  futsal: 'https://www.fsgc.sm/it/campionato/supercoppa-sammarinese-di-futsal/6',
};
const COPPA: Record<SportDati, string> = {
  calcio: 'https://www.fsgc.sm/it/campionato/coppa-titano/2',
  futsal: 'https://www.fsgc.sm/it/campionato/titano-futsal-cup/5',
};

async function pagina(url: string, ogni: number): Promise<string | null> {
  try {
    const r = await fetch(url, {
      next: { revalidate: ogni, tags: ['fsgc'] },
      headers: { 'user-agent': 'TitanPulse/1.0 (+notizie sportive)' },
      signal: AbortSignal.timeout(8000),
    });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

/** Rinvii, sospensioni e partite a tavolino scritti nel calendario della federazione. */
export const esitiFsgc = cache(async (sport: SportDati): Promise<Esito[]> => {
  const html = await pagina(PAGINE[sport], AGGIORNA_OGNI);
  if (!html) return [];
  return calendarioFsgc(html)
    .filter((p) => p.stato)
    .map((p) => ({ giornata: p.giornata, casa: p.casa, ospite: p.ospite, stato: p.stato, golCasa: p.gc, golOspite: p.go, nota: p.nota }));
});

/** La classifica ufficiale: per il calcio la pubblica la pagina live, per il futsal la pagina del campionato. */
/**
 * La classifica ufficiale si legge dalla pagina del campionato, che la mostra sempre. La pagina live
 * del calcio la mostra solo mentre si gioca: resta come riserva, se la pagina del campionato non risponde.
 */
export const classificaFsgc = cache(async (sport: SportDati = 'calcio'): Promise<RigaUfficiale[]> => {
  const html = await pagina(PAGINE[sport], AGGIORNA_OGNI);
  const righe = html ? classificaUfficiale(html) : [];
  if (righe.length || sport !== 'calcio') return righe;
  const live = await pagina(LIVE, AGGIORNA_OGNI);
  return live ? classificaUfficiale(live) : [];
});

/** Il tabellone della Coppa dalla pagina della federazione (null se non risponde o non ha il tabellone). */
export const coppaFsgc = cache(async (sport: SportDati): Promise<Coppa | null> => {
  const html = await pagina(COPPA[sport], AGGIORNA_OGNI);
  if (!html) return null;
  const gare = tabelloneCoppa(html);
  return gare.length ? { ...costruisciCoppa(gare, alboDoro(html), SORTEGGI_COPPA[sport], stagioneMostrata(html)), marcatori: marcatoriCoppa(html) } : null;
});

/** La Supercoppa dalla pagina della federazione (null se non risponde o non ha né gara né albo d'oro). */
export const supercoppaFsgc = cache(async (sport: SportDati): Promise<Supercoppa | null> => {
  const html = await pagina(SUPERCOPPA[sport], AGGIORNA_OGNI);
  if (!html) return null;
  const s = supercoppa(html);
  return s.partita || s.albo.length ? s : null;
});

/** Le partite di oggi come le mostra la federazione, aggiornate ogni 30 secondi (null se non risponde). */
export async function liveFsgc(): Promise<LiveFsgc[] | null> {
  const html = await pagina(LIVE, 30);
  return html ? partiteLiveFsgc(html) : null;
}

/** La pagina di una partita sul sito della federazione (solo indirizzi fsgc.sm). */
export async function paginaPartita(url: string): Promise<string | null> {
  return /^https:\/\/www\.fsgc\.sm\/[a-z]{2}\/partita\/[a-z0-9-]+\/\d+$/.test(url) ? pagina(url, 30) : null;
}

/** L'indirizzo della partita sul sito della federazione, dal suo calendario (null se non c'è). */
export const urlPartitaFsgc = cache(async (sport: SportDati, giornata: number, casa: string, ospite: string): Promise<string | null> => {
  const html = await pagina(PAGINE[sport], AGGIORNA_OGNI);
  if (!html) return null;
  return calendarioFsgc(html).find((p) => p.giornata === giornata && p.casa === casa && p.ospite === ospite)?.url ?? null;
});

/** Cronaca, formazioni e statistiche di una partita, aggiornate ogni 30 secondi (null se la pagina non risponde). */
export async function schedaPartita(url: string): Promise<SchedaPartita | null> {
  const html = await paginaPartita(url);
  return html ? schedaPartitaDa(html) : null;
}

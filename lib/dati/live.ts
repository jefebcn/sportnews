/** Formato condiviso fra /api/live e la barra live. */
export type PartitaLive = {
  giornata: number;
  casa: string;
  ospite: string;
  gc: number | null;
  go: number | null;
  stato: 'live' | 'finished';
  aggiornato: string;
};

const ID = /^[a-z0-9_]{2,30}$/;
const gol = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 100 ? v : null);

/** Righe di partite_live (FantaTitano, migrazione 083) → PartitaLive. Le righe storte si scartano. */
export function partiteLiveDa(raw: unknown): PartitaLive[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    const o = (r ?? {}) as Record<string, unknown>;
    if (typeof o.giornata !== 'number' || typeof o.casa !== 'string' || typeof o.ospite !== 'string') return [];
    if (!ID.test(o.casa) || !ID.test(o.ospite) || (o.stato !== 'live' && o.stato !== 'finished')) return [];
    return [{
      giornata: o.giornata,
      casa: o.casa,
      ospite: o.ospite,
      gc: gol(o.gc),
      go: gol(o.go),
      stato: o.stato,
      aggiornato: typeof o.aggiornato_at === 'string' ? o.aggiornato_at : '',
    }];
  });
}

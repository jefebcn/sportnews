/** Formato condiviso fra /api/live e la barra live. */
export type Tempo = '1T' | 'INT' | '2T' | 'FINE';

export type PartitaLive = {
  sport: 'calcio' | 'futsal';
  casa: string;
  ospite: string;
  gc: number | null;
  go: number | null;
  stato: 'live' | 'finished' | 'scheduled';
  /** il minuto solo se la fonte lo scrive; mai stimato */
  minuto: string | null;
  /** il tempo di gioco dalla cronaca ufficiale */
  tempo: Tempo | null;
};

export const chiaveLive = (p: { sport: string; casa: string; ospite: string }) => `${p.sport}:${p.casa}:${p.ospite}`;

const ID = /^[a-z0-9_]{2,30}$/;
const gol = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 100 ? v : null);

/** La classe di stato della federazione (bg-live, bg-finished, …) nei tre stati che usiamo. */
export function statoDa(classe: string | null): PartitaLive['stato'] | null {
  if (!classe) return null;
  if (/live|corso|play/i.test(classe)) return 'live';
  if (/finish|conclu|end/i.test(classe)) return 'finished';
  if (/schedul|programma/i.test(classe)) return 'scheduled';
  return null;
}

/** Righe di partite_live (FantaTitano, migrazione 083, solo calcio) → PartitaLive. Le righe storte si scartano. */
export function partiteLiveDa(raw: unknown): PartitaLive[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    const o = (r ?? {}) as Record<string, unknown>;
    if (typeof o.casa !== 'string' || typeof o.ospite !== 'string') return [];
    if (!ID.test(o.casa) || !ID.test(o.ospite) || (o.stato !== 'live' && o.stato !== 'finished')) return [];
    return [{ sport: 'calcio' as const, casa: o.casa, ospite: o.ospite, gc: gol(o.gc), go: gol(o.go), stato: o.stato, minuto: null, tempo: null }];
  });
}

/**
 * Unisce le due fonti. La federazione dice stato, tempo ed eventuale minuto; partite_live
 * (letta ogni 15 secondi da FantaTitano) può avere il punteggio più fresco durante la gara.
 */
export function unisciLive(fsgc: PartitaLive[], fanta: PartitaLive[]): PartitaLive[] {
  const out = new Map(fsgc.map((p) => [chiaveLive(p), p]));
  for (const f of fanta) {
    const k = chiaveLive(f);
    const g = out.get(k);
    if (!g) out.set(k, f);
    else if (g.stato !== 'finished' && f.gc !== null && f.go !== null) {
      out.set(k, { ...g, gc: f.gc, go: f.go, stato: f.stato === 'finished' ? 'finished' : g.stato === 'scheduled' ? 'live' : g.stato });
    }
  }
  return [...out.values()];
}

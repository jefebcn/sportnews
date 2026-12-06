/**
 * Le partite di oggi in diretta. Due fonti, entrambe in sola lettura:
 * - la pagina live pubblica della federazione (stato, punteggio, minuto se c'è) e, per le
 *   partite in corso, la cronaca della pagina partita (1° tempo, intervallo, 2° tempo);
 * - la tabella partite_live di FantaTitano con la chiave pubblica, se è configurata.
 * Le chiavi restano sul server; la risposta è condivisa per 30 secondi.
 */
import { liveFsgc, paginaPartita } from '@/lib/dati/fsgc';
import { tempoDiGioco } from '@/lib/dati/fsgc-lettura';
import { partiteLiveDa, statoDa, unisciLive, type PartitaLive } from '@/lib/dati/live';

export const dynamic = 'force-dynamic';

const intestazioni = { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=30' };

async function daFantaTitano(): Promise<PartitaLive[] | null> {
  const url = process.env.SUPABASE_URL;
  const chiave = process.env.SUPABASE_ANON_KEY;
  if (!url || !chiave) return null;
  // solo le righe aggiornate nelle ultime 18 ore: quelle di oggi
  const da = new Date(Date.now() - 18 * 3600 * 1000).toISOString();
  const q = new URLSearchParams({ select: 'giornata,casa,ospite,gc,go,stato,aggiornato_at', aggiornato_at: `gte.${da}` });
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/rest/v1/partite_live?${q}`, {
      headers: { apikey: chiave, Authorization: `Bearer ${chiave}` },
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(5000),
    });
    return r.ok ? partiteLiveDa(await r.json()) : null;
  } catch {
    return null;
  }
}

async function dallaFederazione(): Promise<PartitaLive[] | null> {
  const schede = await liveFsgc();
  if (!schede) return null;
  return Promise.all(
    schede.flatMap((s) => {
      const stato = statoDa(s.stato);
      if (!stato) return [];
      return [
        (async (): Promise<PartitaLive> => {
          const tempo = stato === 'live' && s.url ? tempoDiGioco((await paginaPartita(s.url)) ?? '') : null;
          return { sport: s.sport, casa: s.casa, ospite: s.ospite, gc: s.gc, go: s.go, stato, minuto: stato === 'live' ? s.minuto : null, tempo: tempo === 'FINE' ? null : tempo };
        })(),
      ];
    }),
  );
}

export async function GET() {
  const [fsgc, fanta] = await Promise.all([dallaFederazione(), daFantaTitano()]);
  if (!fsgc && !fanta) return Response.json({ attivo: false, partite: [] }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  return Response.json({ attivo: true, partite: unisciLive(fsgc ?? [], fanta ?? []) }, { headers: intestazioni });
}

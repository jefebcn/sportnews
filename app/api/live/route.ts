/**
 * Le partite del campionato del Titano in corso, lette (solo lettura) dalla tabella
 * partite_live di FantaTitano con la chiave pubblica. La chiave resta sul server:
 * il browser chiede solo questo indirizzo, e la risposta è condivisa per 30 secondi.
 */
import { partiteLiveDa } from '@/lib/dati/live';

export const dynamic = 'force-dynamic';

const intestazioni = { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=30' };

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const chiave = process.env.SUPABASE_ANON_KEY;
  if (!url || !chiave) return Response.json({ attivo: false, partite: [] }, { headers: intestazioni });

  // solo le righe aggiornate nelle ultime 18 ore: quelle di oggi
  const da = new Date(Date.now() - 18 * 3600 * 1000).toISOString();
  const q = new URLSearchParams({ select: 'giornata,casa,ospite,gc,go,stato,aggiornato_at', aggiornato_at: `gte.${da}` });
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/rest/v1/partite_live?${q}`, {
      headers: { apikey: chiave, Authorization: `Bearer ${chiave}` },
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return Response.json({ attivo: true, partite: partiteLiveDa(await r.json()) }, { headers: intestazioni });
  } catch {
    return Response.json({ attivo: false, partite: [] }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}

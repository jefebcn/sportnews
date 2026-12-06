/**
 * Le visite del sito per la pagina /admin, da Vercel Web Analytics (conteggio anonimo, senza cookie).
 * Serve un token Vercel in sola lettura nella variabile VERCEL_ANALYTICS_TOKEN (solo su Vercel, mai nel repo).
 * Progetto e team non sono segreti: si possono cambiare con VERCEL_ANALYTICS_PROJECT e VERCEL_ANALYTICS_TEAM.
 */
import 'server-only';
import { leggiConteggio, leggiRighe, giornoRoma, type Conteggio, type Riga } from './visite-lettura';

const PROGETTO = process.env.VERCEL_ANALYTICS_PROJECT || 'prj_fZPMbj8DHlJoeoBNyvYASzMnkflN';
const TEAM = process.env.VERCEL_ANALYTICS_TEAM || 'team_xMZfOG5axpM0rtuLqNhPcoMb';
const GIORNO = 24 * 60 * 60 * 1000;
/** le visite della redazione a /admin non contano come lettori */
const SENZA_ADMIN = "not startswith(requestPath, '/admin')";

export type Visite =
  | { stato: 'senza-token' }
  | { stato: 'errore'; motivo: string }
  | { stato: 'ok'; oggi: Conteggio; settimana: Conteggio; mese: Conteggio; pagine: Riga[]; provenienza: Riga[]; dispositivi: Riga[] };

async function chiedi(percorso: string, parametri: Record<string, string>, token: string): Promise<unknown> {
  const q = new URLSearchParams({ projectId: PROGETTO, teamId: TEAM, filter: SENZA_ADMIN, ...parametri });
  const r = await fetch(`https://api.vercel.com/v1/query/web-analytics/visits/${percorso}?${q}`, {
    headers: { authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    const codice = (j as { error?: { code?: string } } | null)?.error?.code;
    throw new Error(
      codice === 'web_analytics_not_enabled'
        ? 'Web Analytics non è ancora acceso: su Vercel, progetto titan-pulse → Analytics → Enable.'
        : r.status === 401 || r.status === 403
          ? 'Il token Vercel non è valido o non vede il progetto.'
          : `Vercel risponde ${r.status}${codice ? ` (${codice})` : ''}.`,
    );
  }
  return j;
}

export async function visite(): Promise<Visite> {
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  if (!token) return { stato: 'senza-token' };
  const da = (ms: number) => new Date(ms).toISOString();
  const oggi = giornoRoma(new Date()).getTime();
  const fino = da(oggi + GIORNO);
  const mese = da(oggi - 29 * GIORNO);
  try {
    const [cOggi, cSettimana, cMese, pagine, provenienza, dispositivi] = await Promise.all([
      chiedi('count', { since: da(oggi), until: fino }, token),
      chiedi('count', { since: da(oggi - 6 * GIORNO), until: fino }, token),
      chiedi('count', { since: mese, until: fino }, token),
      chiedi('aggregate', { by: 'requestPath', since: mese, until: fino, limit: '10' }, token),
      chiedi('aggregate', { by: 'referrerHostname', since: mese, until: fino, limit: '6' }, token),
      chiedi('aggregate', { by: 'deviceType', since: mese, until: fino, limit: '4' }, token),
    ]);
    return {
      stato: 'ok',
      oggi: leggiConteggio(cOggi),
      settimana: leggiConteggio(cSettimana),
      mese: leggiConteggio(cMese),
      pagine: leggiRighe(pagine, 'requestPath'),
      provenienza: leggiRighe(provenienza, 'referrerHostname'),
      dispositivi: leggiRighe(dispositivi, 'deviceType'),
    };
  } catch (e) {
    return { stato: 'errore', motivo: e instanceof Error ? e.message : 'errore sconosciuto' };
  }
}

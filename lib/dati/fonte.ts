/**
 * Scarica i file dati pubblici di FantaTitano (repo jefebcn/fantasyfootballrsm, sola lettura).
 *
 * I file sono generati da scripts/importa-fsgc.py e scripts/importa-futsal.py a partire
 * dai referti ufficiali. Si rileggono al massimo ogni 10 minuti; se il download fallisce
 * la richiesta va in errore e Next.js continua a servire l'ultima pagina buona.
 */
import 'server-only';
import { esportazioniLetterali } from './letterali';

const BASE = (process.env.FANTATITANO_RAW_BASE || 'https://raw.githubusercontent.com/jefebcn/fantasyfootballrsm/main').replace(/\/$/, '');

export const AGGIORNA_OGNI = 600; // secondi

export async function leggiFile(percorso: string): Promise<Record<string, unknown>> {
  const url = `${BASE}/${percorso}`;
  const r = await fetch(url, { next: { revalidate: AGGIORNA_OGNI, tags: ['fantatitano'] } });
  if (!r.ok) throw new Error(`Dati FantaTitano non disponibili (${percorso}: HTTP ${r.status})`);
  return esportazioniLetterali(await r.text());
}

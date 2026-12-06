/**
 * Scarica i personaggi FantaTitano dei giocatori che hanno dato il consenso (repo FantaTitano, sola lettura).
 * Si rileggono al massimo ogni 10 minuti. Se qualcosa non risponde, nessun personaggio: la formazione resta
 * con i numeri di maglia.
 */
import 'server-only';
import { mappaPersonaggi, nomiListone, type Personaggi } from './personaggi-lettura';
import { AGGIORNA_OGNI } from './fonte';

const BASE = (process.env.FANTATITANO_RAW_BASE || 'https://raw.githubusercontent.com/jefebcn/fantasyfootballrsm/main').replace(/\/$/, '');

async function scarica(percorso: string): Promise<string> {
  const r = await fetch(`${BASE}/${percorso}`, { next: { revalidate: AGGIORNA_OGNI, tags: ['fantatitano'] } });
  if (!r.ok) throw new Error(`${percorso}: HTTP ${r.status}`);
  return r.text();
}

export async function personaggi(): Promise<Personaggi> {
  try {
    const [config, listone, mappa] = await Promise.all([
      scarica('src/config.js'),
      scarica('data/listone.json').then(JSON.parse).catch(() => null),
      scarica('data/mappa-giocatori.json').then(JSON.parse).catch(() => ({})),
    ]);
    return mappaPersonaggi(config, nomiListone(listone, mappa));
  } catch {
    return new Map();
  }
}

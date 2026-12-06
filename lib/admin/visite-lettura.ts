/**
 * Lettura delle risposte di Vercel Web Analytics (API /v1/query/web-analytics/visits/...).
 * Le risposte si leggono senza dare per scontata la forma esatta: si cercano i numeri per nome.
 */

export type Conteggio = { viste: number | null; persone: number | null };
export type Riga = { voce: string; viste: number; persone: number | null };

const VISTE = /^(page_?views?|pageviews?|views?|total|count|value)$/i;
const PERSONE = /^(visitors?|devices?|uniques?|unique_?visitors?|sessions?)$/i;

function cercaNumero(x: unknown, nome: RegExp, profondita = 0): number | null {
  if (!x || typeof x !== 'object' || profondita > 4) return null;
  for (const [k, v] of Object.entries(x)) if (nome.test(k) && typeof v === 'number') return v;
  for (const v of Object.values(x)) {
    const n = cercaNumero(v, nome, profondita + 1);
    if (n !== null) return n;
  }
  return null;
}

/** Visite (pagine viste) e persone (visitatori diversi) da una risposta «count». */
export function leggiConteggio(json: unknown): Conteggio {
  return { viste: cercaNumero(json, VISTE), persone: cercaNumero(json, PERSONE) };
}

function righeDi(json: unknown): Record<string, unknown>[] {
  if (Array.isArray(json)) return json.filter((r) => r && typeof r === 'object');
  if (json && typeof json === 'object') {
    for (const v of Object.values(json)) {
      const r = righeDi(v);
      if (r.length) return r;
    }
  }
  return [];
}

/** Le righe di una risposta «aggregate» divisa per una dimensione (per esempio requestPath). */
export function leggiRighe(json: unknown, dimensione: string): Riga[] {
  const out: Riga[] = [];
  for (const r of righeDi(json)) {
    const voce = r[dimensione] ?? (r.key as unknown) ?? (r.name as unknown);
    const viste = cercaNumero(r, VISTE);
    if (typeof voce !== 'string' || viste === null) continue;
    out.push({ voce: voce || '(diretto)', viste, persone: cercaNumero(r, PERSONE) });
  }
  return out.sort((a, b) => b.viste - a.viste);
}

/**
 * Il giorno di oggi a Roma, come mezzanotte UTC di quella data. Vercel arrotonda le date al giorno (UTC):
 * passare la mezzanotte di Roma (le 23 UTC del giorno prima) farebbe contare anche tutto ieri.
 */
export function giornoRoma(ora: Date): Date {
  const data = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ora);
  return new Date(`${data}T00:00:00.000Z`);
}

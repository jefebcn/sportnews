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

/** Mezzanotte di oggi a Roma, come istante. */
export function mezzanotteRoma(ora: Date): Date {
  const parti = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(ora);
  const p = (t: string) => Number(parti.find((x) => x.type === t)?.value);
  const trascorsi = ((p('hour') * 60 + p('minute')) * 60 + p('second')) * 1000 + ora.getMilliseconds();
  return new Date(ora.getTime() - trascorsi);
}

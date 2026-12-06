/**
 * I personaggi a fumetto di FantaTitano, solo per i giocatori che hanno dato il consenso
 * (decisione di Alex, 06/12: Titan Pulse è collegato a FantaTitano e il consenso vale anche qui).
 *
 * L'unica fonte è `PERSONAGGI_ATTIVI` in src/config.js del repo FantaTitano: lì entra solo chi ha
 * il consenso verificato, e chi lo ritira viene tolto. Titan Pulse non tiene copie: se una riga sparisce
 * da FantaTitano, il personaggio sparisce anche qui alla rilettura successiva.
 *
 * Il giocatore si riconosce dal nome completo (FantaTitano: «Alberto Olivieri»; federazione: il link
 * /giocatore/olivieri-alberto/1100) e dalla squadra. Se due personaggi danno lo stesso nome nella stessa
 * squadra, non se ne mostra nessuno: meglio niente che la persona sbagliata.
 */

export type Personaggi = Map<string, string>;

const senzaAccenti = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** «Alberto Olivieri» e «olivieri-alberto» danno la stessa chiave. */
export function chiaveNome(nome: string): string {
  return senzaAccenti(nome)
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .sort()
    .join('-');
}

export const chiave = (club: string, nome: string) => `${club}:${chiaveNome(nome)}`;

type Attivo = { id: string; club: string; file: string; nome: string | null };

/** Le righe di PERSONAGGI_ATTIVI: `domagnano_9: 'giocatori/domagnano_9.webp', // Simone Nanni (…)`. */
export function personaggiAttivi(configJs: string): Attivo[] {
  const blocco = configJs.match(/export const PERSONAGGI_ATTIVI\s*=\s*\{([\s\S]*?)\n\};/)?.[1] ?? '';
  const out: Attivo[] = [];
  for (const r of blocco.matchAll(/^\s*([a-z]+)_(\d+)\s*:\s*'([^']+\.webp)'\s*,?\s*(?:\/\/\s*([^(\n]*))?/gm)) {
    const nome = r[4]?.trim() || null;
    out.push({ id: `${r[1]}_${r[2]}`, club: r[1], file: r[3], nome });
  }
  return out;
}

/** L'indirizzo del bucket pubblico «personaggi», preso da SUPABASE_URL di FantaTitano. */
export function baseImmagini(configJs: string): string | null {
  const url = configJs.match(/export const SUPABASE_URL\s*=\s*'(https:\/\/[a-z0-9.-]+)'/)?.[1];
  return url ? `${url}/storage/v1/object/public/personaggi/` : null;
}

/** I nomi del listone FantaTitano, per id (club_n), passando dalla mappa id Transfermarkt → id FantaTitano. */
export function nomiListone(listone: unknown, mappa: Record<string, string>): Map<string, string> {
  const out = new Map<string, string>();
  const societa = (listone as { societa?: { giocatori?: { tmId?: string; nome?: string }[] }[] })?.societa ?? [];
  for (const s of societa) {
    for (const g of s.giocatori ?? []) {
      const id = g.tmId ? mappa[g.tmId] : undefined;
      if (id && g.nome) out.set(id, g.nome);
    }
  }
  return out;
}

/** Squadra + nome completo → indirizzo dell'immagine. */
export function mappaPersonaggi(configJs: string, nomi: Map<string, string>): Personaggi {
  const base = baseImmagini(configJs);
  if (!base) return new Map();
  const trovati = new Map<string, Set<string>>();
  for (const a of personaggiAttivi(configJs)) {
    const url = `${base}${a.file}`;
    for (const nome of new Set([nomi.get(a.id), a.nome].filter((n): n is string => !!n))) {
      const k = chiave(a.club, nome);
      if (!trovati.has(k)) trovati.set(k, new Set());
      trovati.get(k)!.add(url);
    }
  }
  const out: Personaggi = new Map();
  for (const [k, urls] of trovati) if (urls.size === 1) out.set(k, [...urls][0]);
  return out;
}

/** Il personaggio di un giocatore della federazione (slug del link: «olivieri-alberto»), o null. */
export function personaggioDi(p: Personaggi, club: string, slug: string | null): string | null {
  return slug ? (p.get(chiave(club, slug)) ?? null) : null;
}

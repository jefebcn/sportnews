/**
 * Controlli di redazione mostrati nella sezione admin. Non bloccano il build (lo fa già
 * scripts/controlla-testi.mjs): segnalano quello che va guardato a occhio.
 */
export type DatiControllo = {
  slug: string;
  sport?: string;
  corpo: string;
  foto?: { fotografo?: string; ritrae: string; fonte?: string };
  fonti: { nome: string; url?: string }[];
  rubrica?: string;
};

const CON_FOTO = new Set(['calcio', 'futsal']);
const COMMONS = 'Wikimedia Commons';
/** fuori da calcio e futsal: Commons, o le foto delle federazioni roller (9/12), automobilismo (10/12) e ciclismo (11/12) */
const LIBERE_ALTRI_SPORT = new Set([COMMONS, 'FSRS', 'FAMS', 'FSC', 'FSSS', 'FSAL']);
export const PAROLE_MIN = 150;
export const PAROLE_MAX = 350;

/** parole del testo, senza componenti MDX, tabelle e segni di formattazione */
export function contaParole(corpo: string): number {
  const testo = corpo
    .replace(/<[A-Z][\s\S]*?\/>/g, ' ') // componenti come <Foto ... />
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // link: resta il testo
    .replace(/[#*_>`|-]+/g, ' ');
  return testo.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

export function avvisi(a: DatiControllo): string[] {
  const esito: string[] = [];
  const parole = contaParole(a.corpo);
  if (parole < PAROLE_MIN) esito.push(`corto: ${parole} parole (minimo ${PAROLE_MIN})`);
  if (parole > PAROLE_MAX) esito.push(`lungo: ${parole} parole (massimo ${PAROLE_MAX})`);
  // Calcio e futsal: foto FSGC. Gli altri sport: foto di Wikimedia Commons con licenza libera
  // (Alex, 06/12) o dei comunicati delle federazioni roller (FSRS, 9/12) e automobilismo (FAMS, 10/12) e ciclismo (FSC, 11/12) e sport speciali (FSSS, 17/12) e atletica (FSAL, 18/12); licenza e link li controlla già lo schema.
  const altroSport = a.sport && !CON_FOTO.has(a.sport);
  if (altroSport && a.foto && !LIBERE_ALTRI_SPORT.has(a.foto.fonte ?? '')) esito.push('foto non di Wikimedia Commons, FSRS, FAMS, FSC, FSSS o FSAL in un articolo che non è di calcio o futsal');
  const fotoNelTesto = (a.corpo.match(/<Foto\b[^>]*>/g) ?? []).filter((t) => ![...LIBERE_ALTRI_SPORT].some((f) => t.includes(`fonte="${f}"`))).length;
  if (altroSport && fotoNelTesto > 0) esito.push('foto nel testo non di Wikimedia Commons, FSRS, FAMS, FSC, FSSS o FSAL in un articolo che non è di calcio o futsal');
  return esito;
}

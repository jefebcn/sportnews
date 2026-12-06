/**
 * Controlli di redazione mostrati nella sezione admin. Non bloccano il build (lo fa già
 * scripts/controlla-testi.mjs): segnalano quello che va guardato a occhio.
 */
export type DatiControllo = {
  slug: string;
  sport?: string;
  corpo: string;
  foto?: { fotografo: string; ritrae: string };
  fonti: { nome: string; url: string }[];
  rubrica?: string;
};

const CON_FOTO = new Set(['calcio', 'futsal']);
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
  if (a.foto && a.sport && !CON_FOTO.has(a.sport)) esito.push('foto in un articolo che non è di calcio o futsal');
  const fotoNelTesto = (a.corpo.match(/<Foto\b/g) ?? []).length;
  if (fotoNelTesto > 0 && a.sport && !CON_FOTO.has(a.sport)) esito.push('foto nel testo di un articolo che non è di calcio o futsal');
  return esito;
}

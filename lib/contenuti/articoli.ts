/**
 * Gli articoli della redazione: un file .mdx per articolo in content/articoli/.
 * Il nome del file (senza .mdx) è l'indirizzo: /notizie/<nome-file>.
 */
import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { cache } from 'react';
import { schemaArticolo, type Frontmatter } from './schema';

export type Articolo = Frontmatter & { slug: string; corpo: string };

const CARTELLA = path.join(process.cwd(), 'content', 'articoli');
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function leggiArticolo(file: string): Articolo {
  const slug = path.basename(file, '.mdx');
  if (!SLUG.test(slug)) throw new Error(`${file}: il nome del file va scritto minuscolo-con-trattini`);
  const { data, content } = matter(fs.readFileSync(path.join(CARTELLA, file), 'utf8'));
  const esito = schemaArticolo.safeParse(data);
  if (!esito.success) {
    const dove = esito.error.issues.map((i) => `${i.path.join('.') || '(frontmatter)'}: ${i.message}`).join('; ');
    throw new Error(`${file}: ${dove}`);
  }
  return { ...esito.data, slug, corpo: content };
}

/** Tutti i file, anche bozze e programmati, dal più recente (per la sezione admin). */
export const tuttiGliArticoli = cache((): Articolo[] => {
  if (!fs.existsSync(CARTELLA)) return [];
  return fs
    .readdirSync(CARTELLA)
    .filter((f) => f.endsWith('.mdx'))
    .map(leggiArticolo)
    .sort((a, b) => b.data.getTime() - a.data.getTime() || a.slug.localeCompare(b.slug));
});

/** Tutti gli articoli pubblicati, dal più recente. Le bozze e quelli con data futura restano fuori. */
export const articoli = cache((): Articolo[] => {
  const ora = Date.now();
  return tuttiGliArticoli().filter((a) => !a.bozza && a.data.getTime() <= ora);
});

export const articolo = (slug: string) => articoli().find((a) => a.slug === slug);

/**
 * Gli articoli che parlano di una squadra: quelli con la squadra nel campo `squadre` (dello stesso sport,
 * o senza sport) e quelli collegati a una sua partita (`partita` o `partite`).
 */
export function articoliDiSquadra(sport: 'calcio' | 'futsal', club: string): Articolo[] {
  const suaPartita = (k: string) => {
    const [sp, , casa, ospite] = k.split(':');
    return sp === sport && (casa === club || ospite === club);
  };
  return articoli().filter(
    (a) =>
      (a.squadre.includes(club) && (a.sport ?? sport) === sport) ||
      (a.partita && suaPartita(a.partita)) ||
      a.partite.some(suaPartita),
  );
}

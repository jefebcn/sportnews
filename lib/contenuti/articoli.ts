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

/** Tutti gli articoli pubblicati, dal più recente. Le bozze e quelli con data futura restano fuori. */
export const articoli = cache((): Articolo[] => {
  if (!fs.existsSync(CARTELLA)) return [];
  const ora = Date.now();
  return fs
    .readdirSync(CARTELLA)
    .filter((f) => f.endsWith('.mdx'))
    .map(leggiArticolo)
    .filter((a) => !a.bozza && a.data.getTime() <= ora)
    .sort((a, b) => b.data.getTime() - a.data.getTime() || a.slug.localeCompare(b.slug));
});

export const articolo = (slug: string) => articoli().find((a) => a.slug === slug);

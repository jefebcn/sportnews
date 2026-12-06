import type { MetadataRoute } from 'next';
import { RUBRICHE } from '@/content/rubriche';
import { articoli } from '@/lib/contenuti/articoli';
import { SITO } from '@/lib/sito';

export default function sitemap(): MetadataRoute.Sitemap {
  const fisse = ['', '/notizie', '/calcio', '/calcio/classifica', '/calcio/calendario', '/futsal', '/futsal/classifica', '/futsal/calendario', '/altri-sport', '/rubriche', '/live', '/info'];
  return [
    ...fisse.map((p) => ({ url: `${SITO.url}${p}`, changeFrequency: 'daily' as const })),
    ...RUBRICHE.map((r) => ({ url: `${SITO.url}/rubriche/${r.slug}`, changeFrequency: 'weekly' as const })),
    ...articoli().map((a) => ({ url: `${SITO.url}/notizie/${a.slug}`, lastModified: a.correzioni.at(-1)?.data ?? a.data })),
  ];
}

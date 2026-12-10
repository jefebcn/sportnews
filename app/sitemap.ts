import type { MetadataRoute } from 'next';
import { RUBRICHE } from '@/content/rubriche';
import { articoli } from '@/lib/contenuti/articoli';
import { datiDi } from '@/lib/dati';
import { hrefPartita, hrefSquadra } from '@/lib/indirizzi';
import { SITO } from '@/lib/sito';
import { ALTRI_SPORT } from '@/lib/sport';

export const revalidate = 3600;

/** Pagine di squadre e partite di uno sport; se i dati non arrivano, la mappa esce senza (meglio che non uscire). */
async function pagineSport(sport: 'calcio' | 'futsal'): Promise<MetadataRoute.Sitemap> {
  try {
    const d = await datiDi(sport);
    return [
      ...[...d.club.keys()]
        .filter((id) => d.partite.some((p) => p.casa === id || p.ospite === id))
        .map((id) => ({ url: `${SITO.url}${hrefSquadra(sport, id)}`, changeFrequency: 'weekly' as const })),
      ...d.partite.map((p) => ({ url: `${SITO.url}${hrefPartita(sport, p.giornata, p.casa, p.ospite)}`, changeFrequency: 'weekly' as const })),
    ];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fisse = ['', '/notizie', '/calcio', '/calcio/classifica', '/calcio/calendario', '/calcio/coppa', '/futsal', '/futsal/classifica', '/futsal/calendario', '/futsal/coppa', '/altri-sport', '/rubriche', '/live', '/info'];
  return [
    ...fisse.map((p) => ({ url: `${SITO.url}${p}`, changeFrequency: 'daily' as const })),
    ...ALTRI_SPORT.map((s) => ({ url: `${SITO.url}/altri-sport/${s}`, changeFrequency: 'daily' as const })),
    ...RUBRICHE.map((r) => ({ url: `${SITO.url}/rubriche/${r.slug}`, changeFrequency: 'weekly' as const })),
    ...articoli().map((a) => ({ url: `${SITO.url}/notizie/${a.slug}`, lastModified: a.correzioni.at(-1)?.data ?? a.data })),
    ...(await pagineSport('calcio')),
    ...(await pagineSport('futsal')),
  ];
}

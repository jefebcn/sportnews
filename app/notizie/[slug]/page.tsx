import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { ArticoloRiga } from '@/components/Articoli';
import { BoxFantaTitano } from '@/components/BoxFantaTitano';
import { BoxPartita } from '@/components/BoxPartita';
import { EtichettaSport } from '@/components/EtichettaSport';
import { FotoConCredito, credito } from '@/components/FotoConCredito';
import { rubrica } from '@/content/rubriche';
import { articoli, articolo } from '@/lib/contenuti/articoli';
import { dataLunga } from '@/lib/formato';
import { SITO } from '@/lib/sito';
import type { Sport } from '@/lib/sport';

export const revalidate = 600;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articoli().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = articolo((await params).slug);
  if (!a) return {};
  return {
    title: a.titolo,
    description: a.sommario,
    alternates: { canonical: `/notizie/${a.slug}` },
    openGraph: {
      type: 'article',
      title: a.titolo,
      description: a.sommario,
      publishedTime: a.data.toISOString(),
      // senza foto si usa il logo della testata (mai una foto a caso)
      images: a.foto ? [{ url: a.foto.file, alt: a.foto.alt }] : [{ url: '/brand/condivisione.png', width: 1200, height: 630, alt: SITO.nome }],
    },
  };
}

/** Nel testo MDX le immagini vanno con il componente Foto, che obbliga al credito. */
const componenti = {
  Foto: (p: { file: string; fotografo: string; alt: string; didascalia?: string }) => (
    <div className="not-prose my-8">
      <FotoConCredito foto={{ ...p, ritrae: 'ambiente' }} didascalia />
    </div>
  ),
  img: () => {
    throw new Error('Nel testo degli articoli le immagini si mettono con <Foto file="…" fotografo="…" alt="…" />');
  },
};

export default async function PaginaArticolo({ params }: Props) {
  const a = articolo((await params).slug);
  if (!a) notFound();
  const r = a.rubrica ? rubrica(a.rubrica) : undefined;
  const correlati = articoli()
    .filter((x) => x.slug !== a.slug && ((a.rubrica && x.rubrica === a.rubrica) || (a.sport && x.sport === a.sport)))
    .slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.titolo,
    description: a.sommario,
    datePublished: a.data.toISOString(),
    dateModified: (a.correzioni.at(-1)?.data ?? a.data).toISOString(),
    author: { '@type': 'Organization', name: a.autore },
    publisher: { '@type': 'Organization', name: SITO.nome, logo: { '@type': 'ImageObject', url: `${SITO.url}/brand/logo-chiaro.png` } },
    image: a.foto ? [`${SITO.url}${a.foto.file}`] : undefined,
    mainEntityOfPage: `${SITO.url}/notizie/${a.slug}`,
  };

  return (
    <article className="pb-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="bg-notte text-white">
        <div className="mx-auto max-w-3xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {a.sport ? <EtichettaSport sport={a.sport as Sport} chiaro link /> : null}
            {r ? (
              <Link href={`/rubriche/${r.slug}`} className="text-[11px] font-bold uppercase tracking-wider text-lime no-underline hover:underline">
                {r.nome}
              </Link>
            ) : null}
          </div>
          <h1 className="titolo mt-3 text-4xl sm:text-6xl">{a.titolo}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/85">{a.sommario}</p>
          <p className="mt-5 text-sm text-white/60">
            {a.autore} · <time dateTime={a.data.toISOString()}>{dataLunga(a.data)}</time>
          </p>
        </div>
      </header>

      {a.foto ? (
        <div className="mx-auto max-w-4xl sm:px-6 sm:pt-6">
          <FotoConCredito foto={a.foto} priorita sizes="(min-width: 896px) 896px, 100vw" />
          {a.foto.didascalia ? <p className="px-4 pt-2 text-sm text-grigio sm:px-0">{a.foto.didascalia} · {credito(a.foto)}</p> : null}
        </div>
      ) : null}

      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="prosa mt-6">
          <MDXRemote source={a.corpo} components={componenti} options={{ blockJS: true, blockDangerousJS: true }} />
        </div>

        {a.correzioni.length ? (
          <aside className="mt-8 rounded-md border-l-4 border-brand bg-white px-4 py-3 text-sm" aria-label="Correzioni">
            {a.correzioni.map((c, i) => (
              <p key={i} className="my-1">
                <strong className="text-notte">Correzione del <time dateTime={c.data.toISOString()}>{dataLunga(c.data)}</time>:</strong> {c.testo}
              </p>
            ))}
          </aside>
        ) : null}

        {a.partita ? <BoxPartita rif={a.partita} /> : null}

        {correlati.length ? (
          <section className="mt-12" aria-labelledby="correlati">
            <h2 id="correlati" className="sezione-titolo">Da leggere</h2>
            <div className="mt-2 divide-y divide-notte/10">
              {correlati.map((x) => (
                <ArticoloRiga key={x.slug} a={x} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12">
          <BoxFantaTitano />
        </div>
      </div>
    </article>
  );
}

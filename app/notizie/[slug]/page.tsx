import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { ArticoloRiga } from '@/components/Articoli';
import { BoxFantaTitano } from '@/components/BoxFantaTitano';
import { BoxPartita } from '@/components/BoxPartita';
import { TabellaClassifica } from '@/components/Classifica';
import { Condividi } from '@/components/Condividi';
import { RisultatiArticolo } from '@/components/RisultatiArticolo';
import { EtichettaSport } from '@/components/EtichettaSport';
import { FotoConCredito } from '@/components/FotoConCredito';
import { rubrica } from '@/content/rubriche';
import { articoli, articolo } from '@/lib/contenuti/articoli';
import { datiCalcio } from '@/lib/dati';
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
      // senza foto, la grafica dell'articolo (titolo e sport sul fondo di Titan Pulse): mai una foto a caso
      images: a.foto ? [{ url: a.foto.file, alt: a.foto.alt }] : [{ url: `/condivisione/${a.slug}`, width: 1200, height: 630, alt: a.titolo }],
    },
  };
}

/** Nel testo MDX le immagini vanno con il componente Foto, che obbliga al credito. */
const componenti = {
  Foto: (p: { file: string; fotografo?: string; alt: string; didascalia?: string; ritrae?: string; centro?: number; fonte?: string; licenza?: string; link?: string }) => {
    const fonte = p.fonte === 'Wikimedia Commons' || p.fonte === 'FSRS' || p.fonte === 'FAMS' || p.fonte === 'FSC' || p.fonte === 'FSSS' || p.fonte === 'FSAL' ? p.fonte : 'FSGC';
    if ((fonte === 'FSGC' || fonte === 'Wikimedia Commons') && !p.fotografo) throw new Error('<Foto> vuole fotografo="…" (facoltativo solo per fonte="FSRS", "FAMS", "FSC", "FSSS" o "FSAL")');
    if (fonte === 'Wikimedia Commons' && (!p.licenza || !p.link)) {
      throw new Error('<Foto fonte="Wikimedia Commons"> vuole anche licenza="…" e link="https://commons.wikimedia.org/…"');
    }
    return (
      <div className="not-prose -mx-4 my-8 sm:mx-0">
        <FotoConCredito
          foto={{ ...p, fonte, ritrae: p.ritrae ?? 'ambiente', centro: p.centro === undefined ? undefined : Number(p.centro) }}
          didascalia
          sizes="(min-width: 768px) 680px, 100vw"
        />
      </div>
    );
  },
  img: () => {
    throw new Error('Nel testo degli articoli le immagini si mettono con <Foto file="…" fotografo="…" alt="…" />');
  },
};

export default async function PaginaArticolo({ params }: Props) {
  const a = articolo((await params).slug);
  if (!a) notFound();
  const r = a.rubrica ? rubrica(a.rubrica) : undefined;
  const partite = [...(a.partita ? [a.partita] : []), ...a.partite.filter((x) => x !== a.partita)];
  const tutti = articoli().filter((x) => x.slug !== a.slug);
  const vicini = (x: (typeof tutti)[number]) => (a.rubrica && x.rubrica === a.rubrica) || (a.sport && x.sport === a.sport);
  const leggiAnche = [...tutti.filter(vicini), ...tutti.filter((x) => !vicini(x))].slice(0, 5);
  const minuti = Math.max(1, Math.round(a.corpo.split(/\s+/).filter(Boolean).length / 200));
  const url = `${SITO.url}/notizie/${a.slug}`;
  const calcio = await datiCalcio().catch(() => null);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.titolo,
    description: a.sommario,
    datePublished: a.data.toISOString(),
    dateModified: (a.correzioni.at(-1)?.data ?? a.data).toISOString(),
    author: { '@type': 'Organization', name: a.autore },
    publisher: { '@type': 'Organization', name: SITO.nome, logo: { '@type': 'ImageObject', url: `${SITO.url}/brand/logo-chiaro.png` } },
    image: a.foto ? [`${SITO.url}${a.foto.file}`] : [`${SITO.url}/condivisione/${a.slug}`],
    mainEntityOfPage: url,
  };

  return (
    <article className="pb-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <header className="bg-notte text-white">
        <div className="contenitore pb-8 pt-8 sm:pt-12">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {a.sport ? <EtichettaSport sport={a.sport as Sport} chiaro link /> : null}
              {r ? (
                <Link href={`/rubriche/${r.slug}`} className="text-[11px] font-bold uppercase tracking-wider text-lime no-underline hover:underline">
                  {r.nome}
                </Link>
              ) : null}
            </div>
            <h1 className="titolo mt-3 text-[2.6rem] sm:text-6xl lg:text-7xl">{a.titolo}</h1>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/85 sm:text-xl">{a.sommario}</p>
            <p className="mt-5 text-sm text-white/60">
              <span className="font-semibold text-white/80">{a.autore}</span> · <time dateTime={a.data.toISOString()}>{dataLunga(a.data)}</time> · {minuti} min di lettura
            </p>
          </div>
          {partite.length && (!a.foto || partite.length > 1) ? (
            <div className="mt-8">
              <RisultatiArticolo rif={partite} />
            </div>
          ) : null}
        </div>
      </header>

      <div className="contenitore grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {a.foto ? (
            <div className="-mx-4 sm:mx-0 sm:pt-6">
              <FotoConCredito foto={a.foto} priorita didascalia sizes="(min-width: 1024px) 800px, 100vw" />
            </div>
          ) : null}

          <div className="mx-auto max-w-[680px]">
            <div className="border-b border-notte/10 py-4">
              <Condividi url={url} titolo={a.titolo} />
            </div>

            <div className="prosa mt-6">
              <MDXRemote source={a.corpo} components={componenti} options={{ blockJS: true, blockDangerousJS: true }} />
            </div>

            {a.fonti.length ? (
              <p className="mt-8 text-sm text-grigio">
                {a.fonti.length > 1 ? 'Fonti: ' : 'Fonte: '}
                {a.fonti.map((f, i) => (
                  <span key={f.url ?? f.nome}>
                    {i ? ', ' : ''}
                    {f.url ? (
                      <a href={f.url} target="_blank" rel="noopener" className="font-semibold text-profondo underline-offset-2 hover:underline">{f.nome}</a>
                    ) : (
                      <span className="font-semibold text-notte">{f.nome}</span>
                    )}
                  </span>
                ))}
              </p>
            ) : null}

            {a.correzioni.length ? (
              <aside className="mt-8 rounded-md border-l-4 border-brand bg-white px-4 py-3 text-sm" aria-label="Correzioni">
                {a.correzioni.map((c, i) => (
                  <p key={i} className="my-1">
                    <strong className="text-notte">Correzione del <time dateTime={c.data.toISOString()}>{dataLunga(c.data)}</time>:</strong> {c.testo}
                  </p>
                ))}
              </aside>
            ) : null}

            {partite.length ? (
              <section className="mt-10" aria-labelledby="tabellini">
                <h2 id="tabellini" className="sezione-titolo">{partite.length > 1 ? 'I tabellini' : 'Il tabellino'}</h2>
                {partite.map((rif) => (
                  <BoxPartita key={rif} rif={rif} />
                ))}
              </section>
            ) : null}

            <div className="border-t border-notte/10 py-4">
              <Condividi url={url} titolo={a.titolo} />
            </div>
          </div>
        </div>

        <aside className="space-y-8 lg:pt-8">
          {leggiAnche.length ? (
            <section aria-labelledby="leggi-anche">
              <h2 id="leggi-anche" className="sezione-titolo">Leggi anche</h2>
              <div className="mt-2 divide-y divide-notte/10">
                {leggiAnche.map((x) => (
                  <ArticoloRiga key={x.slug} a={x} />
                ))}
              </div>
            </section>
          ) : null}
          {calcio?.classifica.length ? (
            <section className="scheda px-3 py-3 lg:sticky lg:top-24" aria-labelledby="classifica-laterale">
              <div className="flex items-center justify-between px-1.5 pb-2">
                <h2 id="classifica-laterale" className="titolo text-xl text-notte">Campionato del Titano</h2>
                <Link href="/calcio/classifica" className="link-sezione">Completa</Link>
              </div>
              <TabellaClassifica d={calcio} righe={calcio.classifica.slice(0, 8)} compatta />
            </section>
          ) : null}
        </aside>
      </div>

      <div className="contenitore mt-12">
        <BoxFantaTitano pagina="articolo" />
      </div>
    </article>
  );
}

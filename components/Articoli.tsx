import Link from 'next/link';
import type { Articolo } from '@/lib/contenuti/articoli';
import { rubrica } from '@/content/rubriche';
import { dataBreve } from '@/lib/formato';
import type { Sport } from '@/lib/sport';
import { CopertinaGrafica } from './CopertinaGrafica';
import { EtichettaSport } from './EtichettaSport';
import { FotoConCredito } from './FotoConCredito';

const href = (a: Articolo) => `/notizie/${a.slug}`;

function Meta({ a, chiaro = false }: { a: Articolo; chiaro?: boolean }) {
  const r = a.rubrica ? rubrica(a.rubrica) : undefined;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {a.sport ? <EtichettaSport sport={a.sport as Sport} chiaro={chiaro} /> : null}
      {r ? <span className={`text-[11px] font-bold uppercase tracking-wider ${chiaro ? 'text-lime' : 'text-profondo'}`}>{r.nome}</span> : null}
      <time dateTime={a.data.toISOString()} className={`text-[11px] font-medium uppercase tracking-wider ${chiaro ? 'text-white/60' : 'text-grigio'}`}>
        {dataBreve(a.data)}
      </time>
    </div>
  );
}

/** La notizia in evidenza: foto a tutto campo (se c'è) e titolo grande. */
export function ArticoloGrande({ a, riempi = false }: { a: Articolo; riempi?: boolean }) {
  // riempi: da computer occupa tutta l'altezza della riga (accanto al tabellone della giornata)
  const alto = riempi ? 'lg:aspect-auto lg:h-full lg:min-h-[460px]' : '';
  return (
    <article className={`group relative overflow-hidden rounded-lg bg-notte text-white ${riempi ? 'lg:h-full' : ''}`}>
      <Link href={href(a)} className={`block text-white no-underline ${riempi ? 'lg:h-full' : ''}`}>
        {a.foto ? (
          <div className={riempi ? 'lg:h-full lg:[&>figure]:h-full' : ''}>
            <FotoConCredito foto={a.foto} priorita rapporto={`aspect-[4/3] sm:aspect-[16/9] ${alto}`} />
          </div>
        ) : (
          <CopertinaGrafica sport={a.sport as Sport | undefined} variante="grande" rapporto={`aspect-[4/3] sm:aspect-[21/9] ${alto}`} />
        )}
        <div className={`${a.foto ? 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-notte via-notte/85 to-transparent pt-24' : 'absolute inset-0 flex flex-col justify-end'} px-5 pb-6 sm:px-8 sm:pb-8`}>
          <Meta a={a} chiaro />
          <h2 className="titolo mt-2 text-4xl sm:text-5xl lg:text-6xl group-hover:text-brand">{a.titolo}</h2>
          <p className="mt-3 hidden max-w-2xl text-base text-white/85 sm:block">{a.sommario}</p>
        </div>
      </Link>
    </article>
  );
}

/** Le due notizie laterali dell'evidenza. */
export function ArticoloLaterale({ a }: { a: Articolo }) {
  return (
    <article className="group scheda overflow-hidden">
      <Link href={href(a)} className="block text-inchiostro no-underline">
        {a.foto ? (
          <FotoConCredito foto={a.foto} rapporto="aspect-[16/9]" sizes="(min-width: 1024px) 33vw, 100vw" />
        ) : (
          <CopertinaGrafica sport={a.sport as Sport | undefined} variante="scheda" rapporto="aspect-[16/9]" />
        )}
        <div className="p-4">
          <Meta a={a} />
          <h3 className="titolo mt-1.5 text-2xl text-notte group-hover:text-profondo">{a.titolo}</h3>
        </div>
      </Link>
    </article>
  );
}

/** Riga dell'elenco «Ultime notizie». */
export function ArticoloRiga({ a }: { a: Articolo }) {
  return (
    <article className="group">
      <Link href={href(a)} className="flex gap-4 py-4 text-inchiostro no-underline">
        <div className="w-28 shrink-0 sm:w-40">
          {a.foto ? (
            <FotoConCredito foto={a.foto} rapporto="aspect-[4/3]" sizes="160px" />
          ) : (
            <div className="overflow-hidden rounded-md">
              <CopertinaGrafica sport={a.sport as Sport | undefined} variante="piccola" rapporto="aspect-[4/3]" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <Meta a={a} />
          <h3 className="mt-1 text-lg font-bold leading-snug text-notte group-hover:text-profondo">{a.titolo}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-grigio">{a.sommario}</p>
        </div>
      </Link>
    </article>
  );
}

export function ElencoArticoli({ articoli }: { articoli: Articolo[] }) {
  return (
    <div className="scheda divide-y divide-notte/10 px-4 sm:px-5">
      {articoli.map((a) => (
        <ArticoloRiga key={a.slug} a={a} />
      ))}
    </div>
  );
}

/** Quando una sezione non ha ancora articoli. */
export function NessunArticolo({ testo = 'Le prime notizie di questa sezione arrivano a breve.' }: { testo?: string }) {
  return <p className="scheda px-5 py-8 text-center text-sm text-grigio">{testo}</p>;
}

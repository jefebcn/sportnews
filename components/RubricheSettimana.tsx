import Link from 'next/link';
import { RUBRICHE } from '@/content/rubriche';
import type { Articolo } from '@/lib/contenuti/articoli';

/** Le rubriche che hanno già almeno un'uscita: le altre in homepage non si mostrano finché non esce il primo pezzo. */
export const rubricheUscite = (articoli: Articolo[]) => RUBRICHE.filter((r) => articoli.some((a) => a.rubrica === r.slug));

/** Le rubriche già uscite, ognuna con l'uscita più recente (degli ultimi 7 giorni) o il giorno in cui esce. */
export function RubricheSettimana({ articoli, adesso = new Date() }: { articoli: Articolo[]; adesso?: Date }) {
  const settimana = adesso.getTime() - 7 * 24 * 3600 * 1000;
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {rubricheUscite(articoli).map((r) => {
        const ultimo = articoli.find((a) => a.rubrica === r.slug && a.data.getTime() >= settimana);
        return (
          <li key={r.slug} className="scheda flex flex-col p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-profondo">{r.giorno}</p>
            <Link href={`/rubriche/${r.slug}`} className="titolo mt-1 text-xl sm:text-2xl text-notte no-underline hover:text-profondo">
              {r.nome}
            </Link>
            {ultimo ? (
              <Link href={`/notizie/${ultimo.slug}`} className="mt-2 text-sm font-semibold leading-snug text-inchiostro no-underline hover:text-profondo">
                {ultimo.titolo}
              </Link>
            ) : (
              <p className="mt-2 hidden text-sm text-grigio sm:block">{r.descrizione}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

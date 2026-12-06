import type { Metadata } from 'next';
import Link from 'next/link';
import { RUBRICHE } from '@/content/rubriche';
import { articoli } from '@/lib/contenuti/articoli';
import { SPORT } from '@/lib/sport';

export const metadata: Metadata = { title: 'Rubriche', alternates: { canonical: '/rubriche' } };

export default function Rubriche() {
  const tutti = articoli();
  return (
    <>
      <div className="bg-notte text-white">
        <div className="contenitore py-8 sm:py-10">
          <h1 className="titolo text-5xl sm:text-6xl">Rubriche</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">Otto appuntamenti fissi, ognuno con il suo giorno della settimana. Quelle «in arrivo» partono con la prima uscita nel loro giorno.</p>
        </div>
      </div>
      <ul className="contenitore mt-8 grid gap-4 sm:grid-cols-2">
        {RUBRICHE.map((r) => {
          const n = tutti.filter((a) => a.rubrica === r.slug).length;
          return (
            <li key={r.slug} className="scheda p-5">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-profondo">
                {r.giorno}
                {n ? null : <span className="rounded-sm bg-ghiaccio px-1.5 py-0.5 text-[10px] text-grigio">In arrivo</span>}
              </p>
              <Link href={`/rubriche/${r.slug}`} className="titolo mt-1 block text-3xl text-notte no-underline hover:text-profondo">
                {r.nome}
              </Link>
              <p className="mt-2 text-sm text-grigio">{r.descrizione}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-grigio">
                {r.sport === 'tutti' ? 'Tutti gli sport' : r.sport.map((s) => SPORT[s].nome).join(' · ')}
                {n ? ` · ${n} ${n === 1 ? 'uscita' : 'uscite'}` : ''}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

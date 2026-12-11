import type { Metadata } from 'next';
import Link from 'next/link';
import { ElencoArticoli } from '@/components/Articoli';
import { BarraLive } from '@/components/BarraLive';
import { ListaPartite } from '@/components/Partite';
import { articoli } from '@/lib/contenuti/articoli';
import { datiCalcio, datiFutsal } from '@/lib/dati';
import { giornataInCorso, partiteDiOggi, perGiornata } from '@/lib/dati/modello';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Live e media', alternates: { canonical: '/live' } };

export default async function Live() {
  const adesso = new Date();
  const [calcio, futsal] = await Promise.all([datiCalcio(), datiFutsal().catch(() => null)]);
  const oraPerOra = articoli().filter((a) => a.rubrica === 'ora-per-ora').slice(0, 5);
  const oggi = partiteDiOggi(calcio.partite, adesso).length + (futsal ? partiteDiOggi(futsal.partite, adesso).length : 0);

  const blocchi = [
    { d: calcio, nome: 'Campionato del Titano', href: '/calcio/risultati' },
    ...(futsal ? [{ d: futsal, nome: 'Futsal', href: '/futsal/risultati' }] : []),
  ];

  return (
    <>
      <div className="bg-notte text-white">
        <div className="contenitore py-8 sm:py-10">
          <h1 className="titolo text-5xl sm:text-6xl">Live e media</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">
            {oggi ? 'Oggi si gioca: i punteggi si aggiornano da soli durante le partite.' : 'Oggi non ci sono partite in calendario. Qui sotto gli ultimi risultati.'}
          </p>
        </div>
      </div>
      <BarraLive />

      {oraPerOra.length ? (
        <section className="contenitore mt-8" aria-labelledby="ora-per-ora">
          <h2 id="ora-per-ora" className="sezione-titolo mb-4">Ora per ora</h2>
          <ElencoArticoli articoli={oraPerOra} />
        </section>
      ) : null}

      <div className="contenitore mt-8 grid gap-6 md:grid-cols-2">
        {blocchi.map(({ d, nome, href }) => {
          const g = giornataInCorso(d.partite, adesso);
          return (
            <section key={nome} className="scheda px-4 py-3" aria-label={nome}>
              <div className="flex items-center justify-between border-b border-notte/10 pb-2">
                <h2 className="titolo text-xl text-notte">{nome} · {g}ª giornata</h2>
                <Link href={href} className="link-sezione">Risultati</Link>
              </div>
              <ListaPartite d={d} partite={perGiornata(d.partite, g)} adesso={adesso} />
            </section>
          );
        })}
      </div>
    </>
  );
}

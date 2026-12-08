import type { Metadata } from 'next';
import { ElencoArticoli, NessunArticolo } from '@/components/Articoli';
import { EtichettaSport } from '@/components/EtichettaSport';
import { articoli } from '@/lib/contenuti/articoli';
import { ALTRI_SPORT } from '@/lib/sport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Altri sport', alternates: { canonical: '/altri-sport' } };

export default function AltriSport() {
  const notizie = articoli().filter((a) => a.sport && ALTRI_SPORT.includes(a.sport as never));
  return (
    <>
      <div className="bg-notte text-white">
        <div className="contenitore py-8 sm:py-10">
          <h1 className="titolo text-5xl sm:text-6xl">Altri sport</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">Basket, ciclismo, motori, tennis e le altre discipline di San Marino.</p>
          <div className="mt-4 flex flex-wrap gap-4">
            {ALTRI_SPORT.map((s) => (
              <EtichettaSport key={s} sport={s} chiaro link />
            ))}
          </div>
        </div>
      </div>
      <div className="contenitore mt-8">{notizie.length ? <ElencoArticoli articoli={notizie} /> : <NessunArticolo />}</div>
    </>
  );
}

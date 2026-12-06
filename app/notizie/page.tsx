import type { Metadata } from 'next';
import { ElencoArticoli, NessunArticolo } from '@/components/Articoli';
import { articoli } from '@/lib/contenuti/articoli';

export const metadata: Metadata = { title: 'Ultime notizie', alternates: { canonical: '/notizie' } };

export default function Notizie() {
  const tutti = articoli();
  return (
    <div className="contenitore py-8">
      <h1 className="titolo text-5xl text-notte">Ultime notizie</h1>
      <div className="mt-6">{tutti.length ? <ElencoArticoli articoli={tutti} /> : <NessunArticolo />}</div>
    </div>
  );
}

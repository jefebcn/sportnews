import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ElencoArticoli, NessunArticolo } from '@/components/Articoli';
import { RUBRICHE, rubrica } from '@/content/rubriche';
import { articoli } from '@/lib/contenuti/articoli';

export const revalidate = 600;
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return RUBRICHE.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = rubrica((await params).slug);
  return r ? { title: r.nome, description: r.descrizione, alternates: { canonical: `/rubriche/${r.slug}` } } : {};
}

export default async function Rubrica({ params }: Props) {
  const r = rubrica((await params).slug);
  if (!r) notFound();
  const uscite = articoli().filter((a) => a.rubrica === r.slug);
  return (
    <>
      <div className="bg-notte text-white">
        <div className="contenitore py-8 sm:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">{r.giorno}</p>
          <h1 className="titolo mt-1 text-5xl sm:text-6xl">{r.nome}</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">{r.descrizione}</p>
        </div>
      </div>
      <div className="contenitore mt-8">
        {uscite.length ? <ElencoArticoli articoli={uscite} /> : <NessunArticolo testo={`La prima uscita arriva di ${r.giorno.toLowerCase()}.`} />}
      </div>
    </>
  );
}

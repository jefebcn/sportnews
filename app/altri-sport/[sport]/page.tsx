import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ElencoArticoli, NessunArticolo } from '@/components/Articoli';
import { copertina } from '@/components/CopertinaGrafica';
import { articoli } from '@/lib/contenuti/articoli';
import { ALTRI_SPORT, DESCRIZIONE_SPORT, SPORT, type Sport } from '@/lib/sport';

type Parametri = { params: Promise<{ sport: string }> };

const sportDi = (s: string) => (ALTRI_SPORT.includes(s as Sport) ? (s as Sport) : null);

export const dynamicParams = false;
export const generateStaticParams = () => ALTRI_SPORT.map((sport) => ({ sport }));

export async function generateMetadata({ params }: Parametri): Promise<Metadata> {
  const sport = sportDi((await params).sport);
  if (!sport) return {};
  return { title: SPORT[sport].nome, alternates: { canonical: `/altri-sport/${sport}` } };
}

export const revalidate = 600;

export default async function PaginaSport({ params }: Parametri) {
  const sport = sportDi((await params).sport);
  if (!sport) notFound();
  const notizie = articoli().filter((a) => a.sport === sport);
  return (
    <>
      <div className="relative overflow-hidden bg-notte text-white">
        <Image src={copertina(sport)} alt="" fill priority sizes="100vw" className="object-cover object-[100%_40%] opacity-40 sm:opacity-70" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-notte via-notte/80 to-notte/40 sm:to-transparent" />
        <div className="contenitore relative py-10 sm:py-14">
          <Link href="/altri-sport" className="text-[11px] font-bold uppercase tracking-wider text-white/70 no-underline hover:underline">
            Altri sport
          </Link>
          <h1 className="titolo mt-1 flex items-center gap-3 text-5xl sm:text-6xl">
            <span aria-hidden className="h-3 w-3 rounded-full" style={{ backgroundColor: SPORT[sport].colore }} />
            {SPORT[sport].nome}
          </h1>
          {DESCRIZIONE_SPORT[sport] ? <p className="mt-2 max-w-xl text-sm text-white/80">{DESCRIZIONE_SPORT[sport]}</p> : null}
        </div>
      </div>
      <div className="contenitore mt-8">{notizie.length ? <ElencoArticoli articoli={notizie} /> : <NessunArticolo />}</div>
    </>
  );
}

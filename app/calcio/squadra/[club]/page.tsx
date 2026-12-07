import type { Metadata } from 'next';
import { PaginaSquadra } from '@/components/PagineSport';
import { datiDi } from '@/lib/dati';
import { hrefSquadra } from '@/lib/indirizzi';

export const revalidate = 600;

type Props = { params: Promise<{ club: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { club } = await params;
  const c = (await datiDi('calcio')).club.get(club);
  if (!c) return {};
  return {
    title: `${c.nome}: tutte le partite – campionato del Titano`,
    description: `Risultati, calendario, classifica e marcatori di ${c.nome} nel campionato del Titano.`,
    alternates: { canonical: hrefSquadra('calcio', club) },
  };
}

export default async function Pagina({ params }: Props) {
  const { club } = await params;
  return <PaginaSquadra sport="calcio" club={club} />;
}

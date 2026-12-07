import type { Metadata } from 'next';
import { PaginaSquadra } from '@/components/PagineSport';
import { datiDi } from '@/lib/dati';
import { hrefSquadra } from '@/lib/indirizzi';

export const revalidate = 600;

type Props = { params: Promise<{ club: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { club } = await params;
  const c = (await datiDi('futsal')).club.get(club);
  if (!c) return {};
  return {
    title: `${c.nome}: tutte le partite – futsal`,
    description: `Risultati, calendario, classifica e marcatori di ${c.nome} nel futsal.`,
    alternates: { canonical: hrefSquadra('futsal', club) },
  };
}

export default async function Pagina({ params }: Props) {
  const { club } = await params;
  return <PaginaSquadra sport="futsal" club={club} />;
}

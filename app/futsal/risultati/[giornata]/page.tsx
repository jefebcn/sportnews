import type { Metadata } from 'next';
import { PaginaRisultati } from '@/components/PagineSport';

export const revalidate = 600;

type Props = { params: Promise<{ giornata: string }> };

export function generateStaticParams() {
  return Array.from({ length: 30 }, (_, i) => ({ giornata: String(i + 1) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { giornata } = await params;
  return { title: `Risultati ${giornata}ª giornata – Futsal`, alternates: { canonical: `/futsal/risultati/${giornata}` } };
}

export default async function Pagina({ params }: Props) {
  const { giornata } = await params;
  return <PaginaRisultati sport="futsal" giornata={/^\d+$/.test(giornata) ? Number(giornata) : NaN} />;
}

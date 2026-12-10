import type { Metadata } from 'next';
import { PaginaCoppa } from '@/components/PaginaCoppa';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Coppa futsal, il tabellone',
  description: 'Il tabellone della Coppa di futsal: risultati, chi passa il turno, chi è eliminato e le prossime gare.',
  alternates: { canonical: '/futsal/coppa' },
};

export default function Pagina() {
  return <PaginaCoppa sport="futsal" />;
}

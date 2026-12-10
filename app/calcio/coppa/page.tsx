import type { Metadata } from 'next';
import { PaginaCoppa } from '@/components/PaginaCoppa';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Coppa, il tabellone',
  description: 'Il tabellone della Coppa di calcio: risultati, chi passa il turno, chi è eliminato e le prossime gare.',
  alternates: { canonical: '/calcio/coppa' },
};

export default function Pagina() {
  return <PaginaCoppa sport="calcio" />;
}

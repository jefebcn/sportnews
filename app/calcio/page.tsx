import type { Metadata } from 'next';
import { PaginaSport } from '@/components/PagineSport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Calcio', alternates: { canonical: '/calcio' } };

export default function Pagina() {
  return <PaginaSport sport="calcio" />;
}

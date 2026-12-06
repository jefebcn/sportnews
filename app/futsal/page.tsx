import type { Metadata } from 'next';
import { PaginaSport } from '@/components/PagineSport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Futsal', alternates: { canonical: '/futsal' } };

export default function Pagina() {
  return <PaginaSport sport="futsal" />;
}

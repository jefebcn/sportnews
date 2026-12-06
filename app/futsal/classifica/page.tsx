import type { Metadata } from 'next';
import { PaginaClassifica } from '@/components/PagineSport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Classifica del futsal', alternates: { canonical: '/futsal/classifica' } };

export default function Pagina() {
  return <PaginaClassifica sport="futsal" />;
}

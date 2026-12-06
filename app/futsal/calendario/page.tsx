import type { Metadata } from 'next';
import { PaginaCalendario } from '@/components/PagineSport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Calendario del futsal', alternates: { canonical: '/futsal/calendario' } };

export default function Pagina() {
  return <PaginaCalendario sport="futsal" />;
}

import type { Metadata } from 'next';
import { PaginaCalendario } from '@/components/PagineSport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Calendario del campionato del Titano', alternates: { canonical: '/calcio/calendario' } };

export default function Pagina() {
  return <PaginaCalendario sport="calcio" />;
}

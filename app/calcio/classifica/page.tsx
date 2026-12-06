import type { Metadata } from 'next';
import { PaginaClassifica } from '@/components/PagineSport';

export const revalidate = 600;
export const metadata: Metadata = { title: 'Classifica del campionato del Titano', alternates: { canonical: '/calcio/classifica' } };

export default function Pagina() {
  return <PaginaClassifica sport="calcio" />;
}

import { redirect } from 'next/navigation';
import { giornataDaMostrare } from '@/components/PagineSport';

export const revalidate = 600;

export default async function Pagina() {
  redirect(`/calcio/risultati/${await giornataDaMostrare('calcio')}`);
}
